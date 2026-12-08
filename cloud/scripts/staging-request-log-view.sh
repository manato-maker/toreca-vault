#!/usr/bin/env bash
# Run as the existing project administrator. The workflow never runs this script.
set -euo pipefail
project=project-8ff0bbc4-675d-4596-a8a
service=toreca-vault-staging
location=${TV_STAGING_LOG_BUCKET_LOCATION:-global}
[[ $location =~ ^[a-z][a-z0-9-]{0,62}$ ]] || { echo "Invalid log bucket location"; exit 2; }
view=tv-staging-request-status
member="serviceAccount:tv-staging-intake-checker@${project}.iam.gserviceaccount.com"
filter="source(\"projects/${project}\") AND resource.type=\"cloud_run_revision\" AND resource.labels.location=\"asia-northeast1\" AND resource.labels.service_name=\"${service}\" AND log_id(\"run.googleapis.com/requests\")"
scope=("--project=$project" "--location=$location" "--bucket=_Default")
binding=("--member=$member" "--role=roles/logging.viewAccessor")
case "${1:-preview}" in
  preview)
    echo "Preview only. Target _Default/$location/$view"
    echo "$filter"
    echo "Use grant to create or verify this view and grant its reader access; revoke removes the binding."
    ;;
  grant)
    [[ "$(gcloud projects describe "$project" --format='value(projectNumber)')" == 235108293761 ]]
    # If describe failed for any other reason, create must still succeed before granting.
    if ! gcloud logging views describe "$view" "${scope[@]}" >/dev/null 2>&1; then
      gcloud logging views create "$view" "${scope[@]}" --log-filter="$filter"
    fi
    actual=$(gcloud logging views describe "$view" "${scope[@]}" --format='value(filter)')
    [[ "$actual" == "$filter" ]] || { echo "Existing view has a different filter; stopped before grant."; exit 2; }
    gcloud logging views add-iam-policy-binding "$view" "${scope[@]}" "${binding[@]}" >/dev/null
    echo "Granted read access to the verified view."
    ;;
  revoke)
    gcloud logging views remove-iam-policy-binding "$view" "${scope[@]}" "${binding[@]}" >/dev/null
    echo "Removed the view's reader binding."
    ;;
  *) echo "Usage: bash staging-request-log-view.sh [preview|grant|revoke]" >&2; exit 2 ;;
esac
