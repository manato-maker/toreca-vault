import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyV2 } from '../../v2/core.js';
import { applyChatCommand } from '../src/v2-command.js';
import { inspect, saleKeys, summarizeSale } from '../scripts/read-staging-sale.js';

const sale = { type: 'sale-aggregate', product: 'Test lot', category: 'カード',
  totalPrice: 1500, store: 'Test Shop', date: '2026-01-12', requestId: 'test-one',
  breakdown: [{ product: 'Test Card', amountYen: 1500 }] };
const ids = ['a'.repeat(64), 'b'.repeat(64)];
const [base, exact] = saleKeys(sale);

test('exact sale matches and same-total-only candidates are reported separately', () => {
  const { state } = applyChatCommand(emptyV2(), sale);
  const other = { ...state.transactions[0], breakdown: [{ product: 'Other', amountYen: 1500 }] };
  assert.deepEqual(summarizeSale({ ...state, transactions: [...state.transactions, other] }, ids, base, exact),
    { byId: 0, byAudit: 0, full: 1, possible: 1 });
});

const wrap = x => x === null ? { nullValue: null } :
  Array.isArray(x) ? { arrayValue: { values: x.map(wrap) } } :
  typeof x === 'object' ? { mapValue: { fields: wrapFields(x) } } :
  typeof x === 'number' ? { integerValue: String(x) } :
  typeof x === 'boolean' ? { booleanValue: x } : { stringValue: x };
const wrapFields = x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, wrap(v)]));
const stamp = '2026-01-12T00:00:00.000001Z';

test('owner probe reads only fixed staging documents and uses a queue status mask', async () => {
  const { state } = applyChatCommand(emptyV2(), sale);
  const calls = [];
  const fetcher = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, method: init.method, redirect: init.redirect, body });
    const [name] = body.documents;
    const row = calls.length === 1 ? { found: { name, fields: wrapFields({
      schemaVersion: 2, revision: state.revision, payload: state }) } } : { missing: name };
    return { ok: true, json: async () => [{ readTime: stamp, ...row }] };
  };
  const r = await inspect({ ids, base, exact, token: 'test-token', fetcher });
  assert.equal(r.full, 1);
  assert.deepEqual(r.statuses, ['missing', 'missing']);
  assert.equal(calls.length, 3);
  assert.ok(calls.every(c => c.method === 'POST' && c.redirect === 'error' &&
    c.url.startsWith('https://firestore.googleapis.com/') && c.url.endsWith('/documents:batchGet')));
  assert.ok(calls[0].body.documents[0].endsWith('/torecaVaultStaging/canonical'));
  assert.equal(calls[1].body.readTime, stamp);
  assert.deepEqual(calls[2].body.mask, { fieldPaths: ['status'] });
});

test('denied reads do not look like an empty sale or queue', async () => {
  await assert.rejects(inspect({ ids, base, exact, token: 'test-token',
    fetcher: async () => ({ status: 403 }) }), /read permission unavailable/);
});
