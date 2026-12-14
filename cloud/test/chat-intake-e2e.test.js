import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { emptyV2 } from '../../v2/core.js';
import { createGoogleSheetsIntakeProcessor, createScopedGoogleSheetsIntakeProcessor, fingerprintNewIntakeRow } from '../src/google-sheets-intake.js';
import { createGoogleSheetsIntakeStatusProcessor } from '../src/google-sheets-intake-status.js';
import { processQueuedCommand } from '../src/command-worker.js';
import { createCommandBatchWorker } from '../src/command-batch-worker.js';
import { createServer } from '../src/server.js';
import { createStagingIntakeCanary, validateStagingIntakeCanaryConfig } from '../src/staging-intake-canary.js';
import { createDashboardServer } from '../src/dashboard-server.js';

const SPREADSHEET_ID = '1abcdefghijklmnopqrstuvwxyz0123456789';
const digest = (value) => createHash('sha256').update(value).digest('hex');

// Contract-level integration without Google credentials, traffic or real stock.
// The fixture deliberately models one append-only Intake row, create-once queue,
// CAS canonical state and final receipt reconciliation as separate stages.
function harness(commands, initial = emptyV2()) {
  let nextRow = 2;
  let canonical = { payload: structuredClone(initial), revision: initial.revision, lastMutationId: '' };
  const rows = commands.map((command, index) => ({
    rowNumber: index + 2,
    values: [command.requestId, JSON.stringify(command), '', 'new']
  }));
  const receipts = [];
  const work = new Map();
  const eventKeys = new Map();
  let leaseNumber = 0;
  const provider = {
    async readRows({ startRow, limit }) {
      return rows.filter(row => row.rowNumber >= startRow && row.rowNumber < startRow + limit)
        .map(row => structuredClone(row));
    },
    async writeReceipt(rowNumber, receipt, sourceRequestId = receipt.acceptedRequestId) {
      const row = rows.find(item => item.rowNumber === rowNumber);
      assert.ok(row, 'sheet row must exist');
      assert.equal(row.values[0], sourceRequestId, 'compare-before-write must use original request ID');
      row.values = [...row.values.slice(0, 3),
        receipt.status, receipt.resultCode, receipt.acceptedRequestId, receipt.processedAtMs];
      receipts.push({ rowNumber, ...receipt });
      return { updated: true };
    }
  };
  const cursorStore = {
    async read() { return { nextRow }; },
    async advance({ expectedNextRow, nextRow: proposed }) {
      if (nextRow !== expectedNextRow) return false;
      nextRow = proposed;
      return true;
    }
  };
  const queue = {
    async enqueue({ requestId, command, businessEventKey, intakeReceipt }) {
      const existing = work.get(requestId);
      if (existing) {
        if (JSON.stringify(existing.command) !== JSON.stringify(command)) {
          return { status: 'collision', accepted: false };
        }
        return { accepted: true, duplicate: true, status: existing.status };
      }
      if (businessEventKey && eventKeys.has(businessEventKey)) {
        return { businessDuplicate: true, existingRequestId: eventKeys.get(businessEventKey) };
      }
      work.set(requestId, {
        requestId, command: structuredClone(command), status: 'pending', resultCode: '',
        intakeReceipt: { ...intakeReceipt, state: 'queued' },
        updatedAtMs: 200, leaseToken: ''
      });
      if (businessEventKey) eventKeys.set(businessEventKey, requestId);
      return { accepted: true, duplicate: false, status: 'pending' };
    },
    async listPending({limit}) {
      return [...work.values()].filter(item => item.status === 'pending').slice(0, limit);
    },
    async claim(requestId) {
      const item = work.get(requestId);
      if (!item || item.status !== 'pending') return { claimed: false, status: item?.status || 'missing' };
      item.status = 'processing';
      item.leaseToken = 'lease-' + ++leaseNumber;
      return {
        claimed: true, status: 'claimed', claimToken: item.leaseToken,
        command: structuredClone(item.command), intakeReceipt: structuredClone(item.intakeReceipt)
      };
    },
    async finish(requestId, token, { outcome, resultCode }) {
      const item = work.get(requestId);
      if (item?.leaseToken !== token) return { status: 'lease-lost', updated: false };
      item.status = outcome;
      item.resultCode = resultCode;
      item.updatedAtMs += 1;
      return { status: outcome, updated: true };
    },
    async listIntakeReceipts() {
      return [...work.values()].filter(item => item.intakeReceipt.state !== 'final').map(item => ({
        requestId: item.requestId,
        requestIdHash: digest(item.requestId),
        spreadsheetIdHash: item.intakeReceipt.spreadsheetIdHash,
        rowNumber: item.intakeReceipt.rowNumber
      }));
    },
    async inspectByRequestIdHash(idHash) {
      const item = [...work.values()].find(row => digest(row.requestId) === idHash);
      return item ? structuredClone(item) : null;
    },
    async setIntakeReceiptStatus(requestId, { state }) {
      const item = work.get(requestId);
      if (!item) return { updated: false };
      item.intakeReceipt.state = state;
      return { updated: true };
    }
  };
  const store = {
    async read() { return structuredClone(canonical); },
    async save({ expectedRevision, mutationId, payload }) {
      assert.equal(expectedRevision, canonical.revision, 'CAS revision must match');
      canonical = {
        payload: structuredClone(payload), revision: payload.revision, lastMutationId: mutationId
      };
      // Real Firestore adapter readbacks the persisted version on successful CAS.
      return structuredClone(canonical);
    }
  };
  const intake = createGoogleSheetsIntakeProcessor({
    provider, queue, cursorStore, spreadsheetId: SPREADSHEET_ID, now: () => 100
  });
  const reconcile = createGoogleSheetsIntakeStatusProcessor({
    provider, queue, spreadsheetId: SPREADSHEET_ID, now: () => 300
  });
  return {
    intake, reconcile, rows, receipts, queue, store, provider,
    async process(requestId) {
      return processQueuedCommand({
        queue, store, requestId, clock: () => 250
      });
    },
    readState: () => structuredClone(canonical),
    getCursor: () => nextRow
  };
}

