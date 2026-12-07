# Public Git history cleanup policy

Updated: 2026-12-07

## Goal

Remove private or owner-specific material from a public repository's reachable Git history without losing the current application source. Editing the current file or force-updating one branch does not complete a history cleanup.

## Required scope

Before rewriting history, inventory every public ref and its current tip:

- all branches and tags;
- open pull request head branches, including stacked pull requests;
- any other public ref that can keep old commits reachable.

At the time this policy was recorded, the repository had 116 branches, six open pull requests, and no tags. The open PR head refs were #107 `fix/staging-dashboard-history-calendar-20261115`, #106 `feat/staging-inventory-sheet-view-20261112`, #105 `build/cloudrun-firestore-foundation-20261103`, #14 `fix/v2-restore-card-quotes`, #7 `chore/v2-post-migration-hardening`, and #2 `verify-pending-batch`. PRs #106 and #107 are stacked on #105; the others target `main`. The six PR head branches and `main` were reported as unprotected in a read-only branch check; verify protection and exact head SHAs again before any write.

## Safe execution sequence

1. Use an authenticated full clone and a history-rewriting tool such as `git-filter-repo`. Do not use single-file edits or a PR-only squash as proof of removal.
2. Define the exact paths or sensitive values to remove. Keep the latest safe versions of needed documentation and code.
3. Save a ref map and recovery copy in private, access-controlled storage. Do not create a public backup branch or publish old objects.
4. Rewrite all affected refs while preserving the intended current tree and pull request changes. Review how stacked pull requests will be rebased or recreated before pushing.
5. Scan every rewritten ref and confirm the targeted content is absent. Recheck branch and PR heads on GitHub after force-pushing.
6. If GitHub still serves cached commit, diff, or pull-request views containing removed material, request GitHub Support to purge those cached references. Rotate any credential that was ever exposed.
7. Record exactly which refs were rewritten and what GitHub cache cleanup remains.

## Stop conditions

- Do not force-update only one branch when other refs may retain the old history.
- Do not merge or deploy the staging application as part of history cleanup.
- Do not report the cleanup as complete until all in-scope refs and GitHub-visible PR views are checked.
- If a full authenticated clone or a verified ref inventory is unavailable, stop before rewriting. Do not ask the owner to relay screenshots or run ad hoc commands.

## Current status

The current tracked files were sanitized and scanned on 2026-12-07. The historical rewrite is **pending**: the full repository executor was unavailable, so no history ref was force-updated. The application PR remains a draft.