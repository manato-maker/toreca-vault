#!/usr/bin/env python3
"""Fail-closed operator for ONE existing Toreca Vault staging Intake Scheduler job.

No issue body, CLI option or environment variable can select a project, service,
job, URL or command payload. This does not directly edit Sheets or Firestore.
"""
from datetime import datetime, timedelta
import hashlib
import json
import os
import re
import subprocess
import sys
from urllib.parse import urlsplit

PROJECT = 'project-8ff0bbc4-675d-4596-a8a'
PROJECT_NUMBER = '235108293761'
REGION = 'asia-northeast1'
SERVICE = 'toreca-vault-staging'
JOB = 'toreca-vault-staging-intake'
CANONICAL = 'torecaVaultStaging/canonical'
SHEET_SHA256 = 'a191bc306fcfb2898af83fd66f72808f9f1a4b553805319cbf62e80fb29565ad'
ENDPOINT = '/internal/worker/sheets-intake'
REQUIRED_FLAGS = ('TV2_ENABLE_WRITES', 'TV2_ENABLE_COMMAND_QUEUE',
                  'TV2_ENABLE_COMMAND_WORKER', 'TV2_ENABLE_GOOGLE_SHEETS_INTAKE')


class Blocked(Exception):
    pass


def gcloud(*args):
    try:
        result = subprocess.run(['gcloud', *args], capture_output=True, text=True,
                                timeout=45, check=False)
    except (OSError, subprocess.TimeoutExpired):
        raise Blocked('gcloud unavailable or timed out')
    if result.returncode:
        if 'PERMISSION_DENIED' in result.stderr or 'does not have permission' in result.stderr:
            raise Blocked('permission denied')
        raise Blocked('gcloud command failed (permissions or project configuration)')
    return result.stdout.strip()


def gcloud_json(*args):
    try:
        value = json.loads(gcloud(*args))
    except (TypeError, ValueError):
        raise Blocked('unreadable gcloud metadata')
    if not isinstance(value, dict):
        raise Blocked('unexpected gcloud metadata')
    return value


def validate_target(project_number, service, job):
    if str(project_number) != PROJECT_NUMBER:
        raise Blocked('staging project number mismatch')
    url = (service.get('status') or {}).get('url', '')
    if not isinstance(url, str) or not url.startswith('https://'):
        raise Blocked('staging service URL is missing')
    url_parts = urlsplit(url)
    if (url_parts.scheme != 'https' or url_parts.username or url_parts.password
        or url_parts.port is not None or not url_parts.hostname
        or not url_parts.hostname.startswith(SERVICE + '-')
        or not url_parts.hostname.endswith('.run.app')
        or url_parts.path not in ('', '/') or url_parts.query or url_parts.fragment):
        raise Blocked('staging service URL is invalid')
    traffic = (service.get('status') or {}).get('traffic') or []
    active = [v for v in traffic if isinstance(v, dict) and v.get('percent', 0) > 0]
    if len(active) != 1 or active[0].get('percent') != 100:
        raise Blocked('staging traffic is split or unverified')
    revision = active[0].get('revisionName', '')
    if not isinstance(revision, str) or not revision.startswith(SERVICE + '-'):
        raise Blocked('serving revision does not match staging service')

    target = job.get('httpTarget') or {}
    target_uri = target.get('uri', '')
    target_parts = urlsplit(target_uri) if isinstance(target_uri, str) else None
    if (not target_parts or target_parts.scheme != 'https'
        or target_parts.netloc != url_parts.netloc or target_parts.path != ENDPOINT
        or target_parts.query or target_parts.fragment):
        raise Blocked('Scheduler target is not the exact staging intake endpoint')
    if target.get('httpMethod') != 'POST':
        raise Blocked('Scheduler target method is not POST')
    if job.get('state') != 'ENABLED':
        raise Blocked('staging intake Scheduler job is not enabled')
    oidc = target.get('oidcToken') or {}
    if not (isinstance(oidc.get('serviceAccountEmail'), str)
            and oidc['serviceAccountEmail'].endswith('.gserviceaccount.com')):
        raise Blocked('Scheduler OIDC identity is missing')
    if oidc.get('audience', url).rstrip('/') != url.rstrip('/'):
        raise Blocked('Scheduler OIDC audience mismatch')
    return revision


