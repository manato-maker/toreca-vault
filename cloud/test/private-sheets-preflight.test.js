import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { emptyV2 } from '../../v2/core.js';
import { createBackupArtifact } from '../src/backup-artifact.js';
import { inspectPrivateSheetsSnapshot } from '../src/private-sheets-preflight.js';

const referenceFor = ({ revision, payloadHash }) => ({ revision, payloadHash });
const fromFixture = (revision, options) => createBackupArtifact({ ...emptyV2(), revision, ...options });
const check = (artifact, ref = referenceFor(artifact)) => inspectPrivateSheetsSnapshot(JSON.stringify(artifact),ref);

test('snapshot preflight requires independent revision and digest, not a count or age guess', () => {
  const backup = fromFixture(42);
  assert.equal(inspectPrivateSheetsSnapshot(JSON.stringify(backup), {revision:42}).status,'independent-reference-required');
  assert.equal(check(backup,referenceFor(fromFixture(43))).status,'backup-stale');
  assert.equal(check(backup,referenceFor(fromFixture(41))).status,'reference-stale');
  assert.equal(check(backup,referenceFor(fromFixture(42,{lastMutationId:'different'}))).status,'revision-content-mismatch');
  const altered = structuredClone(backup);
  altered.payload.lastMutationId = 'tampered';
  assert.equal(check(altered).status,'backup-unverified');
  const result = check(backup);
  assert.equal(result.status,'snapshot-matched');
  assert.equal(result.intakeReplay,'receipt-reconciliation-required');
  assert.strictEqual(result.liveWrite,false);
  assert.deepEqual(result.blockers,[]);
});

test('intact backups can still fail host quote support or serialized Sheet size', () => {
  const large = fromFixture(42,{automation:{health:{synthetic:'🃏'.repeat(50_000)}}});
  assert.deepEqual(check(large).blockers,['snapshot-sheet-capacity']);
  const quote = fromFixture(42,{marketQuotes:[{id:'quote-fixture',product:'synthetic-product',price:100}]});
  assert.deepEqual(check(quote).blockers,['host-quote-support']);
});

test('local CLI emits only status and count fields, never a path, digest or transaction contents', t => {
  const dir = mkdtempSync(join(tmpdir(),'tv-preflight-'));
  t.after(() => rmSync(dir,{recursive:true,force:true}));
  const file = join(dir,'private-fixture.json');
  const backup = fromFixture(42,{lastMutationId:'do-not-print-synthetic-id'});
  writeFileSync(file,JSON.stringify(backup));
  const cli = fileURLToPath(new URL('../scripts/check-private-sheets-snapshot.js',import.meta.url));
  const result = spawnSync(process.execPath,[cli,file],{input:JSON.stringify(referenceFor(backup)),encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  assert.equal(JSON.parse(result.stdout).status,'snapshot-matched');
  for (const hidden of [file, backup.payloadHash, backup.artifactHash, backup.payload.lastMutationId]) {
    assert.ok(!result.stdout.includes(hidden));
    assert.ok(!result.stderr.includes(hidden));
  }
});
