var Vault_=(()=>{var he=Object.defineProperty;var xn=Object.getOwnPropertyDescriptor;var Sn=Object.getOwnPropertyNames;var kn=Object.prototype.hasOwnProperty;var Dn=(e,t)=>{for(var r in t)he(e,r,{get:t[r],enumerable:!0})},En=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of Sn(t))!kn.call(e,a)&&a!==r&&he(e,a,{get:()=>t[a],
enumerable:!(n=xn(t,a))||n.enumerable});return e};var On=e=>En(he({},"__esModule",{value:!0}),e);var qi={};Dn(qi,{home:()=>Oi,read:()=>at,request:()=>Ni,save:()=>W,sync:()=>ln});function We(e){let t=0;for(let r of e){let n=r.codePointAt(0);t+=n<=127?1:n<=2047?2:n<=65535?3:4}return t}var M={byteLength:We};var be="owner-chat-researched-single-buyback-v1";function wt(e){if(!/^\d{4}-\d{2}-\d{2}$/.test(e))return NaN;let t=Date.parse(e+"T00:00:00+09:00");return Number.isFinite(t)&&new Date(
t+9*36e5).toISOString().slice(0,10)===e?t:NaN}function xt(e,t,r=new Date){if(t?.category!=="カード"||!Array.isArray(e)||!(r instanceof Date)||Number.isNaN(r.getTime()))return[];
let n=e.filter(a=>{if(a.quoteBasis!==be||a.status!=="review"||a.evidenceVerified!==!1||a.postUrl!==""||a.lotId!==t.id||a.category!=="カード"||String(a.condition||"")!==String(t.
condition||"")||String(a.productKey||"")!==String(t.productKey||t.product||"")||!Number.isSafeInteger(a.price)||a.price<=0)return!1;let o=wt(String(a.reportedDate||""));return Number.
isFinite(o)&&r.getTime()>=o&&r.getTime()-o<=7*864e5});return n.length?(n.sort((a,o)=>String(o.reportedDate).localeCompare(String(a.reportedDate))),n.filter(a=>a.reportedDate===n[0].
reportedDate)):[]}var H=e=>e==null?"未確定":e.toLocaleString("ja-JP")+"円",tt=e=>Number.isSafeInteger(e)&&e>=0,Y=e=>{if(!e)return null;if(!/^\d{1,10}$/.test(e))throw Error("amount");return Number(
e)},ct=e=>String(e??"").normalize("NFKC").trim(),ve=["BOX","パック","カード","その他"],Cn=["BOX・未開封品","バラパック","シングル","その他"],Ze=e=>Cn[ve.indexOf(
e)]||"その他",At=e=>tt(e.gross)&&tt(e.cost)&&(e.fee==null||tt(e.fee))?e.gross-e.cost-(e.fee??0)-(e.extra??0):null;function St(e){return e.transactions.filter(r=>r.type==="sale").
map(r=>({key:"tx-"+r.id,date:r.date,product:r.product,category:r.category,store:r.store,quantity:r.cardCount||r.quantity,gross:tt(r.total)?r.total:tt(r.price)?r.price*r.quantity:null,
cost:r.acquisitionCost??null,fee:r.fee??null,source:r.receipt?"棚卸前レシート":"現台帳",note:r.breakdown?.map(n=>n.product+" "+n.amountYen+"円").join(" / ")})).concat(e.
automation.salesRef||[]).map(r=>{let n=e.automation.expenses?.[r.key],a=e.automation.travel?.[r.key];return a&&(r={...r,extra:a.value,note:[r.note,a.note].filter(Boolean).join(" / ")}),
n?{...r,...n,note:[r.note,n.note].filter(Boolean).join(" / ")}:r}).sort((r,n)=>n.date.localeCompare(r.date))}function Ge(e,t,r){var c;let n=(c=e.automation).salesRef??(c.salesRef=[]),
a=St(e),o=0;for(let i of t.trim().split(/\r?\n/)){let s=i.split("|").map(ct),[u,l,p,f,d,g,m,h,b,v,w]=s;if(s.length!==10&&s.length!==11||w&&w.length>160||!/^(old|review)-[a-zA-Z0-9_-]{1,64}$/.
test(u)||!Number.isFinite(wt(l))||l>r||!ve.includes(p)||!f||!d||!Y(m)||g&&!Y(g)||v&&!/^-?\d{1,10}$/.test(v))throw Error("row");let x={key:u,date:l,category:p,product:f,store:d,quantity:Y(
g),gross:Y(m),cost:Y(h),fee:Y(b),old:v?Number(v):null,source:u.startsWith("review-")?"受付・照合待ち":u.startsWith("old-intake")?"受付表":"旧台帳",...w?{note:w}:{}},D=n.
find(N=>N.key===u);if(!(D&&JSON.stringify(D)===JSON.stringify(x))){if(D||a.some(N=>N.date===l&&N.gross===x.gross&&N.product===f&&N.store===d))throw Error("duplicate");n.push(x),a.push(
x),o++}}return o}function tr(e,t){var i,s;let r=St(e).find(u=>u.key===t.key);if(!r||r.source==="受付・照合待ち")throw Error("source");if(t.extra!=null){let u=Y(ct(t.extra)),
l=ct(t.note);if(!l||l.length>160||u===null)throw Error("travel");if(r.extra===u)return 0;if(String(r.extra??"")!==t.previous)throw Error("stale");return((i=e.automation).travel??(i.
travel={}))[r.key]={value:u,note:l},1}let n=Y(ct(t.cost))??r.cost,a=Y(ct(t.fee))??r.fee,o=ct(t.note);if(!o||o.length>160||n==null&&a==null||tt(r.cost)&&r.cost!==n||tt(r.fee)&&r.fee!==
a)throw Error("conflict");if(r.cost===n&&r.fee===a)return 0;let c=e.automation.expenses?.[r.key]?.note;return((s=e.automation).expenses??(s.expenses={}))[r.key]={cost:n,fee:a,note:[
c,o].filter(Boolean).join(" / ")},1}var Nn=e=>{let t=String(e??"");return'"'+(typeof e=="string"&&/^\s*[=+@\-]/.test(t)?"'":"")+t.replaceAll('"','""')+'"'};function qn(e){return[["\
照合ID","出典","日付","区分","商品","店舗","数量","売上","売却分原価","基本費用","追加交通費等","純利益（基本費用空欄は0円）","旧表示利益",
"根拠"],...e.map(t=>[t.key,t.source,t.date,Ze(t.category),t.product,t.store,t.quantity,t.gross,t.cost,t.fee,t.extra,At(t),t.old,t.note])].map(t=>t.map(Nn).join(",")).join(`\r
`)}function lt(e,t){let r=t.filter(i=>At(i)!==null),n=(i,s)=>s.reduce((u,l)=>u+i(l),0),a=t.filter(i=>tt(i.gross)&&tt(i.cost)),o=t.length-r.length,c=t.filter(i=>i.old!=null);return"\
<article><b>"+e+" · "+t.length+"件</b><p>売上 "+H(t.every(i=>tt(i.gross))?n(i=>i.gross,t):null)+"<br>純利益 "+(o?"未確定":"")+(r.length?o?"（原価判明分 "+H(n(At,r))+
"）":H(n(At,r)):o?"":"取引なし")+(a.length?"<br>費用控除前の粗利益 "+H(n(i=>i.gross-i.cost,a))+"（原価判明 "+a.length+"件）":"")+"</p><small>原価判明分の原価 "+
H(r.length?n(i=>i.cost,r):null)+" · 費用 "+H(r.length?n(i=>(i.fee??0)+(i.extra??0),r):null)+"<br>未確定 "+o+"件"+(c.length?" · 旧表示利益 "+H(n(i=>i.old,c))+"（"+c.length+
"件）":"")+"</small></article>"}function er(e,t,r){let n=St(e),a=n.filter(l=>l.source==="受付・照合待ち"),o=n.filter(l=>l.source!=="受付・照合待ち"),c=[...new Set([
r.slice(0,4),...n.map(l=>l.date.slice(0,4))])].sort().reverse(),i=l=>lt("シングルを除く",l.filter(p=>p.category!=="カード"))+lt("シングル込み",l)+ve.map(p=>l.some(f=>f.
category===p)?lt(Ze(p),l.filter(f=>f.category===p)):"").join(""),s=l=>"<article>"+t(l.date)+" · "+t(l.store)+" · "+t(l.source)+"<br><b>"+t(l.product)+"</b> "+(l.quantity==null?"":
l.quantity+"点")+"<br>売上 "+H(l.gross)+" · 純利益 "+H(At(l))+"<br><small>原価 "+H(l.cost)+" · 費用 "+(l.fee==null?"0円（空欄）":H(l.fee))+(l.extra!=null?" · 追加費用 "+
H(l.extra):"")+" "+t(l.note||"")+"</small>"+((At(l)===null||l.fee==null)&&l.source!=="受付・照合待ち"?'<details><summary>原価・費用を補足（片方のみ可）</summary><form data-action="suppleme\
nt"><input name="key" type="hidden" value="'+t(l.key)+'">'+[["cost","売却分の原価合計",l.cost],["fee","送料・手数料など（追加費用を除く）",l.fee]].map(([p,
f,d])=>"<label>"+f+'（円）<input name="'+p+'" type="number" min="0" '+(tt(d)?'readonly value="'+d+'"':"")+"></label>").join("")+'<label>根拠・内訳<input required name="note" maxlengt\
h="160"></label><button class="btn">補足を保存</button></form></details>':"")+(l.source==="受付・照合待ち"?"":'<details><summary>追加の交通費などを設定</summary><form data-action=\
"supplement"><input type="hidden" name="key" value="'+t(l.key)+'"><input type="hidden" name="previous" value="'+(l.extra??"")+'"><label>この明細に配分する合計額（円）<input type="number" name="ex\
tra" min="0" required value="'+(l.extra??"")+'"></label><p>同じ交通費は一度だけ計上してください。入力済みの追加額は置き換わります。</p><label>根拠・内訳<input required name="note" maxlength="160"></label><button class="bt\
n">追加費用を保存</button></form></details>')+"</article>",u=(l,p)=>'<button class="btn" data-csv="'+p+'">明細CSVを保存</button><textarea hidden>'+In(qn(l))+"</textarea\
>";return'<section class="panel finance" id="annual"><h2>売却収支</h2><p>1月〜12月 · 売上から売却分の原価と費用を引いて集計。送料・手数料の空欄は0円で計算し、原価不明分は利益に含めません。旧表示利益は参考値です。照合待ちは集計外です。</p>'+
Tn(e,t,o)+"<details><summary>累計 · "+o.length+"件</summary>"+i(o)+"</details>"+c.map(l=>{let p=o.filter(f=>f.date.startsWith(l+"-"));return"<details><summary>"+t(l)+"年 · "+
p.length+"件</summary>"+i(p)+(p.length?u(p,l)+"<details><summary>売却明細と未確定の内訳</summary>"+p.map(s).join("")+"</details>":"")+"</details>"}).join("")+(a.length?
"<details><summary>照合待ち · "+a.length+"件（集計外）</summary>"+u(a,"pending")+a.map(s).join("")+"</details>":"")+(e.automation.openingBoxes?"<details><summary>初回棚卸より前\
のシングル買取票</summary><p>"+t(e.automation.openingBoxes.date)+'より前の売却専用。現物は減らさず履歴・売上に1件追加します。</p><form data-action="pastReceipt"><label>買取票の明細<textarea required name="ro\
ws" rows="6" placeholder="日付|店|伝票番号|総枚数|合計&#10;品名|枚数|単価"></textarea></label><button class="btn">棚卸前の売却を記録</button></form></details>':
"")+'<details><summary>過去の売却を参照用に追加</summary><p>在庫・取引履歴には追加しません。原価・費用は不明なら空欄にします。</p><form data-action="refs"><label>売却参照データ<textarea name="rows" rows="4" required maxlength="7400"\
 placeholder="old-ID|日付|区分|商品|店|数量|売上|原価|費用|旧表示利益|根拠（任意）"></textarea></label><button class="btn">参照用に保存</button></form></details></section>'}
