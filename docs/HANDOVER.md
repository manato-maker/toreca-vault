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

## 2026-12-08 — Intake row validation

The intake processor checks queue command type and size before enqueueing each row. Unsupported or oversized commands go to review with a stable reason code so subsequent valid rows can proceed. Queue infrastructure errors still interrupt processing for retry. The regression test covers both rejected inputs followed by a valid command and checks cursor advancement.

## 2026-12-08 — Diagnose pending intake beyond the first page

The staging read-only diagnostic counts intake statuses in rows 2–1000 and checks the stored next row when present. For up to 50 new rows it compares the request's queue receipt to the source sheet and row and reports aggregate counts. A matching receipt confirms queue correlation only. Synthetic tests cover rows beyond the first page, absent queue records, unmatched receipts and missing request IDs. Staging execution requires the existing authorized operator identity. No deployment or live retry accompanies this change.

## 2026-12-09 — Verify receipt checks when the cursor is absent

The read-only diagnostic now checks pending receipts even when the cursor document is absent. It leaves the cursor position unknown. The diagnostic test covers this case, and the main CI test job now discovers the Python staging tests on every run. Local Python tests passed. This change is on the development branch and requires an authorized staging run for live verification.

## 2026-12-09 — Preserve lottery calendar dates from intake

Explicit labelled announcement and pickup dates pass through Gmail draft creation and the outbox. A win updates the pickup deadline on its matching application. Missing deadline labels preserve the existing value; conflicting or invalid labelled dates require review. A loss cannot create a missing application as a win. Covered with synthetic mail and canonical-state tests. Live staging delivery requires authorized deployment and readback.

## 2026-12-09 — Classify intake progress and page errors

Four exceptions from the intake and receipt workers now map to existing diagnostic codes. These cover unexpected row pages, invalid row order, a concurrently advanced cursor, and an invalid receipt page. The diagnostic suite passed locally, including privacy and unknown-error checks. This development change has not been deployed and cannot reclassify historical logs.

## 2026-12-10 — Classify upstream intake unavailability

The scheduled intake handler now records a fixed `google-api-unavailable` reason for Google gRPC status 14, including wrapped errors, and uses the same safe logger as the read-only intake health check. The HTTP 503 response stays generic and no raw upstream details are logged. The HTTP regression test and the root and cloud test suites passed locally; the emulator-only cases were not included in those local runs. No deployment, settings change, or live intake replay was performed. The change helps distinguish future staging failures but does not identify the cause of a historical 503.

## 2026-12-10 — Verify receipt recovery through the dashboard

The emulator integration test uses the real Firestore queue, cursor, and canonical store with a synthetic sheet row. It interrupts the receipt write after enqueue, verifies that the next intake reuses the queued command, then checks the finalized receipt and a fresh HTTP dashboard read. The purchase appears in one inventory row and one history row after a repeated worker attempt. All 14 Firestore emulator tests passed locally. No live data was replayed or deployed. The staging status was checked separately through the existing read-only operator; request metadata confirmed HTTP 503 but did not identify its cause.

## 2026-12-10 — Pin the zero-traffic candidate to the reviewed source

The staging release guard now refuses stale source, builds only the tracked runtime files, and names the zero-traffic revision from the verified Git commit. The separate read-only probe checks that the tag still points to that private revision before using an identity token. Explicit promotion approval and the write readiness checks remain in place. Android uses the same guarded probe, so a failed probe is not reported as success. Offline CLI fixture tests cover stale source, wrong revision or URL, serving candidates, disabled invoker authentication, and approval. No live deploy, traffic change, IAM change, or data replay was performed.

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

## 2026-12-10 — Integrate intake foundation with the current main branch

Reconciled the foundation and main in a separate review branch. The shared CI runs all Python staging guards and keeps the Firestore emulator job; the handoff preserves the public notes from both branches. The existing release candidate and production are unchanged. The local test run verifies the integrated source, not the live staging connection or a user report.

## 2026-12-10 — Zero-traffic staging candidate verified

The reviewed foundation revision was deployed to the existing staging service at zero routed traffic. An authenticated read-only probe from the candidate runtime reached Intake, cursor, queue, and canonical Firestore state. No production deployment, traffic change, worker retry, or record mutation was performed. The preview requires review before the existing Scheduler may be allowed to process records. Normal chat write-through and mobile readback are not verified.

## 2026-12-10 — Bounded pre-promotion intake counts

Added a read-only summary for the already deployed, exact zero-traffic candidate. It compares the private candidate and existing Scheduler bindings; it emits only fixed outcome/status counts and never exposes row numbers, token, IDs, or values. Malformed responses, redirects, an unexpected tag, public access, or a traffic change stop the check. The sampled counts cannot clear a promotion or establish that receipts are final; a queue or unapplied records require independent review. No build, route change, worker call, or data write is part of this tool. Local offline tests pass. Live execution needs an authorized account.

## 2026-12-10 — Review matching itemized sales across request IDs

