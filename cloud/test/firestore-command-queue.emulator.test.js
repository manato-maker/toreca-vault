import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createFirestoreCommandQueue } from '../src/firestore-command-queue.js';
import { createFirestoreGoogleSheetsIntakeCursorStore } from '../src/firestore-google-sheets-intake-cursor.js';
import { createFirestoreStore } from '../src/firestore-store.js';
import { createDashboardServer } from '../src/dashboard-server.js';
import { emptyV2 } from '../../v2/core.js';
import { processQueuedCommand } from '../src/command-worker.js';
import { createGoogleSheetsIntakeProcessor } from '../src/google-sheets-intake.js';
import { createGoogleSheetsIntakeStatusProcessor } from '../src/google-sheets-intake-status.js';

const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;
const skipReason = emulatorHost ? false : 'Set FIRESTORE_EMULATOR_HOST to run Firestore Emulator integration tests';

test('concurrent cross-source submissions create only one command for a business event', { skip: skipReason }, async () => {
  const { Firestore } = await import('@google-cloud/firestore');
  const projectId = process.env.GCLOUD_PROJECT || 'demo-toreca-vault';
  const db = new Firestore({ projectId });
  const namespace = 'businessEventDedupTestRuns/' + randomUUID();
  const collectionPath = namespace + '/commands';
  const parent = db.doc(namespace);
  try {
    const queue = createFirestoreCommandQueue(db, collectionPath);
    const businessEventKey = 'lottery:store-a:round-1:application';
    const chatRequestId = 'chat-' + randomUUID();
    const gmailRequestId = 'gmail-' + randomUUID();
    const command = (requestId) => ({ requestId, type: 'lottery', product: 'MEGA Dream ex', retailer: 'store-a', roundId: 'round-1' });
    const results = await Promise.all([
      queue.enqueue({ requestId: chatRequestId, command: command(chatRequestId), businessEventKey }),
      queue.enqueue({ requestId: gmailRequestId, command: command(gmailRequestId), businessEventKey })
    ]);
    assert.equal(results.filter((result) => result.accepted).length, 1);
    assert.equal(results.filter((result) => result.businessDuplicate).length, 1);
    const duplicate = results.find((result) => result.businessDuplicate);
    assert.ok(duplicate.existingRequestId);
    const existing = await queue.inspect(duplicate.existingRequestId);
    assert.equal(existing.status, 'pending');
    const commandDocs = await db.collection(collectionPath).where('status', '==', 'pending').count().get();
    assert.equal(commandDocs.data().count, 1);
  } finally {
    await db.recursiveDelete(parent);
    await db.terminate();
  }
});

test('pending queue pages return only pending command request IDs', { skip: skipReason }, async () => {
  const { Firestore } = await import('@google-cloud/firestore');
  const projectId = process.env.GCLOUD_PROJECT || 'demo-toreca-vault';
  const db = new Firestore({ projectId });
  const namespace = 'commandPendingPageTestRuns/' + randomUUID();
  const collectionPath = namespace + '/commands';
  const parent = db.doc(namespace);
  try {
    const queue = createFirestoreCommandQueue(db, collectionPath);
    for (const requestId of ['pending-a', 'pending-b']) {
      await queue.enqueue({ requestId, command: { requestId, type: 'purchase', title: 'Product', quantity: 1, unitPrice: 1000, purchaseDate: '2026-11-08' } });
    }
    const page = await queue.listPending({ limit: 2 });
    assert.deepEqual(page.map((entry) => entry.requestId).sort(), ['pending-a', 'pending-b']);
  } finally {
    await db.recursiveDelete(parent);
    await db.terminate();
  }
});

