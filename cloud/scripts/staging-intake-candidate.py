#!/usr/bin/env python3
"""Trusted-main launcher for a private, zero-traffic staging candidate."""
import importlib.util
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

SPEC = importlib.util.spec_from_file_location(
    'operator_guard', Path(__file__).with_name('staging-intake-operator.py')
)
operator = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(operator)

REPO = 'manato-maker/toreca-vault'
BRANCH = 'build/cloudrun-firestore-foundation-20261103'
REMOTE = 'https://github.com/' + REPO + '.git'
ARTIFACTS = ('cloud/Dockerfile', 'cloud/package.json', 'cloud/package-lock.json', 'cloud/src', 'v2/core.js')


def command(args, *, cwd=None, timeout=45, failure='required command failed'):
    try:
        result = subprocess.run(args, cwd=cwd, check=True, capture_output=True,
                                text=True, timeout=timeout)
    except (OSError, subprocess.SubprocessError):
        raise operator.Blocked(failure) from None
    return result.stdout.strip()


def checked_sha(value):
    if not re.fullmatch(r'[0-9a-f]{40}', value or ''):
        raise operator.Blocked('a full lowercase commit SHA is required')
    return value


def verify_identity_configuration(env):
    provider = env.get('RELEASE_PROVIDER', '')
    expected_provider = (f'projects/{operator.PROJECT_NUMBER}/locations/global/workloadIdentityPools/'
                         'github-staging-candidate/providers/approved-main')
    if provider != expected_provider:
        raise operator.Blocked('separate candidate identity is not configured')
    suffix = '@' + operator.PROJECT + '.iam.gserviceaccount.com'
    if env.get('RELEASE_IDENTITY') != 'tv-staging-intake-deployer' + suffix:
        raise operator.Blocked('candidate deploy identity is not the staging deployer')
    if env.get('BUILD_IDENTITY') != 'tv-staging-intake-build' + suffix:
        raise operator.Blocked('candidate build identity is not the isolated builder')


def passed_ci(payload, sha):
    runs = payload.get('workflow_runs', []) if isinstance(payload, dict) else []
    return isinstance(runs, list) and any(
        isinstance(run, dict)
        and run.get('head_sha') == sha and run.get('head_branch') == BRANCH
        and run.get('event') == 'push' and run.get('status') == 'completed'
        and run.get('conclusion') == 'success'
        for run in runs
    )


def verify_source(sha):
    reference = 'refs/heads/' + BRANCH
    if command(['git', 'ls-remote', '--exit-code', REMOTE, reference]).split() != [sha, reference]:
        raise operator.Blocked('candidate is not the current development branch head')
    raw = command(['gh', 'api', '--method', 'GET',
                   f'repos/{REPO}/actions/workflows/v2-ci.yml/runs',
                   '-f', f'head_sha={sha}', '-f', 'event=push', '-f', 'per_page=20'])
    if not passed_ci(json.loads(raw), sha):
        raise operator.Blocked('the exact candidate has no successful development CI run')


def serving_revision():
    project_number = operator.gcloud('projects', 'describe', operator.PROJECT, '--format=value(projectNumber)')
    service = operator.gcloud_json('run', 'services', 'describe', operator.SERVICE,
                                   '--project', operator.PROJECT, '--region', operator.REGION, '--format=json')
    job = operator.gcloud_json('scheduler', 'jobs', 'describe', operator.JOB,
                               '--project', operator.PROJECT, '--location', operator.REGION, '--format=json')
    active = operator.validate_target(project_number, service, job)
    operator.validate_serving_revision(active)
    annotations = (service.get('metadata') or {}).get('annotations') or {}
    if str(annotations.get('run.googleapis.com/invoker-iam-disabled', '')).lower() == 'true' or service.get('invokerIamDisabled') is True:
        raise operator.Blocked('the staging service is not private')
    policy = operator.gcloud_json('run', 'services', 'get-iam-policy', operator.SERVICE,
                                  '--project', operator.PROJECT, '--region', operator.REGION, '--format=json')
    for binding in policy.get('bindings', []):
        if set(binding.get('members', [])) & {'allUsers', 'allAuthenticatedUsers'}:
            raise operator.Blocked('the staging service has a broad IAM binding')
    return active, (service.get('status') or {}).get('traffic', [])


