#!/usr/bin/env python3
"""Summarize the private zero-traffic intake preview without exposing records."""
from collections import Counter
import importlib.util
import json
from pathlib import Path
import re
import sys
from urllib.error import URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

SPEC = importlib.util.spec_from_file_location(
    'staging_operator', Path(__file__).with_name('staging-intake-operator.py'))
operator = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(operator)

OUTCOMES = ('would-apply', 'canonical-duplicate', 'queue-record-present',
            'request-id-collision', 'business-duplicate', 'business-collision', 'review')
STATUSES = ('new', 'queued', 'review', 'v2-applied', 'duplicate', 'other')
MAX_BYTES = 32768


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def target_for(service, sha, active):
    if not re.fullmatch(r'[0-9a-f]{40}', sha):
        raise operator.Blocked('invalid candidate fingerprint')
    status = service.get('status') or {}
    main = status.get('url', '').rstrip('/')
    if not re.fullmatch(r'https://' + operator.SERVICE + r'-[a-z0-9.-]+\.run\.app', main):
        raise operator.Blocked('unexpected staging origin')
    traffic = status.get('traffic') or []
    expected = operator.SERVICE + '-git-' + sha[:12]
    tags = [item for item in traffic if item.get('tag') == 'chat-candidate']
    if (len(tags) != 1 or tags[0].get('revisionName') != expected or active == expected
            or any(item.get('revisionName') == expected and item.get('percent', 0) != 0 for item in traffic)):
        raise operator.Blocked('matching zero-traffic revision absent')
    url = tags[0].get('url', '').rstrip('/')
    if url != main.replace('https://', 'https://chat-candidate---', 1):
        raise operator.Blocked('unexpected candidate origin')
    return expected, url


def nonnegative(values, field):
    value = values.get(field)
    if type(value) is not int or value < 0:
        raise operator.Blocked('incomplete preview counters')
    return value


def summarize(data):
    if not isinstance(data, dict) or any(data.get(k) is not True for k in
            ('ok', 'sheetsReadable', 'cursorReadable', 'canonicalInitialized')):
        raise operator.Blocked('candidate preview not ready')
    statuses = data.get('statusCounts')
    previews = data.get('previews')
    if not isinstance(statuses, dict) or not isinstance(previews, list) or len(previews) > 20:
        raise operator.Blocked('unexpected preview schema')
    counts = Counter()
    for entry in previews:
        if not isinstance(entry, dict) or entry.get('outcome') not in OUTCOMES:
            raise operator.Blocked('unrecognized preview outcome')
        counts[entry['outcome']] += 1
    rows = nonnegative(data, 'intakeRowsRead')
    receipts = nonnegative(data, 'queuedReceiptCount')
    correlated = nonnegative(data, 'correlatedReceiptRows')
    numbers = {k: nonnegative(statuses, k) for k in STATUSES}
    # These are bounded samples. Even zero visible items is not clearance to promote.
    return (f'TV-PREVIEW READ-ONLY rows={rows} shown={len(previews)} receipts={receipts} '
            f'correlated={correlated} '
            + ' '.join(f'status-{k}={numbers[k]}' for k in STATUSES)
            + ' ' + ' '.join(f'{k}={counts[k]}' for k in OUTCOMES))


def service_metadata():
    return operator.gcloud_json('run', 'services', 'describe', operator.SERVICE,
        '--project', operator.PROJECT, '--region', operator.REGION, '--format=json')


def audit_private(service):
    annotations = (service.get('metadata') or {}).get('annotations') or {}
    if (str(annotations.get('run.googleapis.com/invoker-iam-disabled', '')).lower() == 'true'
            or service.get('invokerIamDisabled') is True):
        raise operator.Blocked('invoker checks are disabled')
    policy = operator.gcloud_json('run', 'services', 'get-iam-policy', operator.SERVICE,
        '--project', operator.PROJECT, '--region', operator.REGION, '--format=json')
    if any(set(b.get('members', [])) & {'allUsers', 'allAuthenticatedUsers'}
           for b in policy.get('bindings', [])):
        raise operator.Blocked('unexpected broad Cloud Run access')


def read_preview(opener, url, token):
    if not re.fullmatch(r'[a-zA-Z0-9._-]+', token or ''):
        raise operator.Blocked('identity token is not available')
    request = Request(url + '/health/intake', headers={'Authorization': 'Bearer ' + token},
                      method='GET')
    try:
        with opener.open(request, timeout=30) as response:
            body = response.read(MAX_BYTES + 1)
        if len(body) > MAX_BYTES:
            raise operator.Blocked('preview response exceeded its size limit')
        return json.loads(body)
    except (URLError, OSError, ValueError):
        raise operator.Blocked('private preview could not be read') from None


def run(sha):
    number = operator.gcloud('projects', 'describe', operator.PROJECT, '--format=value(projectNumber)')
    service = service_metadata()
    scheduler = operator.gcloud_json('scheduler', 'jobs', 'describe', operator.JOB,
        '--project', operator.PROJECT, '--location', operator.REGION, '--format=json')
    active = operator.validate_target(number, service, scheduler)
    audit_private(service)
    revision, url = target_for(service, sha, active)
    active_tuple = operator.validate_serving_revision(active)
    proposed = operator.validate_serving_revision(revision)
    oidc = scheduler['httpTarget']['oidcToken']
    if (proposed[2] or proposed[:2] != active_tuple[:2]
            or proposed[1] != oidc['serviceAccountEmail']
            or proposed[0].rstrip('/') != oidc.get('audience', service['status']['url']).rstrip('/')):
        raise operator.Blocked('candidate does not match enabled Scheduler bindings')
    token = operator.gcloud('auth', 'print-identity-token', '--quiet')
    payload = read_preview(build_opener(NoRedirect()), url, token)
    updated = service_metadata()
    if (operator.validate_target(number, updated, scheduler) != active
            or target_for(updated, sha, active) != (revision, url)):
        raise operator.Blocked('staging route changed during read')
    return summarize(payload)


def main(args):
    if len(args) != 1 or not re.fullmatch(r'[0-9a-f]{40}', args[0]):
        print('TV-PREVIEW BLOCKED: expected the full candidate commit fingerprint')
        return 2
    try:
        print(run(args[0]))
        return 0
    except operator.Blocked as error:
        print('TV-PREVIEW BLOCKED: ' + str(error))
    except (AttributeError, KeyError, TypeError, ValueError):
        print('TV-PREVIEW BLOCKED: malformed provider metadata')
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
