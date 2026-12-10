#!/usr/bin/env python3
"""Read-only first-run check; prints a single safe status line for mobile users."""
import json
import sys
from pathlib import Path
from importlib.util import module_from_spec, spec_from_file_location
from urllib.error import URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

SPEC = spec_from_file_location('candidate', Path(__file__).with_name('staging-intake-candidate.py'))
candidate = module_from_spec(SPEC)
SPEC.loader.exec_module(candidate)
operator = candidate.operator

SERVICE_PERMISSIONS = (
    'run.services.get', 'run.services.update', 'run.services.getIamPolicy',
)
PROJECT_PERMISSIONS = (
    'cloudbuild.builds.create', 'serviceusage.services.use',
    'iam.serviceAccounts.create', 'iam.workloadIdentityPools.create', 'resourcemanager.projects.setIamPolicy',
)


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def permissions_snapshot(opener, url, token, wanted):
    # Google testIamPermissions uses POST but only tests the caller's existing rights.
    request = Request(url, method='POST', data=json.dumps({'permissions': wanted}).encode(),
                      headers={'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'})
    try:
        with opener.open(request, timeout=12) as response:
            body = response.read(8193)
            if len(body) > 8192:
                return None
        payload = json.loads(body)
        if not isinstance(payload, dict):
            return None
        result = payload.get('permissions', [])
        if not isinstance(result, list) or any(type(item) is not str for item in result):
            return None
        return set(result).intersection(wanted)
    except (URLError, OSError, ValueError):
        return None


def capability(actual, needed):
    if actual is None:
        return 'UNKNOWN'
    return 'YES' if set(needed) <= actual else 'NO'


def audit(opener):
    try:
        candidate.serving_revision()
    except (operator.Blocked, ValueError, TypeError, AttributeError, KeyError):
        return 'TV-AUDIT STAGING-CHECK-BLOCKED'
    try:
        token = candidate.command(['gcloud', 'auth', 'print-access-token'],
                                  failure='caller access not available')
    except operator.Blocked:
        return 'TV-AUDIT SIGN-IN-REQUIRED'
    if not token or any(char.isspace() for char in token):
        return 'TV-AUDIT SIGN-IN-REQUIRED'
    service_url = (f'https://run.googleapis.com/v2/projects/{operator.PROJECT}/locations/'
                   f'{operator.REGION}/services/{operator.SERVICE}:testIamPermissions')
    project_url = (f'https://cloudresourcemanager.googleapis.com/v3/projects/'
                   f'{operator.PROJECT}:testIamPermissions')
    service = permissions_snapshot(opener, service_url, token, SERVICE_PERMISSIONS)
    project = permissions_snapshot(opener, project_url, token, PROJECT_PERMISSIONS)
    return ('TV-AUDIT STAGING-CHECK=PASS'
            f' RUN-UPDATE={capability(service, SERVICE_PERMISSIONS)}'
            f' BUILD={capability(project, PROJECT_PERMISSIONS[:2])}'
            f' SETUP={capability(project, PROJECT_PERMISSIONS[2:])}')


if __name__ == '__main__':
    if len(sys.argv) != 1:
        print('TV-AUDIT READ-ONLY-NO-ARGUMENTS')
        sys.exit(2)
    print(audit(build_opener(NoRedirect())))