def validate_serving_revision(revision):
    data = gcloud_json('run', 'revisions', 'describe', revision,
                       '--project', PROJECT, '--region', REGION, '--format=json')
    spec = data.get('spec') or {}
    containers = spec.get('containers') or []
    if not containers or not isinstance(containers[0], dict):
        raise Blocked('serving revision container is missing')
    env = {x.get('name'): x.get('value') for x in containers[0].get('env', [])
           if isinstance(x, dict)}
    if env.get('TV2_FIRESTORE_DOCUMENT') != CANONICAL:
        raise Blocked('serving revision points outside staging canonical')
    sheet = env.get('TV2_NEW_APP_INTAKE_SPREADSHEET_ID')
    if not isinstance(sheet, str) or hashlib.sha256(sheet.encode()).hexdigest() != SHEET_SHA256:
        raise Blocked('serving revision points to another intake sheet')
    audience = env.get('TV2_SCHEDULER_AUDIENCE', '')
    identity = env.get('TV2_SCHEDULER_SERVICE_ACCOUNT_EMAIL', '')
    if not (isinstance(audience, str) and audience.startswith('https://')
            and isinstance(identity, str) and identity.endswith('.gserviceaccount.com')):
        raise Blocked('serving revision Scheduler auth settings missing')
    disabled = [flag for flag in REQUIRED_FLAGS if env.get(flag) != 'true']
    return audience, identity, disabled


def scheduler_attempt_summary(job):
    stamp = job.get('lastAttemptTime')
    if not stamp:
        return 'Last Scheduler attempt: not reported'
    try:
        when = datetime.fromisoformat(stamp.replace('Z', '+00:00'))
        if when.tzinfo is None:
            raise ValueError()
    except (AttributeError, TypeError, ValueError):
        return 'Last Scheduler attempt: invalid timestamp'
    status = job.get('status')
    code = status.get('code', 0) if isinstance(status, dict) else None
    label = str(code) if type(code) is int and 0 <= code <= 16 else 'unknown'
    return f'Last Scheduler attempt: {when.isoformat()} (RPC status {label})'


def delivery_evidence(job, service):
    status = job.get('status')
    message = status.get('message') if isinstance(status, dict) else None
    # Only accept explicitly labelled codes, never emit the provider message.
    codes = set(re.findall(
        r'\b(?:original HTTP response code number|HTTP response code|HTTP status(?: code)?)\s*[:=]?\s*([1-5][0-9]{2}|0)\b',
        message if isinstance(message, str) else '', re.IGNORECASE))
    http = codes.pop() if len(codes) == 1 else 'unknown'
    if http == '0':
        http = 'no HTTP code reported'
    conditions = (service.get('status') or {}).get('conditions') or []
    readiness = [c.get('status') for c in conditions if isinstance(c, dict) and c.get('type') == 'Ready']
    ready = readiness[0] if len(readiness) == 1 and readiness[0] in ('True', 'False') else 'unknown'
    return f'Scheduler reported HTTP: {http}; current Cloud Run readiness: {ready}'


def release_evidence(service, active_revision):
    """Summarize release provenance without logging revision names or tag URLs."""
    traffic = (service.get('status') or {}).get('traffic') or []
    prefix = re.escape(SERVICE) + r'-git-([0-9a-f]{12})'

    def source(revision):
        match = re.fullmatch(prefix, revision) if isinstance(revision, str) else None
        return match.group(1) if match else None

    active_source = source(active_revision) or 'unknown'
    candidates = [row for row in traffic if isinstance(row, dict) and row.get('tag') == 'chat-candidate']
    candidate_state = 'not-tagged'
    if candidates:
        if len(candidates) != 1:
            candidate_state = 'ambiguous-tag'
        else:
            candidate = candidates[0]
            candidate_revision = candidate.get('revisionName')
            if candidate_revision == active_revision or candidate.get('percent', 0) != 0:
                candidate_state = 'serving-traffic'
            else:
                candidate_source = source(candidate_revision)
                candidate_state = f'zero-traffic ({candidate_source})' if candidate_source else 'source-unverified'
    return f'Release evidence: active source={active_source}; candidate={candidate_state}'