test('Firestore intake receipt correlation survives until the final sheet readback is confirmed', { skip: skipReason }, async () => {
  const { Firestore } = await import('@google-cloud/firestore');
  const projectId = process.env.GCLOUD_PROJECT || 'demo-toreca-vault';
  const db = new Firestore({ projectId });
  const namespace = 'sheetsIntakeReceiptTestRuns/' + randomUUID();
  const collectionPath = namespace + '/commands';
  const parent = db.doc(namespace);
  try {
    const queue = createFirestoreCommandQueue(db, collectionPath);
    const requestId = 'sheet-' + randomUUID();
    const intakeReceipt = { spreadsheetIdHash: 'a'.repeat(64), rowNumber: 23 };
    await queue.enqueue({ requestId, command: { requestId, type: 'purchase' }, intakeReceipt, now: 100 });
    const page = await queue.listIntakeReceipts({ limit: 10 });
    assert.equal(page.length, 1);
    assert.equal(page[0].requestId, requestId);
    assert.equal(page[0].rowNumber, 23);
    assert.equal(page[0].receiptState, 'queued');
    assert.equal((await queue.inspectByRequestIdHash(page[0].requestIdHash)).intakeReceipt.spreadsheetIdHash, intakeReceipt.spreadsheetIdHash);
    assert.deepEqual(await queue.setIntakeReceiptStatus(requestId, { state: 'processing', now: 200 }), { updated: true, status: 'processing', duplicate: false });
    assert.equal((await queue.listIntakeReceipts({ limit: 10 }))[0].receiptState, 'processing');
    assert.deepEqual(await queue.setIntakeReceiptStatus(requestId, { state: 'final', now: 300 }), { updated: true, status: 'final', duplicate: false });
    assert.deepEqual(await queue.listIntakeReceipts({ limit: 10 }), []);
  } finally {
    await db.recursiveDelete(parent);
    await db.terminate();
  }
});


test('Firestore Emulator recovers a dropped intake receipt and shows one purchase on the dashboard', { skip: skipReason }, async () => {
  const { Firestore } = await import('@google-cloud/firestore');
  const db = new Firestore({ projectId: process.env.GCLOUD_PROJECT || 'demo-toreca-vault' });
  const namespace = 'sheetsIntakeE2ETestRuns/' + randomUUID();
  const parent = db.doc(namespace);
  const collectionPath = namespace + '/commands';
  const canonicalPath = namespace + '/snapshots/canonical';
  const spreadsheetId = '1abcdefghijklmnopqrstuvwxyz0123456789';
  const requestId = 'synthetic-sheet:' + randomUUID();
  const command = {
    requestId, type: 'purchase', product: 'Synthetic BOX', category: 'BOX', condition: 'あり',
    quantity: 1, unitCost: 1000, date: '2026-11-09', store: 'Synthetic store'
  };
  const receipts = [];
  const row = [requestId, JSON.stringify(command), '', 'new'];
  let failNextReceipt = true;
  const provider = {
    async readRows({ startRow }) {
      return startRow === 2 ? [{ rowNumber: 2, values: [...row] }] : [];
    },
    async writeReceipt(rowNumber, receipt, sourceRequestId = receipt.acceptedRequestId) {
      assert.equal(rowNumber, 2);
      assert.equal(sourceRequestId, requestId);
      if (failNextReceipt) {
        failNextReceipt = false;
        throw new Error('synthetic receipt write interrupted');
      }
      row.splice(3, 4, receipt.status, receipt.resultCode, receipt.acceptedRequestId, receipt.processedAtMs);
      receipts.push({ rowNumber, ...receipt });
      return { updated: true };
    }
  };
  let dashboard;
  try {
    const queue = createFirestoreCommandQueue(db, collectionPath);
    const cursorStore = createFirestoreGoogleSheetsIntakeCursorStore(db, spreadsheetId, namespace + '/cursors');
    const store = createFirestoreStore(db, canonicalPath);
    await db.doc(canonicalPath).set({ schemaVersion: 2, payload: emptyV2(), revision: 0, lastMutationId: '' });
    const intake = createGoogleSheetsIntakeProcessor({ provider, queue, cursorStore, spreadsheetId });

    // The first attempt commits the queue document before the receipt write fails.
    await assert.rejects(intake(), /synthetic receipt write interrupted/);
    assert.equal((await cursorStore.read()).nextRow, 2);
    assert.equal(row[3], 'new');
    assert.equal((await queue.inspect(requestId)).status, 'pending');
    assert.equal((await store.read()).revision, 0);

    assert.deepEqual(await intake(), { seen: 1, enqueued: 0, duplicate: 1, review: 0, skipped: 0 });
    assert.equal((await cursorStore.read()).nextRow, 3);
    assert.equal(receipts[0].status, 'queued');

    const reconcile = createGoogleSheetsIntakeStatusProcessor({ provider, queue, spreadsheetId, now: () => 2345 });
    assert.deepEqual(await reconcile(), { checked: 1, finalized: 0, pending: 1 });
    const process = () => processQueuedCommand({ queue, store, requestId, clock: () => 1234 });
    assert.equal((await process()).resultCode, 'v2-applied');
    assert.equal((await process()).status, 'done');
    const stored = await createFirestoreStore(db, canonicalPath).read();
    assert.equal(stored.revision, 1);
    assert.equal(stored.payload.transactions.length, 1);
    assert.equal(stored.payload.transactions[0].total, 1000);
    assert.equal(stored.payload.inventoryLots.length, 1);
    assert.equal(stored.payload.inventoryLots[0].quantity, 1);

    assert.deepEqual(await reconcile(), { checked: 1, finalized: 1, pending: 0 });
    assert.deepEqual(receipts.at(-1), {
      rowNumber: 2, status: 'v2-applied', resultCode: 'canonical-readback-verified',
      acceptedRequestId: requestId, processedAtMs: 1234
    });
    assert.deepEqual(await reconcile(), { checked: 0, finalized: 0, pending: 0 });
    assert.equal((await db.collection(collectionPath).count().get()).data().count, 1);

    dashboard = createDashboardServer({ store: createFirestoreStore(db, canonicalPath), verifyIap: async () => true });
    await new Promise((resolve) => dashboard.listen(0, '127.0.0.1', resolve));
    const response = await fetch(`http://127.0.0.1:${dashboard.address().port}/app?type=purchase`, {
      headers: { 'x-goog-iap-jwt-assertion': 'synthetic-test-assertion' }
    });
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.equal([...html.matchAll(/class="stock-name">Synthetic BOX</g)].length, 1);
    assert.equal([...html.matchAll(/class="history-row"><div><b>Synthetic BOX</g)].length, 1);
  } finally {
    if (dashboard?.listening) await new Promise((resolve) => dashboard.close(resolve));
    await db.recursiveDelete(parent);
    await db.terminate();
  }
});