A new aggregate-sale request is held for review if an existing canonical aggregate sale has the same normalized store, date, total and full item-price breakdown. The worker and read-only preview report a fixed matching reason. Exact same-request resends retain their previous behavior, and distinct itemized sales are not merged. Existing receipts or transactions are never edited by this check. Cases with missing breakdowns, alternate store names, or an unmatched canonical record still require separate reconciliation. Local tests use synthetic records. This change is not deployed; the earlier zero-traffic candidate is unchanged.

## 2026-12-10 — One authoritative entry for a confirmed duplicate

When evidence identifies a single business event (for example, an earlier inactive review memo and its corrected executable report with the same store, date, total, and every item and price), keep only the executable input eligible for registration. Do not treat the memo as a second command. Check canonical state first: if the event already exists, do not replay either source; if it is absent and no queue write is pending, use the existing executable request ID once and verify the receipt and canonical readback. Keep audit evidence separate from active inputs. Never physically delete or shift rows from a cursor-backed intake table just to hide a duplicate; use the established receipt and archival process after verifying the survivor. Independent executable reports without enough evidence to prove one transaction still go to review. No deployment or data mutation is part of this handoff update.

## 2026-12-10 — Scoped staging sale readback

Added an owner-run, dependency-free read-only check for an individual sale. It pins the staging project and canonical path, verifies the existing canonical representation, reads two queue statuses in the same Firestore snapshot, and prints only sale-match counts and allowlisted statuses. A same-day/store/amount match without matching details is not proof of duplication, and a clear check does not authorize a write or routing change. No private sale details or request hashes are stored in this repository. Tested against synthetic Firestore responses; no production deployment, queue action, or data change.

## 2026-12-10 — Single approved staging sale without bulk replay

Added an operator-only, single-row path for an already reviewed itemized sale. It pins the project number, dedicated sheet and canonical document, and existing zero-traffic release. The operator must supply the exact source row, request fingerprint, and command fingerprint. The check mode only inspects and simulates. The apply mode rechecks the source and canonical, uses the existing durable request ID, CAS worker, and verified receipt writer, and never advances the general cursor or runs Scheduler. Existing or ambiguous matches and mismatched queues stop the run. Retries require inspecting the same original receipt, never a new ID. Synthetic tests cover dry run, scoped receipt writes, failure and repeat. No live write or deployment was performed; Cloud Shell needs valid Sheets and Firestore access.

## 2026-12-10 — Existing staging Sheets authorization fallback

The owner-run one-row operation stopped at the direct Sheets probe before any writes. Added a permission-only fallback for the already verified staging runtime identity. It requests a short-lived Sheets-only OAuth token only when the caller already has permission, holds it in memory, and retries the dedicated read probe before any queue or canonical action. It neither creates credentials on disk nor adds IAM grants; an unavailable token or unexpected sheet schema stops the operation. Dry-run uses the read-only scope. Offline synthetic tests pass. Existing staging service and production are unchanged; live access is not yet verified.

## 2026-12-10 — Split authorization model for a single-sale reconciliation

Added and unit-tested the Firestore half of an alternative for environments that cannot authenticate to Sheets from Cloud Shell. It accepts only one fresh privately read source snapshot bound to the row, source payload and original request ID. It never writes Sheets or advances the cursor; the existing queue retains the receipt correlation for the normal status reconciler. It detects preexisting and ambiguous sales before writes and preserves request-ID idempotence. Result deliberately distinguishes verified canonical state from an unchecked Sheet receipt. No owner CLI, live record write, or adjustment to credential permissions is part of this change. Full live verification and operator handoff remain pending.

## 2026-12-10 — Owner-side Firestore split runner

Added a runner for the Firestore half that uses the owner’s existing transient Cloud Shell token without a Sheets token or service-account impersonation. It verifies the staging project, candidate and data bindings; tests only the existing Firestore permissions; and accepts one privately delivered, freshly checked intake snapshot over standard input. The public checkout contains no private source payload. Success identifies canonical readback only; finalize the original Sheet receipt separately, and do not use this as evidence of normal automatic intake. Synthetic tests pass. No change to the running service, traffic, credentials, live records, or scheduler.

## 2026-12-10 — Verify settled intake receipts without replay

The status reconciler now checks that its current queue record is still bound to the same sheet and row, uses the stable settled timestamp, and requires a positive Sheets readback before finalizing. Firestore compares the source and settled result again in the finalization transaction. An already-finalized matching Sheets row uses a read-only check instead of a new write; conflicts remain visible without overwriting the row. Synthetic reconciler, Firestore queue, and Chat intake tests cover exact retries, changed receipt bindings, missing timestamps, and unverified readbacks. This does not replay owner data, change staging traffic, or prove that live chat intake works.

## 2026-12-10 — Exercise an exact single intake report without releasing the backlog