def request_log_summary(job, service_url, active_revision):
    status = job.get('status')
    if not isinstance(status, dict) or not status.get('code'):
        return 'Request log check: no recorded failure to inspect'
    try:
        when = datetime.fromisoformat(job['lastAttemptTime'].replace('Z', '+00:00'))
        if when.tzinfo is None:
            raise ValueError()
        start = (when - timedelta(minutes=2)).isoformat()
        end = (when + timedelta(minutes=2)).isoformat()
    except (AttributeError, KeyError, OverflowError, TypeError, ValueError):
        return 'Request log check: attempt time unavailable'
    url = service_url.rstrip('/') + ENDPOINT
    query = (f'resource.type="cloud_run_revision" AND resource.labels.service_name="{SERVICE}" '
             f'AND resource.labels.location="{REGION}" AND log_id("run.googleapis.com/requests") '
             f'AND httpRequest.requestMethod="POST" AND httpRequest.requestUrl={json.dumps(url)} '
             f'AND timestamp>="{start}" AND timestamp<="{end}"')
    location = os.environ.get('TV_STAGING_LOG_BUCKET_LOCATION') or 'global'
    if not re.fullmatch(r'[a-z][a-z0-9-]{0,62}', location):
        return 'Request log check: invalid log bucket location'
    try:
        raw = gcloud('logging', 'read', query, '--project', PROJECT, '--limit=20',
                     '--location', location, '--bucket', '_Default', '--view', 'tv-staging-request-status',
                     '--format=json(httpRequest.status,textPayload,resource.labels.revision_name)')
    except Blocked as error:
        return 'Request log check: ' + str(error)
    try:
        rows = json.loads(raw)
    except ValueError:
        return 'Request log check: unrecognized response'
    if not isinstance(rows, list) or len(rows) > 20:
        return 'Request log check: unrecognized response'
    if not rows:
        return 'Request log check: no matching entries visible in the time window'
    codes, reasons, failure_revisions = [], [], []
    signatures = {
        'no available instance': 'no-instance',
        'malformed or connection to the instance had an error': 'response-or-connection-error',
        'instance could not start': 'startup-failure',
        'maximum container instance memory': 'memory-limit',
    }
    for row in rows:
        http = row.get('httpRequest') if isinstance(row, dict) else None
        code = str(http.get('status')) if isinstance(http, dict) else ''
        if not re.fullmatch(r'[1-5][0-9]{2}', code):
            return 'Request log check: unrecognized response'
        codes.append(code)
        if code.startswith('5'):
            resource = row.get('resource')
            labels = resource.get('labels') if isinstance(resource, dict) else None
            revision = labels.get('revision_name') if isinstance(labels, dict) else None
            if revision == active_revision:
                failure_revisions.append('current-serving')
            elif isinstance(revision, str) and re.fullmatch(re.escape(SERVICE) + r'-[a-z0-9-]+', revision):
                failure_revisions.append('other-staging-revision')
            else:
                failure_revisions.append('unknown')
            message = row.get('textPayload')
            message = message.lower() if isinstance(message, str) else ''
            reasons.append(next((label for phrase, label in signatures.items() if phrase in message),
                                'unclassified' if message else 'no-explanation'))
    summary = 'Request log HTTP counts (up to 20): ' + ', '.join(
        f'{code}={codes.count(code)}' for code in sorted(set(codes)))
    if reasons:
        summary += '; 5xx request-log categories: ' + ', '.join(
            f'{label}={reasons.count(label)}' for label in sorted(set(reasons)))
        summary += '; 5xx revision attribution: ' + ', '.join(
            f'{label}={failure_revisions.count(label)}' for label in sorted(set(failure_revisions)))
    return summary


def run(mode):
    # An explicitly enabled retry is required; diagnostic checks stay read-only.
    # This opt-in must remain disabled until unsupported Intake command types
    # are repaired and staging readback has been independently verified.
    if mode == 'retry' and os.environ.get('TV_STAGING_OPERATOR_RETRY_ENABLED') != 'true':
        raise Blocked('retry is disabled; verify command compatibility and enable staging approval gate')
    number = gcloud('projects', 'describe', PROJECT, '--format=value(projectNumber)')
    service = gcloud_json('run', 'services', 'describe', SERVICE,
                          '--project', PROJECT, '--region', REGION, '--format=json')
    job = gcloud_json('scheduler', 'jobs', 'describe', JOB,
                      '--project', PROJECT, '--location', REGION, '--format=json')
    revision = validate_target(number, service, job)
    audience, identity, disabled = validate_serving_revision(revision)
    if (job['httpTarget']['oidcToken'].get('audience', service['status']['url']).rstrip('/')
            != audience.rstrip('/')):
        raise Blocked('Scheduler audience does not match serving revision')
    if job['httpTarget']['oidcToken']['serviceAccountEmail'] != identity:
        raise Blocked('Scheduler service account does not match serving revision')
    print('PASS: correct staging project, active revision, isolated Firestore and Intake Sheet')
    print('PASS: existing Scheduler job targets the authenticated staging Intake endpoint')
    print('Writer gates: ' + ('all enabled' if not disabled else 'not all enabled'))
    if mode == 'check':
        print(scheduler_attempt_summary(job))
        print(delivery_evidence(job, service))
        print(release_evidence(service, revision))
        print(request_log_summary(job, service['status']['url'], revision))
        print('READ ONLY: no queue, Scheduler, Sheet or canonical writes attempted')
        return
    if disabled:
        raise Blocked('writer gates not all enabled; refusing to retry')
    gcloud('scheduler', 'jobs', 'run', JOB, '--project', PROJECT,
           '--location', REGION, '--quiet')
    print('REQUESTED: one existing staging Intake Scheduler invocation')
    print('NOT VERIFIED: queue processing, canonical mutation, receipts and UI still require readback')


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in ('check', 'retry'):
        raise Blocked('usage: staging-intake-operator.py check|retry')
    run(sys.argv[1])


if __name__ == '__main__':
    try:
        main()
    except Blocked as error:
        print('BLOCKED: ' + str(error))
        sys.exit(2)
    except Exception:
        print('BLOCKED: unexpected operator error (details withheld)')
        sys.exit(2)