test('Chat purchase → Intake → queue → canonical CAS → verified receipt, with one stock lot', async () => {
  const command = {
    requestId: 'chat:e2e:purchase:1', type: 'purchase', product: '商品A',
    category: 'BOX', condition: 'あり', quantity: 1,
    unitCost: 7200, date: '2026-11-14', store: '実店舗A'
  };
  const h = harness([command]);
  assert.deepEqual(await h.intake(), {
    seen: 1, enqueued: 1, duplicate: 0, review: 0, skipped: 0
  });
  assert.equal(h.rows[0].values[3], 'queued');
  assert.equal(h.getCursor(), 3);
  assert.equal(h.readState().revision, 0);
  assert.deepEqual(await h.reconcile(), { checked: 1, finalized: 0, pending: 1 });
  assert.equal((await h.process(command.requestId)).resultCode, 'v2-applied');
  assert.deepEqual(await h.reconcile(), { checked: 1, finalized: 1, pending: 0 });
  assert.deepEqual(await h.reconcile(), { checked: 0, finalized: 0, pending: 0 });
  assert.deepEqual(h.rows[0].values.slice(3, 6),
    ['v2-applied', 'canonical-readback-verified', command.requestId]);
  const state = h.readState().payload;
  assert.equal(state.transactions.length, 1);
  assert.equal(state.inventoryLots.length, 1);
  assert.equal(state.inventoryLots[0].quantity, 1);
  assert.equal(state.inventoryLots[0].unitCost, 7200);
  assert.equal(state.revision, 1);
  assert.equal((await h.process(command.requestId)).status, 'done');
  assert.equal(h.readState().revision, 1);
});

