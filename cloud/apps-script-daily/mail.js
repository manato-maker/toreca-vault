import {retailer} from './retailer.js';
import {parseLivePocketLottery} from '../src/livepocket-lottery.js';
import {applyChatCommand} from '../src/v2-command.js';
import {createHash} from './crypto.js';

const digest=s=>createHash('sha256').update(s).digest('hex');
const query=TV_MULTI?'newer_than:30d {from:noreply@livepocket.jp subject:抽選 subject:応募完了 subject:当選 subject:落選 subject:申込完了 subject:当落 subject:ご用意できませんでした subject:抽選申込み} {ポケモンカード ポケカ トレカ 遊戯王 ワンピース ONEPIECE "ONE PIECE" ユニオンアリーナ ドラゴンボール デュエルマスターズ ヴァイスシュヴァルツ from:noreply@livepocket.jp}':'from:noreply@livepocket.jp newer_than:30d {subject:抽選申込完了 subject:抽選結果}';
const handler='hourlyLivePocket_';
const jobs=()=>ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()===handler);
function plain(p,depth=0){
  if(!p||depth>8||p.filename||p.body?.attachmentId)return '';
  if(p.mimeType==='text/plain' && p.body?.data && p.body.data.length<720000){
    const data=p.body.data;
    const bytes=typeof data==='string'?Utilities.base64DecodeWebSafe(data):Array.from(data);
    return Utilities.newBlob(bytes).getDataAsString('UTF-8');
  }
  return /^multipart\//.test(p.mimeType)?(p.parts||[]).slice(0,32).map(child=>plain(child,depth+1)).filter(Boolean).join('\n'):'';
}
function classify(msg){
  const header=name=>String(msg.payload?.headers?.find(h=>h.name.toLowerCase()===name)?.value||'').trim();
  const address=header('from').match(/^(?:[^<>]*<)?([^\s<>@]+@([a-z0-9.-]+))>?$/i);
  const from=address?.[1]?.toLowerCase(),domain=address?.[2]?.toLowerCase();
  const auth=header('authentication-results');
  const verified=auth.match(/(?:^|[;\s])dmarc=pass\b[^;]*\bheader\.from=([a-z0-9.-]+)(?=\s|;|$)/i)?.[1]?.toLowerCase();
  const authenticated=/^mx\.google\.com\s*;/i.test(auth)&&!!domain&&verified===domain;
  const facts={authenticated,from,domain,internalDate:msg.internalDate,subject:header('subject'),text:plain(msg.payload)};
  if(from==='noreply@livepocket.jp'){
    if(!/抽選申込完了|抽選結果/.test(facts.subject))return {ignore:true};
    return parseLivePocketLottery(facts)||{};
  }
  if(!TV_MULTI||domain==='livepocket.jp')return {};
  return retailer(facts);
}
// Use the mailbox solely for read-only search and fetch. No raw message,
// addresses, application numbers or Gmail identifiers are logged or stored.
export function scan(initial,stage=()=>{}){
  let state=initial;
  const processed=new Map(initial.automation.livePocketSeen||[]);
  const reviews=initial.automation.mailReviews||[];
  const retry=new Set(reviews.filter(r=>r.domain==='livepocket.jp'&&processed.get(r.key)==='review').map(r=>r.key));
  const start=Date.now();
  let pageToken,remaining=false,added=0,checked=0,pages=0;
  do{
    stage("検索");
    const result=Gmail.Users.Messages.list('me',{q:query,maxResults:100,...(pageToken?{pageToken}:{})});
    for(const {id} of result.messages||[]){
      const key=digest(id);
      if(processed.has(key)&&!retry.delete(key))continue;
      if(checked>=40||Date.now()-start>35000){remaining=true;break}
      stage("取得");
      const msg=Gmail.Users.Messages.get('me',id,{format:'full',fields:'id,internalDate,payload'});
      if(msg.id!==id)throw Error('message mismatch');
      checked++;
      const markReview=()=>{
        processed.set(key,'review-v2');
        const when=Number(msg.internalDate);
        const date=Number.isFinite(when)?new Date(when+32400000).toISOString().slice(0,10):'';
        const domain=String(msg.payload?.headers?.find(h=>h.name.toLowerCase()==='from')?.value||'').match(/@([a-z0-9.-]{3,90})>?$/i)?.[1]||'送信元未確認';
        if(!reviews.some(r=>r.key===key))reviews.push({key,date,domain});
      };
      stage("解析");
      const info=classify(msg);
      if(info.ignore){processed.set(key,'ignore');continue}
      const draft=info.draft;
      if(!draft){markReview();continue}
      const command={...draft.command,requestId:'mail:'+key};
      try{
        stage("照合");
        const plan=applyChatCommand(state,command);
        if(!plan.duplicate){
          state=plan.state;added++;
          if(info.retailer){
            const row=state.lotteries.find(r=>r.id===plan.lotteryIds[0]);
            row.mailProvider='retailer';
            if(info.announce.length && !row.resultDate){
              row.resultDate=info.announce[0];row.resultDateEnd=info.announce[1]||'';
            }
          }
        }
        processed.set(key,'ok');
      }catch(e){
        if(e instanceof TypeError||e.reasonCode||/ambiguous/.test(e.message))markReview();
        else throw e;
      }
    }
    pageToken=result.nextPageToken;
  }while(!remaining&&pageToken&&++pages<10);
  if(pageToken)remaining=true;
  if(checked){
    state.automation.livePocketSeen=[...processed].slice(-1500);
    state.automation.mailReviews=reviews.filter(r=>!['ok','ignore'].includes(processed.get(r.key))).slice(-150);
  }
  return {state,checked,added,remaining,review:state.automation.mailReviews?.length||0};
}
export function ensureTrigger(){
  const active=jobs();
  if(!active.length)ScriptApp.newTrigger(handler).timeBased().everyHours(1).create();
  return jobs().length;
}
