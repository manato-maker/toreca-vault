import {dateToEpoch} from '../src/owner-single-buyback-view.js';
const fmt=n=>n==null?'未確定':n.toLocaleString('ja-JP')+'円';
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const amount=s=>{
  if(!s)return null;
  if(!/^\d{1,10}$/.test(s))throw Error('amount');
  return Number(s);
};
const clean=v=>String(v??'').normalize('NFKC').trim();
const groups=['BOX','パック','カード','その他'];
const names=['BOX・未開封品','バラパック','シングル','その他'];
const groupName=g=>names[groups.indexOf(g)]||'その他';
const gain=r=>valid(r.gross)&&valid(r.cost)&&(r.fee==null||valid(r.fee))?r.gross-r.cost-(r.fee??0)-(r.extra??0):null;
export function sales(state){
  const tx=state.transactions.filter(t=>t.type==='sale').map(t=>({
    key:'tx-'+t.id,date:t.date,product:t.product,category:t.category,store:t.store,quantity:t.cardCount||t.quantity,
    gross:valid(t.total)?t.total:valid(t.price)?t.price*t.quantity:null,cost:t.acquisitionCost??null,fee:t.fee??null,source:t.receipt?'棚卸前レシート':'現台帳',note:t.breakdown?.map(b=>b.product+' '+b.amountYen+'円').join(' / ')
  }));
  return tx.concat(state.automation.salesRef||[]).map(r=>{
    const fix=state.automation.expenses?.[r.key];
    const travel=state.automation.travel?.[r.key];
    if(travel)r={...r,extra:travel.value,note:[r.note,travel.note].filter(Boolean).join(' / ')};
    return fix?{...r,...fix,note:[r.note,fix.note].filter(Boolean).join(' / ')}:r;
  }).sort((a,b)=>b.date.localeCompare(a.date));
}
export function registerRefs(state,text,today){
  const prior=state.automation.salesRef??=[];
  const all=sales(state);
  let n=0;
  for(const line of text.trim().split(/\r?\n/)){
    const f=line.split('|').map(clean);
    const [key,date,category,product,store,q,gross,cost,fee,old,note]=f;
    if((f.length!==10&&f.length!==11)||(note&&note.length>160)||! /^(old|review)-[a-zA-Z0-9_-]{1,64}$/.test(key)||!Number.isFinite(dateToEpoch(date))||date>today||
      !groups.includes(category)||!product||!store||!amount(gross)||q&&!amount(q)||old&&!/^-?\d{1,10}$/.test(old))throw Error('row');
    const row={key,date,category,product,store,quantity:amount(q),gross:amount(gross),cost:amount(cost),fee:amount(fee),old:old?Number(old):null,
      source:key.startsWith('review-')?'受付・照合待ち':key.startsWith('old-intake')?'受付表':'旧台帳',...(note?{note}:{})};
    const prev=prior.find(r=>r.key===key);
    if(prev&&JSON.stringify(prev)===JSON.stringify(row))continue;
    if(prev||all.some(r=>r.date===date&&r.gross===row.gross&&r.product===product&&r.store===store))throw Error('duplicate');
    prior.push(row);all.push(row);n++;
  }
  return n;
}
export function supplement(state,form){
  const row=sales(state).find(r=>r.key===form.key);
  if(!row||row.source==='受付・照合待ち')throw Error('source');
  if(form.extra!=null){
    const value=amount(clean(form.extra)),note=clean(form.note);
    if(!note||note.length>160||value===null)throw Error('travel');
    if(row.extra===value)return 0;
    if(String(row.extra??'')!==form.previous)throw Error('stale');
    (state.automation.travel??={})[row.key]={value,note};
    return 1;
  }
  const cost=amount(clean(form.cost))??row.cost,fee=amount(clean(form.fee))??row.fee;
  const note=clean(form.note);
  if(!note||note.length>160||(cost==null&&fee==null)||valid(row.cost)&&row.cost!==cost||valid(row.fee)&&row.fee!==fee)throw Error('conflict');
  if(row.cost===cost&&row.fee===fee)return 0;
  const previous=state.automation.expenses?.[row.key]?.note;
  (state.automation.expenses??={})[row.key]={cost,fee,note:[previous,note].filter(Boolean).join(' / ')};
  return 1;
}
const csvCell=v=>{
  const s=String(v??'');
  return '"'+(typeof v==='string'&&/^\s*[=+@\-]/.test(s)?"'":'')+s.replaceAll('"','""')+'"';
};
function csv(rows){
  return [['照合ID','出典','日付','区分','商品','店舗','数量','売上','売却分原価','基本費用','追加交通費等','純利益（基本費用空欄は0円）','旧表示利益','根拠'],
    ...rows.map(r=>[r.key,r.source,r.date,groupName(r.category),r.product,r.store,r.quantity,r.gross,r.cost,r.fee,r.extra,gain(r),r.old,r.note])]
    .map(row=>row.map(csvCell).join(',')).join('\r\n');
}
function totals(label,rows){
  const settled=rows.filter(r=>gain(r)!==null);
  const sum=(field,rs)=>rs.reduce((a,r)=>a+field(r),0);
  const known=rows.filter(r=>valid(r.gross)&&valid(r.cost));
  const pending=rows.length-settled.length;
  const old=rows.filter(r=>r.old!=null);
  return '<article><b>'+label+' · '+rows.length+'件</b><p>売上 '+fmt(rows.every(r=>valid(r.gross))?sum(r=>r.gross,rows):null)+
    '<br>純利益 '+(pending?'未確定':'')+(settled.length?(pending?'（原価判明分 '+fmt(sum(gain,settled))+'）':fmt(sum(gain,settled))):pending?'':'取引なし')+
    (known.length?'<br>費用控除前の粗利益 '+fmt(sum(r=>r.gross-r.cost,known))+'（原価判明 '+known.length+'件）':'')+'</p><small>原価判明分の原価 '+fmt(settled.length?sum(r=>r.cost,settled):null)+' · 費用 '+fmt(settled.length?sum(r=>(r.fee??0)+(r.extra??0),settled):null)+
    '<br>未確定 '+pending+'件'+(old.length?' · 旧表示利益 '+fmt(sum(r=>r.old,old))+'（'+old.length+'件）':'')+'</small></article>';
}
export function accounts(state,esc,today){
  const all=sales(state),pending=all.filter(r=>r.source==='受付・照合待ち'),rows=all.filter(r=>r.source!=='受付・照合待ち');
  const years=[...new Set([today.slice(0,4),...all.map(r=>r.date.slice(0,4))])].sort().reverse();
  const parts=rs=>totals('シングルを除く',rs.filter(r=>r.category!=='カード'))+totals('シングル込み',rs)+
    groups.map(g=>rs.some(r=>r.category===g)?totals(groupName(g),rs.filter(r=>r.category===g)):'').join('');
  const detail=r=>'<article>'+esc(r.date)+' · '+esc(r.store)+' · '+esc(r.source)+'<br><b>'+esc(r.product)+'</b> '+(r.quantity==null?'':r.quantity+'点')+
    '<br>売上 '+fmt(r.gross)+' · 純利益 '+fmt(gain(r))+'<br><small>原価 '+fmt(r.cost)+' · 費用 '+(r.fee==null?'0円（空欄）':fmt(r.fee))+(r.extra!=null?' · 追加費用 '+fmt(r.extra):'')+' '+esc(r.note||'')+'</small>'+
    ((gain(r)===null||r.fee==null)&&r.source!=='受付・照合待ち'?'<details><summary>原価・費用を補足（片方のみ可）</summary><form data-action="supplement"><input name="key" type="hidden" value="'+esc(r.key)+'">'+
      [['cost','売却分の原価合計',r.cost],['fee','送料・手数料など（追加費用を除く）',r.fee]].map(([name,label,v])=>'<label>'+label+'（円）<input name="'+name+'" type="number" min="0" '+(valid(v)?'readonly value="'+v+'"':'')+'></label>').join('')+
      '<label>根拠・内訳<input required name="note" maxlength="160"></label><button class="btn">補足を保存</button></form></details>':'')+
    (r.source==='受付・照合待ち'?'':'<details><summary>追加の交通費などを設定</summary><form data-action="supplement"><input type="hidden" name="key" value="'+esc(r.key)+'"><input type="hidden" name="previous" value="'+(r.extra??'')+'">'+
      '<label>この明細に配分する合計額（円）<input type="number" name="extra" min="0" required value="'+(r.extra??'')+'"></label><p>同じ交通費は一度だけ計上してください。入力済みの追加額は置き換わります。</p><label>根拠・内訳<input required name="note" maxlength="160"></label><button class="btn">追加費用を保存</button></form></details>')+'</article>';
  const download=(rs,y)=>'<button class="btn" data-csv="'+y+'">明細CSVを保存</button><textarea hidden>'+escCSV(csv(rs))+'</textarea>';
  return '<section class="panel finance" id="annual"><h2>売却収支</h2><p>1月〜12月 · 売上から売却分の原価と費用を引いて集計。送料・手数料の空欄は0円で計算し、原価不明分は利益に含めません。旧表示利益は参考値です。照合待ちは集計外です。</p>'+
    moreReports(state,esc,rows)+'<details><summary>累計 · '+rows.length+'件</summary>'+parts(rows)+'</details>'+
    years.map(y=>{
      const rs=rows.filter(r=>r.date.startsWith(y+'-'));
      return '<details><summary>'+esc(y)+'年 · '+rs.length+'件</summary>'+parts(rs)+(rs.length?download(rs,y)+'<details><summary>売却明細と未確定の内訳</summary>'+rs.map(detail).join('')+'</details>':'')+'</details>';
    }).join('')+
    (pending.length?'<details><summary>照合待ち · '+pending.length+'件（集計外）</summary>'+download(pending,'pending')+pending.map(detail).join('')+'</details>':'')+
    (state.automation.openingBoxes?'<details><summary>初回棚卸より前のシングル買取票</summary><p>'+esc(state.automation.openingBoxes.date)+'より前の売却専用。現物は減らさず履歴・売上に1件追加します。</p><form data-action="pastReceipt"><label>買取票の明細<textarea required name="rows" rows="6" placeholder="日付|店|伝票番号|総枚数|合計&#10;品名|枚数|単価"></textarea></label><button class="btn">棚卸前の売却を記録</button></form></details>':'')+
    '<details><summary>過去の売却を参照用に追加</summary><p>在庫・取引履歴には追加しません。原価・費用は不明なら空欄にします。</p><form data-action="refs"><label>売却参照データ<textarea name="rows" rows="4" required maxlength="7400" placeholder="old-ID|日付|区分|商品|店|数量|売上|原価|費用|旧表示利益|根拠（任意）"></textarea></label><button class="btn">参照用に保存</button></form></details></section>';
}
function escCSV(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}

