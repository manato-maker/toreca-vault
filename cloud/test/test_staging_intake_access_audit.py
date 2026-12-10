"""Offline tests for a mobile audit that never mutates Google Cloud."""
import importlib.util
import json
from pathlib import Path
import unittest
from unittest import mock

SPEC = importlib.util.spec_from_file_location(
    'access_audit', Path(__file__).parents[1] / 'scripts/staging-candidate-access-audit.py'
)
mod = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(mod)


class MobileAudit(unittest.TestCase):
    def test_fails_before_requesting_token_if_staging_guard_fails(self):
        with mock.patch.object(mod.candidate, 'serving_revision', side_effect=mod.operator.Blocked('private')), \
             mock.patch.object(mod.candidate, 'command') as command:
            self.assertEqual(mod.audit(mock.Mock()), 'TV-AUDIT STAGING-CHECK-BLOCKED')
            command.assert_not_called()

    def test_missing_sign_in_makes_no_http_calls(self):
        opener = mock.Mock()
        with mock.patch.object(mod.candidate, 'serving_revision'), \
             mock.patch.object(mod.candidate, 'command', return_value=''):
            self.assertEqual(mod.audit(opener), 'TV-AUDIT SIGN-IN-REQUIRED')
        opener.open.assert_not_called()

    def test_uses_only_two_fixed_read_only_permission_checks_and_emits_no_details(self):
        opener = mock.MagicMock()
        responses = [
            json.dumps({'permissions': mod.SERVICE_PERMISSIONS, 'private': 'hidden'}).encode(),
            json.dumps({'permissions': [*mod.PROJECT_PERMISSIONS[:2], 'private.unrelated.permission']}).encode(),
        ]
        opener.open.return_value.__enter__.return_value.read.side_effect = responses
        with mock.patch.object(mod.candidate, 'serving_revision'), \
             mock.patch.object(mod.candidate, 'command', return_value='private-test-token'):
            self.assertEqual(mod.audit(opener), 'TV-AUDIT STAGING-CHECK=PASS RUN-UPDATE=YES BUILD=YES SETUP=NO')
        requests = [call.args[0] for call in opener.open.call_args_list]
        self.assertEqual(len(requests), 2)
        for request, host in zip(requests, ['run.googleapis.com', 'cloudresourcemanager.googleapis.com']):
            self.assertEqual(request.host, host)
            self.assertEqual(request.get_method(), 'POST')
            self.assertTrue(request.full_url.endswith(':testIamPermissions'))
            self.assertEqual(request.get_header('Authorization'), 'Bearer private-test-token')

    def test_bad_and_unavailable_json_is_unknown_and_redirect_is_refused(self):
        opener = mock.MagicMock()
        opener.open.return_value.__enter__.return_value.read.return_value = b'{"permissions": [1]}'
        self.assertIsNone(mod.permissions_snapshot(opener, 'https://example.test', 'test', ('x',)))
        self.assertIsNone(mod.NoRedirect().redirect_request(None, None, 302, None, None, 'https://example.test'))
