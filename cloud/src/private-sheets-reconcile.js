import { createHash } from 'node:crypto';
import { parsePrivateSheetsBackup } from './backup-artifact.js';
import { parseIntakeRow } from './google-sheets-row-parser.js';
import { inspectPrivateSheetsSnapshot } from './private-sheets-preflight.js';

const MAX_ROWS = 1000;
const HASH = /^[a-f0-9]{64}$/;
const REQUEST = /^[A-Za-z0-9._:-]{1,120}$/;
const sha256 = input => createHash('sha256').update(input).digest('hex');
const KINDS = new Set(['purchase', 'sale', 'lottery', 'lottery-result-exact', 'lottery-receipt', 'open-packs', 'open-box', 'sale-aggregate']);
const settled = new Map([
  ['v2-applied', ['v2-applied', 'canonical-readback-verified']],
  ['duplicate-already-applied', ['duplicate', 'already-applied-verified']]
]);
const blank = x => x === '' || x == null;

function canonicalJson(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + canonicalJson(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}

function group(rows, key) {
  const result = new Map();
  for (const row of rows) {
    const id = key(row);
    if (id === undefined) continue;
    const bucket = result.get(id);
    if (bucket) bucket.push(row);
    else result.set(id, [row]);
  }
  return result;
}

function auditKey(mutationId) {
  return typeof mutationId === 'string' ? /^chat:[^:]+:([A-Za-z0-9._:-]{1,120})$/.exec(mutationId)?.[1] : undefined;
}

function positiveReceiptMatches(values, requestId, queue) {
  const [status, resultCode, acceptedRequestId, timestamp] = values.slice(3, 7);
  // These statuses can precede a lost receipt response, after canonical commit.
  if (status === 'new') return [resultCode, acceptedRequestId, timestamp].every(blank);
  if (status === 'queued' || status === 'processing') {
    const prefix = status === 'queued' ? ['accepted'] : ['processing'];
    return acceptedRequestId === requestId && prefix.includes(resultCode) &&
      Number.isSafeInteger(timestamp) && timestamp >= 0;
  }
  const expected = settled.get(queue.resultCode);
  return status === expected[0] && resultCode === expected[1] && acceptedRequestId === requestId &&
    Number.isSafeInteger(queue.updatedAtMs) && queue.updatedAtMs >= 0 && timestamp === queue.updatedAtMs;
}

// Offline only. Reference and affirmative absence lookups must be captured
// independently for the same consistent cut of intake, queue and canonical
// data. A missing evidence record is not an affirmative lookup.
export function inspectPrivateSheetsReceipts(backup, reference, evidence) {
  const snapshot = inspectPrivateSheetsSnapshot(backup, reference);
  if (snapshot.status !== 'snapshot-matched') return { status:snapshot.status, liveWrite:false };
  if (!evidence || typeof evidence.spreadsheetIdHash !== 'string' || !HASH.test(evidence.spreadsheetIdHash)
      || evidence.revision !== reference.revision || evidence.payloadHash !== reference.payloadHash
      || !['intake', 'requests', 'events'].every(key => Array.isArray(evidence[key]) && evidence[key].length <= MAX_ROWS)) {
    return { status:'receipt-evidence-unverified', liveWrite:false };
  }

  const { artifact:{payload} } = parsePrivateSheetsBackup(backup);
  const audited = group(payload.auditLog, row => auditKey(row?.mutationId));
  const rowNumbers = group(evidence.intake, row => row?.rowNumber);
  const rawIds = group(evidence.intake, row => typeof row?.values?.[0] === 'string' ? row.values[0].trim() : undefined);
  const requests = group(evidence.requests, row => row?.requestId);
  const events = group(evidence.events, row => row?.eventKeyHash);
  const parsedRows = evidence.intake.map(row => {
    if (!Number.isSafeInteger(row?.rowNumber) || row.rowNumber < 2 || row.rowNumber > 100001 ||
        !Array.isArray(row.values) || row.values.length > 7) return null;
    try { return parseIntakeRow(row, sha256); } catch { return null; }
  });
  const intakeEvents = group(parsedRows, row => row?.businessEventKey ? sha256(row.businessEventKey) : undefined);
  const factsKey = parsed => {
    if (!parsed || parsed.businessEventKey) return undefined;
    const { requestId, ...fields } = parsed.command;
    return sha256(canonicalJson(fields));
  };
  const repeatedFacts = group(parsedRows, factsKey);
  const counts = { knownApplied:0, unappliedAtSnapshot:0, unknown:0, conflict:0 };

  function classify(row, parsed) {
    if (!parsed || !REQUEST.test(parsed.requestId) || !KINDS.has(parsed.command.type)) return 'unknown';
    const { requestId, command } = parsed;
    const eventHash = parsed.businessEventKey ? sha256(parsed.businessEventKey) : '';
    if (rowNumbers.get(row.rowNumber).length > 1 || rawIds.get(requestId)?.length > 1
      || (eventHash && intakeEvents.get(eventHash).length > 1)) return 'conflict';

    const requestMatches = requests.get(requestId) || [];
    const eventMatches = eventHash ? events.get(eventHash) || [] : [];
    const mutations = audited.get(requestId) || [];
    const expectedMutation = 'chat:' + command.type + ':' + requestId;
    if (requestMatches.length > 1 || eventMatches.length > 1 || mutations.length > 1 ||
        (mutations.length === 1 && mutations[0].mutationId !== expectedMutation) ||
        (auditKey(payload.lastMutationId) === requestId && payload.lastMutationId !== expectedMutation)) return 'conflict';
    const [request] = requestMatches;
    const [event] = eventMatches;
    const seenMutation = mutations.length > 0 || auditKey(payload.lastMutationId) === requestId;
    if (!request) return 'unknown';
    if (request.status === 'missing') {
      if (seenMutation || ['v2-applied','duplicate'].includes(row.values[3])) return 'conflict';
      if (event?.status === 'present' || (factsKey(parsed) && repeatedFacts.get(factsKey(parsed)).length > 1)) return 'conflict';
      if ((eventHash && event?.status !== 'missing') || row.values[3] !== 'new'
          || !row.values.slice(4).every(blank)) return 'unknown';
      return 'unappliedAtSnapshot';
    }
    const digest = sha256(canonicalJson(command));
    if (request.payloadHash !== digest || (request.businessEventKeyHash ?? '') !== eventHash ||
        request.intakeReceipt?.spreadsheetIdHash !== evidence.spreadsheetIdHash ||
        request.intakeReceipt?.rowNumber !== row.rowNumber ||
        (event?.status === 'present' && event.requestId !== requestId)) return 'conflict';
    if (request.status !== 'done' || !settled.has(request.resultCode)) return 'unknown';
    if (eventHash && event?.status !== 'present') return 'unknown';
    if (!positiveReceiptMatches(row.values, requestId, request)) return 'conflict';
    if (mutations.length !== 1 || !Number.isSafeInteger(mutations[0].revision) ||
        mutations[0].revision < 1 || mutations[0].revision > reference.revision) return 'unknown';
    return 'knownApplied';
  }

  for (let i = 0; i < parsedRows.length; i++) counts[classify(evidence.intake[i], parsedRows[i])]++;
  return { status:'dry-run-only', counts, liveWrite:false, automaticReplay:false };
}
