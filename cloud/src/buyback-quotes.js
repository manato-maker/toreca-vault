/**
 * Purchase cost and MSRP are never buyback prices. A current buyback quote
 * must be traceable to the selling unit/condition and a dated shop posting.
 * Historical quotes may be shown for context but cannot value current stock.
 */
const SHOPS = [
  { key: 'mimi', test: /買取ミミ|mimi_kaitori/i, account: 'mimi_kaitori' },
  { key: 'allium', test: /カードショップアリウム|アリウム|cardshop_allium/i, account: 'cardshop_allium' },
  { key: 'kuro', test: /トレカショップKURO|カードショップKURO|kuro_tcg/i, account: 'kuro_tcg' },
  { key: 'cardrush', test: /カードラッシュ/i, domains: ['cardrush-pokemon.jp','www.cardrush-pokemon.jp'] },
  { key: 'toretoku', test: /トレトク/i, domains: ['kaitori-toretoku.jp','www.kaitori-toretoku.jp'] },
  { key: 'amtaf', test: /AMTAF/i, account: 'AMTAF_SHOP' }
];
const NON_BUYBACK = /希望小売価格|メーカー希望|公式定価|定価|参考小売|retail|msrp|販売価格/i;
const TERMINAL = new Set(['review', 'unavailable', 'expired', 'superseded', 'availability_unconfirmed', 'rejected']);
const JST_OFFSET = 9 * 60 * 60 * 1000;
const normalize = (value) => String(value || '').normalize('NFKC').toLocaleLowerCase('ja').replace(/[\s\u3000]+/g, '').trim();

function conditionKey(value) {
  const condition = normalize(value).replace(/[-_・]/g, '');
  if (['あり', '有', '有り', 'シュリンク有', 'シュリンク有り', 'シュリンクあり', 'シュリンク付き', 'シュリンク付'].includes(condition)) return 'shrink';
  if (['なし', '無', '無し', 'シュリンク無', 'シュリンク無し', 'シュリンクなし'].includes(condition)) return 'no-shrink';
  if (['テープあり', 'テープ有り', 'テープ付き', 'テープ付', 'テープ有'].includes(condition)) return 'tape';
  if (['テープなし', 'テープ無し', 'テープ無'].includes(condition)) return 'no-tape';
  return condition;
}

function expectedStarterDeckIdentity(value) {
  const product = normalize(value);
  if (!product.includes('スタートデッキ100')) return '';
  return /白箱|詰め合わせ|カートン|assortment|whitebox/.test(product)
    ? 'starter-deck-100-white-box'
    : 'starter-deck-100-retail-single';
}

function quotePrice(quote) {
  const value = quote?.buybackYen ?? quote?.price;
  if (!Number.isSafeInteger(value) || value <= 0) return null;
  if (quote?.buybackYen != null && quote?.price != null && quote.buybackYen !== quote.price) return null;
  return value;
}

function shopFor(quote) {
  const label = String(quote.sourceStore || quote.source || '');
  if (NON_BUYBACK.test(label)) return null;
  const shop = SHOPS.find(item => item.test.test(label));
  if (!shop) return null;
  // Only known single-card stores can supply card quotes.
  if (quote.category === 'カード' && !['cardrush', 'toretoku'].includes(shop.key)) return null;
  return shop;
}

