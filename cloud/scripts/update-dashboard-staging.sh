#!/usr/bin/env bash
# Update only the code of the existing staging dashboard from a committed checkout.
set -euo pipefail
project="project-8ff0bbc4-675d-4596-a8a"
region="asia-northeast1"
service="toreca-vault-ui-staging"
scope=(--project="$project" --region="$region")
cd "$(git rev-parse --show-toplevel)"
commit=$(git rev-parse HEAD)
if ! git diff --quiet HEAD -- cloud/Dockerfile.dashboard cloud/src cloud/package.json cloud/package-lock.json v2/core.js; then
  echo 'Commit dashboard source changes before deploying.' >&2
  exit 1
fi
account=$(gcloud run services describe "$service" "${scope[@]}" --format='value(spec.template.spec.serviceAccountName)')
if [[ "$account" != "toreca-vault-dashboard@${project}.iam.gserviceaccount.com" ]]; then
  echo 'Existing dashboard identity could not be verified.' >&2
  exit 1
fi
context=$(mktemp -d)
trap 'rm -rf "$context"' EXIT
git archive "$commit" cloud/Dockerfile.dashboard cloud/package.json cloud/package-lock.json \
  cloud/src/dashboard-{server,auth,client,view}.js cloud/src/firestore-store.js \
  cloud/src/{buyback-quotes,grok-buyback-reported,owner-single-buyback-reported}.js v2/core.js |
  tar -x -C "$context"
mv "$context/cloud/Dockerfile.dashboard" "$context/Dockerfile"
revision=$(gcloud run deploy "$service" "${scope[@]}" --source="$context" --quiet \
  --format='value(status.latestCreatedRevisionName)')
if [[ -z "$revision" || "$revision" != "$service"-* ]]; then
  echo 'Deployment returned no dashboard revision.' >&2
  exit 1
fi
gcloud run services describe "$service" "${scope[@]}" --format='json(status)' |
  python3 -c '
import json, sys
revision = sys.argv[1]
status = json.load(sys.stdin)["status"]
serving = sum(row.get("percent", 0) for row in status.get("traffic", [])
              if row.get("revisionName") == revision)
if status.get("latestReadyRevisionName") != revision or serving != 100:
    sys.exit("Dashboard revision is not confirmed serving all traffic.")
print("Dashboard revision verified serving 100%:", revision)
' "$revision"
