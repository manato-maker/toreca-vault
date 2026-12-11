from pathlib import Path
import importlib.util
from io import BytesIO
import unittest
from unittest.mock import Mock, patch
from urllib.error import HTTPError

SPEC = importlib.util.spec_from_file_location(
    'preview', Path(__file__).resolve().parents[1] / 'scripts' / 'staging-candidate-preview.py')
preview = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(preview)
op = preview.operator
SHA = 'a' * 40
ACTIVE = op.SERVICE + '-00001-abc'
CANDIDATE = op.SERVICE + '-git-' + SHA[:12]
MAIN = 'https://' + op.SERVICE + '-test.a.run.app'
URL = MAIN.replace('https://', 'https://chat-candidate---')


def service():
    return {'status': {'url': MAIN, 'traffic': [
        {'percent': 100, 'revisionName': ACTIVE},
        {'tag': 'chat-candidate', 'revisionName': CANDIDATE, 'url': URL}]}}


def payload():
    return dict(ok=True, sheetsReadable=True, cursorReadable=True, canonicalInitialized=True,
                intakeRowsRead=3, queuedReceiptCount=1, correlatedReceiptRows=1,
                statusCounts=dict.fromkeys(preview.STATUSES, 0),
                previews=[{'outcome': 'would-apply', 'rowNumber': 54321,
                           'reasonCode': 'never-print-me'}])


class PreviewTests(unittest.TestCase):
    def test_fixed_candidate(self):
        self.assertEqual(preview.target_for(service(), SHA, ACTIVE), (CANDIDATE, URL))
        for change in ({'percent': 1}, {'revisionName': ACTIVE}, {'url': 'https://other.run.app'},
                       {'url': URL + '?unsafe=1'}):
            meta = service()
            meta['status']['traffic'][1].update(change)
            with self.assertRaises(op.Blocked):
                preview.target_for(meta, SHA, ACTIVE)

    def test_sanitized_counts(self):
        output = preview.summarize(payload())
        self.assertIn('would-apply=1', output)
        self.assertIn('receipts=1', output)
        self.assertNotIn('54321', output)
        self.assertNotIn('never-print-me', output)

    def test_schema_fails_closed(self):
        for changes in ({'ok': False}, {'queuedReceiptCount': True},
                        {'previews': [{'outcome': 'unexpected'}]}, {'statusCounts': {}}):
            with self.assertRaises(op.Blocked):
                preview.summarize(payload() | changes)

    def test_private_get_is_bounded_and_redirects_are_rejected(self):
        opener = Mock()
        opener.open.return_value = BytesIO(b'{}')
        self.assertEqual(preview.read_preview(opener, URL, 'test.token'), {})
        request = opener.open.call_args.args[0]
        self.assertEqual(request.get_method(), 'GET')
        self.assertEqual(request.full_url, URL + '/health/intake')
        self.assertIsNone(preview.NoRedirect().redirect_request(None, None, 302, '', {}, MAIN))
        opener.open.return_value = BytesIO(b' ' * (preview.MAX_BYTES + 1))
        with self.assertRaises(op.Blocked):
            preview.read_preview(opener, URL, 'test.token')
        opener.open.side_effect = HTTPError(URL, 302, 'private failure', {}, None)
        with self.assertRaisesRegex(op.Blocked, '^private preview could not be read$'):
            preview.read_preview(opener, URL, 'test.token')

    def test_staging_retarget_aborts_before_token(self):
        job = {'httpTarget': {'oidcToken': {'serviceAccountEmail': 'test@fake.gserviceaccount.com',
                                          'audience': MAIN}}}
        with patch.object(op, 'gcloud', return_value=op.PROJECT_NUMBER) as cmd, \
             patch.object(op, 'gcloud_json', return_value=job), \
             patch.object(preview, 'service_metadata', return_value=service()), \
             patch.object(preview, 'audit_private'), \
             patch.object(op, 'validate_target', return_value=ACTIVE), \
             patch.object(op, 'validate_serving_revision', side_effect=[
                 (MAIN, 'test@fake.gserviceaccount.com', []),
                 ('https://wrong', 'test@fake.gserviceaccount.com', [])]):
            with self.assertRaises(op.Blocked):
                preview.run(SHA)
            self.assertEqual(cmd.call_count, 1)

    def test_refuses_public_invoker(self):
        with patch.object(op, 'gcloud_json',
                          return_value={'bindings': [{'members': ['allAuthenticatedUsers']}]}):
            with self.assertRaises(op.Blocked):
                preview.audit_private(service())
