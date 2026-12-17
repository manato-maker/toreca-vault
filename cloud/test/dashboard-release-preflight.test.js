import test from 'node:test';
import assert from 'node:assert/strict';
import { assessRelease } from '../scripts/dashboard-release-preflight.mjs';
const name = 'toreca-vault-ui-staging';
const revision = name + '-git-123456789abc';
const old = name + '-00021-abc';
const mk = id => ({
  metadata:{name:id}, spec:{serviceAccountName:'fixture',
    containers:[{env:[
      {name:'TV2_FIRESTORE_DOCUMENT',value:'torecaVaultStaging/canonical'},
      {name:'TV2_DASHBOARD_IAP_AUDIENCE',value:'fixture-audience'},
      {name:'TV2_DASHBOARD_ALLOWED_EMAILS',value:'private-fixture@example.invalid'}
    ]}]},
  status:{conditions:[{type:'Ready',status:'True'}]}
});
const row = (textPayload, rev=revision) => ({textPayload,resource:{labels:{service_name:name,revision_name:rev}}});
const fixture = () => {
  const serving = mk(old);
  return {revision, serving, candidate:mk(revision), logs:[],
    service:{metadata:{name},spec:{template:{spec:structuredClone(serving.spec)}},
      status:{traffic:[{percent:100,revisionName:old}]}}};
};

test('Ready without start evidence cannot pass, including a startup message for another revision', () => {
  const f = fixture();
  f.logs.push(row('Toreca Vault staging dashboard listening', old));
  assert.equal(assessRelease(f).reason, 'no-startup-evidence');
});
test('returns only fixed startup findings, including platform failure even alongside an earlier boot', () => {
  const f = fixture();
  f.logs = [row('Toreca Vault staging dashboard listening'),row('Startup probe failed with private log detail')];
  const result = assessRelease(f);
  assert.equal(result.reason,'startup-failure');
  assert.deepEqual(result.startup.issues, ['platform-startup-failure']);
  assert.doesNotMatch(JSON.stringify(result), /private/);
});
test('records the rollback revision without claiming live login, and rejects changed launch configuration', () => {
  const f = fixture();
  f.logs = [row('Toreca Vault staging dashboard listening')];
  assert.equal(assessRelease(f).status,'check-authenticated-app');
  assert.equal(assessRelease(f).rollback,old);
  f.candidate.spec.containers[0].args = ['not-the-dashboard'];
  assert.equal(assessRelease(f).reason,'runtime-settings-changed');
});

test('mobile reporting must be requested explicitly and cannot change other runtime bindings', () => {
  const f = fixture();
  f.logs.push(row('Toreca Vault staging dashboard listening'));
  const env = f.candidate.spec.containers[0].env;
  env.push({ name:'TV2_ENABLE_MOBILE_REPORTS', value:'true' });
  f.service.spec.template.spec = structuredClone(f.candidate.spec);
  assert.equal(assessRelease(f).reason,'runtime-settings-changed');
  f.enableReports = true;
  assert.equal(assessRelease(f).status,'check-authenticated-app');
  env[1].value = 'changed';
  assert.equal(assessRelease(f).reason,'runtime-settings-changed');
});
