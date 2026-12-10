import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const path = fileURLToPath(new URL('../scripts/release-chat-staging.sh', import.meta.url));
const source = readFileSync(path, 'utf8');

test('guarded staging release script is valid bash without running cloud commands', (t) => {
  const result = spawnSync('bash', ['-n', path], { encoding: 'utf8', timeout: 5000 });
  if (result.error?.code === 'ENOENT') return t.skip('bash unavailable');
  assert.equal(result.status, 0, result.stderr);
});

test('staging release never sets env vars, deploys at zero traffic and requires approval to promote', () => {
  for (const marker of [
    'TV2_STAGING_PROJECT_ID', 'TV2_STAGING_PROJECT_NUMBER',
    'toreca-vault-staging', 'torecaVaultStaging/canonical',
    'a191bc306fcfb2898af83fd66f72808f9f1a4b553805319cbf62e80fb29565ad',
    '--no-traffic', '--tag=chat-candidate', '--min-instances=0',
    '--max-instances=1', '--cpu-throttling', '--no-allow-unauthenticated', 'TV2_STAGING_RELEASE_REVIEWED',
    'health/intake', 'gcloud auth print-identity-token', '--to-revisions=',
    'services get-iam-policy', 'canonicalInitialized', 'cursorReadable',
    'git ls-remote origin', 'git status --porcelain'
  ]) {
    assert.ok(source.includes(marker), 'missing protection: ' + marker);
  }
  assert.ok(source.includes('no --set-env-vars or --set-secrets'));
  assert.ok(!source.includes('node cloud/scripts/preflight-chat-staging.js'), 'promotion must use the candidate runtime identity probe');
  assert.doesNotMatch(source, /^\s*gcloud run deploy.*--set-env-vars/m);
  assert.doesNotMatch(source, /^\s*gcloud run deploy.*--set-secrets/m);
  assert.doesNotMatch(source, /(?:allUsers|allAuthenticatedUsers).*roles\/run\.invoker.*add-iam-policy/);
});


test('promotion cannot proceed with disabled Chat intake or command write gates', () => {
  assert.match(source, /TV2_RELEASE_MODE="\$MODE" python3/);
  assert.match(source, /if os\.environ\.get\("TV2_RELEASE_MODE"\) == "promote"/);
  for (const gate of [
    'TV2_ENABLE_WRITES', 'TV2_ENABLE_COMMAND_QUEUE',
    'TV2_ENABLE_COMMAND_WORKER', 'TV2_ENABLE_GOOGLE_SHEETS_INTAKE'
  ]) assert.match(source, new RegExp(gate));
  assert.match(source, /BLOCKED: Chat write\/queue\/intake worker features are disabled/);
});


test('Android staging launch defaults to read-only checks and requires explicit stage mode', (t) => {
  const target = fileURLToPath(new URL('../scripts/android-staging-launch.sh', import.meta.url));
  const script = readFileSync(target, 'utf8');
  const check = spawnSync('bash', ['-n', target], { encoding: 'utf8', timeout: 5000 });
  if (check.error?.code === 'ENOENT') return t.skip('bash not installed');
  assert.equal(check.status, 0, check.stderr);
  assert.ok(script.includes('MODE="${1:-check}"'));
  assert.match(script, /git ls-remote origin/);
  assert.match(script, /audit-free-tier-staging\.py/);
  assert.match(script, /release-chat-staging\.sh check/);
  assert.ok(script.includes('if [[ "$MODE" == "check" ]]'));
  assert.match(script, /release-chat-staging\.sh stage/);
  assert.match(script, /release-chat-staging\.sh probe/);
  assert.doesNotMatch(script, /gcloud auth print-identity-token|curl /);
  assert.ok(!script.includes('internal/worker/sheets-intake'));
  assert.doesNotMatch(script, /release-chat-staging\.sh promote/);
});

const SHA = 'a'.repeat(40);
const REV = 'toreca-vault-staging-git-' + SHA.slice(0, 12);
const TAG_URL = 'https://chat-candidate---toreca-vault-staging-test-an.a.run.app';

