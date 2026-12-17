const ALLOWED_TYPES = new Set([
  'purchase', 'sale', 'inventory-count', 'lottery', 'lottery-bulk', 'open-packs', 'open-box', 'remove-shrink', 'sale-aggregate',
  'lottery-result-exact', 'lottery-receipt', 'pokemoncenter-spouse-result',
  'repair-receipt-sale'
]);
const MAX_COMMAND_BYTES = 20_000;
// Match Node's UTF-8 byte count without Buffer or TextEncoder.
export function utf8Length(value) {
  let bytes = 0;
  for (const character of value) {
    const code = character.codePointAt(0);
    bytes += code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4;
  }
  return bytes;
}

export function validateQueueCommand(requestId, command) {
  if (typeof requestId !== 'string' || !requestId.trim() || requestId.length > 200) {
    throw new TypeError('requestId must be a non-empty string of at most 200 characters');
  }
  if (!command || typeof command !== 'object' || Array.isArray(command)) {
    throw new TypeError('command must be an object');
  }
  if (String(command.requestId || '').trim() !== requestId.trim()) {
    throw new TypeError('requestId does not match command');
  }
  if (!ALLOWED_TYPES.has(String(command.type || ''))) {
    throw Object.assign(new TypeError('unsupported command type'), { reasonCode: 'unsupported-command-type' });
  }
  const bytes = utf8Length(JSON.stringify(command));
  if (bytes > MAX_COMMAND_BYTES) {
    throw Object.assign(new RangeError('command exceeds the 20000-byte limit'), { reasonCode: 'command-too-large' });
  }
}

