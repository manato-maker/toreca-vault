import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { createFirestoreStore } from '../src/firestore-store.js';

const project = 'project-8ff0bbc4-675d-4596-a8a';
const database = 'projects/' + project + '/databases/(default)';
const canonical = 'torecaVaultStaging/canonical';
const queue = 'torecaVaultV2/commandQueue/commands/';
const hashPattern = /^[a-f0-9]{64}$/;
const digest = value => createHash('sha256').update(value).digest('hex');
const normalize = value => typeof value === 'string'
  ? value.normalize('NFKC').toLocaleLowerCase('ja').replace(/[\s\u3000]/g, '') : '';
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const blocked = 'invalid Firestore response';

function value(item) {
  assert(item && Object.keys(item).length === 1, blocked);
  if ('nullValue' in item) return null;
  if ('stringValue' in item) return item.stringValue;
  if ('booleanValue' in item) return item.booleanValue;
  if ('integerValue' in item || 'doubleValue' in item) {
    const n = Number(item.integerValue ?? item.doubleValue);
    assert(Number.isFinite(n) && (!('integerValue' in item) || Number.isSafeInteger(n)), blocked);
    return n;
  }
  if ('arrayValue' in item) return (item.arrayValue.values ?? []).map(value);
  if ('mapValue' in item) return fields(item.mapValue.fields);
  throw new Error(blocked);
}

const fields = (items = {}) => Object.fromEntries(Object.entries(items).map(([key, v]) => [key, value(v)]));

export function saleKeys(row) {
  const store = normalize(row.store || row.soldTo);
  const total = Number(row.total ?? row.totalPrice ?? row.saleTotalYen);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(row.date ?? '') || !store || !Number.isSafeInteger(total) || total <= 0) return [];
  const base = [row.date, store, total];
  const source = Array.isArray(row.breakdown) ? row.breakdown : [];
  const items = source.map(x => [normalize(x?.product), Number(x?.amountYen ?? x?.saleAmountYen)]);
  const valid = items.length > 0 && items.every(([p, v]) => p && Number.isSafeInteger(v) && v >= 0)
    && items.reduce((n, [, v]) => n + v, 0) === total;
  return [digest(JSON.stringify(base)),
    ...(valid ? [digest(JSON.stringify([...base, items.map(x => JSON.stringify(x)).sort()]))] : [])];
}

export function summarizeSale(payload, ids, base, exact) {
  const sales = payload.transactions.filter(row => row.type === 'sale');
  const byId = sales.filter(row => ids.includes(digest(String(row.requestId ?? '')))).length;
  const byAudit = payload.auditLog.filter(row => {
    const match = /^chat:[^:]+:(.+)$/.exec(row.mutationId ?? '');
    return match && ids.includes(digest(match[1]));
  }).length;
  let full = 0, possible = 0;
  for (const row of sales) {
    const [reference, detail] = saleKeys(row);
    if (detail === exact) full++;
    else if (reference === base) possible++;
  }
  return { byId, byAudit, full, possible };
}

export async function inspect({ ids, base, exact, token, fetcher = fetch }) {
  assert(ids.length === 2 && new Set(ids).size === 2
    && [...ids, base, exact].every(x => hashPattern.test(x)), 'fingerprints invalid');
  assert(/^[A-Za-z0-9._~-]+$/.test(token), 'Cloud Shell sign-in unavailable');
  let stamp;
  let reads = 0;
  async function get(path, mask) {
    assert(path === canonical || /^torecaVaultStaging\/canonical\/segments\/[A-Za-z0-9_-]{1,140}$/.test(path)
      || (path.startsWith(queue) && ids.includes(path.slice(queue.length))), 'outside staging read scope');
    assert(++reads <= 405, 'staging read limit reached');
    const doc = database + '/documents/' + path;
    const reply = await fetcher('https://firestore.googleapis.com/v1/' + database + '/documents:batchGet', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20000),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ documents: [doc], ...(stamp ? { readTime: stamp } : {}),
        ...(mask ? { mask: { fieldPaths: mask } } : {}) })
    });
    if (reply.status === 401 || reply.status === 403) throw new Error('Firestore read permission unavailable');
    assert(reply.ok, 'Firestore read failed');
    const rows = await reply.json();
    assert(Array.isArray(rows) && rows.length === 1, blocked);
    const row = rows[0];
    assert(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,6})?Z$/.test(row.readTime ?? '')
      && (!stamp || stamp === row.readTime), 'inconsistent Firestore read time');
    stamp = row.readTime;
    if (row.missing === doc) return { id: path.split('/').at(-1), exists: false };
    assert(row.found?.name === doc, blocked);
    return { id: path.split('/').at(-1), exists: true, data: () => fields(row.found.fields) };
  }
  const store = createFirestoreStore({ doc: path => path,
    runTransaction: reader => reader({ get }) }, canonical);
  const current = await store.read();
  assert(current && Number.isSafeInteger(current.revision), 'staging snapshot unavailable');
  const result = summarizeSale(current.payload, ids, base, exact);
  const statuses = [];
  for (const id of ids) {
    const entry = await get(queue + id, ['status']);
    const status = entry.exists ? entry.data().status : 'missing';
    statuses.push(['missing', 'pending', 'processing', 'done', 'review'].includes(status) ? status : 'unknown');
  }
  return { revision: current.revision, ...result, statuses };
}

async function main() {
  const [base, exact, ...ids] = process.argv.slice(2);
  assert(ids.length === 2 && [base, exact, ...ids].every(x => hashPattern.test(x)), 'fingerprints invalid');
  const gcloud = (...args) => execFileSync('gcloud', args, {
    timeout: 20000, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']
  }).trim();
  assert(gcloud('projects', 'describe', project, '--format=value(projectNumber)') === '235108293761',
    'staging project did not match');
  const result = await inspect({ base, exact, ids, token: gcloud('auth', 'print-access-token', '--quiet') });
  console.log('TV-SALE READ-ONLY revision=' + result.revision + ' by-id=' + result.byId
    + ' audit=' + result.byAudit + ' full=' + result.full + ' possible=' + result.possible
    + ' queue=' + result.statuses.join(','));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => {
    const known = ['Firestore read permission unavailable','staging project did not match','staging snapshot unavailable',
      'Firestore read failed','fingerprints invalid','inconsistent Firestore read time'];
    console.error('TV-SALE BLOCKED: ' + (known.includes(error?.message) ? error.message : 'read or sign-in failed'));
    process.exitCode = 2;
  });
}