function compatible(quote, lot) {
  if (!quote || !lot || !shopFor({ ...quote, category: lot.category })) return false;
  // All provenance fields must describe a BUYBACK offer. A recognizable shop
  // name in sourceStore must never mask source="公式定価" or basis="MSRP".
  if ([quote.source, quote.sourceStore, quote.basis, quote.priceBasis, quote.priceKind, quote.quoteType]
    .some(value => NON_BUYBACK.test(String(value || '')))) return false;
  // lotId is only a supplementary correlation ID. It must never override
  // a contradictory product, category or selling unit supplied by a shop.
  if (!quote.category || String(quote.category) !== String(lot.category)) return false;
  if (quote.lotId && String(quote.lotId) !== String(lot.id || '')) return false;
  const quoteProduct = normalize(quote.productKey || quote.product);
  const lotProduct = normalize(lot.productKey || lot.product);
  // A bare lotId or guessed unit is not evidence of the product's identity.
  // The actual product and the selling unit must be independently supplied.
  if (!quoteProduct || !lotProduct || quoteProduct !== lotProduct) return false;
  // Starter Deck 100 retail decks and white assortment cartons share loose names
  // in market feeds. Require an explicit package identity; legacy ambiguous quotes
  // (including the previously attached ¥42,000) must not value the retail deck.
  const starterDeckIdentity = expectedStarterDeckIdentity(lot.productKey || lot.product);
  if (starterDeckIdentity && quote.productIdentity !== starterDeckIdentity) return false;
  // Do not apply a shrink price to a no-shrink item, and do not reuse
  // carton/case or pack prices for individual BOX units.
  const unit = normalize(quote.unit || quote.salesUnit);
  const allowedUnit = {
    BOX: ['box', 'box単品'],
    'パック': ['pack', 'パック'],
    'カード': ['card', 'カード'],
    'カートン': ['case', 'carton', 'カートン']
  }[lot.category];
  if (!allowedUnit || !allowedUnit.includes(unit)) return false;
  if (quote.condition === undefined || quote.condition === null || String(quote.condition).trim() === '') {
    if (lot.condition) return false;
  } else if (conditionKey(quote.condition) !== conditionKey(lot.condition)) return false;
  return quotePrice(quote) !== null;
}

function stamp(value) {
  if (!value) return null;
  const raw = String(value);
  const epoch = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? Date.parse(raw + 'T00:00:00+09:00') : Date.parse(raw);
  return Number.isFinite(epoch) ? epoch : null;
}

