import hashlib
import importlib.util
import json
from pathlib import Path
import unittest
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location(
    "canary_preflight", Path(__file__).resolve().parents[1] / "scripts" / "staging-intake-canary-preflight.py")
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class CanaryPreflightTest(unittest.TestCase):
    def make_cli(self, problem=None):
        base = "https://toreca-vault-staging-synthetic.a.run.app"
        rev = MODULE.SERVICE + "-synthetic"
        identity = "scheduler-check@" + MODULE.PROJECT + ".iam.gserviceaccount.com"
        trace = []

        def cli(*args):
            trace.append(args)
            key = args[:3]
            if key == ("projects", "describe", MODULE.PROJECT):
                return MODULE.PROJECT_NUMBER
            if key == ("run", "services", "describe"):
                return json.dumps({"metadata": {"name": MODULE.SERVICE}, "status": {
                    "url": base, "traffic": [{"percent": 100, "revisionName": rev}]}})
            if key == ("run", "revisions", "describe"):
                env = {"TV2_FIRESTORE_DOCUMENT": MODULE.CANONICAL,
                       "TV2_NEW_APP_INTAKE_SPREADSHEET_ID": "synthetic-sheet",
                       "TV2_SCHEDULER_AUDIENCE": base,
                       "TV2_SCHEDULER_SERVICE_ACCOUNT_EMAIL": identity}
                return json.dumps({"metadata": {"name": rev}, "spec": {
                    "containers": [{"env": [{"name": name, "value": value} for name, value in env.items()]}]}})
            if key == ("run", "services", "get-iam-policy"):
                return json.dumps({"bindings": [{"members": ["allUsers"]}]} if problem == "public" else {})
            if key == ("scheduler", "jobs", "describe"):
                return json.dumps({"httpTarget": {"httpMethod": "POST",
                    "uri": base + "/internal/worker/sheets-intake", "oidcToken": {
                        "audience": base + "/wrong" if problem == "audience" else base,
                        "serviceAccountEmail": identity}}})
            if args[:2] == ("auth", "print-identity-token"):
                if problem == "identity":
                    raise MODULE.Blocked("unavailable")
                assert "--include-email" in args
                return "synthetic.test.token"
            self.fail("unexpected CLI action: " + str(args))
        return cli, trace

    def test_only_existing_metadata_and_transient_identity_are_read(self):
        cli, trace = self.make_cli()
        with patch.object(MODULE, "SHEET_HASH", hashlib.sha256(b"synthetic-sheet").hexdigest()):
            MODULE.preflight(cli)
        self.assertEqual(len(trace), 6)
        self.assertEqual(trace[-1][:2], ("auth", "print-identity-token"))
        self.assertFalse(any(action in entry for entry in trace for action in ["deploy", "run-jobs", "update-traffic"]))

    def test_public_service_and_wrong_audience_stop_before_identity(self):
        for problem, message in (("public", "not private"), ("audience", "did not match")):
            cli, trace = self.make_cli(problem)
            with self.subTest(problem=problem), patch.object(MODULE, "SHEET_HASH", hashlib.sha256(b"synthetic-sheet").hexdigest()):
                with self.assertRaisesRegex(MODULE.Blocked, message):
                    MODULE.preflight(cli)
                self.assertFalse(any(entry[0] == "auth" for entry in trace))

    def test_missing_existing_identity_stops_before_any_paid_action(self):
        cli, trace = self.make_cli("identity")
        with patch.object(MODULE, "SHEET_HASH", hashlib.sha256(b"synthetic-sheet").hexdigest()):
            with self.assertRaisesRegex(MODULE.Blocked, "cannot be used by this operator"):
                MODULE.preflight(cli)
        self.assertEqual(trace[-1][:2], ("auth", "print-identity-token"))
