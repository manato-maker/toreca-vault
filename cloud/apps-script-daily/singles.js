import {SOURCE,dateToEpoch,ownerSingleReportedOffersForLot} from '../src/owner-single-buyback-view.js';
const clean=s=>String(s??'').normalize('NFKC').trim();
const code=s=>clean(s).toUpperCase().replace(/\s+/g,' ');
const valid=s=>/^[A-Z0-9-]{1,14} \d{1,4}\/(?:\d{1,4}|[A-Z0-9-]+-P)$/.test(code(s));
const yen=n=>n.toLocaleString('ja-JP')+'円';
const cards=state=>state.inventoryLots.filter(l=>l.category==='カード'&&l.quantity>0);
const finish=l=>l.variant||'通常';
const priceKey=l=>JSON.stringify([clean(l.product),code(l.set),finish(l)]);
// Normalize only current lots and their matching reference quotes.
// Historical assessments and explicit damage stay unchanged.
export function defaultCardGrades(state){
  const eligible=new Set();
  for(const lot of cards(state)){
    if(!lot.condition||lot.condition==='良品'){
      lot.condition='美品';
      eligible.add(lot.id);
    }
  }
  for(const q of state.marketQuotes){
    if(eligible.has(q.lotId)&&q.category==='カード'&&(!q.condition||q.condition==='良品'))q.condition='美品';
  }
}
export function stockCards(state,text,today){
  if(state.automation.cardOpening||cards(state).length||state.transactions.some(t=>t.category==='カード'&&t.source!=='past-receipt')||
    state.automation.pending?.some(p=>p.form?.category==='カード'))return 0;
  const seen=new Set();
  const lots=text.trim().split(/\r?\n/).map((line,i)=>{
    const f=line.split('|').map(clean);
    const [product,set,variant,n,cost]=f;
    if(f.length!==5||!product||!valid(set)||!variant||!/^\d{1,3}$/.test(n)||!+n||cost&&!/^[1-9]\d{0,7}$/.test(cost))throw Error('invalid card');
    const id=code(set)+'|'+variant;
    if(seen.has(id))throw Error('duplicate');
    seen.add(id);
    return {id:'card-opening-'+i,product,productKey:product,category:'カード',set,variant,quantity:+n,unitCost:cost?+cost:null,condition:'美品',source:'owner-opening'};
  });
  state.inventoryLots.push(...lots);
  state.automation.cardOpening=today;
  return lots.reduce((sum,l)=>sum+l.quantity,0);
}
export function cardQuotes(state,text,today){
  const available=cards(state);
  let n=0;
  for(const line of text.trim().split(/\r?\n/)){
    const fields=line.split('|').map(clean);
    const [product,set,variant,amount,date,url]=fields;
    const age=dateToEpoch(today)-dateToEpoch(date);
    if(fields.length!==6||!valid(set)||!product||!variant||variant==='要確認'||!/^[1-9]\d{0,7}$/.test(amount)||
      !Number.isFinite(age)||age<0||age>=7*86400000||
      !/^https:\/\/(?:premium\.gamepedia\.jp\/pokeca\/(?:card\/|card-list\?page=)|(?:www\.)?cardrush-pokemon\.jp\/|(?:www\.)?kaitori-toretoku\.jp\/)[A-Za-z0-9%_.?=&+/-]+$/.test(url))throw Error('invalid quote');
    const matches=available.filter(l=>priceKey(l)===priceKey({product,set,variant})&&l.condition==='美品'&&!l.identityNeedsReview);
    if(!matches.length)throw Error('not held');
    for(const l of matches){
      const sourceStore=url.includes('premium.gamepedia.jp/')?'カードラッシュ（攻略大百科経由）':url.includes('kaitori-toretoku.jp/')?'トレトク':'カードラッシュ';
      const prev=state.marketQuotes.find(q=>q.origin==='single-price'&&q.lotId===l.id&&q.sourceStore===sourceStore);
      if(prev&&prev.reportedDate>date)continue;
      if(prev&&prev.reportedDate===date&&prev.price===+amount&&prev.link===url)continue;
      if(prev)state.marketQuotes.splice(state.marketQuotes.indexOf(prev),1);
      state.marketQuotes.push({origin:'single-price',lotId:l.id,productKey:l.productKey||l.product,cardIdentity:code(set),category:'カード',condition:l.condition,
        claimedFinish:variant,price:+amount,unit:'card',sourceStore,quoteBasis:SOURCE,status:'review',evidenceVerified:false,postUrl:'',link:url,reportedDate:date});
      n++;
    }
  }
  return n;
}
export function singlePanel(state,esc,now){
  let total=0,count=0,covered=0;
  const list=cards(state).map(l=>{
    count+=l.quantity;
    const q=ownerSingleReportedOffersForLot(state.marketQuotes,l,now).sort((a,b)=>b.price-a.price)[0];
    if(q){total+=q.price*l.quantity;covered+=l.quantity}
    return '<article><b>'+esc(l.product)+'</b> × '+l.quantity+'<br>'+esc(l.set||'型番未確認')+' · '+esc(finish(l))+' · '+esc(l.condition||'状態未確認')+
      '<br>'+(q?yen(q.price)+' / 枚 · '+esc(q.reportedDate)+'<br>'+(q.link?'<a target="_blank" rel="noopener noreferrer" href="'+esc(q.link)+'">'+esc(q.sourceStore)+'</a>':esc(q.sourceStore)):'価格未確認')+picker(l,esc)+'</article>';
  }).join('');
  return '<section class="panel finance"><h2>シングルの参考評価額</h2><strong>'+(covered?yen(total):'未算定')+'</strong> · '+covered+'/'+count+'枚'+
    '<details><summary>カード別の買取価格</summary><p>型番・加工・状態が一致する調査価格。掲載日から7日以内の参考値だけを合算します。</p>'+list+
    '<details><summary>シングル価格を更新</summary><form data-action="cards"><label>シングル買取データ<textarea name="rows" required rows="4" maxlength="7200" placeholder="商品|型番|加工|単価|掲載日|出典URL"></textarea></label><button class="btn">シングル価格を反映</button></form></details>'+
    (!count&&!state.automation.cardOpening&&!state.transactions.some(t=>t.category==='カード'&&t.source!=='past-receipt')?'<details><summary>初回のみ · シングル現物登録</summary><form data-action="stockCards"><label>保有カードデータ<textarea required name="rows" rows="4" placeholder="商品|型番|加工|枚数|原価単価"></textarea></label><button class="btn">保有分のみ登録</button></form></details>':'')+'</details></section>';
}
const variants=['通常','ミラー','モンスターボールミラー','マスターボールミラー','袋入り未開封','開封済み'];
function picker(l,esc){
  if(finish(l)!=='要確認'||!valid(l.set))return '';
  return '<form data-action="variant"><input type="hidden" name="id" value="'+esc(l.id)+'"><label>'+esc(l.set)+' の版<select required name="variant"><option value="">版を選択</option>'+
    variants.map(v=>'<option>'+v+'</option>').join('')+'</select></label><button class="btn">'+esc(l.product)+'の版を保存</button></form>';
}
export function confirmVariant(state,{id,variant}){
  const lots=cards(state),lot=lots.find(l=>l.id===id);
  if(!lot||!valid(lot.set)||!variants.includes(variant))throw Error('variant');
  if(finish(lot)===variant)return 0;
  if(finish(lot)!=='要確認'||lots.some(l=>code(l.set)===code(lot.set)&&finish(l)===variant))throw Error('conflict');
  lot.variant=variant;
  return 1;
}
