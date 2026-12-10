import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { emptyV2 } from '../../v2/core.js';
import { applyChatCommand } from '../src/v2-command.js';
import { runSingleStagingSale } from '../scripts/single-staging-sale.js';

const requestId = 'demo-approved-one';
const sheet = 'test-sheet-only-000001';
const rowNumber = 15;
const sale = { requestId, type: 'sale-aggregate', product: 'Synthetic card lot', store: 'Test shop',
  category: 'カード', date: '2026-01-12', totalPrice: 1200,
  breakdown: [{ product: 'Test card A', amountYen: 1200 }] };
const hash = x => createHash('sha256').update(x).digest('hex');

function fixture({ firstSaveFails = false, receiptFails = false, state = emptyV2() } = {}) {
  let payload = structuredClone(state);
  const row = [requestId, JSON.stringify(sale), '', 'new'];
  let entry;
  let totalSaves = 0;
  let failReceipt = receiptFails;
  const touched = [];
  const args = {
    spreadsheetId: sheet, sheetHash: hash(sheet), rowNumber,
    requestHash: hash(requestId), commandHash: hash(row[1]), now: () => 400,
    provider: {
      async readRows(scope) { assert.deepEqual(scope, { startRow: rowNumber, limit: 1 });
        return [{ rowNumber, values: [...row] }]; },
      async writeReceipt(num, fields, id) {
        assert.equal(num, rowNumber); assert.equal(id, requestId);
        if (failReceipt && fields.status === 'queued') { failReceipt = false; throw new Error('test receipt failure'); }
        row[3] = fields.status;
        touched.push(['receipt', fields.status]);
        return { updated: true };
      }
    },
    queue: {
      async inspect(id) { assert.equal(id, requestId); return entry && structuredClone(entry); },
      async enqueue(input) { assert.equal(input.requestId, requestId); assert.deepEqual(input.command, sale);
        entry = { ...input, status: 'pending' }; touched.push(['enqueue']);
        return { accepted: true }; },
      async claim(id) { assert.equal(id, requestId); assert.equal(entry.status, 'pending');
        return { claimed: true, command: sale, claimToken: 'test-lease' }; },
      async finish(id, lease, effect) {
        assert.equal(id, requestId); assert.equal(lease, 'test-lease');
        Object.assign(entry, { status: effect.outcome, resultCode: effect.resultCode, updatedAtMs: 400 });
        return { status: effect.outcome, updated: true };
      },
      async setIntakeReceiptStatus(id, update) {
        assert.equal(id, requestId);
        assert.equal(update.state, 'final');
        entry.intakeReceipt.state = 'final';
        return { updated: true };
      }
    },
    store: {
      async read() { return { revision: payload.revision, payload: structuredClone(payload) }; },
      async save(input) {
        assert.equal(input.expectedRevision, payload.revision);
        totalSaves++;
        if (firstSaveFails && totalSaves === 1) throw new Error('test write failure');
        payload = structuredClone(input.payload);
        return { lastMutationId: input.mutationId, revision: payload.revision };
      }
    }
  };
  return { args, row, touched, payload: () => payload, entry: () => entry };
}

test('preview never writes; one apply and a repeat verify exactly one sale', async () => {
  const f=fixture();
  assert.equal((await runSingleStagingSale(f.args)).status,'readiness-pass');
  assert.deepEqual(f.touched,[]);
  assert.equal((await runSingleStagingSale({...f.args,apply:true})).status,'verified-once');
  assert.equal((await runSingleStagingSale({...f.args,apply:true})).status,'already-verified');
  assert.equal(f.payload().transactions.length,1);
  assert.deepEqual(f.touched,[['enqueue'],['receipt','queued'],['receipt','v2-applied']]);
});

test('failure before queued receipt never writes canonical; resume uses the same queue entry', async () => {
  const f=fixture({ receiptFails:true });
  await assert.rejects(runSingleStagingSale({...f.args,apply:true}),/test receipt failure/);
  assert.equal(f.payload().transactions.length,0);
  assert.equal(f.entry().status,'pending');
  assert.equal((await runSingleStagingSale({...f.args,apply:true})).status,'verified-once');
  assert.equal(f.payload().transactions.length,1);
  assert.equal(f.touched.filter(x=>x[0]==='enqueue').length,1);
});

test('a changed source, an existing matching sale, or a busy queue cannot trigger mutations', async () => {
  const changed=fixture();
  changed.row[1]+=' ';
  await assert.rejects(runSingleStagingSale({...changed.args,apply:true}),/source changed/);
  assert.deepEqual(changed.touched,[]);
  const existing=fixture({state:applyChatCommand(emptyV2(),{...sale,requestId:'earlier-test-sale'}).state});
  await assert.rejects(runSingleStagingSale({...existing.args,apply:true}),/possibly matching sale/);
  assert.deepEqual(existing.touched,[]);
  const busy=fixture({receiptFails:true});
  await assert.rejects(runSingleStagingSale({...busy.args,apply:true}),/test receipt failure/);
  busy.entry().status='processing';
  await assert.rejects(runSingleStagingSale({...busy.args,apply:true}),/queue is busy/);
  assert.equal(busy.payload().transactions.length,0);
});
