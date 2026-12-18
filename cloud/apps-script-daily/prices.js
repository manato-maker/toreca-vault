import {buybackForLot,buybackOffersForLot} from '../src/buyback-quotes.js';

const shops={mimi_kaitori:'買取ミミ',cardshop_allium:'アリウム',amtaf_shop:'AMTAF'};
const clean=s=>String(s||'').normalize('NFKC').trim();
const key=s=>clean(s).toLowerCase().replace(/\s+/g,'');
const yen=n=>n.toLocaleString('ja-JP')+'円';
const stamp=t=>new Date(t+32400000).toISOString().slice(0,19)+'+09:00';
const id=q=>JSON.stringify([key(q.productKey||q.product),q.condition,q.sourceStore]);
const managed=q=>q.origin==='daily-box';
const cond=s=>s==='シュリンクなし'?'なし':s;

export function updatePrices(state,text,now=Date.now()){
  const rows=new Map(state.marketQuotes.filter(managed).map(q=>[id(q),q]));
  let changed=0;
  for(const line of text.trim().split(/\r?\n/)){
    const fields=line.split('|').map(clean);
    const [product,condition,amount,postUrl,flag='']=fields;
    const match=/^https:\/\/x\.com\/(mimi_kaitori|cardshop_allium|AMTAF_SHOP)\/status\/(\d{19})$/i.exec(postUrl);
    if(!match||!product||product.length>180||fields.length>5||!['あり','なし','テープ付き','テープなし','未開封','対象外'].includes(condition)
      ||!/^\d{1,7}$/.test(amount)||+amount<1||!['','限定','終了','当日'].includes(flag))throw Error('行の形式や出典を確認してください');
    if(/カートン|carton|ケース販売/i.test(product))throw Error('BOX単価を確認してください');
    const ms=Math.floor(Number(match[2])/4194304)+1288834974657;
    const postedAt=stamp(ms);
    if(ms>now+60000||now-ms>7*86400000)throw Error('投稿日時が対象外です');
    const q={origin:'daily-box',product,category:'BOX',condition,unit:'box',sourceStore:shops[match[1].toLowerCase()],
      postUrl,postedAt,price:+amount,status:flag==='終了'?'unavailable':'verified'};
    if(flag==='限定')q.quoteType='pickup_limited';
    if(flag==='当日'||flag==='限定')q.validUntil=postedAt.slice(0,10);
    if(/スタートデッキ100/.test(product)){
      if(/白箱|詰め合わせ|カートン|assortment|whitebox/i.test(product))throw Error('デッキ単品と外箱を確認してください');
      q.productIdentity='starter-deck-100-retail-single';
    }
    const prev=rows.get(id(q));
    if(prev&&prev.postedAt>postedAt)continue;
    if(flag!=='終了'&&[...rows.values()].some(v=>key(v.product)===key(product)&&v.condition===condition&&v.status==='verified'&&!v.quoteType&&+amount>=4*v.price))
      throw Error('単価が大幅に上昇しています。カートン価格を確認してください');
    if(prev&&prev.postedAt===postedAt){
      if(JSON.stringify(prev)===JSON.stringify(q))continue;
      if(flag!=='終了')throw Error('同時刻の価格が競合しています');
    }
    rows.set(id(q),q);changed++;
  }
  if(changed){
    state.marketQuotes=state.marketQuotes.filter(q=>!managed(q)).concat([...rows.values()].filter(q=>now-Date.parse(q.postedAt)<8*86400000));
    state.automation.boxChecked=stamp(now).slice(0,16).replace('T',' ');
  }
  return changed;
}

