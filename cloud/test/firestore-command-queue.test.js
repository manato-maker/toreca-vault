import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyV2 } from '../../v2/core.js';
import { createCommandBatchWorker } from '../src/command-batch-worker.js';
import { createFirestoreCommandQueue } from '../src/firestore-command-queue.js';
import { resolveChatLotteryIdentity, resolveGmailLotteryIdentity } from '../src/lottery-event-intake.js';

function fakeFirestore() {
  const docs = new Map();
  return {
    docs,
    doc(path) {
      return { path, async get() {
        const value = docs.get(path);
        return { exists: value !== undefined, data: () => structuredClone(value) };
      } };
    },
    collection(path) {
      return {
        where(field, operation, expected) {
          let results = [...docs.entries()].filter(([documentPath, value]) => {
            const actual = field.split('.').reduce((current, key) => current?.[key], value);
            return documentPath.startsWith(`${path}/`) && (operation === '==' ? actual === expected : operation === '<=' ? actual <= expected : operation === 'in' && expected.includes(actual));
          });
          return {
            orderBy(field, direction = 'asc') {
              results.sort((left, right) => {
                const a = Number(left[1]?.[field]);
                const b = Number(right[1]?.[field]);
                return (a - b) * (direction === 'desc' ? -1 : 1);
              });
              return this;
            },
            limit(maximum) {
              return {
                async get() {
                return { docs: results.slice(0, maximum).map(([documentPath, value]) => ({ id: documentPath.slice(path.length + 1), data: () => structuredClone(value) })) };
                }
              };
            }
          };
        }
      };
    },
    async runTransaction(callback) {
      const writes = new Map();
      const transaction = {
        async get(ref) {
          const value = writes.has(ref.path) ? writes.get(ref.path) : docs.get(ref.path);
          return { exists: value !== undefined, data: () => structuredClone(value) };
        },
        create(ref, value) {
          if (docs.has(ref.path)) throw new Error('already exists');
          writes.set(ref.path, structuredClone(value));
        },
        set(ref, value) { writes.set(ref.path, structuredClone(value)); }
      };
      const result = await callback(transaction);
      for (const [path, value] of writes) docs.set(path, value);
      return result;
    }
  };
}

function lottery(requestId, product = 'MEGA Dream ex') {
  return { requestId, type: 'lottery', product, retailer: 'store-a', roundId: 'round-2026-11' };
}

test('the queue accepts box-opening, aggregate-sale, and owner inventory-count commands', async () => {
  const queue = createFirestoreCommandQueue(fakeFirestore());
  for (const [type, requestId] of [['open-box', 'box-open-1'], ['sale-aggregate', 'sale-batch-1'], ['inventory-count', 'owner-count-1']]) {
    const command = { type, requestId };
    const result = await queue.enqueue({ requestId, command, now: 10 });
    assert.equal(result.accepted, true);
    assert.equal(result.status, 'pending');
  }
});

test('a shared business event key prevents the same lottery from being queued twice across sources', async () => {
  const db = fakeFirestore();
  const queue = createFirestoreCommandQueue(db);
  const key = 'lottery:store-a:round-2026-11:application';
  assert.deepEqual(await queue.enqueue({ requestId: 'chat-report-1', command: lottery('chat-report-1'), businessEventKey: key, now: 10 }), {
    status: 'pending', accepted: true, duplicate: false
  });
  assert.deepEqual(await queue.enqueue({ requestId: 'gmail-message-2', command: lottery('gmail-message-2'), businessEventKey: key, now: 20 }), {
    status: 'duplicate', accepted: false, duplicate: true, businessDuplicate: true, existingRequestId: 'chat-report-1'
  });
  assert.equal([...db.docs.values()].filter((value) => value.status === 'pending').length, 1);
  assert.equal([...db.docs.values()].some((value) => value.businessEventKey === key), false);
});

test('different Chat and Gmail request IDs deduplicate after deriving the same key from evidence', async () => {
  const queue = createFirestoreCommandQueue(fakeFirestore());
  const chatIdentity = resolveChatLotteryIdentity({
    kind: 'application', retailer: 'カードボックス オーサカ店', reportText: '応募番号: CB-991'
  });
  const gmailIdentity = resolveGmailLotteryIdentity({
    kind: 'application', subject: 'カードボックス オーサカ店 抽選申込完了', text: '受付番号: CB-991'
  });
  assert.equal(chatIdentity.status, 'ready');
  assert.deepEqual(gmailIdentity, chatIdentity);

  const chatRequestId = 'chat-report-55';
  const gmailRequestId = 'gmail-message-82';
  const first = await queue.enqueue({
    requestId: chatRequestId,
    command: lottery(chatRequestId),
    businessEventKey: chatIdentity.businessEventKey
  });
  const second = await queue.enqueue({
    requestId: gmailRequestId,
    command: lottery(gmailRequestId),
    businessEventKey: gmailIdentity.businessEventKey
  });
  assert.equal(first.accepted, true);
  assert.deepEqual(second, {
    status: 'duplicate', accepted: false, duplicate: true,
    businessDuplicate: true, existingRequestId: chatRequestId
  });
});

