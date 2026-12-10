import { createHash } from 'node:crypto';
import { lotteryBusinessEventKey } from './lottery-business-key.js';

export function createLotteryBusinessEventKey(input) {
  return lotteryBusinessEventKey(input, value => createHash('sha256').update(value).digest('hex'));
}
