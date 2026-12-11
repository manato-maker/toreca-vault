import { createHash } from 'node:crypto';
import { parseGoogleSheetsIntakeRow } from '../src/google-sheets-intake.js';
import { processQueuedCommand } from '../src/command-worker.js';
import { applyChatCommand } from '../src/v2-command.js';
import { saleKeys, summarizeSale } from './read-staging-sale.js';

const digest = value => createHash('sha256').update(value).digest('hex');
const fingerprint = /^[a-f0-9]{64}$/;
const assert = (test, message) => { if (!test) throw new Error(message); };
const stable = value => Array.isArray(value) ? value.map(stable)
  : value && typeof value === 'object'
    ? Object.fromEntries(Object.keys(value).sort().map(k => [k, stable(value[k])])) : value;
const same = (a, b) => JSON.stringify(stable(a)) === JSON.stringify(stable(b));

/**
 * Firestore half of a private split handoff. The other operator reads the
 * authenticated intake sheet and provides one exact fresh source snapshot.
 * This function never grants access, reads Sheets, or reports a Sheet receipt.
 * Production callers must additionally pin their actual Firestore credentials,
 * project and document paths before instantiating queue/store.
 */
export async function reconcileStagingSale({
  snapshot, sourceHash, requestHash, sheetHash, store, queue, now = Date.now, apply = false
}) {
  assert([sourceHash, requestHash, sheetHash].every(x => fingerprint.test(x)), 'exact source fingerprints required');
  const start = now();
  assert(snapshot && Number.isSafeInteger(snapshot.readAtMs)
    && start >= snapshot.readAtMs && start - snapshot.readAtMs <= 600_000,
  'private source snapshot expired');
  const { rowNumber, values } = snapshot;
  assert(Number.isSafeInteger(rowNumber) && rowNumber >= 2 && rowNumber <= 100001
    && Array.isArray(values) && values.length === 4
    && values[2] === '' && ['new', 'queued'].includes(values[3]), 'invalid approved source row');
  assert(digest(JSON.stringify([rowNumber, ...values])) === sourceHash
    && digest(String(values[0]).trim()) === requestHash, 'private source did not match');
  const { requestId, command } = parseGoogleSheetsIntakeRow({ rowNumber, values });
  const [base, exact] = saleKeys(command);
  assert(command.type === 'sale-aggregate' && base && exact, 'itemized aggregate sale required');

  function verifyQueue(record) {
    assert(record?.requestId === requestId && same(record.command, command)
      && record.intakeReceipt?.spreadsheetIdHash === sheetHash
      && record.intakeReceipt?.rowNumber === rowNumber, 'queue does not belong to the approved source');
    return record;
  }
  function canonicalState(state, allowExisting) {
    assert(state?.payload, 'staging canonical state missing');
    const matches = summarizeSale(state.payload, [requestHash], base, exact);
    if (allowExisting && matches.byId === 1 && matches.byAudit === 1
      && matches.full === 1 && matches.possible === 0) {
      return 'already-applied';
    }
    assert(Object.values(matches).every(x => x === 0), 'a matching or possibly matching sale already exists');
    return 'not-applied';
  }

  const record = await queue.inspect(requestId);
  if (record) {
    verifyQueue(record);
    assert(['pending', 'done'].includes(record.status), 'existing queue needs review or is busy');
  } else {
    assert(values[3] === 'new', 'queued receipt cannot be recovered without its queue entry');
  }
  const current = await store.read();
  const state = canonicalState(current, Boolean(record));
  const verifiedResult = value => ['v2-applied', 'duplicate-already-applied'].includes(value);
  const resultFor = verified => {
    assert(Number.isSafeInteger(verified.updatedAtMs) && verified.updatedAtMs >= 0, 'queue receipt timestamp missing');
    return { status: 'canonical-verified-sheet-not-checked',
      code: verified.resultCode, processedAtMs: verified.updatedAtMs };
  };
  if (record?.status === 'done') {
    assert(verifiedResult(record.resultCode) && state === 'already-applied', 'queue and canonical readback disagree');
    return resultFor(record);
  }
  if (state === 'not-applied') {
    const simulation = applyChatCommand(current.payload, command, { now: start });
    assert(!simulation.duplicate && simulation.state.revision === current.revision + 1, 'sale simulation blocked');
  }
  if (!apply) return { status: 'ready-no-writes' };
  assert(now() - snapshot.readAtMs <= 600_000, 'private source snapshot expired');
  if (!record) {
    const accepted = await queue.enqueue({ requestId, command, now: start,
      intakeReceipt: { rowNumber, spreadsheetIdHash: sheetHash } });
    assert(accepted?.accepted && !accepted.businessDuplicate, 'single queue write blocked');
    verifyQueue(await queue.inspect(requestId));
  }
  const guardedStore = {
    async read() {
      const latest = await store.read();
      canonicalState(latest, true);
      return latest;
    },
    save: data => store.save(data)
  };
  const result = await processQueuedCommand({ queue, store: guardedStore, requestId, clock: now });
  assert(result.status === 'done' && verifiedResult(result.resultCode), 'single sale was not verified; no automatic retry');
  const after = verifyQueue(await queue.inspect(requestId));
  assert(after.status === 'done' && verifiedResult(after.resultCode)
    && canonicalState(await store.read(), true) === 'already-applied', 'single sale readback mismatch');
  // The normal processor must still see the original sheet row and update its
  // receipt; neither the source row nor its cursor was edited here.
  return resultFor(after);
}
