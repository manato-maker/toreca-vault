import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { emptyV2 } from '../../v2/core.js';
import { parseGoogleSheetsIntakeRow } from '../src/google-sheets-intake.js';
import { renderDashboard } from '../src/dashboard-view.js';
import { createPrivateSheetsReportProcessor } from '../src/private-sheets-report.js';

const sha256 = value => createHash('sha256').update(value).digest('hex');
const purchase = {
  requestId:'normalchat:synthetic-1', type:'purchase', product:'試験カード800', category:'BOX',
  condition:'あり', store:'架空店', date:'2026-12-10', quantity:2, unitCost:100
};
const sale = { ...purchase, requestId:'normalchat:synthetic-2', type:'sale', quantity:1, unitPrice:170, price:170 };
const lottery = {
  requestId:'normalchat:synthetic-3', type:'lottery', title:'試験の抽選', store:'架空抽選店',
  owner:'試験オーナー', status:'応募済', resultDate:'2026-12-15', applicationDate:'2026-12-10'
};

function harness(commands, base = emptyV2()) {
  let book = {
    rows: commands.map((command, i) => ({
      rowNumber:i+2, values:[command.requestId, JSON.stringify(command), '', 'new']
    })),
    requests: [], base: structuredClone(base)
  };
  let held = false, commits = 0, fault = '';
  const lock = {
    tryLock() { if (held) return false; held = true; return true; },
    releaseLock() { assert.ok(held); held = false; }
  };
  const workbook = {
    purpose:'synthetic-private-prototype',
    readIntake: n => structuredClone(book.rows[n-2]),
    readSnapshot: () => structuredClone(book.base),
    readRequest: id => structuredClone(book.requests.find(row => row.requestId === id)),
    readBusinessEvent: key => structuredClone(book.requests.find(row => row.businessEventKey === key)),
    hasPendingPurchases: ids => book.rows.some(row => ids.includes(row.values[0]) && row.values[3] === 'new' &&
      parseGoogleSheetsIntakeRow(row).command.type === 'purchase'),
    commitReport(edit) {
      assert.ok(held);
      const draft = structuredClone(book);
      const row = draft.rows[edit.rowNumber-2];
      assert.deepEqual(row.values, edit.expectedSource);
      assert.equal(draft.base.revision, edit.expectedRevision);
      row.values = [...row.values.slice(0,3), ...edit.receipt];
      if (edit.snapshot) draft.base = edit.snapshot;
      if (edit.ledger) draft.requests.push(edit.ledger);
      if (fault === 'before') throw new Error('simulated quota failure');
      book = draft;
      commits++;
      if (fault === 'after') throw new Error('simulated lost response');
    }
  };
  return { lock, workbook, run: createPrivateSheetsReportProcessor({
    lock, workbook, parseRow:parseGoogleSheetsIntakeRow, sha256, now:() => Date.parse('2026-12-10T05:00:00Z')
  }), state:() => structuredClone(book), commits:() => commits, setFault:value => { fault = value; } };
}

test('existing intake contract drives purchase, sale, and calendar; retry cannot duplicate inventory or cash', () => {
  const h = harness([purchase, sale, lottery, { ...purchase }, { ...lottery, requestId:'normalchat:synthetic-4' }]);
  const before = h.state().rows.map(row => row.values.slice(0,3));
  for (const n of [2,3,4]) assert.equal(h.run(n), 'v2-applied');
  assert.equal(h.run(2), 'skipped');
  assert.equal(h.run(5), 'duplicate');
  assert.equal(h.run(6), 'duplicate');
  const { base, rows } = h.state();
  assert.deepEqual(rows.map(row => row.values.slice(0,3)), before);
  assert.equal(base.revision, 3);
  assert.equal(base.inventoryLots[0].quantity, 1);
  assert.equal(base.transactions.length, 2);
  assert.equal(base.transactions.find(tx => tx.type === 'sale').total, 170);
  assert.equal(base.lotteries.length, 1);
  const page = renderDashboard(base, 3, '2026-12', new Date('2026-12-10T05:00:00Z'));
  for (const label of ['試験カード800', '試験の抽選', '架空抽選店', '在庫一覧', '取引履歴']) assert.ok(page.includes(label));
});

test('a failed batch changes nothing; a lost successful response never repeats the report', () => {
  const h = harness([purchase]);
  const before = h.state();
  h.setFault('before');
  assert.throws(() => h.run(2), /quota/);
  assert.deepEqual(h.state(), before);
  h.setFault('after');
  assert.throws(() => h.run(2), /lost response/);
  assert.equal(h.state().base.inventoryLots[0].quantity, 2);
  h.setFault('');
  assert.equal(h.run(2), 'skipped');
  assert.equal(h.commits(), 1);
});

