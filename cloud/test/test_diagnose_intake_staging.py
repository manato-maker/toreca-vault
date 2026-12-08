import contextlib
import importlib.util
import io
import pathlib
import unittest
from unittest.mock import patch

SOURCE = pathlib.Path(__file__).resolve().parents[1] / "scripts" / "diagnose-intake-staging.py"
SPEC = importlib.util.spec_from_file_location("safe_intake_diagnostics", SOURCE)
probe = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(probe)
probe.PROJECT = "demo-toreca-vault"
probe.NUMBER = "000000000000"

SERVICE_ACCOUNT = "worker@demo-toreca-vault.iam.gserviceaccount.com"
AUDIENCE = "https://toreca-vault-staging-xyz.a.run.app"
SHEET_ID = "1abcdefghijklmnopqrstuvwxyz0123456789"


class TestIntakeDiagnosis(unittest.TestCase):
    def test_cloud_run_config_exact_project_service_identity_and_flags(self):
        service = {
            "status": {"url": AUDIENCE, "traffic": [
                {"revisionName": "toreca-vault-staging-00004-nfr", "percent": 100},
                {"revisionName": "toreca-vault-staging-00005-test", "percent": 0, "tag": "chat-candidate"}
            ]},
            # This template belongs to 00005, NOT the 00004 serving users.
            "spec": {"template": {"spec": {"serviceAccountName": "candidate@other.example.com"}}}
        }
        revision = {
            "spec": {
                "serviceAccountName": SERVICE_ACCOUNT,
                "containers": [{"env": [
                    {"name": "TV2_FIRESTORE_DOCUMENT", "value": probe.CANONICAL},
                    {"name": "TV2_NEW_APP_INTAKE_SPREADSHEET_ID", "value": SHEET_ID},
                    {"name": "TV2_SCHEDULER_AUDIENCE", "value": AUDIENCE},
                    {"name": "TV2_SCHEDULER_SERVICE_ACCOUNT_EMAIL", "value": SERVICE_ACCOUNT},
                    *[{"name": key, "value": "true"} for key in (
                        "TV2_ENABLE_WRITES", "TV2_ENABLE_COMMAND_QUEUE",
                        "TV2_ENABLE_COMMAND_WORKER", "TV2_ENABLE_GOOGLE_SHEETS_INTAKE")]
                ]}]
            }
        }
        with patch.object(probe, "cli", return_value=probe.NUMBER), patch.object(
            probe, "cli_json", side_effect=[service, revision, service, revision]
        ) as read:
            result = probe.service_config()
            self.assertEqual(result, (SERVICE_ACCOUNT, SHEET_ID, AUDIENCE, SERVICE_ACCOUNT, AUDIENCE))
            self.assertEqual(read.call_args_list[1].args[0:4],
                             ("run", "revisions", "describe", "toreca-vault-staging-00004-nfr"))
            revision["spec"]["containers"][0]["env"][0]["value"] = "torecaVaultV2/canonical"
            with self.assertRaises(probe.Blocked):
                probe.service_config()

    def test_split_traffic_blocks_deployment_identity_guess(self):
        service = {"status": {"url": AUDIENCE, "traffic": [
            {"revisionName": "toreca-vault-staging-00004-nfr", "percent": 50},
            {"revisionName": "toreca-vault-staging-00005-test", "percent": 50}
        ]}}
        with patch.object(probe, "cli", return_value=probe.NUMBER), patch.object(
            probe, "cli_json", return_value=service
        ):
            with self.assertRaisesRegex(probe.Blocked, "traffic is split"):
                probe.service_config()

    def test_wrong_scheduler_audience_or_target_is_rejected_without_mutation(self):
        job = {"state": "ENABLED", "httpTarget": {
            "uri": AUDIENCE + "/internal/worker/sheets-intake",
            "httpMethod": "POST", "oidcToken": {
                "serviceAccountEmail": SERVICE_ACCOUNT, "audience": AUDIENCE
            }
        }}
        output = io.StringIO()
        with patch.object(probe, "cli_json", return_value=job), contextlib.redirect_stdout(output):
            probe.scheduler_check(AUDIENCE, SERVICE_ACCOUNT, AUDIENCE)
        self.assertIn("PASS", output.getvalue())
        self.assertNotIn(SERVICE_ACCOUNT, output.getvalue())
        job["httpTarget"]["uri"] = AUDIENCE + "/internal/worker/commands"
        with patch.object(probe, "cli_json", return_value=job):
            with self.assertRaises(probe.Blocked):
                probe.scheduler_check(AUDIENCE, SERVICE_ACCOUNT, AUDIENCE)
        job["httpTarget"]["uri"] = AUDIENCE + "/internal/worker/sheets-intake"
        job["httpTarget"]["oidcToken"]["audience"] = "https://incorrect.example.com"
        with patch.object(probe, "cli_json", return_value=job):
            with self.assertRaises(probe.Blocked):
                probe.scheduler_check(AUDIENCE, SERVICE_ACCOUNT, AUDIENCE)

    def test_impersonation_failure_fails_closed_and_never_outputs_user_token(self):
        token = "synthetic-super-secret-operator-token-123456789"
        output = io.StringIO()
        with patch.object(probe, "cli", return_value=token), patch.object(
            probe, "api_request", return_value=(403, None)
        ) as request, contextlib.redirect_stdout(output):
            self.assertIsNone(probe.read_only_service_token(SERVICE_ACCOUNT))
        self.assertNotIn(token, output.getvalue())
        self.assertNotIn(SERVICE_ACCOUNT, output.getvalue())
        self.assertEqual(request.call_count, 1)
        args, kwargs = request.call_args
        self.assertTrue(args[0].endswith(":generateAccessToken"))
        self.assertEqual(kwargs["body"]["scope"],
                         [probe.SHEETS_SCOPE, probe.FIRESTORE_SCOPE])
        self.assertEqual(kwargs["body"]["lifetime"], "600s")

    def test_read_only_apis_check_status_without_leaking_sheet_values(self):
        opaque = "secret-user@example.com password=abc123"
        responses = [
            (200, {"properties": {"title": probe.EXPECTED_SHEET_TITLE},
                   "sheets": [{"properties": {"title": probe.SHEET_TAB}}]}),
            (200, {"values": [["queued", opaque], ["review", opaque],
                              ["new", opaque], ["v2-applied", opaque]]}),
            (200, {"name": "private-document-name"}),
            (404, None),
            (200, {"values": [["synthetic-request"]]}),
            (404, None)
        ]
        output = io.StringIO()
        with patch.object(probe, "api_request", side_effect=responses) as api, contextlib.redirect_stdout(output):
            self.assertTrue(probe.check_reads("sample-token", SHEET_ID))
        self.assertEqual(api.call_count, 6)
        self.assertIn("New rows checked: 1 of 1", output.getvalue())
        self.assertNotIn("Cursor next row:", output.getvalue())
        self.assertEqual(api.call_args_list[0][0][1], "sample-token")
        self.assertTrue(all(call.kwargs.get("body") is None for call in api.call_args_list))
        self.assertNotIn(opaque, output.getvalue())
        self.assertNotIn(SHEET_ID, output.getvalue())
        self.assertNotIn("sample-token", output.getvalue())
        self.assertIn("queued: 1", output.getvalue())
        self.assertIn("REVIEW: cursor does not exist", output.getvalue())

    def test_insufficient_sheets_permission_stops_before_firestore(self):
        output = io.StringIO()
        with patch.object(probe, "api_request", return_value=(403, None)) as api, contextlib.redirect_stdout(output):
            self.assertFalse(probe.check_reads("opaque-token", SHEET_ID))
        self.assertEqual(api.call_count, 1)
        self.assertIn("HTTP 403", output.getvalue())
        self.assertNotIn("opaque-token", output.getvalue())
        self.assertNotIn(SHEET_ID, output.getvalue())

    def test_source_uses_only_get_for_data_reads_and_never_calls_worker_endpoint(self):
        source = SOURCE.read_text(encoding="utf-8")
        self.assertIn('method="POST" if body is not None else "GET"', source)
        self.assertIn('"https://www.googleapis.com/auth/spreadsheets.readonly"', source)
        self.assertNotIn("jobs run", source)
        self.assertNotIn("update-traffic", source)
        self.assertNotIn("services update", source)
        self.assertNotIn("iam-policy-binding", source)
        self.assertNotIn("accessToken" + "):", source)  # no token logging
        self.assertNotIn("print(operator_token)", source)
        self.assertNotIn("print(token)", source)



