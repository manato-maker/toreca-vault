import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { verifyApprovedInput } from '../scripts/android-reconcile-staging-sale.js';

const input = JSON.stringify({requestHash:'a'.repeat(64),sourceHash:'b'.repeat(64),snapshot:{rowNumber:60}});
const hash = x => createHash('sha256').update(x).digest('hex');
test('private input is bound to exact bytes and cannot be replaced after approval', () => {
  assert.equal(verifyApprovedInput(input,hash(input)).snapshot.rowNumber,60);
  assert.throws(() => verifyApprovedInput(input.replace('60','61'),hash(input)),/did not match/);
});
test('invalid fingerprints and oversized input are rejected before cloud calls', () => {
  const invalid=JSON.stringify({requestHash:'not a hash',sourceHash:'b'.repeat(64)});
  assert.throws(()=>verifyApprovedInput(invalid,hash(invalid)),/did not match/);
  const large=' '.repeat(16385);
  assert.throws(()=>verifyApprovedInput(large,hash(large)),/did not match/);
});
