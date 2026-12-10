import { constants } from 'node:fs';
import { open } from 'node:fs/promises';
import { MAX_BACKUP_ARTIFACT_BYTES } from '../src/backup-artifact.js';
import { inspectPrivateSheetsSnapshot } from '../src/private-sheets-preflight.js';

async function main([source, ...unexpected]) {
  // The independently verified reference is supplied via stdin, never argv.
  // Nothing private (file path, digests, record fields) is echoed to stdout.
  if (!source || unexpected.length) throw new Error('one local file required');
  const parts = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size > 256) throw new Error('reference too large');
    parts.push(chunk);
  }
  const reference = JSON.parse(Buffer.concat(parts).toString('utf8'));
  const file = await open(source, constants.O_RDONLY | constants.O_NONBLOCK);
  let bytes;
  try {
    if (!(await file.stat()).isFile()) throw new Error('regular file required');
    const buffer = Buffer.alloc(MAX_BACKUP_ARTIFACT_BYTES + 1);
    let length = 0;
    while (length < buffer.length) {
      const { bytesRead } = await file.read(buffer, length, buffer.length - length, length);
      if (!bytesRead) break;
      length += bytesRead;
    }
    bytes = buffer.subarray(0, length);
  } finally { await file.close(); }
  const result = inspectPrivateSheetsSnapshot(bytes, reference);
  process.stdout.write(JSON.stringify(result) + '\n');
  if (result.status !== 'snapshot-matched') process.exitCode = 1;
}

main(process.argv.slice(2)).catch(() => {
  process.stderr.write('Snapshot preflight could not read the local backup or independent reference. No changes made.\n');
  process.exitCode = 1;
});
