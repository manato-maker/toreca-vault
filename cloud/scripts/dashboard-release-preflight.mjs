import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const SERVICE = 'toreca-vault-ui-staging';
const REGION = 'asia-northeast1';
const RELEASE = /^toreca-vault-ui-staging-git-[a-f0-9]{12}$/;
const REVISION = /^toreca-vault-ui-staging-[a-z0-9-]+$/;
const CANONICAL = 'torecaVaultStaging/canonical';
const DIAGNOSTICS = new Set(['staging-binding', 'iap-configuration', 'firestore-initialization', 'invalid-port', 'port-listen', 'unknown']);
const LISTENING = 'Toreca Vault staging dashboard listening';

function requireEvidence(ok, code) {
  if (!ok) throw new Error(code);
}

function settings(spec) {
  requireEvidence(spec?.containers?.length === 1 && spec.serviceAccountName, 'unexpected-container-layout');
  const c = spec.containers[0];
  const env = Object.fromEntries((c.env || []).map(entry => [entry.name, entry]));
  requireEvidence(env.TV2_FIRESTORE_DOCUMENT?.value === CANONICAL &&
    env.TV2_DASHBOARD_IAP_AUDIENCE && env.TV2_DASHBOARD_ALLOWED_EMAILS, 'unexpected-data-or-login-binding');
  return { env, account:spec.serviceAccountName, command:c.command || [], args:c.args || [],
    workdir:c.workingDir || '', ports:c.ports || [], startupProbe:c.startupProbe || null };
}

function ready(rev) {
  return rev.status?.conditions?.some(x => x.type === 'Ready' && x.status === 'True');
}

export function startupEvidence(records, candidate) {
  requireEvidence(Array.isArray(records), 'startup-log-unavailable');
  let listening = false;
  const issues = new Set();
  for (const entry of records) {
    const r = entry?.resource?.labels;
    if (r?.service_name !== SERVICE || r?.revision_name !== candidate) continue;
    const line = typeof entry.textPayload === 'string' ? entry.textPayload.trim() : '';
    const known = /^Dashboard startup failed: ([a-z-]+)$/.exec(line)?.[1];
    if (line === LISTENING) listening = true;
    else if (DIAGNOSTICS.has(known)) issues.add(known);
    else if (/^Dashboard startup failed:/.test(line)) issues.add('unclassified-app-failure');
    else if (/failed to start|startup.*probe.*fail|failed to listen/i.test(line)) issues.add('platform-startup-failure');
    else if (/Cannot find module|ERR_MODULE_NOT_FOUND/i.test(line)) issues.add('missing-runtime-module');
    else if (/out of memory|memory limit exceeded/i.test(line)) issues.add('memory-limit');
  }
  return { listening, issues:[...issues].sort() };
}

/** A control-plane Ready flag by itself is not proof that the process actually started. */
export function assessRelease({ service, serving, candidate, logs, revision, enableReports = false }) {
  requireEvidence(RELEASE.test(revision) && service?.metadata?.name === SERVICE, 'wrong-service-or-revision');
  const active = service.status?.traffic?.filter(x => x.percent > 0) ?? [];
  requireEvidence(active.length === 1 && active[0].percent === 100 && REVISION.test(active[0].revisionName || ''),
    'unexpected-active-traffic');
  const rollback = active[0].revisionName;
  requireEvidence(rollback !== revision && serving?.metadata?.name === rollback && candidate?.metadata?.name === revision,
    'unexpected-revision-binding');

  const startup = startupEvidence(logs, revision);
  if (startup.issues.length) return { status:'hold', reason:'startup-failure', rollback, startup };
  if (!ready(candidate) || !ready(serving)) return { status:'hold', reason:'revision-not-ready', rollback, startup };
  const expected = settings(serving.spec);
  if (enableReports) {
    expected.env.TV2_ENABLE_MOBILE_REPORTS = { name:'TV2_ENABLE_MOBILE_REPORTS', value:'true' };
  }
  if (!isDeepStrictEqual(expected, settings(candidate.spec)) ||
      !isDeepStrictEqual(expected, settings(service.spec?.template?.spec))) {
    return { status:'hold', reason:'runtime-settings-changed', rollback, startup };
  }
  if (!startup.listening) return { status:'hold', reason:'no-startup-evidence', rollback, startup };
  // The operator must still confirm the private authenticated app works.
  return { status:'check-authenticated-app', rollback, startup };
}

function gcloud(args) {
  try {
    return JSON.parse(execFileSync('gcloud', [...args, '--format=json'], {
      encoding:'utf8', stdio:['ignore','pipe','ignore'], timeout:15_000, maxBuffer:2_000_000
    }));
  } catch {
    throw new Error('authorized-cloud-read-unavailable');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [project, number, revision, extra] = process.argv.slice(2);
    requireEvidence(!extra && /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(project || '') &&
      /^\d{6,20}$/.test(number || '') && RELEASE.test(revision || ''), 'usage-project-project-number-candidate');
    const actual = gcloud(['projects','describe',project]);
    requireEvidence(actual.projectId === project && String(actual.projectNumber) === number, 'project-number-mismatch');
    const scope = ['--project='+project,'--region='+REGION];
    const service = gcloud(['run','services','describe',SERVICE,...scope]);
    const active = service.status?.traffic?.filter(x => x.percent > 0) ?? [];
    requireEvidence(active.length === 1 && active[0].percent === 100 && REVISION.test(active[0].revisionName || ''),
      'unexpected-active-traffic');
    const serving = gcloud(['run','revisions','describe',active[0].revisionName,...scope]);
    const candidate = gcloud(['run','revisions','describe',revision,...scope]);
    const logs = gcloud(['logging','read',
      'resource.type="cloud_run_revision" AND resource.labels.service_name="'+SERVICE+
      '" AND resource.labels.revision_name="'+revision+
      '" AND (log_id("run.googleapis.com/stdout") OR log_id("run.googleapis.com/stderr") OR log_id("run.googleapis.com/varlog/system"))',
      '--project='+project,'--freshness=24h','--limit=50']);
    const result = assessRelease({service, serving, candidate, logs, revision,
      enableReports:process.env.TV2_EXPECT_MOBILE_REPORTS === 'true'});
    console.log(JSON.stringify(result));
    if (result.status === 'hold') process.exitCode = 2;
  } catch (error) {
    // Only fixed internal codes; never print a raw log or any environment value.
    const code = String(error?.message || '');
    console.log('TV-UI-HOLD ' + (/^[a-z-]{1,70}$/.test(code) ? code : 'unexpected-response'));
    process.exitCode = 2;
  }
}
