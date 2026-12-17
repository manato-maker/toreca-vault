import {emptyV2,validateState} from '../../v2/core.js';
import {renderDashboard} from '../src/dashboard-view.js';
import {applyChatCommand} from '../src/v2-command.js';
import {parseReport,reportCommand,reportPage} from '../src/mobile-report.js';
import {createHash} from './crypto.js';

const hash = text=>createHash('sha256').update(text).digest('hex');
const today = ()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
const prefix='vault3:';
// One pointer changes after validating the alternate slot. Never initialize
// over corrupt data. Only the accessing user's own properties are used.
export function read(store, slot=store.getProperty(prefix+'head')){
  if(!slot) return emptyV2();
  if(!['a','b'].includes(slot))throw Error('pointer');
  const key=prefix+slot;
  const {n,sum}=JSON.parse(store.getProperty(key));
  if(!Number.isInteger(n)||n<1||n>28)throw Error('chunks');
  const parts=store.getProperties();
  const body=Array.from({length:n},(_,i)=>parts[key+i]).join('');
  if(hash(body)!==sum)throw Error('checksum');
  const value=JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(body),'application/gzip')).getDataAsString('UTF-8'));
  validateState(value);
  return value;
}
export function save(store,state){
  validateState(state);
  const body=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(state),'application/json')).getBytes());
  const pieces=body.match(/.{1,7900}/g);
  if(pieces.length>28)throw Error('capacity');
  const slot=store.getProperty(prefix+'head')==='a'?'b':'a';
  const key=prefix+slot;
  store.setProperties({[key]:JSON.stringify({n:pieces.length,sum:hash(body)}),...Object.fromEntries(pieces.map((p,i)=>[key+i,p]))});
  if(read(store,slot).revision!==state.revision)throw Error('verify');
  store.setProperty(prefix+'head',slot);
  return read(store);
}

function page(state,opts={},message=''){
  const html=renderDashboard(state,state.revision,String(opts.month||''),new Date(),String(opts.type||'all'),'',{
    reporting:true,selectedDate:String(opts.date||'')})
    .replace('STAGING · ','').replace('Toreca Vault · ステージング','Toreca Vault')
    .replace(/<div class="warning">.*?<\/div>/,'<div class="warning">本人限定 · この台帳の登録分のみ集計しています。旧版のデータは含みません。</div>');
  return {html,message,view:['inventory','calendar','history'].includes(opts.view)?opts.view:'top',focus:!!opts.date};
}

function report(values={},message=''){
  const html=reportPage(today(),values,message)
    .replace(/<script[^>]*><\/script>/g,'')
    .replace('端末内で読み取り','端末内で確認')
    .replace('写真は送信されません。読み取った文字は送信前に編集できます。','写真は端末内だけで表示します。文字認識非対応の機種では商品・金額を入力してください。');
  return {html,view:'report'};
}

export function home(){
  return HtmlService.createHtmlOutput('<!doctype html><html lang="ja"><head><meta charset="utf-8"><style id="theme"></style></head><body style="background:#0b1220;color:#eef5fa"><div id="notice" role="status" style="padding:12px;text-align:center;color:#80e3c6">Toreca Vault を読み込み中…</div><div id="screen"></div><script>'+TV_CLIENT+'</script></body></html>')
    .setTitle('Toreca Vault').addMetaTag('viewport','width=device-width, initial-scale=1');
}

function checkStorage(store){
  // Test a separate tiny record, never a real financial transaction.
  const key='selfcheck';
  const token=Utilities.getUuid();
  store.setProperty(key,token);
  if(store.getProperty(key)!==token)throw Error('storage');
  store.deleteProperty(key);
  let sample=emptyV2();
  const form={kind:'購入',product:'動作確認用BOX',store:'架空店',date:today(),category:'BOX',quantity:'2',condition:'あり',price:'1000'};
  for(const f of [form,{...form,kind:'売却',quantity:'1',price:'2300',fee:'100'}]){
    for(let i=0;i<2;i++)sample=applyChatCommand(sample,reportCommand(f)).state;
  }
  const testStore=PropertiesService.getUserProperties();
  const sandbox={getProperty:k=>testStore.getProperty('test:'+k),getProperties:()=>Object.fromEntries(Object.entries(testStore.getProperties()).filter(([k])=>k.startsWith('test:')).map(([k,v])=>[k.slice(5),v])),
    setProperty:(k,v)=>testStore.setProperty('test:'+k,v),setProperties:o=>testStore.setProperties(Object.fromEntries(Object.entries(o).map(([k,v])=>['test:'+k,v])))};
  save(sandbox,sample);
  const saved=read(sandbox);
  if(saved.transactions.length!==2||saved.inventoryLots[0].quantity!==1||saved.transactions[1].total!==2300||saved.transactions[1].acquisitionCost!==1000||saved.transactions[1].fee!==100)throw Error('test');
  return '隔離テスト成功 · 購入1件・売却1件・残り1BOX・売上2,300円・利益1,200円。台帳への追加なし。';
}

export function request(input){
  if(!input || JSON.stringify(input).length>8000)throw Error('invalid');
  const {action,form={},options={}}=input;
  if(action==='preview'){
    const v=parseReport(form.text,today(),form.fromPhoto==='yes');
    return report(v,v.multiple?'商品を1つずつ入力してください。':'入力欄をご確認ください。まだ登録していません。');
  }
  const lock=LockService.getUserLock();
  lock.waitLock(10000);
  try{
    const store=PropertiesService.getUserProperties();
    const state=read(store);
    if(action==='check')return page(state,{},checkStorage(store));
    if(action==='report'){
      if(!options.pickup)return report();
      const wins=state.lotteries.filter(x=>x.id===options.pickup && x.source==='livepocket' && x.status==='当選' && x.receiptStatus==='未受取');
      if(wins.length!==1)return page(state,{view:'calendar'},'未受取の当選が見つかりません。');
      return report({kind:'受取',store:wins[0].store,product:wins[0].title,pickup:wins[0].id},'実際に受け取った日に送信してください。');
    }
    if(action!=='submit')return page(state,options);
    if(form.kind==='注文')return report(form,'注文だけでは在庫に入りません。届いた時に受取を報告してください。');
    if(form.date>today())return report(form,'未来の日付は登録できません。');
    let plan,command;
    try{
      command=reportCommand(form);
      const id=command.requestId;
      const digest=hash(JSON.stringify(command));
      const prior=state.transactions.find(t=>t.requestId===id);
      if(prior)return page(state,{view:'history'},prior.reportDigest===digest?'反映済みです。重複登録していません。':'同じ取引番号で内容が異なるため、追加していません。別取引の場合のみ識別番号を指定してください。');
      plan=applyChatCommand(state,command);
      if(plan.duplicate)return page(state,{view:'history'},'処理済みです。');
      plan.state.transactions.find(t=>t.requestId===id).reportDigest=digest;
    }catch(e){
      if(e.reasonCode==='report-match')return report(form,'同じ取引の候補があります。別件に限り識別番号を入力してください。');
      if(e.reasonCode==='pickup-match')return report(form,'商品・店舗・受取日と当選内容をご確認ください。');
      return report(form,e instanceof TypeError?'分類・数量・日付を確認してください。売却には売却先と単価が必要です。':'確認待ちです。在庫数、商品名、店舗、状態をご確認ください。未登録です。');
    }
    const saved=save(store,plan.state);
    if(saved.transactions.filter(t=>t.requestId===command.requestId).length!==1)throw Error('receipt');
    return page(saved,{view:'history'},'履歴への反映を1件確認しました。');
  }finally{lock.releaseLock()}
}
