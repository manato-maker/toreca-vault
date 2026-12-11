import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { emptyV2 } from '../../v2/core.js';
import { createBackupArtifact, parsePrivateSheetsBackup } from '../src/backup-artifact.js';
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

test('legacy Android backup preserves records and still requires an independent reference', () => {
  const source = fromFixture(42, {
    marketQuotes:[{id:'quote-fixture',product:'synthetic-product',price:100}],
    transactions:[{id:'transaction-fixture',product:'synthetic-product'}]
  });
  const legacy = {app:'toreca-vault',schemaVersion:2,exportedAt:source.createdAt,revision:'42',data:source.payload};
  const encode = x => JSON.stringify(x);
  assert.deepEqual(parsePrivateSheetsBackup(encode(legacy)).artifact.payload,source.payload);
  assert.equal(inspectPrivateSheetsSnapshot(encode(legacy), {}).status,'independent-reference-required');
  assert.equal(inspectPrivateSheetsSnapshot(encode(legacy), referenceFor(source)).status,'snapshot-matched');
  assert.equal(inspectPrivateSheetsSnapshot(encode(legacy),referenceFor(fromFixture(43))).status,'backup-stale');
  const changed = {...legacy,data:{...legacy.data,lastMutationId:'modified'}};
  assert.equal(inspectPrivateSheetsSnapshot(encode(changed),referenceFor(source)).status,'revision-content-mismatch');
  for (const invalid of [{...legacy,revision:41},{...legacy,revision:'042'},{...legacy,exportedAt:'yesterday'},
    {...legacy,data:{...legacy.data,automation:null}},{...legacy,data:{...legacy.data,inventoryLots:[{id:'old',quantity:1,category:'BOX',condition:'old-invalid'}]}}]) {
    assert.equal(inspectPrivateSheetsSnapshot(encode(invalid),referenceFor(source)).status,'backup-unverified');
  }
});

test('sizing preserves a full export above the old cell budget and refuses huge or multibyte requests', () => {
  const payload = fromFixture(42,{transactions:Array.from({length:1700},(_,i) => ({
    id:'fixture-' + i, product:'架空のカード🃏', memo:'test-only-archive-note '.repeat(16)
  }))});
  assert.ok(JSON.stringify(payload.payload).length > 512_000);
  assert.equal(check(payload).status,'snapshot-matched');
  const tooManyChars = fromFixture(42,{automation:{health:{synthetic:'x'.repeat(1_540_000)}}});
  assert.deepEqual(check(tooManyChars).blockers,['snapshot-sheet-capacity']);
  const tooManyBytes = fromFixture(42,{automation:{health:{synthetic:'あ'.repeat(610_000)}}});
  assert.deepEqual(check(tooManyBytes).blockers,['snapshot-sheet-capacity']);
});

test('local CLI emits only status and count fields, never a path, digest or transaction contents', t => {
  const dir = mkdtempSync(join(tmpdir(),'tv-preflight-'));
  t.after(() => rmSync(dir,{recursive:true,force:true}));
  const file = join(dir,'private-fixture.json');
  const backup = fromFixture(42,{lastMutationId:'do-not-print-synthetic-id'});
  const legacy = {app:'toreca-vault',schemaVersion:2,exportedAt:backup.createdAt,revision:backup.revision,data:backup.payload};
  writeFileSync(file,JSON.stringify(legacy));
  const cli = fileURLToPath(new URL('../scripts/check-private-sheets-snapshot.js',import.meta.url));
  const result = spawnSync(process.execPath,[cli,file],{input:JSON.stringify(referenceFor(backup)),encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  assert.equal(JSON.parse(result.stdout).status,'snapshot-matched');
  for (const hidden of [file, backup.payloadHash, backup.artifactHash, backup.payload.lastMutationId]) {
    assert.ok(!result.stdout.includes(hidden));
    assert.ok(!result.stderr.includes(hidden));
  }
});
