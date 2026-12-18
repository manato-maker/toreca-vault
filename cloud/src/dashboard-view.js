import { buybackForLot, buybackOffersForLot, buybackSourceUrl, buybackTimestamp } from './buyback-quotes.js';
import { ownerSingleReportedOffersForLot } from './owner-single-buyback-view.js';

const yen = typeof Intl === 'object' ? new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY', maximumFractionDigits: 0 }) : null;

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}
function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}
function known(value) {
  return value !== '' && value !== null && value !== undefined && Number.isFinite(Number(value));
}
function money(value) {
  if (yen) return yen.format(num(value));
  const n = num(value);
  return (n < 0 ? '-' : '') + '￥' + String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
function date(value) {
  const s = String(value || '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}
function category(lot) {
  return ['BOX', 'パック', 'カード'].includes(lot.category) ? lot.category : 'その他';
}
const RESULT_KIND = '結果発表';
const MONTH = /^20\d{2}-(0[1-9]|1[0-2])$/;
const FINAL_RESULT = new Set(['当選','落選','購入済']);
function calendarDate(value) {
  const day = String(value || '');
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(day)) return '';
  const parsed = new Date(day + 'T00:00:00Z');
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0,10) === day ? day : '';
}
function eventsFor(lotteries) {
  const events = [];
  for (const lottery of lotteries) {
    if (!lottery || typeof lottery !== 'object') continue;
    const label = String(lottery.title || lottery.product || '品名未登録');
    const store = String(lottery.store || '').trim();
    const status = String(lottery.status || '').trim();
    const primary = calendarDate(lottery.resultDate);
    const additional = Array.isArray(lottery.resultDates)
      ? lottery.resultDates.map(result => calendarDate(typeof result === 'string' ? result : result?.date)) : [];
    // An explicitly confirmed result supersedes tentative announcement dates.
    // Deduplicate dates only within this application, never across applications.
    const announcements = primary && FINAL_RESULT.has(status) ? [primary]
      : [...new Set([primary, ...additional].filter(Boolean))].sort();
    const deadline = calendarDate(lottery.deadline);
    if (deadline) events.push({ date:deadline, kind:'応募締切', label, store, status });
    const received = lottery.receiptStatus === '受取済み' && status !== '落選';
    const receivedDate = received ? calendarDate(lottery.receivedDate) : '';
    const pickup = status === '落選' || received ? '' : calendarDate(lottery.receiveDeadline);
    const finalDate = announcements[announcements.length - 1];
    for (const day of announcements) {
      events.push({ date:day, kind:RESULT_KIND, label, store, status,
        pickupDeadline:day === finalDate ? pickup : '', received, receivedDate,
        ...(lottery.source === 'livepocket' && lottery.receiptStatus === '未受取' ? { pickupId:lottery.id } : {}),
        source:lottery.source, purchaseDeadline: status !== '落選' && !received ? calendarDate(lottery.purchaseDeadline) : '',
        announcementEnd: status === '応募済' || lottery.source === 'livepocket' ? calendarDate(lottery.resultDateEnd) : '',
        announcementOpenEnded: (status === '応募済' || lottery.source === 'livepocket') && lottery.resultDateOpenEnded === 'yes',
        saleStart: status !== '落選' && !received ? calendarDate(lottery.saleStart) : '',
        saleEnd: status !== '落選' && !received ? calendarDate(lottery.saleEnd) : '' });
    }
    // A known deadline is still actionable if the announcement date is absent.
    // Never invent an announcement date or put the same pickup on a second day.
    if (pickup && lottery.source !== 'livepocket' && !announcements.length) events.push({ date:pickup, kind:'受取期限（発表日未登録）', label, store, status });
  }
  return events.sort((a,b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind));
}
const SCRIPT_APP_URL = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{12,200}\/(?:exec|dev)$/;
export function isScratchWebAppUrl(url) {
  return typeof url === 'string' && SCRIPT_APP_URL.test(url);
}
function calendarLink(base, month, selected = '', anchor = 'calendar') {
  return base + '?view=calendar&amp;month=' + esc(month) +
    (selected ? '&amp;date=' + esc(selected) : '') + '#' + anchor;
}
function calendar(month, events, today, selected, app, external) {
  const parts = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month);
  const current = parts ? month : today.slice(0, 7);
  const [year, m] = current.split('-').map(Number);
  const start = new Date(Date.UTC(year, m - 1, 1));
  const offset = start.getUTCDay();
  const days = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const byDate = new Map();
  for (const event of events) byDate.set(event.date, (byDate.get(event.date) || 0) + 1);
  const grid = [];
  for (let i = 0; i < Math.ceil((offset + days) / 7) * 7; i++) {
    const day = i - offset + 1;
    if (day < 1 || day > days) { grid.push('<span class="day muted"></span>'); continue; }
    const d = current + '-' + String(day).padStart(2, '0');
    const count = byDate.get(d) || 0;
    const outcomes = events.filter(e=>e.date===d && e.kind===RESULT_KIND);
    const badges = ['当選','落選'].map(value=>{
      const n = outcomes.filter(e=>e.status===value).length;
      if(!n)return '';
      return '<b class="day-result" data-result="'+value+'">'+(count===1?value:value[0]+n)+'</b>';
    }).join('');
    const label = d.replace(/-/g, '/') + (count ? ' 予定' + count + '件' : ' 予定なし');
    grid.push('<a class="day' + (today === d ? ' is-today' : '') + (selected === d ? ' is-selected' : '') +
      '" href="' + calendarLink(app, current, d, 'event-list') + '"' + external + ' aria-label="' + esc(label) + '"' +
      (selected === d ? ' aria-current="date"' : '') + '><span>' + day + '</span>' +
      (count ? '<small>' + (count > 9 ? '9+' : count) + '件</small>' : '') + badges + '</a>');
  }
  const prev = new Date(Date.UTC(year, m - 2, 1)).toISOString().slice(0, 7);
  const next = new Date(Date.UTC(year, m, 1)).toISOString().slice(0, 7);
  return '<div class="calendar-head"><a aria-label="前月" href="' + calendarLink(app, prev) + '"' + external + '>‹</a><strong>' + esc(year) + '年' + esc(m) + '月</strong><a aria-label="翌月" href="' + calendarLink(app, next) + '"' + external + '>›</a></div>' +
    '<div class="calendar-grid">' + ['日','月','火','水','木','金','土'].map((s,i) => '<span class="weekday w'+i+'">' + s + '</span>').join('') +
    grid.join('') + '</div>';
}
function inventoryCard(lot, picked, offers = [], singleOffers = []) {
  const n = num(lot.quantity);
  const c = category(lot);
  const rawProductName = String(lot.product || lot.productKey || '商品名未設定');
  const displayProductName = /スタートデッキ100/.test(rawProductName)
    && !/白箱|詰め合わせ|カートン/i.test(rawProductName)
    ? rawProductName + '（単品パッケージ）' : rawProductName;
  const active = picked.status === 'current';
  const topSingle = singleOffers.reduce((best, q) => !best || q.price > best.price ? q : best, null);
  const unverifiedPrice = topSingle?.price ?? null;
  const priceLabel = active ? money(picked.price) + '（出典確認済み）'
    : unverifiedPrice !== null ? money(unverifiedPrice) + '（参考価格）' : '買取相場未取得';
  // Do not promote stale historical prices (such as legacy carton ¥42,000) to the main stock row.
  const shop = active && picked.quote ? String(picked.quote.sourceStore || picked.quote.source || '') : '';
  const quoteDate = active ? buybackTimestamp(picked.quote) : '';
  const sourceUrl = active ? buybackSourceUrl(picked.quote) : '';
  const source = active ? '出典確認済みの買取価格'
    : unverifiedPrice !== null ? '参考価格・出典未確認（買取保証なし）' : '買取相場確認待ち';
  const evidence = shop ? ' · ' + esc(shop) + (quoteDate ? ' (' + esc(quoteDate) + ')' : '') : '';
  const link = sourceUrl ? ' <a class="quote-link" href="' + esc(sourceUrl) + '" target="_blank" rel="noopener noreferrer">元投稿</a>' : '';
  const shopOffers = offers.length
    ? '<div class="shop-offers" aria-label="店舗別の有効な参考買取価格">' +
      offers.slice(0, 4).map(q => {
        const url = buybackSourceUrl(q);
        const shopName = esc(q.sourceStore || q.source || '店舗');
        const value = esc(money(q.buybackYen ?? q.price));
        const reference = url ? ' <a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">出典</a>' : '';
        return '<span class="shop-offer">' + shopName + ' ' + value + reference + '</span>';
      }).join('') + '</div>' : '';
  return '<div class="stock-row"><div class="stock-main"><div class="stock-name">' + esc(displayProductName) +
    '</div><div class="stock-meta"><span class="pill">' + esc(c) + '</span>' + (lot.condition ? '<span>' + esc(lot.condition) + '</span>' : '') +
    (lot.set ? '<span>' + esc(lot.set) + '</span>' : '') +
    (lot.acquiredAt ? '<span>' + esc(date(lot.acquiredAt)) + '</span>' : '') + '</div>' + shopOffers + '</div>' +
    '<div class="stock-money"><b>' + esc(n) + '点</b><span>' + esc(priceLabel) + ' / 点</span><small>' + source + evidence + link +
    (known(lot.unitCost) ? ' · 原価 ' + esc(money(lot.unitCost)) : ' · 原価未設定') + '</small></div></div>';
}

