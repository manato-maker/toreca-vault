import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const data={};
const store={getProperty:k=>data[k]??null,getProperties:()=>({...data}),setProperties:o=>Object.assign(data,o),setProperty:(k,v)=>data[k]=v,deleteProperty:k=>delete data[k]};
let locked=false;
const env={Utilities:{computeDigest:(a,t)=>[...createHash('sha256').update(t).digest()],DigestAlgorithm:{SHA_256:1},Charset:{UTF_8:1},getUuid:()=> 'token',
  gzip:b=>({getBytes:()=>gzipSync(b)}),ungzip:b=>({getDataAsString:()=>gunzipSync(b).toString()}),newBlob:b=>b,base64Encode:b=>b.toString('base64'),base64Decode:s=>Buffer.from(s,'base64')},
  PropertiesService:{getUserProperties:()=>store},LockService:{getUserLock:()=>({waitLock(){assert.ok(!locked);locked=true},releaseLock(){locked=false}})}};
runInNewContext(readFileSync(new URL('Code.gs',import.meta.url),'utf8'),env);
const run=(action,form={},options={})=>env.vaultRequest({action,form,options});
assert.match(run('check').message,/隔離テスト成功/);
assert.ok(!data['vault3:head']);
assert.match(run('report').html,/商品名/);
const form={kind:'購入',category:'BOX',date:'2025-12-01',product:'商品A',quantity:'3',store:'架空店',price:'1000',condition:'あり'};
const order={...form,kind:'注文',product:'通販品'};
assert.match(run('submit',order).message,/注文だけ/);
assert.match(run('submit',order).message,/受付済み/);
const ordered=env.Vault_.read(store);
assert.equal(ordered.inventoryLots.length,0);
const pendingId=ordered.automation.pending[0].id;
assert.match(run('resume',{},{id:pendingId}).html,/実際の受取日/);
const receipt={...order,kind:'受取',pendingId};
assert.match(run('submit',receipt).message,/1件/);
assert.match(run('submit',receipt).message,/処理された/);
assert.equal(env.Vault_.read(store).automation.pending.length,0);
assert.equal(env.Vault_.read(store).inventoryLots[0].quantity,3);
delete data['vault3:head'];
assert.match(run('submit',form).message,/1件/);
assert.match(run('submit',form).message,/反映済み/);
assert.match(run('submit',{...form,price:'99'}).message,/異なる/);
assert.match(run('submit',{...form,kind:'開封',quantity:'1'}).message,/1件/);
const sale={...form,kind:'売却',price:'2300',quantity:'1',fee:'100'};
assert.match(run('submit',sale).message,/1件/);
assert.match(run('submit',sale).message,/反映済み/);
assert.match(run('view').html,/確定利益 [￥¥]1,200/);
assert.match(run('submit',{...sale,quantity:'2'}).message,/確認待ち/);
assert.equal(env.Vault_.read(store).inventoryLots[0].quantity,1);
assert.match(run('submit',{...form,separate:'2'}).message,/1件/);
const before=data['vault3:head'];
store.setProperties=()=>{throw Error('interrupted')};
assert.throws(()=>run('submit',{...form,separate:'3'}));
assert.equal(data['vault3:head'],before);
assert.equal(locked,false);
console.log('PASS daily bundle: isolated storage, order, purchase, duplicate, mismatch, opening, sale, insufficient, separate, interruption');
if(!env.hourlyLivePocket_)process.exit(0);
delete data['vault3:head'];
store.setProperties=o=>Object.assign(data,o);
env.Utilities.base64DecodeWebSafe=s=>Buffer.from(s,'base64url');
env.Utilities.newBlob=b=>({getDataAsString:()=>Buffer.from(b).toString(),raw:b});
env.Utilities.gzip=b=>({getBytes:()=>gzipSync(b.raw)});
env.Utilities.ungzip=b=>({getDataAsString:()=>gunzipSync(b.raw).toString()});
env.LockService.getUserLock=()=>({tryLock:()=>true,waitLock(){},releaseLock(){}});
const jobs=[];
env.ScriptApp={getProjectTriggers:()=>jobs,newTrigger:name=>({timeBased(){return this},everyHours(n){assert.equal(n,1);return this},create(){jobs.push({getHandlerFunction:()=>name})}})};
let fetches=0;
env.Gmail={Users:{Messages:{list:(user,opts)=>{
  assert.match(opts.q,/from:noreply@livepocket.jp/);
  return {messages:[{id:'win'},{id:'entry'},{id:'bad'}]};
},get:(user,id)=>{
  fetches++;
  const win=id==='win';
  const subject='[LivePocket]'+(win?'抽選結果':'抽選申込完了')+'のお知らせ（1000000001）';
  const body='イベント名：ポケカ抽選販売（テスト品）\n会場：架空店\n申込番号：1000000001\n'+(win?'当選となりました。':'当選発表予定日：2026年12月17日');
  return {id,internalDate:'1797480000000',payload:{headers:[{name:'Subject',value:subject},{name:'From',value:'LivePocket <noreply@livepocket.jp>'},{name:'Authentication-Results',value:'mx.google.com; dmarc='+(id==='bad'?'fail':'pass')+' header.from=livepocket.jp'}],mimeType:'text/plain',body:{data:win?Buffer.from(body).toString('base64url'):Array.from(Buffer.from(body))}}};
}}}};
assert.match(run('sync').message,/反映 2件・確認待ち 1件・予定 1件/);
env.hourlyLivePocket_();
assert.match(run('sync').message,/反映 0件/);
assert.equal(jobs.length,1);
assert.equal(fetches,3);
const saved=env.Vault_.read(store);
assert.equal(saved.lotteries[0].status,'当選');
assert.equal(saved.lotteries[0].resultDate,'2026-12-17');
assert.equal(saved.transactions.length,0);
assert.equal(saved.inventoryLots.length,0);
assert.ok(!JSON.stringify(saved).includes('1000000001'));
const oldKey=saved.automation.mailReviews[0].key;
saved.automation.livePocketSeen.find(pair=>pair[0]===oldKey)[1]='review';
const closed=createHash('sha256').update('closed').digest('hex');
saved.automation.livePocketSeen.push([closed,'review']);
env.Vault_.save(store,saved);
env.Gmail.Users.Messages.list=()=>({messages:['win','entry','bad','closed'].map(id=>({id}))});
env.hourlyLivePocket_();
env.hourlyLivePocket_();
assert.equal(fetches,4);
assert.equal(env.Vault_.read(store).automation.mailReviews.length,1);
console.log('PASS Gmail: DMARC, reverse notification, replay, single trigger, no stock');
if(process.env.TV_BUILD_MAIL==='multi'){
  const messages=[
    ['抽選結果','抽選結果：当選'],
    ['応募完了','結果発表日：2026年12月18日〜12月20日\n受取期限：2026年12月23日'],
    ['抽選販売のお知らせ','当選者のみ通知'],
    ['抽選結果','当選者にのみご連絡します'],
    ['落選のお知らせ','抽選結果：落選','B22'],
    ['抽選結果','抽選結果：当選\n落選となりました。','C33'],
    ['抽選結果','抽選結果：当選','D44','fail'],
    ['抽選結果','抽選結果：当選','E55','pass','コンサート入場券']
  ];
  env.Gmail.Users.Messages.list=()=>({messages:messages.map((_,i)=>({id:'retailer'+i}))});
  env.Gmail.Users.Messages.get=(user,id)=>{
    const [subject,body,number='A11',auth='pass',product='ポケモンカード テスト']=messages[Number(id.slice(8))];
    const text='商品名：'+product+'\n応募番号：'+number+'\n受取店舗：架空店\n'+body;
    return {id,internalDate:'1797480000000',payload:{headers:[{name:'Subject',value:subject},{name:'From',value:'sales@shop.example'},{name:'Authentication-Results',value:'mx.google.com; dmarc='+auth+' header.from=shop.example'}],mimeType:'text/plain',body:{data:Buffer.from(text).toString('base64url')}}};
  };
  env.hourlyLivePocket_();
  const next=env.Vault_.read(store);
  assert.equal(next.lotteries.length,3);
  assert.equal(next.lotteries[1].resultDateEnd,'2026-12-20');
  assert.equal(next.lotteries[1].receiveDeadline,'2026-12-23');
  assert.equal(next.lotteries[1].status,'当選');
  assert.equal(next.lotteries[2].status,'落選');
  assert.equal(next.automation.mailReviews.length,4);
  assert.equal(next.inventoryLots.length,0);
  assert.match(run('sync').message,/反映 0件/);
  console.log('PASS multi: reversed mail, period, deadline, loss, ad, conditional, conflict, non-card and invalid sender');
}
const token=()=>run('view').html.match(/data-batch="([a-f0-9]+)"/)?.[1];
const first=token();
assert.ok(first);
const queued=env.Vault_.read(store);
queued.automation.mailReviews.push({key:'new',date:'2026-12-17',domain:'example.org'});
env.Vault_.save(store,queued);
assert.match(run('checkedAll',{},{token:first}).message,/変更していません/);
const current=token();
assert.notEqual(current,first);
assert.match(run('checkedAll',{},{token:current}).message,/件を確認済み/);
assert.equal(token(),undefined);
assert.match(run('checkedAll',{},{token:current}).message,/ありません/);
env.hourlyLivePocket_();
const final=env.Vault_.read(store);
assert.equal(final.automation.mailReviews.length,0);
for(const key of ['lotteries','transactions','inventoryLots'])assert.deepEqual(final[key],queued[key]);
assert.deepEqual(final.automation.livePocketSeen,queued.automation.livePocketSeen);
console.log('PASS batch acknowledgement: stale list, replay, hourly sync, ledger unchanged');
const boxes='商品A|あり|1|500|row1\n商品A|あり|1||row2\n商品B|テープ付き|1';
assert.match(run('opening',{boxes:boxes+'\n商品C|なし|1||row1'}).message,/未反映/);
assert.match(run('opening',{boxes}).message,/3点/);
assert.match(run('opening',{boxes}).message,/変更はありません/);
assert.equal(env.Vault_.read(store).transactions.length,0);
assert.equal(env.Vault_.read(store).inventoryLots[1].unitCost,null);
const post=(ms,shop='mimi_kaitori')=>'https://x.com/'+shop+'/status/'+String(BigInt(Date.now()-ms-1288834974657)*4194304n);
const prices='商品A|あり|900|'+post(60000)+'\n商品A|なし|5000|'+post(60000)+'\n商品B|テープ付き|500|'+post(60000,'AMTAF_SHOP')+'\n商品A|あり|1500|'+post(60000,'cardshop_allium')+'|限定';
assert.match(run('prices',{prices:prices+'\n商品A|あり|999|'+post(0,'wrong')}).message,/未反映/);
assert.match(run('prices',{prices}).message,/4件/);
assert.match(run('prices',{prices}).message,/変更はありません/);
assert.match(run('view').html,/2,300円.*3\/3点/);
assert.match(run('prices',{prices:'商品A|あり|700|'+post(1000)}).html,/1,900円.*3\/3点/);
assert.match(run('submit',sale).message,/1件/);
assert.match(run('submit',sale).message,/反映済み/);
assert.match(run('view').html,/1,200円.*2\/2点/);
console.log('PASS opening refs, price replay, reduction, condition, limited offer, valuation after sale');