test('Firestore defers a linked opening without spending an attempt until its purchase is persisted',
  { skip: skipReason }, async () => {
    const { Firestore } = await import('@google-cloud/firestore');
    const db = new Firestore({ projectId: process.env.GCLOUD_PROJECT || 'demo-toreca-vault' });
    const namespace = 'linkedOpeningTestRuns/' + randomUUID();
    try {
      const queue = createFirestoreCommandQueue(db, namespace + '/commands');
      const canonicalPath = namespace + '/snapshots/canonical';
      const store = createFirestoreStore(db, canonicalPath);
      await db.doc(canonicalPath).set({ schemaVersion: 2, payload: emptyV2(), revision: 0, lastMutationId: '' });
      const source = 'synthetic-link-purchase';
      const opening = 'synthetic-link-opening';
      const fields = { product: 'Synthetic pack', store: 'Synthetic shop', date: '2026-11-09' };
      await queue.enqueue({ requestId: opening, now: 10, command: {
        ...fields, requestId: opening, type: 'open-packs', quantity: 1, sourcePurchaseRequestId: source
      } });
      await queue.enqueue({ requestId: source, now: 20, command: {
        ...fields, requestId: source, type: 'purchase', category: 'パック', quantity: 2, unitCost: 100
      } });
      const apply = requestId => processQueuedCommand({ queue, store, requestId, maxAttempts: 1, clock: () => 100 });
      assert.equal((await apply(opening)).status, 'pending');
      assert.equal((await apply(opening)).status, 'pending');
      assert.equal((await queue.inspect(opening)).attempts, 0);
      assert.equal((await store.read()).revision, 0);
      assert.equal((await apply(source)).resultCode, 'v2-applied');
      assert.equal((await apply(opening)).resultCode, 'v2-applied');
      assert.equal((await apply(opening)).status, 'done');
      const state = (await store.read()).payload;
      assert.equal(state.transactions.filter(tx => tx.type === 'opening').length, 1);
      assert.equal(state.inventoryLots[0].quantity, 1);
    } finally {
      await db.recursiveDelete(db.doc(namespace));
      await db.terminate();
    }
  });
