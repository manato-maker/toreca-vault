import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyV2 } from '../../v2/core.js';
import { previewScopedCostCorrection, singleCardResearchList, readCostCorrection } from '../src/single-card-market-setup.js';

const input={productName:'テスト用付属パック',category:'パック',
  expectedCost:250,newCost:0,expectedQuantity:1};
function snapshot(){
  const s=emptyV2();s.revision=3000;
  s.inventoryLots=[
    {id:'target',product:'テスト用付属パック',category:'パック',condition:'未開封',
      quantity:1,unitCost:250,acquiredAt:'2026-04-01'},
    {id:'ordinary',product:'テスト用通常パック',category:'パック',
      quantity:2,unitCost:250},
    {id:'card1',product:'テストカードA SAR',productKey:'テストカードA SAR',
      category:'カード',condition:'良品',quantity:1,unitCost:0,
      cardNumber:'001/099',rarity:'SAR'},
    {id:'card2',product:'テストカードB',category:'カード',quantity:2,
      condition:'良品',unitCost:0}
  ];
  return s;
}
function stub(state=snapshot()){
  let payload=structuredClone(state),saves=0;
  return {
    get saves(){return saves;},
    async read(){return {revision:payload.revision,payload:structuredClone(payload)};},
    async save({expectedRevision,mutationId,payload:next}){
      assert.equal(expectedRevision,payload.revision);
      assert.equal(mutationId,readCostCorrection(input).mutationId);
      assert.equal(next.revision,expectedRevision+1);
      payload=structuredClone(next);saves++;
    }
  };
}
test('zero only the scoped exact lot; do not touch purchase, sales, quotes or other inventory',()=>{
  const s=snapshot();s.transactions.push({id:'tx1',type:'purchase',product:'test',price:250});
  s.marketQuotes.push({product:'test',price:800});
  const before=structuredClone(s);
  const v=previewScopedCostCorrection(s,input);
  assert.equal(v.state.inventoryLots[0].unitCost,0);
  assert.equal(v.state.inventoryLots[1].unitCost,250);
  assert.deepEqual(v.state.transactions,before.transactions);
  assert.deepEqual(v.state.marketQuotes,before.marketQuotes);
  assert.deepEqual(v.state.lotteries,before.lotteries);
  assert.equal(v.state.auditLog.at(-1).mutationId,readCostCorrection(input).mutationId);
  assert.equal(v.state.revision,s.revision+1);
  assert.deepEqual(s,before);
  const repeat=previewScopedCostCorrection(v.state,input);
  assert.equal(repeat.alreadyCorrect,true);
  assert.deepEqual(repeat.state,v.state);
});
test('exact product, category, quantity and approved cost fail closed',()=>{
  let s=snapshot();s.inventoryLots[0].unitCost=900;
  assert.throws(()=>previewScopedCostCorrection(s,input),/existing cost differs/);
  s=snapshot();s.inventoryLots[0].quantity=2;
  assert.throws(()=>previewScopedCostCorrection(s,input),/quantity/);
  s=snapshot();s.inventoryLots.push({...s.inventoryLots[0],id:'dup'});
  assert.throws(()=>previewScopedCostCorrection(s,input),/exactly one/);
  s=snapshot();s.inventoryLots[0].product='別の商品';
  assert.throws(()=>previewScopedCostCorrection(s,input),/exactly one/);
  assert.throws(()=>readCostCorrection({...input,expectedCost:-1}),/invalid private/);
});
test('card research export never includes cost, store, transaction or lot id',()=>{
  const s=snapshot();
  const v=singleCardResearchList({revision:3000,payload:s},new Date('2026-11-23T06:00:00Z'));
  assert.equal(v.lots,2);assert.equal(v.quantity,3);
  assert.match(v.text,/15:00 JST/);
  assert.match(v.text,/テストカードA SAR.*001\/099.*SAR/);
  assert.match(v.text,/カードラッシュ（買取リスト）/);
  assert.match(v.text,/アルテマ（ポケカチ）/);
  assert.match(v.text,/7日より古い価格/);
  assert.doesNotMatch(v.text,/card1|card2|原価|unitCost|250円/);
});



test('V2 setCardIdentity previously recorded card numbers are exported from lot.set',()=>{
  const state=snapshot();
  // The actual V2 field populated by setCardIdentity() is "set".
  state.inventoryLots[2].set='M6a 127/103';
  state.inventoryLots[3].set='PROMO 001/SV-P';
  const report=singleCardResearchList({revision:state.revision,payload:state},
    new Date('2026-11-23T06:00:00Z'));
  assert.match(report.text,/テストカードA SAR｜1枚｜番号要確認（識別情報不一致）｜M6a｜SAR/);
  assert.match(report.text,/テストカードB｜2枚｜001\/SV-P｜PROMO/);
  assert.match(report.text,/lot\.set（V2登録済みの識別情報）/);
});
test('V2 legacy purchase set is read when the inventory lot has no set',()=>{
  const state=snapshot();
  state.inventoryLots[3].sourceTransactionId='purchase-abc';
  state.transactions.push({id:'purchase-abc',type:'purchase',set:'mF 044/040'});
  const report=singleCardResearchList({revision:state.revision,payload:state},
    new Date('2026-11-23T06:00:00Z'));
  assert.match(report.text,/テストカードB｜2枚｜044\/040｜mF/);
});
