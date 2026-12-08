import { pathToFileURL } from 'node:url';
import { createFirestoreStore } from '../src/firestore-store.js';

export function inspectSale(record, query) {
  const { requestIds, date, store, total } = query;
  if (!Array.isArray(requestIds) || !requestIds.length ||
      !requestIds.every(id => typeof id === 'string' && /^[A-Za-z0-9._:-]{1,120}$/.test(id)) ||
      typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      typeof store !== 'string' || !store.trim() || !Number.isSafeInteger(total) || total <= 0) {
    throw new Error('Invalid sale lookup');
  }
  if (!Array.isArray(record?.payload?.transactions) || !Number.isSafeInteger(record.revision)) {
    throw new Error('Canonical snapshot unavailable');
  }
  const ids = new Set(requestIds);
  const saleIds = new Set(requestIds.map(id => 'chat-sale-' + id));
  let matched = 0, conflicting = 0, otherCandidates = 0;
  for (const tx of record.payload.transactions) {
    if (tx.type !== 'sale') continue;
    const linked = ids.has(tx.requestId) || saleIds.has(tx.id);
    const sameDetails = tx.date === date && (tx.store || tx.soldTo) === store && tx.total === total;
    if (linked && sameDetails) matched++;
    else if (linked) conflicting++;
    else if (sameDetails) otherCandidates++;
  }
  return { revision: record.revision, matched, conflicting, otherCandidates };
}

async function main() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  const query = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (process.env.FIRESTORE_EMULATOR_HOST) throw new Error('Live read requires staging');
  const { Firestore } = await import('@google-cloud/firestore');
  const db = new Firestore({ projectId: 'project-8ff0bbc4-675d-4596-a8a' });
  try {
    const store = createFirestoreStore(db, 'torecaVaultStaging/canonical');
    console.log(JSON.stringify(inspectSale(await store.read(), query)));
  } finally {
    await db.terminate();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => { console.error('Sale readback unavailable. No registration result verified.'); process.exitCode = 1; });
}
