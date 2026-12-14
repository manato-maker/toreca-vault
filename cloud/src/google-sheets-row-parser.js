import { validateQueueCommand } from './queue-command-validation.js';
import { lotteryBusinessEventKey } from './lottery-business-key.js';

const REQUEST_ID_PATTERN = /^[A-Za-z0-9._:-]{1,120}$/;
const EVENT_KINDS = new Map([
  ['lottery', 'application'],
  ['lottery-result-exact', 'result'],
  ['lottery-receipt', 'receipt']
]);

function parseJsonCell(value, label, optional = false) {
  const text = String(value ?? '').trim();
  if (!text && optional) return null;
  try {
    return JSON.parse(text);
  } catch {
    throw Object.assign(new Error(`${label} is not valid JSON`), { reasonCode: 'invalid-json' });
  }
}

/**
 * A Chat or screenshot may prove a lottery was submitted even if the retailer
 * shows no externally issued application ID. Create a conservative source-
 * independent fingerprint only for a fully specified, confirmed application.
 * It is NOT an applicationId and must never be copied into the retailer-ID field.
 */
function confirmedChatLotteryFingerprint(command, requestId, sha256) {
  // The dedicated normalchat: request-ID namespace is assigned by the normal
  // Chat intake writer. It may stand in for omitted evidenceType on older
  // chat-originated rows; it is never an external retailer application ID.
  const evidenceType = command.evidenceType
    || (requestId.startsWith('normalchat:') ? 'chat-report' : null);
  if (command.type !== 'lottery' || command.status !== '応募済'
    || !['screenshot', 'chat-report'].includes(evidenceType)) return null;
  const canonical = (value) => String(value || '').normalize('NFKC').trim()
    .toLocaleLowerCase('ja').replace(/[\s\u3000]+/g, ' ');
  const store = canonical(command.store);
  const title = canonical(command.title || command.product);
  const owner = canonical(command.owner);
  const applicationDate = String(command.applicationDate || '');
  if (!store || !title || !owner || store.length > 120 || title.length > 180
    || owner.length > 100 || !/^\d{4}-\d{2}-\d{2}$/.test(applicationDate)
    || Number.isNaN(Date.parse(applicationDate + 'T00:00:00Z'))
    || new Date(applicationDate + 'T00:00:00Z').toISOString().slice(0, 10) !== applicationDate) return null;
  // Deliberately do not include quantity/price: a corrected quantity must not
  // create another distinct application. Subsequent edits use the original ID.
  const payload = JSON.stringify(['toreca-vault-chat-verified-lottery-application', 1,
    store, title, owner, applicationDate]);
  return 'lottery:confirmed-report:v1:' + sha256(payload);
}

function confirmedChatLotteryLifecycleFingerprint(command, requestId, kind, sha256) {
  const evidenceType = command.evidenceType
    || (requestId.startsWith('normalchat:') ? 'chat-report' : null);
  if (!['result', 'receipt'].includes(kind)
    || !['screenshot', 'chat-report'].includes(evidenceType)) return null;
  const status = String(command.status || '');
  if ((kind === 'result' && !['当選', '落選'].includes(status))
    || (kind === 'receipt' && status && !['当選', '購入済'].includes(status))) return null;
  const canonical = (value) => String(value || '').normalize('NFKC').trim()
    .toLocaleLowerCase('ja').replace(/[\s\u3000]+/g, ' ');
  const store = canonical(command.store);
  const title = canonical(command.title || command.product);
  const owner = canonical(command.owner);
  const resultDate = String(command.resultDate || '');
  if (!store || !title || !owner || store.length > 120 || title.length > 180
    || owner.length > 100 || !/^\d{4}-\d{2}-\d{2}$/.test(resultDate)
    || Number.isNaN(Date.parse(resultDate + 'T00:00:00Z'))
    || new Date(resultDate + 'T00:00:00Z').toISOString().slice(0, 10) !== resultDate) return null;
  // Internal event fingerprint only; this is not a retailer application ID.
  const payload = JSON.stringify(['toreca-vault-chat-verified-lottery-lifecycle', 1,
    kind, store, title, owner, resultDate]);
  return 'lottery:confirmed-report:v1:' + sha256(payload);
}

