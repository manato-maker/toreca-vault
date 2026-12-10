import { createHash } from 'node:crypto';
import { parseBackupArtifact } from './backup-artifact.js';
import { privateSheetsSnapshotCellCount } from './private-sheets-workbook.js';

const SHA256 = /^[0-9a-f]{64}$/;
const digest = input => createHash('sha256').update(input).digest('hex');

// This checks only snapshot portability, never grants restore or live replay.
// The comparison evidence must come independently of the candidate artifact.
export function inspectPrivateSheetsSnapshot(source, { revision, payloadHash } = {}) {
  if (!Number.isSafeInteger(revision) || revision < 0 ||
      typeof payloadHash !== 'string' || !SHA256.test(payloadHash)) {
    return { status:'independent-reference-required', liveWrite:false };
  }
  let artifact, verification;
  try { ({ artifact, verification } = parseBackupArtifact(source)); }
  catch { return { status:'backup-unverified', liveWrite:false }; }
  if (verification.revision < revision) return { status:'backup-stale', liveWrite:false };
  if (verification.revision > revision) return { status:'reference-stale', liveWrite:false };
  if (verification.payloadHash !== payloadHash) return { status:'revision-content-mismatch', liveWrite:false };

  const blockers = [];
  if (artifact.payload.marketQuotes.length) blockers.push('host-quote-support');
  try { privateSheetsSnapshotCellCount(artifact.payload, digest); }
  catch { blockers.push('snapshot-sheet-capacity'); }

  return {
    status:blockers.length ? 'snapshot-matched-host-incompatible' : 'snapshot-matched',
    counts:verification.counts, blockers,
    // A V2 payload alone cannot establish which surviving intake IDs are safe
    // to replay; the separately authoritative receipt/queue map is required.
    intakeReplay:'receipt-reconciliation-required',
    liveWrite:false
  };
}
