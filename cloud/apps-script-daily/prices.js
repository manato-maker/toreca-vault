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
