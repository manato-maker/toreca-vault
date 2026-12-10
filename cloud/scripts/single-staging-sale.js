import { createHash } from 'node:crypto';
import { parseGoogleSheetsIntakeRow } from '../src/google-sheets-intake.js';
import { processQueuedCommand } from '../src/command-worker.js';
import { createGoogleSheetsIntakeStatusProcessor } from '../src/google-sheets-intake-status.js';
import { applyChatCommand } from '../src/v2-command.js';
import { saleKeys, summarizeSale } from './read-staging-sale.js';

const hash = value => createHash('sha256').update(value).digest('hex');
const isHash = value => /^[a-f0-9]{64}$/.test(value);
const assert = (ok, message) => { if (!ok) throw new Error(message); };

export async function runSingleStagingSale({
  provider, queue, store, spreadsheetId, sheetHash, rowNumber, requestHash, commandHash,
  apply = false, now = Date.now
}) {
  assert(isHash(requestHash) && isHash(commandHash) && isHash(sheetHash)
    && hash(spreadsheetId) === sheetHash, 'approved staging fingerprints required');
  assert(Number.isSafeInteger(rowNumber) && rowNumber >= 2 && rowNumber <= 100001, 'one source row required');

  function validateSource(row) {
    assert(row?.rowNumber === rowNumber && Array.isArray(row.values), 'source row not available');
    assert(hash(String(row.values[0]).trim()) === requestHash
      && hash(String(row.values[1])) === commandHash && !String(row.values[2] ?? '').trim(),
    'source changed');
    const parsed = parseGoogleSheetsIntakeRow(row);
    assert(parsed.command.type === 'sale-aggregate', 'only the approved aggregate sale is allowed');
    assert(saleKeys(parsed.command).length === 2, 'itemized sale required');
    return parsed;
  }

  async function readSource() {
    const rows = await provider.readRows({ startRow: rowNumber, limit: 1 });
    assert(rows.length === 1, 'source row not available');
    return rows[0];
  }

  const source = await readSource();
  const { requestId, command } = validateSource(source);
  const sourceStatus = String(source.values[3] ?? '').trim();
  assert(['new', 'queued', 'v2-applied', 'duplicate'].includes(sourceStatus), 'source status does not allow single-sale processing');
  const [base, exact] = saleKeys(command);
  const checkState = (state, ownAllowed) => {
    assert(state?.payload, 'staging snapshot not available');
    const found = summarizeSale(state.payload, [requestHash], base, exact);
    if (ownAllowed && found.byId === 1 && found.full === 1 && found.possible === 0) return 'already-applied';
    assert(found.byId === 0 && found.byAudit === 0 && found.full === 0 && found.possible === 0,
      'a matching or possibly matching sale already exists');
    return 'not-applied';
  };
  const before = await store.read();
  const current = await queue.inspect(requestId);
  if (current) {
    assert(current.requestId === requestId
      && current.intakeReceipt?.spreadsheetIdHash === sheetHash
      && current.intakeReceipt?.rowNumber === rowNumber
      && JSON.stringify(current.command) !== undefined, 'different queue entry already exists');
    // Durable queue enqueue checks the full body; for existing records in
    // preview mode use a stable sort to compare just the stored command.
    const stable = value => Array.isArray(value) ? value.map(stable)
      : value && typeof value === 'object'
        ? Object.fromEntries(Object.keys(value).sort().map(k => [k, stable(value[k])])) : value;
    assert(JSON.stringify(stable(current.command)) === JSON.stringify(stable(command)), 'queue body changed');
  } else {
    assert(sourceStatus === 'new', 'receipt exists without matching queue entry');
  }
  if (current) assert(['pending', 'done'].includes(current.status), 'queue is busy or requires review');
  const state = checkState(before, Boolean(current));
  if (current?.status === 'done' || ['v2-applied', 'duplicate'].includes(sourceStatus)) {
    assert(current?.status === 'done' && state === 'already-applied'
      && ['v2-applied', 'duplicate-already-applied'].includes(current.resultCode), 'final receipt and canonical data disagree');
  }
  if (state === 'not-applied') {
    const simulated = applyChatCommand(before.payload, command, { now: now() });
    assert(!simulated.duplicate && simulated.state.revision === before.revision + 1, 'single sale simulation failed');
  }
  if (!apply) return { status: 'readiness-pass', existing: state === 'already-applied' };

  // Bound both receipt writes and all queue access to the original request.
  const receiptProvider = {
    async writeReceipt(n, fields, id = fields.acceptedRequestId) {
      assert(n === rowNumber && id === requestId, 'receipt scope mismatch');
      validateSource(await readSource());
      return provider.writeReceipt(n, fields, id);
    }
  };
  if (current?.intakeReceipt?.state === 'final') {
    assert(['v2-applied', 'duplicate'].includes(sourceStatus) && state === 'already-applied',
      'final queue receipt does not match the source');
    return { status: 'already-verified' };
  }

  if (!current) {
    validateSource(await readSource());
    const accepted = await queue.enqueue({ requestId, command,
      intakeReceipt: { spreadsheetIdHash: sheetHash, rowNumber }, now: now() });
    assert(accepted?.accepted && !accepted.businessDuplicate, 'queue did not accept the same request');
  }
  if (sourceStatus === 'new') {
    await receiptProvider.writeReceipt(rowNumber, { status: 'queued', resultCode: 'accepted',
      acceptedRequestId: requestId, processedAtMs: now() });
  }
  if (current?.status !== 'done') {
    const scopedStore = {
      async read() {
        const state = await store.read();
        checkState(state, true);
        return state;
      },
      save: mutation => store.save(mutation)
    };
    const wrote = await processQueuedCommand({ queue, store: scopedStore, requestId, clock: now });
    assert(wrote.status === 'done' && ['v2-applied', 'duplicate-already-applied'].includes(wrote.resultCode),
      'single command not complete; no automatic retry');
  }
  assert(checkState(await store.read(), true) === 'already-applied', 'canonical readback did not verify the sale');
  const receiptQueue = {
    listIntakeReceipts: async () => [{ requestId, requestIdHash: requestHash, spreadsheetIdHash: sheetHash, rowNumber }],
    inspectByRequestIdHash: async h => {
      assert(h === requestHash, 'queue read outside scope');
      return queue.inspect(requestId);
    },
    setIntakeReceiptStatus: async (id, status) => {
      assert(id === requestId, 'queue write outside scope');
      return queue.setIntakeReceiptStatus(id, status);
    }
  };
  const finalize = createGoogleSheetsIntakeStatusProcessor({ provider: receiptProvider,
    queue: receiptQueue, spreadsheetId, maxRowsPerRun: 1, now });
  const finished = await finalize();
  assert(finished.finalized === 1, 'source receipt was not verified');
  return { status: 'verified-once' };
}