function parseIdentity(value, command, requestId, sha256) {
  const kind = EVENT_KINDS.get(String(command.type || ''));
  if (kind === 'receipt' && Object.hasOwn(command, 'receiptStatusOnly')) {
    const normalize = value => String(value || '').normalize('NFKC').toLocaleLowerCase('ja').replace(/[\s\u3000]/g, '');
    const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
      && Number.isFinite(Date.parse(value + 'T00:00:00Z')) && new Date(value + 'T00:00:00Z').toISOString().slice(0,10) === value;
    const title = normalize(command.title || command.product);
    const store = normalize(command.store);
    const owner = normalize(command.owner);
    if (!requestId.startsWith('normalchat:') || command.evidenceType !== 'chat-report'
      || command.receiptStatusOnly !== true || Object.hasOwn(command, 'verifiedBoxPurchase')
      || !store || !title || !owner || !date(command.reportedDate)
      || (command.receivedDate && !date(command.receivedDate)) || (command.resultDate && !date(command.resultDate))) {
      throw Object.assign(new TypeError('delivery status needs a confirmed Chat report'), { reasonCode: 'invalid-command' });
    }
    return { businessEventKey: 'lottery:delivery-status:v1:' + sha256(JSON.stringify([
      store, title, owner, command.resultDate || '', command.receivedDate || '', command.reportedDate
    ])) };
  }
  if (kind === 'receipt' && Object.hasOwn(command, 'verifiedBoxPurchase')) {
    const orderId = command.verifiedBoxPurchase?.orderId;
    const store = String(command.store || '').normalize('NFKC').toLocaleLowerCase('ja').replace(/[\s\u3000]/g, '');
    if (!requestId.startsWith('normalchat:') || typeof orderId !== 'string'
      || !/^[A-Za-z0-9._:-]{1,120}$/.test(orderId) || !store || store.length > 120) {
      throw Object.assign(new TypeError('stock receipt needs a confirmed Chat order'), { reasonCode: 'invalid-command' });
    }
    // Do not collide with an earlier receipt-only event for this lottery.
    // Ignore a supplied identity here: an order has exactly one stock key.
    return { businessEventKey: 'lottery:stock-receipt:v1:' + sha256(JSON.stringify([store, orderId])) };
  }
  if (value === null) {
    if (kind === 'application') {
      const fingerprint = confirmedChatLotteryFingerprint(command, requestId, sha256);
      if (fingerprint) return { businessEventKey: fingerprint };
    }
    if (kind === 'result' || kind === 'receipt') {
      const fingerprint = confirmedChatLotteryLifecycleFingerprint(command, requestId, kind, sha256);
      if (fingerprint) return { businessEventKey: fingerprint };
    }
    if (kind) throw Object.assign(new Error('lottery identity is required'), { reasonCode: 'lottery-identity-missing' });
    return { businessEventKey: undefined };
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || Object.keys(value).some((key) => !['retailerKey', 'applicationId', 'kind'].includes(key))) {
    throw Object.assign(new Error('business event identity is invalid'), { reasonCode: 'invalid-event-identity' });
  }
  if (!kind) throw Object.assign(new Error('business event identity is unsupported'), { reasonCode: 'unsupported-event-identity' });
  // Older intake rows include an explicit kind. Only tolerate it when it
  // matches the command type; never let user-supplied kind override the type.
  if (value.kind !== undefined && value.kind !== kind) {
    throw Object.assign(new Error('lottery event kind does not match command'), { reasonCode: 'lottery-kind-mismatch' });
  }
  const resolved = lotteryBusinessEventKey({ retailerKey: value.retailerKey, applicationId: value.applicationId, kind }, sha256);
  if (resolved.status !== 'ready') {
    throw Object.assign(new Error('business event identity needs review'), { reasonCode: resolved.reasonCode || 'invalid-event-identity' });
  }
  return { businessEventKey: resolved.businessEventKey };
}

export function parseIntakeRow(row, sha256) {
  const requestId = String(row.values?.[0] ?? '').trim();
  if (!REQUEST_ID_PATTERN.test(requestId)) throw Object.assign(new Error('request ID is invalid'), { reasonCode: 'invalid-request-id' });
  const command = parseJsonCell(row.values?.[1], 'command');
  if (!command || typeof command !== 'object' || Array.isArray(command)) {
    throw Object.assign(new Error('command must be an object'), { reasonCode: 'invalid-command' });
  }
  if (String(command.requestId || '').trim() !== requestId) {
    throw Object.assign(new Error('request ID does not match the command'), { reasonCode: 'request-id-mismatch' });
  }
  validateQueueCommand(requestId, command);
  const identity = parseJsonCell(row.values?.[2], 'business event identity', true);
  return { requestId, command, ...parseIdentity(identity, command, requestId, sha256) };
}

