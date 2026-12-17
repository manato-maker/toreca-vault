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

test('scheduled mail and signed mobile reports survive replay and fresh reads', { skip: skipReason }, async () => {
  const { Firestore } = await import('@google-cloud/firestore');
  const { createCommandBatchWorker } = await import('../src/command-batch-worker.js');
  const { createLivePocketGmailTick } = await import('../src/livepocket-gmail-runtime.js');
  const { createFirestoreSchedulerHeartbeatStore } = await import('../src/scheduler-heartbeat.js');
  const db = new Firestore({ projectId:'demo-toreca-vault' });
  const path = 'dailyTests/' + randomUUID();
  const queue = createFirestoreCommandQueue(db, path + '/commands');
  const store = createFirestoreStore(db, path);
  const worker = createCommandBatchWorker({ queue, store });
  const scheduledAt = new Date('2026-12-17T00:00:00Z');
  let server;
  try {
    await store.initializeFromSnapshot(emptyV2());
    const tick = createLivePocketGmailTick({
      db, documentPath:path, commandQueue:queue, clock:() => +scheduledAt + 3600000,
      heartbeatStore:createFirestoreSchedulerHeartbeatStore(db, path + '/heartbeat/current'),
      getAccessToken:async () => 'fixture',
      fetchImpl:async url => {
        const query = new URL(url).searchParams.get('q');
        if (query) {
          assert.match(query,/from:noreply@livepocket.jp/);
          return Response.json({ messages:[{ id:'result' },{ id:'application' }] });
        }
        const id = new URL(url).pathname.split('/').at(-1);
        const result = id === 'result';
        const text = 'イベント名：ポケカ抽選販売（テスト品）\n会場：架空店\n申込番号：1000000001\n' +
          (result ? '当選となりました。' : '当選発表予定日：2026年12月17日');
        return Response.json({ id, internalDate:String(+scheduledAt - (result ? 60000 : 86400000)),
          payload:{ mimeType:'text/plain',body:{ data:Buffer.from(text).toString('base64url') },headers:[
            { name:'Subject',value:'[LivePocket]' + (result ? '抽選結果' : '抽選申込完了') + 'のお知らせ（1000000001）' },
            { name:'From',value:'noreply@livepocket.jp' },
            { name:'Authentication-Results',value:'mx.google.com; dmarc=pass header.from=livepocket.jp' }
          ] } });
      }
    });
    for (const time of [scheduledAt, new Date(+scheduledAt + 3600000)]) {
      const run = await tick({ scheduledAt:time,triggeredAt:time });
      assert.equal(run.failedJobCount,0,JSON.stringify(run));
    }
    assert.equal((await worker({ scheduledAt })).done,2);
    const initial = (await store.read()).payload;
    assert.deepEqual(initial.lotteries.map(l => [l.status,l.resultDate]),[['当選','2026-12-17']]);
    assert.equal(initial.inventoryLots.length,0);
    assert.equal(initial.transactions.length,0);

    // Bind to an OS-assigned port before constructing the exact allowed origin.
    const { createServer } = await import('node:http');
    server = createServer();
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    const origin = 'http://127.0.0.1:' + server.address().port;
    const dashboard = createDashboardServer({ store, reportQueue:queue, reportOrigin:origin,
      verifyIap:async req => req.headers['x-goog-iap-jwt-assertion'] === 'fixture' });
    server.on('request',dashboard.listeners('request')[0]);
    const headers = { 'x-goog-iap-jwt-assertion':'fixture', origin };
    const post = (fields, h=headers) => fetch(origin+'/app/report',{ method:'POST',headers:h,body:new URLSearchParams(fields) });
    const form = { action:'submit', kind:'受取', product:'商品A', store:'架空店', date:'2026-12-17',
      quantity:'3', category:'BOX', condition:'あり', price:'1000', fee:'', cardSet:'', separate:'' };
    assert.equal((await post(form,{})).status,401);
    assert.equal((await post(form,{...headers,origin:'https://other.invalid'})).status,403);
    assert.match(await (await post({...form,kind:'注文'})).text(),/注文だけでは登録しません/);
    assert.equal((await queue.listPending()).length,0);
    const calendar = await (await fetch(origin+'/app?view=calendar&month=2026-12',{headers})).text();
    assert.match(calendar,/テスト品.*架空店.*当選/);
    const pickup = initial.lotteries[0].id;
    assert.ok(calendar.includes('/app/report?pickup='+pickup));
    const pickupUrl = origin+'/app/report?pickup='+pickup;
    assert.equal((await fetch(pickupUrl)).status,401);
    const prefill = await (await fetch(pickupUrl,{headers})).text();
    assert.match(prefill,/name="product"[^>]*value="テスト品"/);
    assert.match(prefill,/name="store"[^>]*value="架空店"/);
    assert.match(prefill,/name="pickup" value="livepocket-/);
    assert.match(await (await post({...form,pickup})).text(),/当選内容と一致しない/);
    form.product = 'テスト品';
    for (const fields of [{...form,pickup},{...form,kind:'売却',quantity:'1',price:'2300',fee:'100'}]) {
      const replies = await Promise.all([post(fields),post(fields)]);
      const pages = await Promise.all(replies.map(response=>response.text()));
      for (const page of pages) assert.match(page,/受付しました|受付済み/);
      const receipt = pages[0].match(/name="receipt" value="(mobile:[a-f0-9]{64})"/)[1];
      const check = {action:'status',receipt};
      assert.equal((await post(check,{})).status,401);
      assert.equal((await post({...check,receipt:'other'})).status,400);
      assert.match(await (await post(check)).text(),/処理待ち/);
      // Simulate a worker disappearing before the purchase save, or after the sale save.
      const claim = await queue.claim(receipt,{now:+scheduledAt+100,leaseMs:10});
      if (fields.kind === '売却') {
        const {applyChatCommand} = await import('../src/v2-command.js');
        const snapshot = await store.read();
        const plan = applyChatCommand(snapshot.payload,claim.command);
        await store.save({expectedRevision:snapshot.revision,mutationId:plan.mutationId,payload:plan.state});
      }
      const drainAt = time => createCommandBatchWorker({queue,store,clock:()=>+scheduledAt+time})({scheduledAt});
      assert.equal((await drainAt(109)).processedCount,0);
      assert.equal((await drainAt(110)).done,1);
      assert.equal((await queue.finish(receipt,claim.claimToken,{outcome:'pending'})).updated,false);
      assert.match(await (await post(check)).text(),/反映を1件確認/);
      assert.equal((await queue.inspect(receipt)).resultCode,fields.kind === '売却' ? 'duplicate-already-applied' : 'v2-applied');
      assert.match(await (await post(fields)).text(),/受付済み/);
      assert.equal((await worker({ scheduledAt })).processedCount,0);
    }
    const saved = (await createFirestoreStore(db,path).read()).payload;
    assert.equal(saved.lotteries[0].receiptStatus,'受取済み');
    assert.equal(saved.lotteries[0].receivedDate,form.date);
    assert.match(await (await fetch(pickupUrl,{headers})).text(),/未受取の当選が見つかりません/);
    assert.deepEqual(saved.inventoryLots.map(l => l.quantity),[2]);
    assert.deepEqual(saved.transactions.map(t => [t.type,t.total]),[['purchase',3000],['sale',2300]]);
    const html = await (await fetch(origin+'/app',{headers})).text();
    assert.match(html,/売上合計.*2,300/);
    assert.match(html,/確定利益 [￥¥]1,200/);
  } finally {
    server?.close();
    await db.recursiveDelete(db.doc(path));
    await db.terminate();
  }
});