// An independently evidenced sale predating the first physical count never
// consumes the remaining physical count. Store one sale with line evidence.
export function pastReceipt(state,text,hash){
  const lines=text.trim().split(/\r?\n/);
  const header=lines.shift().split('|').map(clean);
  const [date,store,receipt,count,total]=header;
  const cutoff=state.automation.openingBoxes?.date;
  if(!cutoff||header.length!==5||!Number.isFinite(dateToEpoch(date))||date>=cutoff||!store||
    !/^[a-zA-Z0-9-]{2,50}$/.test(receipt)||!amount(count)||!amount(total)||!lines.length||lines.length>100)throw Error('header');
  let units=0,sum=0;
  const breakdown=lines.map(line=>{
    const f=line.split('|').map(clean);
    const [name,n,price]=f;
    if(f.length!==3||!name||!amount(n)||amount(price)===null)throw Error('item');
    units+=+n;sum+=n*price;
    return {product:name+' ×'+n,quantity:+n,unitPrice:+price,amountYen:n*price};
  });
  if(units!==+count||sum!==+total)throw Error('totals');
  const key='past-'+hash(JSON.stringify([date,store,receipt]));
  const prior=state.transactions.find(t=>t.id===key);
  if(prior&&prior.total===sum&&JSON.stringify(prior.breakdown)===JSON.stringify(breakdown))return 0;
  if(prior||sales(state).some(r=>r.date===date&&r.category==='カード'&&(r.store===store||r.gross===sum))||
     state.automation.pending?.some(p=>p.form?.category==='カード'&&p.form.date===date))throw Error('match');
  state.transactions.push({id:key,requestId:key,type:'sale',category:'カード',date,store,receipt,breakdown,
    product:'シングルまとめ売り '+units+'枚 · '+receipt,quantity:1,cardCount:units,price:sum,total:sum,
    acquisitionCost:null,fee:null,source:'past-receipt'});
  state.auditLog.push({mutationId:key,transactionId:key,revision:state.revision+1,kind:'past-receipt'});
  return 1;
}

