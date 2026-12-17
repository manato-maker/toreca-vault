import { createLotteryBusinessEventKey } from './business-event-identity.js';

const ISO = /^20\d{2}-\d{2}-\d{2}$/;
const EVENT = /ポケカ|ポケモンカード|ワンピース|ONE ?PIECE|ドラゴンボール|ユニオンアリーナ|UNION ?ARENA|遊戯王/i;
const SUBJECT = /^\[LivePocket\](抽選申込完了|抽選結果)のお知らせ\s*\((\d{8,16})\)$/;
const MAILBOX = /^noreply@livepocket\.jp$/i;
function unique(text, pattern) {
  const values = [...new Set([...text.matchAll(pattern)].map(match => match[1].trim()))];
  return values.length === 1 ? values[0] : '';
}
function dates(value) {
  const found = [...value.matchAll(/(?:(20\d{2})[年/.-]\s*)?(\d{1,2})[月/.-]\s*(\d{1,2})(?:日|\b)/g)];
  let year = 0;
  const values = [];
  for (const [, y, m, d] of found) {
    if (y) year = Number(y);
    if (!year) return null;
    const stamp = `${year}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    const parsed = new Date(stamp + 'T00:00:00Z');
    if (!ISO.test(stamp) || !Number.isFinite(+parsed) || parsed.toISOString().slice(0, 10) !== stamp) return null;
    values.push(stamp);
  }
  return values.length > 2 || values[1] < values[0] ? null : values;
}

export function parseLivePocketLottery({ from = '', authenticated = false, internalDate, subject = '', text = '' } = {}) {
  if (authenticated !== true || !MAILBOX.test(from) || typeof subject !== 'string'
    || typeof text !== 'string' || Buffer.byteLength(text, 'utf8') > 512 * 1024) return null;
  const header = SUBJECT.exec(subject.normalize('NFKC').trim());
  if (!header) return null;
  const plain = text.normalize('NFKC').replace(/\r/g, '');
  const event = unique(plain, /^イベント名\s*:\s*([^\n]+)$/gm);
  if (!EVENT.test(event)) return null;
  const kind = header[1] === '抽選結果' ? 'result' : 'application';
  const classification = { kind };
  const applicationId = unique(plain, /^申込番号\s*:\s*(\d{8,16})\s*$/gm);
  const venue = unique(plain, /^会場\s*:\s*([^\n]+)$/gm).replace(/\s*\([^()]*[都道府県]\)\s*$/, '').trim();
  // Nationwide ticket templates put the selected branch in the ticket,
  // not the venue. Do not pick one if several branches were supplied.
  let store = venue;
  if (/\(全国各地\)$/.test(venue)) {
    const branches = new Set();
    for (const line of plain.split('\n')) {
      const branch = line.trim().match(/^(?:チケット名:\s*)?【([^【】]{1,90}店)】/)?.[1]
        || line.trim().match(/^(?:チケット名:\s*)?([^:【】]{1,90}店)\s*:\s*[¥￥]\s*\d/)?.[1];
      if (branch) branches.add(branch);
      else {
        // Ticket-only branch or branch followed by a labelled card product.
        const plainBranch = line.trim().match(/^チケット名:[ \t]*([^:【】店]{1,89}店)$/)?.[1]
          || line.trim().match(/^(?:チケット名:[ \t]*)?([^:【】店]{1,89}店)[ \t]+ポケモンカード[^店\n]*$/)?.[1];
        if (plainBranch && !/各店$|全店$|[、,\/・]|または|いずれか/.test(plainBranch)) branches.add(plainBranch);
      }
    }
    const chain = venue.split(/[ (]/)[0];
    const [branch] = branches;
    if (branches.size === 1) store = branch.startsWith(chain) ? branch : chain + ' ' + branch;
    else store = '';
  }
  const title = event.replace(/^【[^】]+】\s*/, '').replace(/^(?:ポケカ|ポケモンカード)?\s*抽選(?:販売)?\s*[(「](.*)[)」]$/, '$1').trim();
  const review = { classification, identity: { status: 'review', reasonCode: 'livepocket-evidence-incomplete' } };
  const millis = /^\d{12,14}$/.test(String(internalDate)) ? Number(internalDate) : NaN;
  if (!applicationId || header[2] !== applicationId || !title || title.length > 200 || !store || store.length > 120
    || !Number.isSafeInteger(millis)) return review;
  const jstDate = new Date(millis + 9 * 3600_000).toISOString().slice(0, 10);
  if (!ISO.test(jstDate)) return review;
  const businessEventIdentity = { retailerKey: 'livepocket', applicationId };
  const identity = { ...createLotteryBusinessEventKey({ kind, ...businessEventIdentity }), businessEventIdentity };
  const livePocketKey = createLotteryBusinessEventKey({ kind: 'application', ...businessEventIdentity }).businessEventKey;
  const window = dates(unique(plain, /^イベント開催日\s*:\s*([^\n]+)$/gm));
  if (!window) return review;
  const sale = window.length ? { saleStart: window[0], saleEnd: window.at(-1) } : {};
  const deadlines = {};
  for (const [key, pattern] of [
    ['receiveDeadline', /^(?:受取|受け取り|引換)期限[ \t]*:[ \t]*([^\n]+)$/gm],
    ['purchaseDeadline', /^購入期限[ \t]*:[ \t]*([^\n]+)$/gm]
  ]) {
    const days = dates(unique(plain, pattern));
    if (days?.length) deadlines[key] = days.at(-1);
  }
  let command;
  if (kind === 'application') {
    const announced = unique(plain, /^当選発表予定日\s*:\s*([^\n]+)$/gm);
    // Resolve a yearless notice only within an explicit, single-year
    // application-to-sale interval. Keep vague notices off the date grid.
    const year = jstDate.slice(0, 4);
    const short = /^\d{1,2}[月/.-]\s*\d{1,2}/.test(announced);
    const bounded = short && sale.saleStart?.startsWith(year + '-');
    let days = short && !bounded ? [] : dates(bounded ? year + '/' + announced : announced);
    if (bounded && days && (days[0] < jstDate || days.at(-1) > sale.saleStart)) days = [];
    const hint = /^(?:\d{1,2}月(?:上|中|下)旬|\d{1,2}[月/]\d{1,2}(?:日)?(?:[~〜]\d{1,2}[月/]\d{1,2}日?)?)$/.test(announced)
      ? announced : '';
    if (!days && /20\d{2}[年/.-]/.test(announced)) return review;
    days ??= [];
    command = { type: 'lottery', title, store, status: '応募済', applicationDate: jstDate, livePocketKey, ...deadlines, ...sale,
      ...(!days.length && hint ? { announcementHint: hint } : {}),
      ...(days.length ? { resultDate: days[0], ...(days[1] ? { resultDateEnd: days[1] } :
        /(?:[〜~～]|以降)/.test(announced) ? { resultDateOpenEnded: 'yes' } : {}) } : {}) };
  } else {
    const loss = /落選(?:となりました|しました|のお知らせ)/.test(plain);
    const win = /(?:ご?当選)(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(plain);
    if (loss === win) return review;
    command = { type: 'lottery-result-exact', title, store, status: loss ? '落選' : '当選', resultDate: jstDate, livePocketKey, ...deadlines, ...sale };
  }
  return { classification, identity, draft: { command, businessEventIdentity } };
}