Added a single-row canary primitive that reuses the normal intake path and requires the exact previously reviewed source row. It rechecks the source before queuing and acknowledging it, never reads another row, and has no access to the live append cursor. A synthetic integration test checks queue application, receipt readback, and a fresh dashboard response for exactly one inventory and history entry while neighboring reports remain untouched. No endpoint, cloud access change, deployment, or live writes were made. A future authorized staging caller still needs to check canonical safety and run live readback separately.

## 2026-12-10 — Wire the one-report canary through the staging Scheduler entry

Added a disabled-by-default, time-limited staging canary mode to the existing authenticated Sheets intake route. The configured revision accepts only one already approved normal-chat BOX purchase with an exact source fingerprint; it pauses other write routes on that revision and never advances the normal cursor. It reuses normal queue/worker/receipt code and checks one persisted purchase and stock lot before reporting success. Conflicting purchases stop without being merged. The release script rejects promotion of the exact single-row revision. Synthetic HTTP and shell tests cover unauthorized calls, repeated calls, scope, expiry, and promotion refusal. No cloud deployment, runtime environment change, Scheduler retargeting, or real record was performed. Live authorization, purchase selection and readback remain separate gates.

## 2026-12-10 — Fail before building if single-report staging authorization is unavailable

Added a separate read-only preflight for the staged one-report workflow. It verifies the serving staging revision, private invocation policy, isolated data bindings and existing Scheduler target, then checks an already-authorized short-lived identity. It never prints a token, grants IAM, calls a worker, changes traffic, or provisions a build. If the existing authorization is missing or the configured audience does not match, stop before a potentially billable build. Synthetic positive and failure fixtures pass; live identities and any future build still require their own review.

## 2026-12-10 — Preserve pack sale receipts with a legacy category

Legacy Chat sale receipts using the PACK category now match only canonical pack stock. The original queue payload and request ID do not change; unsupported categories still fail closed. Synthetic tests verify pack-only inventory consumption, preserved BOX inventory, cost basis, and an idempotent retry using the canonical category. No existing intake row, stored state, runtime revision, or deployment was changed.

## 2026-12-10 — Preserve pending openings until their linked purchases settle

A pack-opening command referencing an active pack purchase now remains pending during the same Firestore transaction that would otherwise claim it. Waiting does not consume a retry attempt, move stock, or affect unrelated queue entries. Imported inventory without a purchase queue row still uses the prior canonical lookup. Shared source validation rejects malformed or oversized selectors rather than falling back to unrelated inventory. Synthetic tests exercise an opening arriving before its purchase completes, independent purchases, and a retry without replay. No existing records, jobs, or deployment were changed.

## 2026-12-10 — Select an isolated Sheets and Apps Script portability prototype

The owner excluded actions with possible extra charges. Documented an isolated, no-billing candidate using the current intake contract and an owner-only Apps Script adapter, rather than changing the live Cloud Run stack or reinstalling old V2. A synthetic snapshot restores and renders identical stock, history, and calendar content with the existing renderer. Routing, host-library dependencies, protection, quotas, and a verified up-to-date export still need testing before any live use. No deployment, live migration, storage or data change was made.

## 2026-12-11 JST — Exercise one-time report reflection in a synthetic Sheets workbook

Added a scratch-only Sheets processor and synchronous Advanced Sheets service adapter. It reuses the existing intake format and V2 reducer for purchase, sale, opening and lottery reports. Snapshot, request ledger, and receipt are committed together as RAW values; it re-reads the saved receipt and state. Exact replays do not alter stock or cash, conflicting request IDs go to review, and an opening waits for its matching pending purchase. The adapter requires the dedicated scratch marker and bounded tables, and verifies snapshot revision and SHA-256. Tests with a modeled workbook and mocked Sheets calls cover display readback, quota-batch failure, lost response, duplicates, and corrupted snapshots. No Apps Script deployment, live workbook, runtime trigger, migration, or traffic change. Next gates: bundle the existing parser and renderer for Apps Script, owner-only access, latest complete export, and a real Android/report acceptance check without re-sending a report.

## 2026-12-11 JST — Prioritize lottery announcement dates on the read-only calendar

The Schedule tab now opens a calendar-only page. The whole day cell is a link, including days without entries, and a selected date opens its complete list with selection highlighted. Result announcement dates show product, store, and known status; upcoming announcements are first, separate from confirmed/past results and from application deadlines or purchase deadlines. No guessed or invalid date is displayed. Same-store applications are kept separate; a repeated date within one application is shown once. Tests exercise the actual read-only HTTP route, navigation, empty dates, late-month and same-day visibility, and unchanged access control. A synthetic Pixel 7 browser emulation verified edge taps, selected day, empty date, month navigation, and no horizontal overflow. No private schedule data, runtime deployment, existing app update, or canonical write was performed. Hosted Android and current live intake verification remain pending.

## 2026-12-11 JST — Package and test the Apps Script scratch host offline

