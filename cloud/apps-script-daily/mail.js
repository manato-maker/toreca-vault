import {parseLivePocketLottery} from '../src/livepocket-lottery.js';
import {applyChatCommand} from '../src/v2-command.js';
import {createHash} from './crypto.js';

const digest=s=>createHash('sha256').update(s).digest('hex');
const query='from:noreply@livepocket.jp newer_than:30d {subject:抽選申込完了 subject:抽選結果}';
const handler='hourlyLivePocket_';
const jobs=()=>ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()===handler);
function plain(p,depth=0){
  if(!p||depth>8||p.filename||p.body?.attachmentId)return '';
  if(p.mimeType==='text/plain' && p.body?.data && p.body.data.length<720000){
    return Utilities.newBlob(Utilities.base64DecodeWebSafe(p.body.data)).getDataAsString('UTF-8');
  }
  return /^multipart\//.test(p.mimeType)?(p.parts||[]).slice(0,32).map(child=>plain(child,depth+1)).filter(Boolean).join('\n'):'';
}
function classify(msg){
  const header=name=>String(msg.payload?.headers?.find(h=>h.name.toLowerCase()===name)?.value||'').trim();
  const from=header('from').match(/^(?:[^<>]*<)?(noreply@livepocket\.jp)>?$/i)?.[1];
  const auth=header('authentication-results');
  const authenticated=/^mx\.google\.com\s*;/i.test(auth)&&/(?:^|[;\s])dmarc=pass\b[^;]*\bheader\.from=livepocket\.jp(?=\s|;|$)/i.test(auth);
  if(!from||!authenticated)return null;
  return parseLivePocketLottery({authenticated,from,internalDate:msg.internalDate,subject:header('subject'),text:plain(msg.payload)});
}
// Use the mailbox solely for read-only search and fetch. No raw message,
// addresses, application numbers or Gmail identifiers are logged or stored.
export function scan(initial){
  let state=initial;
  const processed=new Map(initial.automation.livePocketSeen||[]);
  let pageToken,remaining=false,added=0,checked=0,pages=0;
  do{
    const result=Gmail.Users.Messages.list('me',{q:query,maxResults:100,...(pageToken?{pageToken}:{})});
    for(const {id} of result.messages||[]){
      const key=digest(id);
      if(processed.has(key))continue;
      if(checked>=50){remaining=true;break}
      const msg=Gmail.Users.Messages.get('me',id,{format:'full',fields:'id,internalDate,payload'});
      if(msg.id!==id)throw Error('message mismatch');
      checked++;
      const draft=classify(msg)?.draft;
      if(!draft){processed.set(key,'review');continue}
      const command={...draft.command,requestId:'mail:'+key};
      try{
        const plan=applyChatCommand(state,command);
        if(!plan.duplicate){state=plan.state;added++}
        processed.set(key,'ok');
      }catch(e){
        if(e instanceof TypeError||e.reasonCode||/ambiguous/.test(e.message))processed.set(key,'review');
        else throw e;
      }
    }
    pageToken=result.nextPageToken;
  }while(!remaining&&pageToken&&++pages<10);
  if(pageToken)remaining=true;
  if(checked)state.automation.livePocketSeen=[...processed].slice(-1500);
  return {state,checked,added,remaining,review:[...processed.values()].filter(v=>v==='review').length};
}
export function ensureTrigger(){
  const active=jobs();
  if(!active.length)ScriptApp.newTrigger(handler).timeBased().everyHours(1).create();
  return jobs().length;
}
