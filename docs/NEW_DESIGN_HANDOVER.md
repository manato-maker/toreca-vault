# New design — public architecture status

## Privacy boundary

This public document describes software behavior only. Owner purchase, inventory, sale, card, lottery, Gmail, and account records are maintained in private storage and must not be copied into this repository or its public issues, pull requests, tests, or logs.

## Intended data path

A private report intake records one immutable request with a stable request ID. A staging worker validates it, checks for a repeated request or business event, queues it once, applies a deterministic state transition with revision compare-and-swap, then verifies the canonical readback before reporting completion.

A queued or accepted receipt is not proof of canonical registration. Ambiguous or incomplete reports remain in review and are not guessed.

## Current state

The code in this branch is a development foundation. The live normal-chat-to-private-intake-to-queue-to-canonical-state-to-dashboard flow has not been verified end to end. Production data, legacy queues, and owner records are outside the scope of this branch. Do not enable staging writes or workers until the release runbook checks pass.

## Implementation gates

- Confirm private service authentication and the exact staging project.
- Confirm the canonical state and backup/restore approach.
- Verify queue deduplication and receipt correlation using synthetic data.
- Verify staging readback and dashboard display without touching production.
- Keep runtime secrets outside GitHub source and CI logs.
- Promote only after a reviewed release and a demonstrated rollback path.

## Development rule

Use synthetic values in fixtures and examples. Keep one-off owner data repairs out of the regular intake code path and out of public history.