export function renderDashboard(snapshot, revision, monthOverride = '', now = new Date(), historyType = 'all', handoverDocId = '', { reporting = false, calendarOnly = false, selectedDate = '', webAppUrl = '' } = {}) {
  if (webAppUrl && !isScratchWebAppUrl(webAppUrl)) throw new Error('invalid scratch web app URL');
  const app = webAppUrl ? esc(webAppUrl) : '/app';
  const external = webAppUrl ? ' target="_top"' : '';
  const previewLabel = webAppUrl ? '非公開試作 · 模擬データのみ' : 'Toreca Vault staging';
  if (!snapshot || Number(snapshot.schemaVersion) !== 2) throw new Error('invalid snapshot');
  const lots = Array.isArray(snapshot.inventoryLots) ? snapshot.inventoryLots.filter(l => num(l?.quantity) > 0) : [];
  const transactions = Array.isArray(snapshot.transactions) ? snapshot.transactions : [];
  const lotteries = Array.isArray(snapshot.lotteries) ? snapshot.lotteries : [];
  const quotes = Array.isArray(snapshot.marketQuotes) ? snapshot.marketQuotes : [];
  let cost = 0, buybackTotal = 0, verifiedBuybackTotal = 0, verifiedPriceCount = 0, comparableBuyback = 0, comparableCost = 0, pricedCount = 0;
  let noPrice = 0, unknownCost = 0, comparableQuantity = 0;
  let singleReportedTotal = 0, singleReportedCount = 0;
  const singleByLot = new Map();
  const categoryTotals = { 'BOX': 0, 'パック': 0, 'カード': 0 };
  const pickedByLot = new Map();
  const offersByLot = new Map();
  for (const lot of lots) {
    const quantity = num(lot.quantity), kind = category(lot);
    categoryTotals[kind] = (categoryTotals[kind] || 0) + quantity;
    if (known(lot.unitCost)) cost += num(lot.unitCost) * quantity;
    else unknownCost += quantity;
    const picked = buybackForLot(quotes, lot, now);
    pickedByLot.set(lot, picked);
    offersByLot.set(lot, buybackOffersForLot(quotes, lot, now));
    const singleOffers = ownerSingleReportedOffersForLot(quotes,lot,now);
    singleByLot.set(lot,singleOffers);
    const maxSingle = singleOffers.length ? Math.max(...singleOffers.map(q => q.price)) : null;
    if(maxSingle!==null){
      singleReportedTotal += maxSingle * quantity;
      singleReportedCount += quantity;
    }
    let referencePrice = null;
    if (picked.status === 'current') {
      referencePrice = picked.price;
      buybackTotal += picked.price * quantity;
      verifiedBuybackTotal += picked.price * quantity;
      verifiedPriceCount += quantity;
    } else if (maxSingle !== null) {
      referencePrice = maxSingle;
      buybackTotal += referencePrice * quantity;
    } else noPrice += quantity;
    if (referencePrice !== null) {
      pricedCount += quantity;
      if (known(lot.unitCost)) {
        comparableBuyback += referencePrice * quantity;
        comparableCost += num(lot.unitCost) * quantity;
        comparableQuantity += quantity;
      }
    }
  }
  const sales = transactions.filter(t => t.type === 'sale');
  const settled = t => known(t.acquisitionCost) && known(t.fee) && known(t.price);
  const knownSales = sales.filter(settled);
  const grossSales = sales.reduce((sum,t) => sum + (known(t.total) ? num(t.total) : num(t.price) * num(t.quantity)), 0);
  const realized = knownSales.reduce((sum, t) => sum + num(t.price) * num(t.quantity) - num(t.fee) - num(t.acquisitionCost), 0);
  const stockQty = lots.reduce((n, lot) => n + num(lot.quantity), 0);
  const partiallyPriced = pricedCount < stockQty;
  const today = new Date(now.getTime() + 9 * 3600000).toISOString().slice(0,10);
  const requestedDate = calendarDate(selectedDate);
  const month = MONTH.test(monthOverride) ? monthOverride : requestedDate.slice(0,7) || today.slice(0,7);
  const selected = requestedDate.startsWith(month + '-') ? requestedDate : '';
  const events = eventsFor(lotteries);
  const monthEvents = events.filter(e => e.date.startsWith(month + '-'));
  const relevantEvents = selected ? monthEvents.filter(e => e.date === selected) : monthEvents;
  // Keep the overview short; category-specific views must not hide older sales.
  const types = ['all', 'purchase', 'sale', 'opening', 'inventory-count'];
  const selectedType = types.includes(historyType) ? historyType : 'all';
  const sorted = [...transactions].sort((a,b) =>
    String(b.date || '').localeCompare(String(a.date || '')) ||
    String(b.id || '').localeCompare(String(a.id || '')));
  const visibleTransactions = selectedType === 'all'
    ? sorted.slice(0, 12)
    : sorted.filter(t => t.type === selectedType);
  const counts = Object.fromEntries(types.map(type => [
    type, type === 'all' ? transactions.length : transactions.filter(t => t.type === type).length
  ]));
  const historyFilters = '<nav class="history-filters" aria-label="取引履歴の絞り込み">' +
    [['all','すべて'], ['purchase','購入'], ['sale','売却'], ['opening','開封'], ['inventory-count','棚卸']]
      .map(([type,label]) => '<a class="history-filter' + (selectedType === type ? ' selected' : '') +
        '" href="' + app + '?month=' + month + (webAppUrl ? '&amp;type=' : '&type=') + type + '#history"' + external +
        (selectedType === type ? ' aria-current="page"' : '') + '>' +
        label + ' ' + counts[type] + '</a>').join('') + '</nav>';
  const historyCountLabel = selectedType === 'all'
    ? counts.all + '件中 直近' + visibleTransactions.length + '件'
    : counts[selectedType] + '件すべて';
  const metric = (name, value, sub) => '<div class="metric"><div>' + esc(name) + '</div><strong>' + esc(value) + '</strong><small>' + esc(sub) + '</small></div>';
  const rows = [...lots].sort((a,b) => String(b.acquiredAt || '').localeCompare(String(a.acquiredAt || '')));
  const inventoryGroups = [['BOX', 'BOX'], ['パック', 'パック'], ['カード', 'カード']]
    .map(([key, label]) => {
      const items = rows.filter(l => category(l) === key);
      const amount = items.reduce((sum,l) => sum + num(l.quantity), 0);
      return {key,label,items,amount};
    });
  const stockFilters = '<nav class="stock-filters" aria-label="在庫カテゴリー">' +
    inventoryGroups.map(g => '<a href="#stock-' + (g.key === 'BOX' ? 'box' : g.key === 'パック' ? 'pack' : 'card') +
      '" class="stock-filter">' + esc(g.label) + ' ' + esc(g.amount) + '点</a>').join('') + '</nav>';
  const householdSummary = items => {
    const groups = new Map();
    for (const lot of items) {
      const product = String(lot.product || lot.productKey || '商品名未設定');
      const condition = String(lot.condition || '').replace(/^シュリンク/,'');
      const id = JSON.stringify([product.normalize('NFKC').toLowerCase().replace(/\s+/g,''), condition, lot.set || '']);
      const group = groups.get(id) || { product, condition, set:lot.set, quantity:0 };
      group.quantity += num(lot.quantity);
      groups.set(id,group);
    }
    return '<details><summary>世帯合計（商品・状態別）</summary>' + [...groups.values()].map(item =>
      '<p>' + esc([item.product,item.set,item.condition].filter(Boolean).join(' · ')) +
      '　<strong>' + esc(item.quantity) + '点</strong></p>').join('') + '</details>';
  };
  const stockCategoryRows = inventoryGroups.map(g => {
    const anchor = g.key === 'BOX' ? 'box' : g.key === 'パック' ? 'pack' : 'card';
    return '<section class="stock-category" id="stock-' + anchor + '">' +
      '<h3>' + esc(g.label) + '<small>' + esc(g.amount) + '点 · ' + esc(g.items.length) + 'ロット</small></h3>' +
      (g.items.length ? householdSummary(g.items) + g.items.map(l => inventoryCard(l, pickedByLot.get(l), offersByLot.get(l), singleByLot.get(l))).join('')
        : '<p class="empty">このカテゴリーの在庫はありません。</p>') +
      '</section>';
  }).join('');
  const pickupLink = (id,status) => reporting && status === '当選' && /^livepocket-[a-f0-9]{64}$/.test(id)
    ? '<small><a href="/app/report?pickup=' + id + '">受取を報告 · ' + id.slice(-6) + '</a></small>' : '';
  const renderEvent = e => {
    const isResult = e.kind === RESULT_KIND;
    const status = !isResult ? '' : e.received
      ? '受取済み' + (e.receivedDate ? ' ' + e.receivedDate.replace(/-/g, '/') : '（日付未確認）')
      : FINAL_RESULT.has(e.status) ? e.status
      : e.status === '応募前' ? '応募前' : e.source === 'livepocket' ? '応募済・結果未確認' : e.date >= today ? '発表予定' : '結果未確認';
    return '<div class="event"><time class="event-date" datetime="' + esc(e.date) + '">' + esc(e.date.slice(5).replace('-', '/')) +
      '</time><span class="event-kind">' + esc(e.kind) + '</span><span class="event-description">' +
      esc(e.label) + '<small>' + esc(e.store || '店舗未登録') + '</small>' +
      (status ? '<small data-result="' + esc(e.status) + '" class="event-status">' + (e.received && e.status==='当選'?'当選 · ':'') + esc(status) + '</small>' : '') +
      (e.announcementEnd || e.announcementOpenEnded
        ? '<small>発表期間 ' + esc(e.date.slice(5).replace('-', '/')) + '〜' +
          (e.announcementEnd ? esc(e.announcementEnd.slice(5).replace('-', '/')) : '（終了日未定）') + '</small>' : '') +
      (e.saleStart && e.saleEnd ? '<small>' + (e.status === '当選' ? '販売期間 ' : '当選時の販売期間 ') +
        esc(e.saleStart.slice(5).replace('-', '/')) + (e.saleStart !== e.saleEnd ? '〜' + esc(e.saleEnd.slice(5).replace('-', '/')) : '') +
        '</small>' : '') +
      (e.purchaseDeadline ? '<small>購入期限 ' + esc(e.purchaseDeadline) + '</small>' : '') +
      (e.pickupDeadline ? '<small class="event-pickup">' +
        (FINAL_RESULT.has(e.status) ? '受取期限 ' : '当選時の受取期限 ') + '<time datetime="' + esc(e.pickupDeadline) + '">' +
        esc(e.pickupDeadline.replace(/-/g, '/')) + '</time></small>' : '') + pickupLink(e.pickupId,e.status) + '</span></div>';
  };
  const resultEvents = relevantEvents.filter(e => e.kind === RESULT_KIND);
  const otherEvents = relevantEvents.filter(e => e.kind !== RESULT_KIND);
  const isUpcoming = e => (e.date >= today || e.announcementEnd >= today || e.announcementOpenEnded) && !FINAL_RESULT.has(e.status) && e.status !== '応募前';
  const unscheduled = selected ? [] : lotteries.filter(lottery => lottery.source === 'livepocket' &&
    !calendarDate(lottery.resultDate));
  const upcoming = resultEvents.filter(isUpcoming);
  const laterCheck = resultEvents.filter(e => !isUpcoming(e));
  const eventGroup = (label, group) => group.length
    ? '<h4 class="event-group">' + esc(label) + '</h4>' + group.map(renderEvent).join('') : '';
  const calendarPanel = '<section class="panel" id="calendar"><div class="panel-top"><h2>予定カレンダー</h2>' +
    '<span class="minor">発表日・受取期限</span></div>' + calendar(month,monthEvents,today,selected,app,external) +
    '<div id="event-list" class="event-list"><h2>' + esc(selected ? selected.replace(/-/g,'/') : month) + ' の予定</h2>' +
    (selected ? '<a class="minor calendar-all" href="' + calendarLink(app,month,'','event-list') + '"' + external + '>月全体の予定を見る</a>' : '') +
    '<h3>抽選結果の発表日</h3>' +
    (resultEvents.length ? eventGroup('これから発表', upcoming) + eventGroup('結果確認・過去の発表', laterCheck)
      : '<p class="empty">発表日が登録された抽選はありません。</p>') +
    (unscheduled.length ? '<h4 class="event-group">発表日未定</h4>' + unscheduled.map(lottery =>
      '<p class="event-description">' + esc(lottery.title) + '<small>' + esc(lottery.store) + '</small>' +
      '<small data-result="' + esc(lottery.status) + '" class="event-status">' + esc(lottery.status) + (lottery.announcementHint ? ' · ' + esc(lottery.announcementHint) : '') + '</small>' +
      (lottery.receiptStatus === '受取済み' ? '<small>受取済み ' + esc(lottery.receivedDate) + '</small>' :
        lottery.source === 'livepocket' && lottery.receiptStatus === '未受取' ? pickupLink(lottery.id,lottery.status) : '') +
      (lottery.notifiedDate ? '<small>結果通知 ' + esc(lottery.notifiedDate) + '</small>' : '') +
      (lottery.status === '落選' || lottery.receiptStatus === '受取済み' ? '' :
        (lottery.saleStart ? '<small>販売期間 ' + esc(lottery.saleStart) + '〜' + esc(lottery.saleEnd) + '</small>' : '') +
        (lottery.purchaseDeadline ? '<small>購入期限 ' + esc(lottery.purchaseDeadline) + '</small>' : '') +
        (lottery.receiveDeadline ? '<small>受取期限 ' + esc(lottery.receiveDeadline) + '</small>' : '')) + '</p>'
    ).join('') : '') +
    '<h3 class="other-events">応募締切・発表日未登録の受取期限</h3>' +
    (otherEvents.length ? otherEvents.map(renderEvent).join('') : '<p class="empty">登録された締切・期限はありません。</p>') +
    '</div></section>';
  const transactionRows = visibleTransactions.length ? visibleTransactions.map(t => {
    const breakdown = Array.isArray(t.breakdown) ? t.breakdown.slice(0, 8).map(item => {
      const name = String(item?.product || '').trim();
      const amount = Number(item?.amountYen);
      return name && Number.isSafeInteger(amount) && amount >= 0 ? name + ' ' + money(amount) : '';
    }).filter(Boolean).join(' · ') : '';
    const kind = t.type === 'condition-change' ? 'シュリンク除去（未開封）' : t.type === 'sale' ? '売却' : t.type === 'purchase' ? '購入' : t.type === 'opening' ? '開封' : '棚卸';
    const amount = t.type === 'inventory-count' || t.type === 'condition-change' ? null : t.type === 'sale'
      ? num(t.price) * num(t.quantity) - num(t.fee)
      : known(t.total) ? num(t.total) : known(t.price) ? num(t.price) * num(t.quantity) : null;
    const profit = t.type === 'sale' && settled(t) ? amount - num(t.acquisitionCost) : null;
    return '<div class="history-row"><div><b>' + esc(t.product || t.productKey || '取引') +
      '</b><small>' + esc(date(t.date) || '日付未設定') + ' · ' + esc(t.store || '') + '</small>' +
      (breakdown ? '<small>内訳: ' + esc(breakdown) + '</small>' : '') + '</div>' +
      '<div class="history-money"><span class="' + (t.type === 'sale' ? 'positive' : '') + '">' +
      esc(kind) + (amount === null ? '' : ' · ' + esc(money(amount))) + '</span>' +
      (profit !== null ? '<small>確定利益 ' + esc(money(profit)) + '</small>' :
        t.type === 'sale' ? '<small>' + (!known(t.acquisitionCost) ? '原価未確認 ' : '') +
          (!known(t.fee) ? '費用未確認（売上額）' : '') + '</small>' : t.type === 'purchase' && amount === null ? '<small>原価未確認</small>' : '') + '</div></div>';
  }).join('') : '<p class="empty">この種別の取引記録はありません。</p>';
  // The Google Docs document is the single private handover source. Export on
  // click, rather than caching or copying sensitive text into Firestore or GitHub.
  const validHandoverId = typeof handoverDocId === 'string' &&
    /^[A-Za-z0-9_-]{20,120}$/.test(handoverDocId) ? handoverDocId : '';
  const handoverBase = validHandoverId
    ? 'https://docs.google.com/document/d/' + validHandoverId : '';
  const handoverSection = handoverBase
    ? '<section class="panel" id="handover"><div class="panel-top"><h2>引き継ぎ</h2><span class="minor">Chat / Work 共通</span></div>' +
      '<p class="meta">共通正本はGoogle Docsに保存されています。更新後は、リンクを開くかダウンロードするとその時点の内容を取得できます。</p>' +
      '<div class="handover-actions"><a class="btn" href="' + handoverBase + '/edit" target="_blank" rel="noopener noreferrer">最新版を開く</a>' +
      '<a class="btn" href="' + handoverBase + '/export?format=txt" target="_blank" rel="noopener noreferrer">引き継ぎをダウンロード (.txt)</a></div>' +
      '<p class="meta">Googleアカウントで文書の閲覧権限が必要です。ダウンロードしたファイルは機密情報として扱ってください。ここからは編集・自動登録しません。</p></section>'
    : '';
  const css = `
.event-list{scroll-margin-top:16px;margin-top:23px}.event-list h2{margin-bottom:8px}.event-list h3{font-size:15px;margin:14px 0 5px;color:var(--aqua)}.event-group{margin:10px 0 0;font-size:12px;color:var(--muted)}.calendar-all{text-decoration:underline}.event-status{font-weight:700}
:root{color-scheme:dark;--bg:#0b1220;--card:#151f31;--line:#29394e;--txt:#edf5ff;--muted:#93a5bc;--aqua:#70e4d2;--purple:#9888ff}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--txt);font-family:-apple-system,BlinkMacSystemFont,"Noto Sans JP",system-ui,sans-serif;font-size:14px;line-height:1.5}
a{color:inherit;text-decoration:none}main{max-width:1040px;margin:auto;padding:18px 16px 108px}header{max-width:1040px;margin:auto;padding:24px 16px 8px;display:flex;align-items:center;justify-content:space-between;gap:16px}
.brand{display:flex;align-items:center;gap:12px;font-weight:750;font-size:20px}.brand-mark{background:linear-gradient(135deg,var(--aqua),#737cff);color:#10182a;padding:10px;border-radius:14px;font-weight:900}.tag{font-size:10px;letter-spacing:.12em;border:1px solid var(--line);border-radius:12px;padding:5px 8px;color:var(--muted)}
.meta{color:var(--muted);font-size:12px}.intro{padding:17px 2px 21px}h1{font-size:26px;letter-spacing:-.04em;margin:4px 0 7px}h2{font-size:19px;margin:0 0 16px}p{margin:0}.kicker{color:var(--aqua);font-size:11px;letter-spacing:.14em;font-weight:700}
.metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.metric,.panel{background:var(--card);border:1px solid var(--line);border-radius:17px}.metric{padding:18px 15px;min-width:0}.metric>div,.metric small{color:var(--muted);font-size:11px}.metric strong{display:block;font-size:clamp(17px,5vw,30px);letter-spacing:-.04em;margin:7px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.metric small{display:block}
.panel{padding:18px;margin-top:18px;scroll-margin-top:16px}.panel-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:7px}.panel-top h2{margin:0}.minor{font-size:12px;color:var(--muted)}
.warning{border:1px solid #5c4d39;background:#29261f;color:#f7d79f;border-radius:10px;padding:12px;margin-top:14px;font-size:12px}.stock-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(110px,40%);align-items:start;gap:10px;padding:13px 0;border-bottom:1px solid var(--line)}.event,.history-row{display:flex;justify-content:space-between;gap:10px;padding:13px 0;border-bottom:1px solid var(--line)}.stock-row:last-child,.event:last-child,.history-row:last-child{border:0}
.stock-main{min-width:0}.stock-name{min-width:0;font-weight:700;word-break:normal;overflow-wrap:anywhere}.stock-meta{display:flex;flex-wrap:wrap;gap:7px;align-items:center;color:var(--muted);font-size:11px;margin-top:6px}.pill{background:#25423f;color:var(--aqua);padding:3px 8px;border-radius:50px}.stock-money{display:flex;flex-direction:column;gap:2px;text-align:right;min-width:0;max-width:100%;overflow-wrap:anywhere;word-break:normal}.stock-money span{color:var(--txt);font-size:12px}.stock-money small{color:var(--muted);font-size:10px;overflow-wrap:anywhere;word-break:normal}.quote-link{color:var(--aqua);text-decoration:underline}.shop-offers{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.shop-offer{font-size:10px;color:var(--muted);background:#202f40;border:1px solid var(--line);border-radius:7px;padding:4px 6px}.shop-offer a{color:var(--aqua);text-decoration:underline}
.stock-filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:13px 0 15px}.stock-filter{padding:12px 6px;text-align:center;background:#223a46;border:1px solid #345866;border-radius:12px;color:var(--aqua);font-size:12px;font-weight:700}.stock-filter:focus-visible{outline:2px solid var(--aqua)}.stock-category{scroll-margin-top:16px;margin-top:12px}.stock-category h3{font-size:16px;color:var(--aqua);display:flex;align-items:baseline;justify-content:space-between;gap:8px;border-bottom:1px solid var(--line);margin:0;padding:13px 0}.stock-category h3 small{font-size:11px;font-weight:400;color:var(--muted)}
.calendar-head{display:flex;justify-content:space-between;align-items:center;margin:18px 0}.calendar-head a{background:#24344b;border-radius:10px;padding:5px 14px;font-size:24px}.calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.weekday{text-align:center;color:var(--muted);font-size:11px;padding:5px}.w0{color:#ff9f9f}.w6{color:#a6afff}.day{min-height:50px;border-radius:9px;background:#1e2a3d;padding:7px;display:flex;flex-direction:column;gap:3px;align-items:flex-start}.day.muted{background:transparent}.day.is-today{outline:2px solid var(--aqua)}.day.is-selected{background:#24504d;box-shadow:inset 0 0 0 2px var(--aqua)}.day:focus-visible{outline:2px solid var(--purple)}.day small{color:var(--aqua);font-size:10px}
.history-filters{display:flex;gap:8px;overflow-x:auto;padding:9px 0 13px;scrollbar-width:thin}.history-filter{white-space:nowrap;border:1px solid var(--line);padding:9px 12px;background:#213047;border-radius:12px;color:var(--txt);font-size:12px;min-width:64px;text-align:center}.history-filter.selected{background:#24504d;color:var(--aqua);border-color:var(--aqua);font-weight:700}.history-money{min-width:110px;display:flex;flex-direction:column;gap:4px;align-items:flex-end;text-align:right}.history-money span{font-size:12px;white-space:nowrap}.history-money small{color:var(--muted);font-size:11px}.event{align-items:center;justify-content:flex-start}.event-date{font-weight:750;color:var(--aqua);min-width:45px}.event-kind{font-size:11px;color:var(--muted);min-width:58px}.event-description{overflow-wrap:anywhere}.event-description small{display:block;color:var(--muted)}.history-row{align-items:center}.history-row b{display:block;overflow-wrap:anywhere}.history-row small{display:block;color:var(--muted);font-size:11px}.history-row>span{white-space:nowrap;font-size:12px}.positive{color:var(--aqua)}.empty{color:var(--muted);padding:15px 0}
.bottom{position:fixed;bottom:0;left:0;right:0;display:flex;justify-content:space-around;background:#101b2deb;backdrop-filter:blur(16px);border-top:1px solid var(--line);padding:11px 6px max(17px,env(safe-area-inset-bottom));z-index:3}.bottom a{text-align:center;font-size:12px;min-width:60px;color:#e6effe}.bottom span{display:block;font-size:20px;color:var(--aqua)}
footer{padding:30px 0;color:var(--muted);font-size:11px;text-align:center}.btn{background:#27433f;color:var(--aqua);font-size:12px;padding:10px 12px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center}.btn:focus-visible{outline:2px solid var(--aqua);outline-offset:2px}.handover-actions{display:flex;flex-wrap:wrap;gap:10px;margin:15px 0}
@media(min-width:750px){.metrics{grid-template-columns:repeat(3,minmax(0,1fr))}main{padding-bottom:60px}.bottom{position:static;max-width:1040px;margin:auto;border:1px solid var(--line);border-radius:15px 15px 0 0}.day{min-height:80px}}
@media(max-width:520px){.stock-row{grid-template-columns:minmax(0,1fr)}.stock-money{text-align:left;align-items:flex-start;width:100%}.stock-money b{align-self:flex-end}}
#calendar .event{display:grid;grid-template-columns:auto 1fr;gap:5px 9px;align-items:center}
#calendar .event-description{grid-column:1/-1;display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;font-size:15px;font-weight:700}
#calendar .event-description small{font-size:13px;font-weight:400;max-width:100%}
#calendar .event-description .event-status{order:-1;font-size:15px;font-weight:800;background:#374760;color:#fff;padding:4px 12px;border-radius:9px}
#calendar .day-result{font-size:11px;line-height:1.6;text-align:center;border-radius:5px;width:100%;white-space:nowrap}
#calendar :is(.event-status,.day-result)[data-result="当選"]{background:#85f1c9;color:#07342c}
#calendar :is(.event-status,.day-result)[data-result="落選"]{background:#ffd1d5;color:#67172b}
@media(max-width:520px){#calendar.panel{padding:14px 10px}#calendar .day{padding:4px 2px;align-items:center}#calendar .calendar-grid{gap:3px}}
@media(max-width:380px){.day{padding:4px}.metric{padding:12px}.metric strong{font-size:18px}}
`;
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0b1220"><title>Toreca Vault · ステージング</title><style>${css}</style></head><body>
<header><div class="brand"><span class="brand-mark">TV</span><span>Toreca Vault</span></div><span class="tag">STAGING · ${reporting ? '<a href="/app/report">取引を報告</a>' : '閲覧専用'}</span></header>
<main id="top">${calendarOnly ? calendarPanel : `<section class="intro"><div class="kicker">ASSET DASHBOARD</div><h1>資産ダッシュボード</h1>
<p class="meta">更新 ${esc(today)} · V2 revision ${esc(revision)}</p></section>
<div class="metrics">
${metric('在庫の参考評価額',pricedCount ? money(buybackTotal) : '未算定',pricedCount + '/' + stockQty + '点の参考価格を合算（未確認の参考価格を含む）' + (partiallyPriced ? '・一部未取得' : ''))}
${metric('在庫原価',stockQty && unknownCost===stockQty?'未確認':money(cost),unknownCost ? '原価不明 ' + unknownCost + '点' : '既知の取得原価合計')}
${metric('参考評価差額',comparableQuantity ? money(comparableBuyback - comparableCost) : '未算定','在庫の参考価格と原価を比較（原価不明・相場未取得分は除外）')}
${metric('確定売却益',sales.length && !knownSales.length ? '未確定' : money(realized),knownSales.length + '/' + sales.length + '件の原価・費用確認済み売却')}
${metric('売上合計',money(grossSales),'費用控除前 · ' + sales.length + '件')}
${metric('保有点数',stockQty + '点','BOX ' + categoryTotals.BOX + ' / パック ' + categoryTotals['パック'] + ' / カード ' + categoryTotals['カード'])}
${metric('相場未取得',noPrice + '点','古い買取提示額も未取得に含む')}
</div>
<div class="warning">${webAppUrl ? 'この試作には模擬データだけを表示しています。' : 'この画面は新アプリのステージング環境です。本番V2とは独立しており、表示値はステージングの保存データに基づきます。在庫の参考評価には、出典確認済み価格と未確認の参考価格が含まれます。いずれも売却保証額ではありません。定価・購入原価は買取価格に代用していません。価格のない商品がある場合は総資産額ではありません。'}</div>
<section class="panel" id="inventory"><div class="panel-top"><h2>在庫一覧</h2><span class="minor">${lots.length}ロット</span></div>
${rows.length ? stockFilters + stockCategoryRows : '<p class="empty">在庫がありません。</p>'}
</section>
${calendarPanel}
<section class="panel" id="history"><div class="panel-top"><h2>取引履歴</h2><span class="minor">${historyCountLabel}</span></div>${historyFilters}${transactionRows}</section>
${handoverSection}`}
<footer>${reporting ? '<a href="/app/report">購入・受取・開封・売却を報告</a>' : '読み取り専用 · ' + previewLabel + ' · データの登録・修正はできません'}</footer>
</main>
<nav class="bottom" aria-label="ページ内メニュー"><a href="${calendarOnly || webAppUrl ? app : ''}#top"${external}><span>⌂</span>資産</a><a href="${calendarOnly || webAppUrl ? app : ''}#inventory"${external}><span>▤</span>在庫</a><a href="${calendarLink(app,month)}"${external}><span>▦</span>予定</a><a href="${calendarOnly || webAppUrl ? app : ''}#history"${external}><span>↗</span>履歴</a>${handoverSection && !calendarOnly ? '<a href="#handover"><span>☷</span>引継ぎ</a>' : ''}</nav></body></html>`;
}
