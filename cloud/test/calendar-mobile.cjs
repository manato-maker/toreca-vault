const assert = require('node:assert/strict');
const { test } = require('node:test');
const { chromium } = require('playwright-core');

test('touch navigation keeps a cross-year pickup deadline on the announcement', async t => {
  const { createDashboardServer } = await import('../src/dashboard-server.js');
  const snapshot = { schemaVersion: 2, inventoryLots: [], transactions: [], lotteries: [{
    product: 'テスト商品', store: 'テスト店舗', resultDate: '2026-12-30',
    receiveDeadline: '2027-01-02', status: '当選'
  }] };
  const server = createDashboardServer({
    store: { read: async () => ({ revision: 1, payload: snapshot }) },
    verifyIap: async () => true
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });

  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 393, height: 800 }, isMobile: true, hasTouch: true,
    extraHTTPHeaders: { 'x-goog-iap-jwt-assertion': 'synthetic-test' }
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/app?view=calendar&month=2026-12');
  async function tapDate(day) {
    await page.getByLabel(day + ' の予定を表示', { exact: true }).tap();
    await page.waitForURL(url => url.searchParams.get('date') === day && url.hash === '#event-list');
    await page.locator('.day.is-selected[aria-current="date"]').waitFor();
    assert.equal(await page.locator('#history').count(), 0);
  }
  await tapDate('2026-12-30');
  const rows = page.locator('.event');
  assert.equal(await rows.count(), 1);
  const description = await rows.innerText();
  for (const field of ['2026-12-30', '当選発表日', 'テスト商品', 'テスト店舗', '受取期限 2027-01-02']) {
    assert.ok(description.includes(field), field);
  }
  await page.getByLabel('翌月', { exact: true }).tap();
  await tapDate('2027-01-02');
  assert.equal(await rows.count(), 0);
  assert.ok(await page.getByText('この日に登録済み予定はありません。', { exact: true }).isVisible());
});
