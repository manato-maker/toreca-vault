import {classifyLotteryMessage} from '../src/gmail-classifier.js';
import {createHash} from './crypto.js';
const digest=s=>createHash('sha256').update(s).digest('hex');
const games=/トレカ|トレーディングカード|ポケモンカード|ポケカ|ONE ?PIECE.*カード|ワンピース.*カード|遊戯王|ユニオンアリーナ|UNION ?ARENA|ドラゴンボール.*カード|デュエル・?マスターズ|ヴァイスシュヴァルツ/i;

function label(lines,labels){
  const re=new RegExp('^[・●■◆* ]*(?:'+labels+')[ ]*:[ ]*(.*)$','i');
  const found=[...new Set(lines.map(l=>l.match(re)?.[1]?.trim()).filter(Boolean))];
  if(found.length>1)throw Error('conflict');
  return found[0]||'';
}
function days(value){
  if(!value)return [];
  const hits=[...value.matchAll(/(?:(20\d\d)[年\/.\-])?(\d{1,2})[月\/.\-](\d{1,2})日?/g)];
  if(!hits.length&&/未定|後日/.test(value))return [];
  if(!hits.length||!hits[0][1]||hits.length>2)throw Error('date');
  const out=hits.map(([,y,m,d])=>[y||hits[0][1],m.padStart(2,'0'),d.padStart(2,'0')].join('-'));
  if(out[0]>out[out.length-1]||out.some(s=>!Number.isFinite(Date.parse(s))||new Date(s).toISOString().slice(0,10)!==s))throw Error('date');
  return out;
}
export function retailer({text,subject,domain,internalDate,authenticated}){
  const body=text.normalize('NFKC').replace(/\r/g,'');
  subject=subject.normalize('NFKC');
  if(!games.test(subject+'\n'+body)||!/(抽選|当選|当落|落選|応募完了|申込完了|ご用意できません)/.test(subject+'\n'+body))return {ignore:true};
  const lines=body.split('\n').map(l=>l.trim());
  const type=classifyLotteryMessage({subject,text:body}).kind;
  const receipt=type==='application'||/応募(?:を受け付けました|が完了しました)|申込(?:み)?受付完了/.test(body);
  const loss=/落選(?:となりました|しました|いたしました)|ご用意できませんでした/.test(body);
  const win=/当選(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(body);
  if(!receipt&&!win&&!loss&&/抽選販売(?:開始|のお知らせ)|応募受付中|応募はこちら|キャンペーン開催/.test(subject))return {ignore:true};
  if(!authenticated)return {};
  try{
    const id=label(lines,'応募(?:受付)?(?:番号|ID)|お?申(?:し)?込(?:み)?(?:受付)?(?:番号|ID)|エントリー(?:番号|ID)|抽選受付番号');
    const title=label(lines,'商品名|対象商品|抽選商品|応募商品|お申込み商品');
    const store=label(lines,'店舗名|応募店舗|販売店|ショップ名|ストア名|受取店舗|お受け取り店舗|受け取り店舗');
    const result=label(lines,'抽選結果|当落|結果');
    if(!/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(id)||!games.test(title)||!store||title.length>200||store.length>120||
      (result&&!['当選','落選'].includes(result))||!/^\d{12,14}$/.test(String(internalDate)))return {};
    const won=win||result==='当選',lost=loss||result==='落選';
    if((won&&lost)||(!won&&!lost&&!receipt)||((won||lost)&&receipt&&!result))return {};
    const date=new Date(Number(internalDate)+32400000).toISOString().slice(0,10);
    const announce=days(label(lines,'結果発表日?|抽選結果発表(?:予定)?日?|当選発表(?:予定)?日?|発表期間'));
    const pickup=days(label(lines,'受取期限日?|受け取り期限日?|受取期間|受け取り期間'));
    const buy=days(label(lines,'購入期限日?|購入期間|支払期限'));
    // The shared application reducer uses a single key for both directions.
    const livePocketKey='lottery:v1:'+digest(JSON.stringify(['retailer-v1',domain,id]));
    const command={livePocketKey,title,store,...(pickup.length?{receiveDeadline:pickup.at(-1)}:{}),...(buy.length?{purchaseDeadline:buy.at(-1)}:{})};
    if(won||lost)Object.assign(command,{type:'lottery-result-exact',status:won?'当選':'落選',resultDate:date});
    else Object.assign(command,{type:'lottery',status:'応募済',applicationDate:date,resultDate:announce[0]||'',resultDateEnd:announce[1]||''});
    return {draft:{command},retailer:true,announce};
  }catch{return {}}
}
