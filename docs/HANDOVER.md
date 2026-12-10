# Public project handoff

This repository is public source code. Keep it free of owner-specific purchase, inventory, sale, lottery, card-collection, and account data. Keep credentials, private resource IDs, and operational logs out of commits, pull requests, issues, and CI output.

## Project boundary

Toreca Vault is being developed as a private, owner-operated inventory and transaction tracker. The new Cloud Run and Firestore path is staging-only until the release checks and a real, authenticated end-to-end readback pass. A successful intake/queue response alone does not mean a record reached the canonical state.

## Safe development rules

- Keep personal operating records and the authoritative handoff in private storage.
- Store deployment configuration and secrets in protected runtime secret storage; keep only variable names and dummy values in this repository.
- Use synthetic examples in tests and documentation.
- Do not replay legacy queues or run one-off repair scripts as part of normal intake.
- Check stable request IDs and existing queue/receipt state before any retry so one report cannot create duplicate records.
- Keep staging workers and writes disabled until the release runbook gates pass.
- Do not publish raw request bodies, email content, sheet rows, access tokens, or exception dumps in logs.

## Current verification status

The staging intake implementation is not yet verified as a complete live path from a normal chat report through the private intake, queue, canonical readback, and dashboard. Treat any item without a verified canonical readback as pending or under review.

The detailed operational handoff contains private owner data and is intentionally maintained outside this public repository.

## 2026-12-09 — Staging Scheduler attempt visibility

The read-only operator reports the recorded last attempt time and numeric RPC status from its existing Scheduler metadata read. Missing status is reported as unknown. No provider message or transaction data is logged. Offline tests cover absent and malformed fields and the check-only invocation path. A Scheduler result alone does not confirm receipt or canonical application. Live data verification is pending.

## 2026-12-09 — Distinguish Scheduler HTTP evidence from service readiness

The read-only staging check extracts an explicitly labelled HTTP code from the existing job status when available and reports the service's current Ready condition separately. No additional cloud reads or IAM permissions are required. Missing or conflicting codes remain unknown. Offline tests cover missing status, conflicts, zero and safe output. Neither field establishes individual intake receipt status.

## 2026-12-09 — Scoped request-log check for failed staging delivery

The metadata check can now summarize up to 20 existing Cloud Run HTTP response codes within two minutes either side of a failed Scheduler attempt. It filters on the verified staging service, region, POST method and exact intake URL. It does not grant permissions or run a worker. Tests exercise filtering, aggregation and access failure. The production data path is unchanged; log access must be verified in staging.

## 2026-12-09 — View-scoped access for staging request diagnostics

The operator now queries the named tv-staging-request-status view of the existing _Default log bucket. The administrator helper cloud/scripts/staging-request-log-view.sh defaults to preview, verifies the staging project and view filter before granting the existing checker view-level read access, and supports revocation. The view includes request metadata for all paths of the single staging intake service in asia-northeast1. The diagnostic additionally limits queries to the intake path and emits only HTTP status counts. The bucket location defaults to global; for another location set TV_STAGING_LOG_BUCKET_LOCATION for the helper and the matching GitHub environment variable for the check. No bucket or sink is provisioned. Offline validation covers scoped reads; the admin grant and live request-log read are pending.

## 2026-12-09 — Classify known Cloud Run request-log explanations

The existing bounded query also checks the optional request-log text for known instance availability, startup, memory or connection messages. Only fixed categories and counts are emitted. An absent or unmatched message does not identify the source of a 5xx. No additional permissions or API calls are required. Offline tests cover a known message with private content and a 503 without an explanation.

## 2026-12-10 — Android-first staging candidate

A manual GitHub Actions workflow prepares the exact CI-passing intake commit at zero traffic, without a connected PC or routine Cloud Shell commands. It runs only from main when dispatched by the repository owner after approving one build, and does not promote traffic, edit IAM, or execute the intake worker. A separate protected staging environment and dedicated short-lived deploy and build identities must be provisioned and reviewed before use; do not repurpose the read-only operator or add service account keys. Cloud Build, Artifact Registry, and Cloud Run usage must be reviewed before approving a run. The workflow uses trusted main code and archives only candidate runtime files. Candidate creation and live data readback have not been performed. Offline tests cover trigger and approval restrictions, revision checks, identity configuration, no-traffic deployment, and verification of unchanged serving traffic.

Setup checklist (one-time, an authorized owner from a browser): create the GitHub environment `staging-intake-candidate` restricted to main; configure a dedicated Google provider whose conditions bind the repository ID, main, this exact workflow reference, the owner and `workflow_dispatch`; and add the three candidate environment secrets shown in the workflow. Give the staging deployer only the permissions needed to inspect and stage this existing staging service; isolate the build identity from application data, production, and the read-only operator. Review billing/free allowances and protect the environment before activating it. From Android, open the Actions workflow, select main and enter the exact reviewed commit; approve the build only after the cost check. The workflow is disabled in practice until the protected configuration is in place. Its successful output means a candidate exists at zero traffic, not that it is healthy or that a report was registered.

### One-time Android access audit

`python3 cloud/scripts/staging-candidate-access-audit.py` is safe to run in an already authenticated Cloud Shell: it checks the existing staging service and uses only Cloud Run and Resource Manager `testIamPermissions` calls. It prints one fixed `TV-AUDIT` line, with no account names, keys, URLs, or data. A permission present in this check is not proof of permission to impersonate a builder, of a GitHub environment grant, or of free quota. No setup, API enablement, deployment, or traffic change is performed. Offline tests verify the fixed endpoints, no redirects and safe output; an actual administrator session is still required.