test('changed request, missing imported ledger, and unsupported report never change the snapshot', () => {
  const h = harness([purchase, { ...purchase, unitCost:101 }, { ...purchase, requestId:'two', type:'inventory-count' }]);
  assert.equal(h.run(2), 'v2-applied');
  assert.equal(h.run(3), 'review');
  assert.equal(h.run(4), 'review');
  assert.equal(h.state().base.revision, 1);
  const imported = harness([purchase], h.state().base);
  assert.equal(imported.run(2), 'review');
  assert.equal(imported.state().rows[0].values[4], 'request-ledger-missing');
});

test('a busy lock leaves receipt pending and a linked opening waits safely', () => {
  const pack = { ...purchase, category:'パック', condition:'対象外' };
  const opening = { ...pack, quantity:1, type:'open-packs', requestId:'opening', sourcePurchaseRequestId:pack.requestId };
  const h = harness([opening, pack]);
  assert.ok(h.lock.tryLock());
  assert.equal(h.run(2), 'busy');
  h.lock.releaseLock();
  assert.equal(h.run(2), 'waiting-for-purchase');
  assert.equal(h.commits(), 0);
  assert.equal(h.run(3), 'v2-applied');
  assert.equal(h.run(2), 'v2-applied');
  assert.equal(h.state().base.inventoryLots[0].quantity, 1);
});

test('the prototype rejects any workbook not marked synthetic before it can read or write', () => {
  assert.throws(() => createPrivateSheetsReportProcessor({ workbook: {purpose:'live'} }), /isolated synthetic/);
});

test('Sheets adapter writes receipt, revision, and ledger in one RAW batch and never edits A:C', async () => {
  const { createPrivateSheetsWorkbook, privateSheetsScratchSeed } = await import('../src/private-sheets-workbook.js');
  const id = 'synthetic-not-an-actual-workbook';
  const report = { ...purchase, product:'=架空の式にならない🃏'.repeat(20) };
  const source = [report.requestId, JSON.stringify(report), '', 'new'];
  const seed = privateSheetsScratchSeed(emptyV2(), sha256);
  let storage = {
    "'TV Scratch'!A1":[seed[0]], "'TV Scratch'!A2:BO2":[seed[1]],
    "'TV Ledger'!A2:E1001":[], "'TV Intake'!A2:G2":[source]
  };
  let writes = 0;
  const values = {
    get(workbook, range, options) {
      assert.equal(workbook, id);
      assert.equal(options.valueRenderOption, 'UNFORMATTED_VALUE');
      return { values:structuredClone(storage[range] ?? []) };
    },
    batchUpdate(batch, workbook) {
      assert.equal(workbook, id);
      assert.equal(batch.valueInputOption, 'RAW');
      assert.deepEqual(batch.data.map(item => item.range), [
        "'TV Intake'!D2:G2", "'TV Scratch'!A2:BO2", "'TV Ledger'!A2:E2"
      ]);
      const [receipt, snapshot, ledger] = batch.data;
      storage = { ...storage,
        "'TV Intake'!A2:G2":[[...source.slice(0,3), ...receipt.values[0]]],
        "'TV Scratch'!A2:BO2":snapshot.values,
        "'TV Ledger'!A2:E1001":ledger.values.map(row => row.map(value => value === '' ? null : value))
      };
      writes++;
    }
  };
  const workbook = createPrivateSheetsWorkbook({ values, spreadsheetId:id, sha256 });
  const run = createPrivateSheetsReportProcessor({
    workbook, sha256, parseRow:parseGoogleSheetsIntakeRow,
    lock:{tryLock:() => true, releaseLock() {}}, now:() => 100
  });
  assert.equal(run(2), 'v2-applied');
  assert.equal(run(2), 'skipped');
  assert.equal(workbook.readSnapshot().transactions[0].product, report.product);
  assert.deepEqual(storage["'TV Intake'!A2:G2"][0].slice(0,3), source.slice(0,3));
  assert.equal(writes, 1);
  storage["'TV Scratch'!A2:BO2"][0][3] += 'changed';
  assert.throws(() => workbook.readSnapshot(), /digest mismatch/);
  storage["'TV Scratch'!A1"] = [['incorrect marker']];
  assert.throws(() => createPrivateSheetsWorkbook({ values, spreadsheetId:id, sha256 }), /marker missing/);
});
