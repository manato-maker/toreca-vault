export const SOURCE='owner-chat-researched-single-buyback-v1';

export function dateToEpoch(date) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return NaN;
  const millis=Date.parse(date+'T00:00:00+09:00');
  return Number.isFinite(millis)&&new Date(millis+9*3600000).toISOString().slice(0,10)===date?millis:NaN;
}
export function ownerSingleReportedOffersForLot(quotes,lot,now=new Date()){
  if(lot?.category!=='カード'||!Array.isArray(quotes)||
    !(now instanceof Date)||Number.isNaN(now.getTime()))return [];
  const matching=quotes.filter(q=>{
    if(q.quoteBasis!==SOURCE||q.status!=='review'||q.evidenceVerified!==false||
      q.postUrl!==''||q.lotId!==lot.id||q.category!=='カード'||
      String(q.condition||'')!==String(lot.condition||'')||
      String(q.productKey||'')!==String(lot.productKey||lot.product||'')||
      !Number.isSafeInteger(q.price)||q.price<=0)return false;
    const posted=dateToEpoch(String(q.reportedDate||''));
    return Number.isFinite(posted)&&now.getTime()>=posted&&now.getTime()-posted<=7*86400000;
  });
  if(!matching.length)return [];
  matching.sort((a,b)=>String(b.reportedDate).localeCompare(String(a.reportedDate)));
  return matching.filter(q=>q.reportedDate===matching[0].reportedDate);
}
