# LivePocket Gmail intake (staging only, off by default)

The dashboard reads canonical lottery records. This path feeds LivePocket Gmail
messages through the existing outbox and command queue. It does not read a
spreadsheet or write inventory, transactions, prices or payments.

- Accepts official application/result templates with the same explicit
  application number in subject and body, and Gmail's LivePocket DMARC pass.
  Uses a hashed application identity; no Gmail body, raw application number,
  or raw message ID is saved in the canonical record.
- Stores announcement dates separately from conditional sales windows.
  An unknown announcement has no calendar date; it is listed separately.
- Identical replays are idempotent. A result arriving first may make a result
  record; the application adds its known date without reopening it. A
  conflicting result or possible existing manual entry requires review.

## Verification gate

1. Run `npm test`, then verify the Gmail-to-canonical-to-calendar tests.
2. Do not turn on `TV2_ENABLE_LIVEPOCKET_GMAIL` until the existing staging
   command worker, Scheduler OIDC, and Gmail read-only authorisation have
   all been verified. Do not use a broader-scope OAuth grant. A host with this
   flag expects a staging project match, the staging canonical document,
   regular command queue/worker, and `TV2_GMAIL_OAUTH_CLIENT_ID`,
   `TV2_GMAIL_OAUTH_CLIENT_SECRET`, and `TV2_GMAIL_OAUTH_REFRESH_TOKEN`
   injected from approved secret configuration. Never commit these values.
3. Use the existing authenticated Scheduler route and command worker.
   The scan has a separate LivePocket cursor and message/outbox ledger.
   Read back at least one known pending application and one confirmed result
   in the signed-in calendar before declaring the live intake complete.
   Check older manual records for duplicates before any historical backfill.
4. Leave the current route unchanged if credentials, zero extra cost, or the
   staging read-back cannot be verified. The parser and dashboard change do
   not require a new service, public endpoint, or paid resource.

## Daily staging candidate

A result's delivery date is kept separately as notifiedDate. Only an explicit
announcement goes on the date grid. A month/day without a year is usable only
within the single calendar year bounded by application and sale. Unscheduled
applications and results remain accessible from the month overview. Windows
are attached to their first day. A sale period is not proof of receipt.

Before release, compare the candidate head against main, the reviewed
foundation and LivePocket branches. Check remaining trial credit, service
identities, current serving revision names, actual image digests, login and
data bindings, queue isolation and pending work. Keep the previous revisions
and traffic allocation available. Do not drain a historical backlog to test
a deployment. The API release guard accepts the daily branch only with
TV2_DAILY_RELEASE_SHA set to the reviewed full SHA and matching the remote
tip. The staging operator workflow only checks metadata.

Stage the API and UI separately with zero default traffic. Preserve all
existing login, secret, project, database and IAM bindings. Use the private
tag for signed-in read checks and inspect candidate startup logs. The report
page is off unless TV2_ENABLE_MOBILE_REPORTS is true on the staging UI.
The release preflight must also explicitly expect that setting via
TV2_EXPECT_MOBILE_REPORTS. The normal POST origin is derived from the
verified staging service audience. Tagged hosts are not accepted for writes.
Keep the switch off until the dashboard can read the snapshot and inspect
and create queue requests, and the corresponding authorized staging worker
is confirmed. The report route never calls canonical save. Grant no public
access. Receipt OCR loads local Tesseract.js assets only after login, runs
on device and posts only owner-reviewed text. Review dates, prices and one
item at a time. Supply a distinct identifier for an otherwise identical
second transaction and reuse it on retries.

Verify the existing authenticated scheduler bindings for the tick and
command worker independently. Do not replace the Sheets job. Verify Gmail
read-only scope and approved runtime secrets before enabling the scan.
After checking signed-in rendering and binding, promote only the verified
revision names. On failure restore the recorded traffic allocation and
pause the new intake triggers. A traffic rollback cannot undo writes.
Read back the same application, request, audit, inventory, history and
sales values after a repeat scan or submission before declaring release.
Use synthetic records only in an isolated test environment.