def verify_candidate(traffic, proposed):
    tagged = [item for item in traffic if item.get('tag') == 'chat-candidate']
    return (len(tagged) == 1 and tagged[0].get('revisionName') == proposed
            and not any(item.get('revisionName') == proposed and item.get('percent', 0) != 0 for item in traffic))


def stage(sha, builder):
    suffix = 'git-' + sha[:12]
    proposed = operator.SERVICE + '-' + suffix
    active, traffic = serving_revision()
    if proposed == active:
        raise operator.Blocked('this revision is already serving traffic')
    if verify_candidate(traffic, proposed):
        print('EXISTS: the exact candidate is already tagged at zero traffic; no new build.')
        return

    with tempfile.TemporaryDirectory() as directory:
        root = Path(directory)
        source = root / 'checkout'
        build = root / 'runtime'
        build.mkdir()
        command(['git', 'clone', '--quiet', '--depth=1', '--single-branch', '--branch', BRANCH, REMOTE, str(source)],
                timeout=120, failure='cannot fetch the candidate source')
        if command(['git', 'rev-parse', 'HEAD'], cwd=source) != sha:
            raise operator.Blocked('candidate changed during checkout')
        archive = root / 'runtime.tar'
        command(['git', 'archive', f'--output={archive}', sha, *ARTIFACTS], cwd=source)
        # Extract only the allowlisted build context; never execute code from the candidate in the deploy job.
        command(['tar', '-xf', str(archive), '-C', str(build)])
        (build / 'cloud/Dockerfile').rename(build / 'Dockerfile')
        if any(path.is_symlink() for path in build.rglob('*')):
            raise operator.Blocked('unexpected link in the build context')
        verify_source(sha)
        command(['gcloud', 'run', 'deploy', operator.SERVICE, '--project', operator.PROJECT, '--region', operator.REGION,
                 '--source', str(build), '--build-service-account', f'projects/{operator.PROJECT}/serviceAccounts/{builder}',
                 '--no-traffic', '--tag=chat-candidate', '--revision-suffix=' + suffix,
                 '--min-instances=0', '--max-instances=1', '--cpu-throttling', '--quiet'],
                timeout=660, failure='candidate build or deploy failed; check staging metadata before any reattempt')
    current, traffic = serving_revision()
    if current != active or not verify_candidate(traffic, proposed):
        raise operator.Blocked('the original serving revision or zero-traffic candidate could not be verified')
    print('STAGED: the exact candidate is tagged at zero traffic. The prior serving revision is unchanged.')


def main(args, env):
    if args not in (['preflight'], ['stage']):
        raise operator.Blocked('usage: preflight|stage (no promotion mode)')
    sha = checked_sha(env.get('CANDIDATE_SHA'))
    if args == ['preflight']:
        verify_identity_configuration(env)
    verify_source(sha)
    if args == ['preflight']:
        print('PASS: isolated identities, current source and CI verified.')
        return
    builder = env.get('BUILD_IDENTITY')
    if builder != 'tv-staging-intake-build@' + operator.PROJECT + '.iam.gserviceaccount.com':
        raise operator.Blocked('invalid staging builder')
    stage(sha, builder)


if __name__ == '__main__':
    try:
        main(sys.argv[1:], os.environ)
    except (operator.Blocked, ValueError, TypeError):
        error = sys.exc_info()[1]
        print('BLOCKED: ' + (str(error) if isinstance(error, operator.Blocked) else 'unrecognized preflight metadata'))
        sys.exit(2)
