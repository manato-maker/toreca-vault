import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { processQueuedCommand } from './command-worker.js';
import {
  createScopedGoogleSheetsIntakeProcessor, fingerprintNewIntakeRow, parseGoogleSheetsIntakeRow
} from './google-sheets-intake.js';
import { createGoogleSheetsIntakeStatusProcessor, hashIntakeRequestId } from './google-sheets-intake-status.js';
import { applyChatCommand } from './v2-command.js';

const DAY = 86_400_000;
const PROJECT = 'project-8ff0bbc4-675d-4596-a8a';
const SERVICE = 'toreca-vault-staging';
const CANONICAL = 'torecaVaultStaging/canonical';
const SHEET_HASH = 'a191bc306fcfb2898af83fd66f72808f9f1a4b553805319cbf62e80fb29565ad';
const hash = value => createHash('sha256').update(value).digest('hex');
const assert = (value, message) => { if (!value) throw new Error(message); };

export function validateStagingIntakeCanaryConfig(env, now = Date.now()) {
  if (env.TV2_STAGING_CANARY !== 'true') return null;
  const rowNumber = Number(env.TV2_STAGING_CANARY_ROW);
  const sourceFingerprint = env.TV2_STAGING_CANARY_FINGERPRINT;
  const expiresAt = Number(env.TV2_STAGING_CANARY_EXPIRES_MS);
  assert(env.K_SERVICE === SERVICE && env.GOOGLE_CLOUD_PROJECT === PROJECT
    && env.TV2_FIRESTORE_DOCUMENT === CANONICAL
    && hash(env.TV2_NEW_APP_INTAKE_SPREADSHEET_ID || '') === SHEET_HASH,
  'intake canary requires isolated staging bindings');
  assert(Number.isSafeInteger(rowNumber) && rowNumber >= 2 && rowNumber <= 100_001
    && /^[a-f0-9]{64}$/.test(sourceFingerprint ?? '') && Number.isSafeInteger(expiresAt)
    && expiresAt > now && expiresAt - now <= DAY,
  'intake canary requires a valid single-row approval');
  return { rowNumber, sourceFingerprint, expiresAt };
}