export function pricePanel(state,esc,now){
  const groups=new Map();
  const add=(lot,n)=>{
    const condition=cond(lot.condition);
    const k=JSON.stringify([key(lot.productKey||lot.product),condition]);
    if(!groups.has(k))groups.set(k,{...lot,condition,quantity:0});
    groups.get(k).quantity+=n;
  };
  for(const l of state.inventoryLots)if(l.category==='BOX'&&l.quantity>0)add(l,l.quantity);
  const quotes=state.marketQuotes;

  let total=0,count=0,covered=0;
  const cards=[...groups.values()].map(l=>{
    const best=buybackForLot(quotes,l,now);
    const offers=buybackOffersForLot(quotes,l,now);
    count+=l.quantity;
    if(best.status==='current'){total+=l.quantity*best.price;covered+=l.quantity}
    const values=Object.values(shops).map(shop=>{
      const q=offers.find(v=>v.sourceStore===shop)||quotes.find(v=>managed(v)&&id(v)===id({...l,sourceStore:shop}));
      if(!q||!managed(q))return '<div>'+shop+'<br>—</div>';
      const active=offers.includes(q);
      const label=active?'':q.status==='unavailable'?'終了':q.quoteType==='pickup_limited'?'限定・除外':'期限外';
      return '<div>'+shop+'<br><b>'+yen(q.price)+'</b><br><a target="_blank" rel="noopener noreferrer" href="'+esc(q.postUrl)+'">'+esc(q.postedAt.slice(5,10))+'</a> '+label+'</div>';
    }).join('');
    return '<article><b>'+esc(l.product)+' · '+esc(l.condition||'状態未設定')+'</b><p>'+(l.quantity?l.quantity+'点':'参考のみ')+
      (best.status==='current'?' · 最高 '+yen(best.price)+(l.quantity?' · 小計 '+yen(l.quantity*best.price):''):' · 評価対象外')+'</p><div class="prices">'+values+'</div></article>';
  }).join('');
  const init=state.automation.openingBoxes||state.inventoryLots.length||state.transactions.length?'':'<details><summary>初回のみ · BOX現物登録</summary><form id="opening-form"><label>現在庫データ<textarea required rows="5" name="boxes" placeholder="商品名|状態|点数|原価単価|照合元|取得日"></textarea></label><button class="btn">現在庫を一度だけ登録</button></form></details>';
  return '<section class="panel"  id="box-prices"><h2>BOXの参考評価額</h2><strong>'+(covered?yen(total):'未算定')+'</strong> · '+covered+'/'+count+'点'+
    '<p class="minor">最終更新 '+esc(state.automation.boxChecked||'未更新')+'<br>同じ状態の最高額を資産に反映。通常24時間有効。数量限定・期限外は除外。</p>'+
    '<details><summary>3店舗の買取価格を見る</summary>'+cards+
    '<details><summary>価格データを更新</summary><form id="price-form"><label>買取価格データ<textarea name="prices" maxlength="7200" required rows="4" placeholder="商品名|状態|円単価|X投稿URL"></textarea></label><button class="btn">価格を反映</button></form></details></details>'+init+'</section>';
}

export function opening(state,text,date){
  if(state.automation.openingBoxes||state.inventoryLots.length||state.transactions.length||state.automation.pending?.length)return 0;
  const seen=new Set();
  const lots=text.trim().split(/\r?\n/).map((line,i)=>{
    const fields=line.split('|').map(clean);
    const [product,condition,n,cost='',ref='',acquiredAt='']=fields;
    if((cost&&!/^\d{1,8}$/.test(cost))||ref.length>100||
       (acquiredAt&&(!/^20\d\d-\d\d-\d\d$/.test(acquiredAt)||new Date(acquiredAt).toISOString().slice(0,10)!==acquiredAt||acquiredAt>date)))throw Error('invalid source');
    const identity=ref?'ref:'+key(ref):JSON.stringify([key(product),condition]);
    if(fields.length<3||fields.length>6||!product||product.length>160||seen.has(identity)||!['あり','なし','未開封','テープ付き','テープなし','対象外'].includes(condition)||!/^\d{1,4}$/.test(n)||!+n)throw Error('invalid opening');
    seen.add(identity);
    return {id:'opening-box-'+i,category:'BOX',product,productKey:product,quantity:+n,condition,unitCost:cost?+cost:null,openingRef:ref,acquiredAt,source:'owner-opening'};
  });
  state.inventoryLots=lots;
  state.automation.openingBoxes={date};
  state.revision++;
  return lots.reduce((sum,l)=>sum+l.quantity,0);
}