class TestPendingReceiptAudit(unittest.TestCase):
    def test_pending_rows_after_first_page_have_distinct_queue_outcomes(self):
        sheet_hash = probe.hashlib.sha256(SHEET_ID.encode()).hexdigest()
        match = {"fields": {"intakeReceipt": {"mapValue": {"fields": {
            "rowNumber": {"integerValue": "62"}, "spreadsheetIdHash": {"stringValue": sheet_hash}
        }}}}}
        responses = [
            (200, {"properties": {"title": probe.EXPECTED_SHEET_TITLE},
                   "sheets": [{"properties": {"title": "Intake"}}]}),
            (200, {"values": [[]] * 60 + [["new"]] * 4}),
            (200, {}), (200, {"fields": {"nextRow": {"integerValue": "64"}}}),
            (200, {"values": [["private-A"], ["private-B"], ["private-C"]]}),
            (200, match), (404, None), (200, {})
        ]
        output = io.StringIO()
        with patch.object(probe, "api_request", side_effect=responses) as api, contextlib.redirect_stdout(output):
            self.assertTrue(probe.check_reads("token", SHEET_ID))
        self.assertIn("new rows before cursor: 2", output.getvalue())
        self.assertIn("{'matched': 1, 'missing': 1, 'uncorrelated': 1, 'missing_id': 1}", output.getvalue())
        self.assertNotIn("private-", output.getvalue())
        self.assertTrue(all(len(call.args) == 2 and not call.kwargs for call in api.call_args_list))


if __name__ == "__main__":
    unittest.main(verbosity=2)
