import { createHash } from 'node:crypto';
import { parseIntakeRow } from './google-sheets-row-parser.js';

export function parseGoogleSheetsIntakeRow(row) {
  return parseIntakeRow(row, value => createHash('sha256').update(value).digest('hex'));
}

function safeCount(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

/**
 * Reads only rows explicitly marked `new`, then uses the durable queue's
 * create-once request/business keys. It never edits source cells A:C.
 */
export function createGoogleSheetsIntakeProcessor({ provider, queue, cursorStore, spreadsheetId, maxRowsPerRun = 20, now = Date.now } = {}) {
  if (!provider || typeof provider.readRows !== 'function' || typeof provider.writeReceipt !== 'function') {
    throw new TypeError('a Google Sheets intake provider is required');
  }
  if (!queue || typeof queue.enqueue !== 'function') throw new TypeError('a durable command queue is required');
  if (!cursorStore || typeof cursorStore.read !== 'function' || typeof cursorStore.advance !== 'function') {
    throw new TypeError('a durable intake cursor store is required');
  }
  if (typeof spreadsheetId !== 'string' || !/^[A-Za-z0-9_-]{20,200}$/.test(spreadsheetId)) {
    throw new TypeError('a dedicated intake spreadsheet ID is required');
  }
  const spreadsheetIdHash = createHash('sha256').update(spreadsheetId).digest('hex');
  if (!Number.isSafeInteger(maxRowsPerRun) || maxRowsPerRun < 1 || maxRowsPerRun > 50) {
    throw new RangeError('maxRowsPerRun must be from 1 to 50');
  }
  if (typeof now !== 'function') throw new TypeError('now must be a function');

  return async function processIntake() {
    const cursor = await cursorStore.read();
    const startRow = cursor?.nextRow;
    if (!Number.isSafeInteger(startRow) || startRow < 2 || startRow > 100_002) {
      throw new Error('Google Sheets intake cursor is invalid');
    }
    const result = { seen: 0, enqueued: 0, duplicate: 0, review: 0, skipped: 0 };
    if (startRow === 100_002) return result;
    const limit = Math.min(maxRowsPerRun, 100_002 - startRow);
    const rows = await provider.readRows({ startRow, limit });
    if (!Array.isArray(rows) || rows.length > limit) throw new Error('Google Sheets returned an invalid row page');

    for (const row of rows) {
      if (!Number.isSafeInteger(row?.rowNumber) || row.rowNumber !== startRow + result.skipped + result.seen) {
        throw new Error('Google Sheets returned an invalid row sequence');
      }
      const status = String(row.values?.[3] ?? '').trim();
      if (status !== 'new') {
        result.skipped++;
        continue;
      }
      result.seen++;
      let parsed;
      try {
        parsed = parseGoogleSheetsIntakeRow(row);
      } catch (error) {
        await provider.writeReceipt(row.rowNumber, {
          status: 'review',
          resultCode: /^[a-z0-9-]{1,48}$/.test(String(error?.reasonCode || '')) ? error.reasonCode : 'invalid-input',
          acceptedRequestId: '',
          processedAtMs: now()
        }, String(row.values?.[0] ?? ''));
        result.review++;
        continue;
      }

      let queued;
      try {
        queued = await queue.enqueue({
          requestId: parsed.requestId,
          command: parsed.command,
          businessEventKey: parsed.businessEventKey,
          intakeReceipt: { spreadsheetIdHash, rowNumber: row.rowNumber }
        });
      } catch (error) {
        // Preserve the nested cause for fixed-category diagnostics only. The raw
        // exception is never logged or returned to the caller.
        throw Object.assign(new Error('Google Sheets command enqueue failed', { cause: error }), {
          intakeStage: 'intake'
        });
      }

      if (queued?.businessDuplicate) {
        await provider.writeReceipt(row.rowNumber, {
          status: 'duplicate', resultCode: 'business-duplicate',
          acceptedRequestId: String(queued.existingRequestId || ''), processedAtMs: now()
        }, parsed.requestId);
        result.duplicate++;
      } else if (queued?.accepted) {
        // A request-ID retry is the SAME accepted report, not an independent
        // business duplicate. A crash after enqueue but before receipt writes
        // must leave the row queued so reconciliation can later mark it
        // v2-applied. Only an independently identified business duplicate is
        // terminally classified as duplicate.
        await provider.writeReceipt(row.rowNumber, {
          status: 'queued', resultCode: 'accepted',
          acceptedRequestId: parsed.requestId,
          processedAtMs: now()
        }, parsed.requestId);
        if (queued.duplicate) result.duplicate++;
        else result.enqueued++;
      } else {
        const collision = queued?.status === 'business-event-collision' ? 'business-collision'
          : queued?.status === 'collision' ? 'request-collision' : 'queue-rejected';
        await provider.writeReceipt(row.rowNumber, {
          status: 'review', resultCode: collision,
          acceptedRequestId: '', processedAtMs: now()
        }, parsed.requestId);
        result.review++;
      }
    }

    if (rows.length > 0) {
      const advanced = await cursorStore.advance({ expectedNextRow: startRow, nextRow: startRow + rows.length });
      if (!advanced) throw new Error('Google Sheets intake cursor changed during processing');
    }

    return Object.fromEntries(Object.entries(result).map(([key, value]) => [key, safeCount(value)]));
  };
}


/** A commit to the exact approved existing row and all four source values. */
export function fingerprintNewIntakeRow(row) {
  if (!Number.isSafeInteger(row?.rowNumber) || row.rowNumber < 2 || row.rowNumber > 100_001
    || !Array.isArray(row.values) || row.values.length !== 4
    || row.values.some(value => typeof value !== 'string') || row.values[3] !== 'new') {
    throw new Error('scoped intake requires one exact new source row');
  }
  return createHash('sha256').update(JSON.stringify([row.rowNumber, ...row.values])).digest('hex');
}

/**
 * Single-row canary primitive, not an HTTP endpoint or scheduled job. Reuses
 * normal intake parsing, request ID, business-event deduplication and receipt
 * handling without accepting a live cursor or reading any unrelated rows.
 * Callers must verify staging permissions, record approval and canonical safety
 * before invocation. It enqueues; it does not run the command or prove UI state.
 */
export function createScopedGoogleSheetsIntakeProcessor({
  provider, queue, spreadsheetId, rowNumber, sourceFingerprint, now = Date.now
} = {}) {
  if (!provider || typeof provider.readRows !== 'function' || typeof provider.writeReceipt !== 'function'
    || !queue || typeof queue.enqueue !== 'function') {
    throw new TypeError('scoped intake requires the normal provider and durable queue');
  }
  if (!Number.isSafeInteger(rowNumber) || rowNumber < 2 || rowNumber > 100_001
    || typeof sourceFingerprint !== 'string' || !/^[a-f0-9]{64}$/.test(sourceFingerprint)) {
    throw new TypeError('scoped intake requires an exact approved source fingerprint');
  }
  async function readExactRow() {
    const rows = await provider.readRows({ startRow: rowNumber, limit: 1 });
    if (!Array.isArray(rows) || rows.length !== 1 || rows[0]?.rowNumber !== rowNumber
      || fingerprintNewIntakeRow(rows[0]) !== sourceFingerprint) {
      throw new Error('scoped intake source no longer matches approval');
    }
    // Stop invalid reports before writing even a review receipt.
    return { row: rows[0], parsed: parseGoogleSheetsIntakeRow(rows[0]) };
  }
  return createGoogleSheetsIntakeProcessor({
    spreadsheetId, maxRowsPerRun: 1, now,
    cursorStore: {
      async read() { return { nextRow: rowNumber }; },
      async advance({ expectedNextRow, nextRow }) {
        return expectedNextRow === rowNumber && nextRow === rowNumber + 1;
      }
    },
    provider: {
      async readRows({ startRow, limit }) {
        if (startRow !== rowNumber || limit !== 1) throw new Error('scoped intake read outside approval');
        return [(await readExactRow()).row];
      },
      async writeReceipt(targetRow, receipt, sourceRequestId) {
        if (targetRow !== rowNumber || (await readExactRow()).parsed.requestId !== sourceRequestId) {
          throw new Error('scoped intake receipt outside approval');
        }
        return provider.writeReceipt(targetRow, receipt, sourceRequestId);
      }
    },
    queue: {
      async enqueue(input) {
        const { parsed } = await readExactRow();
        if (input.requestId !== parsed.requestId || input.intakeReceipt?.rowNumber !== rowNumber) {
          throw new Error('scoped intake queue outside approval');
        }
        return queue.enqueue(input);
      }
    }
  });
}
