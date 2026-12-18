// Isolated prototype. This module has no cloud clients, credentials, or trigger.
import { applyChatCommand } from './v2-command.js';
import { validateState } from '../../v2/core.js';
import { packOpeningSourceIds } from './pack-opening-sources.js';

const REQUEST_ID = /^[A-Za-z0-9._:-]{1,120}$/;
const HASH = /^[a-f0-9]{64}$/;
const SUPPORTED = new Set(['purchase', 'sale', 'lottery', 'lottery-result-exact', 'lottery-receipt', 'open-packs', 'open-box', 'sale-aggregate']);

// Parsed intake comes from the existing parser. Canonical serialization avoids
// treating a reordered JSON object as a different report.
function stable(value) {
  if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + stable(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}

export function createPrivateSheetsReportProcessor({ parseRow, sha256, workbook, lock, allowRow = () => true, now = Date.now }) {
  // Any future host must bind these to a dedicated workbook with a single
  // script writer. A script lock cannot protect against a separate writer.
  if (workbook?.purpose !== 'synthetic-private-prototype') throw new Error('isolated synthetic workbook required');
  return function process(rowNumber) {
    if (!Number.isSafeInteger(rowNumber) || rowNumber < 2 || rowNumber > 100001) throw new RangeError('invalid intake row');
    if (!lock.tryLock(500)) return 'busy';
    try {
      const row = workbook.readIntake(rowNumber);
      if (row?.rowNumber !== rowNumber || row.values?.[3] !== 'new' || !allowRow(row)) return 'skipped';
      const clock = now();
      if (!Number.isSafeInteger(clock) || clock < 0) throw new Error('invalid clock');
      const base = workbook.readSnapshot();
      validateState(JSON.parse(JSON.stringify(base)));
      if (!Number.isSafeInteger(base.revision) || base.revision < 0 || base.revision >= Number.MAX_SAFE_INTEGER) {
        throw new Error('invalid snapshot revision');
      }
      const receipt = (status, code, id = '') => [status, code, id, clock];
      let next = base, ledger = null, result;
      let parsed;
      try { parsed = parseRow(row); } catch {
        result = receipt('review', 'invalid-intake');
      }
      if (parsed) {
        const { requestId, command, businessEventKey = '' } = parsed;
        if (!REQUEST_ID.test(requestId) || !SUPPORTED.has(command.type)) {
          result = receipt('review', 'unsupported-report');
        } else {
          const commandHash = sha256(stable(command));
          const {requestId: ignored, ...businessFields} = command;
          const businessHash = sha256(stable(businessFields));
          if (!HASH.test(commandHash) || !HASH.test(businessHash)) throw new Error('invalid digest');
          let sources;
          try { sources = command.type === 'open-packs' ? packOpeningSourceIds(command) : []; } catch {
            result = receipt('review', 'invalid-purchase-source');
          }
          const existing = workbook.readRequest(requestId);
          const business = businessEventKey ? workbook.readBusinessEvent(businessEventKey) : null;
          if (result) {
            // Invalid source selectors are not retryable.
          } else if (existing) {
            result = existing.commandHash === commandHash && existing.businessEventKey === businessEventKey
              ? receipt('duplicate', 'request-duplicate', requestId)
              : receipt('review', 'request-collision');
          } else if (business) {
            result = business.businessHash === businessHash
              ? receipt('duplicate', 'business-duplicate', business.requestId)
              : receipt('review', 'business-collision');
          } else if (sources.length && workbook.hasPendingPurchases(sources)) {
            return 'waiting-for-purchase';
          } else {
            let applied;
            try { applied = applyChatCommand(base, command, { now: clock, allowStockReceipt: true }); } catch {
              result = receipt('review', 'command-needs-review');
            }
            if (applied?.duplicate) {
              // A snapshot audit entry alone cannot prove an identical request
              // payload, including a corrected price under the same ID.
              result = receipt('review', 'request-ledger-missing');
            } else if (applied) {
              next = applied.state;
              ledger = { requestId, commandHash, businessEventKey, businessHash, revision: next.revision };
              result = receipt('v2-applied', 'private-sheets-applied', requestId);
            }
          }
        }
      }
      if (!result) throw new Error('no safe report result');
      // No individual write or append. The host commits snapshot, optional
      // ledger entry and D:G together, using RAW strings/numbers.
      // If the response is lost, a later run reads the settled Intake row.
      workbook.commitReport({
        rowNumber, expectedSource: [...row.values], expectedRevision: base.revision,
        snapshot: next === base ? null : next, ledger, receipt: result
      });
      const observed = workbook.readIntake(rowNumber);
      if (!observed || stable(observed.values.slice(0, 7)) !== stable([...row.values.slice(0, 3), ...result])) {
        throw new Error('receipt readback unverified');
      }
      if (ledger && (stable(workbook.readRequest(ledger.requestId)) !== stable(ledger)
        || stable(workbook.readSnapshot()) !== stable(next))) {
        throw new Error('canonical readback unverified');
      }
      return result[0];
    } finally {
      lock.releaseLock();
    }
  };
}