test('confirmed Chat lottery without external ID reaches calendar data, not purchase/inventory', async () => {
  const command = {
    requestId: 'chat:e2e:lottery:1', type: 'lottery',
    title: '商品B抽選', product: '商品B', store: '実店舗B',
    status: '応募済', applicationDate: '2026-11-14',
    owner: '本人', evidenceType: 'chat-report', quantity: 2, category: 'BOX',
    deadline: '2026-11-19', resultDate: '2026-11-21',
    officialMsrpYen: 6000, officialProductUrl: 'https://example.com/product-b',
    paymentStatus: '未購入・未支出'
  };
  const h = harness([command]);
  assert.equal((await h.intake()).enqueued, 1);
  assert.equal((await h.process(command.requestId)).resultCode, 'v2-applied');
  assert.equal((await h.reconcile()).finalized, 1);
  assert.equal(h.rows[0].values[3], 'v2-applied');
  const state = h.readState().payload;
  assert.equal(state.lotteries.length, 1);
  assert.equal(state.lotteries[0].quantity, 2);
  assert.equal(state.lotteries[0].officialMsrpYen, 6000);
  assert.equal(state.lotteries[0].resultDate, '2026-11-21');
  assert.equal(state.lotteries[0].status, '応募済');
  assert.equal(state.transactions.length, 0);
  assert.equal(state.inventoryLots.length, 0);
});

test('uncertain lottery stays review-only; never queued or written as an application', async () => {
  const h = harness([{
    requestId: 'chat:e2e:lottery:unknown', type: 'lottery',
    title: '商品A抽選', store: '店舗A', status: '応募済',
    applicationDate: '2026-11-14', evidenceType: 'screenshot',
    // No explicit applicant or externally issued ID: fail closed.
  }]);
  assert.equal((await h.intake()).review, 1);
  assert.equal(h.rows[0].values[3], 'review');
  assert.equal(h.rows[0].values[4], 'lottery-identity-missing');
  assert.equal(h.readState().revision, 0);
  assert.deepEqual(await h.reconcile(), { checked: 0, finalized: 0, pending: 0 });
});

const scopedPurchase = i => ({
  requestId: 'normalchat:synthetic:canary:' + i, type: 'purchase', product: 'Synthetic BOX ' + i,
  category: 'BOX', condition: 'あり', quantity: 1, unitCost: 100, date: '2026-11-14', store: 'Synthetic shop'
});

test('one approved row reaches the dashboard without scanning neighbors or moving the cursor', async (t) => {
  const h = harness([scopedPurchase(1), scopedPurchase(2), scopedPurchase(3)]);
  const requests = [];
  const run = createScopedGoogleSheetsIntakeProcessor({
    provider: {
      ...h.provider,
      async readRows(input) { requests.push(input); return h.provider.readRows(input); }
    },
    queue: h.queue, spreadsheetId: SPREADSHEET_ID, rowNumber: 3,
    sourceFingerprint: fingerprintNewIntakeRow(h.rows[1])
  });
  assert.deepEqual(await run(), { seen: 1, enqueued: 1, duplicate: 0, review: 0, skipped: 0 });
  assert.ok(requests.length >= 2);
  assert.ok(requests.every(input => input.startRow === 3 && input.limit === 1));
  assert.deepEqual(h.rows.map(row => row.values[3]), ['new', 'queued', 'new']);
  assert.equal(h.getCursor(), 2);
  assert.equal(h.readState().revision, 0);
  await assert.rejects(run(), /exact new source row/);
  assert.equal((await h.process(scopedPurchase(2).requestId)).resultCode, 'v2-applied');
  assert.equal((await h.reconcile()).finalized, 1);
  assert.deepEqual(h.rows.map(row => row.values[3]), ['new', 'v2-applied', 'new']);
  assert.equal(h.readState().payload.inventoryLots.length, 1);
  assert.equal(h.readState().payload.transactions.length, 1);
  assert.equal(h.getCursor(), 2);

  const dashboard = createDashboardServer({ store: h.store, verifyIap: async () => true });
  await new Promise(resolve => dashboard.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => dashboard.close(resolve)));
  const response = await fetch('http://127.0.0.1:' + dashboard.address().port + '/app?type=purchase', {
    headers: { 'x-goog-iap-jwt-assertion': 'synthetic-test-assertion' }
  });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.equal([...html.matchAll(/class="stock-name">Synthetic BOX 2</g)].length, 1);
  assert.equal([...html.matchAll(/class="history-row"><div><b>Synthetic BOX 2</g)].length, 1);
  assert.doesNotMatch(html, /Synthetic BOX [13]</);
});

