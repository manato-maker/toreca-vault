import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { renderDashboard } from '../src/dashboard-view.js';
import { createIapVerifier } from '../src/dashboard-auth.js';
import { createDashboardServer } from '../src/dashboard-server.js';

const SNAPSHOT = {
  schemaVersion: 2,
  inventoryLots: [
    { id: 'lot1', product: '<img src=x onerror=alert(1)>', category: 'BOX',
      quantity: 2, unitCost: 7200, acquiredAt: '2026-11-12' },
    { id: 'lot2', product: 'カードA', category: 'カード',
      quantity: 1, unitCost: 1000, acquiredAt: '2026-11-13' }
  ],
  marketQuotes: [{ lotId: 'lot1', price: 9900, source: '参考' }],
  transactions: [{ id: 'tx1', type: 'sale', product: '売却品', quantity: 1,
    price: 15000, fee: 500, acquisitionCost: 9000, date: '2026-11-12' }],
  lotteries: [{ id: 'a', title: '抽選A', resultDate: '2026-11-20', deadline: '2026-11-18' }]
};
const CURRENT = { payload: SNAPSHOT, revision: 2925, lastMutationId: 'm1' };

async function withDashboard(store, verifier, run) {
  const server = createDashboardServer({ store, verifyIap: verifier, now: () => new Date('2026-11-13T04:00:00Z') });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try { await run('http://127.0.0.1:' + server.address().port); }
  finally { await new Promise(resolve => server.close(resolve)); }
}
test('dashboard escapes product names and shows read-only stock, calendar and profit', () => {
  const html = renderDashboard(SNAPSHOT, 2925, '2026-11', new Date('2026-11-13T04:00:00Z'));
  assert.match(html, /資産ダッシュボード/);
  assert.match(html, /予定カレンダー/);
  assert.match(html, /在庫一覧/);
  assert.match(html, /確定売却益/);
  assert.match(html, /5,500/);
  assert.match(html, /11\/20/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(html, /<img src=x onerror=alert\(1\)>/);
  assert.match(html, /相場未取得/);
  assert.match(html, /定価・購入原価は買取価格に代用していません/);
  assert.match(html, /在庫の参考評価額/);
  assert.match(html, /買取相場未取得/);
});
test('aggregate sale history shows its breakdown without requiring per-card inventory', () => {
  const sample = {
    ...SNAPSHOT,
    inventoryLots: [],
    transactions: [{
      id: 'aggregate-sale', type: 'sale', saleMode: 'aggregate',
      product: '神の支配 開封シングルまとめ売り', category: 'カード',
      quantity: 1, price: 4600, total: 4600, fee: 0,
      acquisitionCost: null, date: '2026-11-22', store: 'トレカボム大阪日本橋',
      breakdown: [
        { product: 'シャムロック聖 通常版描きおろしパラレル', amountYen: 3000 },
        { product: 'キリンガム聖 レアパラレル', amountYen: 500 },
        { product: 'その他SR・Rまとめ', amountYen: 1100 }
      ]
    }]
  };
  const html = renderDashboard(sample, 10, '2026-11', new Date('2026-11-22T04:00:00Z'), 'sale');
  assert.match(html, /売却 · [¥￥]4,600/);
  assert.match(html, /内訳:/);
  assert.match(html, /シャムロック聖 通常版描きおろしパラレル [¥￥]3,000/);
  assert.match(html, /キリンガム聖 レアパラレル [¥￥]500/);
  assert.match(html, /その他SR・Rまとめ [¥￥]1,100/);
  assert.match(html, /原価未確認/);
  assert.doesNotMatch(html, /確定利益/);
});

test('invalid month falls back to current JST calendar and does not inject HTML', () => {
  const html = renderDashboard(SNAPSHOT, 1, '2026-11"><script>', new Date('2026-11-13T04:00:00Z'));
  assert.match(html, /2026年11月/);
  assert.doesNotMatch(html, /<script>/);
});
test('read-only dashboard denies access unless signed IAP assertion passes', async () => {
  let reads = 0, verifierCalls = 0;
  const store = { async read() { reads++; return CURRENT; } };
  await withDashboard(store, async () => { verifierCalls++; return false; }, async base => {
    const noAssertion = await fetch(base + '/app');
    assert.equal(noAssertion.status, 401);
    const rejected = await fetch(base + '/app', { headers: { 'x-goog-iap-jwt-assertion': 'bad' } });
    assert.equal(rejected.status, 403);
    assert.equal(reads, 0);
    assert.equal(verifierCalls, 1);
    const post = await fetch(base + '/app', { method: 'POST' });
    assert.equal(post.status, 405);
    const unknown = await fetch(base + '/api/v2');
    assert.equal(unknown.status, 404);
  });
});
test('authorized HTML response is noncacheable and does not expose API token', async () => {
  await withDashboard({ async read() { return CURRENT; } }, async () => true, async base => {
    const response = await fetch(base + '/app?month=2026-11', { headers: { 'x-goog-iap-jwt-assertion': 'signed-token' } });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    assert.match(response.headers.get('cache-control'), /no-store/);
    assert.match(response.headers.get('content-security-policy'), /default-src 'none'/);
    const html = await response.text();
    assert.match(html, /Toreca Vault/);
    assert.doesNotMatch(html, /TV2_API_TOKEN/);
  });
});
test('empty canonical fails closed without exposing storage internals', async () => {
  await withDashboard({ async read() { return null; } }, async () => true, async base => {
    const response = await fetch(base + '/', { headers: { 'x-goog-iap-jwt-assertion': 'signed' } });
    assert.equal(response.status, 503);
    assert.match(await response.text(), /not initialized/);
  });
});
test('IAP verifier requires correct email and cryptographically verified token', async () => {
  let verifyCalls = 0, keyCalls = 0;
  const oauthClient = {
    async getIapPublicKeys() { keyCalls++; return { pubkeys: { key1: 'fake public key' } }; },
    async verifySignedJwtWithCertsAsync(assertion, keys, aud, issuers) {
      verifyCalls++;
      assert.deepEqual(keys, { key1: 'fake public key' });
      assert.equal(aud, '/projects/123456789012/locations/asia-northeast1/services/toreca-vault-ui-staging');
      assert.deepEqual(issuers, ['https://cloud.google.com/iap']);
      return { getPayload: () => ({ sub: 'verified-user', email: assertion.includes('other') ? 'other@example.com' : 'user@example.com' }) };
    }
  };
  const verifier = createIapVerifier({
    audience: '/projects/123456789012/locations/asia-northeast1/services/toreca-vault-ui-staging',
    allowedEmails: 'User@Example.com',
    oauthClient
  });
  const header = Buffer.from(JSON.stringify({ alg: 'ES256', kid: 'key1' })).toString('base64url');
  const req = token => ({ headers: { 'x-goog-iap-jwt-assertion': token } });
  assert.equal(await verifier(req(header + '.payload.signature')), true);
  assert.equal(await verifier(req(header + '.other.signature')), false);
  assert.equal(keyCalls, 1);
  assert.equal(verifyCalls, 2);
  assert.equal(await verifier(req(Buffer.from('{"alg":"none"}').toString('base64url') + '.payload.signature')), false);
  assert.equal(verifyCalls, 2);
  assert.equal(await verifier({ headers: {} }), false);
});
test('IAP verifier rejects missing allowlist or audience at startup', () => {
  assert.throws(() => createIapVerifier({ audience: '', allowedEmails: 'user@example.com' }), /audience/);
  assert.throws(() => createIapVerifier({ audience: '/projects/1/locations/asia-northeast1/services/app', allowedEmails: '' }), /ALLOWED_EMAILS/);
});

test('sales filter lists every older sale even when mixed overview contains only purchases', () => {
  const manyPurchases = Array.from({length: 20}, (_, n) => ({
    id: 'p' + n, type: 'purchase', product: '新しい購入品' + n,
    date: '2026-11-12', quantity: 1, price: 100
  }));
  const oldSale = {
    id: 'old-sale', type: 'sale', product: '過去の売却商品',
    date: '2026-01-01', quantity: 2, price: 9000, fee: 1000, acquisitionCost: 12000
  };
  const sample = { ...SNAPSHOT, transactions: [...manyPurchases, oldSale] };
  const overview = renderDashboard(sample, 10, '2026-11', new Date('2026-11-13T04:00:00Z'));
  assert.match(overview, /21件中 直近12件/);
  assert.doesNotMatch(overview, /過去の売却商品/);
  assert.match(overview, /売却 1/);
  assert.match(overview, /type=sale#history/);

  const sales = renderDashboard(sample, 10, '2026-11', new Date('2026-11-13T04:00:00Z'), 'sale');
  assert.match(sales, /1件すべて/);
  assert.match(sales, /過去の売却商品/);
  assert.match(sales, /売却 · ￥17,000|売却 · ¥17,000/);
  assert.match(sales, /確定利益 [¥￥]5,000/);
  assert.doesNotMatch(sales, /新しい購入品/);
});
test('history filters only accept known types and escape transaction descriptions', () => {
  const sample = {
    ...SNAPSHOT,
    transactions: [
      { type: 'opening', id: 'o1', product: '<svg/onload=alert(1)>', quantity: 1, price: 0, date: '2026-11-10' },
      { type: 'sale', id: 's1', product: '利益原価未確認', quantity: 1, price: 100, acquisitionCost: null, date: '2026-11-11' }
    ]
  };
  const opening = renderDashboard(sample, 10, '2026-11', new Date('2026-11-13T04:00:00Z'), 'opening');
  assert.match(opening, /&lt;svg\/onload=alert\(1\)&gt;/);
  assert.doesNotMatch(opening, /<svg\/onload/);
  assert.doesNotMatch(opening, /利益原価未確認/);
  const sale = renderDashboard(sample, 10, '2026-11', new Date('2026-11-13T04:00:00Z'), 'sale');
  assert.match(sale, /原価未確認/);
  const unknown = renderDashboard(sample, 10, '2026-11', new Date('2026-11-13T04:00:00Z'), 'sale"><script>');
  assert.match(unknown, /すべて 2/);
  assert.doesNotMatch(unknown, /<script>/);
});
test('signed IAP request can safely view older sales through GET history filter', async () => {
  const record = { ...CURRENT, payload: {
    ...SNAPSHOT, transactions: [
      ...Array.from({ length: 15 }, (_, n) => ({
        id: 'p' + n, type: 'purchase', product: 'recent ' + n,
        date: '2026-11-12', quantity: 1, price: 50
      })),
      { id: 's1', type: 'sale', product: 'historic sale', date: '2026-05-01', quantity: 1,
        price: 5000, acquisitionCost: 3000, fee: 0 }
    ]
  }};
  let reads = 0;
  await withDashboard({ async read() { reads++; return record; } }, async () => true, async base => {
    const response = await fetch(base + '/app?type=sale', { headers: { 'x-goog-iap-jwt-assertion': 'signed' } });
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /historic sale/);
    assert.doesNotMatch(html, /recent 0/);
    assert.equal(reads, 1);
  });
});


test('handover links point to the live private Google Doc and validate document IDs', () => {
  const validId = 'synthetic-handover-document-id-123456';
  const html = renderDashboard(SNAPSHOT, 2925, '2026-11', new Date('2026-11-13T04:00:00Z'), 'all', validId);
  assert.match(html, /Chat \/ Work 共通/);
  assert.match(html, /引き継ぎをダウンロード/);
  assert.match(html, new RegExp('docs\\.google\\.com/document/d/' + validId + '/export\\?format=txt'));
  assert.match(html, /href="#handover"/);
  assert.doesNotMatch(html, /APIトークン/);
  const unsafe = renderDashboard(SNAPSHOT, 2925, '2026-11', new Date('2026-11-13T04:00:00Z'), 'all', 'evil"><script>alert(1)</script>');
  assert.doesNotMatch(unsafe, /id="handover"/);
  assert.doesNotMatch(unsafe, /<script>alert/);
  const absent = renderDashboard(SNAPSHOT, 2925);
  assert.doesNotMatch(absent, /id="handover"/);
});
test('handover links require the same verified IAP identity as the dashboard', async () => {
  const docId = 'synthetic-handover-document-id-123456';
  const server = createDashboardServer({
    store: { async read() { return CURRENT; } },
    verifyIap: async request => request.headers['x-goog-iap-jwt-assertion'] === 'accepted',
    handoverDocId: docId
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const base = 'http://127.0.0.1:' + server.address().port;
    const bad = await fetch(base + '/app');
    assert.equal(bad.status, 401);
    const forbidden = await fetch(base + '/app', { headers: { 'x-goog-iap-jwt-assertion': 'bad' } });
    assert.equal(forbidden.status, 403);
    const ok = await fetch(base + '/app', { headers: { 'x-goog-iap-jwt-assertion': 'accepted' } });
    assert.equal(ok.status, 200);
    assert.match(await ok.text(), /引き継ぎをダウンロード/);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});


test('staging dashboard deploy script enforces request-based low-cost private settings', () => {
  const shell = readFileSync(new URL('../scripts/deploy-dashboard-staging.sh', import.meta.url), 'utf8');
  for (const flag of [
    '--no-allow-unauthenticated', '--min-instances=0', '--max-instances=1',
    '--cpu=1', '--memory=512Mi', '--cpu-throttling',
    '--concurrency=40', '--timeout=30s'
  ]) {
    assert.ok(shell.includes(flag), 'missing safeguard: ' + flag);
  }
  assert.ok(shell.includes('toreca-vault-ui-staging'));
  assert.ok(shell.includes('roles/datastore.viewer'));
  assert.ok(shell.includes('IAP'));
});


test('free-tier staging audit parses as Python without running cloud commands', (t) => {
  const file = fileURLToPath(new URL('../scripts/audit-free-tier-staging.py', import.meta.url));
  const py = spawnSync('python3', ['-c',
    'import ast, pathlib, sys; ast.parse(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))',
    file], { encoding: 'utf8', timeout: 5000 });
  if (py.error?.code === 'ENOENT') return t.skip('Python not installed in this environment');
  assert.equal(py.status, 0, py.stderr);
  const source = readFileSync(file, 'utf8');
  for (const command of ['run("projects", "describe"', 'run("run", "services", "describe"',
    'run("firestore", "databases", "list")', 'run("scheduler", "jobs", "list"']) {
    assert.ok(source.includes(command), 'missing audit read: ' + command);
  }
  assert.doesNotMatch(source, /subprocess\.run\(\s*\["gcloud",\s*"(?:run|firestore|scheduler)",\s*"(?:deploy|update|delete|create|jobs run)"/);
});


test('inventory count history is labeled as a non-monetary stock adjustment', () => {
  const sample = {
    ...SNAPSHOT,
    transactions: [{
      id: 'owner-count-1', type: 'inventory-count', product: '現物棚卸',
      category: 'パック', quantity: 43, price: null, total: null,
      date: '2026-11-28', store: '現物棚卸'
    }]
  };
  const html = renderDashboard(sample, 12, '2026-11',
    new Date('2026-11-28T04:00:00Z'), 'inventory-count');
  const historyMoney = html.match(/<div class="history-money">([\s\S]*?)<\/div>/)?.[1] || '';
  assert.match(historyMoney, /棚卸/);
  assert.doesNotMatch(historyMoney, /[¥￥]/);
});

test('the existing dashboard renders identically after a synthetic sheet storage round trip', () => {
  // Model text-cell transport only. Do not imply Apps Script auth, navigation,
  // request locking or a live data copy has been tested here.
  const source = Buffer.from(JSON.stringify(CURRENT.payload), 'utf8');
  const cells = source.toString('base64').match(/.{1,30000}/g);
  const restored = Buffer.from(cells.join(''), 'base64');
  assert.deepEqual(restored, source);
  const render = snapshot => renderDashboard(snapshot, CURRENT.revision, '2026-11', new Date('2026-11-13T04:00:00Z'));
  const html = render(JSON.parse(restored.toString('utf8')));
  assert.equal(html, render(CURRENT.payload));
  for (const section of ['資産ダッシュボード', '在庫一覧', '予定カレンダー', '取引履歴']) assert.ok(html.includes(section));
});

test('calendar opens announced dates first and does not mistake deadlines, invalid or past dates for pending results', () => {
  const sample = {
    ...SNAPSHOT,
    lotteries: [
      { id:'1', title:'試験A', store:'試験店', status:'応募済', receiptStatus:'対象外', resultDate:'2026-11-21', resultDates:['2026-11-21'], deadline:'2026-11-10', receiveDeadline:'2026-11-25' },
      { id:'2', title:'試験A', store:'試験店', status:'落選', resultDate:'2026-11-21' },
      { id:'3', title:'過去未確認', resultDate:'2026-11-11', status:'応募済' },
      { id:'4', title:'日付なし抽選', resultDate:'2026-11-31' },
      { id:'5', title:'応募前抽選', resultDate:'2026-11-22', status:'応募前' }
    ]
  };
  const html = renderDashboard(sample, 1, '2026-11', new Date('2026-11-13T04:00:00Z'), 'all', '', { calendarOnly:true });
  const upcoming = html.split('これから発表</h4>')[1].split('結果確認・過去の発表')[0];
  assert.match(upcoming, /11\/21.*試験A.*試験店.*発表予定/);
  assert.equal((upcoming.match(/試験A/g) || []).length, 1);
  assert.doesNotMatch(upcoming, /落選|過去未確認|応募前抽選/);
  assert.match(upcoming, /当選時の受取期限 <time datetime="2026-11-25">2026\/11\/25/);
  assert.match(html, /試験A.*落選/);
  assert.match(html, /過去未確認.*結果未確認/);
  assert.doesNotMatch(html, /日付なし抽選/);
  assert.match(html, /応募締切・発表日未登録の受取期限.*11\/10/);
  assert.match(html, /date=2026-11-25#event-list[^>]+予定なし/);
});

test('the mobile calendar entry point links the entire date cell, includes every selected-day item, and never shows unrelated sections', async () => {
  const store = { async read() { return { ...CURRENT, payload:{ ...CURRENT.payload, lotteries:[
    ...Array.from({length:36}, (_, i) => ({ id:String(i), title:'同日商品'+i+'番', store:'架空店', resultDate:'2026-11-23', status:'応募済' })),
    {id:'other', title:'別日の商品', store:'別店舗', resultDate:'2026-11-25'},
    {id:'purchase', title:'同日の購入期限', store:'架空店', receiveDeadline:'2026-11-23'}
  ]} }; } };
  await withDashboard(store, async () => true, async base => {
    const headers = {'x-goog-iap-jwt-assertion':'synthetic'};
    const res = await fetch(base + '/app?view=calendar&month=2026-11&date=2026-11-23', {headers});
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /class="day is-selected" href="\/app\?view=calendar&amp;month=2026-11&amp;date=2026-11-23#event-list"[^>]+aria-current="date"/);
    assert.match(html, /date=2026-11-24#event-list[^>]+予定なし/);
    assert.match(html, /同日商品0番/);
    assert.match(html, /同日商品35番/);
    assert.match(html, /同日の購入期限/);
    assert.doesNotMatch(html, /別日の商品|<section[^>]+id="(?:history|inventory)"/);
    assert.match(html, /view=calendar&amp;month=2026-12#calendar/);
    const empty = await fetch(base + '/app?view=calendar&month=2026-11&date=2026-11-24', {headers});
    assert.match(await empty.text(), /2026\/11\/24 の予定.*発表日が登録された抽選はありません/);
    const invalid = await fetch(base + '/app?view=calendar&month=2026-11&date=2026-11-31', {headers});
    assert.match(await invalid.text(), /2026-11 の予定/);
  });
});

test('pickup stays with the announced result across months, not on a second calendar day', async () => {
  const lotteries = [
    {id:'won', title:'模擬当選', store:'架空店', status:'当選', resultDate:'2026-11-30',
      resultDates:['2026-11-29','2026-11-30','2026-12-01'], receiveDeadline:'2026-12-03'},
    {id:'lost', title:'模擬落選', store:'架空店', status:'落選', resultDate:'2026-11-30',
      receiveDeadline:'2026-12-04'},
    {id:'other', title:'模擬当選', store:'別の架空店', status:'当選', resultDate:'2026-11-30',
      receiveDeadline:'2026-12-05'},
    {id:'no-date', title:'模擬・発表日未登録', store:'架空店', status:'当選', resultDate:'2026-11-31',
      receiveDeadline:'2026-12-06'},
    {id:'staggered', title:'複数回の発表', store:'架空店', status:'応募済',
      resultDates:['2026-11-28',{date:'2026-11-29'}], receiveDeadline:'2026-12-07'}
  ];
  const original = structuredClone(lotteries);
  const store = { async read() { return { ...CURRENT, payload:{ ...CURRENT.payload, lotteries } }; } };
  await withDashboard(store, async () => true, async base => {
    const headers = {'x-goog-iap-jwt-assertion':'synthetic'};
    const page = async d => (await fetch(base + '/app?view=calendar&month=' + d.slice(0,7) + '&date=' + d,{headers})).text();
    const result = await page('2026-11-30');
    assert.match(result, /模擬当選<small>架空店<\/small>.*?datetime="2026-12-03"/);
    assert.match(result, /模擬当選<small>別の架空店<\/small>.*?datetime="2026-12-05"/);
    assert.match(result, /模擬落選.*?落選/);
    assert.doesNotMatch(result, /datetime="2026-12-04"/);
    const duplicate = await page('2026-12-03');
    assert.match(duplicate, /date=2026-12-03#event-list[^>]+予定なし/);
    assert.doesNotMatch(duplicate, /模擬当選/);
    assert.match(await page('2026-12-06'), /発表日未登録.*模擬・発表日未登録/);
    assert.doesNotMatch(await page('2026-11-28'), /datetime="2026-12-07"/);
    assert.match(await page('2026-11-29'), /当選時の受取期限 <time datetime="2026-12-07"/);
  });
  assert.deepEqual(lotteries,original);
});