function matchesPurchase(a, b) {
  const norm = value => String(value ?? '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
  return a.type === 'purchase' && ['product', 'condition', 'category', 'date', 'store', 'set'].every(
    key => norm(a[key]) === norm(b[key])) && Number(a.quantity) === b.quantity
    && Number(a.price) === b.price;
}

/** Approved existing single purchase only; no cursor, batch, or arbitrary input. */
export function createStagingIntakeCanary({ provider, queue, store, spreadsheetId, rowNumber,
  sourceFingerprint, expiresAt, clock = Date.now
}) {
  const spreadsheetIdHash = hash(spreadsheetId);
  const intake = createScopedGoogleSheetsIntakeProcessor({
    provider, queue, spreadsheetId, rowNumber, sourceFingerprint, now: clock
  });
  let active = false;
  const ensureActive = () => assert(clock() < expiresAt, 'intake canary approval expired');

  return async () => {
    ensureActive();
    assert(!active, 'intake canary is already running');
    active = true;
    try {
      const read = async () => {
        const rows = await provider.readRows({ startRow: rowNumber, limit: 1 });
        const row = rows?.[0];
        const status = row?.values?.[3];
        assert(rows?.length === 1 && row?.rowNumber === rowNumber
          && ['new', 'queued', 'v2-applied'].includes(status)
          && fingerprintNewIntakeRow({ ...row, values: [...row.values.slice(0, 3), 'new'] }) === sourceFingerprint,
        'intake canary source no longer matches approval');
        return { ...parseGoogleSheetsIntakeRow(row), status };
      };
      const source = await read();
      const { command, requestId } = source;
      assert(requestId.startsWith('normalchat:') && command.type === 'purchase'
        && command.category === 'BOX' && !command.openingBoxProduct,
      'intake canary requires a normal chat BOX purchase');
      const requestIdHash = hashIntakeRequestId(requestId);
      const inspect = async () => {
        const record = await queue.inspectByRequestIdHash(requestIdHash);
        if (record) assert(record.requestId === requestId && isDeepStrictEqual(record.command, command)
          && record.intakeReceipt?.rowNumber === rowNumber
          && record.intakeReceipt?.spreadsheetIdHash === spreadsheetIdHash,
        'intake queue correlation did not match');
        return record;
      };
      let record = await inspect();
      assert(record || source.status === 'new', 'intake queue correlation did not match');
      if (record) assert(['pending', 'done'].includes(record.status), 'intake canary queue needs review');

      const current = await store.read();
      assert(current?.payload, 'intake canary canonical not initialized');
      const plan = applyChatCommand(current.payload, command, { now: clock() });
      const tx = plan.state.transactions.filter(item => item.requestId === requestId && item.type === 'purchase');
      const lots = plan.state.inventoryLots.filter(item => item.requestId === requestId);
      assert(tx.length === 1 && lots.length === 1, 'intake canary purchase plan is not one-to-one');
      const verifyNoOtherPurchase = snapshot => {
        assert(snapshot?.payload && !snapshot.payload.transactions.some(
          item => item.requestId !== requestId && matchesPurchase(item, tx[0])),
        'intake canary found an ambiguous purchase; review before writing');
        return snapshot;
      };
      verifyNoOtherPurchase(current);
      assert(!plan.duplicate || record, 'intake canary purchase already exists without the approved queue');
      assert(record?.status !== 'done' || (plan.duplicate && record.resultCode === 'v2-applied'),
        'intake canary queue result did not match canonical state');

      if (source.status === 'new') {
        ensureActive();
        const result = await intake();
        assert(result.seen === 1 && result.review === 0 && result.enqueued + result.duplicate === 1
          && (await read()).status === 'queued', 'intake canary was not accepted');
        record = await inspect();
        assert(record, 'intake queue correlation did not match');
      }
      if (record.status === 'pending') {
        ensureActive();
        const result = await processQueuedCommand({
          queue, requestId, clock,
          store: {
            read: async () => verifyNoOtherPurchase(await store.read()),
            save: input => store.save(input)
          }
        });
        // A non-success must not be presented as live canary proof.
        assert(result.status === 'done' && result.resultCode === 'v2-applied',
          'intake canary worker did not verify a new apply');
      }

      record = await inspect();
      const persisted = await store.read();
      const txFound = persisted?.payload?.transactions?.filter(item => item.requestId === requestId);
      const lotsFound = persisted?.payload?.inventoryLots?.filter(item => item.requestId === requestId);
      assert(record?.status === 'done' && record.resultCode === 'v2-applied'
        && txFound?.length === 1 && lotsFound?.length === 1
        && isDeepStrictEqual(txFound[0], tx[0]) && isDeepStrictEqual(lotsFound[0], lots[0]),
      'intake canary canonical readback did not match');

      ensureActive();
      const reconcile = createGoogleSheetsIntakeStatusProcessor({
        provider, spreadsheetId, maxRowsPerRun: 1, now: clock,
        queue: {
          async listIntakeReceipts() { return [{ requestId, requestIdHash, rowNumber, spreadsheetIdHash }]; },
          inspectByRequestIdHash: async key => key === requestIdHash ? inspect() : null,
          setIntakeReceiptStatus: async (id, options) =>
            id === requestId ? queue.setIntakeReceiptStatus(id, options) : { updated: false }
        }
      });
      assert((await reconcile()).finalized === 1 && (await read()).status === 'v2-applied',
        'intake canary receipt could not be verified');
      return { seen: 1, enqueued: source.status === 'new' ? 1 : 0, statusReconciliation: { checked: 1, finalized: 1, pending: 0 } };
    } finally {
      active = false;
    }
  };
}
