#!/usr/bin/env python3
"""Read-only operator preflight for an isolated, single-report staging canary."""

import hashlib
import json
import re
import subprocess
import sys
from urllib.parse import urlsplit

PROJECT = "project-8ff0bbc4-675d-4596-a8a"
PROJECT_NUMBER = "235108293761"
REGION = "asia-northeast1"
SERVICE = "toreca-vault-staging"
JOB = "toreca-vault-staging-intake"
CANONICAL = "torecaVaultStaging/canonical"
SHEET_HASH = "a191bc306fcfb2898af83fd66f72808f9f1a4b553805319cbf62e80fb29565ad"


class Blocked(Exception):
    pass


def run_cli(*args):
    try:
        response = subprocess.run(
            ["gcloud", *args], capture_output=True, check=True, text=True, timeout=20
        )
        return response.stdout.strip()
    except (OSError, subprocess.SubprocessError) as error:
        raise Blocked("existing cloud access was not verified") from error


def data(cli, *args):
    try:
        value = json.loads(cli(*args, "--format=json"))
    except (ValueError, TypeError) as error:
        raise Blocked("cloud metadata could not be verified") from error
    if not isinstance(value, dict):
        raise Blocked("cloud metadata could not be verified")
    return value


def require(condition, message):
    if not condition:
        raise Blocked(message)


def preflight(cli=run_cli):
    scope = ["--project=" + PROJECT, "--region=" + REGION]
    require(cli("projects", "describe", PROJECT, "--format=value(projectNumber)") == PROJECT_NUMBER,
            "wrong staging project")
    service = data(cli, "run", "services", "describe", SERVICE, *scope)
    metadata = service.get("metadata") or {}
    service_status = service.get("status") or {}
    require(metadata.get("name") == SERVICE, "wrong staging service")
    annotations = metadata.get("annotations") or {}
    require(str(annotations.get("run.googleapis.com/invoker-iam-disabled", "")).lower() != "true",
            "staging invocation is not private")
    require(not service.get("invokerIamDisabled"), "staging invocation is not private")

    base = service_status.get("url", "")
    url = urlsplit(base)
    require(url.scheme == "https" and re.fullmatch(r"toreca-vault-staging-[a-z0-9.-]+\.run\.app", url.netloc)
            and not (url.path or url.query or url.fragment), "unexpected staging service URL")

    traffic = service_status.get("traffic", [])
    active = [entry for entry in traffic if entry.get("percent", 0) != 0]
    require(len(active) == 1 and active[0].get("percent") == 100,
            "serving staging traffic is split or unknown")
    revision = active[0].get("revisionName", "")
    require(re.fullmatch(r"toreca-vault-staging-[a-z0-9-]+", revision), "unknown serving revision")
    live = data(cli, "run", "revisions", "describe", revision, *scope)
    containers = live.get("spec", {}).get("containers", [])
    require(live.get("metadata", {}).get("name") == revision and len(containers) == 1,
            "serving revision could not be verified")
    env = {entry.get("name"): entry.get("value") for entry in containers[0].get("env", [])}
    expected_sheet = env.get("TV2_NEW_APP_INTAKE_SPREADSHEET_ID") or ""
    require(env.get("TV2_FIRESTORE_DOCUMENT") == CANONICAL
            and hashlib.sha256(expected_sheet.encode()).hexdigest() == SHEET_HASH
            and env.get("GOOGLE_CLOUD_PROJECT", PROJECT) in ("", PROJECT),
            "staging data bindings did not match")

    policy = data(cli, "run", "services", "get-iam-policy", SERVICE, *scope)
    require(all(not ({"allUsers", "allAuthenticatedUsers"} & set(binding.get("members", [])))
                for binding in policy.get("bindings", [])), "staging invocation is not private")
    job = data(cli, "scheduler", "jobs", "describe", JOB, "--project=" + PROJECT, "--location=" + REGION)
    target = job.get("httpTarget") or {}
    oidc = target.get("oidcToken") or {}
    identity = oidc.get("serviceAccountEmail", "")
    require(target.get("httpMethod") == "POST" and target.get("uri") == base + "/internal/worker/sheets-intake"
            and oidc.get("audience") == base == env.get("TV2_SCHEDULER_AUDIENCE")
            and identity == env.get("TV2_SCHEDULER_SERVICE_ACCOUNT_EMAIL")
            and re.fullmatch(r"[a-z0-9-]+@" + re.escape(PROJECT) + r"\.iam\.gserviceaccount\.com", identity),
            "the existing Scheduler identity or target did not match")
    # Check only existing entitlement; never print a token or change IAM.
    try:
        token = cli("auth", "print-identity-token", "--impersonate-service-account=" + identity,
                    "--audiences=" + base, "--include-email", "--quiet")
    except Blocked as error:
        raise Blocked("existing Scheduler identity cannot be used by this operator") from error
    require(re.fullmatch(r"[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+", token),
            "existing Scheduler identity cannot be used by this operator")
    del token


def main():
    try:
        require(len(sys.argv) == 1, "this command is read-only and accepts no arguments")
        preflight()
        print("TV-CANARY PREFLIGHT-OK READ-ONLY")
    except Blocked as error:
        print("TV-CANARY BLOCKED: " + str(error), file=sys.stderr)
        return 2
    except (TypeError, AttributeError, KeyError, ValueError):
        print("TV-CANARY BLOCKED: cloud metadata could not be verified", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