function In(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function rr(e,t,r){let n=t.trim().split(/\r?\n/),a=n.shift().split("|").map(ct),[o,c,i,
s,u]=a,l=e.automation.openingBoxes?.date;if(!l||a.length!==5||!Number.isFinite(wt(o))||o>=l||!c||!/^[a-zA-Z0-9-]{2,50}$/.test(i)||!Y(s)||!Y(u)||!n.length||n.length>100)throw Error(
"header");let p=0,f=0,d=n.map(h=>{let b=h.split("|").map(ct),[v,w,x]=b;if(b.length!==3||!v||!Y(w)||Y(x)===null)throw Error("item");return p+=+w,f+=w*x,{product:v+" ×"+w,quantity:+w,
unitPrice:+x,amountYen:w*x}});if(p!==+s||f!==+u)throw Error("totals");let g="past-"+r(JSON.stringify([o,c,i])),m=e.transactions.find(h=>h.id===g);if(m&&m.total===f&&JSON.stringify(
m.breakdown)===JSON.stringify(d))return 0;if(m||St(e).some(h=>h.date===o&&h.category==="カード"&&(h.store===c||h.gross===f))||e.automation.pending?.some(h=>h.form?.category==="カ\
ード"&&h.form.date===o))throw Error("match");return e.transactions.push({id:g,requestId:g,type:"sale",category:"カード",date:o,store:c,receipt:i,breakdown:d,product:"シングルまとめ売り\
 "+p+"枚 · "+i,quantity:1,cardCount:p,price:f,total:f,acquisitionCost:null,fee:null,source:"past-receipt"}),e.auditLog.push({mutationId:g,transactionId:g,revision:e.revision+1,kind:"\
past-receipt"}),1}function nr(e){if(!e.automation.salesRef?.length)return"";let t=St(e).filter(r=>r.source!=="受付・照合待ち");return'<section class="panel finance"><h2>累計収支\
（参照明細込み）</h2>'+lt("シングルを除く",t.filter(r=>r.category!=="カード"))+lt("シングル込み",t)+"<p>送料・手数料の空欄は0円で計算。原価不明分は利益に含めません。年別の内訳・CSVは「履歴」から確認できま\
す。</p></section><h2>現台帳のみ</h2>"}function Tn(e,t,r){let n=(o,c)=>{let i=new Map;for(let s of o){let u=c(s);i.has(u)||i.set(u,[]),i.get(u).push(s)}return[...i]},a=(o,c)=>"\
<details><summary>"+o+"</summary>"+n(e.lotteries,c).map(([i,s])=>{let u=s.filter(p=>p.status==="当選").length,l=u+s.filter(p=>p.status==="落選").length;return"<article>"+t(i||"\
未登録")+"<br><b>"+(l?(u/l*100).toFixed(1)+"%":"—")+"</b> · 当選 "+u+" / 結果判明 "+l+" · 集計外 "+(s.length-l)+"</article>"}).join("")+"</details>";return"<details\
><summary>抽選当選率</summary><p>当選・落選が明記された応募のみ。結果不明や購入済みだけの記録は除外します。</p>"+a("店舗別",o=>o.store)+
a("商品別",o=>o.title||o.product)+a("応募者別",o=>o.owner)+"</details><details><summary>シリーズ別・月別の利益</summary>"+n(r,o=>o.date.slice(0,4)).map(([o,c])=>{
let i=c.filter(l=>l.category!=="カード"),s=n(i,l=>/30th/i.test(l.product)?"30th CELEBRATION":l.product.replace(/(?:シュリンク(?:あり|なし)|テープ付き)[）)]?$/,"").
trim()),u=n(c,l=>l.date.slice(0,7));return"<details><summary>"+t(o)+"年の内訳</summary><p>シリーズはシングル除外。30th表記はセットを含み、その他は商品名別です。</p>"+
s.map(([l,p])=>lt(t(l),p)).join("")+"<h3>月別の純利益</h3>"+u.map(([l,p])=>lt(t(l)+" シングル込み",p)+lt(t(l)+" シングル除外",p.filter(f=>f.category!=="カード"))).
join("")+"</details>"}).join("")+"</details>"}var ne=e=>String(e??"").normalize("NFKC").trim(),Pt=e=>ne(e).toUpperCase().replace(/\s+/g," "),ie=e=>/^[A-Z0-9-]{1,14} \d{1,4}\/(?:\d{1,4}|[A-Z0-9-]+-P)$/.test(Pt(e)),ir=e=>e.toLocaleString(
"ja-JP")+"円",_t=e=>e.inventoryLots.filter(t=>t.category==="カード"&&t.quantity>0),Lt=e=>e.variant||"通常",or=e=>JSON.stringify([ne(e.product),Pt(e.set),Lt(e)]);function sr(e){
let t=new Set;for(let r of _t(e))(!r.condition||r.condition==="良品")&&(r.condition="美品",t.add(r.id));for(let r of e.marketQuotes)t.has(r.lotId)&&r.category==="カード"&&(!r.
condition||r.condition==="良品")&&(r.condition="美品")}function ar(e,t,r){if(e.automation.cardOpening||_t(e).length||e.transactions.some(o=>o.category==="カード"&&o.source!==
"past-receipt")||e.automation.pending?.some(o=>o.form?.category==="カード"))return 0;let n=new Set,a=t.trim().split(/\r?\n/).map((o,c)=>{let i=o.split("|").map(ne),[s,u,l,p,f]=i;
if(i.length!==5||!s||!ie(u)||!l||!/^\d{1,3}$/.test(p)||!+p||f&&!/^[1-9]\d{0,7}$/.test(f))throw Error("invalid card");let d=Pt(u)+"|"+l;if(n.has(d))throw Error("duplicate");return n.
add(d),{id:"card-opening-"+c,product:s,productKey:s,category:"カード",set:u,variant:l,quantity:+p,unitCost:f?+f:null,condition:"美品",source:"owner-opening"}});return e.inventoryLots.
push(...a),e.automation.cardOpening=r,a.reduce((o,c)=>o+c.quantity,0)}function cr(e,t,r){let n=_t(e),a=0;for(let o of t.trim().split(/\r?\n/)){let c=o.split("|").map(ne),[i,s,u,l,p,
f]=c,d=wt(r)-wt(p);if(c.length!==6||!ie(s)||!i||!u||u==="要確認"||!/^[1-9]\d{0,7}$/.test(l)||!Number.isFinite(d)||d<0||d>=7*864e5||!/^https:\/\/(?:premium\.gamepedia\.jp\/pokeca\/(?:card\/|card-list\?page=)|(?:www\.)?cardrush-pokemon\.jp\/|(?:www\.)?kaitori-toretoku\.jp\/)[A-Za-z0-9%_.?=&+/-]+$/.
test(f))throw Error("invalid quote");let g=n.filter(m=>or(m)===or({product:i,set:s,variant:u})&&m.condition==="美品"&&!m.identityNeedsReview);if(!g.length)throw Error("not held");
for(let m of g){let h=f.includes("premium.gamepedia.jp/")?"カードラッシュ（攻略大百科経由）":f.includes("kaitori-toretoku.jp/")?"トレトク":"カードラッシュ",
b=e.marketQuotes.find(v=>v.origin==="single-price"&&v.lotId===m.id&&v.sourceStore===h);b&&b.reportedDate>p||b&&b.reportedDate===p&&b.price===+l&&b.link===f||(b&&e.marketQuotes.splice(
e.marketQuotes.indexOf(b),1),e.marketQuotes.push({origin:"single-price",lotId:m.id,productKey:m.productKey||m.product,cardIdentity:Pt(s),category:"カード",condition:m.condition,
claimedFinish:u,price:+l,unit:"card",sourceStore:h,quoteBasis:be,status:"review",evidenceVerified:!1,postUrl:"",link:f,reportedDate:p}),a++)}}return a}function lr(e,t,r){let n=0,a=0,
o=0,c=_t(e).map(i=>{a+=i.quantity;let s=xt(e.marketQuotes,i,r).sort((u,l)=>l.price-u.price)[0];return s&&(n+=s.price*i.quantity,o+=i.quantity),"<article><b>"+t(i.product)+"</b> × "+
i.quantity+"<br>"+t(i.set||"型番未確認")+" · "+t(Lt(i))+" · "+t(i.condition||"状態未確認")+"<br>"+(s?ir(s.price)+" / 枚 · "+t(s.reportedDate)+"<br>"+(s.link?'<a targe\
t="_blank" rel="noopener noreferrer" href="'+t(s.link)+'">'+t(s.sourceStore)+"</a>":t(s.sourceStore)):"価格未確認")+An(i,t)+"</article>"}).join("");return'<section class="pane\
l finance"><h2>シングルの参考評価額</h2><strong>'+(o?ir(n):"未算定")+"</strong> · "+o+"/"+a+"枚<details><summary>カード別の買取価格</summary><p>型番・加工・状態が一致する調査価格。掲載日から7日以内の参考値だ\
けを合算します。</p>"+c+'<details><summary>シングル価格を更新</summary><form data-action="cards"><label>シングル買取データ<textarea name="rows" required rows="4" maxlength="7200" placeholder\
="商品|型番|加工|単価|掲載日|出典URL"></textarea></label><button class="btn">シングル価格を反映</button></form></details>'+(!a&&!e.automation.cardOpening&&!e.
transactions.some(i=>i.category==="カード"&&i.source!=="past-receipt")?'<details><summary>初回のみ · シングル現物登録</summary><form data-action="stockCards"><label>保有カードデータ<textarea requir\
ed name="rows" rows="4" placeholder="商品|型番|加工|枚数|原価単価"></textarea></label><button class="btn">保有分のみ登録</button></form></details>':"")+"</detail\
s></section>"}var ur=["通常","ミラー","モンスターボールミラー","マスターボールミラー","袋入り未開封","開封済み"];function An(e,t){return Lt(e)!==
"要確認"||!ie(e.set)?"":'<form data-action="variant"><input type="hidden" name="id" value="'+t(e.id)+'"><label>'+t(e.set)+' の版<select required name="variant"><option value="">版を\
選択</option>'+ur.map(r=>"<option>"+r+"</option>").join("")+'</select></label><button class="btn">'+t(e.product)+"の版を保存</button></form>"}function pr(e,{id:t,variant:r}){
let n=_t(e),a=n.find(o=>o.id===t);if(!a||!ie(a.set)||!ur.includes(r))throw Error("variant");if(Lt(a)===r)return 0;if(Lt(a)!=="要確認"||n.some(o=>Pt(o.set)===Pt(a.set)&&Lt(o)===r))
throw Error("conflict");return a.variant=r,1}var Ln=[{key:"mimi",test:/買取ミミ|mimi_kaitori/i,account:"mimi_kaitori"},{key:"allium",test:/カードショップアリウム|アリウム|cardshop_allium/i,account:"cardshop\
_allium"},{key:"kuro",test:/トレカショップKURO|カードショップKURO|kuro_tcg/i,account:"kuro_tcg"},{key:"cardrush",test:/カードラッシュ/i,domains:["cardrush-poke\
mon.jp","www.cardrush-pokemon.jp"]},{key:"toretoku",test:/トレトク/i,domains:["kaitori-toretoku.jp","www.kaitori-toretoku.jp"]},{key:"amtaf",test:/AMTAF/i,account:"AMTAF_SHOP"}],
fr=/希望小売価格|メーカー希望|公式定価|定価|参考小売|retail|msrp|販売価格/i,Pn=new Set(["review","unavailable","expired","superseded","availability_unconf\
irmed","rejected"]),Xi=540*60*1e3,Xt=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]+/g,"").trim();function dr(e){let t=Xt(e).replace(/[-_・]/g,"");
return["あり","有","有り","シュリンク有","シュリンク有り","シュリンクあり","シュリンク付き","シュリンク付"].includes(t)?"shrink":["なし","無",
"無し","シュリンク無","シュリンク無し","シュリンクなし"].includes(t)?"no-shrink":["テープあり","テープ有り","テープ付き","テープ付","テープ有"].
includes(t)?"tape":["テープなし","テープ無し","テープ無"].includes(t)?"no-tape":t}function jn(e){let t=Xt(e);return t.includes("スタートデッキ100")?/白箱|詰め合わせ|カートン|assortment|whitebox/.
test(t)?"starter-deck-100-white-box":"starter-deck-100-retail-single":""}function kt(e){let t=e?.buybackYen??e?.price;return!Number.isSafeInteger(t)||t<=0||e?.buybackYen!=null&&e?.
price!=null&&e.buybackYen!==e.price?null:t}function we(e){let t=String(e.sourceStore||e.source||"");if(fr.test(t))return null;let r=Ln.find(n=>n.test.test(t));return!r||e.category===
"カード"&&!["cardrush","toretoku"].includes(r.key)?null:r}function gr(e,t){if(!e||!t||!we({...e,category:t.category})||[e.source,e.sourceStore,e.basis,e.priceBasis,e.priceKind,e.
quoteType].some(i=>fr.test(String(i||"")))||!e.category||String(e.category)!==String(t.category)||e.lotId&&String(e.lotId)!==String(t.id||""))return!1;let r=Xt(e.productKey||e.product),
n=Xt(t.productKey||t.product);if(!r||!n||r!==n)return!1;let a=jn(t.productKey||t.product);if(a&&e.productIdentity!==a)return!1;let o=Xt(e.unit||e.salesUnit),c={BOX:["box","box単品"],
パック:["pack","パック"],カード:["card","カード"],カートン:["case","carton","カートン"]}[t.category];if(!c||!c.includes(o))return!1;if(e.condition===void 0||e.condition===
null||String(e.condition).trim()===""){if(t.condition)return!1}else if(dr(e.condition)!==dr(t.condition))return!1;return kt(e)!==null}function ut(e){if(!e)return null;let t=String(
e),r=/^\d{4}-\d{2}-\d{2}$/.test(t)?Date.parse(t+"T00:00:00+09:00"):Date.parse(t);return Number.isFinite(r)?r:null}function Jt(e,t){let r=String(e.postUrl||e.sourceUrl||"");if(r.length>
2048||/[^\x21-\x7e]|[\\<>"`]|%(?![0-9a-fA-F]{2})/.test(r))return"";let n=/^https:\/\/([a-z0-9.-]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i.exec(r);if(!n)return"";let[,a,o,c="",i=""]=n,s=a.toLowerCase(),
u=o||"/";if(t.account){if(!["x.com","twitter.com","www.x.com","www.twitter.com"].includes(s))return"";let l=/^\/([A-Za-z0-9_]+)\/status\/([0-9]+)\/?$/.exec(u);return!l||l[1].toLowerCase()!==
t.account.toLowerCase()?"":"https://x.com/"+t.account.toLowerCase()+"/status/"+l[2]}return!t.domains?.includes(s)||/(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(u)?"":"https://"+s+u+c+i}
function $n(e,t,r){if(e.fresh===!1||Pn.has(String(e.status||"").toLowerCase())||String(e.status||"").toLowerCase()!=="verified"||e.quoteType==="pickup_limited"&&e.availabilityConfirmed!==
!0||!Jt(e,t)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(String(e.postedAt||"")))return!1;let a=ut(e.postedAt);if(a===null||a>r+600*1e3)return!1;
let o=ut(e.validUntil);if(e.validUntil){if(o===null)return!1;let c=/^\d{4}-\d{2}-\d{2}$/.test(String(e.validUntil))?o+1440*60*1e3-1:o;if(r>c)return!1}else if(r-a>1440*60*1e3)return!1;
return!0}function jt(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r));if(!Number.isFinite(n))return[];let a=new Map;for(let c of Array.isArray(e)?e:[]){if(!gr(
c,t))continue;let i=we({...c,category:t.category});if(!i||!Jt(c,i)||!["verified","expired","superseded","unavailable"].includes(String(c.status||"").toLowerCase()))continue;let s=String(
c.postedAt||"");!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(s)||ut(s)===null||ut(s)>n+600*1e3||(a.has(i.key)||a.set(i.key,[]),a.get(i.key).push(
{quote:c,shop:i,postedAtMs:ut(s)}))}let o=[];for(let c of a.values()){c.sort((u,l)=>l.postedAtMs-u.postedAtMs);let i=c[0]?.postedAtMs,s=c.filter(u=>u.postedAtMs===i);s.some(u=>kt(u.
quote)!==kt(s[0].quote)||u.quote.status!==s[0].quote.status||Jt(u.quote,u.shop)!==Jt(s[0].quote,s[0].shop))||$n(s[0].quote,s[0].shop,n)&&o.push(s[0].quote)}return o.sort((c,i)=>kt(
i)-kt(c)||String(i.postedAt).localeCompare(String(c.postedAt)))}function Yt(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r)),a=(Array.isArray(e)?e:[]).filter(
s=>gr(s,t));if(!a.length||!Number.isFinite(n))return{status:"missing",quote:null,price:null};let o=jt(a,t,r);if(o.length)return{status:"current",quote:o[0],price:kt(o[0])};let c=a.
filter(s=>["verified","superseded","expired"].includes(String(s.status||"").toLowerCase())&&!!oe(s)&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(
String(s.postedAt||""))&&ut(s.postedAt)!==null);c.sort((s,u)=>(ut(u.postedAt||u.quotedAt||u.checkedAt)||0)-(ut(s.postedAt||s.quotedAt||s.checkedAt)||0));let i=c[0]||null;return{status:i?
"stale":"missing",quote:i,price:i?kt(i):null}}function oe(e){let t=we(e||{});return t?Jt(e,t):""}function yr(e){return String(e?.postedAt||e?.quotedAt||e?.checkedAt||"").slice(0,10)}var ke={mimi_kaitori:"買取ミミ",cardshop_allium:"アリウム",amtaf_shop:"AMTAF"},De=e=>String(e||"").normalize("NFKC").trim(),Dt=e=>De(e).toLowerCase().replace(/\s+/g,""),it=e=>e.
toLocaleString("ja-JP")+"円",Se=e=>new Date(e+324e5).toISOString().slice(0,19)+"+09:00",Vt=e=>JSON.stringify([Dt(e.productKey||e.product),e.condition,e.sourceStore]),Qt=e=>e.origin===
"daily-box",Ee=e=>e==="シュリンクなし"?"なし":e;function mr(e,t,r=Date.now()){let n=new Map(e.marketQuotes.filter(Qt).map(o=>[Vt(o),o])),a=0;for(let o of t.trim().split(/\r?\n/)){
let c=o.split("|").map(De),[i,s,u,l,p=""]=c,f=/^https:\/\/x\.com\/(mimi_kaitori|cardshop_allium|AMTAF_SHOP)\/status\/(\d{19})$/i.exec(l);if(!f||!i||i.length>180||c.length>5||!["あり",
"なし","テープ付き","テープなし","未開封","対象外"].includes(s)||!/^\d{1,7}$/.test(u)||+u<1||!["","限定","終了","当日"].includes(p))throw Error("行の形式や出典を確認し\
てください");if(/カートン|carton|ケース販売/i.test(i))throw Error("BOX単価を確認してください");let d=Math.floor(Number(f[2])/4194304)+1288834974657,g=Se(d);
if(d>r+6e4||r-d>7*864e5)throw Error("投稿日時が対象外です");let m={origin:"daily-box",product:i,category:"BOX",condition:s,unit:"box",sourceStore:ke[f[1].toLowerCase()],postUrl:l,
postedAt:g,price:+u,status:p==="終了"?"unavailable":"verified"};if(p==="限定"&&(m.quoteType="pickup_limited"),(p==="当日"||p==="限定")&&(m.validUntil=g.slice(0,10)),/スタートデッキ100/.
test(i)){if(/白箱|詰め合わせ|カートン|assortment|whitebox/i.test(i))throw Error("デッキ単品と外箱を確認してください");m.productIdentity="starter-deck-10\
0-retail-single"}let h=n.get(Vt(m));if(!(h&&h.postedAt>g)){if(p!=="終了"&&[...n.values()].some(b=>Dt(b.product)===Dt(i)&&b.condition===s&&b.status==="verified"&&!b.quoteType&&+u>=
4*b.price))throw Error("単価が大幅に上昇しています。カートン価格を確認してください");if(h&&h.postedAt===g){if(JSON.stringify(h)===JSON.stringify(m))continue;
if(p!=="終了")throw Error("同時刻の価格が競合しています")}n.set(Vt(m),m),a++}}return a&&(e.marketQuotes=e.marketQuotes.filter(o=>!Qt(o)).concat([...n.values()].filter(
o=>r-Date.parse(o.postedAt)<8*864e5)),e.automation.boxChecked=Se(r).slice(0,16).replace("T"," ")),a}function hr(e,t,r){let n=new Map,a=(p,f)=>{let d=Ee(p.condition),g=JSON.stringify(
[Dt(p.productKey||p.product),d]);n.has(g)||n.set(g,{...p,condition:d,quantity:0}),n.get(g).quantity+=f};for(let p of e.inventoryLots)p.category==="BOX"&&p.quantity>0&&a(p,p.quantity);
let o=e.marketQuotes,c=0,i=0,s=0,u=[...n.values()].map(p=>{let f=Yt(o,p,r),d=jt(o,p,r);i+=p.quantity,f.status==="current"&&(c+=p.quantity*f.price,s+=p.quantity);let g=Object.values(
ke).map(m=>{let h=d.find(w=>w.sourceStore===m)||o.find(w=>Qt(w)&&Vt(w)===Vt({...p,sourceStore:m}));if(!h||!Qt(h))return"<div>"+m+"<br>—</div>";let v=d.includes(h)?"":h.status==="\
unavailable"?"終了":h.quoteType==="pickup_limited"?"限定・除外":"期限外";return"<div>"+m+"<br><b>"+it(h.price)+'</b><br><a target="_blank" rel="noopener noreferrer" href=\
"'+t(h.postUrl)+'">'+t(h.postedAt.slice(5,10))+"</a> "+v+"</div>"}).join("");return"<article><b>"+t(p.product)+" · "+t(p.condition||"状態未設定")+"</b><p>"+(p.quantity?p.quantity+
"点":"参考のみ")+(f.status==="current"?" · 最高 "+it(f.price)+(p.quantity?" · 小計 "+it(p.quantity*f.price):""):" · 評価対象外")+'</p><div class="prices">'+g+"</di\
v></article>"}).join(""),l=e.automation.openingBoxes||e.inventoryLots.length||e.transactions.length?"":'<details><summary>初回のみ · BOX現物登録</summary><form id="opening-form"><label>現在庫\
データ<textarea required rows="5" name="boxes" placeholder="商品名|状態|点数|原価単価|照合元|取得日"></textarea></label><button class="btn">現在庫を一度だけ登録</button></form></details>';
return'<section class="panel"  id="box-prices"><h2>BOXの参考評価額</h2><strong>'+(s?it(c):"未算定")+"</strong> · "+s+"/"+i+'点<p class="minor">最終更新 '+t(e.automation.
boxChecked||"未更新")+"<br>同じ状態の最高額を資産に反映。通常24時間有効。数量限定・期限外は除外。</p><details><summary>3店舗の買取価格を見る</summary>"+
u+'<details><summary>価格データを更新</summary><form id="price-form"><label>買取価格データ<textarea name="prices" maxlength="7200" required rows="4" placeholder="商品名|状態|円単価|X投稿URL"></textarea></l\
abel><button class="btn">価格を反映</button></form></details></details>'+l+"</section>"}function br(e,t,r){if(e.automation.openingBoxes||e.inventoryLots.length||e.transactions.
length||e.automation.pending?.length)return 0;let n=new Set,a=t.trim().split(/\r?\n/).map((o,c)=>{let i=o.split("|").map(De),[s,u,l,p="",f="",d=""]=i;if(p&&!/^\d{1,8}$/.test(p)||f.
length>100||d&&(!/^20\d\d-\d\d-\d\d$/.test(d)||new Date(d).toISOString().slice(0,10)!==d||d>r))throw Error("invalid source");let g=f?"ref:"+Dt(f):JSON.stringify([Dt(s),u]);if(i.length<
3||i.length>6||!s||s.length>160||n.has(g)||!["あり","なし","未開封","テープ付き","テープなし","対象外"].includes(u)||!/^\d{1,4}$/.test(l)||!+l)throw Error("inva\
lid opening");return n.add(g),{id:"opening-box-"+c,category:"BOX",product:s,productKey:s,quantity:+l,condition:u,unitCost:p?+p:null,openingRef:f,acquiredAt:d,source:"owner-opening"}});
return e.inventoryLots=a,e.automation.openingBoxes={date:r},e.revision++,a.reduce((o,c)=>o+c.quantity,0)}var Ht=Object.values(ke),Et=e=>Se(e.getTime()).slice(0,10),Oe=864e5,Bn=e=>JSON.
stringify([Dt(e.productKey||e.product),Ee(e.condition)]),vr="tv-trend:";function wr(e,t){let r=new Map,n=0,a=0,o=0,c=0,i=0;for(let g of e.inventoryLots){if(!g.quantity||!["BOX","カー\
ド"].includes(g.category))continue;if(g.unitCost==null?i+=g.quantity:c+=g.quantity*g.unitCost,g.category==="カード"){o+=g.quantity;let b=Math.max(0,...xt(e.marketQuotes,g,t).map(
v=>v.price));b&&(a+=g.quantity,n+=b*g.quantity);continue}let m=Bn(g);if(!r.has(m)){let b=jt(e.marketQuotes,g,t),v=Ht.map(w=>b.find(x=>x.sourceStore===w));r.set(m,{name:g.product+" \
· "+Ee(g.condition),k:m,n:0,cost:0,prices:v.map(w=>w?.price||null),daily:v.map(w=>w?.postedAt.slice(0,10)===Et(t)?w.price:null)})}let h=r.get(m);h.n+=g.quantity,h.cost=g.unitCost==
null||h.cost==null?null:h.cost+g.unitCost*g.quantity}let s=0,u=0,l=0;for(let g of r.values())g.best=Math.max(...g.prices),l+=g.n,g.best&&(u+=g.n,s+=g.n*g.best);let p=St(e).filter(g=>g.
source!=="受付・照合待ち"&&g.cost!=null&&g.gross!=null),f=p.reduce((g,m)=>g+m.gross-m.cost-(m.fee??0)-(m.extra??0),0),d=u===l&&a===o;return{boxes:[...r.values()],assets:[u||
!l?s:null,a||!o?n:null,i?null:c,d&&!i?s+n-c:null,p.length?f:null,u+a,l+o]}}function xr(e){return e?JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(e),"applicat\
ion/gzip")).getDataAsString("UTF-8")):{}}function Rn(e){return Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(e),"application/json")).getBytes())}function Sr(e){
return Object.entries(e).reduce((t,[r,n])=>t+M.byteLength(r)+M.byteLength(n)+32,0)}function kr(e,t){let r={...e.getProperties(),...t},n=Object.keys(r).filter(o=>/^tv-trend:\d{4}-\d{2}$/.
test(o)).sort(),a=Sr(r);for(let o of n){if(a<=468e3)break;a-=r[o].length,e.deleteProperty(o)}}function Ot(e,t,r=new Date,n=!1){try{let a=Et(r),o=vr+a.slice(0,7),c=e.getProperties(),
i=Object.keys(c).filter(d=>/^tv-trend:\d{4}-\d{2}$/.test(d)&&d!==o).sort(),s=xr(c[o]),u=wr(t,r),l=s[a]?.[1]||{};for(let d of u.boxes)d.daily.some(Boolean)?l[d.k]=d.daily:delete l[d.
k];if(n&&(!Object.keys(l).length||s[a]))return!0;s[a]=[n?null:u.assets,l];let p=Rn(s);if(p===c[o])return!0;let f=i.slice(-12).reduce((d,g)=>d+c[g].length,0);return p.length>7500||f+
p.length>9e4||Sr({...c,[o]:p})>468e3?(e.setProperty("trendPaused","1"),!1):(i.length>=13&&!c[o]&&e.deleteProperty(i[0]),e.setProperty(o,p),c.trendPaused&&e.deleteProperty("trendPau\
sed"),e.getProperty(o)===p)}catch{return!1}}function Dr(e,t,r=new Date){let n=new Date(Et(new Date(+r-Oe))+"T23:59:59+09:00"),a={...t,marketQuotes:t.marketQuotes.filter(c=>Qt(c)&&c.
postedAt?.slice(0,10)===Et(n))},o=Ot(e,a,n,!0);return Ot(e,t,r)&&o}function Ce(e,t,r=new Date){let n={},a=Et(r),o=Et(new Date(+r-364*Oe)),c=!1,i=0;try{for(let[u,l]of Object.entries(
e.getProperties()))if(u.startsWith(vr)){i+=l.length;try{for(let[p,f]of Object.entries(xr(l)))p>=o&&p<=a&&(n[p]=f)}catch{c=!0}}}catch{c=!0}return{...wr(t,r),days:n,date:a,stores:Ht,
error:c,bytes:i,paused:!!e.getProperty("trendPaused"),targets:t.automation.priceTargets||{}}}function Er(e,t){let{boxes:r,days:n,date:a,targets:o}=e,c=r.reduce((p,f)=>p+f.n,0),i=[],
s=Et(new Date(Date.parse(a)-Oe)),u=r.map((p,f)=>{let d=p.prices.filter(Boolean),g=[],m=n[s]?.[1][p.k]||[],h=Object.keys(n).filter(b=>b<a).flatMap(b=>n[b][1][p.k]||[]).filter(Boolean);
for(let b=0;b<3;b++)if(p.daily[b]&&m[b]){let v=100*(p.daily[b]-m[b])/m[b];Math.abs(v)>=10&&g.push(Ht[b]+" 前日比 "+(v>0?"+":"")+v.toFixed(1)+"%")}return h.length&&Math.max(...p.
daily)>Math.max(...h)&&g.push("記録最高値を更新"),p.best&&p.best-Math.min(...d)>=2e3&&g.push("店舗差 "+it(p.best-Math.min(...d))),p.cost>0&&p.best*p.n>=2*p.cost&&g.push(
"原価の2倍以上"),o[p.k]&&p.best>=o[p.k]&&g.push("目標到達"),g.length&&i.push("<article><b>"+t(p.name)+"</b><br>"+g.join(" · ")+"</article>"),'<option value="'+f+'">'+t(p.
name)+"</option>"}).join(""),l=(p,f)=>{let d=0,g=0,m=r.map(h=>{let b=f<0?h.best:h.prices[f];return b?(d+=h.n,g+=b*h.n,"<br>"+t(h.name)+" ×"+h.n+" · "+(f<0?Ht[h.prices.indexOf(b)]+
" ":"")+it(b*h.n)):"<br>"+t(h.name)+" · 未取得"}).join("");return"<details><summary>"+p+" · "+(d?it(g):"未算定")+"（"+d+"/"+c+'点）</summary><label>交通費等の試算（円）<input type="nu\
mber" min="0" step="1" data-sum="'+g+'" placeholder="0"></label><output></output>'+m+"</details>"};return'<section class="panel finance" id="trends"><h2>相場と資産の推移</h2><p>'+
Object.keys(n).length+"日分の記録（価格のみの日を含む） · 売り時の目安 "+i.length+"件</p>"+(e.paused?"<p>容量のため推移の保存を一時停止中。取引を優先しています。</p>":
"")+(e.error?"<p>一部の履歴を読み込めませんでした。</p>":"")+'<details><summary>推移グラフを見る</summary><label>表示する商品<select id="trend-item"><option value="-1">総資産 · BOX\
とシングル</option>'+u+'</select></label><label>期間<select id="trend-range">'+[7,30,90,180,365].map((p,f)=>'<option value="'+p+'" '+(f===1?"selected":"")+">"+["7日","30日",
"90日","半年","1年"][f]+"</option>").join("")+'</select></label><div id="chart">グラフを準備中…</div><form data-action="target" id="target" hidden><input type="hidden" name="key"><lab\
el>目標売却単価（空欄で解除）<input type="number" min="1" max="9999999" name="value"></label><button class="btn">目標を保存</button></form><p>日本時間の同日分は更新。BOXは当日投稿の有効な通常価格のみ。欠測日は線をつなぎません。資産は最終記録時の参考額\
で未取得分を除きます。</p><small>履歴 '+e.bytes.toLocaleString("ja-JP")+' B · 最大90,000 B・1年表示。容量が少ない時は古い月から整理します。</small><form data-action="snapshot"><button class="bt\
n">今日の記録を更新</button></form></details><details><summary>売り時の目安 · '+i.length+"件</summary>"+(i.join("")||"該当なし")+"</details><details><summary>BO\
Xの売却先を比較</summary><p>価格取得済みの点数が異なる場合は同じ条件で比較できません。交通費は試算のみ。</p>"+l("分割売却",-1)+Ht.map(
l).join("")+"</details></section>"}function Or(e,t){let r=e.inventoryLots.find(a=>a.category==="カード"&&a.quantity>0&&a.id===t.lot),n=e.transactions.find(a=>a.type==="opening"&&
a.id===t.opening);return!r||!n||r.acquiredAt&&n.date>r.acquiredAt||r.openedFrom&&r.openedFrom!==n.id?!1:(r.openedFrom=n.id,!0)}function Cr(e,t,r){let n=e.inventoryLots.map(a=>[a,a.
quantity-(t.inventoryLots.find(o=>o.id===a.id)?.quantity||0)]).filter(([,a])=>a>0);if(r.type==="opening"){let a=n.map(([o,c])=>{let i=Yt(e.marketQuotes,o);return i.status==="curren\
t"&&i.quote?.postedAt?.slice(0,10)===r.date?i.price*c:null});a.length&&a.every(Number.isFinite)&&(r.unopenedValue=a.reduce((o,c)=>o+c,0))}if(r.type==="sale"&&r.category==="カード"){
let a=n.filter(([o])=>o.openedFrom).map(([o,c])=>({id:o.openedFrom,quantity:c}));a.length&&(r.pulls=a)}}function Nr(e,t,r){let n=e.transactions.filter(c=>c.type==="opening"),a=e.inventoryLots.
filter(c=>c.category==="カード"&&c.quantity>0),o=a.filter(c=>!c.openedFrom);return"<details><summary>開封収支 · "+n.length+"件</summary><p>紐づけたカードの参考額と売却額を合算。未登録分と売却費用は含みません\
。未開封比較は開封日の記録がある場合のみです。</p>"+n.map(c=>{let i=0,s=0,u=0,l=0,p=[];for(let d of a.filter(g=>g.openedFrom===c.id)){let g=Math.max(0,...xt(
e.marketQuotes,d,r).map(m=>m.price));u+=d.quantity,g||(l+=d.quantity),i+=d.quantity*g,p.push(t(d.product)+" ×"+d.quantity)}for(let d of e.transactions)for(let g of d.pulls||[])g.id===
c.id&&(s+=g.quantity*d.price,u+=g.quantity,p.push(t(d.product)+" 売却済 ×"+g.quantity));let f=u&&!l&&c.acquisitionCost!=null;return"<article>"+t(c.date)+" "+t(c.product)+" ×"+
c.quantity+"<br>開封原価 "+xe(c.acquisitionCost)+" · "+p.join("、")+"<br>売却 "+it(s)+" · 残存評価 "+(l?"一部未取得":it(i))+"<br>登録分の差額 "+xe(f?i+s-c.acquisitionCost:
null)+" · 還元率 "+(f&&c.acquisitionCost?((i+s)*100/c.acquisitionCost).toFixed(1)+"%":"—")+"<br>未開封との差 "+xe(u&&!l&&c.unopenedValue!=null?i+s-c.unopenedValue:null)+
"</article>"}).join("")+(n.length&&o.length?'<form data-action="linkPull"><label>開封した商品<select name="opening" required><option value="">選択</option>'+n.map((c,i)=>'<\
option value="'+t(c.id)+'">'+t(c.date+" "+c.product)+" #"+(i+1)+"</option>").join("")+'</select></label><label>出たカード（同一在庫の全枚数）<select name="lot" required><option value="">選択</optio\
n>'+o.map((c,i)=>'<option value="'+t(c.id)+'">'+t(c.product+" "+(c.set||"")+" "+(c.variant||""))+" ×"+c.quantity+" #"+(i+1)+"</option>").join("")+'</select></label><button class="\
btn">開封元を記録</button></form>':"")+"</details>"}var xe=e=>e==null?"未算定":it(e);var Mn=new Set(["BOX","パック","カード"]),zn=new Set(["あり","なし","テープ付き","テープなし","シュリンクなし","対象外","未開封",""]);var Kn=e=>Number(e?.quantity)||0;function Ne(){return{schemaVersion:2,revision:0,lastMutationId:"",transactions:[],inventoryLots:[],lotteries:[],marketQuotes:[],auditLog:[],automation:{health:{}}}}function Ct(e){if(!e||e.schemaVersion!==2)throw new Error("schemaVersion=2 が必要です");(!e.automation||typeof e.automation!="object")&&(e.automation={health:{}});for(let n of[
"transactions","inventoryLots","lotteries","marketQuotes","auditLog"])if(!Array.isArray(e[n]))throw new Error(n+" が配列ではありません");let t=new Set,r=new Set;for(let n of e.
transactions){if(!n.id||t.has(n.id))throw new Error("transactionId が重複または未設定です");t.add(n.id)}for(let n of e.inventoryLots){if(!n.id||r.has(n.id))throw new Error(
"inventory lot id が重複または未設定です");if(r.add(n.id),Kn(n)<=0)throw new Error("在庫数量は正数のみです");if(!Mn.has(n.category))throw new Error("在庫カテゴリが不正\
です");if(n.category==="BOX"&&!zn.has(String(n.condition||"")))throw new Error("BOX condition が不正です")}return!0}var qr=typeof Intl=="object"?new Intl.NumberFormat("ja-JP",{style:"currency",currency:"JPY",maximumFractionDigits:0}):null;function S(e){return String(e??"").replace(/[&<>"']/g,t=>({
"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function R(e){let t=Number(e);return Number.isFinite(t)?t:0}function et(e){return e!==""&&e!==null&&e!==void 0&&Number.
isFinite(Number(e))}function Q(e){if(qr)return qr.format(R(e));let t=R(e);return(t<0?"-":"")+"￥"+String(Math.round(Math.abs(t))).replace(/\B(?=(\d{3})+(?!\d))/g,",")}function Ir(e){
let t=String(e||"").slice(0,10);return/^\d{4}-\d{2}-\d{2}$/.test(t)?t:""}function qe(e){return["BOX","パック","カード"].includes(e.category)?e.category:"その他"}var Wt="結果\
発表",Un=/^20\d{2}-(0[1-9]|1[0-2])$/,se=new Set(["当選","落選","購入済"]);function rt(e){let t=String(e||"");if(!/^20\d{2}-\d{2}-\d{2}$/.test(t))return"";let r=new Date(t+
"T00:00:00Z");return Number.isFinite(+r)&&r.toISOString().slice(0,10)===t?t:""}function Fn(e){let t=[];for(let r of e){if(!r||typeof r!="object")continue;let n=String(r.title||r.product||
"品名未登録"),a=String(r.store||"").trim(),o=String(r.status||"").trim(),c=rt(r.resultDate),i=Array.isArray(r.resultDates)?r.resultDates.map(g=>rt(typeof g=="string"?g:g?.date)):
[],s=c&&se.has(o)?[c]:[...new Set([c,...i].filter(Boolean))].sort(),u=rt(r.deadline);u&&t.push({date:u,kind:"応募締切",label:n,store:a,status:o});let l=r.receiptStatus==="受取済み"&&
o!=="落選",p=l?rt(r.receivedDate):"",f=o==="落選"||l?"":rt(r.receiveDeadline),d=s[s.length-1];for(let g of s)t.push({date:g,kind:Wt,label:n,store:a,status:o,pickupDeadline:g===
d?f:"",received:l,receivedDate:p,...r.source==="livepocket"&&r.receiptStatus==="未受取"?{pickupId:r.id}:{},source:r.source,purchaseDeadline:o!=="落選"&&!l?rt(r.purchaseDeadline):
"",announcementEnd:o==="応募済"||r.source==="livepocket"?rt(r.resultDateEnd):"",announcementOpenEnded:(o==="応募済"||r.source==="livepocket")&&r.resultDateOpenEnded==="yes",saleStart:o!==
"落選"&&!l?rt(r.saleStart):"",saleEnd:o!=="落選"&&!l?rt(r.saleEnd):""});f&&r.source!=="livepocket"&&!s.length&&t.push({date:f,kind:"受取期限（発表日未登録）",label:n,
store:a,status:o})}return t.sort((r,n)=>r.date.localeCompare(n.date)||r.kind.localeCompare(n.kind))}var _n=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{12,200}\/(?:exec|dev)$/;
function Xn(e){return typeof e=="string"&&_n.test(e)}function Zt(e,t,r="",n="calendar"){return e+"?view=calendar&amp;month="+S(t)+(r?"&amp;date="+S(r):"")+"#"+n}function Jn(e,t,r,n,a,o){
let i=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(e)?e:r.slice(0,7),[s,u]=i.split("-").map(Number),p=new Date(Date.UTC(s,u-1,1)).getUTCDay(),f=new Date(Date.UTC(s,u,0)).getUTCDate(),d=new Map;
for(let b of t)d.set(b.date,(d.get(b.date)||0)+1);let g=[];for(let b=0;b<Math.ceil((p+f)/7)*7;b++){let v=b-p+1;if(v<1||v>f){g.push('<span class="day muted"></span>');continue}let w=i+
"-"+String(v).padStart(2,"0"),x=d.get(w)||0,D=t.filter(q=>q.date===w&&q.kind===Wt),N=["当選","落選"].map(q=>{let T=D.filter(E=>E.status===q).length;return T?'<b class="day-resu\
lt" data-result="'+q+'">'+(x===1?q:q[0]+T)+"</b>":""}).join(""),C=w.replace(/-/g,"/")+(x?" 予定"+x+"件":" 予定なし");g.push('<a class="day'+(r===w?" is-today":"")+(n===w?" i\
s-selected":"")+'" href="'+Zt(a,i,w,"event-list")+'"'+o+' aria-label="'+S(C)+'"'+(n===w?' aria-current="date"':"")+"><span>"+v+"</span>"+(x?"<small>"+(x>9?"9+":x)+"件</small>":"")+
N+"</a>")}let m=new Date(Date.UTC(s,u-2,1)).toISOString().slice(0,7),h=new Date(Date.UTC(s,u,1)).toISOString().slice(0,7);return'<div class="calendar-head"><a aria-label="前月" href=\
"'+Zt(a,m)+'"'+o+">‹</a><strong>"+S(s)+"年"+S(u)+'月</strong><a aria-label="翌月" href="'+Zt(a,h)+'"'+o+'>›</a></div><div class="calendar-grid">'+["日","月","火","水","\
木","金","土"].map((b,v)=>'<span class="weekday w'+v+'">'+b+"</span>").join("")+g.join("")+"</div>"}function Yn(e,t,r=[],n=[]){let a=R(e.quantity),o=qe(e),c=String(e.product||e.
productKey||"商品名未設定"),i=/スタートデッキ100/.test(c)&&!/白箱|詰め合わせ|カートン/i.test(c)?c+"（単品パッケージ）":c,s=t.status==="current",l=n.
reduce((w,x)=>!w||x.price>w.price?x:w,null)?.price??null,p=s?Q(t.price)+"（出典確認済み）":l!==null?Q(l)+"（参考価格）":"買取相場未取得",f=s&&t.quote?String(t.
quote.sourceStore||t.quote.source||""):"",d=s?yr(t.quote):"",g=s?oe(t.quote):"",m=s?"出典確認済みの買取価格":l!==null?"参考価格・出典未確認（買取保証なし）":
"買取相場確認待ち",h=f?" · "+S(f)+(d?" ("+S(d)+")":""):"",b=g?' <a class="quote-link" href="'+S(g)+'" target="_blank" rel="noopener noreferrer">元投稿</a>':"",v=r.length?
'<div class="shop-offers" aria-label="店舗別の有効な参考買取価格">'+r.slice(0,4).map(w=>{let x=oe(w),D=S(w.sourceStore||w.source||"店舗"),N=S(Q(w.buybackYen??w.price)),
C=x?' <a href="'+S(x)+'" target="_blank" rel="noopener noreferrer">出典</a>':"";return'<span class="shop-offer">'+D+" "+N+C+"</span>"}).join("")+"</div>":"";return'<div class="st\
ock-row"><div class="stock-main"><div class="stock-name">'+S(i)+'</div><div class="stock-meta"><span class="pill">'+S(o)+"</span>"+(e.condition?"<span>"+S(e.condition)+"</span>":"")+
(e.set?"<span>"+S(e.set)+"</span>":"")+(e.acquiredAt?"<span>"+S(Ir(e.acquiredAt))+"</span>":"")+"</div>"+v+'</div><div class="stock-money"><b>'+S(a)+"点</b><span>"+S(p)+" / 点</spa\
n><small>"+m+h+b+(et(e.unitCost)?" · 原価 "+S(Q(e.unitCost)):" · 原価未設定")+"</small></div></div>"}function Tr(e,t,r="",n=new Date,a="all",o="",{reporting:c=!1,calendarOnly:i=!1,
selectedDate:s="",webAppUrl:u=""}={}){if(u&&!Xn(u))throw new Error("invalid scratch web app URL");let l=u?S(u):"/app",p=u?' target="_top"':"",f=u?"非公開試作 · 模擬データのみ":
"Toreca Vault staging";if(!e||Number(e.schemaVersion)!==2)throw new Error("invalid snapshot");let d=Array.isArray(e.inventoryLots)?e.inventoryLots.filter(y=>R(y?.quantity)>0):[],g=Array.
isArray(e.transactions)?e.transactions:[],m=Array.isArray(e.lotteries)?e.lotteries:[],h=Array.isArray(e.marketQuotes)?e.marketQuotes:[],b=0,v=0,w=0,x=0,D=0,N=0,C=0,q=0,T=0,E=0,A=0,
I=0,j=new Map,$={BOX:0,パック:0,カード:0},Z=new Map,yt=new Map;for(let y of d){let O=R(y.quantity),P=qe(y);$[P]=($[P]||0)+O,et(y.unitCost)?b+=R(y.unitCost)*O:T+=O;let U=Yt(h,
y,n);Z.set(y,U),yt.set(y,jt(h,y,n));let J=xt(h,y,n);j.set(y,J);let V=J.length?Math.max(...J.map(Ft=>Ft.price)):null;V!==null&&(A+=V*O,I+=O);let G=null;U.status==="current"?(G=U.price,
v+=U.price*O,w+=U.price*O,x+=O):V!==null?(G=V,v+=G*O):q+=O,G!==null&&(C+=O,et(y.unitCost)&&(D+=G*O,N+=R(y.unitCost)*O,E+=O))}let mt=g.filter(y=>y.type==="sale"),X=y=>et(y.acquisitionCost)&&
et(y.fee)&&et(y.price),ue=mt.filter(X),un=mt.reduce((y,O)=>y+(et(O.total)?R(O.total):R(O.price)*R(O.quantity)),0),pn=ue.reduce((y,O)=>y+R(O.price)*R(O.quantity)-R(O.fee)-R(O.acquisitionCost),
0),Ut=d.reduce((y,O)=>y+R(O.quantity),0),dn=C<Ut,It=new Date(n.getTime()+9*36e5).toISOString().slice(0,10),pe=rt(s),ht=Un.test(r)?r:pe.slice(0,7)||It.slice(0,7),bt=pe.startsWith(ht+
"-")?pe:"",de=Fn(m).filter(y=>y.date.startsWith(ht+"-")),Be=bt?de.filter(y=>y.date===bt):de,Re=["all","purchase","sale","opening","inventory-count"],Tt=Re.includes(a)?a:"all",Me=[...g].
sort((y,O)=>String(O.date||"").localeCompare(String(y.date||""))||String(O.id||"").localeCompare(String(y.id||""))),fe=Tt==="all"?Me.slice(0,12):Me.filter(y=>y.type===Tt),ge=Object.
fromEntries(Re.map(y=>[y,y==="all"?g.length:g.filter(O=>O.type===y).length])),fn='<nav class="history-filters" aria-label="取引履歴の絞り込み">'+[["all","すべて"],["pur\
chase","購入"],["sale","売却"],["opening","開封"],["inventory-count","棚卸"]].map(([y,O])=>'<a class="history-filter'+(Tt===y?" selected":"")+'" href="'+l+"?month="+ht+(u?"\
&amp;type=":"&type=")+y+'#history"'+p+(Tt===y?' aria-current="page"':"")+">"+O+" "+ge[y]+"</a>").join("")+"</nav>",gn=Tt==="all"?ge.all+"件中 直近"+fe.length+"件":ge[Tt]+"件すべて",
vt=(y,O,P)=>'<div class="metric"><div>'+S(y)+"</div><strong>"+S(O)+"</strong><small>"+S(P)+"</small></div>",ze=[...d].sort((y,O)=>String(O.acquiredAt||"").localeCompare(String(y.acquiredAt||
""))),Ke=[["BOX","BOX"],["パック","パック"],["カード","カード"]].map(([y,O])=>{let P=ze.filter(J=>qe(J)===y),U=P.reduce((J,V)=>J+R(V.quantity),0);return{key:y,label:O,items:P,
amount:U}}),yn='<nav class="stock-filters" aria-label="在庫カテゴリー">'+Ke.map(y=>'<a href="#stock-'+(y.key==="BOX"?"box":y.key==="パック"?"pack":"card")+'" class="stock\
-filter">'+S(y.label)+" "+S(y.amount)+"点</a>").join("")+"</nav>",mn=y=>{let O=new Map;for(let P of y){let U=String(P.product||P.productKey||"商品名未設定"),J=String(P.condition||
"").replace(/^シュリンク/,""),V=JSON.stringify([U.normalize("NFKC").toLowerCase().replace(/\s+/g,""),J,P.set||""]),G=O.get(V)||{product:U,condition:J,set:P.set,quantity:0};G.quantity+=
R(P.quantity),O.set(V,G)}return"<details><summary>世帯合計（商品・状態別）</summary>"+[...O.values()].map(P=>"<p>"+S([P.product,P.set,P.condition].filter(Boolean).join(
" · "))+"　<strong>"+S(P.quantity)+"点</strong></p>").join("")+"</details>"},hn=Ke.map(y=>'<section class="stock-category" id="stock-'+(y.key==="BOX"?"box":y.key==="パック"?"\
pack":"card")+'"><h3>'+S(y.label)+"<small>"+S(y.amount)+"点 · "+S(y.items.length)+"ロット</small></h3>"+(y.items.length?mn(y.items)+y.items.map(P=>Yn(P,Z.get(P),yt.get(P),j.get(
P))).join(""):'<p class="empty">このカテゴリーの在庫はありません。</p>')+"</section>").join(""),Ue=(y,O)=>c&&O==="当選"&&/^livepocket-[a-f0-9]{64}$/.test(y)?'<sm\
all><a href="/app/report?pickup='+y+'">受取を報告 · '+y.slice(-6)+"</a></small>":"",Fe=y=>{let P=y.kind===Wt?y.received?"受取済み"+(y.receivedDate?" "+y.receivedDate.replace(
/-/g,"/"):"（日付未確認）"):se.has(y.status)?y.status:y.status==="応募前"?"応募前":y.source==="livepocket"?"応募済・結果未確認":y.date>=It?"発表予定":"結果未\
確認":"";return'<div class="event"><time class="event-date" datetime="'+S(y.date)+'">'+S(y.date.slice(5).replace("-","/"))+'</time><span class="event-kind">'+S(y.kind)+'</span><s\
pan class="event-description">'+S(y.label)+"<small>"+S(y.store||"店舗未登録")+"</small>"+(P?'<small data-result="'+S(y.status)+'" class="event-status">'+(y.received&&y.status===
"当選"?"当選 · ":"")+S(P)+"</small>":"")+(y.announcementEnd||y.announcementOpenEnded?"<small>発表期間 "+S(y.date.slice(5).replace("-","/"))+"〜"+(y.announcementEnd?S(y.announcementEnd.
slice(5).replace("-","/")):"（終了日未定）")+"</small>":"")+(y.saleStart&&y.saleEnd?"<small>"+(y.status==="当選"?"販売期間 ":"当選時の販売期間 ")+S(y.saleStart.
slice(5).replace("-","/"))+(y.saleStart!==y.saleEnd?"〜"+S(y.saleEnd.slice(5).replace("-","/")):"")+"</small>":"")+(y.purchaseDeadline?"<small>購入期限 "+S(y.purchaseDeadline)+
"</small>":"")+(y.pickupDeadline?'<small class="event-pickup">'+(se.has(y.status)?"受取期限 ":"当選時の受取期限 ")+'<time datetime="'+S(y.pickupDeadline)+'">'+S(y.pickupDeadline.
replace(/-/g,"/"))+"</time></small>":"")+Ue(y.pickupId,y.status)+"</span></div>"},ye=Be.filter(y=>y.kind===Wt),_e=Be.filter(y=>y.kind!==Wt),Xe=y=>(y.date>=It||y.announcementEnd>=It||
y.announcementOpenEnded)&&!se.has(y.status)&&y.status!=="応募前",Je=bt?[]:m.filter(y=>y.source==="livepocket"&&!rt(y.resultDate)),bn=ye.filter(Xe),vn=ye.filter(y=>!Xe(y)),Ye=(y,O)=>O.
length?'<h4 class="event-group">'+S(y)+"</h4>"+O.map(Fe).join(""):"",Ve='<section class="panel" id="calendar"><div class="panel-top"><h2>予定カレンダー</h2><span class="minor">発表日・受取期限</s\
pan></div>'+Jn(ht,de,It,bt,l,p)+'<div id="event-list" class="event-list"><h2>'+S(bt?bt.replace(/-/g,"/"):ht)+" の予定</h2>"+(bt?'<a class="minor calendar-all" href="'+Zt(l,ht,"",
"event-list")+'"'+p+">月全体の予定を見る</a>":"")+"<h3>抽選結果の発表日</h3>"+(ye.length?Ye("これから発表",bn)+Ye("結果確認・過去の発表",vn):'<p cl\
ass="empty">発表日が登録された抽選はありません。</p>')+(Je.length?'<h4 class="event-group">発表日未定</h4>'+Je.map(y=>'<p class="event-description">'+S(y.title)+
"<small>"+S(y.store)+'</small><small data-result="'+S(y.status)+'" class="event-status">'+S(y.status)+(y.announcementHint?" · "+S(y.announcementHint):"")+"</small>"+(y.receiptStatus===
"受取済み"?"<small>受取済み "+S(y.receivedDate)+"</small>":y.source==="livepocket"&&y.receiptStatus==="未受取"?Ue(y.id,y.status):"")+(y.notifiedDate?"<small>結果通知 "+
S(y.notifiedDate)+"</small>":"")+(y.status==="落選"||y.receiptStatus==="受取済み"?"":(y.saleStart?"<small>販売期間 "+S(y.saleStart)+"〜"+S(y.saleEnd)+"</small>":"")+(y.purchaseDeadline?
"<small>購入期限 "+S(y.purchaseDeadline)+"</small>":"")+(y.receiveDeadline?"<small>受取期限 "+S(y.receiveDeadline)+"</small>":""))+"</p>").join(""):"")+'<h3 class="other-ev\
ents">応募締切・発表日未登録の受取期限</h3>'+(_e.length?_e.map(Fe).join(""):'<p class="empty">登録された締切・期限はありません。</p>')+"</div></sec\
tion>",wn=fe.length?fe.map(y=>{let O=Array.isArray(y.breakdown)?y.breakdown.slice(0,8).map(V=>{let G=String(V?.product||"").trim(),Ft=Number(V?.amountYen);return G&&Number.isSafeInteger(
Ft)&&Ft>=0?G+" "+Q(Ft):""}).filter(Boolean).join(" · "):"",P=y.type==="condition-change"?"シュリンク除去（未開封）":y.type==="sale"?"売却":y.type==="purchase"?"購入":
y.type==="opening"?"開封":"棚卸",U=y.type==="inventory-count"||y.type==="condition-change"?null:y.type==="sale"?R(y.price)*R(y.quantity)-R(y.fee):et(y.total)?R(y.total):et(y.price)?
R(y.price)*R(y.quantity):null,J=y.type==="sale"&&X(y)?U-R(y.acquisitionCost):null;return'<div class="history-row"><div><b>'+S(y.product||y.productKey||"取引")+"</b><small>"+S(Ir(
y.date)||"日付未設定")+" · "+S(y.store||"")+"</small>"+(O?"<small>内訳: "+S(O)+"</small>":"")+'</div><div class="history-money"><span class="'+(y.type==="sale"?"positive":"")+
'">'+S(P)+(U===null?"":" · "+S(Q(U)))+"</span>"+(J!==null?"<small>確定利益 "+S(Q(J))+"</small>":y.type==="sale"?"<small>"+(et(y.acquisitionCost)?"":"原価未確認 ")+(et(y.fee)?
"":"費用未確認（売上額）")+"</small>":y.type==="purchase"&&U===null?"<small>原価未確認</small>":"")+"</div></div>"}).join(""):'<p class="empty">この種別の取引記録はありません。</p>',
He=typeof o=="string"&&/^[A-Za-z0-9_-]{20,120}$/.test(o)?o:"",me=He?"https://docs.google.com/document/d/"+He:"",Qe=me?'<section class="panel" id="handover"><div class="panel-top"><\
h2>引き継ぎ</h2><span class="minor">Chat / Work 共通</span></div><p class="meta">共通正本はGoogle Docsに保存されています。更新後は、リンクを開くかダウンロードするとその時点の内容を取得できます。</p><div class="handover-actions"><a class=\
"btn" href="'+me+'/edit" target="_blank" rel="noopener noreferrer">最新版を開く</a><a class="btn" href="'+me+'/export?format=txt" target="_blank" rel="noopener noreferrer">引き\
継ぎをダウンロード (.txt)</a></div><p class="meta">Googleアカウントで文書の閲覧権限が必要です。ダウンロードしたファイルは機密情報として扱ってください。ここからは編集・自動登録しません。</p></section>':
"";return`<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0b1220"><title>Toreca Vault · ステージング</title><style>
.event-list{scroll-margin-top:16px;margin-top:23px}.event-list h2{margin-bottom:8px}.event-list h3{font-size:15px;margin:14px 0 5px;color:var(--aqua)}.event-group{margin:10px 0 0;f\
ont-size:12px;color:var(--muted)}.calendar-all{text-decoration:underline}.event-status{font-weight:700}
:root{color-scheme:dark;--bg:#0b1220;--card:#151f31;--line:#29394e;--txt:#edf5ff;--muted:#93a5bc;--aqua:#70e4d2;--purple:#9888ff}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--txt);font-family:-apple-system,BlinkMacSystemFont,"Noto Sans JP",system-ui,sans-s\
erif;font-size:14px;line-height:1.5}
a{color:inherit;text-decoration:none}main{max-width:1040px;margin:auto;padding:18px 16px 108px}header{max-width:1040px;margin:auto;padding:24px 16px 8px;display:flex;align-items:ce\
nter;justify-content:space-between;gap:16px}
.brand{display:flex;align-items:center;gap:12px;font-weight:750;font-size:20px}.brand-mark{background:linear-gradient(135deg,var(--aqua),#737cff);color:#10182a;padding:10px;border-\
radius:14px;font-weight:900}.tag{font-size:10px;letter-spacing:.12em;border:1px solid var(--line);border-radius:12px;padding:5px 8px;color:var(--muted)}
.meta{color:var(--muted);font-size:12px}.intro{padding:17px 2px 21px}h1{font-size:26px;letter-spacing:-.04em;margin:4px 0 7px}h2{font-size:19px;margin:0 0 16px}p{margin:0}.kicker{c\
olor:var(--aqua);font-size:11px;letter-spacing:.14em;font-weight:700}
.metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.metric,.panel{background:var(--card);border:1px solid var(--line);border-radius:17px}.metric{padding:1\
8px 15px;min-width:0}.metric>div,.metric small{color:var(--muted);font-size:11px}.metric strong{display:block;font-size:clamp(17px,5vw,30px);letter-spacing:-.04em;margin:7px 0;whit\
e-space:nowrap;overflow:hidden;text-overflow:ellipsis}.metric small{display:block}
.panel{padding:18px;margin-top:18px;scroll-margin-top:16px}.panel-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:7px}.panel-top h2{margin:\
0}.minor{font-size:12px;color:var(--muted)}
.warning{border:1px solid #5c4d39;background:#29261f;color:#f7d79f;border-radius:10px;padding:12px;margin-top:14px;font-size:12px}.stock-row{display:grid;grid-template-columns:minm\
ax(0,1fr) minmax(110px,40%);align-items:start;gap:10px;padding:13px 0;border-bottom:1px solid var(--line)}.event,.history-row{display:flex;justify-content:space-between;gap:10px;pa\
dding:13px 0;border-bottom:1px solid var(--line)}.stock-row:last-child,.event:last-child,.history-row:last-child{border:0}
.stock-main{min-width:0}.stock-name{min-width:0;font-weight:700;word-break:normal;overflow-wrap:anywhere}.stock-meta{display:flex;flex-wrap:wrap;gap:7px;align-items:center;color:va\
r(--muted);font-size:11px;margin-top:6px}.pill{background:#25423f;color:var(--aqua);padding:3px 8px;border-radius:50px}.stock-money{display:flex;flex-direction:column;gap:2px;text-\
align:right;min-width:0;max-width:100%;overflow-wrap:anywhere;word-break:normal}.stock-money span{color:var(--txt);font-size:12px}.stock-money small{color:var(--muted);font-size:10\
px;overflow-wrap:anywhere;word-break:normal}.quote-link{color:var(--aqua);text-decoration:underline}.shop-offers{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.shop-offer{font\
-size:10px;color:var(--muted);background:#202f40;border:1px solid var(--line);border-radius:7px;padding:4px 6px}.shop-offer a{color:var(--aqua);text-decoration:underline}
.stock-filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:13px 0 15px}.stock-filter{padding:12px 6px;text-align:center;background:#223a46;border:1px \
solid #345866;border-radius:12px;color:var(--aqua);font-size:12px;font-weight:700}.stock-filter:focus-visible{outline:2px solid var(--aqua)}.stock-category{scroll-margin-top:16px;m\
argin-top:12px}.stock-category h3{font-size:16px;color:var(--aqua);display:flex;align-items:baseline;justify-content:space-between;gap:8px;border-bottom:1px solid var(--line);margi\
n:0;padding:13px 0}.stock-category h3 small{font-size:11px;font-weight:400;color:var(--muted)}
.calendar-head{display:flex;justify-content:space-between;align-items:center;margin:18px 0}.calendar-head a{background:#24344b;border-radius:10px;padding:5px 14px;font-size:24px}.c\
alendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.weekday{text-align:center;color:var(--muted);font-size:11px;padding:5px}.w0{color:#ff9f9f}.w6{color\
:#a6afff}.day{min-height:50px;border-radius:9px;background:#1e2a3d;padding:7px;display:flex;flex-direction:column;gap:3px;align-items:flex-start}.day.muted{background:transparent}.\
day.is-today{outline:2px solid var(--aqua)}.day.is-selected{background:#24504d;box-shadow:inset 0 0 0 2px var(--aqua)}.day:focus-visible{outline:2px solid var(--purple)}.day small{\
color:var(--aqua);font-size:10px}
.history-filters{display:flex;gap:8px;overflow-x:auto;padding:9px 0 13px;scrollbar-width:thin}.history-filter{white-space:nowrap;border:1px solid var(--line);padding:9px 12px;backg\
round:#213047;border-radius:12px;color:var(--txt);font-size:12px;min-width:64px;text-align:center}.history-filter.selected{background:#24504d;color:var(--aqua);border-color:var(--a\
qua);font-weight:700}.history-money{min-width:110px;display:flex;flex-direction:column;gap:4px;align-items:flex-end;text-align:right}.history-money span{font-size:12px;white-space:\
nowrap}.history-money small{color:var(--muted);font-size:11px}.event{align-items:center;justify-content:flex-start}.event-date{font-weight:750;color:var(--aqua);min-width:45px}.eve\
nt-kind{font-size:11px;color:var(--muted);min-width:58px}.event-description{overflow-wrap:anywhere}.event-description small{display:block;color:var(--muted)}.history-row{align-item\
s:center}.history-row b{display:block;overflow-wrap:anywhere}.history-row small{display:block;color:var(--muted);font-size:11px}.history-row>span{white-space:nowrap;font-size:12px}\
.positive{color:var(--aqua)}.empty{color:var(--muted);padding:15px 0}
.bottom{position:fixed;bottom:0;left:0;right:0;display:flex;justify-content:space-around;background:#101b2deb;backdrop-filter:blur(16px);border-top:1px solid var(--line);padding:11\
px 6px max(17px,env(safe-area-inset-bottom));z-index:3}.bottom a{text-align:center;font-size:12px;min-width:60px;color:#e6effe}.bottom span{display:block;font-size:20px;color:var(-\
-aqua)}
footer{padding:30px 0;color:var(--muted);font-size:11px;text-align:center}.btn{background:#27433f;color:var(--aqua);font-size:12px;padding:10px 12px;border-radius:9px;display:inlin\
e-flex;align-items:center;justify-content:center}.btn:focus-visible{outline:2px solid var(--aqua);outline-offset:2px}.handover-actions{display:flex;flex-wrap:wrap;gap:10px;margin:1\
5px 0}
@media(min-width:750px){.metrics{grid-template-columns:repeat(3,minmax(0,1fr))}main{padding-bottom:60px}.bottom{position:static;max-width:1040px;margin:auto;border:1px solid var(--\
line);border-radius:15px 15px 0 0}.day{min-height:80px}}
@media(max-width:520px){.stock-row{grid-template-columns:minmax(0,1fr)}.stock-money{text-align:left;align-items:flex-start;width:100%}.stock-money b{align-self:flex-end}}
#calendar .event{display:grid;grid-template-columns:auto 1fr;gap:5px 9px;align-items:center}
#calendar .event-description{grid-column:1/-1;display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;font-size:15px;font-weight:700}
#calendar .event-description small{font-size:13px;font-weight:400;max-width:100%}
#calendar .event-description .event-status{order:-1;font-size:15px;font-weight:800;background:#374760;color:#fff;padding:4px 12px;border-radius:9px}
#calendar .day-result{font-size:11px;line-height:1.6;text-align:center;border-radius:5px;width:100%;white-space:nowrap}
#calendar :is(.event-status,.day-result)[data-result="当選"]{background:#85f1c9;color:#07342c}
#calendar :is(.event-status,.day-result)[data-result="落選"]{background:#ffd1d5;color:#67172b}
@media(max-width:520px){#calendar.panel{padding:14px 10px}#calendar .day{padding:4px 2px;align-items:center}#calendar .calendar-grid{gap:3px}}
@media(max-width:380px){.day{padding:4px}.metric{padding:12px}.metric strong{font-size:18px}}
</style></head><body>
<header><div class="brand"><span class="brand-mark">TV</span><span>Toreca Vault</span></div><span class="tag">STAGING · ${c?'<a href="/app/report">取引を報告</a>':"閲覧専用"}\
</span></header>
<main id="top">${i?Ve:`<section class="intro"><div class="kicker">ASSET DASHBOARD</div><h1>資産ダッシュボード</h1>
<p class="meta">更新 ${S(It)} · V2 revision ${S(t)}</p></section>
<div class="metrics">
${vt("在庫の参考評価額",C?Q(v):"未算定",C+"/"+Ut+"点の参考価格を合算（未確認の参考価格を含む）"+(dn?"・一部未取得":""))}
${vt("在庫原価",Ut&&T===Ut?"未確認":Q(b),T?"原価不明 "+T+"点":"既知の取得原価合計")}
${vt("参考評価差額",E?Q(D-N):"未算定","在庫の参考価格と原価を比較（原価不明・相場未取得分は除外）")}
${vt("確定売却益",mt.length&&!ue.length?"未確定":Q(pn),ue.length+"/"+mt.length+"件の原価・費用確認済み売却")}
${vt("売上合計",Q(un),"費用控除前 · "+mt.length+"件")}
${vt("保有点数",Ut+"点","BOX "+$.BOX+" / パック "+$.パック+" / カード "+$.カード)}
${vt("相場未取得",q+"点","古い買取提示額も未取得に含む")}
</div>
<div class="warning">${u?"この試作には模擬データだけを表示しています。":"この画面は新アプリのステージング環境です。本番V2とは独立しており、表示値はステージングの保存データに基づきます。在庫の参考評価には、出典確認済み価格と未確認の参考価格が\
含まれます。いずれも売却保証額ではありません。定価・購入原価は買取価格に代用していません。価格のない商品がある場合は総資産額ではありません。"}\
</div>
<section class="panel" id="inventory"><div class="panel-top"><h2>在庫一覧</h2><span class="minor">${d.length}ロット</span></div>
${ze.length?yn+hn:'<p class="empty">在庫がありません。</p>'}
</section>
${Ve}
<section class="panel" id="history"><div class="panel-top"><h2>取引履歴</h2><span class="minor">${gn}</span></div>${fn}${wn}</section>
${Qe}`}
<footer>${c?'<a href="/app/report">購入・受取・開封・売却を報告</a>':"読み取り専用 · "+f+" · データの登録・修正はできません"}</footer>
</main>
<nav class="bottom" aria-label="ページ内メニュー"><a href="${i||u?l:""}#top"${p}><span>⌂</span>資産</a><a href="${i||u?l:""}#inventory"${p}><span>▤</span>在庫</a><a href=\
"${Zt(l,ht)}"${p}><span>▦</span>予定</a><a href="${i||u?l:""}#history"${p}><span>↗</span>履歴</a>${Qe&&!i?'<a href="#handover"><span>☷</span>引継ぎ</a>':""}</nav></bod\
y></html>`}var Vn=/^[A-Za-z0-9._:-]{1,120}$/;function Ar(e){let t=e?.sourcePurchaseRequestId,r=e?.sourcePurchaseRequestIds;if(t==null&&r==null)return[];if(t!=null&&r!=null)throw new TypeError("pack opening must use one source\
 selector");let n=r??[t];if(!Array.isArray(n)||n.length<1||n.length>20||n.some(a=>typeof a!="string"||!Vn.test(a)))throw new TypeError("pack opening source IDs are invalid");if(new Set(
n).size!==n.length)throw new TypeError("pack opening source IDs are duplicated");if(n.includes(e.requestId))throw new TypeError("pack opening cannot reference itself");return n}var ae=new Set(["BOX","パック","カード"]),Hn=new Set(["応募前","応募済","当選","落選","購入済"]),B=e=>typeof structuredClone=="function"?structuredClone(e):JSON.
parse(JSON.stringify(e)),F=e=>Number(e?.quantity)||0,k=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]/g,""),dt=e=>{let t=String(e||"");if(!/^\d{4}-\d{2}-\d{2}$/.
test(t))return!1;let r=new Date(`${t}T00:00:00.000Z`);return!Number.isNaN(r.valueOf())&&r.toISOString().slice(0,10)===t};function Qn(e){let t=String(e?.requestId||"").trim();if(!/^[A-Za-z0-9._:-]{1,120}$/.
test(t))throw new TypeError("requestId is missing or invalid");let r=String(e?.type||""),n=`chat:${r}:${t}`;return{requestId:t,type:r,mutationId:n}}function Nt(e,t){return e.transactions.
some(r=>String(r.id||"")===t)}function _(e,t,r=[]){return e.revision=Number(e.revision||0)+1,e.lastMutationId=t,e.auditLog.push({mutationId:t,transactionIds:r,revision:e.revision}),
Ct(e),e}function ft(e,t){return e.lastMutationId===t||e.auditLog.some(r=>r.mutationId===t)}function Wn(e){if(Ct(B(e)),!Array.isArray(e.transactions)||!Array.isArray(e.inventoryLots)||
!Array.isArray(e.lotteries))throw new TypeError("V2 collections are not initialized")}function ce(e,t,r){if(t.reduce((i,s)=>i+F(s),0)<r)throw new Error("insufficient inventory");t.
sort((i,s)=>String(i.acquiredAt||"").localeCompare(String(s.acquiredAt||""))||String(i.id||"").localeCompare(String(s.id||"")));let a=r,o=0,c=!1;for(let i of t){if(!a)break;let s=Math.
min(F(i),a),u=i.unitCost;u==null||u===""||!Number.isFinite(Number(u))?c=!0:o+=s*Number(u),i.quantity=F(i)-s,a-=s}return e.inventoryLots=e.inventoryLots.filter(i=>F(i)>0),c?null:o}function z(e,t="\
date"){let r=String(e[t]||"");if(!dt(r))throw new TypeError(`${t} must be a valid YYYY-MM-DD date`);return r}function $r(e,t,r,n,a){let o=String(t.product||"").trim(),c=String(t.category||
"").trim(),i=String(t.condition||"").trim(),s=String(t.store||"").trim(),u=z(t),l=Number(t.quantity),p=t.unitCost??t.price,f=p==null||String(p).trim()===""?null:Number(p),d=String(
t.openingBoxProduct||"").trim(),g=String(t.cardSet||t.cardCode||"").trim();if(!o||!ae.has(c)||!Number.isSafeInteger(l)||l<=0)throw new TypeError("invalid purchase fields");if(f===null?
t.costUnknown!==!0:!Number.isFinite(f)||f<0)throw new TypeError("purchase unitCost must be explicit and non-negative");if(d&&(c!=="カード"||l!==1||!g))throw new TypeError("opene\
d-box card fields are incomplete");if(d&&f!==0)throw new TypeError("a single acquired from an opened box must have zero cost");let m=`chat-purchase-${r}`,h=`chat-opening-${r}`,b=`${m}\
-lot`,v=Nt(e,m),w=Nt(e,h),x=e.inventoryLots.some(j=>String(j.id||"")===b);if(v||x||d&&w){if(v&&x&&(d?w:!w)&&ft(e,n))return{state:B(e),duplicate:!0,mutationId:n};throw new Error("pa\
rtial duplicate purchase detected; manual review required")}let D=B(e),N=[],C="chat",q="",T=f;if(d){let j=k(d),$=D.inventoryLots.filter(X=>X.category==="BOX"&&F(X)>0&&k(X.productKey||
X.product)===j),Z=String(t.openingBoxPurchaseRequestId||"").trim();Z&&($=$.filter(X=>String(X.requestId||"")===Z));let yt=String(t.openingBoxCondition||"").trim();if(yt&&($=$.filter(
X=>String(X.condition||"")===yt)),!$.length)throw new Error("opened box inventory was not found");if(!yt&&new Set($.map(X=>String(X.condition||""))).size>1)throw new Error("box con\
dition is ambiguous");let mt=ce(D,$,1);D.transactions.push({id:h,type:"opening",product:d,productKey:d,category:"BOX",condition:yt||String($[0]?.condition||""),quantity:1,price:0,total:0,
date:u,source:"chat",requestId:r,memo:`BOX開封｜${d}`,acquisitionCost:mt}),N.push(h),C="opening",q=`開封獲得｜${d}`,T=0}let E=T===null?null:T*l,A={id:m,type:"purchase",product:o,
productKey:o,category:c,condition:i,set:c==="カード"?g:"",quantity:l,price:T,total:E,date:u,store:s,source:C,requestId:r,memo:q},I={id:b,product:o,productKey:o,category:c,condition:i,
set:c==="カード"?g:"",quantity:l,unitCost:T,acquiredAt:u,store:s,source:C,sourceTransactionId:m,requestId:r,memo:q};if(Object.hasOwn(t,"pickupId")){let j=D.lotteries.filter(Z=>Z.
id===t.pickupId),$=j[0];if(!/^mobile:[a-f0-9]{64}$/.test(r)||!/^livepocket-[a-f0-9]{64}$/.test(t.pickupId)||j.length!==1||$.source!=="livepocket"||$.status!=="当選"||$.receiptStatus!==
"未受取"||k($.title)!==k(o)||k($.store)!==k(s)||d||t.separateReport||$.notifiedDate&&u<$.notifiedDate||u>new Date(a+324e5).toISOString().slice(0,10))throw Object.assign(new TypeError(
"invalid pickup target"),{reasonCode:"pickup-match"});Object.assign($,{status:"購入済",receiptStatus:"受取済み",receivedDate:u,updatedAt:new Date(a).toISOString()}),A.pickupId=
$.id}return D.transactions.push(A),D.inventoryLots.push(I),N.push(m),_(D,n,N),{state:D,duplicate:!1,mutationId:n,transactionIds:N}}function Lr(e,t){let r=t.map(n=>[k(n.productKey||
n.product),Number(n.quantity)]).sort((n,a)=>n[0].localeCompare(a[0],"ja"));return JSON.stringify([e,r])}function Zn(e,t,r,n){let a=z(t);if(!Array.isArray(t.counts)||t.counts.length<
1||t.counts.length>100)throw new TypeError("inventory count must contain 1 to 100 products");let o=t.counts.map(f=>{let d=String(f?.product||"").trim(),g=String(f?.category||"パック").
trim(),m=Number(f?.quantity);if(!d||d.length>180||g!=="パック"||!Number.isSafeInteger(m)||m<0)throw new TypeError("inventory counts require a product, category パック, and a non-ne\
gative integer");return{product:d,productKey:k(d),category:g,quantity:m}});if(new Set(o.map(f=>f.productKey)).size!==o.length)throw new TypeError("inventory count contains duplicat\
e product names");let c=Lr(a,o),i=e.transactions.find(f=>f.type==="inventory-count"&&String(f.date||"")===a&&Array.isArray(f.counts)&&Lr(a,f.counts)===c);if(i)return{state:B(e),duplicate:!0,
mutationId:n,transactionIds:[i.id]};let s=`chat-inventory-count-${r}`;if(Nt(e,s)||e.inventoryLots.some(f=>String(f.id||"").startsWith(`${s}-lot-`)))throw new Error("partial duplica\
te inventory count detected; manual review required");let u=B(e),l=[];o.forEach((f,d)=>{let g=u.inventoryLots.filter(b=>b.category==="パック"&&k(b.productKey||b.product)===f.productKey),
m=g.reduce((b,v)=>b+F(v),0),h=Math.abs(f.quantity-m);if(f.quantity<m){let b=[...g].sort((v,w)=>{let x=D=>D.unitCost!==null&&D.unitCost!==void 0&&D.unitCost!==""&&Number.isFinite(Number(
D.unitCost));return Number(x(v))-Number(x(w))||String(w.acquiredAt||"").localeCompare(String(v.acquiredAt||""))||String(w.id||"").localeCompare(String(v.id||""))});for(let v of b){
if(!h)break;let w=Math.min(F(v),h);v.quantity=F(v)-w,h-=w}u.inventoryLots=u.inventoryLots.filter(v=>F(v)>0)}else f.quantity>m&&u.inventoryLots.push({id:`${s}-lot-${d+1}`,product:f.
product,productKey:f.productKey,category:"パック",condition:"未開封",quantity:f.quantity-m,unitCost:null,acquiredAt:a,store:"現物棚卸",source:"owner-inventory-count",requestId:r,
memo:"オーナー報告の現物数で補正。取得原価は未確認。"});l.push({product:f.product,productKey:f.productKey,category:"パック",quantity:f.quantity,beforeQuantity:m,
delta:f.quantity-m})});let p=o.reduce((f,d)=>f+d.quantity,0);return u.transactions.push({id:s,type:"inventory-count",product:"現物棚卸",productKey:"現物棚卸",category:"パック",
condition:"未開封",quantity:p,price:null,total:null,date:a,store:"現物棚卸",source:"owner-report",requestId:r,counts:l,memo:String(t.memo||"オーナー報告を優先した現物数の確定。数量は報告数に合わせ、原価は推\
測しない。")}),_(u,n,[s]),{state:u,duplicate:!1,mutationId:n,transactionIds:[s]}}function Gn(e,t,r,n){let a=String(t.product||"").trim(),o=String(t.category||"").normalize("NF\
KC").trim(),c=o.toUpperCase()==="PACK"?"パック":o,i=String(t.condition||"").trim(),s=String(t.store||t.soldTo||"").trim(),u=z(t),l=Number(t.quantity),p=Number(t.unitPrice??t.price),
f=t.fee==null||String(t.fee).trim()===""?null:Number(t.fee);if(!a||!s||!ae.has(c)||!Number.isSafeInteger(l)||l<=0||!Number.isFinite(p)||p<=0||f!==null&&(!Number.isFinite(f)||f<0))throw new TypeError(
"invalid sale fields");let d=`chat-sale-${r}`;if(Nt(e,d)){if(ft(e,n))return{state:B(e),duplicate:!0,mutationId:n};throw new Error("sale ID exists without its mutation record; manua\
l review required")}let g=k(a),m=e.inventoryLots.filter(C=>F(C)>0&&C.category===c&&k(C.productKey||C.product)===g),h=C=>c==="BOX"?String(C||"").replace(/^シュリンク/,""):String(
C||""),b=m.filter(C=>(!i||h(C.condition)===h(i))&&(!t.cardSet||k(C.set)===k(t.cardSet)));if(c==="カード"&&new Set(b.map(C=>k(C.set))).size>1)throw new Error("ambiguous card set");
if(i&&!b.length)throw new Error("sale inventory was not found");if(!i&&new Set(b.map(C=>h(C.condition))).size>1)throw new Error("inventory condition is ambiguous");if(!b.length)throw new Error(
"sale inventory was not found");let v=B(e),w=new Set(b.map(C=>C.id)),x=v.inventoryLots.filter(C=>w.has(C.id)),D=ce(v,x,l),N={id:d,type:"sale",product:a,productKey:a,category:c,condition:i||
String(x[0]?.condition||""),quantity:l,price:p,total:p*l,fee:f,date:u,store:s,soldTo:s,source:"chat",requestId:r,acquisitionCost:D};return v.transactions.push(N),_(v,n,[d]),{state:v,
duplicate:!1,mutationId:n,transactionIds:[d]}}function ti(e,t,r,n){let a=z(t),o=String(t.product||"").trim(),c=Number(t.quantity);if(!o||!Number.isSafeInteger(c)||c<=0)throw new TypeError(
"invalid shrink removal");let i=B(e),s=i.inventoryLots.filter(p=>p.category==="BOX"&&p.condition==="あり"&&k(p.productKey||p.product)===k(o)&&(!t.store||k(p.store)===k(t.store)));
if(s.length!==1)throw new Error("ambiguous or absent shrink source");let u=s[0];if(F(u)<c)throw new Error("insufficient inventory");F(u)===c?u.condition="なし":(u.quantity-=c,i.inventoryLots.
push({...u,id:"unwrapped-"+r,quantity:c,condition:"なし"}));let l="condition-"+r;return i.transactions.push({id:l,type:"condition-change",product:o,category:"BOX",quantity:c,date:a,
condition:"なし",store:u.store||"",requestId:r,source:"chat"}),_(i,n,[l]),{state:i,duplicate:!1,mutationId:n,transactionIds:[l]}}function ei(e,t,r,n){let a=String(t.product||"").
trim(),o=z(t),c=Number(t.quantity),i=String(t.condition||"").trim(),s=String(t.store||"").trim();if(!a||!Number.isSafeInteger(c)||c<=0)throw new TypeError("invalid box opening fiel\
ds");let u=`chat-opening-${r}`;if(Nt(e,u)){if(ft(e,n))return{state:B(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation record; manual review req\
uired")}let l=e.inventoryLots.filter(v=>F(v)>0&&v.category==="BOX"&&k(v.productKey||v.product)===k(a));if(i&&(l=l.filter(v=>String(v.condition||"").replace(/^シュリンク/,"")===
i.replace(/^シュリンク/,""))),s&&(l=l.filter(v=>k(v.store)===k(s))),!l.length)throw new Error("box inventory was not found");let p=Object.hasOwn(t,"sourceLots"),f=null;if(p){if(f=
t.sourceLots,!Array.isArray(f)||f.length<1||f.length>20||f.length!==c||!Number.isSafeInteger(t.expectedRevision)||t.expectedRevision<0)throw new TypeError("exact box source asserti\
ons and expectedRevision are required");if(e.revision!==t.expectedRevision){let D=new Error("box opening canonical revision changed");throw D.name="RevisionConflict",D}let v=new Set,
w=new Set,x=[];for(let D of f){let N=String(D?.lotId||"").trim(),C=String(D?.purchaseRequestId||"").trim(),q=String(D?.store||"").trim(),T=String(D?.acquiredAt||""),E=D?.unitCost;if(!N||
!C||!q||!dt(T)||!Number.isSafeInteger(E)||E<0||D.quantity!==1||v.has(N)||w.has(C))throw new TypeError("invalid or duplicated box source assertion");v.add(N),w.add(C);let A=l.find(j=>String(
j.id)===N);if(!A||String(A.requestId||"")!==C||String(A.sourceTransactionId||"")!==`chat-purchase-${C}`||String(A.store||"")!==q||String(A.acquiredAt||"")!==T||Number(A.unitCost)!==
E||F(A)!==1||T>o)throw new Error("exact box source lot not found or differs from expected evidence");let I=e.transactions.find(j=>j.id===A.sourceTransactionId);if(!I||I.type!=="pur\
chase"||I.category!=="BOX"||k(I.productKey||I.product)!==k(a)||String(I.requestId||"")!==C||String(I.store||"")!==q||String(I.date||"")!==T||Number(I.price)!==E||Number(I.quantity)<
1)throw new Error("source lot and original purchase transaction do not match");x.push(A)}l=x}else if(l.length!==1)throw new Error("box source lots are ambiguous; explicit sourceLot\
s and expectedRevision required");let d=B(e),g=new Set(l.map(v=>v.id)),m=d.inventoryLots.filter(v=>g.has(v.id)),h=ce(d,m,c),b={id:u,type:"opening",product:a,productKey:a,category:"\
BOX",condition:"開封済み",quantity:c,price:0,total:0,date:o,store:s,source:"chat",requestId:r,acquisitionCost:h,memo:String(t.memo||`BOX開封｜${a}`),...f?{sourceLotIds:f.map(
v=>v.lotId),sourcePurchaseRequestIds:f.map(v=>v.purchaseRequestId)}:{}};return d.transactions.push(b),_(d,n,[u]),{state:d,duplicate:!1,mutationId:n,transactionIds:[u]}}var Ie=class extends Error{};
function Pr(e){if(!Array.isArray(e)||e.length===0)return null;let t=[];for(let r of e){let n=k(r?.product),a=r?.amountYen;if(!n||!Number.isSafeInteger(a)||a<0)return null;t.push(JSON.
stringify([n,a]))}return JSON.stringify(t.sort())}function ri(e,t,r,n){let a=String(t.product||"").trim(),o=String(t.category||"").trim(),c=String(t.store||t.soldTo||"").trim(),i=z(
t),s=Number(t.quantity??1),u=t.totalPrice??t.saleTotal,l=t.unitPrice??t.price,p=l==null?Number(u)/s:Number(l),f=u==null?Math.round(p*s):Number(u),d=t.fee==null||String(t.fee).trim()===
""?null:Number(t.fee),g=Array.isArray(t.breakdown)?t.breakdown.map(w=>({product:String(w?.product||"").trim(),amountYen:Number(w?.amountYen),quantity:w?.quantity==null?null:Number(
w.quantity)})):[];if(!a||!c||!ae.has(o)||!Number.isSafeInteger(s)||s<=0||!Number.isSafeInteger(f)||f<=0||!Number.isFinite(p)||p<=0||d!==null&&(!Number.isFinite(d)||d<0)||Math.round(
p*s)!==f||g.some(w=>!w.product||!Number.isSafeInteger(w.amountYen)||w.amountYen<0||w.quantity!==null&&(!Number.isSafeInteger(w.quantity)||w.quantity<=0))||g.length&&g.reduce((w,x)=>w+
x.amountYen,0)!==f)throw new TypeError("invalid aggregate sale fields");let m=`chat-sale-${r}`;if(Nt(e,m)){if(ft(e,n))return{state:B(e),duplicate:!0,mutationId:n};throw new Error("\
sale ID exists without its mutation record; manual review required")}let h=Pr(g);if(h&&e.transactions.some(w=>w.type==="sale"&&w.saleMode==="aggregate"&&w.date===i&&k(w.store||w.soldTo)===
k(c)&&w.total===f&&Pr(w.breakdown)===h))throw new Ie("matching aggregate sale requires review");let b=B(e),v={id:m,type:"sale",saleMode:"aggregate",product:a,productKey:k(a),category:o,
condition:String(t.condition||""),quantity:s,price:p,total:f,fee:d,date:i,store:c,soldTo:c,source:"chat",requestId:r,breakdown:g,inventoryEffect:"none",acquisitionCost:null,memo:String(
t.memo||"開封済みカードのまとめ売却｜在庫は開封時に減算済み")};return b.transactions.push(v),_(b,n,[m]),{state:b,duplicate:!1,mutationId:n,transactionIds:[
m]}}function ni(e,t,r,n){let a=String(t.product||"").trim(),o=z(t),c=Number(t.quantity),i=String(t.store||"").trim();if(!a||!Number.isSafeInteger(c)||c<=0)throw new TypeError("inva\
lid pack opening fields");let s=`chat-opening-${r}`;if(Nt(e,s)){if(ft(e,n))return{state:B(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation reco\
rd; manual review required")}let u=e.inventoryLots.filter(h=>F(h)>0&&h.category==="パック"&&k(h.productKey||h.product)===k(a)),l=new Set(Ar(t));if(l.size&&(u=u.filter(h=>l.has(String(
h.requestId||"")))),i&&(u=u.filter(h=>k(h.store)===k(i))),!u.length)throw new Error("pack inventory was not found");if(u.length>1&&!l.size)throw new Error("pack source lot is ambig\
uous; provide sourcePurchaseRequestId");let p=B(e),f=new Set(u.map(h=>h.id)),d=p.inventoryLots.filter(h=>f.has(h.id)),g=ce(p,d,c),m=i||String(d[0]?.store||"");return p.transactions.
push({id:s,type:"opening",product:a,productKey:a,category:"パック",condition:"開封済み",quantity:c,price:0,total:0,date:o,store:m,source:"chat",requestId:r,memo:String(t.memo||
"パック開封｜シングルは別途報告"),acquisitionCost:g,acquisitionCostBasis:"購入履歴のみ保持"}),_(p,n,[s]),{state:p,duplicate:!1,mutationId:n,transactionIds:[s]}}
function ii(e,t,r,n){let a=t.type==="lottery-result-exact",{livePocketKey:o,resultDate:c="",resultDateEnd:i="",resultDateOpenEnded:s="",saleStart:u="",saleEnd:l=""}=t,p=String(t.title||
"").trim(),f=String(t.store||"").trim(),d=a?"":z(t,"applicationDate");if(!/^lottery:v1:[a-f0-9]{64}$/.test(o)||!p||p.length>200||!f||f.length>120||!(a?["当選","落選"].includes(
t.status)&&dt(c):t.status==="応募済")||[c,i,u,l,t.receiveDeadline,t.purchaseDeadline].some(v=>v&&!dt(v))||!!u!=!!l||u>l||i&&(!c||i<c)||s&&(s!=="yes"||!c||i)||a&&(i||s))throw new TypeError(
"invalid LivePocket lottery evidence");let g=`livepocket-${o.slice(11)}`,m=B(e),h=m.lotteries.filter(v=>v.id===g);if(h.length>1)throw new Error("ambiguous LivePocket application");
let b=h[0];if(!b){if(m.lotteries.some(w=>!String(w.id||"").startsWith("livepocket-")&&k(w.store)===k(f)&&k(w.title||w.product)===k(p)&&(!w.resultDate||!c||a&&!w.applicationDate||String(
w.resultDate).slice(0,10)>=c&&String(w.resultDate).slice(0,10)<=(i||c))))throw Object.assign(new Error("possible preexisting LivePocket application"),{reasonCode:"ambiguous-target"});
b={id:g,title:p,store:f,source:"livepocket",status:"応募済",receiptStatus:"対象外",createdAt:new Date(n).toISOString()},m.lotteries.push(b)}if(b.source!=="livepocket"||k(b.title)!==
k(p)||k(b.store)!==k(f))throw Object.assign(new Error("conflicting LivePocket event details"),{reasonCode:"ambiguous-target"});if(a){if(["当選","落選"].includes(b.status)&&b.status!==
t.status||t.status==="落選"&&(b.status==="購入済"||b.receiptStatus==="受取済み"))throw Object.assign(new Error("conflicting LivePocket result"),{reasonCode:"invalid-transi\
tion"});b.status!=="購入済"&&b.receiptStatus!=="受取済み"&&(b.status=t.status,b.receiptStatus=t.status==="当選"?"未受取":"対象外"),b.notifiedDate=c,b.resultDate??(b.
resultDate="")}else b.applicationDate=d,Object.assign(b,{resultDate:c,resultDateEnd:i,resultDateOpenEnded:s}),t.announcementHint&&(b.announcementHint=t.announcementHint);for(let v of[
"saleStart","saleEnd","receiveDeadline","purchaseDeadline"])t[v]&&(a||!b[v])&&(b[v]=t[v]);return b.updatedAt=new Date(n).toISOString(),_(m,r,[]),{state:m,duplicate:!1,mutationId:r,
lotteryIds:[g]}}function oi(e,t,r,n,a){let o=String(t.title||t.product||"").trim(),c=String(t.store||"").trim(),i=String(t.status||"応募済").trim(),s=z(t,"applicationDate");if(!o||
!c||!Hn.has(i)||!["応募前","応募済"].includes(i))throw new TypeError("invalid lottery application fields");for(let w of["deadline","resultDate","receiveDeadline"])if(t[w]&&!dt(
t[w]))throw new TypeError(`${w} must be a valid YYYY-MM-DD date`);let u=t.quantity==null||t.quantity===""?null:Number(t.quantity);if(u!==null&&(!Number.isSafeInteger(u)||u<=0))throw new TypeError(
"lottery quantity must be a positive integer");let l=t.unitPrice==null||t.unitPrice===""?null:Number(t.unitPrice),p=t.officialMsrpYen==null||t.officialMsrpYen===""?null:Number(t.officialMsrpYen);
if(l!==null&&(!Number.isSafeInteger(l)||l<0)||p!==null&&(!Number.isSafeInteger(p)||p<0))throw new TypeError("lottery reference prices must be non-negative integers");let f=t.expectedPurchaseTotal==
null||t.expectedPurchaseTotal===""?null:Number(t.expectedPurchaseTotal);if(f!==null&&(!Number.isSafeInteger(f)||f<0))throw new TypeError("lottery expectedPurchaseTotal must be a no\
n-negative integer");let d=String(t.officialProductUrl||"").trim();if(d&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(d)||d.length>1024))throw new TypeError("official product URL\
 must be HTTPS");let g=String(t.owner||"").trim();if(e.lotteries.some(w=>k(w.title)===k(o)&&k(w.store)===k(c)&&String(w.applicationDate||"")===s&&(!g||!String(w.owner||"").trim()||
k(w.owner)===k(g))&&(!String(t.deadline||"")||!String(w.deadline||"")||String(w.deadline)===String(t.deadline))))throw new Error("lottery application may already exist; manual revi\
ew required");let h=`chat-lottery-${r}`,b=e.lotteries.filter(w=>String(w.id||"")===h);if(b.length){if(b.length===1&&ft(e,n))return{state:B(e),duplicate:!0,mutationId:n};throw new Error(
"lottery ID exists without its mutation record; manual review required")}let v=B(e);return v.lotteries.push({id:h,title:o,store:c,status:i,deadline:String(t.deadline||""),resultDate:String(
t.resultDate||""),receiveDeadline:String(t.receiveDeadline||""),receiptStatus:i==="当選"?"未受取":i==="購入済"?"受取済み":"対象外",receivedDate:"",memo:String(t.memo||
""),owner:String(t.owner||""),applicationDate:s,source:"chat",requestId:r,evidenceType:t.evidenceType==="screenshot"?"screenshot":"chat-report",product:String(t.product||o),productId:String(
t.productId||""),category:String(t.category||""),quantity:u,shrinkStatus:String(t.shrinkStatus||"未選択"),unitPrice:l,officialMsrpYen:p,officialProductUrl:d,officialMsrpCheckedAt:String(
t.officialMsrpCheckedAt||""),expectedPurchaseTotal:f,paymentStatus:String(t.paymentStatus||"未購入・未支出"),createdAt:new Date(a).toISOString(),updatedAt:new Date(a).toISOString()}),
_(v,n,[]),{state:v,duplicate:!1,mutationId:n,lotteryIds:[h]}}function $t(e){let t=k(e);return t.includes("ハドウシーカー")?"pokemon:hadou-seeker":t.includes("ストームエメラルダ")?
"pokemon:storm-emerald":t}function pt(e){let t=k(e);return["本人","本人分"].includes(t)?"self":["嫁分","妻分","家族分","配偶者分"].includes(t)?"family":t}function Te(e,t){
let r=$t(t.title||t.product),n=k(t.store),a=pt(t.owner);return $t(e.title||e.product)===r&&k(e.store)===n&&(!a||!pt(e.owner)||pt(e.owner)===a)}function Br(e,t,r){let n=e.lotteries.
filter(o=>Te(o,t));if(!r)return n;let a=n.filter(o=>String(o.resultDate||"").slice(0,10)===r);return a.length?a:n.filter(o=>!String(o.resultDate||"").trim())}function Rt(e,t,r,n){e.
automation=e.automation&&typeof e.automation=="object"?e.automation:{},e.automation[t]=Array.isArray(e.automation[t])?e.automation[t]:[],e.automation[t].push(r),e.automation[t]=e.automation[t].
slice(-n)}function si(e,t,r,n,a){let o=String(t.status||""),c=z(t,"resultDate");if(!["当選","落選"].includes(o))throw new TypeError("lottery result status must be 当選 or 落選");
let i=e.lotteries.filter(f=>Te(f,t)),s=Br(e,t,c);if(s.length>1)throw Object.assign(new Error("lottery result match is ambiguous"),{reasonCode:"ambiguous-target"});if(s.length===0){
if(i.length)throw Object.assign(new Error("lottery result date does not match an existing application"),{reasonCode:"date-mismatch"});let f=String(t.title||t.product||"").trim(),d=String(
t.product||f).trim(),g=String(t.store||"").trim(),m=String(t.owner||"").trim(),h=String(t.category||"").trim(),b=Number(t.quantity),v=String(t.evidenceType||"");if(o!=="当選"||t.
createConfirmedWinIfMissing!==!0||!["screenshot","chat-report"].includes(v)||!f||!d||!g||!m||!ae.has(h)||!Number.isSafeInteger(b)||b<=0)throw Object.assign(new Error("lottery resul\
t target was not found"),{reasonCode:"target-not-found"});let w=`chat-lottery-${r}`;if(e.lotteries.some(j=>String(j.id||"")===w))throw Object.assign(new Error("lottery result ID ex\
ists without its mutation record"),{reasonCode:"invalid-transition"});let x=(j,$)=>{if(j==null||j==="")return null;let Z=Number(j);if(!Number.isSafeInteger(Z)||Z<0)throw new TypeError(
`lottery ${$} must be a non-negative integer`);return Z},D=String(t.applicationDate||"");if(D&&!dt(D))throw new TypeError("applicationDate must be a valid YYYY-MM-DD date");let N=t.
deadline?z(t,"deadline"):"",C=t.receiveDeadline?z(t,"receiveDeadline"):"",q=x(t.unitPrice,"unitPrice"),T=x(t.officialMsrpYen,"officialMsrpYen"),E=x(t.expectedPurchaseTotal,"expecte\
dPurchaseTotal"),A=String(t.officialProductUrl||"").trim();if(A&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(A)||A.length>1024))throw new TypeError("official product URL must be\
 HTTPS");let I=B(e);return I.lotteries.push({id:w,title:f,store:g,status:"当選",deadline:N,resultDate:c,receiveDeadline:C,receiptStatus:"未受取",receivedDate:"",memo:String(t.
memo||""),owner:m,applicationDate:D,source:"chat",requestId:r,evidenceType:v,product:d,productId:String(t.productId||""),category:h,quantity:b,shrinkStatus:String(t.shrinkStatus||"\
未選択"),unitPrice:q,officialMsrpYen:T,officialProductUrl:A,officialMsrpCheckedAt:String(t.officialMsrpCheckedAt||""),expectedPurchaseTotal:E,paymentStatus:String(t.paymentStatus||
"未購入・未支出"),createdAt:new Date(a).toISOString(),updatedAt:new Date(a).toISOString()}),Rt(I,"chatLotteryResultIds",r,500),_(I,n,[]),{state:I,duplicate:!1,mutationId:n,lotteryIds:[
w],createdFromConfirmedResult:!0}}let u=B(e),l=u.lotteries.find(f=>f.id===s[0].id);if(o==="落選"&&(l.status==="購入済"||l.receiptStatus==="受取済み"))throw new Error("cann\
ot mark a purchased or received lottery as lost");o==="当選"&&(l.status==="購入済"||l.receiptStatus==="受取済み")||(l.status=o),l.resultDate=c,o==="当選"&&t.receiveDeadline&&
(l.receiveDeadline=z(t,"receiveDeadline")),o==="落選"&&l.receiptStatus!=="受取済み"?(l.receiptStatus="対象外",l.receivedDate=""):o==="当選"&&!["未受取","受取済み"].
includes(String(l.receiptStatus||""))&&(l.receiptStatus="未受取");let p=String(t.memo||"").trim();return p&&!String(l.memo||"").includes(p)&&(l.memo=[String(l.memo||"").trim(),p].
filter(Boolean).join("｜")),l.updatedAt=new Date(a).toISOString(),Rt(u,"chatLotteryResultIds",r,500),_(u,n,[]),{state:u,duplicate:!1,mutationId:n,lotteryIds:[l.id]}}var Bt=class extends Error{};
function ai(e,t,r,n,a){let o=t.verifiedBoxPurchase;if(!o||typeof o!="object"||Array.isArray(o))throw new TypeError("verified box purchase is required");let{lotteryId:c,orderId:i,condition:s,
quantity:u,unitCost:l}=o,p=z(t,"receivedDate"),f=z(t,"resultDate"),d=z(o,"purchaseDate"),g=pt(t.owner),m=String(t.product||t.title||"").trim(),h=String(t.store||"").trim();if(!g||!m||
!h||!String(c||"").trim()||typeof i!="string"||!/^[A-Za-z0-9._:-]{1,120}$/.test(i)||!["シュリンクあり","シュリンクなし"].includes(s)||!Number.isSafeInteger(u)||u<=0||
!Number.isSafeInteger(l)||l<=0||!Number.isSafeInteger(l*u)||d>p||f>p)throw new TypeError("verified box purchase fields are incomplete");let b=e.lotteries.filter(E=>E.id===c),v=b[0];
if(b.length!==1||!Te(v,t)||pt(v.owner)!==g||String(v.resultDate||"").slice(0,10)!==f||$t(m)!==$t(v.title||v.product)||![v.orderNumber,v.receiptOrderId].some(E=>E===i)||v.orderNumber&&
v.orderNumber!==i||v.receiptOrderId&&v.receiptOrderId!==i||v.category&&v.category!=="BOX"||v.quantity!=null&&Number(v.quantity)!==u||!["当選","購入済"].includes(v.status)||v.receiptReportedDate&&
p>v.receiptReportedDate||v.receivedDate&&v.receivedDate!==p)throw new Bt("verified order does not match one winning application");if(e.lotteries.some(E=>E!==v&&k(E.store)===k(h)&&[
E.orderNumber,E.receiptOrderId].includes(i)))throw new Bt("order is linked to multiple lottery records");let w=E=>[E.productKey,E.product].some(A=>A&&$t(A)===$t(m)),x=E=>E.sourceLotteryId===
c||E.orderNumber===i&&k(E.store)===k(h)||!E.sourceLotteryId&&(!E.orderNumber||!E.store)&&w(E)&&(!E.store||k(E.store)===k(h));if(e.transactions.some(E=>E.type==="purchase"&&x(E))||e.
inventoryLots.some(x))throw new Bt("existing purchase or stock requires reconciliation");let D=$r(e,{product:m,category:"BOX",condition:s==="シュリンクあり"?"あり":s,quantity:u,
unitCost:l,date:d,store:h},r,n),N=D.state,C=N.lotteries.find(E=>E.id===c),q=N.transactions.find(E=>E.id===D.transactionIds[0]),T=N.inventoryLots.find(E=>E.sourceTransactionId===q.id);
return Object.assign(q,{sourceLotteryId:c,orderNumber:i}),Object.assign(T,{sourceLotteryId:c,acquiredAt:p}),Object.assign(C,{status:"購入済",receiptStatus:"受取済み",receivedDate:p,
updatedAt:new Date(a).toISOString()}),Rt(N,"chatLotteryReceiptIds",r,500),Ct(N),{...D,lotteryIds:[c]}}var Gt=class extends Error{};function jr(e){return k(e).replace(/^ポケモンカードゲームmega拡張パック/,
"").replace(/box$/,"").replace(/^[「『]+|[」』]+$/g,"")}function ci(e,t,r,n,a){let o=pt(t.owner),c=jr(t.title||t.product),i=k(t.store),s=z(t,"reportedDate"),u=t.receivedDate?z(
t,"receivedDate"):"",l=t.resultDate?z(t,"resultDate"):"",p=u||s;if(t.receiptStatusOnly!==!0||!["self","family"].includes(o)||!c||!i||u&&u>s||l&&l>p||Object.hasOwn(t,"verifiedBoxPur\
chase"))throw new TypeError("invalid delivery status report");let f=e.lotteries.filter(v=>{let w=pt(v.owner),x=String(v.resultDate||"").slice(0,10);return jr(v.title||v.product)===
c&&k(v.store)===i&&(!w||w===o)&&(!x||x<=p)&&(!l||x===l)&&["当選","購入済"].includes(v.status)}),d=f[0];if(f.length!==1||!d?.id||e.lotteries.filter(v=>v.id===d.id).length!==1||
pt(d.owner)!==o||d.category&&d.category!=="BOX"||d.quantity!=null&&Number(d.quantity)!==1)throw new Gt("delivery does not match exactly one confirmed household BOX win");let g=String(
d.receivedDate||""),m=String(d.receiptReportedDate||"");if(g&&u&&g!==u||m&&u&&u>m)throw new Gt("delivery date conflicts with previous evidence");if(d.receiptStatus==="受取済み"&&
(g||!u))return{state:B(e),duplicate:!0,mutationId:n,lotteryIds:[d.id]};let h=B(e),b=h.lotteries.find(v=>v.id===d.id);return b.receiptStatus="受取済み",b.receivedDate=u||g,b.receiptReportedDate=
m||s,b.updatedAt=new Date(a).toISOString(),Rt(h,"chatLotteryReceiptIds",r,500),_(h,n,[]),{state:h,duplicate:!1,mutationId:n,lotteryIds:[b.id]}}function li(e,t,r,n,a){let o=String(t.
receivedDate||t.date||"");if(!dt(o))throw new TypeError("receivedDate must be a valid YYYY-MM-DD date");let c=t.resultDate?z(t,"resultDate"):"",i=Br(e,t,c);if(i.length!==1)throw new Error(
i.length?"lottery receipt match is ambiguous":"lottery receipt target was not found");let s=i[0];if(!["当選","購入済"].includes(String(s.status||""))&&s.receiptStatus!=="受取済み")
throw new Error("only a winning lottery can be received");if(s.receiptStatus==="受取済み"){if(String(s.receivedDate||"")!==o)throw new Error("lottery receipt date conflicts wit\
h the recorded receipt");return{state:B(e),duplicate:!0,mutationId:n,lotteryIds:[s.id]}}let u=B(e),l=u.lotteries.find(p=>p.id===s.id);return l.status="購入済",l.receiptStatus="受\
取済み",l.receivedDate=o,l.updatedAt=new Date(a).toISOString(),Rt(u,"chatLotteryReceiptIds",r,500),_(u,n,[]),{state:u,duplicate:!1,mutationId:n,lotteryIds:[l.id]}}function ui(e,t,r,n,a){
let o=Array.isArray(t.resultDates)?[...new Set(t.resultDates.map(String))]:[],c=String(t.status||"");if(!o.length||o.some(l=>!dt(l))||!["当選","落選"].includes(c))throw new TypeError(
"invalid lottery bulk fields");let i=e.lotteries.filter(l=>o.includes(String(l.resultDate||"").slice(0,10)));if(!i.length)throw new Error("lottery bulk targets were not found");if(i.
some(l=>l.status==="購入済"||l.receiptStatus==="受取済み"))throw new Error("bulk result includes a purchased or received lottery");let s=B(e),u=0;for(let l of s.lotteries.filter(
p=>i.some(f=>f.id===p.id))){let p=JSON.stringify(l);l.status=c,c==="落選"?(l.receiptStatus="対象外",l.receivedDate=""):l.receiptStatus!=="受取済み"&&(l.receiptStatus="未受取"),
l.updatedAt=new Date(a).toISOString(),JSON.stringify(l)!==p&&u++}return Rt(s,"chatLotteryBulkIds",r,200),_(s,n,[]),{state:s,duplicate:!1,mutationId:n,updated:u,matched:i.length}}function Mt(e,t,{
now:r=Date.now(),allowStockReceipt:n=!1,allowStatusReceipt:a=!1}={}){if(Wn(e),!Number.isFinite(r)||r<0)throw new TypeError("now must be a non-negative timestamp");if(!t||typeof t!=
"object"||Array.isArray(t))throw new TypeError("command must be an object");let{requestId:o,type:c,mutationId:i}=Qn(t);if(c==="lottery-receipt"&&Object.hasOwn(t,"verifiedBoxPurchas\
e")&&!n)throw new Bt("verified stock receipt is not enabled on this host");if(c==="lottery-receipt"&&Object.hasOwn(t,"receiptStatusOnly")){if(!a)throw new Gt("delivery status repor\
t requires the configured intake");return ft(e,i)?{state:B(e),duplicate:!0,mutationId:i}:ci(e,t,o,i,r)}if(ft(e,i))return{state:B(e),duplicate:!0,mutationId:i};if(["lottery","lotter\
y-result-exact"].includes(c)&&Object.hasOwn(t,"livePocketKey"))return ii(e,t,i,r);if(["purchase","sale","open-box","open-packs","remove-shrink"].includes(c)){let s=o.startsWith("mo\
bile:"),u=c.startsWith("open-")?"opening":c==="remove-shrink"?"condition-change":c,l=c==="open-packs"||t.category==="PACK"?"パック":c==="open-box"||c==="remove-shrink"?"BOX":t.category,
p=k(t.store||t.soldTo);if(e.transactions.some(d=>(s||String(d.requestId||"").startsWith("mobile:"))&&!(c==="purchase"&&t.pickupId&&d.pickupId&&d.pickupId!==t.pickupId)&&d.type===u&&
d.date===t.date&&d.category===l&&k(d.product||d.productKey)===k(t.product)&&Number(d.quantity)===Number(t.quantity)&&(!p||!k(d.store||d.soldTo)||k(d.store||d.soldTo)===p))&&!(s&&t.
separateReport===!0))throw Object.assign(new TypeError("ambiguous matching report"),{reasonCode:"report-match"})}switch(c){case"purchase":return $r(e,t,o,i,r);case"inventory-count":
return Zn(e,t,o,i);case"sale":return Gn(e,t,o,i);case"remove-shrink":return ti(e,t,o,i);case"open-box":return ei(e,t,o,i);case"sale-aggregate":return ri(e,t,o,i);case"open-packs":return ni(
e,t,o,i);case"lottery":return oi(e,t,o,i,r);case"lottery-result-exact":return si(e,t,o,i,r);case"lottery-receipt":return Object.hasOwn(t,"verifiedBoxPurchase")?ai(e,t,o,i,r):li(e,t,
o,i,r);case"lottery-bulk":return ui(e,t,o,i,r);default:throw new Error(`command type ${c||"(empty)"} is not implemented; manual review required`)}}function ot(e){if(e!=="sha256")throw Error();return{update:t=>({digest:()=>Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,t,Utilities.Charset.UTF_8).map(r=>(r&255).toString(
16).padStart(2,"0")).join("")})}}var pi=e=>ot("sha256").update(JSON.stringify(e)).digest("hex"),ee=e=>String(e??"").normalize("NFKC").trim(),Ae=e=>ee(e).toLowerCase().replace(/\s+/g,""),Rr=["購入","受取","注文",
"売却","開封","シュリンク除去"],Mr=["BOX","パック","カード"],zr=["","あり","なし","テープ付き","テープなし","未開封","対象外","良品","美品",
"傷あり"],te=e=>String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function Kr(e,t,r=!1){let n=ee(e).replace(/B\s*O\s*X/gi,
"BOX").replace(/(\d)\s+円/g,"$1円").replace(/\r/g,"").replace(/(\d),(?=\d{3})/g,"$1"),a=n.split(`
`).map(ee),o=m=>a.find(h=>h.startsWith(m+":"))?.slice(m.length+1).trim(),c=a.map(m=>m.replace(/^20\d\d[年/-]\d{1,2}[月/-]\d{1,2}日?\s*/,"").match(/^(.+?)\s*(\d+)\s*(BOX|パック|枚|シングル)(?:\s|$|購入|受取|開封|売却)/i)).
filter(Boolean),i=c.length===1?c[0]:null,s=o("分類")==="カード"||/枚|シングル/.test(i?.[3]||""),u=s?/(?:傷|キズ|きず)(?:あり|有り?|アリ)/.test(n)?"傷あり":/美品/.
test(n)?"美品":"":"",l=i?.[1].replace(/^(購入|売却|受取|開封)\s+/,"").replace(/シュリンク(あり|なし)|テープ(付き|なし)/,"").replace(s?/(?:傷|キズ|きず)(?:あり|有り?|アリ)(?:査定)?|美品/:
/$^/,"").trim()||"",p=l.split(/で(?=.+)/),f=/シュリンク(?:除去|を?外した|を?剥がした)/.test(n)?"シュリンク除去":/受取予定|受取前|未受取|発送済/.
test(n)?"注文":/受取|受け取り|受け取った|届いた/.test(n)?"受取":/注文|予約|発送|通販.*購入/.test(n)?"注文":/売却|売った/.test(n)?"売却":/(?<!未)開封(?!用)/.
test(n)?"開封":/購入|買った/.test(n)?"購入":"",d=n.match(/(20\d\d)[年/-](\d{1,2})[月/-](\d{1,2})/),g=o("単価")||n.match(/(?:単価|各|@)\s*([0-9]+)(?=円|\s|$)/)?.[1]||
(i?.[2]==="1"&&n.match(/\d+円/g)?.length===1&&!/[\d.,][.,]\d/.test(n)?n.match(/(\d+)円/)[1]:"");return{kind:f,date:d?[d[1],d[2].padStart(2,"0"),d[3].padStart(2,"0")].join("-"):r?
"":t,product:o("商品名")||(p.length===2?p[1].trim():l),store:o("店舗")||(p.length===2?p[0].trim():""),quantity:o("数量")||i?.[2]||"",category:o("分類")||(i?/枚|シングル/.
test(i[3])?"カード":i[3].toUpperCase():""),condition:u||n.match(/テープ(?:付き|なし)/)?.[0]||n.match(/シュリンク(あり|なし)/)?.[1]||"",price:r&&/\d[.,]+\d/.test(
n)?"":g.replace(/円$/,""),fee:o("費用")?.replace(/円$/,"")||"",cardSet:o("型番")||"",multiple:c.length>1}}function le(e){let{kind:t,date:r,product:n,store:a,category:o,condition:c,
quantity:i,price:s,fee:u,cardSet:l,separate:p}=Object.fromEntries(Object.entries({store:"",cardSet:"",condition:"",price:"",fee:"",separate:"",...e}).map(([h,b])=>[h,ee(b)]));if(!Rr.
includes(t)||t==="注文"||!Mr.includes(o)||!zr.includes(c)||!n||n.length>(e.pickup?200:160)||a.length>(e.pickup?120:100)||l.length>80||p.length>80||!/^[1-9]\d{0,3}$/.test(i)||!/^20\d\d-\d\d-\d\d$/.
test(r)||![u,s].every(h=>/^\d{0,9}$/.test(h))||o!=="カード"&&["良品","美品","傷あり"].includes(c))throw new TypeError("invalid input");let f=t==="売却"?"sale":t==="開封"?
o==="BOX"?"open-box":"open-packs":t==="シュリンク除去"?"remove-shrink":"purchase";if(f==="sale"&&(!a||!Number(s))||t==="開封"&&o==="カード"||f==="remove-shrink"&&o!=="B\
OX")throw new TypeError("invalid input");let d=ee(e.pickup);if(d&&(t!=="受取"||!/^livepocket-[a-f0-9]{64}$/.test(d)||p))throw new TypeError("invalid pickup");let m={requestId:"mo\
bile:"+pi(d?["pickup",d]:[f,r,Ae(a),Ae(n),o,Number(i),Ae(p)]),type:f,date:r,product:n,store:a,category:o,condition:c,quantity:Number(i)};return d&&(m.pickupId=d),p&&(m.separateReport=
!0),o==="カード"&&l&&(m.cardSet=l),f==="purchase"&&Object.assign(m,s?{unitCost:Number(s)}:{costUnknown:!0}),f==="sale"&&Object.assign(m,{unitPrice:Number(s),fee:u?Number(u):null}),
m}function Ur(e,t={},r="",n=""){let a=(c,i,s="text",u=!1)=>"<label>"+i+'<input name="'+c+'" type="'+s+'" value="'+te(t[c]??(c==="date"?e:""))+'" '+(u?"required ":"")+(s==="number"?'i\
nputmode="numeric" min="0"':"")+"></label>",o=(c,i,s)=>"<label>"+i+'<select name="'+c+'">'+s.map(u=>'<option value="'+u+'"'+(t[c]===u?" selected":"")+">"+(u||"指定なし")+"</opt\
ion>").join("")+"</select></label>";return`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>取引の報告 · Toreca Vault</title><style>
body{margin:auto;padding:20px;max-width:480px;background:#0b1220;color:#eef5fa;font:16px/1.6 sans-serif}
a,strong{color:#7be0c3}form{background:#142238;padding:16px;border-radius:18px;margin:16px 0}
input,select,textarea,button{display:block;width:100%;box-sizing:border-box;background:#0b1220;color:white;border:1px solid #42566c;border-radius:9px;padding:12px;font-size:16px;ma\
rgin:4px 0 14px}
button{background:#80e3c6;color:#0b1220;font-weight:bold;margin:16px 0 0}small{color:#bfd0dc}
</style><a href="/app">← 資産</a>　<a href="/app#history">取引履歴</a><h2>取引の報告</h2>
<strong role="status">${te(r)}</strong>
${n?'<form method="post" action="/app/report"><input type="hidden" name="receipt" value="'+te(n)+'"><button name="action" value="status">反映状況を確認</button></form>':""}
${t.pickup?"<p>LivePocket 受取 · "+te(t.pickup.slice(-6))+'　<a href="/app/report">通常の報告に戻る</a></p>':`
<label>レシート写真（端末内で読み取り）<input id="receipt-photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
<small id="receipt-status" aria-live="polite">写真は送信されません。読み取った文字は送信前に編集できます。</small>
<script defer src="/app/receipt/tesseract.min.js"></script><script defer src="/app/receipt/reader.js"></script>
<form method="post" action="/app/report"><input type="hidden" id="from-photo" name="fromPhoto" value=""><label>短文・レシートの文字（1商品ずつ）<textarea rows="3" name="text" maxlength="2000" requ\
ired placeholder="購入 商品A 2BOX 各5500円"></textarea></label>
<button name="action" value="preview">入力欄に反映</button></form>`}
<form method="post" action="/app/report">
${t.pickup?'<input type="hidden" name="pickup" value="'+te(t.pickup)+'">':""}
<small>内容を確認してください。注文は在庫に入りません。金額不明は空欄、費用なしは0円です。</small>
${o("kind","報告内容",t.pickup?["受取"]:["",...Rr])}${a("date","取引日","date",!0)}${a("product","商品名","text",!0)}
${o("category","分類",["",...Mr])}${a("quantity","数量","number",!0)}${o("condition","状態・シュリンク",zr)}
${a("cardSet","カード型番")}${a("store","店舗・売却先")}${a("price","購入・売却の単価（円）","number")}${a("fee","売却費用の合計（円）","number")}
${t.pickup?"":`<small>同じ日・同じ店で同じ商品を同数、別に取引した時だけ入力してください。再送時は同じ番号を使います。</small>
${a("separate","別取引の識別番号")}`}<button name="action" value="submit">内容を確認して送信</button></form></html>`}var Fr=/(当選|ご当選|落選|残念|抽選結果)/,_r=/(抽選申込完了|抽選申込み受付完了|申込受付完了|申込み受付完了|申し込み受付完了|抽選販売応募完了|応募完了|申込みが完了|申込完了|申込み完了|申込み受付が完了|お申込み受付が完了|抽選販売へのお申込み受付)/,
di=/(?:抽選申込完了|申込受付完了|抽選販売応募完了|応募完了|申込完了|申込み完了|申込み受付が完了|お申込み受付が完了|抽選販売へのお申込み受付)/,
fi=/(ポケモン|ポケカ|ONE ?PIECE|ワンピース|ドラゴンボール|ウマ娘|遊戯王|YU[- ]?GI[- ]?OH|遊戯王OCG|UNION ?ARENA|ユニオンアリーナ)/i;function Xr({
subject:e="",text:t="",resultOnly:r=!1}={}){let n=String(e),a=String(t),o=(n+`
`+a).normalize("NFKC"),c=Fr.test(n),i=di.test(n)||_r.test(n)||_r.test(n+`
`+a)&&!Fr.test(n);return fi.test(o)?r&&!c?{kind:"ignore",reason:"not-result"}:c?{kind:"result"}:i?{kind:"application"}:{kind:"ignore",reason:"not-lottery-mail"}:{kind:"ignore",reason:"\
not-card-related"}}var gi=e=>ot("sha256").update(e).digest("hex"),Jr=/トレカ|トレーディングカード|ポケモンカード|ポケカ|ONE ?PIECE.*カード|ワンピース.*カード|遊戯王|ユニオンアリーナ|UNION ?ARENA|ドラゴンボール.*カード|デュエル・?マスターズ|ヴァイスシュヴァルツ/i;
function qt(e,t){let r=new RegExp("^[・●■◆* ]*(?:"+t+")[ ]*:[ ]*(.*)$","i"),n=[...new Set(e.map(a=>a.match(r)?.[1]?.trim()).filter(Boolean))];if(n.length>1)throw Error("conf\
lict");return n[0]||""}function Le(e){if(!e)return[];let t=[...e.matchAll(/(?:(20\d\d)[年\/.\-])?(\d{1,2})[月\/.\-](\d{1,2})日?/g)];if(!t.length&&/未定|後日/.test(e))return[];
if(!t.length||!t[0][1]||t.length>2)throw Error("date");let r=t.map(([,n,a,o])=>[n||t[0][1],a.padStart(2,"0"),o.padStart(2,"0")].join("-"));if(r[0]>r[r.length-1]||r.some(n=>!Number.
isFinite(Date.parse(n))||new Date(n).toISOString().slice(0,10)!==n))throw Error("date");return r}function Yr({text:e,subject:t,domain:r,internalDate:n,authenticated:a}){let o=e.normalize(
"NFKC").replace(/\r/g,"");if(t=t.normalize("NFKC"),!Jr.test(t+`
`+o)||!/(抽選|当選|当落|落選|応募完了|申込完了|ご用意できません)/.test(t+`
`+o))return{ignore:!0};let c=o.split(`
`).map(p=>p.trim()),s=Xr({subject:t,text:o}).kind==="application"||/応募(?:を受け付けました|が完了しました)|申込(?:み)?受付完了/.test(o),u=/落選(?:となりました|しました|いたしました)|ご用意できませんでした/.
test(o),l=/当選(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(o);if(!s&&!l&&!u&&/抽選販売(?:開始|のお知らせ)|応募受付中|応募はこちら|キャンペーン開催/.
test(t))return{ignore:!0};if(!a)return{};try{let p=qt(c,"応募(?:受付)?(?:番号|ID)|お?申(?:し)?込(?:み)?(?:受付)?(?:番号|ID)|エントリー(?:番号|ID)|抽選受付番号"),
f=qt(c,"商品名|対象商品|抽選商品|応募商品|お申込み商品"),d=qt(c,"店舗名|応募店舗|販売店|ショップ名|ストア名|受取店舗|お受け取り店舗|受け取り店舗"),
g=qt(c,"抽選結果|当落|結果");if(!/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(p)||!Jr.test(f)||!d||f.length>200||d.length>120||g&&!["当選","落選"].includes(g)||!/^\d{12,14}$/.
test(String(n)))return{};let m=l||g==="当選",h=u||g==="落選";if(m&&h||!m&&!h&&!s||(m||h)&&s&&!g)return{};let b=new Date(Number(n)+324e5).toISOString().slice(0,10),v=Le(qt(c,"結果\
発表日?|抽選結果発表(?:予定)?日?|当選発表(?:予定)?日?|発表期間")),w=Le(qt(c,"受取期限日?|受け取り期限日?|受取期間|受け取り期間")),x=Le(
qt(c,"購入期限日?|購入期間|支払期限")),N={livePocketKey:"lottery:v1:"+gi(JSON.stringify(["retailer-v1",r,p])),title:f,store:d,...w.length?{receiveDeadline:w.at(-1)}:{},
...x.length?{purchaseDeadline:x.at(-1)}:{}};return m||h?Object.assign(N,{type:"lottery-result-exact",status:m?"当選":"落選",resultDate:b}):Object.assign(N,{type:"lottery",status:"\
応募済",applicationDate:b,resultDate:v[0]||"",resultDateEnd:v[1]||""}),{draft:{command:N},retailer:!0,announce:v}}catch{return{}}}var yi=new Set(["application","result","receipt"]),mi=120,hi=200;function Vr(e){return typeof e=="string"?e.normalize("NFKC").trim():""}function Hr(e){return/[\u0000-\u001f\u007f]/.
test(e)}function Qr(e={},t){let{kind:r,retailerKey:n,applicationId:a}=e;if(!yi.has(r))throw new TypeError("lottery event kind is invalid");let o=Vr(n).toLocaleLowerCase("ja").replace(
/\s+/g," "),c=Vr(a);if(!o||!c)return{status:"review",reasonCode:"lottery-identity-incomplete"};if(o.length>mi||c.length>hi||Hr(o)||Hr(c))return{status:"review",reasonCode:"lottery-\
identity-invalid"};let i=JSON.stringify(["toreca-vault-lottery-event",1,r,o,c]);return{status:"ready",businessEventKey:`lottery:v1:${t(i)}`}}function Pe(e){return Qr(e,t=>ot("sha256").update(t).digest("hex"))}var Wr=/^20\d{2}-\d{2}-\d{2}$/,bi=/ポケカ|ポケモンカード|ワンピース|ONE ?PIECE|ドラゴンボール|ユニオンアリーナ|UNION ?ARENA|遊戯王/i,vi=/^\[LivePocket\](抽選申込完了|抽選結果)のお知らせ\s*\((\d{8,16})\)$/,
wi=/^noreply@livepocket\.jp$/i;function zt(e,t){let r=[...new Set([...e.matchAll(t)].map(n=>n[1].trim()))];return r.length===1?r[0]:""}function je(e){let t=[...e.matchAll(/(?:(20\d{2})[年/.-]\s*)?(\d{1,2})[月/.-]\s*(\d{1,2})(?:日|\b)/g)],
r=0,n=[];for(let[,a,o,c]of t){if(a&&(r=Number(a)),!r)return null;let i=`${r}-${o.padStart(2,"0")}-${c.padStart(2,"0")}`,s=new Date(i+"T00:00:00Z");if(!Wr.test(i)||!Number.isFinite(
+s)||s.toISOString().slice(0,10)!==i)return null;n.push(i)}return n.length>2||n[1]<n[0]?null:n}function Zr({from:e="",authenticated:t=!1,internalDate:r,subject:n="",text:a=""}={}){
if(t!==!0||!wi.test(e)||typeof n!="string"||typeof a!="string"||M.byteLength(a,"utf8")>512*1024)return null;let o=vi.exec(n.normalize("NFKC").trim());if(!o)return null;let c=a.normalize(
"NFKC").replace(/\r/g,""),i=zt(c,/^イベント名\s*:\s*([^\n]+)$/gm);if(!bi.test(i))return null;let s=o[1]==="抽選結果"?"result":"application",u={kind:s},l=zt(c,/^申込番号\s*:\s*(\d{8,16})\s*$/gm),
p=zt(c,/^会場\s*:\s*([^\n]+)$/gm).replace(/\s*\([^()]*[都道府県]\)\s*$/,"").trim(),f=p;if(/\(全国各地\)$/.test(p)){let q=new Set;for(let A of c.split(`
`)){let I=A.trim().match(/^(?:チケット名:\s*)?【([^【】]{1,90}店)】/)?.[1]||A.trim().match(/^(?:チケット名:\s*)?([^:【】]{1,90}店)\s*:\s*[¥￥]\s*\d/)?.[1];if(I)
q.add(I);else{let j=A.trim().match(/^チケット名:[ \t]*([^:【】店]{1,89}店)$/)?.[1]||A.trim().match(/^(?:チケット名:[ \t]*)?([^:【】店]{1,89}店)[ \t]+ポケモンカード[^店\n]*$/)?.[1];
j&&!/各店$|全店$|[、,\/・]|または|いずれか/.test(j)&&q.add(j)}}let T=p.split(/[ (]/)[0],[E]=q;q.size===1?f=E.startsWith(T)?E:T+" "+E:f=""}let d=i.replace(/^【[^】]+】\s*/,
"").replace(/^(?:ポケカ|ポケモンカード)?\s*抽選(?:販売)?\s*[(「](.*)[)」]$/,"$1").trim(),g={classification:u,identity:{status:"review",reasonCode:"livepocket-eviden\
ce-incomplete"}},m=/^\d{12,14}$/.test(String(r))?Number(r):NaN;if(!l||o[2]!==l||!d||d.length>200||!f||f.length>120||!Number.isSafeInteger(m))return g;let h=new Date(m+9*36e5).toISOString().
slice(0,10);if(!Wr.test(h))return g;let b={retailerKey:"livepocket",applicationId:l},v={...Pe({kind:s,...b}),businessEventIdentity:b},w=Pe({kind:"application",...b}).businessEventKey,
x=je(zt(c,/^イベント開催日\s*:\s*([^\n]+)$/gm));if(!x)return g;let D=x.length?{saleStart:x[0],saleEnd:x.at(-1)}:{},N={};for(let[q,T]of[["receiveDeadline",/^(?:受取|受け取り|引換)期限[ \t]*:[ \t]*([^\n]+)$/gm],
["purchaseDeadline",/^購入期限[ \t]*:[ \t]*([^\n]+)$/gm]]){let E=je(zt(c,T));E?.length&&(N[q]=E.at(-1))}let C;if(s==="application"){let q=zt(c,/^当選発表予定日\s*:\s*([^\n]+)$/gm),
T=h.slice(0,4),E=/^\d{1,2}[月/.-]\s*\d{1,2}/.test(q),A=E&&D.saleStart?.startsWith(T+"-"),I=E&&!A?[]:je(A?T+"/"+q:q);A&&I&&(I[0]<h||I.at(-1)>D.saleStart)&&(I=[]);let j=/^(?:\d{1,2}月(?:上|中|下)旬|\d{1,2}[月/]\d{1,2}(?:日)?(?:[~〜]\d{1,2}[月/]\d{1,2}日?)?)$/.
test(q)?q:"";if(!I&&/20\d{2}[年/.-]/.test(q))return g;I??(I=[]),C={type:"lottery",title:d,store:f,status:"応募済",applicationDate:h,livePocketKey:w,...N,...D,...!I.length&&j?{announcementHint:j}:
{},...I.length?{resultDate:I[0],...I[1]?{resultDateEnd:I[1]}:/(?:[〜~～]|以降)/.test(q)?{resultDateOpenEnded:"yes"}:{}}:{}}}else{let q=/落選(?:となりました|しました|のお知らせ)/.
test(c),T=/(?:ご?当選)(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(c);if(q===T)return g;C={type:"lottery-result-ex\
act",title:d,store:f,status:q?"落選":"当選",resultDate:h,livePocketKey:w,...N,...D}}return{classification:u,identity:v,draft:{command:C,businessEventIdentity:b}}}var xi=e=>ot("sha256").update(e).digest("hex"),Si='newer_than:30d {from:noreply@livepocket.jp subject:抽選 subject:応募完了 subject:当選 subject:落選 subject:申込完了 subject:当落 subject:ご用意できません\
でした subject:抽選申込み} {ポケモンカード ポケカ トレカ 遊戯王 ワンピース ONEPIECE "ONE PIECE" ユニオンアリーナ ドラゴンボール デュエルマスターズ ヴァイスシュヴァルツ from:noreply@livepocket.jp}',
tn="hourlyLivePocket_",Gr=()=>ScriptApp.getProjectTriggers().filter(e=>e.getHandlerFunction()===tn);function en(e,t=0){if(!e||t>8||e.filename||e.body?.attachmentId)return"";if(e.mimeType===
"text/plain"&&e.body?.data&&e.body.data.length<72e4){let r=e.body.data,n=typeof r=="string"?Utilities.base64DecodeWebSafe(r):Array.from(r);return Utilities.newBlob(n).getDataAsString(
"UTF-8")}return/^multipart\//.test(e.mimeType)?(e.parts||[]).slice(0,32).map(r=>en(r,t+1)).filter(Boolean).join(`
`):""}function ki(e){let t=u=>String(e.payload?.headers?.find(l=>l.name.toLowerCase()===u)?.value||"").trim(),r=t("from").match(/^(?:[^<>]*<)?([^\s<>@]+@([a-z0-9.-]+))>?$/i),n=r?.[1]?.
toLowerCase(),a=r?.[2]?.toLowerCase(),o=t("authentication-results"),c=o.match(/(?:^|[;\s])dmarc=pass\b[^;]*\bheader\.from=([a-z0-9.-]+)(?=\s|;|$)/i)?.[1]?.toLowerCase(),s={authenticated:/^mx\.google\.com\s*;/i.
test(o)&&!!a&&c===a,from:n,domain:a,internalDate:e.internalDate,subject:t("subject"),text:en(e.payload)};return n==="noreply@livepocket.jp"?/抽選申込完了|抽選結果/.test(s.
subject)?Zr(s)||{}:{ignore:!0}:a==="livepocket.jp"?{}:Yr(s)}function rn(e,t=()=>{}){let r=e,n=new Map(e.automation.livePocketSeen||[]),a=e.automation.mailReviews||[],o=new Set(a.filter(
f=>f.domain==="livepocket.jp"&&n.get(f.key)==="review").map(f=>f.key)),c=Date.now(),i,s=!1,u=0,l=0,p=0;do{t("検索");let f=Gmail.Users.Messages.list("me",{q:Si,maxResults:100,...i?
{pageToken:i}:{}});for(let{id:d}of f.messages||[]){let g=xi(d);if(n.has(g)&&!o.delete(g))continue;if(l>=40||Date.now()-c>35e3){s=!0;break}t("取得");let m=Gmail.Users.Messages.get(
"me",d,{format:"full",fields:"id,internalDate,payload"});if(m.id!==d)throw Error("message mismatch");l++;let h=()=>{n.set(g,"review-v2");let x=Number(m.internalDate),D=Number.isFinite(
x)?new Date(x+324e5).toISOString().slice(0,10):"",N=String(m.payload?.headers?.find(C=>C.name.toLowerCase()==="from")?.value||"").match(/@([a-z0-9.-]{3,90})>?$/i)?.[1]||"送信元未確認";
a.some(C=>C.key===g)||a.push({key:g,date:D,domain:N})};t("解析");let b=ki(m);if(b.ignore){n.set(g,"ignore");continue}let v=b.draft;if(!v){h();continue}let w={...v.command,requestId:"\
mail:"+g};try{t("照合");let x=Mt(r,w);if(!x.duplicate&&(r=x.state,u++,b.retailer)){let D=r.lotteries.find(N=>N.id===x.lotteryIds[0]);D.mailProvider="retailer",b.announce.length&&
!D.resultDate&&(D.resultDate=b.announce[0],D.resultDateEnd=b.announce[1]||"")}n.set(g,"ok")}catch(x){if(x instanceof TypeError||x.reasonCode||/ambiguous/.test(x.message))h();else throw x}}
i=f.nextPageToken}while(!s&&i&&++p<10);return i&&(s=!0),l&&(r.automation.livePocketSeen=[...n].slice(-1500),r.automation.mailReviews=a.filter(f=>!["ok","ignore"].includes(n.get(f.key))).
slice(-150)),{state:r,checked:l,added:u,remaining:s,review:r.automation.mailReviews?.length||0}}function nn(){return Gr().length||ScriptApp.newTrigger(tn).timeBased().everyHours(1).
create(),Gr().length}var Kt=e=>ot("sha256").update(e).digest("hex"),st=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),re="vault3:";function at(e,t=e.getProperty(re+"head")){if(!t)return Ne();
if(!["a","b"].includes(t))throw Error("pointer");let r=re+t,{n,sum:a}=JSON.parse(e.getProperty(r));if(!Number.isInteger(n)||n<1||n>28)throw Error("chunks");let o=e.getProperties(),
c=Array.from({length:n},(s,u)=>o[r+u]).join("");if(Kt(c)!==a)throw Error("checksum");let i=JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(c),"application/gzip")).
getDataAsString("UTF-8"));return Ct(i),sr(i),i}function W(e,t){Ct(t);let r=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(t),"application/json")).getBytes()),
n=r.match(/.{1,7900}/g);if(n.length>28)throw Error("capacity");let a=e.getProperty(re+"head")==="a"?"b":"a",o=re+a,c={[o]:JSON.stringify({n:n.length,sum:Kt(r)}),...Object.fromEntries(
n.map((i,s)=>[o+s,i]))};if(kr(e,c),e.setProperties(c),at(e,a).revision!==t.revision)throw Error("verify");return e.setProperty(re+"head",a),at(e)}var gt=e=>String(e??"").normalize(
"NFKC").trim(),K=e=>gt(e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),an=e=>/^TV-\d{6}-[A-Z0-9]{5,16}$/.test(e),on=e=>gt(e.ticket).
toUpperCase();function $e(e,t){if(!an(t))return"受付IDは TV-日付6桁-英数字5〜16文字で入力してください。";let r=e.transactions.find(i=>i.ticket===t),n=e.automation.
pending?.find(i=>i.form.ticket===t),a=r||n?.form;if(!a)return t+(e.automation.dismissedTickets?.includes(t)?" · 待ち一覧から除外済み。履歴を確認してください。":
" · 該当なし。再送前に日付・商品・店舗・数量でも照合してください。");let o=r?"反映済み":a.kind==="注文"?"受取待ち":"確認待ち",c=a.kind||
{purchase:"購入・受取",sale:"売却",opening:"開封","condition-change":"状態変更"}[a.type]||"取引";return[t,o,c,a.date,a.store,a.product,"数量 "+a.quantity,r?.total!=
null?"合計 "+r.total+"円":""].filter(Boolean).join(" · ")}function Di(e){let t=e.transactions.filter(r=>r.ticket).length;return'<details class="finance"><summary>引き継ぎ・受付IDの照合</\
summary><p>台帳の更新番号 '+e.revision+" · ID付き取引 "+t+"件 · 受取・確認待ち "+(e.automation.pending||[]).length+'件</p><form data-action="lookupTicket"><labe\
l>照合する受付ID<input name="ticket" required maxlength="26" placeholder="TV-年月日6桁-英数字"></label><button class="btn">登録状況を確認</button></form><small>照合だけでは在庫・履歴は変わりません。IDのない取引は履歴で確認できます。</s\
mall></details>'}function Ei(e){let t=e.automation.pending||[];return t.length?'<section class="panel"><h2>受取・確認待ち（'+t.length+"）</h2>"+t.map(({id:r,form:n})=>"<p>"+
(n.ticket?K(n.ticket)+"<br>":"")+K(n.date)+" · "+K(n.kind)+"<br><strong>"+K(n.product)+"</strong> "+K(n.quantity)+(n.category==="カード"?"枚":K(n.category))+" · "+K(n.store)+
'</p><button class="btn" data-resume="'+r+'">'+(n.kind==="注文"?"受取を報告":"内容を確認")+'</button> <button class="btn" data-dismiss="'+r+'">一覧から外す</button>').
join("")+"</section>":""}function sn(e,t,r,n){var s;let a=r.kind==="注文",o=Kt((a?"order":"review")+n.requestId),c=(s=t.automation).pending??(s.pending=[]);if(c.some(u=>u.id===o)||
t.transactions.some(u=>u.pendingId===o))return L(t,{},"同じ報告は受付済みです。追加していません。");let i=["kind","date","product","store","quantity","category",
"price","fee","condition","separate","cardSet","ticket"];return c.push({id:o,form:Object.fromEntries(i.map(u=>[u,gt(r[u])]))}),L(W(e,t),{},a?"注文だけでは在庫は増えません。受取待ちに保存しました。":
"在庫不足または対象が曖昧です。確認待ちに保存しました。")}var cn=e=>Kt(JSON.stringify(e.map(t=>t.key)));function L(e,t={},r=""){let n=PropertiesService.getUserProperties(),
a=JSON.parse(n.getProperty("mailStatus")||"{}"),o=a.error?"確認に失敗しました。再確認してください。":a.at?"最終確認 "+a.at+" · 要確認 "+(e.automation.mailReviews||
[]).length+"件"+(a.remaining?" · 続きあり":""):"未接続",c=n.getProperty("hourly")==="yes",i=e.automation.mailReviews||[],s=i.length?"<details><summary>メール要確認 "+
i.length+'件</summary><button class="btn" id="review-all" aria-expanded="false" aria-controls="review-confirm">すべて確認済みにする（'+i.length+'件）</button><div id="rev\
iew-confirm" hidden>この一覧から外します。Gmailの既読状態・予定・在庫は変わりません。<div><button class="btn" id="review-cancel">キャンセル</button> <button class="btn" data-batch="'+
cn(i)+'">'+i.length+"件を確認済みにする</button></div></div>予定には未反映です。Gmailでご確認ください。"+i.map(g=>"<p>"+K(g.date)+" · "+K(g.domain)+' <\
button class="btn" data-checked="'+K(g.key)+'">確認済みにする</button></p>').join("")+"</details>":"",u='<div class="warning" id="mail">抽選メール · '+(c?"1時間ごと":
"自動確認オフ")+"<br>"+o+'<br><button id="sync" class="btn">'+(c?"今すぐ確認":"自動取込を開始")+"</button>"+s+"</div>",l=new Date,p={...e,transactions:e.transactions.
map(g=>{let m=e.automation.expenses?.["tx-"+g.id];if(g.type!=="sale")return g;let h=e.automation.travel?.["tx-"+g.id]?.value??0;return{...g,acquisitionCost:m?.cost??g.acquisitionCost,
fee:(m?.fee??g.fee??0)+h}})},f=Ce(n,e,l);return{html:Tr(p,e.revision,String(t.month||""),l,String(t.type||"all"),"",{reporting:!0,selectedDate:String(t.date||"")}).replace('<div cl\
ass="metrics">',g=>hr(e,K,l)+lr(e,K,l)+Er(f,K)+nr(e)+g).replace('<section class="panel" id="history">',g=>g+Di(e)+Nr(e,K,l)+er(e,K,st())).replace("確定売却益","売却益（原価判明分）").
replace("件の原価・費用確認済み売却","件の原価判明 · 費用空欄は0円").replaceAll("確定利益 ","純利益 ").replace("STAGING · ","").replace('<main id=\
"top">','<main id="top">'+u+Ei(e)).replace("Toreca Vault · ステージング","Toreca Vault").replace(/<div class="warning">.*?<\/div>/,'<div class="warning">本人限定 · この台帳の登録分のみ集計し\
ています。過去の参照分を含む年別収支は履歴から確認できます。</div>'),trend:JSON.stringify(f),message:r,view:["inventory","calendar","history"].includes(
t.view)?t.view:"top",focus:!!t.date}}function nt(e={},t=""){let r=Ur(st(),e,t).replace(/<script[^>]*><\/script>/g,"").replace("内容を確認してください。注文は","シングルは\
指定なしで美品登録。売却時は査定結果と実際の単価を入力してください。注文は").replace('<button name="action" value="submit">',n=>"<details"+(e.ticket?
" open":"")+'><summary>チャット連携（任意）</summary><label>引き継ぎ受付ID<input name="ticket" maxlength="26" value="'+K(e.ticket)+'" '+(e.pendingId&&e.ticket?"read\
only":"")+"></label><small>通常の報告は空欄のままで送信できます。</small></details>"+n).replace("端末内で読み取り","端末内で確認").replace("写真は送信され\
ません。読み取った文字は送信前に編集できます。","写真は端末内だけで表示します。文字認識非対応の機種では商品・金額を入力してください。");
return{html:e.pendingId?r.replace('<select name="kind">',n=>'<input type="hidden" name="pendingId" value="'+K(e.pendingId)+'">'+n):r,view:"report"}}function Oi(){return HtmlService.
createHtmlOutput(`<!doctype html><html lang="ja" style="background:#0b1220;color-scheme:dark"><head><meta charset="utf-8"><style id="theme"></style></head><body style="background:#\
0b1220;color:#eef5fa"><div id="notice" role="status" style="padding:12px;text-align:center;color:#80e3c6">Toreca Vault を読み込み中…</div><div id="screen"></div><script>const $=s=>docume\
nt.querySelector(s);
const host=$('#screen'), note=$('#notice');
let busy=false, retry=0;
function send(action,options={},form={}){
  if(busy)return;
  busy=true;
  note.textContent=action==='submit'?'保存を確認中…':'読み込み中…';
  note.classList.add('loading');
  google.script.run.withFailureHandler(()=>{
    busy=false;
    if(action==='view' && retry++<1){setTimeout(()=>send(action,options),1500);return}
    note.classList.remove('loading');
    window.scrollTo(0,0);
    note.textContent='処理結果を確認できません。再読み込みして履歴をご確認ください。';
  }).withSuccessHandler(show).vaultRequest({action,options,form});
}
function show(result){
  busy=false;retry=0;
  note.classList.remove('loading');
  const doc=new DOMParser().parseFromString(result.html,'text/html');
  $('#theme').textContent=doc.querySelector('style').textContent+
  \`
  [hidden]{display:none!important}
  html{background:#0b1220;color-scheme:dark;scroll-behavior:auto}
  #notice.loading{position:fixed;top:0;left:0;right:0;z-index:10;background:#142238;pointer-events:none}
  header{padding:16px 16px 4px;gap:8px;flex-wrap:wrap}
  .brand{font-size:clamp(15px,4.6vw,20px);gap:8px;white-space:nowrap;letter-spacing:-.03em}
  .brand-mark{padding:0;display:grid;place-items:center;width:40px;height:40px;border-radius:12px}
  header .tag{flex:none;margin-left:auto;padding:0;border:0;letter-spacing:normal}
  .tag a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 13px;font-size:14px;white-space:nowrap;color:#0b1220;background:#80e3c6;border-radi\
us:12px;font-weight:bold}
  @media(max-width:340px){header{padding-inline:12px}.brand{gap:6px}.brand-mark{width:34px;height:34px}.tag a{font-size:13px;padding-inline:10px}}
  .finance summary{padding:13px 0;cursor:pointer;color:#80e3c6}
  .finance article{padding:12px 0;border-top:1px solid #345866;overflow-wrap:anywhere}
  .finance small,.finance label{display:block;color:#b6c7db}
  .finance select,.finance textarea,.finance input{max-width:100%;box-sizing:border-box;display:block;width:100%;font-size:16px;background:#101e30;color:white;border:1px solid #537\
085;padding:9px;border-radius:9px;margin:6px 0}
  .finance h2{margin:0 0 10px}.finance p{font-size:14px;line-height:1.6}
  .finance .btn{padding:11px;margin:7px 0}.finance strong{font-size:22px}
  #annual{padding:0 0 15px;border:none;box-shadow:none}
  #box-prices summary{padding:14px 0;cursor:pointer;color:#80e3c6}
  #box-prices strong{font-size:22px}
  #box-prices article{border-top:1px solid #345866;padding:14px 0;overflow-wrap:anywhere}
  #box-prices textarea{display:block;width:100%;font-size:16px}
  .prices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin-top:8px;font-size:12px}
  .prices div{padding:7px 3px;background:#20334c;border-radius:9px;text-align:center}
  .prices a{color:#80e3c6;text-decoration:underline}
  #mail summary{padding:12px 0;cursor:pointer}
  #mail details p{padding:10px 0;border-top:1px solid #5c4d39;overflow-wrap:anywhere}
  #mail details button{min-height:44px;margin:6px 0;white-space:normal}
  #mail #review-all{display:block;width:100%;background:#80e3c6;color:#0b1220;font-weight:bold;margin:0 0 12px}
  #review-confirm{margin-bottom:12px}
  .bottom a[aria-current]{color:#80e3c6} #screen img{width:100%} #notice:empty{display:none} .btn{border:none;cursor:pointer}\`;
  host.replaceChildren(...doc.body.childNodes);
  note.textContent=result.message||'';
  if(result.view==='report'){
    const photo=$('#receipt-photo');
    if(photo)photo.onchange=readPhoto;
  }else{
    for(const el of document.querySelectorAll('main > *')){
      el.hidden=(['calendar','inventory','history'].includes(el.id)?el.id:'top')!==result.view;
    }
    if($('#sync'))$('#sync').onclick=()=>send('sync');
    const links=document.querySelectorAll('.bottom a');
    links[['top','inventory','calendar','history'].indexOf(result.view)]?.setAttribute('aria-current','page');
    if(result.view==='top'){
      try{plot(JSON.parse(result.trend))}catch(err){document.getElementById('chart').textContent='グラフを表示できません。再読み込みしてください。 '+err.name}
      const btn=document.createElement('button');
      btn.className='btn';btn.textContent='保存と重複防止をテスト';
      btn.onclick=()=>send('check');$('footer').append(document.createElement('br'),btn);
    }
  }
  window.scrollTo(0,0);
  if(result.focus)$('#event-list')?.scrollIntoView();
}
host.addEventListener('click',e=>{
  if(e.target.dataset.csv){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['\\uFEFF',e.target.nextElementSibling.value.replace(/\\r?\\n/g,'\\r\\n')],{type:'text/csv;charset=utf-8'}));
    a.download='Toreca-Vault-'+e.target.dataset.csv+'.csv';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);return;
  }
  if(e.target.id==='review-all'||e.target.id==='review-cancel'){
    const open=e.target.id==='review-all';
    $('#review-confirm').hidden=!open;
    $('#review-all').hidden=open;
    $('#review-all').setAttribute('aria-expanded',String(open));
    $(open?'#review-cancel':'#review-all').focus({preventScroll:true});
    return;
  }
  if(e.target.dataset.batch)return send('checkedAll',{token:e.target.dataset.batch});
  if(e.target.dataset.checked)return send('checked',{id:e.target.dataset.checked});
  if(e.target.dataset.resume)return send('resume',{id:e.target.dataset.resume});
  if(e.target.dataset.dismiss){
    if(e.target.textContent!=='外してよい'){e.target.textContent='外してよい';return}
    return send('dismiss',{id:e.target.dataset.dismiss});
  }
  const a=e.target.closest('a');
  if(!a)return;
  const href=a.getAttribute('href');
  if(!href.startsWith('/app')&&!href.startsWith('#'))return;
  e.preventDefault();
  if(href.startsWith('#stock-')){document.getElementById(href.slice(1))?.scrollIntoView();return}
  const url=new URL(href,'https://local.invalid/app');
  const opts=Object.fromEntries(url.searchParams);
  if(!opts.view)opts.view=url.hash.slice(1);
  send(url.pathname==='/app/report'?'report':'view',opts);
});
host.addEventListener('submit',e=>{
  e.preventDefault();
  const form=Object.fromEntries(new FormData(e.target));
  if(e.target.dataset.action)return send(e.target.dataset.action,{},form);
  if(e.target.id==='price-form')return send('prices',{},form);
  if(e.target.id==='opening-form')return send('opening',{},form);
  send(e.target.querySelector('textarea')?'preview':'submit',{},form);
});
async function readPhoto(){
  const file=this.files[0];if(!file)return;
  const status=$('#receipt-status');
  let image=$('#proof');
  if(!image){image=document.createElement('img');image.id='proof';status.after(image)}
  if(image.src)URL.revokeObjectURL(image.src);
  image.src=URL.createObjectURL(file);
  try{
    await image.decode();
    const hits=await new TextDetector().detect(image);
    if(!hits.length)throw Error();
    $('textarea').value=hits.map(h=>h.rawValue).join('\\n');
    $('#from-photo').value='yes';
    status.textContent='必要な1商品に絞り、個人情報を削除してから入力欄に反映してください。';
  }catch{status.textContent='端末で文字認識できません。写真を見ながら下の欄に入力できます。'}
}
send('view');

function plot(info){
  const item=$('#trend-item'),range=$('#trend-range'),chart=$('#chart'),form=$('#target');
  const colors=['#65e7bf','#71b5ff','#ffb659','#f2f6fc','#db98ff','#ff8598'];
  const money=n=>n==null?'—':Math.round(n).toLocaleString('ja-JP')+'円';
  const day=86400000;
  function draw(){
    const b=info.boxes[+item.value],period=+range.value;
    const from=Date.parse(info.date)-(period-1)*day;
    const dates=Array.from({length:period},(_,i)=>new Date(from+i*day).toISOString().slice(0,10));
    const cost=b?.cost==null?null:b.cost/b.n;
    const names=b?[...info.stores,'現在の平均原価']:['BOX','シングル','原価','含み益','売却益（原価判明分）','参考合計'];
    const rows=dates.map(d=>{
      const data=info.days[d];
      if(b)return [...(data?.[1][b.k]||[null,null,null]),cost];
      const v=data?.[0];
      return v?[...v.slice(0,5),v[5]||!v[6]?(v[0]||0)+(v[1]||0):null]:Array(6).fill(null);
    });
    const nums=rows.flat().filter(Number.isFinite);
    const min=Math.min(...nums),max=Math.max(...nums);
    const pad=Math.max(1,(max-min)*.1),lo=min-pad,hi=max+pad;
    const x=i=>58+244*i/(period-1),y=v=>14+138*(hi-v)/(hi-lo);
    const svg=[];
    if(nums.length){
      for(let j=0;j<4;j++){
        const v=lo+(hi-lo)*j/3;
        svg.push('<path stroke="#35495c" d="M58 '+y(v)+'h244"/><text x="54" text-anchor="end" y="'+(y(v)+4)+'">'+Math.round(v).toLocaleString('ja-JP')+'</text>');
      }
      names.forEach((name,j)=>{
        let path='',dots='',linked=false;
        rows.forEach((r,i)=>{
          const v=r[j];
          if(v==null){linked=false;return}
          path+=(linked?'L':'M')+x(i)+' '+y(v);linked=true;
          if(!b||j!==3)dots+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(period>90?1:2.6)+'"/>';
        });
        svg.push('<g fill="'+colors[j]+'"><path d="'+path+'" stroke="'+colors[j]+'" stroke-width="1.8" fill="none" '+(b&&j===3?'stroke-dasharray="5 4"':'')+'/>'+dots+'</g>');
      });
      for(const i of [0,Math.floor(period/2),period-1])svg.push('<text x="'+x(i)+'" y="172" text-anchor="middle">'+dates[i].slice(5).replace('-','/')+'</text>');
    }
    chart.innerHTML='<svg viewBox="0 0 324 182" role="img" aria-label="日別の金額推移（円）" width="100%" font-size="10" fill="#bcd0df">'+svg.join('')+'</svg>'+
      '<label>日別の内訳<input type="range" min="0" max="'+(period-1)+'" value="'+(period-1)+'"></label><div></div><p></p>';
    const slider=chart.querySelector('input'),detail=chart.querySelector('div');
    slider.oninput=()=>{
      const i=+slider.value,a=info.days[dates[i]]?.[0];
      detail.innerHTML='<b>'+dates[i]+(!b&&a?' · '+a[5]+'/'+a[6]+'点':'')+'</b><br>'+names.map((n,j)=>'<span style="color:'+colors[j]+'">● </span>'+n+'　'+money(rows[i][j])).join('<b\
r>');
    };
    if(b){
      const i=rows.map(r=>r.slice(0,3).some(Number.isFinite)).lastIndexOf(true);
      if(i>=0)slider.value=i;
    }
    slider.oninput();
    const values=rows.flatMap(r=>b?r.slice(0,3):[r[5]]).filter(Number.isFinite);
    const best=r=>b?Math.max(...(r||[]).slice(0,3))||null:r?.[5];
    const last=best(rows.at(-1)),peak=Math.max(...values);
    const diff=i=>{const a=info.days[new Date(Date.parse(info.date)-day*i).toISOString().slice(0,10)],v=a?.[0],p=b?Math.max(...(a?.[1][b.k]||[]))||null:v&&v[5]?(v[0]||0)+(v[1]||0):\
null;return last==null||!Number.isFinite(p)?'—':money(last-p)};
    chart.querySelector('p').textContent=(values.length?'期間最高 '+money(peak)+' · 最安 '+money(Math.min(...values))+' · 最高から '+(last!=null&&peak?((last/peak-1)*100).toFixed(1)+'%':'—')\
:'この期間の価格記録なし')+
      ' ／ 前日比 '+diff(1)+' · 前週比 '+diff(7)+(b?' ／ 現在の含み益 '+money(b.best&&cost!=null?b.best*b.n-b.cost:null):'');
    form.hidden=!b;
    if(b){form.elements.namedItem('key').value=b.k;form.elements.namedItem('value').value=info.targets[b.k]||''}
  }
  item.onchange=range.onchange=draw;draw();
  for(const input of document.querySelectorAll('[data-sum]'))input.oninput=()=>{
    input.parentElement.nextElementSibling.textContent=input.validity.valid?'差引 '+money(+input.dataset.sum-Number(input.value)):'0以上の整数で入力してください';
  };
}
</script></body></html>`).setTitle("Toreca Vault").addMetaTag("viewport","width=device-width, initial-scale=1")}function Ci(e){let t="selfcheck",r=Utilities.getUuid();if(e.setProperty(
t,r),e.getProperty(t)!==r)throw Error("storage");e.deleteProperty(t);let n=Ne(),a={kind:"購入",product:"動作確認用BOX",store:"架空店",date:st(),category:"BOX",quantity:"2",
condition:"あり",price:"1000"};for(let s of[a,{...a,kind:"売却",quantity:"1",price:"2300",fee:"100"}])for(let u=0;u<2;u++)n=Mt(n,le(s)).state;let o=PropertiesService.getUserProperties(),
c={getProperty:s=>o.getProperty("test:"+s),getProperties:()=>Object.fromEntries(Object.entries(o.getProperties()).filter(([s])=>s.startsWith("test:")).map(([s,u])=>[s.slice(5),u])),
setProperty:(s,u)=>o.setProperty("test:"+s,u),setProperties:s=>o.setProperties(Object.fromEntries(Object.entries(s).map(([u,l])=>["test:"+u,l])))};W(c,n);let i=at(c);if(i.transactions.
length!==2||i.inventoryLots[0].quantity!==1||i.transactions[1].total!==2300||i.transactions[1].acquisitionCost!==1e3||i.transactions[1].fee!==100)throw Error("test");return"隔離テスト成功\
 · 購入1件・売却1件・残り1BOX・売上2,300円・利益1,200円。台帳への追加なし。"}function Ni(e){var o,c;if(!e||JSON.stringify(e).length>8e3)throw Error("in\
valid");let{action:t,form:r={},options:n={}}=e;if(t==="preview"){let i=Kr(r.text,st(),r.fromPhoto==="yes");return nt(i,i.multiple?"商品を1つずつ入力してください。":"\
入力欄をご確認ください。まだ登録していません。")}if(t==="sync"){let i=PropertiesService.getUserProperties(),s=ln(!0);return L(at(i),{view:"calendar"},s)}let a=LockService.
getUserLock();a.waitLock(1e4);try{let i=PropertiesService.getUserProperties(),s=at(i);if(t==="linkPull")return Or(s,r)?L(W(i,s),{view:"history"},"開封元を記録しました。"):
L(s,{view:"history"},"開封元とカードを確認してください。");if(t==="snapshot")return L(s,{},Dr(i,s)?"今日の記録を更新しました。":"履歴保存を停止しました。容量をご確認くださ\
い。");if(t==="target"){let m=Ce(i,s).boxes,h=gt(r.value);if(!m.some(v=>v.k===r.key)||h&&!/^[1-9]\d{0,6}$/.test(h))return L(s,{},"商品と目標額を確認してください。");
let b=(o=s.automation).priceTargets??(o.priceTargets={});return h?b[r.key]=Number(h):delete b[r.key],L(W(i,s),{},"目標額を更新しました。")}if(["variant","pastReceipt","r\
efs","cards","stockCards","supplement"].includes(t)){let h=t==="pastReceipt"||t==="refs"||t==="supplement"?{view:"history"}:{},b;try{b=t==="variant"?pr(s,r):t==="pastReceipt"?rr(s,
r.rows,Kt):t==="refs"?Ge(s,r.rows,st()):t==="cards"?cr(s,r.rows,st()):t==="stockCards"?ar(s,r.rows,st()):tr(s,r)}catch{return L(at(i),h,"未反映です。型番・加工・日付・金額・照合IDを確認してください。")}
if(!b)return L(s,h,"追加・変更はありません。");s.revision++;let v=W(i,s);return(t==="cards"||t==="stockCards"||t==="variant")&&Ot(i,v),L(v,h,(t==="variant"?"版の確認 ":
t==="pastReceipt"?"棚卸前の売却 ":t==="cards"?"シングル価格 ":t==="refs"?"参照明細 ":t==="stockCards"?"保有カード ":"収支補足 ")+b+(t==="stockCards"?"枚":
"件")+"を保存しました。")}if(t==="opening"||t==="prices"){let m=t==="prices",h;try{h=m?mr(s,r.prices):br(s,r.boxes,st())}catch{return L(at(i),{},"未反映です。形式・状態・投稿日時・重複を確認してく\
ださい。")}if(!h)return L(s,{},"追加・変更はありません。");let b=W(i,s);if(JSON.stringify(b.marketQuotes)!==JSON.stringify(s.marketQuotes)||JSON.stringify(b.inventoryLots)!==
JSON.stringify(s.inventoryLots))throw Error("verify");return Ot(i,b)?L(b,{},m?"買取価格 "+h+"件を反映しました。":"現在庫 "+h+"点を登録しました。購入・売却履歴には加えていません。"):
L(b,{},"更新済みです。推移履歴の保存のみ失敗しました。")}if(t==="checkedAll"){let m=s.automation.mailReviews||[];return m.length?n.token!==cn(m)?L(s,{},"一覧が更\
新されたため変更していません。もう一度ご確認ください。"):(s.automation.mailReviews=[],L(W(i,s),{},m.length+"件を確認済みにしました。Gmail・予定・在庫は変更していません。")):
L(s,{},"要確認のメールはありません。")}if(t==="checked")return s.automation.mailReviews=(s.automation.mailReviews||[]).filter(m=>m.key!==n.id),L(W(i,s),{},"確認済みにしました。\
在庫と予定は変更していません。");if(t==="lookupTicket")return L(s,{view:"history"},$e(s,on(r)));if(t==="check")return L(s,{},Ci(i));let u=s.automation.pending||[],l=u.
find(m=>m.id===(t==="submit"?r.pendingId:n.id));if(t==="resume"||t==="dismiss"||t==="submit"&&r.pendingId){if(!l)return L(s,{},"すでに処理された報告です。履歴をご確認ください。");
if(t==="dismiss")return l.form.ticket&&((c=s.automation).dismissedTickets??(c.dismissedTickets=[])).push(l.form.ticket),s.automation.pending=u.filter(h=>h.id!==l.id),L(W(i,s),{},"待\
ち一覧から外しました。取引履歴と在庫は変更していません。");let m=l.form.kind==="注文";if(t==="resume")return nt({...l.form,pendingId:l.id,...m?{kind:"\
受取",date:st()}:{}},m?"実際の受取日、数量、金額を確認してください。":"対象の在庫と数量をご確認ください。");if(r.kind!==(m?"受取":l.form.
kind))return L(s,{},"取引の種類をご確認ください。")}if(t==="report"){if(!n.pickup)return nt();let m=s.lotteries.filter(h=>h.id===n.pickup&&h.source==="livepocket"&&h.
status==="当選"&&h.receiptStatus==="未受取");return m.length!==1?L(s,{view:"calendar"},"未受取の当選が見つかりません。"):nt({kind:"受取",store:m[0].store,product:m[0].
title,pickup:m[0].id},"実際に受け取った日に送信してください。")}if(t!=="submit")return L(s,n);let p=l?.form.ticket||on(r);if(p){if(!an(p))return nt(r,$e(s,p));if(s.
transactions.some(m=>m.ticket===p)||u.some(m=>m!==l&&m.form.ticket===p)||s.automation.dismissedTickets?.includes(p))return L(s,{view:"history"},"追加していません。"+$e(s,p));
r.ticket=p}if(r.date>st())return nt(r,"未来の日付は登録できません。");let f,d;try{if(r.kind==="注文"){let x=le({...r,kind:"購入"});if(!/^20\d\d-\d\d-\d\d$/.test(r.
date)||!Number.isFinite(Date.parse(r.date))||new Date(r.date).toISOString().slice(0,10)!==r.date)throw new TypeError;return sn(i,s,r,x)}d=le(r),d.category==="カード"&&d.type==="\
purchase"&&["","良品"].includes(d.condition)&&(d.condition="美品");let m=d.type==="sale"&&d.category==="カード"?d.condition:"";m==="良品"&&(d.condition="美品");let h=d.requestId,
b=Kt(JSON.stringify(d)),v=s.transactions.find(x=>x.requestId===h);if(v)return L(s,{view:"history"},v.reportDigest===b?"反映済みです。重複登録していません。":"同じ取引\
番号で内容が異なるため、追加していません。別取引の場合のみ識別番号を指定してください。");if(d.type==="sale"&&d.category==="カード"&&!r.
separate&&s.transactions.some(x=>x.source==="past-receipt"&&x.date===d.date&&(x.store===d.store||x.total===d.quantity*d.unitPrice)))return nt(r,"同日の買取票を登録済みです。別の売却に限り識別番号を入力してください。");
if(d.type==="sale"&&!r.separate&&s.automation.salesRef?.some(x=>x.date===d.date&&x.gross===d.quantity*d.unitPrice&&x.category===d.category))return nt(r,"参照明細に同日・同分類・同額の売却があります。別取引の\
場合のみ識別番号を指定してください。");if(d.type==="sale"&&d.category==="カード"){let x=s.inventoryLots.filter(D=>D.category==="カード"&&gt(D.product).toLowerCase()===
gt(d.product).toLowerCase()&&(!d.cardSet||gt(D.set).toLowerCase()===gt(d.cardSet).toLowerCase()));if(new Set(x.map(D=>D.variant||"通常")).size>1)throw Error("ambiguous finish")}if(f=
Mt(s,m?{...d,condition:""}:d),f.duplicate)return L(s,{view:"history"},"処理済みです。");let w=f.state.transactions.find(x=>x.requestId===h);m&&(w.assessment=m==="良品"?"美品":
m,w.breakdown=[{product:"買取査定 "+w.assessment,amountYen:w.total}]),Cr(s,f.state,w),w.reportDigest=b,p&&(w.ticket=p),l&&(w.pendingId=l.id,f.state.automation.pending=u.filter(
x=>x.id!==l.id))}catch(m){if(m.message==="capacity")throw m;return!l&&d&&["sale","open-box","open-packs","remove-shrink"].includes(d.type)&&/insufficient|not found|ambiguous|absent/i.
test(m.message)&&!m.reasonCode?sn(i,s,r,d):m.reasonCode==="report-match"?nt(r,"同じ取引の候補があります。別件に限り識別番号を入力してください。"):m.
reasonCode==="pickup-match"?nt(r,"商品・店舗・受取日と当選内容をご確認ください。"):nt(r,m instanceof TypeError?"分類・数量・日付を確認してください。売却には売却先と単価が必要です。":
"確認待ちです。在庫数、商品名、店舗、状態をご確認ください。未登録です。")}let g=W(i,f.state);if(g.transactions.filter(m=>m.requestId===d.requestId).
length!==1)throw Error("receipt");return Ot(i,g),L(g,{view:"history"},"履歴への反映を1件確認しました。")}finally{a.releaseLock()}}function ln(e=!1){let t=PropertiesService.
getUserProperties(),r=LockService.getUserLock();if(!r.tryLock(8e3))return"処理中です。少し待って再確認してください。";let n="読込";try{let a=at(t),{state:o,checked:c,
added:i,remaining:s,review:u}=rn(a,f=>{n=f});n="保存";let l=c?W(t,o):at(t);if(l.revision!==o.revision||l.transactions.length!==a.transactions.length||l.inventoryLots.length!==a.inventoryLots.
length)throw Error("verify");if(new Date(Date.now()+324e5).getUTCHours()===15&&Ot(t,l),e){if(n="定期設定",nn()!==1)throw Error("trigger");t.setProperty("hourly","yes")}let p={at:new Date(
Date.now()+324e5).toISOString().slice(0,16).replace("T"," "),checked:c,added:i,review:u,remaining:s,count:l.lotteries.length};return t.setProperty("mailStatus",JSON.stringify(p)),"\
メール確認 "+c+"件・反映 "+i+"件・確認待ち "+u+"件・予定 "+l.lotteries.length+"件"}catch(a){let o=String(a?.message||""),c=[[/has not been used|not enabled|disabled|accessNotConfigured/i,
"API未有効"],[/insufficient|permission|authorization|scope|access denied/i,"権限"],[/quota|rate limit|too many/i,"回数制限"],[/capacity|too large/i,"容量"],[/decode|byte|base64/i,
"本文形式"],[/not a function/i,"実行形式"],[/parameter|arguments|invalid/i,"引数"],[/not defined/i,"未定義"],[/trigger/i,"実行数"],[/verify|checksum/i,"保存照合"]].
find(([i])=>i.test(o))?.[1]||"未分類";return t.setProperty("mailStatus",JSON.stringify({error:!0,stage:n,code:c})),"メールの同期を完了できませんでした。"+n+" ·\
 "+c}finally{r.releaseLock()}}return On(qi);})();

function doGet(){return Vault_.home()}
function vaultRequest(data){return Vault_.request(data)}
function hourlyLivePocket_(){Vault_.sync(false)}
