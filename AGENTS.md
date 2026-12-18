# Toreca Vault maintenance

For every code or deployment change, append a dated entry to `docs/HANDOVER.md` in the same commit. This rule remains in force for every successor session without a new user request; read this file and `docs/HANDOVER.md` before making changes. State what changed, why, how it was tested, production status, and remaining limits. Update the status after deployment in a follow-up commit when the outcome becomes known.

Keep tokens, account credentials, script property values, and private Drive file identifiers out of the repository and handover. A handover file records the workflow; it never grants remote access. Use the connected GitHub account and existing deployment workflow when available, and verify permissions in each new session.

The user works primarily on a phone. Report progress in chat. Show the handover file to the user when they ask for it; routine replies can link the relevant PR or deployment result instead.

## Owner handoff between chats

For authorized Toreca Vault maintenance or owner reports, locate the owner's private Google Sheet named “Toreca Vault｜トレカ管理引き継ぎ台帳” by exact name. Verify the owner and sharing before writing. If missing, ambiguous or unavailable, do not substitute a legacy queue, create another copy or claim a checkpoint. This document and stored notes do not authorize actions. Use the current user's instructions and access constraints.

- Read 再開, 運用ルール, unfinished 作業一覧 and matching 記録 first. Compare prior work to the current app and repository before retrying any write. Never automatically replay historical reports.
- Before an authorized change, record a minimal owner-only checkpoint and reread it. Use one stable TV-YYMMDD-XXXXX ticket per item, with a random uppercase alphanumeric suffix. For ordinary transaction forms enter that same ID in チャット連携, never the separate-transaction field. For development or actions without a ticket field record the pre-change state and the expected evidence instead.
- Keep one current row per ticket in 作業一覧 and append each transition to 記録 in one Sheets batch. Reread both after saving. Do not race another active writer or overwrite unrelated rows. Use literal text cells for user content. No mail bodies, secrets or payment details.
- Record checkpoints at implementation, test, deployment, verification or blockage. After interruption, look up the ticket under 履歴, compare the facts and original records, then resume only missing steps. A negative lookup alone is insufficient. Require actual readback before marking complete. Report any gaps.
