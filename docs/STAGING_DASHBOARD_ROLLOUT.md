# Toreca Vault staging dashboard rollout

Status: the dashboard code is part of draft PR #105. A successful Cloud Run deployment, IAP login, and mobile end-to-end review have not been verified.

## Isolation and access

- The dashboard is a separate read-only Cloud Run service. It must not share deployment or IAM changes with the existing API/worker service.
- Keep the dashboard private and require Google IAP authentication plus an explicit application allowlist.
- Grant the dashboard service account read-only Firestore access to the staging data it needs.
- Keep project identifiers, owner emails, document IDs, and credentials in private runtime configuration. Do not commit real values.
- Do not enable public access, write routes, imports, queue workers, or production data access as part of dashboard rollout.

## Verification required before use

1. Review the deployment script, target project, active account, IAM changes, and expected cost.
2. Deploy only the separate dashboard service in staging.
3. Verify IAP login and the allowlist from a mobile browser.
4. Confirm the dashboard reads the intended staging canonical data and that calendar navigation, inventory, history, and category scrolling work.
5. Confirm the original API and its scheduled intake remain unchanged.

A staging dashboard view does not prove that chat intake, queue processing, canonical readback, or production migration works. Keep the app marked non-operational until those paths pass a separate end-to-end review.
