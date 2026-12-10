"""Offline fail-closed staging candidate tests."""
import importlib.util
import pathlib
import unittest
from unittest import mock

ROOT = pathlib.Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location(
    'staging_intake_candidate', ROOT / 'cloud/scripts/staging-intake-candidate.py'
)
mod = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(mod)
SHA = 'a' * 40
REVISION = mod.operator.SERVICE + '-git-' + SHA[:12]
BUILDER = 'tv-staging-intake-build@' + mod.operator.PROJECT + '.iam.gserviceaccount.com'


class CandidateGuards(unittest.TestCase):
    def test_workflow_has_no_public_issue_or_automatic_release_trigger(self):
        workflow = (ROOT / '.github/workflows/staging-intake-candidate.yml').read_text()
        events = workflow.split('\non:\n')[1].split('\npermissions:')[0]
        self.assertIn('  workflow_dispatch:', events)
        for trigger in ['issues:', 'schedule:', 'push:', 'pull_request:']:
            self.assertNotIn(trigger, events)
        self.assertIn("github.ref == 'refs/heads/main'", workflow)
        self.assertIn("github.triggering_actor == 'manato-maker'", workflow)
        self.assertIn('inputs.approve_cloud_build', workflow)
        self.assertIn('default: false', workflow)
        self.assertIn('environment: staging-intake-candidate', workflow)
        self.assertNotIn('TV_STAGING_OPERATOR_', workflow)

    def test_configuration_cannot_reuse_the_read_only_operator_or_runtime_identity(self):
        suffix = '@' + mod.operator.PROJECT + '.iam.gserviceaccount.com'
        valid = dict(
            RELEASE_PROVIDER=f'projects/{mod.operator.PROJECT_NUMBER}/locations/global/'
                             'workloadIdentityPools/github-staging-candidate/providers/approved-main',
            RELEASE_IDENTITY='tv-staging-intake-deployer' + suffix,
            BUILD_IDENTITY='tv-staging-intake-build' + suffix,
        )
        mod.verify_identity_configuration(valid)
        for field, wrong in [
            ('RELEASE_PROVIDER', valid['RELEASE_PROVIDER'].replace('github-staging-candidate', 'github-owner-main')),
            ('RELEASE_IDENTITY', 'tv-staging-intake-checker' + suffix),
            ('BUILD_IDENTITY', 'tv-staging-intake-deployer' + suffix),
        ]:
            with self.assertRaises(mod.operator.Blocked):
                mod.verify_identity_configuration(dict(valid, **{field: wrong}))

    def test_ci_binds_approval_to_exact_completed_push(self):
        run = dict(head_sha=SHA, head_branch=mod.BRANCH, event='push', status='completed', conclusion='success')
        self.assertTrue(mod.passed_ci({'workflow_runs': [run]}, SHA))
        for altered in [
            dict(run, head_sha='b'*40), dict(run, head_branch='main'),
            dict(run, event='pull_request'), dict(run, status='queued'), dict(run, conclusion='neutral')
        ]:
            self.assertFalse(mod.passed_ci({'workflow_runs': [altered]}, SHA))

    def test_rejects_stale_sha_and_missing_release_configuration(self):
        with mock.patch.object(mod, 'command', return_value='b'*40 + '\trefs/heads/' + mod.BRANCH) as command:
            with self.assertRaisesRegex(mod.operator.Blocked, 'current development branch head'):
                mod.verify_source(SHA)
            command.assert_called_once()
        with mock.patch.object(mod, 'verify_source') as verify:
            for args, env in [
                (['promote'], {'CANDIDATE_SHA': SHA}),
                (['preflight'], {'CANDIDATE_SHA': 'short'}),
                (['preflight'], {'CANDIDATE_SHA': SHA}),
            ]:
                with self.assertRaises(mod.operator.Blocked):
                    mod.main(args, env)
            verify.assert_not_called()

    def test_candidate_must_match_revision_and_have_zero_traffic(self):
        correct = dict(tag='chat-candidate', revisionName=REVISION)
        self.assertTrue(mod.verify_candidate([correct], REVISION))
        self.assertFalse(mod.verify_candidate([correct, correct], REVISION))
        self.assertFalse(mod.verify_candidate([dict(correct, percent=1)], REVISION))
        self.assertFalse(mod.verify_candidate([correct, dict(revisionName=REVISION, percent=100)], REVISION))
        self.assertFalse(mod.verify_candidate([dict(correct, revisionName='other')], REVISION))

    def test_already_existing_candidate_does_not_build_twice(self):
        candidate = [dict(tag='chat-candidate', revisionName=REVISION)]
        with mock.patch.object(mod, 'serving_revision', return_value=('previous', candidate)), \
             mock.patch.object(mod, 'command') as cmd:
            mod.stage(SHA, BUILDER)
            cmd.assert_not_called()

    def exercise_deploy(self, after_active='previous', candidate_name=REVISION):
        calls = []
        def command(args, **kwargs):
            calls.append(args)
            if args[:2] == ['git', 'rev-parse']:
                return SHA
            if args[0] == 'tar':
                directory = pathlib.Path(args[-1])
                (directory / 'cloud').mkdir()
                (directory / 'cloud/Dockerfile').write_text('test fixture')
            return ''
        stages = [('previous', []), (after_active, [dict(tag='chat-candidate', revisionName=candidate_name)])]
        with mock.patch.object(mod, 'serving_revision', side_effect=stages), \
             mock.patch.object(mod, 'verify_source'), mock.patch.object(mod, 'command', side_effect=command):
            if after_active == 'previous' and candidate_name == REVISION:
                mod.stage(SHA, BUILDER)
            else:
                with self.assertRaisesRegex(mod.operator.Blocked, 'could not be verified'):
                    mod.stage(SHA, BUILDER)
        return calls

    def test_deploy_only_archives_allowlisted_files_and_uses_zero_traffic(self):
        calls = self.exercise_deploy()
        archive = next(args for args in calls if args[:2] == ['git', 'archive'])
        self.assertEqual(archive[3:], [SHA, *mod.ARTIFACTS])
        deploy = next(args for args in calls if args[:3] == ['gcloud', 'run', 'deploy'])
        for flag in ['--no-traffic', '--tag=chat-candidate', '--revision-suffix=git-' + SHA[:12], '--min-instances=0']:
            self.assertIn(flag, deploy)
        self.assertTrue(deploy[deploy.index('--build-service-account') + 1].endswith('/' + BUILDER))
        for flag in ['--allow-unauthenticated', '--set-env-vars', '--set-secrets']:
            self.assertNotIn(flag, deploy)
        self.assertFalse(any('update-traffic' in args or 'scheduler' in args for args in calls))

    def test_changed_serving_revision_or_wrong_candidate_is_not_reported_as_success(self):
        self.exercise_deploy(after_active='unexpected')
        self.exercise_deploy(candidate_name='unexpected')