function validSourceUrl(quote, shop) {
  const url = String(quote.postUrl || quote.sourceUrl || '');
  // Apps Script has no WHATWG URL. Accept only ordinary canonical HTTPS
  // source links on an explicit host. Never fetch the URL here.
  if (url.length > 2048 || /[^\x21-\x7e]|[\\<>"`]|%(?![0-9a-fA-F]{2})/.test(url)) return '';
  const match = /^https:\/\/([a-z0-9.-]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i.exec(url);
  if (!match) return '';
  const [, rawHost, rawPath, query = '', fragment = ''] = match;
  const host = rawHost.toLowerCase(), path = rawPath || '/';
  if (shop.account) {
    if (!['x.com', 'twitter.com', 'www.x.com', 'www.twitter.com'].includes(host)) return '';
    const post = /^\/([A-Za-z0-9_]+)\/status\/([0-9]+)\/?$/.exec(path);
    if (!post || post[1].toLowerCase() !== shop.account.toLowerCase()) return '';
    // Tracking parameters, legacy host, and a trailing slash don't create
    // separate evidence for the same status. Only return the shop's post.
    return 'https://x.com/' + shop.account.toLowerCase() + '/status/' + post[2];
  }
  if (!shop.domains?.includes(host) || /(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(path)) return '';
  return 'https://' + host + path + query + fragment;
}

function confirmed(quote, shop, nowMs) {
  if (quote.fresh === false || TERMINAL.has(String(quote.status || '').toLowerCase())) return false;
  if (String(quote.status || '').toLowerCase() !== 'verified') return false;
  if (quote.quoteType === 'pickup_limited' && quote.availabilityConfirmed !== true) return false;
  const url = validSourceUrl(quote, shop);
  if (!url) return false;
  // Current X quotes require the actual post time with an explicit zone.
  // A photo's "11/14 update" caption by itself cannot prove post recency.
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(String(quote.postedAt || ''))) return false;
  const posted = stamp(quote.postedAt);
  if (posted === null || posted > nowMs + 10 * 60 * 1000) return false;
  const validUntil = stamp(quote.validUntil);
  if (quote.validUntil) {
    if (validUntil === null) return false;
    // A YYYY-MM-DD validUntil includes the shop's calendar date in JST.
    const until = /^\d{4}-\d{2}-\d{2}$/.test(String(quote.validUntil))
      ? validUntil + 24 * 60 * 60 * 1000 - 1 : validUntil;
    if (nowMs > until) return false;
  } else {
    // Default X buyback images are time-sensitive. Treat undated expiry
    // as a one-day price, not as indefinitely guaranteed.
    if (nowMs - posted > 24 * 60 * 60 * 1000) return false;
  }
  return true;
}

/** The latest CURRENT verified offer per shop, sorted by price.
 * A price reduction supersedes the earlier quote for the same shop even if
 * both posts remain within their original displayed date window.
 * Conflicting prices from the same shop at exactly the same posted timestamp
 * are excluded pending review, rather than choosing the higher one.
 */
export function buybackOffersForLot(quotes, lot, now = new Date()) {
  const nowMs = now instanceof Date ? now.getTime() : Date.parse(String(now));
  if (!Number.isFinite(nowMs)) return [];
  const groups = new Map();
  for (const quote of Array.isArray(quotes) ? quotes : []) {
    if (!compatible(quote, lot)) continue;
    const shop = shopFor({ ...quote, category: lot.category });
    // First select the latest trustworthy shop posting INCLUDING a later
    // withdrawal/expiry. Otherwise an older higher "verified" quote could
    // reappear after a shop has explicitly ended it.
    if (!shop || !validSourceUrl(quote, shop)
      || !['verified', 'expired', 'superseded', 'unavailable'].includes(String(quote.status || '').toLowerCase())) continue;
    const posted = String(quote.postedAt || '');
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(posted)
      || stamp(posted) === null || stamp(posted) > nowMs + 10 * 60 * 1000) continue;
    if (!groups.has(shop.key)) groups.set(shop.key, []);
    groups.get(shop.key).push({ quote, shop, postedAtMs: stamp(posted) });
  }
  const live = [];
  for (const offers of groups.values()) {
    offers.sort((a,b) => b.postedAtMs - a.postedAtMs);
    const latestTime = offers[0]?.postedAtMs;
    const latest = offers.filter(x => x.postedAtMs === latestTime);
    // Two contradictory updates at the same instant require shop review.
    if (latest.some(x => quotePrice(x.quote) !== quotePrice(latest[0].quote)
      || x.quote.status !== latest[0].quote.status
      || validSourceUrl(x.quote, x.shop) !== validSourceUrl(latest[0].quote, latest[0].shop))) continue;
    if (!confirmed(latest[0].quote, latest[0].shop, nowMs)) continue;
    live.push(latest[0].quote);
  }
  return live.sort((a,b) => quotePrice(b) - quotePrice(a)
    || String(b.postedAt).localeCompare(String(a.postedAt)));
}

/** Pick the highest currently verified SHOP BUYBACK (not historical MSRP).
 * Return the last dated older buyback as history only if there is no live quote.
 */
export function buybackForLot(quotes, lot, now = new Date()) {
  const nowMs = now instanceof Date ? now.getTime() : Date.parse(String(now));
  const matches = (Array.isArray(quotes) ? quotes : []).filter(q => compatible(q, lot));
  if (!matches.length || !Number.isFinite(nowMs)) return { status: 'missing', quote: null, price: null };
  const live = buybackOffersForLot(matches, lot, now);
  if (live.length) {
    return { status: 'current', quote: live[0], price: quotePrice(live[0]) };
  }
  const historical = matches.filter(q => ['verified', 'superseded', 'expired'].includes(String(q.status || '').toLowerCase())
    && !!buybackSourceUrl(q) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(String(q.postedAt || ''))
    && stamp(q.postedAt) !== null);
  historical.sort((a, b) => (stamp(b.postedAt || b.quotedAt || b.checkedAt) || 0)
    - (stamp(a.postedAt || a.quotedAt || a.checkedAt) || 0));
  const old = historical[0] || null;
  return { status: old ? 'stale' : 'missing', quote: old, price: old ? quotePrice(old) : null };
}
export function buybackSourceUrl(quote) {
  const shop = shopFor(quote || {});
  return shop ? validSourceUrl(quote, shop) : '';
}
export function buybackTimestamp(quote) {
  return String(quote?.postedAt || quote?.quotedAt || quote?.checkedAt || '').slice(0, 10);
}
