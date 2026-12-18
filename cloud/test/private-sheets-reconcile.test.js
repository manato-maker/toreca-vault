import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { emptyV2 } from '../../v2/core.js';
import { createBackupArtifact } from '../src/backup-artifact.js';
import { applyChatCommand } from '../src/v2-command.js';
import { inspectPrivateSheetsReceipts } from '../src/private-sheets-reconcile.js';
import { parseIntakeRow } from '../src/google-sheets-row-parser.js';

const sha = x => createHash('sha256').update(x).digest('hex');
const sheet = sha('synthetic-sheet');
const time = 100;
const buy = id => ({ requestId:'normalchat:synthetic-' + id, type:'purchase', product:'模擬商品', store:'架空のお店', date:'2026-12-11', quantity:1, unitCost:100, category:'BOX', condition:'あり' });
const row = (command, n = 2, receipt = ['new']) => ({ rowNumber:n, values:[command.requestId, JSON.stringify(command), '', ...receipt] });
const missing = command => ({ requestId:command.requestId, status:'missing' });
const found = (command, n = 2, hash = '') => ({
  requestId:command.requestId, status:'done', resultCode:'v2-applied', updatedAtMs:time,
  payloadHash:sha(JSON.stringify(command,Object.keys(command).sort())), businessEventKeyHash:hash,
  intakeReceipt:{ spreadsheetIdHash:sheet, rowNumber:n }
});
const setup = (state, intake, requests, events = []) => {
  const backup = createBackupArtifact(state);
  const reference = { revision:backup.revision, payloadHash:backup.payloadHash };
  return { backup, reference, evidence:{ ...reference, spreadsheetIdHash:sheet, intake, requests, events } };
};
const inspect = ({backup,reference,evidence}) => inspectPrivateSheetsReceipts(JSON.stringify(backup),reference,evidence);
const counts = (knownApplied, unappliedAtSnapshot, unknown, conflict) => ({ knownApplied, unappliedAtSnapshot, unknown, conflict });

test('mixed cut distinguishes exact settled, explicitly absent, unchecked and conflicting records', () => {
  const a = buy('settled'), b = {...buy('not-issued'), quantity:2}, c = buy('unknown'), d = buy('conflict');
  const state = applyChatCommand(emptyV2(),a).state;
  const input = setup(state,[row(a,2,['v2-applied','canonical-readback-verified',a.requestId,time]),row(b,3),row(c,4),row(d,5)],
    [found(a), missing(b), found({...d,unitCost:999},5)]);
  const before = structuredClone(input);
  assert.deepEqual(inspect(input),{ status:'dry-run-only', counts:counts(1,1,1,1), liveWrite:false, automaticReplay:false });
  assert.deepEqual(input,before);
  const legacy = row(a,2,['queued','accepted',a.requestId,time-1]);
  assert.deepEqual(inspect(setup(state,[legacy],[found(a)])).counts,counts(1,0,0,0));
});

test('queue success without canonical audit, unsettled work, and missing evidence are not eligible', () => {
  const a = buy('held');
  assert.deepEqual(inspect(setup(emptyV2(),[row(a)],[found(a)])).counts,counts(0,0,1,0));
  const state = applyChatCommand(emptyV2(),a).state;
  assert.deepEqual(inspect(setup(state,[row(a)],[{...found(a),status:'pending'}])).counts,counts(0,0,1,0));
  assert.deepEqual(inspect(setup(state,[row(a)],[missing(a)])).counts,counts(0,0,0,1));
  assert.deepEqual(inspect(setup(emptyV2(),[row(a)],[])).counts,counts(0,0,1,0));
  const broken = setup(emptyV2(),[row(a)],[missing(a)]);
  broken.evidence.payloadHash = 'f'.repeat(64);
  assert.equal(inspect(broken).status,'receipt-evidence-unverified');
  broken.reference.revision++;
  assert.equal(inspect(broken).status,'backup-stale');
});

test('a mismatched source receipt or repeated input row/ID/facts is held', () => {
  const a = buy('collision');
  const state = applyChatCommand(emptyV2(),a).state;
  assert.deepEqual(inspect(setup(state,[row(a)],[found(a,3)])).counts,counts(0,0,0,1));
  assert.deepEqual(inspect(setup(state,[row(a,2),row(a,3)],[found(a)])).counts,counts(0,0,0,2));
  const similar = buy('different-id');
  assert.deepEqual(inspect(setup(emptyV2(),[row(a),row(similar,3)],[missing(a),missing(similar)])).counts,counts(0,0,0,2));
});

test('lottery requires exact positive or negative event-index lookup and holds cross-ID collisions', () => {
  const a = {requestId:'normalchat:synthetic-lottery',type:'lottery',title:'模擬抽選',store:'架空店',owner:'fixture',
    status:'応募済',applicationDate:'2026-12-11',resultDate:'2026-12-15'};
  const r = row(a);
  const eventKeyHash = sha(parseIntakeRow(r,sha).businessEventKey);
  const state = applyChatCommand(emptyV2(),a,{now:time}).state;
  const event = {status:'present',eventKeyHash,requestId:a.requestId};
  assert.deepEqual(inspect(setup(state,[r],[found(a,2,eventKeyHash)],[event])).counts,counts(1,0,0,0));
  assert.deepEqual(inspect(setup(state,[r],[found(a,2,eventKeyHash)],[{...event,requestId:'unrelated'}])).counts,counts(0,0,0,1));
  assert.deepEqual(inspect(setup(emptyV2(),[r],[missing(a)])).counts,counts(0,0,1,0));
  assert.deepEqual(inspect(setup(emptyV2(),[r],[missing(a)],[{status:'missing',eventKeyHash}])).counts,counts(0,1,0,0));
});

test('CLI reveals only counts and refuses to claim readiness for unresolved evidence', () => {
  const a = buy('no-leak');
  const cli = fileURLToPath(new URL('../scripts/check-private-sheets-receipts.js',import.meta.url));
  const input = setup(emptyV2(),[row(a)],[]);
  const result = spawnSync(process.execPath,[cli],{ input:JSON.stringify(input), encoding:'utf8' });
  assert.equal(result.status,1);
  assert.deepEqual(JSON.parse(result.stdout).counts,counts(0,0,1,0));
  for (const privateValue of [sheet,a.requestId,a.product,input.reference.payloadHash])
    assert.ok(!(result.stdout+result.stderr).includes(privateValue));
});