export function saleSummary(state){
  if(!state.automation.salesRef?.length)return '';
  const rows=sales(state).filter(r=>r.source!=='受付・照合待ち');
  return '<section class="panel finance"><h2>累計収支（参照明細込み）</h2>'+
    totals('シングルを除く',rows.filter(r=>r.category!=='カード'))+totals('シングル込み',rows)+
    '<p>送料・手数料の空欄は0円で計算。原価不明分は利益に含めません。年別の内訳・CSVは「履歴」から確認できます。</p></section><h2>現台帳のみ</h2>';
}

export function moreReports(state,esc,rs){
  const grouped=(items,fn)=>{
    const m=new Map();
    for(const r of items){const k=fn(r);if(!m.has(k))m.set(k,[]);m.get(k).push(r)}
    return [...m];
  };
  const draws=(label,fn)=>'<details><summary>'+label+'</summary>'+grouped(state.lotteries,fn).map(([name,items])=>{
    const w=items.filter(i=>i.status==='当選').length,d=w+items.filter(i=>i.status==='落選').length;
    return '<article>'+esc(name||'未登録')+'<br><b>'+(d?(w/d*100).toFixed(1)+'%':'—')+'</b> · 当選 '+w+' / 結果判明 '+d+' · 集計外 '+(items.length-d)+'</article>';
  }).join('')+'</details>';
  return '<details><summary>抽選当選率</summary><p>当選・落選が明記された応募のみ。結果不明や購入済みだけの記録は除外します。</p>'+
    draws('店舗別',r=>r.store)+draws('商品別',r=>r.title||r.product)+draws('応募者別',r=>r.owner)+'</details>'+
    '<details><summary>シリーズ別・月別の利益</summary>'+
    grouped(rs,r=>r.date.slice(0,4)).map(([year,items])=>{
      const closed=items.filter(r=>r.category!=='カード');
      const groups=grouped(closed,r=>/30th/i.test(r.product)?'30th CELEBRATION':r.product.replace(/(?:シュリンク(?:あり|なし)|テープ付き)[）)]?$/,'').trim());
      const months=grouped(items,r=>r.date.slice(0,7));
      return '<details><summary>'+esc(year)+'年の内訳</summary><p>シリーズはシングル除外。30th表記はセットを含み、その他は商品名別です。</p>'+
        groups.map(([k,v])=>totals(esc(k),v)).join('')+'<h3>月別の純利益</h3>'+
        months.map(([k,v])=>totals(esc(k)+' シングル込み',v)+totals(esc(k)+' シングル除外',v.filter(r=>r.category!=='カード'))).join('')+'</details>';
    }).join('')+'</details>';
}