test('reusing a business key for conflicting business data fails closed', async () => {
  const queue = createFirestoreCommandQueue(fakeFirestore());
  const key = 'lottery:store-a:round-2026-11:application';
  await queue.enqueue({ requestId: 'chat-report-1', command: lottery('chat-report-1'), businessEventKey: key });
  assert.deepEqual(await queue.enqueue({ requestId: 'gmail-message-2', command: lottery('gmail-message-2', 'Other product'), businessEventKey: key }), {
    status: 'business-event-collision', accepted: false
  });
});

test('business event keys reject empty, oversized, and control-character values', async () => {
  const queue = createFirestoreCommandQueue(fakeFirestore());
  await assert.rejects(queue.enqueue({ requestId: 'r1', command: lottery('r1'), businessEventKey: '  ' }), /businessEventKey/);
  await assert.rejects(queue.enqueue({ requestId: 'r2', command: lottery('r2'), businessEventKey: 'x'.repeat(257) }), /businessEventKey/);
  await assert.rejects(queue.enqueue({ requestId: 'r3', command: lottery('r3'), businessEventKey: 'bad\nkey' }), /businessEventKey/);
});

test('pending queue listing is bounded and excludes business-event index rows', async () => {
  const db = fakeFirestore();
  const queue = createFirestoreCommandQueue(db);
  await queue.enqueue({ requestId: 'r2', command: lottery('r2'), now: 20 });
  await queue.enqueue({ requestId: 'r1', command: lottery('r1'), now: 10 });
  assert.deepEqual(await queue.listPending({ limit: 1 }), [{ requestId: 'r1', createdAtMs: 10 }]);
  await assert.rejects(queue.listPending({ limit: 51 }), /limit must be from 1 to 50/);
});

test('intake receipt references are hashed, bounded, and disappear from the pending reconciliation page after verified readback', async () => {
  const db = fakeFirestore();
  const queue = createFirestoreCommandQueue(db);
  const requestId = 'sheet:purchase:42';
  const spreadsheetIdHash = 'a'.repeat(64);
  await queue.enqueue({
    requestId,
    command: { requestId, type: 'purchase', product: 'Sample', quantity: 1, unitPrice: 100 },
    intakeReceipt: { spreadsheetIdHash, rowNumber: 42 },
    now: 123
  });
  const rows = await queue.listIntakeReceipts({ limit: 10 });
  assert.equal(rows.length, 1);
  assert.deepEqual(rows[0], {
    requestId,
    requestIdHash: '1718000e288369e601ed0ebcc2fc48298a15302a62fb66af667c37e2b8064215',
    spreadsheetIdHash,
    rowNumber: 42,
    receiptState: 'queued'
  });
  const stored = await queue.inspectByRequestIdHash(rows[0].requestIdHash);
  assert.deepEqual(stored.intakeReceipt, { spreadsheetIdHash, rowNumber: 42, state: 'queued', updatedAtMs: 123 });
  assert.equal(JSON.stringify(stored).includes(spreadsheetIdHash), true);
  assert.equal(JSON.stringify(stored).includes('raw-sheet-id-value'), false);
  assert.deepEqual(await queue.setIntakeReceiptStatus(requestId, { state: 'processing', now: 200 }), {
    updated: true, status: 'processing', duplicate: false
  });
  assert.equal((await queue.listIntakeReceipts())[0].receiptState, 'processing');
  assert.deepEqual(await queue.setIntakeReceiptStatus(requestId, { state: 'final', now: 300 }), {
    updated: true, status: 'final', duplicate: false
  });
  assert.deepEqual(await queue.listIntakeReceipts(), []);
  assert.deepEqual(await queue.setIntakeReceiptStatus(requestId, { state: 'processing', now: 400 }), {
    updated: true, status: 'final', duplicate: true
  });
  await assert.rejects(queue.enqueue({
    requestId: 'invalid', command: { requestId: 'invalid', type: 'purchase' },
    intakeReceipt: { spreadsheetIdHash: 'short', rowNumber: 2 }
  }), /intake receipt reference is invalid/);
});