import {ownerSingleReportedOffersForLot} from '../src/owner-single-buyback-view.js';
import {sales} from './accounts.js';
const stores=Object.values(shops);
const iso=now=>stamp(now.getTime()).slice(0,10);
const dayMs=86400000;
const seriesId=l=>JSON.stringify([key(l.productKey||l.product),cond(l.condition)]);
const trendPrefix='tv-trend:';
function sample(state,now){
  const boxes=new Map();
  let singles=0,cards=0,cardCount=0,cost=0,unknown=0;
  for(const l of state.inventoryLots){
    if(!l.quantity||!['BOX','カード'].includes(l.category))continue;
    if(l.unitCost==null)unknown+=l.quantity;
    else cost+=l.quantity*l.unitCost;
    if(l.category==='カード'){
      cardCount+=l.quantity;
      const p=Math.max(0,...ownerSingleReportedOffersForLot(state.marketQuotes,l,now).map(q=>q.price));
      if(p){cards+=l.quantity;singles+=p*l.quantity}
      continue;
    }
    const k=seriesId(l);
    if(!boxes.has(k)){
      const offers=buybackOffersForLot(state.marketQuotes,l,now);
      const qs=stores.map(s=>offers.find(q=>q.sourceStore===s));
      boxes.set(k,{name:l.product+' · '+cond(l.condition),k,n:0,cost:0,
        prices:qs.map(q=>q?.price||null),daily:qs.map(q=>q?.postedAt.slice(0,10)===iso(now)?q.price:null)});
    }
    const b=boxes.get(k);b.n+=l.quantity;
    b.cost=l.unitCost==null||b.cost==null?null:b.cost+l.unitCost*l.quantity;
  }
  let value=0,count=0,total=0;
  for(const b of boxes.values()){
    b.best=Math.max(...b.prices);
    total+=b.n;
    if(b.best){count+=b.n;value+=b.n*b.best}
  }
  const sold=sales(state).filter(r=>r.source!=='受付・照合待ち'&&r.cost!=null&&r.gross!=null);
  const profit=sold.reduce((s,r)=>s+r.gross-r.cost-(r.fee??0)-(r.extra??0),0);
  const full=count===total&&cards===cardCount;
  return {boxes:[...boxes.values()],assets:[count||!total?value:null,cards||!cardCount?singles:null,unknown?null:cost,
    full&&!unknown?value+singles-cost:null,sold.length?profit:null,count+cards,total+cardCount]};
}
function decodeMonth(v){
  return v?JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(v),'application/gzip')).getDataAsString('UTF-8')):{};
}
function encodeMonth(v){
  return Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(v),'application/json')).getBytes());
}
// Independent monthly records. Only these disposable records may be evicted to reserve both ledger slots.
function projectedSize(props){
  return Object.entries(props).reduce((n,[k,v])=>n+Buffer.byteLength(k)+Buffer.byteLength(v)+32,0);
}
export function reserveLedger(store,patch){
  const projected={...store.getProperties(),...patch};
  const months=Object.keys(projected).filter(k=>/^tv-trend:\d{4}-\d{2}$/.test(k)).sort();
  let bytes=projectedSize(projected);
  for(const k of months){
    if(bytes<=468000)break;
    bytes-=projected[k].length;
    store.deleteProperty(k);
  }
}
export function remember(store,state,now=new Date(),pricesOnly=false){
  try{
    const date=iso(now),k=trendPrefix+date.slice(0,7);
    const props=store.getProperties();
    const months=Object.keys(props).filter(x=>/^tv-trend:\d{4}-\d{2}$/.test(x)&&x!==k).sort();
    const data=decodeMonth(props[k]),s=sample(state,now);
    const rows=data[date]?.[1]||{};
    for(const b of s.boxes){
      if(b.daily.some(Boolean))rows[b.k]=b.daily;
      else delete rows[b.k];
    }
    if(pricesOnly&&(!Object.keys(rows).length||data[date]))return true;
    data[date]=[pricesOnly?null:s.assets,rows];
    const v=encodeMonth(data);
    if(v===props[k])return true;
    const retained=months.slice(-12).reduce((n,k)=>n+props[k].length,0);
    if(v.length>7500||retained+v.length>90000||projectedSize({...props,[k]:v})>468000){
      store.setProperty('trendPaused','1');return false;
    }
    if(months.length>=13&&!props[k])store.deleteProperty(months[0]);
    store.setProperty(k,v);
    if(props.trendPaused)store.deleteProperty('trendPaused');
    return store.getProperty(k)===v;
  }catch{return false}
}
// Reconstruct only a retained posting, never a prior portfolio or a missing day.
export function startHistory(store,state,now=new Date()){
  const yesterday=new Date(iso(new Date(+now-dayMs))+'T23:59:59+09:00');
  const previous={...state,marketQuotes:state.marketQuotes.filter(q=>managed(q)&&q.postedAt?.slice(0,10)===iso(yesterday))};
  const older=remember(store,previous,yesterday,true);
  return remember(store,state,now)&&older;
}
export function trends(store,state,now=new Date()){
  const days={},date=iso(now),start=iso(new Date(+now-364*dayMs));
  let error=false,bytes=0;
  try{
    for(const [k,v] of Object.entries(store.getProperties())){
      if(!k.startsWith(trendPrefix))continue;
      bytes+=v.length;
      try{for(const [d,row] of Object.entries(decodeMonth(v)))if(d>=start&&d<=date)days[d]=row}
      catch{error=true}
    }
  }catch{error=true}
  const s=sample(state,now);
  return {...s,days,date,stores,error,bytes,paused:!!store.getProperty("trendPaused"),targets:state.automation.priceTargets||{}};
}
export function marketPanel(info,esc){
  const {boxes,days,date,targets}=info;
  const n=boxes.reduce((s,b)=>s+b.n,0);
  const alerts=[];
  const prior=iso(new Date(Date.parse(date)-dayMs));
  const options=boxes.map((b,i)=>{
    const ps=b.prices.filter(Boolean),flags=[];
    const previous=days[prior]?.[1][b.k]||[];
    const older=Object.keys(days).filter(d=>d<date).flatMap(d=>days[d][1][b.k]||[]).filter(Boolean);
    for(let j=0;j<3;j++)if(b.daily[j]&&previous[j]){
      const change=100*(b.daily[j]-previous[j])/previous[j];
      if(Math.abs(change)>=10)flags.push(stores[j]+' 前日比 '+(change>0?'+':'')+change.toFixed(1)+'%');
    }
    if(older.length&&Math.max(...b.daily)>Math.max(...older))flags.push('記録最高値を更新');
    if(b.best&&b.best-Math.min(...ps)>=2000)flags.push('店舗差 '+yen(b.best-Math.min(...ps)));
    if(b.cost>0&&b.best*b.n>=2*b.cost)flags.push('原価の2倍以上');
    if(targets[b.k]&&b.best>=targets[b.k])flags.push('目標到達');
    if(flags.length)alerts.push('<article><b>'+esc(b.name)+'</b><br>'+flags.join(' · ')+'</article>');
    return '<option value="'+i+'">'+esc(b.name)+'</option>';
  }).join('');
  const route=(name,j)=>{
    let count=0,sum=0;
    const plan=boxes.map(b=>{
      const p=j<0?b.best:b.prices[j];
      if(!p)return '<br>'+esc(b.name)+' · 未取得';
      count+=b.n;sum+=p*b.n;
      return '<br>'+esc(b.name)+' ×'+b.n+' · '+(j<0?stores[b.prices.indexOf(p)]+' ':'')+yen(p*b.n);
    }).join('');
    return '<details><summary>'+name+' · '+(count?yen(sum):'未算定')+'（'+count+'/'+n+'点）</summary>'+
      '<label>交通費等の試算（円）<input type="number" min="0" step="1" data-sum="'+sum+'" placeholder="0"></label><output></output>'+plan+'</details>';
  };
  return '<section class="panel finance" id="trends"><h2>相場と資産の推移</h2><p>'+Object.keys(days).length+'日分の記録（価格のみの日を含む） · 売り時の目安 '+alerts.length+'件</p>'+
    (info.paused?'<p>容量のため推移の保存を一時停止中。取引を優先しています。</p>':'')+(info.error?'<p>一部の履歴を読み込めませんでした。</p>':'')+
    '<details><summary>推移グラフを見る</summary><label>表示する商品<select id="trend-item"><option value="-1">総資産 · BOXとシングル</option>'+options+'</select></label>'+
    '<label>期間<select id="trend-range">'+[7,30,90,180,365].map((d,i)=>'<option value="'+d+'" '+(i===1?'selected':'')+'>'+['7日','30日','90日','半年','1年'][i]+'</option>').join('')+'</select></label>'+
    '<div id="chart">グラフを準備中…</div><form data-action="target" id="target" hidden><input type="hidden" name="key"><label>目標売却単価（空欄で解除）<input type="number" min="1" max="9999999" name="value"></label><button class="btn">目標を保存</button></form>'+
    '<p>日本時間の同日分は更新。BOXは当日投稿の有効な通常価格のみ。欠測日は線をつなぎません。資産は最終記録時の参考額で未取得分を除きます。</p>'+
    '<small>履歴 '+info.bytes.toLocaleString('ja-JP')+' B · 最大90,000 B・1年表示。容量が少ない時は古い月から整理します。</small><form data-action="snapshot"><button class="btn">今日の記録を更新</button></form></details>'+
    '<details><summary>売り時の目安 · '+alerts.length+'件</summary>'+(alerts.join('')||'該当なし')+'</details>'+
    '<details><summary>BOXの売却先を比較</summary><p>価格取得済みの点数が異なる場合は同じ条件で比較できません。交通費は試算のみ。</p>'+route('分割売却',-1)+stores.map(route).join('')+'</details></section>';
}

