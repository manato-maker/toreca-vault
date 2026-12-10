import { inspectPrivateSheetsReceipts } from '../src/private-sheets-reconcile.js';

async function main() {
  // A single bounded private JSON envelope from stdin, no cloud client and no
  // files written. Keep both the original input and any output private.
  const chunks = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size > 16_000_000) throw new Error('input exceeds dry-run limit');
    chunks.push(chunk);
  }
  const { backup, reference, evidence } = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  const result = inspectPrivateSheetsReceipts(JSON.stringify(backup), reference, evidence);
  process.stdout.write(JSON.stringify(result) + '\n');
  if (result.status !== 'dry-run-only' || result.counts.unknown || result.counts.conflict) process.exitCode = 1;
}

main().catch(() => {
  process.stderr.write('Could not read receipt evidence. No changes made.\n');
  process.exitCode = 1;
});