test('a request-ID replay from the same Intake row remains correlated for status readback', async () => {
  const queue = createFirestoreCommandQueue(fakeFirestore());
  const requestId = 'sheet:purchase:replay';
  const command = { requestId, type: 'purchase', product: '商品A', quantity: 1 };
  const source = { spreadsheetIdHash: 'a'.repeat(64), rowNumber: 42 };
  assert.deepEqual(await queue.enqueue({ requestId, command, intakeReceipt: source, now: 10 }),
    { status: 'pending', accepted: true, duplicate: false });
  assert.deepEqual(await queue.enqueue({ requestId, command, intakeReceipt: source, now: 20 }),
    { status: 'pending', accepted: true, duplicate: true });
  const refs = await queue.listIntakeReceipts();
  assert.equal(refs.length, 1);
  assert.equal(refs[0].rowNumber, 42);
});

test('a request ID from another Intake row cannot attach to an unrelated existing queue receipt', async () => {
  const queue = createFirestoreCommandQueue(fakeFirestore());
  const requestId = 'sheet:purchase:collision';
  const command = { requestId, type: 'purchase', product: '商品A', quantity: 1 };
  const source = { spreadsheetIdHash: 'a'.repeat(64), rowNumber: 7 };
  await queue.enqueue({ requestId, command, intakeReceipt: source, now: 10 });
  assert.deepEqual(await queue.enqueue({ requestId, command,
    intakeReceipt: { spreadsheetIdHash: 'a'.repeat(64), rowNumber: 8 }, now: 20 }),
    { status: 'collision', accepted: false });
  assert.deepEqual(await queue.enqueue({ requestId, command,
    intakeReceipt: { spreadsheetIdHash: 'b'.repeat(64), rowNumber: 7 }, now: 20 }),
    { status: 'collision', accepted: false });
  const refs = await queue.listIntakeReceipts();
  assert.equal(refs.length, 1);
  assert.equal(refs[0].rowNumber, 7);
});

test('direct API command with the same request ID must not masquerade as a Sheets receipt', async () => {
  const queue = createFirestoreCommandQueue(fakeFirestore());
  const requestId = 'shared:api:purchase';
  const command = { requestId, type: 'purchase', product: '商品A', quantity: 1 };
  await queue.enqueue({ requestId, command, now: 1 });
  assert.deepEqual(await queue.enqueue({ requestId, command,
    intakeReceipt: { spreadsheetIdHash: 'c'.repeat(64), rowNumber: 10 }, now: 2 }),
    { status: 'collision', accepted: false });
  assert.deepEqual(await queue.listIntakeReceipts(), []);
});

test('queue receipt finalization compares the source and settled outcome transactionally', async () => {
  const queue = createFirestoreCommandQueue(fakeFirestore());
  const requestId = 'sheet:synthetic:finalize';
  const source = { rowNumber: 3, spreadsheetIdHash: 'a'.repeat(64) };
  await queue.enqueue({
    requestId, command: { requestId, type: 'purchase', product: 'Synthetic', quantity: 1 },
    intakeReceipt: source, now: 10
  });
  const claimed = await queue.claim(requestId, { now: 20 });
  assert.deepEqual(claimed.intakeReceipt, { ...source, state: 'queued', updatedAtMs: 10 });
  const prior = { status: 'done', resultCode: 'v2-applied', updatedAtMs: 30 };
  await queue.finish(requestId, claimed.claimToken, { outcome: 'done', resultCode: 'v2-applied', now: 31 });
  const check = (expectedReceipt, expectedResult) => queue.setIntakeReceiptStatus(requestId, {
    state: 'final', now: 50, expectedReceipt, expectedResult
  });
  const exact = { ...prior, updatedAtMs: 31 };
  for (const result of [await check({ ...source, rowNumber: 4 }, exact), await check(source, prior)]) {
    assert.deepEqual(result, { updated: false, status: 'receipt-conflict' });
  }
  assert.equal((await queue.inspect(requestId)).intakeReceipt.state, 'queued');
  assert.deepEqual(await check(source, exact), { updated: true, status: 'final', duplicate: false });
  assert.deepEqual(await check(source, exact), { updated: true, status: 'final', duplicate: true });
});