Added a local build that emits Apps Script code plus an owner-only manifest. The parser, shared command validation and existing fingerprint formats are reused; UTF-8 length no longer requires Node Buffer. The bundle supports an owner-checked read-only page, host-safe month/day links, and a manually enabled one-row synthetic editor test under the existing Sheets lock. It adds no POST, runtime trigger, public deployment or live data path, and refuses unsupported quote data. A VM smoke test executed the actual bundle without Node/browser globals, using fake Sheets, Session and Utilities, verifying owner rejection, atomic record and duplicate replay, stock and calendar rendering. Existing deployment and records were not touched. Actual private hosting/Auth on Android, a current complete export, market quote compatibility and one true Chat report end-to-end remain to verify.

## 2026-12-11 JST — Check backup freshness and Sheets fit without touching live state

Added a local, read-only preflight for a checksummed V2 backup and independently verified current revision and payload digest. It rejects stale backups, stale references, same-revision content differences, and invalid digests. A matching backup can still be rejected by the prototype's actual serialized cell limit or unsupported quotes. Output contains only fixed status and counts, with no IDs, digests, record values, or file path. The check neither imports nor authorizes replay; the current queue/receipt mapping must be reconciled separately. Synthetic CLI and guard tests pass. No hosting, migration, backup export, or live service change was made.

## 2026-12-11 JST — Reconcile receipt evidence without replay

Added an offline dry run that checks a verified matching backup against a separately captured intake and queue evidence set. It counts a report as applied only when the original payload hash, request and sheet/row bindings, successful queue outcome and canonical mutation agree. A new row is counted as unapplied for that snapshot only with an explicit absent request lookup, no matching canonical audit, and, when available, an absent event lookup. Missing lookups, pending work, collisions and conflicting source evidence are withheld. Tests use synthetic data through the actual parser, reducer and CLI; only counts are emitted. No data was moved, written, enqueued or deployed. A consistent live evidence cut, a fresh full backup and hosted Android readback remain unverified.

## 2026-12-11 JST — Keep pickup deadlines beside the announcement

The new dashboard shows a known pickup deadline beside its product and store on the announcement date. It no longer makes a second calendar event for the pickup deadline when a valid announcement exists. For multiple tentative announcements the deadline is shown only on the last one, or on the explicitly confirmed result date once known. A loss never displays a pickup deadline. If the only verified date is the pickup deadline it remains visible as an explicitly labeled fallback, without inventing a result date. Synthetic dashboard HTTP and Apps Script bundle tests cover cross-month deadlines, separate applications, losses, and empty pickup-day cells. No live data, service, or deployment was changed.

## 2026-12-11 JST — Check Android exports and preserve quote display offline

The snapshot and receipt preflight now accept the legacy Android export envelope as well as the checksummed format. They validate wrapper and payload revisions and preserve the payload exactly; a separately obtained current revision and digest are still required. The same 67-column scratch layout accepts larger chunks, bounded by the serialized UTF-8 request budget. Synthetic fixtures cover the older size ceiling, above-budget refusal, quote/record retention, and mismatches. The Apps Script bundle no longer refuses snapshots just because they contain market quotes. It can validate known shop HTTPS sources without browser URL globals and uses the same freshness and selling-unit checks; unverified or stale quotes are not treated as current. The synthetic bundle tests also cover the AMTAF link and valuation. No deployments, real imports, or price-fetch jobs were run. Verify fresh canonical history and hosted Android behavior before a live switch.

## 2026-12-11 JST — Check bounded multi-report recovery in the isolated prototype

Added an editor-only, disabled-by-default window of at most three consecutive synthetic rows. It keeps the existing locked and verified commit per report, uses one dependency-page lookup per report, and leaves waiting reports retryable after a purchase arrives. A soft time budget, contention, or uncertain response prevents visiting later rows in the window. Retrying the same window skips an already confirmed receipt and does not duplicate it after a simulated lost response. The bundle and offline tests use synthetic data only; no automatic trigger, live queue action, write, connection change or deployment. Hosted authorization and the latest authoritative history still require verification.

## 2026-12-15 JST — Apply a verified lottery delivery and its stock together in the private prototype

An ordinary lottery receipt still updates the lottery only. The isolated, manually run Sheets prototype can opt into recording a paid BOX receipt as one transaction: it requires the exact existing winning application, owner, result date and stored order number, with explicitly supplied purchase date, supported seal condition, quantity and paid product cost. It refuses an ambiguous order or a potentially pre-existing purchase/stock record. The existing atomic commit writes the updated lottery, one purchase, one inventory lot, the request ledger and receipt; the bundle reads them back and displays the fixture in stock and purchase history. Tests cover same-report retries, differing report IDs, an unlinked historical purchase even after its lot is gone, separate household orders, incomplete evidence and the disabled default. Existing review rows are not flipped in place because the live worker may have passed them. This release is not deployed; app data and intake are unchanged. The real current canonical state and the Android-hosted follow-through are still unverified.

## 2026-12-15 JST — Wire verified paid BOX receipts into the normal Cloud Run command worker