// Run the release shell with fake CLI commands and synthetic configuration.
// Replace the private binding's digest only in the isolated test copy.
function exercise(mode, variant) {
  const dir = mkdtempSync(join(tmpdir(), 'tv-release-test-'));
  const trace = join(dir, 'trace');
  try {
    mkdirSync(join(dir, 'cloud', 'src'), { recursive: true });
    mkdirSync(join(dir, 'v2'));
    for (const name of ['cloud/Dockerfile', 'cloud/src/server.js', 'v2/core.js']) writeFileSync(join(dir, name), '');
    const syntheticSource = source.replace(
      '"a191bc306fcfb2898af83fd66f72808f9f1a4b553805319cbf62e80fb29565ad"',
      'hashlib.sha256(b"synthetic-sheet").hexdigest()'
    );
    writeFileSync(join(dir, 'release.sh'), syntheticSource);
    const env = Object.entries({
      TV2_FIRESTORE_DOCUMENT: 'torecaVaultStaging/canonical',
      TV2_API_TOKEN: 'synthetic-token-not-for-output',
      TV2_NEW_APP_INTAKE_SPREADSHEET_ID: 'synthetic-sheet',
      TV2_SCHEDULER_AUDIENCE: 'synthetic-audience',
      TV2_SCHEDULER_SERVICE_ACCOUNT_EMAIL: 'synthetic-identity',
      TV2_ENABLE_WRITES: 'true',
      TV2_ENABLE_COMMAND_QUEUE: 'true',
      TV2_ENABLE_COMMAND_WORKER: 'true',
      TV2_ENABLE_GOOGLE_SHEETS_INTAKE: 'true'
    }).map(([name, value]) => ({ name, value }));
    const service = {
      metadata: { annotations: variant === 'public' ? { 'run.googleapis.com/invoker-iam-disabled': 'true' } : {} },
      spec: { template: { spec: { containers: [{ env }] } } },
      status: { traffic: [{ tag: 'chat-candidate', revisionName: variant === 'wrong-revision' ? 'toreca-vault-staging-other' : REV,
        url: variant === 'wrong-url' ? TAG_URL + '.example.test' : TAG_URL, percent: variant === 'serving' ? 1 : 0 }] }
    };
    writeFileSync(join(dir, 'service.json'), JSON.stringify(service));
    const promotionEnv = variant === 'canary-revision' ? [...env, { name: 'TV2_STAGING_CANARY', value: 'true' }] : env;
    writeFileSync(join(dir, 'revision.json'), JSON.stringify({
      metadata: { name: REV }, spec: { containers: [{ env: promotionEnv }] }
    }));
    writeFileSync(join(dir, 'git'), `#!/usr/bin/env bash
case "$1" in
  branch) echo build/cloudrun-firestore-foundation-20261103;;
  status) :;;
  rev-parse) echo "${SHA}";;
  ls-remote) printf '%s\trefs/heads/expected\n' "${variant === 'stale' ? 'b'.repeat(40) : SHA}";;
  archive) tar -cf - cloud v2;;
  *) exit 8;;
esac
`, { mode: 0o755 });
    writeFileSync(join(dir, 'npm'), '#!/usr/bin/env bash\nexit 0\n', { mode: 0o755 });
    writeFileSync(join(dir, 'gcloud'), `#!/usr/bin/env bash
printf '%s\n' "$*" >> "$TRACE"
case "$1 $2 $3" in
  "projects describe synthetic-project") echo 123;;
  "run services describe") cat service.json;;
  "run services get-iam-policy") echo '{}';;
  "run revisions describe") cat revision.json;;
  "auth print-identity-token ") echo synthetic-id-token;;
  "run deploy toreca-vault-staging") :;;
  "run services update-traffic") :;;
  *) exit 8;;
esac
`, { mode: 0o755 });
    writeFileSync(join(dir, 'curl'), `#!/usr/bin/env bash
echo curl >> "$TRACE"
${variant === 'failed-health' ? 'exit 22' : `echo '{"ok":true,"sheetsReadable":true,"cursorReadable":true,"canonicalInitialized":true,"canonicalRevision":1,"previews":[]}'`}
`, { mode: 0o755 });
    const result = spawnSync('bash', ['release.sh', mode], {
      cwd: dir, timeout: 10000, encoding: 'utf8',
      env: { ...process.env, PATH: dir + ':' + process.env.PATH, TRACE: trace,
        TV2_STAGING_PROJECT_ID: 'synthetic-project', TV2_STAGING_PROJECT_NUMBER: '123',
        TV2_STAGING_RELEASE_REVIEWED: ['approved', 'canary-revision'].includes(variant) ? 'YES' : '' }
    });
    let calls = '';
    try { calls = readFileSync(trace, 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    return { ...result, calls };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('stage rejects a stale checkout before Cloud access and deploys a commit-bound, zero-traffic candidate', () => {
  const stale = exercise('stage', 'stale');
  assert.equal(stale.status, 2, stale.stderr);
  assert.equal(stale.calls, '');
  const reviewed = exercise('stage', 'good');
  assert.equal(reviewed.status, 0, reviewed.stderr);
  assert.match(reviewed.calls, /run deploy toreca-vault-staging .*--no-traffic --tag=chat-candidate --revision-suffix=git-aaaaaaaaaaaa/);
  assert.doesNotMatch(reviewed.calls, /update-traffic/);
});

test('candidate probe reads only the matching private zero-traffic revision and fails closed', () => {
  const verified = exercise('probe', 'good');
  assert.equal(verified.status, 0, verified.stderr);
  assert.match(verified.stdout, /READ ONLY: candidate verified/);
  assert.doesNotMatch(verified.stdout, /synthetic-token-not-for-output|synthetic-id-token/);
  assert.doesNotMatch(verified.calls, /update-traffic|run deploy/);
  for (const variant of ['wrong-revision', 'wrong-url', 'serving', 'public', 'failed-health']) {
    const rejected = exercise('probe', variant);
    assert.notEqual(rejected.status, 0, variant);
    assert.doesNotMatch(rejected.calls, /update-traffic|run deploy/);
    if (variant !== 'failed-health') assert.doesNotMatch(rejected.calls, /print-identity-token|curl/);
  }
});

test('promotion still requires explicit review and updates only the verified revision', () => {
  const unapproved = exercise('promote', 'good');
  assert.equal(unapproved.status, 2, unapproved.stderr);
  assert.doesNotMatch(unapproved.calls, /update-traffic|curl/);
  const approved = exercise('promote', 'approved');
  assert.equal(approved.status, 0, approved.stderr);
  assert.match(approved.calls, /update-traffic toreca-vault-staging .*--to-revisions=toreca-vault-staging-git-aaaaaaaaaaaa=100/);
});


test('promotion refuses a single-row canary even when the latest service template is normal', () => {
  const blocked = exercise('promote', 'canary-revision');
  assert.notEqual(blocked.status, 0, blocked.stdout);
  assert.match(blocked.stderr, /selected revision can enable the single-row canary/);
  assert.match(blocked.calls, /run revisions describe/);
  assert.doesNotMatch(blocked.calls, /update-traffic/);
});
