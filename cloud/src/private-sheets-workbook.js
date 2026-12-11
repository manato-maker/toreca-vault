// Synchronous adapter for Apps Script's Advanced Sheets service. Only enable
// in an isolated scratch project. No deployment/trigger is supplied here.
import { utf8Length } from './queue-command-validation.js';

const PURPOSE = 'synthetic-private-prototype';
const CHUNK_SIZE = 24_000;
// Reserve space under Sheets' recommended 2 MB request size for other rows.
const SNAPSHOT_REQUEST_BYTES = 1_800_000;
const MAX_CHUNKS = 64;
const MAX_ROWS = 1000;
const MAX_ROW_NUMBER = MAX_ROWS + 1;
const HASH = /^[0-9a-f]{64}$/;
export const PRIVATE_SHEETS_PROTOTYPE_MARKER = 'TORECA-VAULT:SYNTHETIC-SCRATCH:1';

function padded(values, size) {
  return Array.from({ length: size }, (_, i) => values?.[i] ?? '');
}

function snapshotCells(state, sha256) {
  // Escaping surrogates keeps chunk boundaries valid even around emoji.
  // No formula interpretation is allowed when writing these strings.
  const raw = JSON.stringify(state).replace(/[\uD800-\uDFFF]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  const count = Math.ceil(raw.length / CHUNK_SIZE);
  const digest = sha256(raw);
  if (count < 1 || count > MAX_CHUNKS || !HASH.test(digest)) throw new Error('scratch snapshot exceeds bounds');
  const chunks = Array.from({ length: count }, (_, i) => raw.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE));
  const cells = [state.revision, count, digest, ...padded(chunks, MAX_CHUNKS)];
  if (utf8Length(JSON.stringify(cells)) > SNAPSHOT_REQUEST_BYTES) throw new Error('scratch snapshot exceeds byte budget');
  return cells;
}

function restore(values, sha256) {
  const [revision, count, digest, ...chunks] = values;
  if (!Number.isSafeInteger(revision) || !Number.isSafeInteger(count) || count < 1 || count > MAX_CHUNKS
    || !HASH.test(digest) || chunks.slice(0, count).length !== count
    || chunks.slice(0, count).some(x => typeof x !== 'string' || !x || x.length > CHUNK_SIZE)
    || chunks.slice(count).some(x => x !== '')) throw new Error('scratch snapshot shape invalid');
  if (utf8Length(JSON.stringify(values)) > SNAPSHOT_REQUEST_BYTES) throw new Error('scratch snapshot exceeds byte budget');
  const raw = chunks.slice(0, count).join('');
  if (sha256(raw) !== digest) throw new Error('scratch snapshot digest mismatch');
  const state = JSON.parse(raw);
  if (state?.revision !== revision) throw new Error('scratch snapshot revision mismatch');
  return state;
}

// Offline migration preflight uses the same serialization bounds as the
// workbook writer, but does not expose the encoded cells or permit import.
export function privateSheetsSnapshotCellCount(state, sha256) {
  return snapshotCells(state, sha256)[1];
}

// Seeds are intentionally not deployed by this module. Caller may use this
// with mock Sheets, or lay out an isolated sheet for synthetic tests.
export function privateSheetsScratchSeed(state, sha256) {
  if (state?.revision !== 0 || !Array.isArray(state.transactions) || state.transactions.length
    || !Array.isArray(state.inventoryLots) || state.inventoryLots.length
    || !Array.isArray(state.lotteries) || state.lotteries.length) throw new Error('scratch seed must be empty');
  return [[PRIVATE_SHEETS_PROTOTYPE_MARKER], snapshotCells(state, sha256)];
}

export function createPrivateSheetsWorkbook({ values, spreadsheetId, sha256 }) {
  if (!/^[A-Za-z0-9_-]{20,200}$/.test(spreadsheetId)) throw new Error('invalid scratch spreadsheet ID');
  const get = range => values.get(spreadsheetId, range, { valueRenderOption:'UNFORMATTED_VALUE' }).values || [];
  const marker = () => {
    if (get("'TV Scratch'!A1")[0]?.[0] !== PRIVATE_SHEETS_PROTOTYPE_MARKER) {
      throw new Error('scratch marker missing');
    }
  };
  marker();
  function readLedger() {
    const rows = get("'TV Ledger'!A2:E1001");
    const requests = new Set();
    const events = new Set();
    return rows.map(([requestId, commandHash, key, businessHash, revision]) => {
      const businessEventKey = key ?? '';
      if (typeof requestId !== 'string' || !requestId || requests.has(requestId)
        || !HASH.test(commandHash) || !HASH.test(businessHash) || typeof businessEventKey !== 'string' || (businessEventKey && events.has(businessEventKey))
        || !Number.isSafeInteger(revision) || revision < 1) throw new Error('scratch ledger invalid');
      requests.add(requestId);
      if (businessEventKey) events.add(businessEventKey);
      return { requestId, commandHash, businessEventKey, businessHash, revision };
    });
  }
  const readSnapshot = () => restore(padded(get("'TV Scratch'!A2:BO2")[0], 3 + MAX_CHUNKS), sha256);
  const readIntake = n => {
    if (!Number.isInteger(n) || n < 2 || n > MAX_ROW_NUMBER) throw new Error('scratch row out of range');
    return { rowNumber:n, values:padded(get("'TV Intake'!A" + n + ':G' + n)[0], 7) };
  };
  return {
    purpose:PURPOSE, readSnapshot, readIntake,
    readRequest: id => readLedger().find(row => row.requestId === id),
    readBusinessEvent: key => readLedger().find(row => row.businessEventKey === key),
    hasPendingPurchases(ids) {
      // One bounded lookup per report even with multiple purchase selectors.
      const sources = new Set(ids);
      // Never scan the owner intake.
      return get("'TV Intake'!A2:D1001").some(([requestId, payload, , status]) => {
        if (!sources.has(requestId) || status !== 'new') return false;
        try { const command = JSON.parse(payload); return command?.requestId === requestId && command.type === 'purchase'; }
        catch { return false; }
      });
    },
    commitReport({ rowNumber, expectedSource, expectedRevision, snapshot, ledger, receipt }) {
      marker();
      const source = readIntake(rowNumber).values;
      if (source[3] !== 'new' || JSON.stringify(source) !== JSON.stringify(expectedSource)
        || readSnapshot().revision !== expectedRevision || Boolean(snapshot) !== Boolean(ledger)) {
        throw new Error('scratch source changed');
      }
      const data = [{ range:"'TV Intake'!D" + rowNumber + ':G' + rowNumber, values:[receipt] }];
      if (ledger) {
        const prior = readLedger();
        if (prior.length >= MAX_ROWS || prior.some(row => row.requestId === ledger.requestId ||
          (ledger.businessEventKey && ledger.businessEventKey === row.businessEventKey))
          || ledger.revision !== expectedRevision + 1 || snapshot.revision !== ledger.revision
          || receipt[0] !== 'v2-applied' || receipt[2] !== ledger.requestId) throw new Error('scratch ledger write refused');
        data.push({ range:"'TV Scratch'!A2:BO2", values:[snapshotCells(snapshot, sha256)] });
        const row = prior.length + 2;
        data.push({ range:"'TV Ledger'!A"+row+':E'+row,
          values:[[ledger.requestId, ledger.commandHash, ledger.businessEventKey, ledger.businessHash, ledger.revision]] });
      } else if (receipt[0] === 'v2-applied') {
        throw new Error('scratch receipt lacks ledger');
      }
      values.batchUpdate({ valueInputOption:'RAW', data }, spreadsheetId);
    }
  };
}