The normal scheduled worker now supports the verified receipt reducer behind TV2_ENABLE_VERIFIED_STOCK_RECEIPTS=true. It defaults off, requires the existing normal Sheets intake, queue and writes, and cannot be enabled in scoped canary mode. Only normal Chat requests whose durable queue claim carries a matching configured sheet hash and source row can take the stock-writing path; the direct enqueue API refuses paid stock receipts. The paid-order event key is separate from receipt-only events, so an earlier delivery report does not block a later verified payment. Duplicate order reports cannot add more stock, and an unmatched order or pre-existing purchase continues to require review. The dashboard needs no independent write: its existing inventory and history read the same canonical mutation. Synthetic tests exercise fake Sheets intake through the regular batch worker and CAS readback, authenticated /app display, an earlier receipt-only event, duplicates, wrong order, disabled or incorrect sheet binding, and direct API rejection. No Cloud Run deployment, flag, Scheduler, review row, account settings, or live data was changed. Enabling the feature still requires a separately authorized release under the owner's no-additional-cost constraint and verification of one real, reconciled order on Android.

## 2026-12-15 JST — Settle confirmed delivery status independently of stock

The normal configured Sheets intake now accepts an explicit status-only Chat delivery report. The reducer requires one matching existing winning BOX application by store, normalized product and exact household owner, and checks known dates; multiple matches and unspecified owners stay in review. The report date is recorded separately from the actual receipt date. A repeated report is harmless, and a later confirmed receipt date can fill the blank; inconsistent evidence is held. This path changes the lottery's receipt status only, not the purchase total, inventory, or purchase history. The calendar distinguishes the household owner, shows the receipt beside its original result, drops that entry's outstanding pickup deadline, and never fabricates a receipt date or adds a second calendar event. Mocked intake, durable batch, CAS, and authenticated dashboard integration tests cover same-product household wins, replay, later actual date, and unsafe matches. No release, live queue or status write, schedule change, or stock replay was performed. Existing review rows are not promoted in place; reconcile against the exact current application before applying one through the supported path.

## 2026-12-15 JST — Keep household distinctions internal to reconciliation

Remove personal/family labels from the result view. Inventory remains a household total and separate qualifying purchases are not collapsed just because the product names match. The existing owner check is used only internally to match a report to an existing lottery and to avoid marking a different entry received. The intake-to-dashboard test checks that only one of the two fixture entries is received and no household-person labels appear. No live change or deployment was made.

## 2026-12-15 JST — Verify the dashboard actually boots before promoting a revision

The owner-run trial deployment placed the reviewed UI candidate at zero traffic, but Cloud Run could not start it when promotion was attempted. The reported routing state kept the earlier UI at 100%; no worker or data mutation was run. The release-layout files and production dependencies successfully launched as a local Node process and denied unauthenticated access with HTTP 401, so the generic live PORT failure does not establish the root cause. Add an isolated CI job that builds and boots the same dashboard image context and verifies a private response, and log a fixed safe reason for staging binding, IAP setup, Firestore loading, or port binding failures. No environment values, full errors, email addresses, or data are logged by the diagnostic code. Review the failed revision's existing Cloud Run startup logs and configuration through an authorized deployment connection before any new promotion. No cloud deployments or live configuration changes were made by this patch.

## 2026-12-15 JST — Require startup evidence from the exact private candidate

Added a read-only dashboard release preflight for an authorized Cloud Run operator. It pins the project and revision, reads bounded stdout/stderr/system logs for only that candidate, and refuses to treat Cloud Run Ready alone as proof of startup. It also compares the current and candidate launcher, startup probe, service account, and login/data bindings. It outputs only fixed diagnostic categories and the previous revision to use as a rollback target; no logs or configuration values are displayed. An observed boot still needs a signed-in app check before any traffic change. Synthetic tests reproduce Ready without boot evidence, a platform startup failure despite prior boot evidence, and a launch configuration mismatch. Existing traffic and data were not changed, and no authenticated live logs were obtained.

## 2026-12-15 JST — Confirm the current dashboard URL was updated

The initial release candidate did not start because the existing service lacked the now-required staging project binding. The failed traffic request left the earlier revision serving all traffic; its rejected desired target was reset to that serving revision before another deployment. The owner reused the identical tested dashboard image, added only the required staging project binding, and staged the corrected revision at zero default traffic with the deployment health check. The owner opened the tagged calendar on Android after Google login and confirmed that the schedule rendered. The normal staging UI was then verified at 100% traffic on the corrected revision. The API/worker, Scheduler, and existing intake and inventory records were not changed. The reported receipts still require live intake and inventory reconciliation. The operation stayed within the confirmed free trial without upgrading billing.

## 2026-12-17 JST — Continue the existing staging calendar and daily reports

