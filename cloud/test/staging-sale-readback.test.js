import assert from 'node:assert/strict';
import test from 'node:test';
import { inspectSale } from '../scripts/check-staging-sale.js';

const query = { requestIds: ['memo', 'aggregate'], date: '2026-01-01', store: 'Test', total: 100 };
const sale = { type: 'sale', date: query.date, store: query.store, total: query.total };
test('sale readback distinguishes linked rows, conflicts and unlinked candidates', () => {
  const transactions = [
    { ...sale, requestId: 'aggregate', id: 'chat-sale-aggregate' },
    { ...sale, id: 'chat-sale-memo' },
    { ...sale, requestId: 'memo', total: 99 },
    { ...sale, requestId: 'different' },
    { ...sale, type: 'purchase', requestId: 'memo' }
  ];
  const inspect = rows => inspectSale({ revision: 10, payload: { transactions: rows } }, query);
  assert.deepEqual(inspect(transactions), { revision: 10, matched: 2, conflicting: 1, otherCandidates: 1 });
  assert.deepEqual(inspect([]), { revision: 10, matched: 0, conflicting: 0, otherCandidates: 0 });
  assert.throws(() => inspectSale(null, query));
});