test('a changed scoped source is rejected without a queue or receipt mutation', async () => {
  const h = harness([scopedPurchase(1), scopedPurchase(2)]);
  const run = createScopedGoogleSheetsIntakeProcessor({
    provider: h.provider, queue: h.queue, spreadsheetId: SPREADSHEET_ID, rowNumber: 3,
    sourceFingerprint: fingerprintNewIntakeRow(h.rows[1])
  });
  h.rows[1].values[1] = JSON.stringify({ ...scopedPurchase(2), unitCost: 200 });
  await assert.rejects(run(), /source no longer matches approval/);
  assert.deepEqual(h.receipts, []);
  assert.deepEqual(await h.queue.listIntakeReceipts(), []);
  assert.equal(h.getCursor(), 2);
});

test('a changed source between initial read and enqueue cannot reach the durable queue', async () => {
  const h = harness([scopedPurchase(1)]);
  let reads = 0;
  const run = createScopedGoogleSheetsIntakeProcessor({
    provider: {
      ...h.provider,
      async readRows(input) {
        if (++reads === 2) h.rows[0].values[1] = JSON.stringify({ ...scopedPurchase(1), unitCost: 200 });
        return h.provider.readRows(input);
      }
    },
    queue: h.queue, spreadsheetId: SPREADSHEET_ID, rowNumber: 2,
    sourceFingerprint: fingerprintNewIntakeRow(h.rows[0])
  });
  await assert.rejects(run(), error => /source no longer matches approval/.test(error.cause?.message));
  assert.deepEqual(h.receipts, []);
  assert.deepEqual(await h.queue.listIntakeReceipts(), []);
});

test('canary config defaults off and fails closed on non-staging bindings', () => {
  assert.equal(validateStagingIntakeCanaryConfig({}), null);
  assert.throws(() => validateStagingIntakeCanaryConfig({
    TV2_STAGING_CANARY: 'true', TV2_STAGING_CANARY_ROW: '3',
    TV2_STAGING_CANARY_FINGERPRINT: 'a'.repeat(64), TV2_STAGING_CANARY_EXPIRES_MS: '1000',
    K_SERVICE: 'production'
  }, 10), /isolated staging bindings/);
});

