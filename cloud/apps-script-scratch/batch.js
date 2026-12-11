const LAST_ROW = 1001;
const MAX_ROWS = 3;
const SOFT_BUDGET_MS = 20_000;
const countFor = new Map([
  ['v2-applied','applied'], ['duplicate','duplicate'], ['review','review'],
  ['skipped','skipped'], ['waiting-for-purchase','waiting']
]);

// A window, not a cursor. Revisiting it is intentional: a prior receipt may
// have committed, or a later purchase may now unblock an earlier opening.
export function runScratchWindow(first, makeProcessor, now = Date.now) {
  if (!Number.isSafeInteger(first) || first < 2 || first > LAST_ROW) return {status:'invalid-scratch-row'};
  const start = now();
  const counts = {applied:0, duplicate:0, review:0, skipped:0, waiting:0};
  const result = status => ({status, counts});
  try {
    if (!Number.isSafeInteger(start) || start < 0) return result('clock-unverified');
    const process = makeProcessor();
    for (let row = first; row <= LAST_ROW && row < first + MAX_ROWS; row++) {
      const instant = now();
      if (!Number.isSafeInteger(instant) || instant < start) return result('clock-unverified');
      if (instant - start >= SOFT_BUDGET_MS) return result('budget-reached');
      const outcome = process(row);
      if (outcome === 'busy') return result('busy');
      const key = countFor.get(outcome);
      if (!key) return result('stopped-unverified');
      counts[key]++;
    }
    return result('window-checked');
  } catch {
    // The response may have been lost after commit. Don't retry inline, don't
    // report that nothing changed, and never move to another window on error.
    return result('stopped-unverified');
  }
}
