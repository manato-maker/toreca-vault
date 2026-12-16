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
