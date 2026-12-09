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

## 2026-12-08 JST — Dashboard verification before staging

Updated dashboard tests for the current assets and inventory routes, valuation label, and shared scroll handler. The original price, cost, shop-source, and category isolation checks now exercise the pages that render them. The root test run passed 527 tests, and the 14 normally skipped Firestore tests passed separately on the local emulator. Root and cloud syntax checks passed. A 393px touch browser exercised the actual local dashboard HTTP routes using synthetic data and a test identity verifier, including announcement selection and an empty pickup date in the following month.

The existing GitHub staging operator supports read-only intake checks. An authenticated Cloud Run UI deployment and Android device readback remain outstanding.

## 2026-12-08 JST — Updating an existing staging dashboard

From the verified dashboard checkout, run `bash cloud/scripts/update-dashboard-staging.sh` in an authenticated Cloud Shell. This updates the existing dashboard source without running the initial IAM and environment setup. It checks the dedicated runtime identity, packages the dashboard and its dependencies from the current commit, and prints ready and serving revision information after deployment. Compare the serving revision and traffic percentage before checking the calendar behind IAP.

Local verification passed for shell syntax, refusing a mismatched runtime account, importing the packaged server with the locked dependencies, and requesting revision status through a simulated CLI. This session has no Google application default credentials or Cloud Run deployment CLI. Live rollout and authenticated mobile readback remain pending.

## 2026-12-08 JST — Screenshot-free staging release checks

Dashboard source pushes on the UI branch trigger the dashboard tests. The separate deploy job runs only when the repository variable TV_DASHBOARD_STAGING_DEPLOY_ENABLED is true and the dashboard-staging environment supplies its dedicated deploy identity (TV_DASHBOARD_WIF_PROVIDER and TV_DASHBOARD_DEPLOY_SA). Do not reuse the read-only intake operator. The release script now fails unless the revision returned by deployment is ready and serving all traffic. The workflow job statuses, including a skipped deploy, are the release record. Cloud Shell screenshots are unnecessary. Live deployment still requires the dedicated Cloud identity.

## 2026-12-08 JST — Calendar HTTP acceptance check

The dashboard verification job exercises both the announcement and next-month pickup dates through HTTP with a synthetic snapshot and test identity. It checks the required fields and single announcement entry and detects a duplicate pickup event. Local dashboard and valuation tests passed. This checks the application route before deployment. Cloud identity setup and authenticated staging readback are pending.

## 2026-12-08 JST — Multiple announcement rounds

The dashboard now follows the existing calendar rule for completed lottery results. With a recorded primary date, won, lost and purchased entries appear on that result date only. Pending applications retain their distinct recorded rounds. A loss has no actionable pickup deadline. The dashboard tests cover cross-month deadlines and all four statuses. Live rollout and canonical sale readback still require their respective Cloud identities.

## 2026-12-08 JST — Private sale readback

The local staging operator can pass a private JSON lookup with requestIds, date, store and total on stdin to cloud/scripts/check-staging-sale.js. It reads the staging canonical snapshot and reports its revision, exact linked sale count, linked conflicts, and other same-date/store/total candidates. Counts are evidence for review and never trigger a write. Missing snapshot or inaccessible Firestore exits unsuccessfully. Keep real inputs and output out of public workflows. CI runs the check against synthetic transactions only. A live lookup was attempted but no canonical read succeeded; the sale remains unverified.

## 2026-12-09 — Mobile calendar navigation in CI

The dashboard verification job now opens the local application with synthetic records in mobile Chrome emulation. It taps an announcement, checks the product, store, announcement date and pickup deadline, and navigates into the following year to check the pickup day stays empty. The existing 23 dashboard tests passed locally. Deployment and live data require separate staging verification.
