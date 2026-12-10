"""Offline staging operator target-guard tests; no gcloud calls."""
import importlib.util
import pathlib
import re
import unittest
from unittest import mock

SCRIPT = pathlib.Path(__file__).parents[1] / 'scripts' / 'staging-intake-operator.py'
spec = importlib.util.spec_from_file_location('staging_intake_operator', SCRIPT)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

SERVICE = {'status': {'url': 'https://toreca-vault-staging-example.run.app',
                      'traffic': [{'revisionName': 'toreca-vault-staging-123', 'percent': 100}]}}
JOB = {'state': 'ENABLED', 'httpTarget': {
    'uri': 'https://toreca-vault-staging-example.run.app/internal/worker/sheets-intake',
    'httpMethod': 'POST',
    'oidcToken': {'serviceAccountEmail': 'staging-job@example.iam.gserviceaccount.com',
                  'audience': 'https://toreca-vault-staging-example.run.app'}}}


class OperatorContract(unittest.TestCase):
    def test_gcp_wif_display_names_fit_provider_limit(self):
        script = (SCRIPT.parent / 'bootstrap-staging-operator-wif.sh').read_text()
        for command in (
            'gcloud iam workload-identity-pools create',
            'gcloud iam workload-identity-pools providers create-oidc',
        ):
            match = re.search(re.escape(command) + r'[\s\S]*?--display-name="([^"]+)"', script)
            self.assertIsNotNone(match, command)
            self.assertLessEqual(len(match.group(1)), 32, command)

    def test_exact_staging_is_allowed(self):
        self.assertEqual(mod.validate_target(mod.PROJECT_NUMBER, SERVICE, JOB),
                         'toreca-vault-staging-123')

    def test_other_project_is_blocked(self):
        with self.assertRaises(mod.Blocked):
            mod.validate_target('11111', SERVICE, JOB)

    def test_other_service_is_blocked(self):
        other = dict(JOB, httpTarget=dict(JOB['httpTarget'],
                     uri='https://another-app.run.app/internal/worker/sheets-intake'))
        with self.assertRaises(mod.Blocked):
            mod.validate_target(mod.PROJECT_NUMBER, SERVICE, other)

    def test_unexpected_worker_is_blocked(self):
        other = dict(JOB, httpTarget=dict(JOB['httpTarget'],
                     uri='https://toreca-vault-staging-example.run.app/internal/worker/commands'))
        with self.assertRaises(mod.Blocked):
            mod.validate_target(mod.PROJECT_NUMBER, SERVICE, other)

    def test_wrong_http_method_is_blocked(self):
        other = dict(JOB, httpTarget=dict(JOB['httpTarget'], httpMethod='GET'))
        with self.assertRaises(mod.Blocked):
            mod.validate_target(mod.PROJECT_NUMBER, SERVICE, other)

    def test_paused_job_is_blocked(self):
        with self.assertRaises(mod.Blocked):
            mod.validate_target(mod.PROJECT_NUMBER, SERVICE, dict(JOB, state='PAUSED'))

    def test_split_traffic_is_blocked(self):
        other = {'status': dict(SERVICE['status'], traffic=[
            {'revisionName': 'toreca-vault-staging-123', 'percent': 50},
            {'revisionName': 'toreca-vault-staging-124', 'percent': 50}])}
        with self.assertRaises(mod.Blocked):
            mod.validate_target(mod.PROJECT_NUMBER, other, JOB)


    def test_service_domain_must_be_cloud_run_and_staging(self):
        altered = {'status': dict(SERVICE['status'], url='https://toreca-vault-staging-evil.example.org')}
        with self.assertRaises(mod.Blocked):
            mod.validate_target(mod.PROJECT_NUMBER, altered, JOB)

    def test_scheduler_oidc_audience_must_match(self):
        target = dict(JOB['httpTarget'], oidcToken=dict(JOB['httpTarget']['oidcToken'],
                     audience='https://other.example.run.app'))
        with self.assertRaises(mod.Blocked):
            mod.validate_target(mod.PROJECT_NUMBER, SERVICE, dict(JOB, httpTarget=target))

    def test_serving_revision_rejects_other_canonical(self):
        data = {'spec': {'containers': [{'env': [
            {'name': 'TV2_FIRESTORE_DOCUMENT', 'value': 'another/production'},
        ]}]}}
        with mock.patch.object(mod, 'gcloud_json', return_value=data):
            with self.assertRaises(mod.Blocked):
                mod.validate_serving_revision('toreca-vault-staging-123')

    def test_retry_is_disabled_before_any_gcloud_call(self):
        with mock.patch.dict(mod.os.environ, {'TV_STAGING_OPERATOR_RETRY_ENABLED': ''}), \
             mock.patch.object(mod, 'gcloud') as cloud:
            with self.assertRaises(mod.Blocked):
                mod.run('retry')
            cloud.assert_not_called()

    @staticmethod
    def _simulate(mode, enabled_flags):
        with mock.patch.dict(mod.os.environ, {'TV_STAGING_OPERATOR_RETRY_ENABLED': 'true'}), \
             mock.patch.object(mod, 'gcloud', return_value=mod.PROJECT_NUMBER) as cloud, \
             mock.patch.object(mod, 'gcloud_json', side_effect=[SERVICE, JOB]), \
             mock.patch.object(mod, 'validate_serving_revision',
                               return_value=(SERVICE['status']['url'],
                                             JOB['httpTarget']['oidcToken']['serviceAccountEmail'],
                                             enabled_flags)):
            if enabled_flags and mode == 'retry':
                with unittest.TestCase().assertRaises(mod.Blocked):
                    mod.run(mode)
            else:
                mod.run(mode)
            return cloud.call_args_list

    def test_scheduler_attempt_reports_only_timestamp_and_numeric_rpc_status(self):
        job = dict(lastAttemptTime='2026-01-01T01:02:03Z', status={'code': 7, 'message': 'private'})
        self.assertEqual(mod.scheduler_attempt_summary(job),
                         'Last Scheduler attempt: 2026-01-01T01:02:03+00:00 (RPC status 7)')
        for status, expected in [({}, '0'), (None, 'unknown'), ({'code': 'private'}, 'unknown')]:
            self.assertTrue(mod.scheduler_attempt_summary(dict(job, status=status)).endswith(f'(RPC status {expected})'))
        self.assertIn('not reported', mod.scheduler_attempt_summary({}))
        self.assertIn('invalid timestamp', mod.scheduler_attempt_summary(dict(job, lastAttemptTime='private')))

    def test_delivery_evidence_exposes_only_explicit_codes_and_current_readiness(self):
        service = {'status': {'conditions': [{'type': 'Ready', 'status': 'True', 'message': 'private'}]}}
        for message, expected in [
                ('private: Original HTTP response code number = 503', '503'),
                ('Original HTTP response code number = 0', 'no HTTP code reported'),
                ('private 503', 'unknown'), ('HTTP status code: 5030', 'unknown'),
                ('HTTP status 401; HTTP status 503', 'unknown'), (None, 'unknown')]:
            self.assertEqual(mod.delivery_evidence({'status': {'message': message}}, service),
                             f'Scheduler reported HTTP: {expected}; current Cloud Run readiness: True')
        self.assertIn('readiness: unknown', mod.delivery_evidence({}, {}))

    def test_release_evidence_reports_only_commit_prefix_and_traffic_state(self):
        active = mod.SERVICE + '-git-0123456789ab'
        canary = {'tag': 'chat-candidate', 'revisionName': mod.SERVICE + '-git-123456789abc',
                  'url': 'https://private.example.invalid/'}
        fixtures = [
            ([], 'not-tagged'),
            ([canary], 'zero-traffic (123456789abc)'),
            ([canary, canary], 'ambiguous-tag'),
            ([dict(canary, revisionName='private-label')], 'source-unverified'),
            ([dict(canary, revisionName=active)], 'serving-traffic'),
            ([dict(canary, percent=1)], 'serving-traffic'),
        ]
        for traffic, expected in fixtures:
            line = mod.release_evidence({'status': {'traffic': traffic}}, active)
            self.assertEqual(line, f'Release evidence: active source=0123456789ab; candidate={expected}')
            self.assertNotIn('private', line)
        self.assertEqual(mod.release_evidence({}, 'old private revision'),
                         'Release evidence: active source=unknown; candidate=not-tagged')

    def test_failed_delivery_looks_up_only_bounded_endpoint_statuses(self):
        job = dict(lastAttemptTime='2026-01-01T01:02:03Z', status={'code': 14})
        current = mod.SERVICE + '-123'
        def resource(revision):
            return {'labels': {'revision_name': revision}}
        with mock.patch.object(mod, 'gcloud', return_value=mod.json.dumps([
                {'httpRequest': {'status': 503}, 'textPayload': 'No available instance private-content',
                 'resource': resource(current)},
                {'httpRequest': {'status': 503}, 'resource': resource(mod.SERVICE + '-older')},
                {'httpRequest': {'status': 503}, 'resource': resource('private-label')},
                {'httpRequest': {'status': 401}}])) as cloud:
            self.assertEqual(mod.request_log_summary(job, SERVICE['status']['url'], current),
                             ('Request log HTTP counts (up to 20): 401=1, 503=3; '
                              '5xx request-log categories: no-explanation=2, no-instance=1; '
                              '5xx revision attribution: current-serving=1, other-staging-revision=1, unknown=1'))
            args = cloud.call_args.args
            self.assertEqual(args[:2], ('logging', 'read'))
            for fragment in [mod.ENDPOINT, '01:00:03', '01:04:03', 'run.googleapis.com/requests']:
                self.assertIn(fragment, args[2])
            self.assertEqual(args[args.index('--view') + 1], 'tv-staging-request-status')
            self.assertEqual(args[args.index('--bucket') + 1], '_Default')
            self.assertIn('--limit=20', args)
            self.assertIn('--format=json(httpRequest.status,textPayload,resource.labels.revision_name)', args)
        with mock.patch.object(mod, 'gcloud', return_value='private'):
            self.assertIn('unrecognized response', mod.request_log_summary(job, SERVICE['status']['url'], current))
        with mock.patch.object(mod, 'gcloud', side_effect=mod.Blocked('permission denied')):
            self.assertIn('permission denied', mod.request_log_summary(job, SERVICE['status']['url'], current))

    def test_check_never_invokes_scheduler(self):
        calls = self._simulate('check', ['TV2_ENABLE_WRITES'])
        self.assertEqual(len(calls), 1)

    def test_retry_rejects_disabled_writer_gates(self):
        calls = self._simulate('retry', ['TV2_ENABLE_WRITES'])
        self.assertEqual(len(calls), 1)

    def test_retry_invokes_exactly_one_known_job_when_enabled(self):
        calls = self._simulate('retry', [])
        self.assertEqual(len(calls), 2)
        self.assertEqual(calls[-1], mock.call('scheduler', 'jobs', 'run', mod.JOB,
                         '--project', mod.PROJECT, '--location', mod.REGION, '--quiet'))


if __name__ == '__main__':
    unittest.main()
