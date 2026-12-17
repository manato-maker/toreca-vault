import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyV2, realizedProfit } from '../../v2/core.js';
import { parseReport, reportCommand, reportPage, submitReport } from '../src/mobile-report.js';
import { applyChatCommand } from '../src/v2-command.js';
import { renderDashboard } from '../src/dashboard-view.js';

const today = '2026-12-17';
const buy = {kind:'購入',product:'商品A',quantity:'2',category:'BOX',condition:'あり',store:'テスト店',date:today,price:'1000'};
const apply = (state, fields) => applyChatCommand(state,reportCommand(fields)).state;

test('receipt, short report and resend share a key; separate purchases survive',async () => {
  const a = parseReport('購入 テスト店で商品A ２ＢＯＸ 各1,000円 シュリンクあり',today);
  const b = parseReport('2026/12/17\n店舗：テスト店\n商品A 2BOX\n単価：1000円\nシュリンクあり\n購入', today,true);
  assert.deepEqual(reportCommand(a),reportCommand(b));
  const first = apply(emptyV2(),a);
  assert.equal(apply(first,b).revision,1);
  const second = apply(first,{...b,separate:'2'});
  assert.equal(second.transactions.length,2);
  assert.match(renderDashboard(second,2),/商品A · あり　<strong>4点/);
  const queue = {inspect:async()=>null,enqueue:async()=>assert.fail('must not enqueue')};
  assert.match(await submitReport(queue,second,{...b,store:''}),/同じ取引/);
  assert.throws(()=>applyChatCommand(first,{...reportCommand(b),requestId:'normalchat:second-source'}),{reasonCode:'report-match'});
  assert.match(await submitReport(queue,second,{...b,kind:'注文'}),/登録しません/);
  assert.equal(parseReport('通販 商品A 2BOX 購入 受取予定',today).kind,'注文');
  assert.equal(parseReport('商品A 2BOX 受取',today).kind,'受取');
});

test('unknown costs and fees are never recognized as zero profit inputs',()=>{
  const unknown = apply(emptyV2(),{...buy,price:''});
  assert.equal(unknown.inventoryLots[0].unitCost,null);
  assert.equal(unknown.transactions[0].total,null);
  const sell = {...buy,kind:'売却',price:'1700',quantity:'1'};
  const sold = apply(unknown,sell);
  assert.equal(sold.transactions[1].acquisitionCost,null);
  assert.equal(sold.transactions[1].fee,null);
  assert.match(renderDashboard(sold,2),/原価未確認 費用未確認/);
  const missingFee = apply(apply(emptyV2(),buy),sell);
  assert.equal(realizedProfit(missingFee),0);
  assert.match(renderDashboard(missingFee,2),/確定売却益.*未確定/);
  assert.match(renderDashboard(missingFee,2),/売上合計.*1,700/);
  assert.equal(realizedProfit(apply(apply(emptyV2(),buy),{...sell,fee:'0'})),700);
});

test('shrink removal preserves units and cost, opening and sale consume distinct lots',()=>{
  const first = apply(emptyV2(),buy);
  const unwrapped = apply(first,{...buy,kind:'シュリンク除去',quantity:'1'});
  assert.deepEqual(unwrapped.inventoryLots.map(l=>[l.condition,l.quantity,l.unitCost]),[['あり',1,1000],['なし',1,1000]]);
  const sale = {...buy,kind:'売却',price:'1800',quantity:'1'};
  assert.throws(()=>apply(unwrapped,{...sale,condition:''}),/ambiguous/);
  assert.throws(()=>apply(unwrapped,{...sale,quantity:'3'}),/insufficient/);
  const opened = apply(unwrapped,{...buy,kind:'開封',quantity:'1',condition:'なし'});
  assert.equal(opened.inventoryLots[0].condition,'あり');
  assert.equal(opened.inventoryLots.length,1);
  assert.equal(apply(opened,sale).inventoryLots.length,0);
});

test('mixed packs, single variants and unopened boxes stay separate',()=>{
  let s = apply(emptyV2(),buy);
  for (const [category,cardSet] of [['パック',''],['カード','A'],['カード','B']]) {
    s = apply(s,{...buy,category,condition:'',cardSet,separate:cardSet});
  }
  const sale = {...buy,kind:'売却',category:'カード',condition:'',quantity:'1'};
  assert.throws(()=>apply(s,sale),/ambiguous card/);
  s = apply(s,{...sale,cardSet:'B'});
  assert.deepEqual(s.inventoryLots.map(l=>l.quantity),[2,2,2,1]);
});

test('unreadable photo dates and amounts require correction, unsafe markup stays escaped',()=>{
  const scanned = parseReport('2026712717\n商品A 2BOX\n単価 1.000 円',today,true);
  assert.deepEqual([scanned.price,scanned.date],['','']);
  assert.doesNotMatch(reportPage(today,{...scanned,product:'"><img src=x>'}),/<img|value="2026-12-17"/);
  assert.equal(parseReport('商品A 1BOX\n商品B 1BOX',today,true).multiple,true);
});

test('LivePocket pickup follows one exact win and tolerates retries and late notifications',()=>{
  const now = Date.parse(today+'T01:00:00Z');
  const state = emptyV2();
  const win = suffix => ({id:'livepocket-'+suffix.repeat(64),source:'livepocket',status:'当選',title:buy.product,
    store:buy.store,receiptStatus:'未受取',notifiedDate:today});
  state.lotteries.push(win('a'),win('b'));
  const fields = {...buy,kind:'受取',pickup:state.lotteries[0].id};
  const receive = (s,form) => applyChatCommand(s,reportCommand(form),{now});
  const view = s=>renderDashboard(s,s.revision,'2026-12',new Date(now),'all','',{reporting:true});
  assert.ok(view(state).includes('/app/report?pickup='+fields.pickup));
  assert.ok(!renderDashboard(state,0).includes('/app/report?pickup='));
  for(const changes of [{product:'別の商品'},{store:'別店舗'},{date:'2026-12-16'},{date:'2026-12-18'},{pickup:win('c').id}]){
    assert.throws(()=>receive(state,{...fields,...changes}),{reasonCode:'pickup-match'});
  }
  assert.throws(()=>reportCommand({...fields,separate:'2'}));
  const first = receive(state,fields).state;
  assert.equal(first.revision,1);
  assert.equal(receive(first,fields).duplicate,true);
  assert.throws(()=>receive(first,{...buy}),{reasonCode:'report-match'});
  assert.deepEqual(first.lotteries.map(l=>l.receiptStatus),['受取済み','未受取']);
  assert.ok(!view(first).includes('/app/report?pickup='+fields.pickup));
  const late = applyChatCommand(first,{requestId:'late-win',type:'lottery-result-exact',livePocketKey:'lottery:v1:'+'a'.repeat(64),
    title:buy.product,store:buy.store,status:'当選',resultDate:today},{now}).state;
  assert.equal(late.lotteries[0].receiptStatus,'受取済み');
  const second = receive(late,{...fields,pickup:win('b').id}).state;
  assert.equal(second.inventoryLots.length,2);
  assert.equal(second.transactions.length,2);
  assert.equal(state.transactions.length,0);
});
