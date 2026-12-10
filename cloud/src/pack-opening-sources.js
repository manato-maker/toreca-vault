const REQUEST_ID = /^[A-Za-z0-9._:-]{1,120}$/;
const MAX_SOURCES = 20;

/** Shared bounded source parsing for the queue check and inventory application. */
export function packOpeningSourceIds(command) {
  const single = command?.sourcePurchaseRequestId;
  const list = command?.sourcePurchaseRequestIds;
  if (single == null && list == null) return [];
  if (single != null && list != null) throw new TypeError('pack opening must use one source selector');
  const ids = list ?? [single];
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > MAX_SOURCES
    || ids.some(id => typeof id !== 'string' || !REQUEST_ID.test(id))) {
    throw new TypeError('pack opening source IDs are invalid');
  }
  if (new Set(ids).size !== ids.length) throw new TypeError('pack opening source IDs are duplicated');
  if (ids.includes(command.requestId)) throw new TypeError('pack opening cannot reference itself');
  return ids;
}
