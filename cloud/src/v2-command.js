import { validateState } from '../../v2/core.js';
import { packOpeningSourceIds } from './pack-opening-sources.js';

const CATEGORIES = new Set(['BOX', 'パック', 'カード']);
const LOTTERY_STATUSES = new Set(['応募前', '応募済', '当選', '落選', '購入済']);
// V2 command snapshots are JSON documents; Apps Script has no structuredClone.
const clone = (value) => typeof structuredClone === 'function'
  ? structuredClone(value) : JSON.parse(JSON.stringify(value));
const qty = (value) => Number(value?.quantity) || 0;
const norm = (value) => String(value || '').normalize('NFKC').toLocaleLowerCase('ja').replace(/[\s\u3000]/g, '');
const isoDate = (value) => {
  const date = String(value || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00.000Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
};

function requestParts(command) {
  const requestId = String(command?.requestId || '').trim();
  if (!/^[A-Za-z0-9._:-]{1,120}$/.test(requestId)) throw new TypeError('requestId is missing or invalid');
  const type = String(command?.type || '');
  const mutationId = `chat:${type}:${requestId}`;
  return { requestId, type, mutationId };
}

function transactionIdExists(state, id) {
  return state.transactions.some((row) => String(row.id || '') === id);
}

function finishMutation(state, mutationId, transactionIds = []) {
  state.revision = Number(state.revision || 0) + 1;
  state.lastMutationId = mutationId;
  state.auditLog.push({ mutationId, transactionIds, revision: state.revision });
  validateState(state);
  return state;
}

function priorMutation(state, mutationId) {
  return state.lastMutationId === mutationId || state.auditLog.some((row) => row.mutationId === mutationId);
}

function checkBase(state) {
  validateState(clone(state));
  if (!Array.isArray(state.transactions) || !Array.isArray(state.inventoryLots) || !Array.isArray(state.lotteries)) {
    throw new TypeError('V2 collections are not initialized');
  }
}

function consumeLots(state, lots, quantity) {
  const available = lots.reduce((sum, lot) => sum + qty(lot), 0);
  if (available < quantity) throw new Error('insufficient inventory');
  lots.sort((a, b) => String(a.acquiredAt || '').localeCompare(String(b.acquiredAt || '')) || String(a.id || '').localeCompare(String(b.id || '')));
  let remaining = quantity;
  let cost = 0;
  let unknownCost = false;
  for (const lot of lots) {
    if (!remaining) break;
    const take = Math.min(qty(lot), remaining);
    const unitCost = lot.unitCost;
    if (unitCost === null || unitCost === undefined || unitCost === '' || !Number.isFinite(Number(unitCost))) unknownCost = true;
    else cost += take * Number(unitCost);
    lot.quantity = qty(lot) - take;
    remaining -= take;
  }
  state.inventoryLots = state.inventoryLots.filter((lot) => qty(lot) > 0);
  return unknownCost ? null : cost;
}

function commandDate(command, field = 'date') {
  const date = String(command[field] || '');
  if (!isoDate(date)) throw new TypeError(`${field} must be a valid YYYY-MM-DD date`);
  return date;
}

function applyPurchase(state, command, requestId, mutationId, now) {
  const product = String(command.product || '').trim();
  const category = String(command.category || '').trim();
  const condition = String(command.condition || '').trim();
  const store = String(command.store || '').trim();
  const date = commandDate(command);
  const quantity = Number(command.quantity);
  const rawCost = command.unitCost ?? command.price;
  const enteredCost = rawCost == null || String(rawCost).trim() === '' ? null : Number(rawCost);
  const openingBox = String(command.openingBoxProduct || '').trim();
  const cardSet = String(command.cardSet || command.cardCode || '').trim();
  if (!product || !CATEGORIES.has(category) || !Number.isSafeInteger(quantity) || quantity <= 0) throw new TypeError('invalid purchase fields');
  if (enteredCost === null ? command.costUnknown !== true : !Number.isFinite(enteredCost) || enteredCost < 0) throw new TypeError('purchase unitCost must be explicit and non-negative');
  if (openingBox && (category !== 'カード' || quantity !== 1 || !cardSet)) throw new TypeError('opened-box card fields are incomplete');
  if (openingBox && enteredCost !== 0) throw new TypeError('a single acquired from an opened box must have zero cost');

  const purchaseId = `chat-purchase-${requestId}`;
  const openingId = `chat-opening-${requestId}`;
  const lotId = `${purchaseId}-lot`;
  const hasPurchase = transactionIdExists(state, purchaseId);
  const hasOpening = transactionIdExists(state, openingId);
  const hasLot = state.inventoryLots.some((lot) => String(lot.id || '') === lotId);
  if (hasPurchase || hasLot || (openingBox && hasOpening)) {
    if (hasPurchase && hasLot && (openingBox ? hasOpening : !hasOpening) && priorMutation(state, mutationId)) return { state: clone(state), duplicate: true, mutationId };
    throw new Error('partial duplicate purchase detected; manual review required');
  }

  const next = clone(state);
  const transactionIds = [];
  let source = 'chat';
  let memo = '';
  let actualUnitCost = enteredCost;
  if (openingBox) {
    const wanted = norm(openingBox);
    let boxes = next.inventoryLots.filter((lot) => lot.category === 'BOX' && qty(lot) > 0 && (norm(lot.productKey || lot.product) === wanted));
    const requestedSource = String(command.openingBoxPurchaseRequestId || '').trim();
    if (requestedSource) boxes = boxes.filter((lot) => String(lot.requestId || '') === requestedSource);
    const specifiedCondition = String(command.openingBoxCondition || '').trim();
    if (specifiedCondition) boxes = boxes.filter((lot) => String(lot.condition || '') === specifiedCondition);
    if (!boxes.length) throw new Error('opened box inventory was not found');
    if (!specifiedCondition && new Set(boxes.map((lot) => String(lot.condition || ''))).size > 1) throw new Error('box condition is ambiguous');
    const boxCost = consumeLots(next, boxes, 1);
    next.transactions.push({
      id: openingId, type: 'opening', product: openingBox, productKey: openingBox, category: 'BOX',
      condition: specifiedCondition || String(boxes[0]?.condition || ''), quantity: 1, price: 0, total: 0,
      date, source: 'chat', requestId, memo: `BOX開封｜${openingBox}`, acquisitionCost: boxCost
    });
    transactionIds.push(openingId);
    source = 'opening';
    memo = `開封獲得｜${openingBox}`;
    actualUnitCost = 0;
  }

  const total = actualUnitCost === null ? null : actualUnitCost * quantity;
  const tx = {
    id: purchaseId, type: 'purchase', product, productKey: product, category, condition,
    set: category === 'カード' ? cardSet : '', quantity, price: actualUnitCost, total,
    date, store, source, requestId, memo
  };
  const lot = {
    id: lotId, product, productKey: product, category, condition,
    set: category === 'カード' ? cardSet : '', quantity, unitCost: actualUnitCost,
    acquiredAt: date, store, source, sourceTransactionId: purchaseId, requestId, memo
  };
  if (Object.hasOwn(command,'pickupId')) {
    const wins = next.lotteries.filter(row => row.id === command.pickupId);
    const win = wins[0];
    if (!/^mobile:[a-f0-9]{64}$/.test(requestId) || !/^livepocket-[a-f0-9]{64}$/.test(command.pickupId)
      || wins.length !== 1 || win.source !== 'livepocket' || win.status !== '当選' || win.receiptStatus !== '未受取'
      || norm(win.title) !== norm(product) || norm(win.store) !== norm(store) || openingBox || command.separateReport
      || (win.notifiedDate && date < win.notifiedDate) || date > new Date(now + 32400000).toISOString().slice(0,10)) {
      throw Object.assign(new TypeError('invalid pickup target'),{reasonCode:'pickup-match'});
    }
    Object.assign(win,{status:'購入済',receiptStatus:'受取済み',receivedDate:date,updatedAt:new Date(now).toISOString()});
    tx.pickupId = win.id;
  }
  next.transactions.push(tx);
  next.inventoryLots.push(lot);
  transactionIds.push(purchaseId);
  finishMutation(next, mutationId, transactionIds);
  return { state: next, duplicate: false, mutationId, transactionIds };
}

function countFingerprint(date, counts) {
  const rows = counts.map((row) => [norm(row.productKey || row.product), Number(row.quantity)])
    .sort((a, b) => a[0].localeCompare(b[0], 'ja'));
  return JSON.stringify([date, rows]);
}

function applyInventoryCount(state, command, requestId, mutationId) {
  const date = commandDate(command);
  if (!Array.isArray(command.counts) || command.counts.length < 1 || command.counts.length > 100) {
    throw new TypeError('inventory count must contain 1 to 100 products');
  }
  const counts = command.counts.map((row) => {
    const product = String(row?.product || '').trim();
    const category = String(row?.category || 'パック').trim();
    const quantity = Number(row?.quantity);
    if (!product || product.length > 180 || category !== 'パック'
      || !Number.isSafeInteger(quantity) || quantity < 0) {
      throw new TypeError('inventory counts require a product, category パック, and a non-negative integer');
    }
    return { product, productKey: norm(product), category, quantity };
  });
  if (new Set(counts.map((row) => row.productKey)).size !== counts.length) {
    throw new TypeError('inventory count contains duplicate product names');
  }

  const fingerprint = countFingerprint(date, counts);
  const priorReport = state.transactions.find((row) => row.type === 'inventory-count'
    && String(row.date || '') === date && Array.isArray(row.counts)
    && countFingerprint(date, row.counts) === fingerprint);
  if (priorReport) return { state: clone(state), duplicate: true, mutationId, transactionIds: [priorReport.id] };

  const id = `chat-inventory-count-${requestId}`;
  if (transactionIdExists(state, id)
    || state.inventoryLots.some((lot) => String(lot.id || '').startsWith(`${id}-lot-`))) {
    throw new Error('partial duplicate inventory count detected; manual review required');
  }

  const next = clone(state);
  const adjustments = [];
  counts.forEach((row, index) => {
    const matches = next.inventoryLots.filter((lot) => lot.category === 'パック'
      && norm(lot.productKey || lot.product) === row.productKey);
    const beforeQuantity = matches.reduce((sum, lot) => sum + qty(lot), 0);
    let remaining = Math.abs(row.quantity - beforeQuantity);
    if (row.quantity < beforeQuantity) {
      const ordered = [...matches].sort((a, b) => {
        const known = (lot) => lot.unitCost !== null && lot.unitCost !== undefined
          && lot.unitCost !== '' && Number.isFinite(Number(lot.unitCost));
        return Number(known(a)) - Number(known(b))
          || String(b.acquiredAt || '').localeCompare(String(a.acquiredAt || ''))
          || String(b.id || '').localeCompare(String(a.id || ''));
      });
      for (const lot of ordered) {
        if (!remaining) break;
        const take = Math.min(qty(lot), remaining);
        lot.quantity = qty(lot) - take;
        remaining -= take;
      }
      next.inventoryLots = next.inventoryLots.filter((lot) => qty(lot) > 0);
    } else if (row.quantity > beforeQuantity) {
      next.inventoryLots.push({
        id: `${id}-lot-${index + 1}`, product: row.product, productKey: row.productKey,
        category: 'パック', condition: '未開封', quantity: row.quantity - beforeQuantity,
        unitCost: null, acquiredAt: date, store: '現物棚卸',
        source: 'owner-inventory-count', requestId, memo: 'オーナー報告の現物数で補正。取得原価は未確認。'
      });
    }
    adjustments.push({
      product: row.product, productKey: row.productKey, category: 'パック',
      quantity: row.quantity, beforeQuantity, delta: row.quantity - beforeQuantity
    });
  });

  const totalQuantity = counts.reduce((sum, row) => sum + row.quantity, 0);
  next.transactions.push({
    id, type: 'inventory-count', product: '現物棚卸', productKey: '現物棚卸',
    category: 'パック', condition: '未開封', quantity: totalQuantity,
    price: null, total: null, date, store: '現物棚卸', source: 'owner-report',
    requestId, counts: adjustments,
    memo: String(command.memo || 'オーナー報告を優先した現物数の確定。数量は報告数に合わせ、原価は推測しない。')
  });
  finishMutation(next, mutationId, [id]);
  return { state: next, duplicate: false, mutationId, transactionIds: [id] };
}

function applySale(state, command, requestId, mutationId) {
  const product = String(command.product || '').trim();
  // Older Chat sale receipts used PACK for the same existing stock category.
  // Resolve only this legacy alias after the queue has kept the original input.
  const reportedCategory = String(command.category || '').normalize('NFKC').trim();
  const category = reportedCategory.toUpperCase() === 'PACK' ? 'パック' : reportedCategory;
  const condition = String(command.condition || '').trim();
  const store = String(command.store || command.soldTo || '').trim();
  const date = commandDate(command);
  const quantity = Number(command.quantity);
  const unitPrice = Number(command.unitPrice ?? command.price);
  const fee = command.fee == null || String(command.fee).trim() === '' ? null : Number(command.fee);
  if (!product || !store || !CATEGORIES.has(category) || !Number.isSafeInteger(quantity) || quantity <= 0 || !Number.isFinite(unitPrice) || unitPrice <= 0 || (fee !== null && (!Number.isFinite(fee) || fee < 0))) {
    throw new TypeError('invalid sale fields');
  }
  const id = `chat-sale-${requestId}`;
  if (transactionIdExists(state, id)) {
    if (priorMutation(state, mutationId)) return { state: clone(state), duplicate: true, mutationId };
    throw new Error('sale ID exists without its mutation record; manual review required');
  }
  const productKey = norm(product);
  const candidates = state.inventoryLots.filter((lot) => qty(lot) > 0 && lot.category === category && norm(lot.productKey || lot.product) === productKey);
  const normalizeCondition = value => category === 'BOX' ? String(value || '').replace(/^シュリンク/, '') : String(value || '');
  const eligible = candidates.filter(lot => (!condition || normalizeCondition(lot.condition) === normalizeCondition(condition))
    && (!command.cardSet || norm(lot.set) === norm(command.cardSet)));
  if (category === 'カード' && new Set(eligible.map(lot => norm(lot.set))).size > 1) throw new Error('ambiguous card set');
  if (condition && !eligible.length) throw new Error('sale inventory was not found');
  if (!condition && new Set(eligible.map((lot) => normalizeCondition(lot.condition))).size > 1) throw new Error('inventory condition is ambiguous');
  if (!eligible.length) throw new Error('sale inventory was not found');
  const next = clone(state);
  const lotIds = new Set(eligible.map((lot) => lot.id));
  const lots = next.inventoryLots.filter((lot) => lotIds.has(lot.id));
  const cost = consumeLots(next, lots, quantity);
  const tx = {
    id, type: 'sale', product, productKey: product, category, condition: condition || String(lots[0]?.condition || ''),
    quantity, price: unitPrice, total: unitPrice * quantity, fee, date, store, soldTo: store,
    source: 'chat', requestId, acquisitionCost: cost
  };
  next.transactions.push(tx);
  finishMutation(next, mutationId, [id]);
  return { state: next, duplicate: false, mutationId, transactionIds: [id] };
}

function removeShrink(state, command, requestId, mutationId) {
  const date = commandDate(command);
  const product = String(command.product || '').trim();
  const quantity = Number(command.quantity);
  if (!product || !Number.isSafeInteger(quantity) || quantity <= 0) throw new TypeError('invalid shrink removal');
  const next = clone(state);
  const boxes = next.inventoryLots.filter(l => l.category === 'BOX' && l.condition === 'あり'
    && norm(l.productKey || l.product) === norm(product) && (!command.store || norm(l.store) === norm(command.store)));
  if (boxes.length !== 1) throw new Error('ambiguous or absent shrink source');
  const lot = boxes[0];
  if (qty(lot) < quantity) throw new Error('insufficient inventory');
  if (qty(lot) === quantity) lot.condition = 'なし';
  else {
    lot.quantity -= quantity;
    next.inventoryLots.push({ ...lot, id: 'unwrapped-' + requestId, quantity, condition:'なし' });
  }
  const id = 'condition-' + requestId;
  next.transactions.push({ id, type:'condition-change', product, category:'BOX', quantity, date,
    condition:'なし', store:lot.store || '', requestId, source:'chat' });
  finishMutation(next, mutationId, [id]);
  return { state:next, duplicate:false, mutationId, transactionIds:[id] };
}

function applyBoxOpening(state, command, requestId, mutationId) {
  const product = String(command.product || '').trim();
  const date = commandDate(command);
  const quantity = Number(command.quantity);
  const condition = String(command.condition || '').trim();
  const store = String(command.store || '').trim();
  if (!product || !Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new TypeError('invalid box opening fields');
  }
  const id = `chat-opening-${requestId}`;
  if (transactionIdExists(state, id)) {
    if (priorMutation(state, mutationId)) return { state: clone(state), duplicate: true, mutationId };
    throw new Error('opening ID exists without its mutation record; manual review required');
  }

  let candidates = state.inventoryLots.filter((lot) =>
    qty(lot) > 0 && lot.category === 'BOX'
      && norm(lot.productKey || lot.product) === norm(product));
  if (condition) candidates = candidates.filter((lot) =>
    String(lot.condition || '').replace(/^シュリンク/,'') === condition.replace(/^シュリンク/,''));
  if (store) candidates = candidates.filter((lot) => norm(lot.store) === norm(store));
  if (!candidates.length) throw new Error('box inventory was not found');

  // Multi-lot opening must never use FIFO across unrelated purchase sources.
  // A privileged reconciler can provide exact, independently read-back lot
  // assertions without changing the original Intake requestId or Sheet row.
  const bound = Object.hasOwn(command, 'sourceLots');
  let sourceLots = null;
  if (bound) {
    sourceLots = command.sourceLots;
    if (!Array.isArray(sourceLots) || sourceLots.length < 1 || sourceLots.length > 20
      || sourceLots.length !== quantity || !Number.isSafeInteger(command.expectedRevision)
      || command.expectedRevision < 0) {
      throw new TypeError('exact box source assertions and expectedRevision are required');
    }
    if (state.revision !== command.expectedRevision) {
      const conflict = new Error('box opening canonical revision changed');
      conflict.name = 'RevisionConflict';
      throw conflict;
    }
    const lotIds = new Set();
    const purchaseIds = new Set();
    const selected = [];
    for (const assertion of sourceLots) {
      const lotId = String(assertion?.lotId || '').trim();
      const purchaseRequestId = String(assertion?.purchaseRequestId || '').trim();
      const sourceStore = String(assertion?.store || '').trim();
      const acquiredAt = String(assertion?.acquiredAt || '');
      const unitCost = assertion?.unitCost;
      if (!lotId || !purchaseRequestId || !sourceStore || !isoDate(acquiredAt)
        || !Number.isSafeInteger(unitCost) || unitCost < 0
        || assertion.quantity !== 1 || lotIds.has(lotId) || purchaseIds.has(purchaseRequestId)) {
        throw new TypeError('invalid or duplicated box source assertion');
      }
      lotIds.add(lotId);
      purchaseIds.add(purchaseRequestId);
      const lot = candidates.find((row) => String(row.id) === lotId);
      if (!lot || String(lot.requestId || '') !== purchaseRequestId
        || String(lot.sourceTransactionId || '') !== `chat-purchase-${purchaseRequestId}`
        || String(lot.store || '') !== sourceStore
        || String(lot.acquiredAt || '') !== acquiredAt
        || Number(lot.unitCost) !== unitCost || qty(lot) !== 1
        || acquiredAt > date) {
        throw new Error('exact box source lot not found or differs from expected evidence');
      }
      const purchase = state.transactions.find((row) => row.id === lot.sourceTransactionId);
      if (!purchase || purchase.type !== 'purchase' || purchase.category !== 'BOX'
        || norm(purchase.productKey || purchase.product) !== norm(product)
        || String(purchase.requestId || '') !== purchaseRequestId
        || String(purchase.store || '') !== sourceStore
        || String(purchase.date || '') !== acquiredAt
        || Number(purchase.price) !== unitCost || Number(purchase.quantity) < 1) {
        throw new Error('source lot and original purchase transaction do not match');
      }
      selected.push(lot);
    }
    candidates = selected;
  } else if (candidates.length !== 1) {
    throw new Error('box source lots are ambiguous; explicit sourceLots and expectedRevision required');
  }

  const next = clone(state);
  const candidateIds = new Set(candidates.map((lot) => lot.id));
  const lots = next.inventoryLots.filter((lot) => candidateIds.has(lot.id));
  const acquisitionCost = consumeLots(next, lots, quantity);
  const opening = {
    id, type: 'opening', product, productKey: product, category: 'BOX',
    condition: '開封済み', quantity, price: 0, total: 0, date,
    store, source: 'chat', requestId, acquisitionCost,
    memo: String(command.memo || `BOX開封｜${product}`),
    ...(sourceLots ? {
      sourceLotIds: sourceLots.map((lot) => lot.lotId),
      sourcePurchaseRequestIds: sourceLots.map((lot) => lot.purchaseRequestId)
    } : {})
  };
  next.transactions.push(opening);
  finishMutation(next, mutationId, [id]);
  return { state: next, duplicate: false, mutationId, transactionIds: [id] };
}

export class AggregateSaleNeedsReview extends Error {}

function aggregateSaleBreakdownKey(items) {
  if (!Array.isArray(items) || items.length === 0) return null;
  const parts = [];
  for (const item of items) {
    const product = norm(item?.product);
    const amount = item?.amountYen;
    if (!product || !Number.isSafeInteger(amount) || amount < 0) return null;
    parts.push(JSON.stringify([product, amount]));
  }
  return JSON.stringify(parts.sort());
}

function applyAggregateSale(state, command, requestId, mutationId) {
  const product = String(command.product || '').trim();
  const category = String(command.category || '').trim();
  const store = String(command.store || command.soldTo || '').trim();
  const date = commandDate(command);
  const quantity = Number(command.quantity ?? 1);
  const enteredTotal = command.totalPrice ?? command.saleTotal;
  const enteredUnitPrice = command.unitPrice ?? command.price;
  const unitPrice = enteredUnitPrice == null ? Number(enteredTotal) / quantity : Number(enteredUnitPrice);
  const total = enteredTotal == null ? Math.round(unitPrice * quantity) : Number(enteredTotal);
  const fee = command.fee == null || String(command.fee).trim() === '' ? null : Number(command.fee);
  const breakdown = Array.isArray(command.breakdown) ? command.breakdown.map((entry) => ({
    product: String(entry?.product || '').trim(),
    amountYen: Number(entry?.amountYen),
    quantity: entry?.quantity == null ? null : Number(entry.quantity)
  })) : [];
  if (!product || !store || !CATEGORIES.has(category) || !Number.isSafeInteger(quantity) || quantity <= 0
    || !Number.isSafeInteger(total) || total <= 0 || !Number.isFinite(unitPrice) || unitPrice <= 0
    || (fee !== null && (!Number.isFinite(fee) || fee < 0)) || Math.round(unitPrice * quantity) !== total
    || breakdown.some((entry) => !entry.product || !Number.isSafeInteger(entry.amountYen) || entry.amountYen < 0
      || (entry.quantity !== null && (!Number.isSafeInteger(entry.quantity) || entry.quantity <= 0)))
    || (breakdown.length && breakdown.reduce((sum, entry) => sum + entry.amountYen, 0) !== total)) {
    throw new TypeError('invalid aggregate sale fields');
  }
  const id = `chat-sale-${requestId}`;
  if (transactionIdExists(state, id)) {
    if (priorMutation(state, mutationId)) return { state: clone(state), duplicate: true, mutationId };
    throw new Error('sale ID exists without its mutation record; manual review required');
  }
  const breakdownKey = aggregateSaleBreakdownKey(breakdown);
  if (breakdownKey && state.transactions.some((row) =>
    row.type === 'sale' && row.saleMode === 'aggregate' && row.date === date
    && norm(row.store || row.soldTo) === norm(store) && row.total === total
    && aggregateSaleBreakdownKey(row.breakdown) === breakdownKey)) {
    // A new request ID is not proof of a distinct transaction. Do not merge or
    // mark it applied: two actual sales can have identical itemized details.
    throw new AggregateSaleNeedsReview('matching aggregate sale requires review');
  }
  const next = clone(state);
  const tx = {
    id, type: 'sale', saleMode: 'aggregate', product, productKey: norm(product), category,
    condition: String(command.condition || ''), quantity, price: unitPrice, total,
    fee, date, store, soldTo: store, source: 'chat', requestId,
    breakdown, inventoryEffect: 'none', acquisitionCost: null,
    memo: String(command.memo || '開封済みカードのまとめ売却｜在庫は開封時に減算済み')
  };
  next.transactions.push(tx);
  finishMutation(next, mutationId, [id]);
  return { state: next, duplicate: false, mutationId, transactionIds: [id] };
}

function applyOpening(state, command, requestId, mutationId) {
  const product = String(command.product || '').trim();
  const date = commandDate(command);
  const quantity = Number(command.quantity);
  const store = String(command.store || '').trim();
  if (!product || !Number.isSafeInteger(quantity) || quantity <= 0) throw new TypeError('invalid pack opening fields');
  const id = `chat-opening-${requestId}`;
  if (transactionIdExists(state, id)) {
    if (priorMutation(state, mutationId)) return { state: clone(state), duplicate: true, mutationId };
    throw new Error('opening ID exists without its mutation record; manual review required');
  }
  let candidates = state.inventoryLots.filter((lot) => qty(lot) > 0 && lot.category === 'パック' && norm(lot.productKey || lot.product) === norm(product));
  const sourceIds = new Set(packOpeningSourceIds(command));
  if (sourceIds.size) candidates = candidates.filter((lot) => sourceIds.has(String(lot.requestId || '')));
  if (store) candidates = candidates.filter((lot) => norm(lot.store) === norm(store));
  if (!candidates.length) throw new Error('pack inventory was not found');
  if (candidates.length > 1 && !sourceIds.size) throw new Error('pack source lot is ambiguous; provide sourcePurchaseRequestId');
  const next = clone(state);
  const lotIds = new Set(candidates.map((lot) => lot.id));
  const lots = next.inventoryLots.filter((lot) => lotIds.has(lot.id));
  const cost = consumeLots(next, lots, quantity);
  const selectedStore = store || String(lots[0]?.store || '');
  next.transactions.push({
    id, type: 'opening', product, productKey: product, category: 'パック', condition: '開封済み',
    quantity, price: 0, total: 0, date, store: selectedStore, source: 'chat', requestId,
    memo: String(command.memo || 'パック開封｜シングルは別途報告'), acquisitionCost: cost,
    acquisitionCostBasis: '購入履歴のみ保持'
  });
  finishMutation(next, mutationId, [id]);
  return { state: next, duplicate: false, mutationId, transactionIds: [id] };
}

function applyLivePocketLottery(state, command, mutationId, now) {
  const isResult = command.type === 'lottery-result-exact';
  const { livePocketKey, resultDate = '', resultDateEnd = '', resultDateOpenEnded = '', saleStart = '', saleEnd = '' } = command;
  const title = String(command.title || '').trim();
  const store = String(command.store || '').trim();
  const applicationDate = isResult ? '' : commandDate(command, 'applicationDate');
  if (!/^lottery:v1:[a-f0-9]{64}$/.test(livePocketKey) || !title || title.length > 200 || !store || store.length > 120
    || !(isResult ? ['当選', '落選'].includes(command.status) && isoDate(resultDate) : command.status === '応募済')
    || [resultDate, resultDateEnd, saleStart, saleEnd, command.receiveDeadline, command.purchaseDeadline].some(value => value && !isoDate(value))
    || Boolean(saleStart) !== Boolean(saleEnd) || saleStart > saleEnd
    || (resultDateEnd && (!resultDate || resultDateEnd < resultDate))
    || (resultDateOpenEnded && (resultDateOpenEnded !== 'yes' || !resultDate || resultDateEnd))
    || (isResult && (resultDateEnd || resultDateOpenEnded))) throw new TypeError('invalid LivePocket lottery evidence');
  const id = `livepocket-${livePocketKey.slice('lottery:v1:'.length)}`;
  const next = clone(state);
  const matches = next.lotteries.filter(row => row.id === id);
  if (matches.length > 1) throw new Error('ambiguous LivePocket application');
  let row = matches[0];
  if (!row) {
    // Do not create a second record when a prior hand-entered entry might be this application.
    const legacy = next.lotteries.some(item => !String(item.id || '').startsWith('livepocket-') &&
      norm(item.store) === norm(store) && norm(item.title || item.product) === norm(title) &&
      (!item.resultDate || !resultDate || (isResult && !item.applicationDate) ||
        (String(item.resultDate).slice(0, 10) >= resultDate && String(item.resultDate).slice(0, 10) <= (resultDateEnd || resultDate))));
    if (legacy) throw Object.assign(new Error('possible preexisting LivePocket application'), { reasonCode: 'ambiguous-target' });
    row = { id, title, store, source: 'livepocket', status: '応募済', receiptStatus: '対象外', createdAt: new Date(now).toISOString() };
    next.lotteries.push(row);
  }
  if (row.source !== 'livepocket' || norm(row.title) !== norm(title) || norm(row.store) !== norm(store)) {
    throw Object.assign(new Error('conflicting LivePocket event details'), { reasonCode: 'ambiguous-target' });
  }
  if (isResult) {
    if ((['当選', '落選'].includes(row.status) && row.status !== command.status)
      || (command.status === '落選' && (row.status === '購入済' || row.receiptStatus === '受取済み'))) {
      throw Object.assign(new Error('conflicting LivePocket result'), { reasonCode: 'invalid-transition' });
    }
    if (row.status !== '購入済' && row.receiptStatus !== '受取済み') {
      row.status = command.status;
      row.receiptStatus = command.status === '当選' ? '未受取' : '対象外';
    }
    row.notifiedDate = resultDate;
    row.resultDate ??= '';
  } else {
    row.applicationDate = applicationDate;
    Object.assign(row, { resultDate, resultDateEnd, resultDateOpenEnded });
    if (command.announcementHint) row.announcementHint = command.announcementHint;
  }
  // A late application must not replace the confirmed pickup terms.
  for (const key of ['saleStart', 'saleEnd', 'receiveDeadline', 'purchaseDeadline']) {
    if (command[key] && (isResult || !row[key])) row[key] = command[key];
  }
  row.updatedAt = new Date(now).toISOString();
  finishMutation(next, mutationId, []);
  return { state: next, duplicate: false, mutationId, lotteryIds: [id] };
}

function applyLottery(state, command, requestId, mutationId, now) {
  const title = String(command.title || command.product || '').trim();
  const store = String(command.store || '').trim();
  const status = String(command.status || '応募済').trim();
  const applicationDate = commandDate(command, 'applicationDate');
  if (!title || !store || !LOTTERY_STATUSES.has(status) || !['応募前', '応募済'].includes(status)) throw new TypeError('invalid lottery application fields');
  for (const field of ['deadline', 'resultDate', 'receiveDeadline']) {
    if (command[field] && !isoDate(command[field])) throw new TypeError(`${field} must be a valid YYYY-MM-DD date`);
  }
  const quantity = command.quantity == null || command.quantity === '' ? null : Number(command.quantity);
  if (quantity !== null && (!Number.isSafeInteger(quantity) || quantity <= 0)) {
    throw new TypeError('lottery quantity must be a positive integer');
  }
  // Advertised lottery price and manufacturer MSRP are reference-only: neither
  // implies payment, acquisition cost, purchase, or inventory.
  const announcedUnitPrice = command.unitPrice == null || command.unitPrice === '' ? null : Number(command.unitPrice);
  const officialMsrpYen = command.officialMsrpYen == null || command.officialMsrpYen === '' ? null : Number(command.officialMsrpYen);
  if ((announcedUnitPrice !== null && (!Number.isSafeInteger(announcedUnitPrice) || announcedUnitPrice < 0))
    || (officialMsrpYen !== null && (!Number.isSafeInteger(officialMsrpYen) || officialMsrpYen < 0))) {
    throw new TypeError('lottery reference prices must be non-negative integers');
  }
  const expectedPurchaseTotal = command.expectedPurchaseTotal == null || command.expectedPurchaseTotal === ''
    ? null : Number(command.expectedPurchaseTotal);
  if (expectedPurchaseTotal !== null && (!Number.isSafeInteger(expectedPurchaseTotal) || expectedPurchaseTotal < 0)) {
    throw new TypeError('lottery expectedPurchaseTotal must be a non-negative integer');
  }
  const officialProductUrl = String(command.officialProductUrl || '').trim();
  if (officialProductUrl && (!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(officialProductUrl) || officialProductUrl.length > 1024)) {
    throw new TypeError('official product URL must be HTTPS');
  }
  const owner = String(command.owner || '').trim();
  // An independent screenshot can accidentally be replayed with a new request
  // ID. Require review if it looks like an existing same-day application.
  const similar = state.lotteries.some((item) =>
    norm(item.title) === norm(title) && norm(item.store) === norm(store) &&
    String(item.applicationDate || '') === applicationDate &&
    (!owner || !String(item.owner || '').trim() || norm(item.owner) === norm(owner)) &&
    (!String(command.deadline || '') || !String(item.deadline || '') || String(item.deadline) === String(command.deadline))
  );
  if (similar) throw new Error('lottery application may already exist; manual review required');
  const id = `chat-lottery-${requestId}`;
  const existing = state.lotteries.filter((item) => String(item.id || '') === id);
  if (existing.length) {
    if (existing.length === 1 && priorMutation(state, mutationId)) return { state: clone(state), duplicate: true, mutationId };
    throw new Error('lottery ID exists without its mutation record; manual review required');
  }
  const next = clone(state);
  next.lotteries.push({
    id, title, store, status, deadline: String(command.deadline || ''),
    resultDate: String(command.resultDate || ''), receiveDeadline: String(command.receiveDeadline || ''),
    receiptStatus: status === '当選' ? '未受取' : status === '購入済' ? '受取済み' : '対象外',
    receivedDate: '', memo: String(command.memo || ''), owner: String(command.owner || ''),
    applicationDate, source: 'chat', requestId, evidenceType: command.evidenceType === 'screenshot' ? 'screenshot' : 'chat-report',
    product: String(command.product || title), productId: String(command.productId || ''),
    category: String(command.category || ''), quantity,
    shrinkStatus: String(command.shrinkStatus || '未選択'),
    unitPrice: announcedUnitPrice, officialMsrpYen,
    officialProductUrl, officialMsrpCheckedAt: String(command.officialMsrpCheckedAt || ''),
    expectedPurchaseTotal,
    paymentStatus: String(command.paymentStatus || '未購入・未支出'),
    createdAt: new Date(now).toISOString(), updatedAt: new Date(now).toISOString()
  });
  finishMutation(next, mutationId, []);
  return { state: next, duplicate: false, mutationId, lotteryIds: [id] };
}

function lotteryProductIdentity(value) {
  const title = norm(value);
  if (title.includes('ハドウシーカー')) return 'pokemon:hadou-seeker';
  if (title.includes('ストームエメラルダ')) return 'pokemon:storm-emerald';
  return title;
}

function lotteryOwnerIdentity(value) {
  const owner = norm(value);
  if (['本人', '本人分'].includes(owner)) return 'self';
  if (['嫁分', '妻分', '家族分', '配偶者分'].includes(owner)) return 'family';
  return owner;
}

function lotteryIdentity(item, command) {
  const title = lotteryProductIdentity(command.title || command.product);
  const store = norm(command.store);
  const owner = lotteryOwnerIdentity(command.owner);
  return lotteryProductIdentity(item.title || item.product) === title
    && norm(item.store) === store
    && (!owner || !lotteryOwnerIdentity(item.owner) || lotteryOwnerIdentity(item.owner) === owner);
}

function lotteryIdentityForResultDate(state, command, resultDate) {
  const candidates = state.lotteries.filter((item) => lotteryIdentity(item, command));
  if (!resultDate) return candidates;
  const exact = candidates.filter((item) => String(item.resultDate || '').slice(0, 10) === resultDate);
  if (exact.length) return exact;
  // A legacy record without a result date can be used only when it is the sole
  // remaining candidate; matching below still fails closed on ambiguity.
  return candidates.filter((item) => !String(item.resultDate || '').trim());
}

function appendAutomationRequest(state, key, requestId, limit) {
  state.automation = state.automation && typeof state.automation === 'object' ? state.automation : {};
  state.automation[key] = Array.isArray(state.automation[key]) ? state.automation[key] : [];
  state.automation[key].push(requestId);
  state.automation[key] = state.automation[key].slice(-limit);
}

function applyLotteryResult(state, command, requestId, mutationId, now) {
  const status = String(command.status || '');
  const resultDate = commandDate(command, 'resultDate');
  if (!['当選', '落選'].includes(status)) throw new TypeError('lottery result status must be 当選 or 落選');
  const identityCandidates = state.lotteries.filter((item) => lotteryIdentity(item, command));
  const matches = lotteryIdentityForResultDate(state, command, resultDate);
  if (matches.length > 1) throw Object.assign(new Error('lottery result match is ambiguous'), { reasonCode: 'ambiguous-target' });
  if (matches.length === 0) {
    if (identityCandidates.length) {
      throw Object.assign(new Error('lottery result date does not match an existing application'), { reasonCode: 'date-mismatch' });
    }
    const title = String(command.title || command.product || '').trim();
    const product = String(command.product || title).trim();
    const store = String(command.store || '').trim();
    const owner = String(command.owner || '').trim();
    const category = String(command.category || '').trim();
    const quantity = Number(command.quantity);
    const evidenceType = String(command.evidenceType || '');
    if (status !== '当選' || command.createConfirmedWinIfMissing !== true
      || !['screenshot', 'chat-report'].includes(evidenceType)
      || !title || !product || !store || !owner
      || !CATEGORIES.has(category)
      || !Number.isSafeInteger(quantity) || quantity <= 0) {
      throw Object.assign(new Error('lottery result target was not found'), { reasonCode: 'target-not-found' });
    }
    const id = `chat-lottery-${requestId}`;
    if (state.lotteries.some((item) => String(item.id || '') === id)) {
      throw Object.assign(new Error('lottery result ID exists without its mutation record'), { reasonCode: 'invalid-transition' });
    }
    const optionalYen = (value, label) => {
      if (value == null || value === '') return null;
      const amount = Number(value);
      if (!Number.isSafeInteger(amount) || amount < 0) throw new TypeError(`lottery ${label} must be a non-negative integer`);
      return amount;
    };
    const applicationDate = String(command.applicationDate || '');
    if (applicationDate && !isoDate(applicationDate)) throw new TypeError('applicationDate must be a valid YYYY-MM-DD date');
    const deadline = command.deadline ? commandDate(command, 'deadline') : '';
    const receiveDeadline = command.receiveDeadline ? commandDate(command, 'receiveDeadline') : '';
    const unitPrice = optionalYen(command.unitPrice, 'unitPrice');
    const officialMsrpYen = optionalYen(command.officialMsrpYen, 'officialMsrpYen');
    const expectedPurchaseTotal = optionalYen(command.expectedPurchaseTotal, 'expectedPurchaseTotal');
    const officialProductUrl = String(command.officialProductUrl || '').trim();
    if (officialProductUrl && (!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(officialProductUrl) || officialProductUrl.length > 1024)) {
      throw new TypeError('official product URL must be HTTPS');
    }
    const next = clone(state);
    next.lotteries.push({
      id, title, store, status: '当選', deadline,
      resultDate, receiveDeadline,
      receiptStatus: '未受取', receivedDate: '', memo: String(command.memo || ''),
      owner, applicationDate, source: 'chat',
      requestId, evidenceType, product, productId: String(command.productId || ''),
      category, quantity, shrinkStatus: String(command.shrinkStatus || '未選択'),
      unitPrice, officialMsrpYen, officialProductUrl,
      officialMsrpCheckedAt: String(command.officialMsrpCheckedAt || ''),
      expectedPurchaseTotal,
      paymentStatus: String(command.paymentStatus || '未購入・未支出'),
      createdAt: new Date(now).toISOString(), updatedAt: new Date(now).toISOString()
    });
    appendAutomationRequest(next, 'chatLotteryResultIds', requestId, 500);
    finishMutation(next, mutationId, []);
    return { state: next, duplicate: false, mutationId, lotteryIds: [id], createdFromConfirmedResult: true };
  }
  const next = clone(state);
  const item = next.lotteries.find((row) => row.id === matches[0].id);
  if (status === '落選' && (item.status === '購入済' || item.receiptStatus === '受取済み')) throw new Error('cannot mark a purchased or received lottery as lost');
  if (!(status === '当選' && (item.status === '購入済' || item.receiptStatus === '受取済み'))) item.status = status;
  item.resultDate = resultDate;
  if (status === '当選' && command.receiveDeadline) item.receiveDeadline = commandDate(command, 'receiveDeadline');
  if (status === '落選' && item.receiptStatus !== '受取済み') {
    item.receiptStatus = '対象外';
    item.receivedDate = '';
  } else if (status === '当選' && !['未受取', '受取済み'].includes(String(item.receiptStatus || ''))) {
    item.receiptStatus = '未受取';
  }
  const memo = String(command.memo || '').trim();
  if (memo && !String(item.memo || '').includes(memo)) item.memo = [String(item.memo || '').trim(), memo].filter(Boolean).join('｜');
  item.updatedAt = new Date(now).toISOString();
  appendAutomationRequest(next, 'chatLotteryResultIds', requestId, 500);
  finishMutation(next, mutationId, []);
  return { state: next, duplicate: false, mutationId, lotteryIds: [item.id] };
}

export class VerifiedStockReceiptNeedsReview extends Error {}

// A receipt message alone is not payment evidence; the stock path is opt-in.
function applyVerifiedBoxReceipt(state, command, requestId, mutationId, now) {
  const proof = command.verifiedBoxPurchase;
  if (!proof || typeof proof !== 'object' || Array.isArray(proof)) throw new TypeError('verified box purchase is required');
  const { lotteryId, orderId, condition, quantity, unitCost } = proof;
  const receivedDate = commandDate(command, 'receivedDate');
  const resultDate = commandDate(command, 'resultDate');
  const purchaseDate = commandDate(proof, 'purchaseDate');
  const owner = lotteryOwnerIdentity(command.owner);
  const product = String(command.product || command.title || '').trim();
  const store = String(command.store || '').trim();
  if (!owner || !product || !store || !String(lotteryId || '').trim()
    || typeof orderId !== 'string' || !/^[A-Za-z0-9._:-]{1,120}$/.test(orderId)
    || !['シュリンクあり', 'シュリンクなし'].includes(condition)
    || !Number.isSafeInteger(quantity) || quantity <= 0
    || !Number.isSafeInteger(unitCost) || unitCost <= 0
    || !Number.isSafeInteger(unitCost * quantity) || purchaseDate > receivedDate || resultDate > receivedDate) {
    throw new TypeError('verified box purchase fields are incomplete');
  }
  const targets = state.lotteries.filter(row => row.id === lotteryId);
  const target = targets[0];
  if (targets.length !== 1 || !lotteryIdentity(target, command)
    || lotteryOwnerIdentity(target.owner) !== owner
    || String(target.resultDate || '').slice(0, 10) !== resultDate
    || lotteryProductIdentity(product) !== lotteryProductIdentity(target.title || target.product)
    || ![target.orderNumber, target.receiptOrderId].some(key => key === orderId)
    || (target.orderNumber && target.orderNumber !== orderId)
    || (target.receiptOrderId && target.receiptOrderId !== orderId)
    || (target.category && target.category !== 'BOX')
    || (target.quantity != null && Number(target.quantity) !== quantity)
    || !['当選', '購入済'].includes(target.status)
    || (target.receiptReportedDate && receivedDate > target.receiptReportedDate)
    || (target.receivedDate && target.receivedDate !== receivedDate)) {
    throw new VerifiedStockReceiptNeedsReview('verified order does not match one winning application');
  }
  if (state.lotteries.some(row => row !== target && norm(row.store) === norm(store)
      && [row.orderNumber, row.receiptOrderId].includes(orderId))) {
    throw new VerifiedStockReceiptNeedsReview('order is linked to multiple lottery records');
  }

  // An older unlinked purchase cannot be proved distinct just because it was
  // booked before delivery or used a different request ID. Do not create stock.
  const sameProduct = row => [row.productKey, row.product]
    .some(value => value && lotteryProductIdentity(value) === lotteryProductIdentity(product));
  const potential = row => row.sourceLotteryId === lotteryId
    || (row.orderNumber === orderId && norm(row.store) === norm(store))
    || (!row.sourceLotteryId && (!row.orderNumber || !row.store)
      && sameProduct(row) && (!row.store || norm(row.store) === norm(store)));
  if (state.transactions.some(row => row.type === 'purchase' && potential(row))
      || state.inventoryLots.some(potential)) throw new VerifiedStockReceiptNeedsReview('existing purchase or stock requires reconciliation');

  const applied = applyPurchase(state, { product, category:'BOX', condition:condition === 'シュリンクあり' ? 'あり' : condition, quantity, unitCost, date:purchaseDate, store }, requestId, mutationId);
  const next = applied.state;
  const item = next.lotteries.find(row => row.id === lotteryId);
  const tx = next.transactions.find(row => row.id === applied.transactionIds[0]);
  const lot = next.inventoryLots.find(row => row.sourceTransactionId === tx.id);
  Object.assign(tx, {sourceLotteryId:lotteryId, orderNumber:orderId});
  Object.assign(lot, {sourceLotteryId:lotteryId, acquiredAt:receivedDate});
  Object.assign(item, {status:'購入済', receiptStatus:'受取済み', receivedDate, updatedAt:new Date(now).toISOString()});
  appendAutomationRequest(next, 'chatLotteryReceiptIds', requestId, 500);
  validateState(next);
  return {...applied, lotteryIds:[lotteryId]};
}

export class DeliveryStatusNeedsReview extends Error {}

function receiptProductName(value) {
  return norm(value).replace(/^ポケモンカードゲームmega拡張パック/, '')
    .replace(/box$/, '').replace(/^[「『]+|[」』]+$/g, '');
}

// Owner-confirmed delivery can settle the schedule without touching spend or inventory.
function applyDeliveryStatus(state, command, requestId, mutationId, now) {
  const owner = lotteryOwnerIdentity(command.owner);
  const product = receiptProductName(command.title || command.product);
  const store = norm(command.store);
  const reported = commandDate(command, 'reportedDate');
  const received = command.receivedDate ? commandDate(command, 'receivedDate') : '';
  const result = command.resultDate ? commandDate(command, 'resultDate') : '';
  const latest = received || reported;
  if (command.receiptStatusOnly !== true || !['self', 'family'].includes(owner) || !product || !store
    || (received && received > reported) || (result && result > latest)
    || Object.hasOwn(command, 'verifiedBoxPurchase')) throw new TypeError('invalid delivery status report');

  const targets = state.lotteries.filter(item => {
    const targetOwner = lotteryOwnerIdentity(item.owner);
    const targetResult = String(item.resultDate || '').slice(0, 10);
    return receiptProductName(item.title || item.product) === product && norm(item.store) === store
      && (!targetOwner || targetOwner === owner) && (!targetResult || targetResult <= latest)
      && (!result || targetResult === result)
      && ['当選', '購入済'].includes(item.status);
  });
  const target = targets[0];
  if (targets.length !== 1 || !target?.id || state.lotteries.filter(item => item.id === target.id).length !== 1
    || lotteryOwnerIdentity(target.owner) !== owner
    || (target.category && target.category !== 'BOX')
    || (target.quantity != null && Number(target.quantity) !== 1)) {
    throw new DeliveryStatusNeedsReview('delivery does not match exactly one confirmed household BOX win');
  }
  const oldDate = String(target.receivedDate || '');
  const oldReport = String(target.receiptReportedDate || '');
  if ((oldDate && received && oldDate !== received) || (oldReport && received && received > oldReport)) {
    throw new DeliveryStatusNeedsReview('delivery date conflicts with previous evidence');
  }
  if (target.receiptStatus === '受取済み' && (oldDate || !received)) {
    return { state: clone(state), duplicate: true, mutationId, lotteryIds: [target.id] };
  }
  const next = clone(state);
  const item = next.lotteries.find(row => row.id === target.id);
  item.receiptStatus = '受取済み';
  item.receivedDate = received || oldDate;
  item.receiptReportedDate = oldReport || reported;
  item.updatedAt = new Date(now).toISOString();
  appendAutomationRequest(next, 'chatLotteryReceiptIds', requestId, 500);
  finishMutation(next, mutationId, []);
  return { state: next, duplicate: false, mutationId, lotteryIds: [item.id] };
}

function applyLotteryReceipt(state, command, requestId, mutationId, now) {
  const receivedDate = String(command.receivedDate || command.date || '');
  if (!isoDate(receivedDate)) throw new TypeError('receivedDate must be a valid YYYY-MM-DD date');
  const resultDate = command.resultDate ? commandDate(command, 'resultDate') : '';
  const matches = lotteryIdentityForResultDate(state, command, resultDate);
  if (matches.length !== 1) throw new Error(matches.length ? 'lottery receipt match is ambiguous' : 'lottery receipt target was not found');
  const current = matches[0];
  if (!['当選', '購入済'].includes(String(current.status || '')) && current.receiptStatus !== '受取済み') throw new Error('only a winning lottery can be received');
  if (current.receiptStatus === '受取済み') {
    if (String(current.receivedDate || '') !== receivedDate) throw new Error('lottery receipt date conflicts with the recorded receipt');
    return { state: clone(state), duplicate: true, mutationId, lotteryIds: [current.id] };
  }
  const next = clone(state);
  const item = next.lotteries.find((row) => row.id === current.id);
  item.status = '購入済';
  item.receiptStatus = '受取済み';
  item.receivedDate = receivedDate;
  item.updatedAt = new Date(now).toISOString();
  appendAutomationRequest(next, 'chatLotteryReceiptIds', requestId, 500);
  finishMutation(next, mutationId, []);
  return { state: next, duplicate: false, mutationId, lotteryIds: [item.id] };
}

function applyLotteryBulk(state, command, requestId, mutationId, now) {
  const dates = Array.isArray(command.resultDates) ? [...new Set(command.resultDates.map(String))] : [];
  const status = String(command.status || '');
  if (!dates.length || dates.some((date) => !isoDate(date)) || !['当選', '落選'].includes(status)) throw new TypeError('invalid lottery bulk fields');
  const targets = state.lotteries.filter((item) => dates.includes(String(item.resultDate || '').slice(0, 10)));
  if (!targets.length) throw new Error('lottery bulk targets were not found');
  if (targets.some((item) => item.status === '購入済' || item.receiptStatus === '受取済み')) throw new Error('bulk result includes a purchased or received lottery');
  const next = clone(state);
  let updated = 0;
  for (const item of next.lotteries.filter((row) => targets.some((target) => target.id === row.id))) {
    const before = JSON.stringify(item);
    item.status = status;
    if (status === '落選') { item.receiptStatus = '対象外'; item.receivedDate = ''; }
    else if (item.receiptStatus !== '受取済み') item.receiptStatus = '未受取';
    item.updatedAt = new Date(now).toISOString();
    if (JSON.stringify(item) !== before) updated++;
  }
  appendAutomationRequest(next, 'chatLotteryBulkIds', requestId, 200);
  finishMutation(next, mutationId, []);
  return { state: next, duplicate: false, mutationId, updated, matched: targets.length };
}

/** Pure V2 state transition for the first safe command set; it never performs I/O. */
export function applyChatCommand(currentState, command, { now = Date.now(), allowStockReceipt = false, allowStatusReceipt = false } = {}) {
  checkBase(currentState);
  if (!Number.isFinite(now) || now < 0) throw new TypeError('now must be a non-negative timestamp');
  if (!command || typeof command !== 'object' || Array.isArray(command)) throw new TypeError('command must be an object');
  const { requestId, type, mutationId } = requestParts(command);
  if (type === 'lottery-receipt' && Object.hasOwn(command, 'verifiedBoxPurchase') && !allowStockReceipt) {
    throw new VerifiedStockReceiptNeedsReview('verified stock receipt is not enabled on this host');
  }
  if (type === 'lottery-receipt' && Object.hasOwn(command, 'receiptStatusOnly')) {
    if (!allowStatusReceipt) throw new DeliveryStatusNeedsReview('delivery status report requires the configured intake');
    if (priorMutation(currentState, mutationId)) return { state: clone(currentState), duplicate: true, mutationId };
    return applyDeliveryStatus(currentState, command, requestId, mutationId, now);
  }
  if (priorMutation(currentState, mutationId)) return { state: clone(currentState), duplicate: true, mutationId };
  if (['lottery', 'lottery-result-exact'].includes(type) && Object.hasOwn(command, 'livePocketKey')) {
    return applyLivePocketLottery(currentState, command, mutationId, now);
  }
  // Recheck against the latest snapshot in the worker. A second source
  // may have settled after preview, including during a CAS retry.
  if (['purchase','sale','open-box','open-packs','remove-shrink'].includes(type)) {
    const mobile = requestId.startsWith('mobile:');
    const historyType = type.startsWith('open-') ? 'opening' : type === 'remove-shrink' ? 'condition-change' : type;
    const category = type === 'open-packs' || command.category === 'PACK' ? 'パック'
      : type === 'open-box' || type === 'remove-shrink' ? 'BOX' : command.category;
    const store = norm(command.store || command.soldTo);
    const similar = currentState.transactions.some(t =>
      (mobile || String(t.requestId || '').startsWith('mobile:')) &&
      !(type === 'purchase' && command.pickupId && t.pickupId && t.pickupId !== command.pickupId) &&
      t.type === historyType && t.date === command.date && t.category === category &&
      norm(t.product || t.productKey) === norm(command.product) && Number(t.quantity) === Number(command.quantity) &&
      (!store || !norm(t.store || t.soldTo) || norm(t.store || t.soldTo) === store));
    if (similar && !(mobile && command.separateReport === true)) {
      throw Object.assign(new TypeError('ambiguous matching report'), { reasonCode:'report-match' });
    }
  }
  switch (type) {
    case 'purchase': return applyPurchase(currentState, command, requestId, mutationId, now);
    case 'inventory-count': return applyInventoryCount(currentState, command, requestId, mutationId);
    case 'sale': return applySale(currentState, command, requestId, mutationId);
    case 'remove-shrink': return removeShrink(currentState, command, requestId, mutationId);
    case 'open-box': return applyBoxOpening(currentState, command, requestId, mutationId);
    case 'sale-aggregate': return applyAggregateSale(currentState, command, requestId, mutationId);
    case 'open-packs': return applyOpening(currentState, command, requestId, mutationId);
    case 'lottery': return applyLottery(currentState, command, requestId, mutationId, now);
    case 'lottery-result-exact': return applyLotteryResult(currentState, command, requestId, mutationId, now);
    case 'lottery-receipt': return Object.hasOwn(command, 'verifiedBoxPurchase')
      ? applyVerifiedBoxReceipt(currentState, command, requestId, mutationId, now)
      : applyLotteryReceipt(currentState, command, requestId, mutationId, now);
    case 'lottery-bulk': return applyLotteryBulk(currentState, command, requestId, mutationId, now);
    default: throw new Error(`command type ${type || '(empty)'} is not implemented; manual review required`);
  }
}