// Card lots are linked explicitly. Never allocate the proceeds of an unrelated bulk receipt.
export function linkPull(state,form){
  const lot=state.inventoryLots.find(l=>l.category==='カード'&&l.quantity>0&&l.id===form.lot);
  const opening=state.transactions.find(t=>t.type==='opening'&&t.id===form.opening);
  if(!lot||!opening||lot.acquiredAt&&opening.date>lot.acquiredAt)return false;
  if(lot.openedFrom&&lot.openedFrom!==opening.id)return false;
  lot.openedFrom=opening.id;
  return true;
}
export function captureOpening(before,after,tx){
  const consumed=before.inventoryLots.map(l=>[l,l.quantity-(after.inventoryLots.find(v=>v.id===l.id)?.quantity||0)]).filter(([,n])=>n>0);
  if(tx.type==='opening'){
    const prices=consumed.map(([l,n])=>{
      const best=buybackForLot(before.marketQuotes,l);
      return best.status==='current'&&best.quote?.postedAt?.slice(0,10)===tx.date?best.price*n:null;
    });
    if(prices.length&&prices.every(Number.isFinite))tx.unopenedValue=prices.reduce((s,p)=>s+p,0);
  }
  if(tx.type==='sale'&&tx.category==='カード'){
    const pulls=consumed.filter(([l])=>l.openedFrom).map(([l,n])=>({id:l.openedFrom,quantity:n}));
    if(pulls.length)tx.pulls=pulls;
  }
}
export function openings(state,esc,now){
  const opened=state.transactions.filter(t=>t.type==='opening');
  const cards=state.inventoryLots.filter(l=>l.category==='カード'&&l.quantity>0);
  const available=cards.filter(l=>!l.openedFrom);
  return '<details><summary>開封収支 · '+opened.length+'件</summary><p>紐づけたカードの参考額と売却額を合算。未登録分と売却費用は含みません。未開封比較は開封日の記録がある場合のみです。</p>'+
    opened.map(o=>{
      let value=0,sold=0,count=0,missing=0;
      const labels=[];
      for(const l of cards.filter(l=>l.openedFrom===o.id)){
        const p=Math.max(0,...ownerSingleReportedOffersForLot(state.marketQuotes,l,now).map(q=>q.price));
        count+=l.quantity;if(!p)missing+=l.quantity;
        value+=l.quantity*p;labels.push(esc(l.product)+' ×'+l.quantity);
      }
      for(const t of state.transactions)for(const p of t.pulls||[])if(p.id===o.id){sold+=p.quantity*t.price;count+=p.quantity;labels.push(esc(t.product)+' 売却済 ×'+p.quantity)}
      const known=count&&!missing&&o.acquisitionCost!=null;
      return '<article>'+esc(o.date)+' '+esc(o.product)+' ×'+o.quantity+'<br>開封原価 '+yenOr(o.acquisitionCost)+' · '+labels.join('、')+
        '<br>売却 '+yen(sold)+' · 残存評価 '+(missing?'一部未取得':yen(value))+'<br>登録分の差額 '+yenOr(known?value+sold-o.acquisitionCost:null)+
        ' · 還元率 '+(known&&o.acquisitionCost?((value+sold)*100/o.acquisitionCost).toFixed(1)+'%':'—')+
        '<br>未開封との差 '+yenOr(count&&!missing&&o.unopenedValue!=null?value+sold-o.unopenedValue:null)+'</article>';
    }).join('')+
    (opened.length&&available.length?'<form data-action="linkPull"><label>開封した商品<select name="opening" required><option value="">選択</option>'+opened.map((o,i)=>'<option value="'+esc(o.id)+'">'+esc(o.date+' '+o.product)+' #'+(i+1)+'</option>').join('')+'</select></label><label>出たカード（同一在庫の全枚数）<select name="lot" required><option value="">選択</option>'+available.map((l,i)=>'<option value="'+esc(l.id)+'">'+esc(l.product+' '+(l.set||'')+' '+(l.variant||''))+' ×'+l.quantity+' #'+(i+1)+'</option>').join('')+'</select></label><button class="btn">開封元を記録</button></form>':'')+'</details>';
}
const yenOr=v=>v==null?'未算定':yen(v);
