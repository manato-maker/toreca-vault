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

## 2026-12-08 JST — Calendar announcement and pickup dates

The dashboard lists each lottery on its recorded announcement date with its product and store. A known pickup deadline appears on that row, including across months. Application closing dates retain their own entries. Missing result dates do not generate inferred calendar dates.

Verified same-day entries and cross-month pickup deadlines with dashboard tests and a 393px Chromium touch-navigation check. Syntax checks passed. The full suite had the same seven failures as the original dashboard branch, with one additional passing regression test. Staging deployment and Android device verification remain pending.
