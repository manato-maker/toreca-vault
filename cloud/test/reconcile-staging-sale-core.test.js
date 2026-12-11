import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { emptyV2 } from '../../v2/core.js';
import { applyChatCommand } from '../src/v2-command.js';
import { reconcileStagingSale } from '../scripts/reconcile-staging-sale-core.js';

const sale = { requestId: 'verified-original-1', type: 'sale-aggregate', product: 'Synthetic cards',
  store: 'Demo store', category: 'カード', date: '2026-01-12', totalPrice: 2300,
  breakdown: [{ product: 'Demo card', amountYen: 2300 }] };
const hash = input => createHash('sha256').update(input).digest('hex');

function fixture(seed = emptyV2()) {
  let payload = structuredClone(seed), doc, saved = 0, enqueued = 0;
  const rowNumber = 22;
  const values = [sale.requestId, JSON.stringify(sale), '', 'new'];
  const input = {
    snapshot: { readAtMs: 12300, rowNumber, values },
    requestHash: hash(sale.requestId), sourceHash: hash(JSON.stringify([rowNumber, ...values])),
    sheetHash: hash('only-synthetic-doc'), now: () => 12350,
    store: {
      async read() { return { revision: payload.revision, payload: structuredClone(payload) }; },
      async save(change) {
        assert.equal(change.expectedRevision, payload.revision);
        payload = structuredClone(change.payload);
        saved++;
        return { lastMutationId: change.mutationId, revision: payload.revision };
      }
    },
    queue: {
      async inspect(id) { assert.equal(id,sale.requestId); return doc && structuredClone(doc); },
      async enqueue(options) {
        assert.equal(options.requestId,sale.requestId);
        doc = { ...options, status: 'pending' };
        enqueued++;
        return { accepted:true };
      },
      async claim(id) {
        assert.equal(id,sale.requestId); assert.equal(doc.status,'pending');
        return { claimed:true, claimToken:'lease', command:doc.command };
      },
      async finish(id, token, result) {
        assert.equal(id,sale.requestId); assert.equal(token,'lease');
        Object.assign(doc, {status:result.outcome,resultCode:result.resultCode,updatedAtMs:12350});
        return {updated:true,status:result.outcome};
      }
    }
  };
  return {input,counts:()=>[enqueued,saved],doc:()=>doc,payload:()=>payload};
}

test('checks without writes; applies only one existing-intake request and never claims a Sheet receipt',async()=>{
  const f=fixture();
  assert.equal((await reconcileStagingSale(f.input)).status,'ready-no-writes');
  assert.deepEqual(f.counts(),[0,0]);
  assert.deepEqual(await reconcileStagingSale({...f.input,apply:true}),
    {status:'canonical-verified-sheet-not-checked',code:'v2-applied',processedAtMs:12350});
  assert.equal((await reconcileStagingSale({...f.input,apply:true})).status,'canonical-verified-sheet-not-checked');
  assert.equal(f.doc().intakeReceipt.rowNumber,22);
  assert.equal(f.payload().transactions.length,1);
  assert.deepEqual(f.counts(),[1,1]);
});

test('altered or expired snapshot is blocked before queue mutation',async()=>{
  const f=fixture();
  await assert.rejects(reconcileStagingSale({...f.input,apply:true,now:()=>1_000_000}),/expired/);
  f.input.snapshot.rowNumber++;
  await assert.rejects(reconcileStagingSale({...f.input,apply:true}),/source did not match/);
  assert.deepEqual(f.counts(),[0,0]);
});

test('a prior sale with the same itemization under a different ID prevents any write',async()=>{
  const earlier=applyChatCommand(emptyV2(),{...sale,requestId:'prior-independent-1'}).state;
  const f=fixture(earlier);
  await assert.rejects(reconcileStagingSale({...f.input,apply:true}),/possibly matching sale/);
  assert.deepEqual(f.counts(),[0,0]);
});
