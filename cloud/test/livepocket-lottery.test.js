import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyV2 } from '../../v2/core.js';
import { applyChatCommand } from '../src/v2-command.js';
import { parseLivePocketLottery } from '../src/livepocket-lottery.js';
import { createGmailClassifierProcessor } from '../src/gmail-classifier-processor.js';
import { createGmailCommandOutbox } from '../src/gmail-command-outbox.js';
import { createGoogleGmailApiProvider } from '../src/google-gmail-api-provider.js';
import { renderDashboard } from '../src/dashboard-view.js';

const at = date => String(Date.parse(date));
const mail = ({ id = '1000000001', store = '古本市場 架空店', announcement = '2026年　12月　18日（金）～　12月　20日（日）　期間中に発表します', result } = {}) => ({
  subject: `[LivePocket]${result ? '抽選結果' : '抽選申込完了'}のお知らせ（${id}）`,
  from: 'noreply@livepocket.jp',
  authenticated: true,
  internalDate: at(result ? '2026-12-18T16:00:00Z' : '2026-12-16T06:00:00Z'),
  text: `イベント名：【${store}】ポケカ抽選販売（30th CELEBRATION）\n会場：${store}（大阪府）\nイベント開催日：2026年12月21日(月)〜2026年12月23日(水)\n申込番号：${id}\n` +
    (result ? `下記のお申込みについては、${result}となりました。\n` : `当選発表予定日：${announcement}\n`) +
    '購入額の表示：¥0'
});
function pipeline(messages) {
  let state = emptyV2();
  const records = new Map();
  const enqueued = new Map();
  const commandOutbox = createGmailCommandOutbox({
    store: {
      async recordOnce(row) { if (!records.has(row.messageIdHash)) records.set(row.messageIdHash, row); return { status: 'saved' }; },
      async get(key) { return records.get(key); },
      async markSubmitted(key) { records.get(key).status = 'submitted'; },
      async markReview(key) { records.get(key).status = 'review'; },
      async approveReview() { throw new Error('not used'); }
    },
    commandQueue: { async enqueue({ requestId, command, businessEventKey }) {
      const duplicate = enqueued.has(businessEventKey);
      if (!duplicate) {
        const plan = applyChatCommand(state, { ...command, requestId });
        state = plan.state;
        enqueued.set(businessEventKey, requestId);
      }
      return { status: 'pending', duplicate };
    } }
  });
  const run = createGmailClassifierProcessor({
    provider: { async getMessageForClassification(id) { return messages[id]; } },
    classificationStore: { async record() {} },
    commandOutbox
  });
  return { run: id => run({ messageId: id }), state: () => state, records };
}
test('LivePocket Gmail provider retains trusted metadata only on opt-in', async () => {
  const fields = mail();
  const payload = { mimeType: 'text/plain', body: { data: Buffer.from(fields.text).toString('base64url') },
    headers: [{ name: 'From', value: fields.from }, { name: 'Subject', value: fields.subject },
      { name: 'Authentication-Results', value: 'mx.google.com; dkim=pass; dmarc=pass header.from=livepocket.jp' }] };
  const provider = createGoogleGmailApiProvider({ includeLotteryMetadata: true, getAccessToken: async () => 'test',
    fetchImpl: async (url) => {
      assert.match(new URL(url).searchParams.get('fields'), /internalDate/);
      return new Response(JSON.stringify({ id: 'm1', payload, internalDate: fields.internalDate }));
    } });
  assert.equal(parseLivePocketLottery(await provider.getMessageForClassification('m1')).draft.command.resultDate, '2026-12-18');
  payload.headers[2].value = 'mx.google.com; dmarc=fail header.from=livepocket.jp';
  assert.equal(parseLivePocketLottery(await provider.getMessageForClassification('m1')), null);
});

test('import keeps the announcement and sale windows separate and never creates inventory', async () => {
  const p = pipeline({ first: mail(), forward: mail(), loss: mail({ result: '落選' }),
    other: mail({ id: '1000000002' }) });
  assert.equal((await p.run('first')).queue.status, 'submitted');
  await p.run('first');
  await p.run('forward');
  await p.run('other');
  assert.equal(p.state().lotteries.length, 2);
  let html = renderDashboard(p.state(), p.state().revision, '2026-12', new Date('2026-12-16'), 'all', '', { selectedDate: '2026-12-18' });
  assert.match(html, /発表期間 12\/18〜12\/20/);
  assert.match(html, /当選時の販売期間 12\/21〜12\/23/);
  assert.doesNotMatch(html, /aria-label="2026\/12\/21 予定1件"/);
  await p.run('loss');
  assert.deepEqual(p.state().lotteries.map(row => [row.status, row.resultDate]), [['落選', '2026-12-18'], ['応募済', '2026-12-18']]);
  html = renderDashboard(p.state(), p.state().revision, '2026-12', new Date('2026-12-16'), 'all', '', { selectedDate: '2026-12-18' });
  assert.match(html, /class="event-status">落選/);
  assert.equal(html.match(/当選時の販売期間/g).length, 1);
  assert.deepEqual(p.state().inventoryLots, []);
  assert.deepEqual(p.state().transactions, []);
  assert.doesNotMatch(JSON.stringify([...p.records.values(), p.state()]), /1000000001|購入額の表示/);
});
test('unknown announcement stays undated, open windows are not given a made-up end', async () => {
  const unknown = mail({ announcement: '販売開始までに告知' });
  const open = mail({ id: '1000000002', announcement: '2026/12/18～' });
  const p = pipeline({ unknown, open });
  await p.run('unknown');
  await p.run('open');
  assert.equal(p.state().lotteries[0].resultDate, '');
  assert.equal(p.state().lotteries[1].resultDateOpenEnded, 'yes');
  const html = renderDashboard(p.state(), p.state().revision, '2026-12', new Date('2026-12-16'));
  assert.match(html, /発表日未定/);
  assert.match(html, /発表期間 12\/18〜（終了日未定）/);
});
test('late application does not reopen a confirmed result and malformed or conflicting evidence is refused', async () => {
  const win = mail({ result: '当選' });
  const p = pipeline({ win, app: mail() });
  await p.run('win');
  await p.run('app');
  assert.equal(p.state().lotteries[0].status, '当選');
  assert.equal(p.state().lotteries[0].applicationDate, '2026-12-16');
  assert.equal(parseLivePocketLottery({ ...win, authenticated: false }), null);
  assert.equal(parseLivePocketLottery({ ...win, subject: win.subject.replace('1000000001', '1000000003') }).draft, undefined);
  assert.equal(parseLivePocketLottery(mail({ announcement: '2026/02/30' })).draft, undefined);
  const decision = parseLivePocketLottery(mail()).draft.command;
  const legacy = emptyV2();
  legacy.lotteries.push({ id: 'manual-1', title: decision.title, store: decision.store, resultDate: decision.resultDate });
  assert.throws(() => applyChatCommand(legacy, { ...decision, requestId: 'gmail:123' }), { reasonCode: 'ambiguous-target' });
});