Based on the saved LivePocket branch above the reviewed foundation. Keep
notification dates distinct from announcement dates, handle partial notices
and inline deadlines, and exercise scheduled Gmail through the real queue
and worker against an emulator with synthetic messages. Add an opt-in
IAP-protected mobile form with local Japanese receipt OCR, duplicate checks
before enqueue and at application, household summaries, gross sales,
unconfirmed costs/fees and a separate shrink-removal transition. The source
release and dashboard preflight require explicit candidate settings.
Local tests passed for the available Node suite, Firestore emulator, Python
diagnostics and a mobile-width Chromium smoke check with simulated identity.
OCR needs owner review. Existing staging remains unchanged. Cloud release,
live Google authentication for the candidate, OAuth, Scheduler, pending
receipt reconciliation and canonical readback are outstanding. See
docs/LIVEPOCKET_INTAKE.md for the release and rollback checks.

## 2026-12-17 JST — Recognize the ticket win and nationwide venue variants

The previous matcher missed an explicit Japanese win phrase. Accept it and
extract the selected store from ticket labels for nationwide venues. Multiple
store candidates still require review. Verified paired notices in both orders
and replay, plus synthetic conflict and conditional-language tests. No live
records changed. Deployment and signed-in readback remain outstanding.

### 2026-12-17 — Interrupted command recovery and mobile status

Batch workers now reclaim only newly marked expired leases. Historical processing
rows are left untouched. Missing pending-order index queries fall back to a
bounded single-field read for at most 50 pending rows, otherwise fail closed.
The signed mobile form can recheck a receipt against both transaction and audit
records without enqueueing or putting the identifier in a URL. Local queue and
application tests passed. Added emulator coverage for interruption before
purchase save and after sale save, stale workers and repeated receipt checks.
No deployment or live data changes. Candidate access, scheduler diagnosis and
signed-in verification of real data remain outstanding.

### 2026-12-17 — Receive a specific LivePocket win from its calendar entry

When mobile reporting is enabled, dated and undated outstanding wins link to
a prefilled receipt. Recheck the application, product, store, status and dates
in the worker. One purchase mutation records receipt, stock and history. The
same win has a stable request ID, distinct wins stay separate and an unlinked
matching purchase still blocks a suspected duplicate. Local tests passed for
replay, mismatches, late notices and two wins. Extended the Firestore emulator
scenario to read back the linked purchase and eventual sale. Not deployed.
Still requires trial and access checks, zero-traffic testing and live readback.

### 2026-12-17 — Owner-only Apps Script daily ledger

A separate synthetic page was deployed for the owner and upgraded from 01
to 02 at its existing address. This follow-up bundles the existing dashboard,
mobile parser and command reducers for a user-scoped Apps Script ledger. It
does not connect Cloud Run or import historical data. Two bounded compressed
slots are verified before switching the pointer. Tests run in a separate
namespace. Photo recognition requires browser TextDetector support.
Run build.mjs with esbuild 0.25.12 on PATH, then verify.mjs. Local mock tests
passed for purchases, opening, sales, retry and interrupted writes. Daily UI
deployment, hosted verification and Gmail are outstanding at this commit.

### 2026-12-17 — Hosted ledger and waiting reports

The owner-only editor preview and deployment 03 passed separate user-property
storage readback with duplicate synthetic purchase/sale, and the live ledger
stayed empty. One first load during rollout failed, then a reload succeeded.
Preview verified a calendar day and editable short-report fields. No Cloud Run
or previous records changed. This update retries one failed read and saves
orders and ambiguous stock reports separately until resumed. Offline is the
default build. Alternate TV_BUILD_MAIL=yes plus mail-opt-in.json is for local
tests only pending owner decision. No mailbox or trigger authorization granted.
Both build variants passed verify.mjs with synthetic inputs, including DMARC
rejection, replay and order receipt. Version 04 rollout still pending.

### 2026-12-17 — Apps Script 04 deployed and checked

Verified the editor-only candidate before updating the same MYSELF web app
from version 3 to 4. The normal address opened the asset dashboard, inventory,
history and calendar. Isolated hosted storage test, two deliveries each of the
same purchase and sale, read back one purchase, one sale, one BOX remaining
and JPY 1,200 profit. The normal user ledger still showed zero history rows.
No real transaction, migration, Gmail permission, trigger or Cloud Run change.
Photo recognition is device dependent. The mailbox search scope is undecided.
Keep the default offline build until permission is given. The previous web
app version remains available for rollback. No private links in the repository.

### 2026-12-17 — Authorized read-only lottery intake candidate

Owner selected the multi-retailer scope, Gmail read-only and hourly scheduling
for the private web app. Build with TV_BUILD_MAIL=multi, esbuild 0.25.12 and
the optional mail manifest. Search limited to a rolling 30 days. Plain-text
evidence, matching authenticated sender, explicit application ID and exact
product/store are required. Unknown and conflicting matches stay out of the
calendar. Review entries show only sender domain and date. The test ledger,
application inbox, older deployments and inventory are separate. Verified
synthetic reversed notices, retries, deadline display data, conflicts, spoofing,
orders and sales. Hosted authorization, rollout and actual sync pending.

### 2026-12-17 — Handle native Gmail bytes and display bounded failure categories