test('a linked opening waits without consuming its retry budget and cannot consume an unrelated lot', async () => {
  const queue = createFirestoreCommandQueue(fakeFirestore());
  let canonical = { revision: 0, lastMutationId: '', payload: emptyV2() };
  const store = {
    async read() { return structuredClone(canonical); },
    async save({ expectedRevision, mutationId, payload }) {
      assert.equal(expectedRevision, canonical.revision);
      canonical = { revision: payload.revision, lastMutationId: mutationId, payload: structuredClone(payload) };
      return this.read();
    }
  };
  const openingId = 'chat:synthetic:linked-opening';
  const sourceId = 'chat:synthetic:pack-purchase';
  const otherId = 'chat:synthetic:other-purchase';
  const fields = { product: 'Synthetic pack', date: '2026-10-01', store: 'Synthetic shop' };
  await queue.enqueue({ requestId: openingId, command: {
    type: 'open-packs', requestId: openingId, quantity: 1, sourcePurchaseRequestId: sourceId, ...fields
  }, now: 10 });
  for (const [requestId, now] of [[sourceId, 20], [otherId, 30]]) {
    await queue.enqueue({ requestId, command: {
      type: 'purchase', requestId, category: 'パック', quantity: 2, unitCost: 100, ...fields
    }, now });
  }
  const sourceLease = await queue.claim(sourceId, { now: 40 });
  assert.equal(sourceLease.claimed, true);
  const run = createCommandBatchWorker({ queue, store, clock: () => 100 });
  const scheduledAt = '2026-10-01T02:00:00Z';
  assert.deepEqual(await run({ scheduledAt }), {
    processedCount: 2, done: 1, pending: 1, review: 0, busy: 0, missing: 0
  });
  assert.equal(canonical.payload.inventoryLots[0].requestId, otherId);
  assert.equal(canonical.payload.inventoryLots[0].quantity, 2);
  assert.deepEqual(await queue.claim(openingId, { now: 101, maxAttempts: 1 }), { status: 'pending', claimed: false });
  assert.equal((await queue.inspect(openingId)).attempts, 0);
  await queue.finish(sourceId, sourceLease.claimToken, { outcome: 'pending', now: 102 });
  assert.deepEqual(await run({ scheduledAt }), {
    processedCount: 2, done: 1, pending: 1, review: 0, busy: 0, missing: 0
  });
  assert.deepEqual(await run({ scheduledAt }), {
    processedCount: 1, done: 1, pending: 0, review: 0, busy: 0, missing: 0
  });
  assert.equal(canonical.payload.inventoryLots.find(lot => lot.requestId === sourceId).quantity, 1);
  assert.equal(canonical.payload.inventoryLots.find(lot => lot.requestId === otherId).quantity, 2);
  assert.equal(canonical.payload.transactions.filter(tx => tx.type === 'opening').length, 1);
});

test('a source absent from the queue can still refer to previously stored inventory', async () => {
  const queue = createFirestoreCommandQueue(fakeFirestore());
  const requestId = 'chat:synthetic:imported-opening';
  await queue.enqueue({ requestId, command: { type: 'open-packs', requestId,
    sourcePurchaseRequestId: 'imported:purchase' }, now: 10 });
  assert.equal((await queue.claim(requestId, { now: 20 })).claimed, true);
});

test('worker recovers new expired leases only, fences stale completion and bounds attempts',async()=>{
  const db = fakeFirestore();
  const queue = createFirestoreCommandQueue(db);
  for (const requestId of ['legacy','retry','busy']) {
    await queue.enqueue({requestId,command:{requestId,type:'purchase'},now:1});
  }
  await queue.claim('legacy',{now:2,leaseMs:1});
  delete [...db.docs.values()].find(row=>row.requestId==='legacy').recoverAtMs;
  const first = await queue.claim('retry',{now:2,leaseMs:10});
  await queue.claim('busy',{now:3,leaseMs:20});
  assert.deepEqual(await queue.listPending(),[]);
  assert.deepEqual(await queue.listPending({now:11}),[]);
  assert.deepEqual(await queue.listPending({now:12}),[{requestId:'retry',createdAtMs:1}]);
  await queue.claim('retry',{now:12,leaseMs:1});
  assert.equal((await queue.finish('retry',first.claimToken,{outcome:'done',now:12})).status,'lease-lost');
  assert.equal((await queue.claim('retry',{now:13,maxAttempts:2})).status,'exhausted');
  assert.deepEqual(await queue.listPending({now:13}),[]);
  assert.equal((await queue.inspect('retry')).status,'review');
});

test('missing index fallback preserves oldest first and refuses partial pages',async()=>{
  const db = fakeFirestore();
  const query = db.collection;
  const err = Object.assign(new Error('Query requires an index'),{code:9});
  db.collection = path=>({where(...args){
    const q = query(path).where(...args);
    q.orderBy = ()=>({limit:()=>({get:async()=>{throw err;}})});
    return q;
  }});
  const queue = createFirestoreCommandQueue(db);
  for(let i=51;i>0;i--){
    const requestId = 'purchase-'+i;
    await queue.enqueue({requestId,command:{requestId,type:'purchase'},now:i});
    if(i===2) assert.deepEqual(await queue.listPending({limit:1}),[{requestId,createdAtMs:2}]);
  }
  await assert.rejects(queue.listPending(),err);
});
