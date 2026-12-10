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

## 2026-12-10 — Attribute staging HTTP failures to the right release

The read-only staging check reports whether the currently serving revision or the zero-traffic candidate has a recognizable Git commit prefix. For bounded 5xx evidence, it counts current-serving, other staging, and unknown revision labels separately. The check does not infer the error cause, candidate health, or data registration from revision metadata. It uses the existing request log view and API reads; names, URLs, and raw details are not printed. Offline fixtures verify both checks. No IAM, traffic, production, or staging data changed.