Version 05 was authorized and deployed privately. First sync returned an error with no change in the displayed revision or hourly status. Accept byte arrays as well as encoded body strings. Surface only fixed stage and failure names. Local synthetic ledger, mixed byte formats and multi-store tests passed. Candidate and scheduled delivery still need hosted verification.

### 2026-12-17 — Support plain selected branches on nationwide tickets

Private version 06 passed manual Gmail sync, repeat scan, calendar and unchanged stock/history readback. The hourly trigger was registered but unattended execution is unverified. Handle unbracketed branch-only and branch plus card-product tickets, rejecting ambiguous selections. Revisit only unresolved LivePocket review records from the earlier parser once. Local parser and bundle tests passed including duplicate, auth and closed review safeguards. Candidate pending private rollout. Cloud Run unchanged.

### 2026-12-17 — Verify private version 07 after rollout

Updated the same owner-only Apps Script deployment after testing the candidate. Read back schedules and undated entries after the scoped retry. Repeating sync found no additional work. Isolated purchase and sale replay passed hosted readback without writing to the real ledger. One hourly trigger registered, first unattended execution still unverified. Other uncertain messages remain for review. No historical import or Cloud Run changes.

### 2026-12-17 — Keep mobile report action intact and avoid loading layout jumps

Use an indivisible mobile report button, flexible header, dark root canvas and fixed loading feedback. Local Chromium touch checks at five narrow widths passed report navigation and return. Bundle checks passed. Version 07 hourly execution observed. Candidate pending hosted verification. External login flashing unconfirmed.

### 2026-12-17 — Verify mobile report fix on private version 08

Candidate and same owner-only endpoint both displayed a single 44px-high report link. Opened report, returned to dashboard and verified calendar navigation without submitting a transaction. No changes to storage, permissions or Cloud Run. Android Brave flashing outside the app remains unverified.

### 2026-12-17 — Allow batch acknowledgement of the displayed mail review list

Add inline confirmation and compare the displayed review digest under lock before clearing. Synthetic tests passed for stale lists, repeated confirmation, hourly replay and unchanged ledger. Candidate pending private deployment. Google-hosted notice is outside the application frame.

### 2026-12-17 — Verify batch acknowledgement on private version 09

Verified the candidate and same owner-only URL after rollout. The batch count, confirmation and cancel behavior were checked without acknowledging real notices. Commit path tested with simulated data only. Google notice remains outside the application iframe.

### 2026-12-17 — Highlight confirmed lottery outcomes in day cells and event details

Show separate win and loss counts on mixed days, promote confirmed status above the product and use full width for event details. No inference from elapsed time or changes to data. Dashboard and LivePocket tests and private bundle checks passed. Candidate awaits private deployment.

### 2026-12-17 — Verify visible lottery results on private version 10

Checked the same dated loss on the candidate and deployed owner-only URL. The day cell shows the explicit result and the detail badge appears above store information. Presentation change only. No changes to stored records or access.

### 2026-12-17 — Connect owner BOX quotes to current holdings

Add owner-only opening inventory with source references, tape conditions, three-shop X quote entry, expiry and quantity-weighted valuation. Unknown cost stays unknown. Multi-mail bundle verification and 49 targeted tests passed including isolated replay and sale checks. Pending candidate and owner deployment. Quote collection depends on visible public shop posts and external scheduling. No production data or Cloud Run change.

### 2026-12-17 — Verify owner release 11 and assert combined result and pickup labels

Verified candidate login, existing data and calendar before updating the same self-only Apps Script deployment from version 10 to 11. Reopened the live page and verified persisted holdings, partial pricing and matching dashboard totals. No Cloud Run change. Daily job scheduled, unattended execution still unverified. Updated stale CI assertions to require both win and receipt labels on announcement day and no duplicate receipt on delivery day. All 14 intake tests passed locally.

### 2026-12-18 — Add annual sale breakdown, reference records and single card pricing

Add yearly and cumulative gains, separate sealed, pack and card totals, unknown basis controls, CSV, evidence supplements and isolated historical references. Connect dated single card prices by name, number, finish and lot with expiry. Tested in the multi-mail bundle with synthetic records for duplicates, loss, incomplete costs, rejected quotes and repeated sale. Owner candidate not deployed yet. No private records included. No Cloud Run changes.

### 2026-12-18 — Document private version 12 deployment

Version 12 deployed on the same owner-only Apps Script URL after testing the candidate dashboard, calendar and history. Verified both annual views and preserved valuation after reload. CI passed on the implementation commit. No historical rows or card holdings loaded pending owner reconciliation. CSV export tested for content in the isolated bundle, not on Android. Scheduled unattended execution remains to be observed. Version 11 remains available for rollback.

### 2026-12-18 — Record balanced pre-count card receipts without depleting current stock

Add an owner-only itemized historical card receipt with date limit, stable receipt key, duplicate guard and count and total validation. Keep unknown cost and expenses unset. Include breakdown in annual CSV and preserve current inventory. Synthetic receipt, card, ledger and mail bundle tests passed. Pending owner-only deployment. No Cloud Run changes.

