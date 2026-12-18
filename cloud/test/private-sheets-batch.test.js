import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runScratchWindow } from '../apps-script-scratch/batch.js';

test('scratch window is bounded, leaves waiting work retryable, and only reports counts', () => {
  const order = [];
  const result = runScratchWindow(98, () => row => {
    order.push(row);
    return ['waiting-for-purchase','v2-applied','duplicate'][row-98];
  }, () => 99);
  assert.deepEqual(order,[98,99,100]);
  assert.deepEqual(result,{status:'window-checked',counts:{applied:1,duplicate:1,review:0,skipped:0,waiting:1}});
  assert.equal(runScratchWindow(1,() => assert.fail()).status,'invalid-scratch-row');
  assert.equal(runScratchWindow(1001,() => row => {
    assert.equal(row,1001);
    return 'skipped';
  },() => 0).counts.skipped,1);
});

test('budget, contention, and uncertain responses stop before any later row', () => {
  let time = -10_000;
  const visited = [];
  const process = row => { visited.push(row); return 'review'; };
  const budget = runScratchWindow(8,() => process,() => time += 10_000);
  assert.equal(budget.status,'budget-reached');
  assert.deepEqual(visited,[8]);
  assert.equal(budget.counts.review,1);
  assert.equal(runScratchWindow(8,() => row => {
    assert.equal(row,8);
    return 'busy';
  },() => 0).status,'busy');
  const stopped = runScratchWindow(8,() => row => {
    if(row === 8) return 'v2-applied';
    if(row === 9) throw new Error('response lost after possible commit');
    assert.fail('must not visit a later row');
  },() => 0);
  assert.equal(stopped.status,'stopped-unverified');
  assert.equal(stopped.counts.applied,1);
});