test('only the authenticated intake schedule can exercise one canary row, and a repeat does not reapply', async (t) => {
  const h = harness([scopedPurchase(1), scopedPurchase(2), scopedPurchase(3)]);
  let now = 42;
  const canary = createStagingIntakeCanary({
    provider: h.provider, queue: h.queue, store: h.store, spreadsheetId: SPREADSHEET_ID,
    rowNumber: 3, sourceFingerprint: fingerprintNewIntakeRow(h.rows[1]), expiresAt: 100, clock: () => now
  });
  let bulkCalls = 0;
  const server = createServer({
    store: h.store, commandQueue: h.queue, apiToken: 'synthetic-token',
    writesEnabled: true, commandsEnabled: true, sheetsIntakeEnabled: true, intakeCanaryOnly: true,
    sheetsIntakeWorker: canary,
    sheetsIntakeAuthorize: async req => req.headers.authorization === 'Bearer synthetic-scheduler',
    commandWorker: async () => { bulkCalls++; }, workerAuthorize: async () => true,
    intakeDiagnosticLogger: () => {}
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const host = 'http://127.0.0.1:' + server.address().port;
  const headers = {
    authorization: 'Bearer synthetic-scheduler', 'x-cloudscheduler': 'true',
    'x-cloudscheduler-scheduletime': '2026-11-14T01:00:00Z'
  };
  const post = (path, headers) => fetch(host + path, { method: 'POST', headers });
  assert.equal((await post('/internal/worker/commands', headers)).status, 423);
  assert.equal((await post('/internal/worker/sheets-intake', {})).status, 401);
  assert.equal(h.readState().revision, 0);
  assert.equal(bulkCalls, 0);

  const first = await post('/internal/worker/sheets-intake', headers);
  assert.equal(first.status, 200);
  assert.equal((await first.json()).statusFinalized, 1);
  const second = await post('/internal/worker/sheets-intake', headers);
  assert.equal(second.status, 200);
  assert.equal((await second.json()).enqueued, 0);
  assert.equal(h.readState().revision, 1);
  assert.equal(h.readState().payload.transactions.length, 1);
  assert.equal(h.readState().payload.inventoryLots.length, 1);
  assert.deepEqual(h.rows.map(row => row.values[3]), ['new', 'v2-applied', 'new']);
  assert.equal(h.getCursor(), 2);

  now = 100;
  assert.equal((await post('/internal/worker/sheets-intake', headers)).status, 503);
  assert.equal(h.readState().revision, 1);
});

test('the staged canary declines an ambiguous pre-existing purchase with another ID', async () => {
  const first = scopedPurchase(1);
  const second = { ...first, requestId: scopedPurchase(2).requestId };
  const h = harness([first, second]);
  // Insert a synthetic verified purchase without consuming the second row.
  const intake = createScopedGoogleSheetsIntakeProcessor({
    provider: h.provider, queue: h.queue, spreadsheetId: SPREADSHEET_ID,
    rowNumber: 2, sourceFingerprint: fingerprintNewIntakeRow(h.rows[0])
  });
  await intake();
  await h.process(first.requestId);
  const run = createStagingIntakeCanary({
    provider: h.provider, queue: h.queue, store: h.store, spreadsheetId: SPREADSHEET_ID,
    rowNumber: 3, sourceFingerprint: fingerprintNewIntakeRow(h.rows[1]), expiresAt: 100, clock: () => 42
  });
  await assert.rejects(run(), /ambiguous purchase/);
  assert.equal(h.rows[1].values[3], 'new');
  assert.equal(h.readState().revision, 1);
});

function paidReceiptFixture() {
  const state = emptyV2();
  const resultDate = '2026-11-01';
  const store = 'Example Shop';
  const product = 'Verified Example BOX';
  state.lotteries.push({id:'example-win', title:product, store, owner:'家族分', status:'当選',
    resultDate, orderNumber:'FIXTURE-123', category:'BOX', quantity:1});
  const basic = {requestId:'normalchat:example-delivery',type:'lottery-receipt',
    product, store, owner:'家族分', resultDate, receivedDate:'2026-11-03'};
  const paid = {...basic, requestId:'normalchat:example-stock', verifiedBoxPurchase:{
    lotteryId:'example-win', orderId:'FIXTURE-123', purchaseDate:'2026-11-02',
    condition:'シュリンクなし', unitCost:7200, quantity:1
  }};
  return {state, basic, paid};
}

test('authorized paid delivery follows the regular worker and appears once in /app after an earlier receipt-only report', async (t) => {
  const {state, basic, paid} = paidReceiptFixture();
  const retryAsNewId = {...paid, requestId:'normalchat:example-stock-retry'};
  const h = harness([basic, paid, retryAsNewId], state);
  const drain = createCommandBatchWorker({queue:h.queue, store:h.store,
    clock:() => 250, stockReceiptSheetHash:digest(SPREADSHEET_ID)});
  assert.deepEqual(await h.intake(), {seen:3, enqueued:2, duplicate:1, review:0, skipped:0});
  const scheduledAt = new Date('2026-11-03T00:00:00Z');
  assert.equal((await drain({scheduledAt})).done, 2);
  assert.equal((await drain({scheduledAt})).processedCount, 0);
  assert.equal((await h.reconcile()).finalized, 2);
  assert.deepEqual(h.rows.map(row => row.values[3]), ['v2-applied','v2-applied','duplicate']);
  const next = h.readState().payload;
  assert.equal(next.revision, 2);
  assert.equal(next.lotteries[0].receiptStatus, '受取済み');
  assert.equal(next.transactions.length, 1);
  assert.equal(next.inventoryLots.length, 1);
  assert.equal(next.inventoryLots[0].sourceTransactionId, next.transactions[0].id);
  assert.equal(next.inventoryLots[0].acquiredAt, '2026-11-03');
  assert.equal(next.transactions[0].total, 7200);

  const dashboard = createDashboardServer({store:h.store, verifyIap:async () => true});
  await new Promise(resolve => dashboard.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => dashboard.close(resolve)));
  const response = await fetch('http://127.0.0.1:' + dashboard.address().port + '/app?type=purchase', {
    headers:{'x-goog-iap-jwt-assertion':'synthetic-test-assertion'}
  });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.equal([...html.matchAll(/class="stock-name">Verified Example BOX</g)].length, 1);
  assert.equal([...html.matchAll(/class="history-row"><div><b>Verified Example BOX</g)].length, 1);
});

test('the host default, wrong intake sheet, or unmatched order cannot write stock', async () => {
  const {state, paid} = paidReceiptFixture();
  for (const [stockReceiptSheetHash, command] of [
    [undefined, paid],
    [digest('different-fixture-sheet'), paid],
    [digest(SPREADSHEET_ID), {...paid, verifiedBoxPurchase:{...paid.verifiedBoxPurchase, orderId:'WRONG-ORDER'}}]
  ]) {
    const h = harness([command], state);
    const drain = createCommandBatchWorker({queue:h.queue, store:h.store, clock:() => 250, stockReceiptSheetHash});
    assert.equal((await h.intake()).enqueued, 1);
    assert.equal((await drain({scheduledAt:new Date('2026-11-03T00:00:00Z')})).review, 1);
    assert.equal((await h.reconcile()).finalized, 1);
    assert.deepEqual(h.rows[0].values.slice(3,5), ['review','stock-receipt-review']);
    assert.deepEqual(h.readState().payload,state);
  }
});

test('a direct queue request cannot submit a paid stock receipt as Sheets intake', async (t) => {
  const {state, paid} = paidReceiptFixture();
  const token = 'example-only-token-long-enough-for-test';
  const h = harness([], state);
  const server = createServer({
    apiToken:token, store:h.store, commandsEnabled:true, writesEnabled:true,
    commandQueue:{async enqueue() { assert.fail('direct verified receipt must not be queued'); }}
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/v2/commands', {
    method:'POST', headers:{authorization:'Bearer ' + token,'content-type':'application/json'},
    body:JSON.stringify({requestId:paid.requestId, command:paid})
  });
  assert.equal(response.status,422);
  assert.deepEqual(h.readState().payload,state);
});

function deliveryStatusFixture() {
  const {state, basic} = paidReceiptFixture();
  const target = state.lotteries[0];
  Object.assign(target, {title:'ポケモンカードゲーム MEGA 拡張パック「架空BOX商品」', receiveDeadline:'2026-11-08'});
  state.lotteries.push({...target,id:'example-self-win',owner:'本人分',orderNumber:'FIXTURE-SELF'});
  const report = {...basic, requestId:'normalchat:example-status-family', product:'架空BOX商品 BOX',
    receiptStatusOnly:true, evidenceType:'chat-report', reportedDate:'2026-11-04'};
  delete report.resultDate;
  delete report.receivedDate;
  return {state,report};
}

test('confirmed household delivery with no receipt or result date updates the app status, not stock', async t => {
  const {state,report} = deliveryStatusFixture();
  const retry = {...report, requestId:'normalchat:status-reported-again', reportedDate:'2026-11-05'};
  const exactDate = {...report, requestId:'normalchat:status-date-confirmed', reportedDate:'2026-11-05', receivedDate:'2026-11-03'};
  const h = harness([report,retry,exactDate],state);
  const drain = createCommandBatchWorker({queue:h.queue,store:h.store, batchSize:1,
    statusReceiptSheetHash:digest(SPREADSHEET_ID), clock:() => 250});
  const scheduledAt = new Date('2026-11-04T00:00:00Z');
  assert.equal((await h.intake()).enqueued,3);
  assert.equal((await drain({scheduledAt})).done,1);
  let next = h.readState().payload;
  assert.equal(next.lotteries[0].receivedDate,'');
  assert.equal(next.lotteries[0].receiptReportedDate,'2026-11-04');
  assert.deepEqual(next.lotteries[1],state.lotteries[1]);
  assert.equal(next.revision,1);
  assert.equal((await drain({scheduledAt})).done,1);
  assert.equal(h.readState().revision,1);

  const dashboard = createDashboardServer({store:h.store, verifyIap:async () => true, now:() => scheduledAt});
  await new Promise(resolve => dashboard.listen(0,'127.0.0.1',resolve));
  t.after(() => new Promise(resolve => dashboard.close(resolve)));
  const get = async day => {
    const r = await fetch('http://127.0.0.1:' + dashboard.address().port +
      '/app?view=calendar&month=2026-11&date=' + day, {headers:{'x-goog-iap-jwt-assertion':'fixture-only'}});
    assert.equal(r.status,200); return r.text();
  };
  const beforeDateKnown = await get('2026-11-01');
  assert.match(beforeDateKnown,/event-owner">家族分<\/small><small class="event-status">受取済み（日付未確認）/);
  assert.match(beforeDateKnown,/event-owner">本人分<\/small><small class="event-status">当選</);
  assert.equal([...beforeDateKnown.matchAll(/class="event-pickup">受取期限/g)].length,1);

  assert.equal((await drain({scheduledAt})).done,1);
  assert.equal((await h.reconcile()).finalized,3);
  assert.deepEqual(h.rows.map(row=>row.values[3]),['v2-applied','duplicate','v2-applied']);
  next = h.readState().payload;
  assert.equal(next.lotteries[0].receivedDate,'2026-11-03');
  assert.deepEqual(next.transactions,[]);
  assert.deepEqual(next.inventoryLots,[]);
  assert.match(await get('2026-11-01'),/event-status">受取済み 2026\/11\/03/);
  assert.doesNotMatch(await get('2026-11-03'),/event-status">受取済み/);
});

test('ambiguous wins, mismatched household owner and unbound delivery inputs do not clear receipt status', async () => {
  const {state,report} = deliveryStatusFixture();
  const scheduledAt = new Date('2026-11-04T00:00:00Z');
  for (const [mutate, sheet] of [
    [x=>x.lotteries.push({...x.lotteries[0],id:'second-family-win'}),digest(SPREADSHEET_ID)],
    [x=>{x.lotteries[0].owner='';},digest(SPREADSHEET_ID)],
    [()=>{},digest('wrong-fixture-sheet')]
  ]) {
    const initial = structuredClone(state);
    mutate(initial);
    const h = harness([report],initial);
    assert.equal((await h.intake()).enqueued,1);
    const drain = createCommandBatchWorker({queue:h.queue,store:h.store,statusReceiptSheetHash:sheet});
    assert.equal((await drain({scheduledAt})).review,1);
    assert.equal((await h.reconcile()).finalized,1);
    assert.deepEqual(h.rows[0].values.slice(3,5),['review','delivery-status-review']);
    assert.deepEqual(h.readState().payload,initial);
  }
});
