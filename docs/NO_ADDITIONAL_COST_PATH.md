# No-additional-cost path for Toreca Vault

Decision: prototype a private, owner-only web app using Apps Script and Google Sheets, keeping the current intake contract and reusing the current reducer and screen renderer. Keep the Cloud Run/Firestore deployment and the older Apps Script project unchanged. The prototype is not a cutover or a migration authorization.

## Why this path

- The current Cloud Run stack can fit within the free allowance but doesn't cap charges. Reusing an existing image would not apply the latest code and would not cap usage. A billing alert is not a hard stop.
- A new private Apps Script project on its default project and an existing-account spreadsheet avoid Cloud Run, Artifact Registry, pay-as-you-go Firestore, external price APIs, and extra Scheduler jobs. Sheets API quota errors do not bill; ordinary Apps Script quotas interrupt executions. Treat storage/account capacity and quotas as hard operating constraints: do not sign up for a paid plan, raise quotas by switching billing tiers, or enable any billable endpoint.
- Using only a static host would preserve an interface but has no durable private writer. The Apps Script route can preserve both the existing intake format and an authenticated read-only display.

Official references: [Cloud Run pricing](https://cloud.google.com/run/pricing), [budget limits](https://docs.cloud.google.com/billing/docs/how-to/budgets), [Sheets API quotas and pricing](https://developers.google.com/workspace/sheets/api/limits), [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas), [Apps Script web app access](https://developers.google.com/apps-script/guides/web).

## Prototype acceptance gates

1. **Never rebuild history from Intake.** Require an existing verified latest snapshot that includes purchases, sales, stock, calendar records, and durable request IDs. Verify revision, digest and counts. The reviewed Sheets intake and old exports are not enough. If an up-to-date export cannot be verified without a potentially billable action, stop before live migration.
2. **Prototype against synthetic data in a private scratch spreadsheet.** Keep canonical tables, request ledger and receipts in the same workbook so a single Sheets batch can update them atomically. Use a script-wide lock and deterministic per-report IDs. A timed-out response must read back the same receipt, not apply twice. Do not store snapshots in Apps Script Properties. Do not add triggers to the current intake or allow two implementations to write the same live data.
3. **Reuse the dashboard rather than redesign it.** A synthetic snapshot round trip already renders the same asset, stock, calendar and history HTML. Integration work remains: the current renderer calls browser/Node helpers transitively, server authentication is tied to IAP, and month/history links target the Cloud Run route. Retain the renderer and rules; adapt only their environment, routing and auth first. The Apps Script access setting must be owner-only, and no public link, anonymous access, OAuth token, or private data may be committed.
4. **Bound the trigger and leave pending items retryable.** Start with one approved synthetic report, then measure a small batch and verify the Apps Script execution/trigger-runtime quota. If the cap is reached, leave later reports pending; do not spill over into Cloud Run.
5. **Only consider a live switch after phone verification, a latest snapshot match and one exact receipt and dashboard readback.** The older Apps Script deployment, Cloud Run, Firestore, existing intake and all commercial integrations are out of scope during this prototype.

## Local scratch package

`cloud/apps-script-scratch/` builds an owner-only standalone Apps Script package. See its README for the offline build and the isolated synthetic acceptance procedure. The generated package is not deployed or bound to the owner's existing intake. It refuses live-style request IDs. Its read-only preview can preserve stored quotes and apply the existing freshness and selling-unit rules without fetching prices. Verified current history, representative quote readback and an actual owner-only browser check are still release gates.

## Offline snapshot gate

Run `node cloud/scripts/check-private-sheets-snapshot.js backup.json < independently-verified-reference.json` on a local checksummed backup artifact or the Android legacy V2 export (Settings → V2バックアップ → V2正本を書き出す). The checked legacy wrapper is converted in memory; no file is rewritten. The reference is a private JSON object containing the independently observed canonical `revision` (number) and `payloadHash` (lowercase SHA-256 in the backup artifact's canonical format). Do not derive this reference from the candidate backup or commit either file. If that independent evidence is unavailable, do not infer freshness from the date, file name, or counts. A match checks the snapshot against the scratch host's bounded cell encoder; source links from stored quotes still have to meet the renderer's shop and freshness checks. It does not import, certify hosted behavior, or reconcile queue and receipt IDs.

## Offline receipt reconciliation

Run `node cloud/scripts/check-private-sheets-receipts.js < private-evidence.json` with one local JSON envelope. It reads only stdin and emits only counts; it creates no receipt or replay plan. For offline tests use synthetic input. Before using real evidence, independently capture a consistent cut of the authoritative state, queue and exact source rows, with no writers advancing the cut. Do not manufacture evidence or derive the independent reference from the backup.

- `backup` is the complete backup artifact or legacy export object. `reference` is the independent current `{revision, payloadHash}`.
- `evidence` repeats that same `revision` and `payloadHash`, and contains the independently verified `spreadsheetIdHash` and bounded lists `intake`, `requests` and `events` (up to 1,000 each).
- `intake` contains exact `{rowNumber, values}` A:G ranges from the same source sheet. Each found request keeps its original queue fields: `requestId`, `status`, `resultCode`, `updatedAtMs`, `payloadHash`, `businessEventKeyHash`, and `intakeReceipt` (original sheet hash and row). An independently confirmed absent request is `{requestId, status:"missing"}`.
- Each found event lookup uses `{eventKeyHash, status:"present", requestId}`; each independently confirmed absent event uses `{eventKeyHash, status:"missing"}`. Omitted lookup evidence means unchecked, never absent.
- `knownApplied` means the checked source/payload, queue and exact canonical mutation corroborate one another. `unappliedAtSnapshot` is relative to the inspected cut and exact identities; it does not resolve semantic duplicates under undiscovered IDs, validate stock dependencies, or authorize future replay. `unknown` and `conflict` require resolution before proceeding. A zero exit code does not approve cutover.
