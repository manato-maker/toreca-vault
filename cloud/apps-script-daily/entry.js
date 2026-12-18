import {saleSummary,pastReceipt,accounts,registerRefs,supplement} from './accounts.js';
import {confirmVariant,defaultCardGrades,singlePanel,stockCards,cardQuotes} from './singles.js';
import {startHistory,reserveLedger,captureOpening,linkPull,openings,remember,trends,marketPanel,updatePrices,pricePanel,opening} from './prices.js';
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
  defaultCardGrades(value);
  return value;
}
export function save(store,state){
  validateState(state);
  const body=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(state),'application/json')).getBytes());
  const pieces=body.match(/.{1,7900}/g);
  if(pieces.length>28)throw Error('capacity');
  const slot=store.getProperty(prefix+'head')==='a'?'b':'a';
  const key=prefix+slot;
  const patch={[key]:JSON.stringify({n:pieces.length,sum:hash(body)}),...Object.fromEntries(pieces.map((p,i)=>[key+i,p]))};
  reserveLedger(store,patch);
  store.setProperties(patch);
  if(read(store,slot).revision!==state.revision)throw Error('verify');
  store.setProperty(prefix+'head',slot);
  return read(store);
}

const plainValue=s=>String(s??'').normalize('NFKC').trim();
const esc=s=>plainValue(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
// Independent from "separate": changing a handoff ID must never create a new sale.
const validTicket=id=>/^TV-\d{6}-[A-Z0-9]{5,16}$/.test(id);
const ticketOf=form=>plainValue(form.ticket).toUpperCase();
function ticketStatus(state,id){
  if(!validTicket(id))return '受付IDは TV-日付6桁-英数字5〜16文字で入力してください。';
  const tx=state.transactions.find(t=>t.ticket===id);
  const pending=state.automation.pending?.find(p=>p.form.ticket===id);
  const item=tx||pending?.form;
  if(!item)return id+(state.automation.dismissedTickets?.includes(id)?' · 待ち一覧から除外済み。履歴を確認してください。':' · 該当なし。再送前に日付・商品・店舗・数量でも照合してください。');
  const status=tx?'反映済み':item.kind==='注文'?'受取待ち':'確認待ち';
  const kind=item.kind||({purchase:'購入・受取',sale:'売却',opening:'開封','condition-change':'状態変更'})[item.type]||'取引';
  return [id,status,kind,item.date,item.store,item.product,'数量 '+item.quantity,tx?.total!=null?'合計 '+tx.total+'円':''].filter(Boolean).join(' · ');
}
function ticketPanel(state){
  const count=state.transactions.filter(t=>t.ticket).length;
  return '<details class="finance"><summary>引き継ぎ・受付IDの照合</summary><p>台帳の更新番号 '+state.revision+' · ID付き取引 '+count+'件 · 受取・確認待ち '+(state.automation.pending||[]).length+'件</p>'+
    '<form data-action="lookupTicket"><label>照合する受付ID<input name="ticket" required maxlength="26" placeholder="TV-年月日6桁-英数字"></label><button class="btn">登録状況を確認</button></form>'+
    '<small>照合だけでは在庫・履歴は変わりません。IDのない取引は履歴で確認できます。</small></details>';
}

function pendingPanel(state){
  const pending=state.automation.pending||[];
  if(!pending.length)return '';
  return '<section class="panel"><h2>受取・確認待ち（'+pending.length+'）</h2>'+pending.map(({id,form})=>
    '<p>'+(form.ticket?esc(form.ticket)+'<br>':'')+esc(form.date)+' · '+esc(form.kind)+'<br><strong>'+esc(form.product)+'</strong> '+esc(form.quantity)+
    (form.category==='カード'?'枚':esc(form.category))+' · '+esc(form.store)+'</p>'+
    '<button class="btn" data-resume="'+id+'">'+(form.kind==='注文'?'受取を報告':'内容を確認')+'</button> '+
    '<button class="btn" data-dismiss="'+id+'">一覧から外す</button>').join('')+'</section>';
}
function hold(store,state,form,command){
  const order=form.kind==='注文';
  const id=hash((order?'order':'review')+command.requestId);
  const pending=state.automation.pending??=[];
  if(pending.some(row=>row.id===id)||state.transactions.some(t=>t.pendingId===id))return page(state,{},'同じ報告は受付済みです。追加していません。');
  const fields=['kind','date','product','store','quantity','category','price','fee','condition','separate','cardSet','ticket'];
  pending.push({id,form:Object.fromEntries(fields.map(k=>[k,plainValue(form[k])]))});
  return page(save(store,state),{},order?'注文だけでは在庫は増えません。受取待ちに保存しました。':'在庫不足または対象が曖昧です。確認待ちに保存しました。');
}

const reviewToken=reviews=>hash(JSON.stringify(reviews.map(r=>r.key)));
function page(state,opts={},message=''){
  const user=PropertiesService.getUserProperties();
  const status=JSON.parse(user.getProperty('mailStatus')||'{}');
  const mail=status.error?'確認に失敗しました。再確認してください。':status.at?
    '最終確認 '+status.at+' · 要確認 '+(state.automation.mailReviews||[]).length+'件'+(status.remaining?' · 続きあり':''):'未接続';
  const enabled=user.getProperty('hourly')==='yes';
  const reviews=state.automation.mailReviews||[];
  const reviewList=reviews.length?'<details><summary>メール要確認 '+reviews.length+'件</summary>'+
    '<button class="btn" id="review-all" aria-expanded="false" aria-controls="review-confirm">すべて確認済みにする（'+reviews.length+'件）</button>'+
    '<div id="review-confirm" hidden>この一覧から外します。Gmailの既読状態・予定・在庫は変わりません。'+
    '<div><button class="btn" id="review-cancel">キャンセル</button> <button class="btn" data-batch="'+reviewToken(reviews)+'">'+reviews.length+'件を確認済みにする</button></div></div>'+
    '予定には未反映です。Gmailでご確認ください。'+reviews.map(r=>'<p>'+esc(r.date)+' · '+esc(r.domain)+' <button class="btn" data-checked="'+esc(r.key)+'">確認済みにする</button></p>').join('')+'</details>':'';
  const badge='<div class="warning" id="mail">'+(TV_MULTI?'抽選メール':'LivePocket')+' · '+(enabled?'1時間ごと':'自動確認オフ')+'<br>'+mail+
    '<br><button id="sync" class="btn">'+(enabled?'今すぐ確認':'自動取込を開始')+'</button>'+reviewList+'</div>';
  const now=new Date();
  const display={...state,transactions:state.transactions.map(t=>{
    const add=state.automation.expenses?.['tx-'+t.id];
    if(t.type!=='sale')return t;
    const extra=state.automation.travel?.['tx-'+t.id]?.value??0;
    return {...t,acquisitionCost:add?.cost??t.acquisitionCost,fee:(add?.fee??t.fee??0)+extra};
  })};
  const trend=trends(user,state,now);
  const html=renderDashboard(display,state.revision,String(opts.month||''),now,String(opts.type||'all'),'',{
    reporting:true,selectedDate:String(opts.date||'')})
    .replace('<div class="metrics">',match=>pricePanel(state,esc,now)+singlePanel(state,esc,now)+marketPanel(trend,esc)+saleSummary(state)+match)
    .replace('<section class="panel" id="history">',m=>m+ticketPanel(state)+openings(state,esc,now)+accounts(state,esc,today()))
    .replace('確定売却益','売却益（原価判明分）').replace('件の原価・費用確認済み売却','件の原価判明 · 費用空欄は0円').replaceAll('確定利益 ','純利益 ')
    .replace('STAGING · ','').replace('<main id="top">','<main id="top">'+(TV_MAIL?badge:'')+pendingPanel(state)).replace('Toreca Vault · ステージング','Toreca Vault')
    .replace(/<div class="warning">.*?<\/div>/,'<div class="warning">本人限定 · この台帳の登録分のみ集計しています。過去の参照分を含む年別収支は履歴から確認できます。</div>');
  return {html,trend:JSON.stringify(trend),message,view:['inventory','calendar','history'].includes(opts.view)?opts.view:'top',focus:!!opts.date};
}

function report(values={},message=''){
  const html=reportPage(today(),values,message)
    .replace(/<script[^>]*><\/script>/g,'')
    .replace('内容を確認してください。注文は','シングルは指定なしで美品登録。売却時は査定結果と実際の単価を入力してください。注文は')
    .replace('<button name="action" value="submit">',m=>'<details'+(values.ticket?' open':'')+'><summary>チャット連携（任意）</summary><label>引き継ぎ受付ID<input name="ticket" maxlength="26" value="'+esc(values.ticket)+'" '+(values.pendingId&&values.ticket?'readonly':'')+'></label><small>通常の報告は空欄のままで送信できます。</small></details>'+m)
    .replace('端末内で読み取り','端末内で確認')
    .replace('写真は送信されません。読み取った文字は送信前に編集できます。','写真は端末内だけで表示します。文字認識非対応の機種では商品・金額を入力してください。');
  return {html:values.pendingId?html.replace('<select name="kind">',m=>'<input type="hidden" name="pendingId" value="'+esc(values.pendingId)+'">'+m):html,view:'report'};
}

export function home(){
  return HtmlService.createHtmlOutput('<!doctype html><html lang="ja" style="background:#0b1220;color-scheme:dark"><head><meta charset="utf-8"><style id="theme"></style></head><body style="background:#0b1220;color:#eef5fa"><div id="notice" role="status" style="padding:12px;text-align:center;color:#80e3c6">Toreca Vault を読み込み中…</div><div id="screen"></div><script>'+TV_CLIENT+'</script></body></html>')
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
  if(TV_MAIL && action==='sync'){
    const user=PropertiesService.getUserProperties();
    const text=sync(true);
    return page(read(user),{view:'calendar'},text);
  }
  const lock=LockService.getUserLock();
  lock.waitLock(10000);
  try{
    const store=PropertiesService.getUserProperties();
    const state=read(store);
    if(action==='linkPull')return linkPull(state,form)?page(save(store,state),{view:'history'},'開封元を記録しました。'):page(state,{view:'history'},'開封元とカードを確認してください。');
    if(action==='snapshot')return page(state,{},startHistory(store,state)?'今日の記録を更新しました。':'履歴保存を停止しました。容量をご確認ください。');
    if(action==='target'){
      const boxes=trends(store,state).boxes;
      const v=plainValue(form.value);
      if(!boxes.some(b=>b.k===form.key)||v&&!/^[1-9]\d{0,6}$/.test(v))return page(state,{},'商品と目標額を確認してください。');
      const targets=state.automation.priceTargets??={};
      if(v)targets[form.key]=Number(v);else delete targets[form.key];
      return page(save(store,state),{},'目標額を更新しました。');
    }
    if(['variant','pastReceipt','refs','cards','stockCards','supplement'].includes(action)){
      const history=action==='pastReceipt'||action==='refs'||action==='supplement';
      const view=history?{view:'history'}:{};
      let n;
      try{
        n=action==='variant'?confirmVariant(state,form):action==='pastReceipt'?pastReceipt(state,form.rows,hash):action==='refs'?registerRefs(state,form.rows,today()):action==='cards'?cardQuotes(state,form.rows,today()):
          action==='stockCards'?stockCards(state,form.rows,today()):supplement(state,form);
      }catch{return page(read(store),view,'未反映です。型番・加工・日付・金額・照合IDを確認してください。')}
      if(!n)return page(state,view,'追加・変更はありません。');
      state.revision++;
      const result=save(store,state);
      if(action==='cards'||action==='stockCards'||action==='variant')remember(store,result);
      return page(result,view,(action==='variant'?'版の確認 ':action==='pastReceipt'?'棚卸前の売却 ':action==='cards'?'シングル価格 ':action==='refs'?'参照明細 ':action==='stockCards'?'保有カード ':'収支補足 ')+n+(action==='stockCards'?'枚':'件')+'を保存しました。');
    }
    if(action==='opening'||action==='prices'){
      const isPrice=action==='prices';
      let n;
      try{n=isPrice?updatePrices(state,form.prices):opening(state,form.boxes,today())}
      catch{return page(read(store),{},'未反映です。形式・状態・投稿日時・重複を確認してください。')}
      if(!n)return page(state,{},'追加・変更はありません。');
      const result=save(store,state);
      if(JSON.stringify(result.marketQuotes)!==JSON.stringify(state.marketQuotes)||JSON.stringify(result.inventoryLots)!==JSON.stringify(state.inventoryLots))throw Error('verify');
      const recorded=remember(store,result);
      if(!recorded)return page(result,{},'更新済みです。推移履歴の保存のみ失敗しました。');
      return page(result,{},isPrice?'買取価格 '+n+'件を反映しました。':'現在庫 '+n+'点を登録しました。購入・売却履歴には加えていません。');
    }
    if(TV_MAIL && action==='checkedAll'){
      const reviews=state.automation.mailReviews||[];
      if(!reviews.length)return page(state,{},'要確認のメールはありません。');
      if(options.token!==reviewToken(reviews))return page(state,{},'一覧が更新されたため変更していません。もう一度ご確認ください。');
      state.automation.mailReviews=[];
      return page(save(store,state),{},reviews.length+'件を確認済みにしました。Gmail・予定・在庫は変更していません。');
    }
    if(TV_MAIL && action==='checked'){
      state.automation.mailReviews=(state.automation.mailReviews||[]).filter(r=>r.key!==options.id);
      return page(save(store,state),{},'確認済みにしました。在庫と予定は変更していません。');
    }
    if(action==='lookupTicket')return page(state,{view:'history'},ticketStatus(state,ticketOf(form)));
    if(action==='check')return page(state,{},checkStorage(store));
    const pending=state.automation.pending||[];
    const target=pending.find(row=>row.id===(action==='submit'?form.pendingId:options.id));
    if(action==='resume'||action==='dismiss'||(action==='submit'&&form.pendingId)){
      if(!target)return page(state,{},'すでに処理された報告です。履歴をご確認ください。');
      if(action==='dismiss'){
        if(target.form.ticket)(state.automation.dismissedTickets??=[]).push(target.form.ticket);
        state.automation.pending=pending.filter(row=>row.id!==target.id);
        return page(save(store,state),{},'待ち一覧から外しました。取引履歴と在庫は変更していません。');
      }
      const order=target.form.kind==='注文';
      if(action==='resume')return report({...target.form,pendingId:target.id,...(order?{kind:'受取',date:today()}:{})},
        order?'実際の受取日、数量、金額を確認してください。':'対象の在庫と数量をご確認ください。');
      if(form.kind!==(order?'受取':target.form.kind))return page(state,{},'取引の種類をご確認ください。');
    }
    if(action==='report'){
      if(!options.pickup)return report();
      const wins=state.lotteries.filter(x=>x.id===options.pickup && x.source==='livepocket' && x.status==='当選' && x.receiptStatus==='未受取');
      if(wins.length!==1)return page(state,{view:'calendar'},'未受取の当選が見つかりません。');
      return report({kind:'受取',store:wins[0].store,product:wins[0].title,pickup:wins[0].id},'実際に受け取った日に送信してください。');
    }
    if(action!=='submit')return page(state,options);

    const ticket=target?.form.ticket||ticketOf(form);
    if(ticket){
      if(!validTicket(ticket))return report(form,ticketStatus(state,ticket));
      if(state.transactions.some(t=>t.ticket===ticket)||pending.some(p=>p!==target&&p.form.ticket===ticket)||state.automation.dismissedTickets?.includes(ticket))
        return page(state,{view:'history'},'追加していません。'+ticketStatus(state,ticket));
      form.ticket=ticket;
    }
    if(form.date>today())return report(form,'未来の日付は登録できません。');
    let plan,command;
    try{
      if(form.kind==='注文'){
        const checked=reportCommand({...form,kind:'購入'});
        if(!/^20\d\d-\d\d-\d\d$/.test(form.date)||!Number.isFinite(Date.parse(form.date))||new Date(form.date).toISOString().slice(0,10)!==form.date)throw new TypeError();
        return hold(store,state,form,checked);
      }
      command=reportCommand(form);
      if(command.category==='カード'&&command.type==='purchase'&&['','良品'].includes(command.condition))command.condition='美品';
      // A sale grade is evidence about proceeds, not an inventory selector.
      const grade=command.type==='sale'&&command.category==='カード'?command.condition:'';
      if(grade==='良品')command.condition='美品';
      const id=command.requestId;
      const digest=hash(JSON.stringify(command));
      const prior=state.transactions.find(t=>t.requestId===id);
      if(prior)return page(state,{view:'history'},prior.reportDigest===digest?'反映済みです。重複登録していません。':'同じ取引番号で内容が異なるため、追加していません。別取引の場合のみ識別番号を指定してください。');
      if(command.type==='sale'&&command.category==='カード'&&!form.separate&&state.transactions.some(t=>t.source==='past-receipt'&&t.date===command.date&&(t.store===command.store||t.total===command.quantity*command.unitPrice)))
        return report(form,'同日の買取票を登録済みです。別の売却に限り識別番号を入力してください。');
      if(command.type==='sale'&&!form.separate&&state.automation.salesRef?.some(r=>r.date===command.date&&r.gross===command.quantity*command.unitPrice&&r.category===command.category))
        return report(form,'参照明細に同日・同分類・同額の売却があります。別取引の場合のみ識別番号を指定してください。');
      if(command.type==='sale'&&command.category==='カード'){
        const matching=state.inventoryLots.filter(l=>l.category==='カード'&&plainValue(l.product).toLowerCase()===plainValue(command.product).toLowerCase()
          &&(!command.cardSet||plainValue(l.set).toLowerCase()===plainValue(command.cardSet).toLowerCase()));
        if(new Set(matching.map(l=>l.variant||'通常')).size>1)throw Error('ambiguous finish');
      }
      plan=applyChatCommand(state,grade?{...command,condition:''}:command);
      if(plan.duplicate)return page(state,{view:'history'},'処理済みです。');
      const tx=plan.state.transactions.find(t=>t.requestId===id);
      if(grade){
        tx.assessment=grade==='良品'?'美品':grade;
        tx.breakdown=[{product:'買取査定 '+tx.assessment,amountYen:tx.total}];
      }
      captureOpening(state,plan.state,tx);
      tx.reportDigest=digest;
      if(ticket)tx.ticket=ticket;
      if(target){
        tx.pendingId=target.id;
        plan.state.automation.pending=pending.filter(row=>row.id!==target.id);
      }
    }catch(e){
      if(e.message==='capacity')throw e;
      if(!target && command && ['sale','open-box','open-packs','remove-shrink'].includes(command.type)
        && /insufficient|not found|ambiguous|absent/i.test(e.message) && !e.reasonCode)return hold(store,state,form,command);
      if(e.reasonCode==='report-match')return report(form,'同じ取引の候補があります。別件に限り識別番号を入力してください。');
      if(e.reasonCode==='pickup-match')return report(form,'商品・店舗・受取日と当選内容をご確認ください。');
      return report(form,e instanceof TypeError?'分類・数量・日付を確認してください。売却には売却先と単価が必要です。':'確認待ちです。在庫数、商品名、店舗、状態をご確認ください。未登録です。');
    }
    const saved=save(store,plan.state);
    if(saved.transactions.filter(t=>t.requestId===command.requestId).length!==1)throw Error('receipt');
    remember(store,saved);
    return page(saved,{view:'history'},'履歴への反映を1件確認しました。');
  }finally{lock.releaseLock()}
}

import {scan,ensureTrigger} from 'vault-mail';
function sync(install=false){
  if(!TV_MAIL)return;
  const store=PropertiesService.getUserProperties();
  const lock=LockService.getUserLock();
  if(!lock.tryLock(8000))return '処理中です。少し待って再確認してください。';
  let stage='読込';
  try{
    const initial=read(store);
    const {state,checked,added,remaining,review}=scan(initial,value=>{stage=value});
    stage='保存';
    const result=checked?save(store,state):read(store);
    if(result.revision!==state.revision||result.transactions.length!==initial.transactions.length||
      result.inventoryLots.length!==initial.inventoryLots.length)throw Error('verify');
    if(new Date(Date.now()+32400000).getUTCHours()===15)remember(store,result);
    if(install){
      stage='定期設定';
      if(ensureTrigger()!==1)throw Error('trigger');
      store.setProperty('hourly','yes');
    }
    const status={at:new Date(Date.now()+32400000).toISOString().slice(0,16).replace('T',' '),checked,added,review,remaining,count:result.lotteries.length};
    store.setProperty('mailStatus',JSON.stringify(status));
    return 'メール確認 '+checked+'件・反映 '+added+'件・確認待ち '+review+'件・予定 '+result.lotteries.length+'件';
  }catch(e){
    const reason=String(e?.message||'');
    const code=[[/has not been used|not enabled|disabled|accessNotConfigured/i,'API未有効'],
      [/insufficient|permission|authorization|scope|access denied/i,'権限'],
      [/quota|rate limit|too many/i,'回数制限'],[/capacity|too large/i,'容量'],
      [/decode|byte|base64/i,'本文形式'],[/not a function/i,'実行形式'],
      [/parameter|arguments|invalid/i,'引数'],[/not defined/i,'未定義'],
      [/trigger/i,'実行数'],[/verify|checksum/i,'保存照合']].find(([re])=>re.test(reason))?.[1]||'未分類';
    store.setProperty('mailStatus',JSON.stringify({error:true,stage,code}));
    return 'メールの同期を完了できませんでした。'+stage+' · '+code;
  
  }finally{lock.releaseLock()}
}

export {sync};