test('yearless and imprecise notices keep deadlines inline even with a result first', async () => {
  const short = mail({ announcement: '12/17（木）～12/18(金)までの期間に発表します' });
  const vague = mail({ id: '1000000002', announcement: '１２月下旬' });
  const win = mail({ id: '1000000002', result: '当選' });
  win.text += '\n購入期限：2026/12/22\n受取期限：2026/12/23';
  const p = pipeline({ short, vague, win });
  for (const key of ['short','win','vague','win']) await p.run(key);
  const [a,b] = p.state().lotteries;
  assert.deepEqual([a.resultDate, a.resultDateEnd], ['2026-12-17','2026-12-18']);
  assert.deepEqual([b.status,b.resultDate,b.notifiedDate], ['当選','','2026-12-19']);
  const html = renderDashboard(p.state(), 3, '2026-12');
  assert.match(html,/当選 · 12月下旬/);
  assert.match(html,/購入期限 2026-12-22/);
  assert.match(html,/受取期限 2026-12-23/);
  assert.doesNotMatch(html,/aria-label="2026\/12\/(19|22|23) 予定1件"/);
  assert.deepEqual(p.state().inventoryLots, []);
});

test('nationwide venues use the selected branch and recognize an explicit ticket win', async () => {
  const nationwide = '架空チェーン 特設会場（全国各地）';
  const entry = mail({ store:nationwide, announcement:'12月下旬' });
  const win = mail({ store:nationwide, result:'当選' });
  for (const msg of [entry,win]) {
    msg.text = msg.text.replace('（大阪府）','').replace('当選となりました','ご当選されました');
  }
  entry.text += '\nチケット名：【架空チェーン中央店】商品';
  win.text += '\n【架空チェーン中央店】商品：￥0';
  const p = pipeline({ entry, win });
  await p.run('win');
  await p.run('entry');
  assert.deepEqual(p.state().lotteries.map(l => [l.store,l.status,l.resultDate]),[['架空チェーン中央店','当選','']]);
  assert.deepEqual(p.state().inventoryLots,[]);
  const other = {...win,text:win.text.replace('【架空チェーン中央店】商品：￥0','東店：￥0')};
  assert.equal(parseLivePocketLottery(other).draft.command.store,'架空チェーン 東店');
  assert.equal(parseLivePocketLottery({...win,text:win.text+'\n東店：￥0'}).draft,undefined);
  assert.equal(parseLivePocketLottery({...win,text:win.text.replace('ご当選されました','ご当選された場合')}).draft,undefined);
});

test('unbracketed nationwide tickets require a unique selected branch',()=>{
  const msg=mail({store:'架空チェーン（全国各地）',result:'落選'});
  const parse=line=>parseLivePocketLottery({...msg,text:msg.text.replace('（大阪府）','')+'\n'+line}).draft?.command.store;
  for(const ticket of ['チケット名：中央店','チケット名：中央店 ポケモンカード【商品】','中央店 ポケモンカード【商品】：￥0']){
    assert.equal(parse(ticket),'架空チェーン 中央店');
    assert.equal(parse(ticket+'\nチケット名：西店'),undefined);
  }
  for(const ticket of ['チケット名：各店','チケット名：東店 または 西店','チケット名：中央店 不明'])assert.equal(parse(ticket),undefined);
});

test('calendar shows exact day outcomes, mixed counts and no invented result',()=>{
  const state=emptyV2();
  state.lotteries=['当選','落選','落選','応募済'].map((status,i)=>({
    id:'event'+i,store:'架空店',title:'抽選'+i,status,resultDate:'2026-12-'+[16,16,17,18][i]
  }));
  const html=renderDashboard(state,1,'2026-12',new Date('2026-12-17'));
  const day=n=>html.split('aria-label="2026/12/'+n+' ')[1].split('</a>')[0];
  assert.match(day(16),/当1.*落1/);
  assert.match(day(17),/data-result="落選">落選/);
  assert.doesNotMatch(day(18),/day-result/);
  assert.match(html,/data-result="当選" class="event-status">当選/);
  assert.match(html,/data-result="落選" class="event-status">落選/);
});