### 2026-12-18 — Verify private release 13

Tested history, existing totals and calendar on the candidate before updating the same self-only Apps Script deployment. Verified one historical receipt, its unchanged sale total after physical stock registration, and the combined asset value after dated card quotes on reload. CI passed. Unconfirmed conditions remain unpriced. Version 12 is available for rollback. No Cloud Run or sharing change.

### 2026-12-18 — Default single cards to mint and separate sale assessment

Default current ungraded and legacy good singles to mint on read and preserve corresponding quote matches. Keep explicit damage and historical transactions. Grade at sale no longer blocks matching a mint holding. Actual sale price drives proceeds. Multi-mail bundle and 55 targeted tests passed. Owner-only candidate pending. No Cloud Run change.

### 2026-12-18 — Verify owner release 14

Confirmed owner-only candidate calendar, existing valuation and default grades before updating the same URL to version 14. Verified a dated quote, combined totals and preserved sale proceeds after reload. No Cloud Run change. Version 13 remains available for rollback. The scheduled check has not yet been observed unattended.

### 2026-12-18 — Reconcile reference sales and confirm pending card finishes

Add source notes, gross margins, partial expense evidence, optional travel allocation and card finish confirmation. Unknown costs remain unresolved. The multi-mail bundle verification and 55 regression tests passed locally including isolated replay checks. Owner deployment still at version 14 pending preview. Prices require dated matching sources.

### 2026-12-18 — Apply owner blank fee rule and guard BOX prices

Version 15 was deployed to the unchanged owner-only URL after preview. Readback verified variant, annual references, isolated ledger and stock counts. Version 16 candidate treats empty sale fees as zero for reporting only, preserves missing costs and allows subsequent fees. Restrict price list to held goods and reject explicit cartons or fourfold jumps against matching regular quotes. Local multi-mail tests passed including later fee entry and price checks. A first price without a comparator still requires unit review.

### 2026-12-18 — Record owner version 16 deployment verification

Version 16 is live at the unchanged owner-only Apps Script deployment. Version 15 remains available for rollback. Candidate and production readbacks verified the existing revision, holdings, calendar, individual sale sums and annual totals. GitHub checks passed. CSV generation tested locally, browser download completion not observed. A scheduled price refresh and new incoming mail still require fresh live events. No Cloud Run changes or permission expansion.

### 2026-12-18 — Add owner handoff receipt lookup and preserve pending links

An optional ticket now follows a mobile report through holding and receipt, with read-only status lookup. It cannot bypass existing transaction matching. Restored pending form IDs after the grade guidance changed the form label. Documented the private checkpoint protocol for future agents. Verified the multi-mail bundle with simulated interruption, replay, held orders, dismissed reviews and read-only checks, plus 55 local regressions. Owner deployment still at v16 pending preview. No background access to chats or new OAuth scopes.

### 2026-12-18 — Verify handoff release on the existing owner deployment

Version 17 deployed with the original owner-only settings. Preview and live readbacks verified calendar loading, optional ticket input and a negative lookup without altering state. Positive lookup, interruption and replay were tested only in isolated storage. Version 16 is the rollback target. Drive checkpoints are written by a connected assistant during work, not by a background message listener. No legacy queue or Cloud Run change.

### 2026-12-18 — Add bounded buyback trends and portfolio reports

Store compressed monthly user-only history outside the two ledger slots. Reserve space for ledger writes first. Record on price and inventory updates and during the existing 15 JST sync. Add local SVG plots, on-page signals, target prices, route comparison, sales and draw breakdowns and explicit pull links. Verified multi-mail bundle, 400 synthetic days, rollover and failed history writes, plus 55 regressions. No new triggers, scopes or paid APIs. Version 17 still live pending candidate verification. Gaps remain gaps and older snapshots can expire early under capacity pressure.

### 2026-12-18 — Keep previous day posted quotes separate from current assets

Manual snapshot can initialize yesterday from retained eligible dated quotes only, without inventing a past asset amount. Chart cursor selects the most recent recorded product day. Tested repeat initialization, absent prices and expiry in the local bundle. Owner version 17 unchanged pending candidate verification.

### 2026-12-18 — Transport nested chart series as a JSON string

Candidate exposed the selector but failed to draw the empty series in Apps Script. Explicitly encode data, render a failure notice and test the empty chart in a local DOM. Bundle tests passed. Preview must be rechecked before changing deployment 17.

### 2026-12-18 — Verify owner release 18 and first history readback

Version 18 is live on the same owner-only deployment. Rollback target is 17. A fresh tab rendered the chart, dates, series totals and calendar. Initial snapshot and reload preserved the existing ledger and separated prior dated offers from current values. An existing tab may need reopening. Automatic collection is pending its first scheduled run. Alerts are in-app only. Historical opening links cannot be inferred. No external API, scope or new recurring job was added.
