var Vault_=(()=>{var ge=Object.defineProperty;var nn=Object.getOwnPropertyDescriptor;var on=Object.getOwnPropertyNames;var sn=Object.prototype.hasOwnProperty;var an=(e,t)=>{for(var r in t)ge(e,r,{get:t[r],enumerable:!0})},cn=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of on(t))!sn.call(e,s)&&s!==r&&ge(e,s,{get:()=>t[s],
enumerable:!(n=nn(t,s))||n.enumerable});return e};var ln=e=>cn(ge({},"__esModule",{value:!0}),e);var ui={};an(ui,{home:()=>ai,read:()=>st,request:()=>li,save:()=>ot,sync:()=>Xr});function Ue(e){let t=0;for(let r of e){let n=r.codePointAt(0);t+=n<=127?1:n<=2047?2:n<=65535?3:4}return t}var z={byteLength:Ue};var ye="owner-chat-researched-single-buyback-v1";function mt(e){if(!/^\d{4}-\d{2}-\d{2}$/.test(e))return NaN;let t=Date.parse(e+"T00:00:00+09:00");return Number.isFinite(t)&&new Date(
t+9*36e5).toISOString().slice(0,10)===e?t:NaN}function Qt(e,t,r=new Date){if(t?.category!=="カード"||!Array.isArray(e)||!(r instanceof Date)||Number.isNaN(r.getTime()))return[];
let n=e.filter(s=>{if(s.quoteBasis!==ye||s.status!=="review"||s.evidenceVerified!==!1||s.postUrl!==""||s.lotId!==t.id||s.category!=="カード"||String(s.condition||"")!==String(t.
condition||"")||String(s.productKey||"")!==String(t.productKey||t.product||"")||!Number.isSafeInteger(s.price)||s.price<=0)return!1;let o=mt(String(s.reportedDate||""));return Number.
isFinite(o)&&r.getTime()>=o&&r.getTime()-o<=7*864e5});return n.length?(n.sort((s,o)=>String(o.reportedDate).localeCompare(String(s.reportedDate))),n.filter(s=>s.reportedDate===n[0].
reportedDate)):[]}var H=e=>e==null?"未確定":e.toLocaleString("ja-JP")+"円",G=e=>Number.isSafeInteger(e)&&e>=0,Y=e=>{if(!e)return null;if(!/^\d{1,10}$/.test(e))throw Error("amount");return Number(
e)},at=e=>String(e??"").normalize("NFKC").trim(),he=["BOX","パック","カード","その他"],un=["BOX・未開封品","バラパック","シングル","その他"],_e=e=>un[he.indexOf(
e)]||"その他",Dt=e=>G(e.gross)&&G(e.cost)&&(e.fee==null||G(e.fee))?e.gross-e.cost-(e.fee??0)-(e.extra??0):null;function Rt(e){return e.transactions.filter(r=>r.type==="sale").map(
r=>({key:"tx-"+r.id,date:r.date,product:r.product,category:r.category,store:r.store,quantity:r.cardCount||r.quantity,gross:G(r.total)?r.total:G(r.price)?r.price*r.quantity:null,cost:r.
acquisitionCost??null,fee:r.fee??null,source:r.receipt?"棚卸前レシート":"現台帳",note:r.breakdown?.map(n=>n.product+" "+n.amountYen+"円").join(" / ")})).concat(e.automation.
salesRef||[]).map(r=>{let n=e.automation.expenses?.[r.key],s=e.automation.travel?.[r.key];return s&&(r={...r,extra:s.value,note:[r.note,s.note].filter(Boolean).join(" / ")}),n?{...r,
...n,note:[r.note,n.note].filter(Boolean).join(" / ")}:r}).sort((r,n)=>n.date.localeCompare(r.date))}function Fe(e,t,r){var a;let n=(a=e.automation).salesRef??(a.salesRef=[]),s=Rt(
e),o=0;for(let i of t.trim().split(/\r?\n/)){let l=i.split("|").map(at),[u,c,f,p,g,y,b,v,w,h,m]=l;if(l.length!==10&&l.length!==11||m&&m.length>160||!/^(old|review)-[a-zA-Z0-9_-]{1,64}$/.
test(u)||!Number.isFinite(mt(c))||c>r||!he.includes(f)||!p||!g||!Y(b)||y&&!Y(y)||h&&!/^-?\d{1,10}$/.test(h))throw Error("row");let S={key:u,date:c,category:f,product:p,store:g,quantity:Y(
y),gross:Y(b),cost:Y(v),fee:Y(w),old:h?Number(h):null,source:u.startsWith("review-")?"受付・照合待ち":u.startsWith("old-intake")?"受付表":"旧台帳",...m?{note:m}:{}},E=n.
find(C=>C.key===u);if(!(E&&JSON.stringify(E)===JSON.stringify(S))){if(E||s.some(C=>C.date===c&&C.gross===S.gross&&C.product===p&&C.store===g))throw Error("duplicate");n.push(S),s.push(
S),o++}}return o}function Xe(e,t){var i,l;let r=Rt(e).find(u=>u.key===t.key);if(!r||r.source==="受付・照合待ち")throw Error("source");if(t.extra!=null){let u=Y(at(t.extra)),
c=at(t.note);if(!c||c.length>160||u===null)throw Error("travel");if(r.extra===u)return 0;if(String(r.extra??"")!==t.previous)throw Error("stale");return((i=e.automation).travel??(i.
travel={}))[r.key]={value:u,note:c},1}let n=Y(at(t.cost))??r.cost,s=Y(at(t.fee))??r.fee,o=at(t.note);if(!o||o.length>160||n==null&&s==null||G(r.cost)&&r.cost!==n||G(r.fee)&&r.fee!==
s)throw Error("conflict");if(r.cost===n&&r.fee===s)return 0;let a=e.automation.expenses?.[r.key]?.note;return((l=e.automation).expenses??(l.expenses={}))[r.key]={cost:n,fee:s,note:[
a,o].filter(Boolean).join(" / ")},1}var pn=e=>{let t=String(e??"");return'"'+(typeof e=="string"&&/^\s*[=+@\-]/.test(t)?"'":"")+t.replaceAll('"','""')+'"'};function dn(e){return[["\
照合ID","出典","日付","区分","商品","店舗","数量","売上","売却分原価","基本費用","追加交通費等","純利益（基本費用空欄は0円）","旧表示利益",
"根拠"],...e.map(t=>[t.key,t.source,t.date,_e(t.category),t.product,t.store,t.quantity,t.gross,t.cost,t.fee,t.extra,Dt(t),t.old,t.note])].map(t=>t.map(pn).join(",")).join(`\r
`)}function Bt(e,t){let r=t.filter(i=>Dt(i)!==null),n=(i,l)=>l.reduce((u,c)=>u+i(c),0),s=t.filter(i=>G(i.gross)&&G(i.cost)),o=t.length-r.length,a=t.filter(i=>i.old!=null);return"<a\
rticle><b>"+e+" · "+t.length+"件</b><p>売上 "+H(t.every(i=>G(i.gross))?n(i=>i.gross,t):null)+"<br>純利益 "+(o?"未確定":"")+(r.length?o?"（原価判明分 "+H(n(Dt,r))+"）":
H(n(Dt,r)):o?"":"取引なし")+(s.length?"<br>費用控除前の粗利益 "+H(n(i=>i.gross-i.cost,s))+"（原価判明 "+s.length+"件）":"")+"</p><small>原価判明分の原価 "+
H(r.length?n(i=>i.cost,r):null)+" · 費用 "+H(r.length?n(i=>(i.fee??0)+(i.extra??0),r):null)+"<br>未確定 "+o+"件"+(a.length?" · 旧表示利益 "+H(n(i=>i.old,a))+"（"+a.length+
"件）":"")+"</small></article>"}function Je(e,t,r){let n=Rt(e),s=n.filter(c=>c.source==="受付・照合待ち"),o=n.filter(c=>c.source!=="受付・照合待ち"),a=[...new Set([
r.slice(0,4),...n.map(c=>c.date.slice(0,4))])].sort().reverse(),i=c=>Bt("シングルを除く",c.filter(f=>f.category!=="カード"))+Bt("シングル込み",c)+he.map(f=>c.some(p=>p.
category===f)?Bt(_e(f),c.filter(p=>p.category===f)):"").join(""),l=c=>"<article>"+t(c.date)+" · "+t(c.store)+" · "+t(c.source)+"<br><b>"+t(c.product)+"</b> "+(c.quantity==null?"":
c.quantity+"点")+"<br>売上 "+H(c.gross)+" · 純利益 "+H(Dt(c))+"<br><small>原価 "+H(c.cost)+" · 費用 "+(c.fee==null?"0円（空欄）":H(c.fee))+(c.extra!=null?" · 追加費用 "+
H(c.extra):"")+" "+t(c.note||"")+"</small>"+((Dt(c)===null||c.fee==null)&&c.source!=="受付・照合待ち"?'<details><summary>原価・費用を補足（片方のみ可）</summary><form data-action="suppleme\
nt"><input name="key" type="hidden" value="'+t(c.key)+'">'+[["cost","売却分の原価合計",c.cost],["fee","送料・手数料など（追加費用を除く）",c.fee]].map(([f,
p,g])=>"<label>"+p+'（円）<input name="'+f+'" type="number" min="0" '+(G(g)?'readonly value="'+g+'"':"")+"></label>").join("")+'<label>根拠・内訳<input required name="note" maxlength\
="160"></label><button class="btn">補足を保存</button></form></details>':"")+(c.source==="受付・照合待ち"?"":'<details><summary>追加の交通費などを設定</summary><form data-action="\
supplement"><input type="hidden" name="key" value="'+t(c.key)+'"><input type="hidden" name="previous" value="'+(c.extra??"")+'"><label>この明細に配分する合計額（円）<input type="number" name="ext\
ra" min="0" required value="'+(c.extra??"")+'"></label><p>同じ交通費は一度だけ計上してください。入力済みの追加額は置き換わります。</p><label>根拠・内訳<input required name="note" maxlength="160"></label><button class="btn\
">追加費用を保存</button></form></details>')+"</article>",u=(c,f)=>'<button class="btn" data-csv="'+f+'">明細CSVを保存</button><textarea hidden>'+fn(dn(c))+"</textarea>";
return'<section class="panel finance" id="annual"><h2>売却収支</h2><p>1月〜12月 · 売上から売却分の原価と費用を引いて集計。送料・手数料の空欄は0円で計算し、原価不明分は利益に含めません。旧表示利益は参考値です。照合待ちは集計外です。</p><details><summary>累計 · '+
o.length+"件</summary>"+i(o)+"</details>"+a.map(c=>{let f=o.filter(p=>p.date.startsWith(c+"-"));return"<details><summary>"+t(c)+"年 · "+f.length+"件</summary>"+i(f)+(f.length?u(
f,c)+"<details><summary>売却明細と未確定の内訳</summary>"+f.map(l).join("")+"</details>":"")+"</details>"}).join("")+(s.length?"<details><summary>照合待ち · "+s.length+
"件（集計外）</summary>"+u(s,"pending")+s.map(l).join("")+"</details>":"")+(e.automation.openingBoxes?"<details><summary>初回棚卸より前のシングル買取票</summary><p>"+
t(e.automation.openingBoxes.date)+'より前の売却専用。現物は減らさず履歴・売上に1件追加します。</p><form data-action="pastReceipt"><label>買取票の明細<textarea required name="rows" rows="6" placeholder="日付|店|伝票番号|総枚数\
|合計&#10;品名|枚数|単価"></textarea></label><button class="btn">棚卸前の売却を記録</button></form></details>':"")+'<details><summary>過去の売却を参照用に追加</summary><p>在庫・取\
引履歴には追加しません。原価・費用は不明なら空欄にします。</p><form data-action="refs"><label>売却参照データ<textarea name="rows" rows="4" required maxlength="7400" placeholder="old-ID|日付|区分|商品|店|数量|売上|原価|費用|旧表示利益|根拠\
（任意）"></textarea></label><button class="btn">参照用に保存</button></form></details></section>'}function fn(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").
replaceAll(">","&gt;")}function Ye(e,t,r){let n=t.trim().split(/\r?\n/),s=n.shift().split("|").map(at),[o,a,i,l,u]=s,c=e.automation.openingBoxes?.date;if(!c||s.length!==5||!Number.
isFinite(mt(o))||o>=c||!a||!/^[a-zA-Z0-9-]{2,50}$/.test(i)||!Y(l)||!Y(u)||!n.length||n.length>100)throw Error("header");let f=0,p=0,g=n.map(v=>{let w=v.split("|").map(at),[h,m,S]=w;
if(w.length!==3||!h||!Y(m)||Y(S)===null)throw Error("item");return f+=+m,p+=m*S,{product:h+" ×"+m,quantity:+m,unitPrice:+S,amountYen:m*S}});if(f!==+l||p!==+u)throw Error("totals");
let y="past-"+r(JSON.stringify([o,a,i])),b=e.transactions.find(v=>v.id===y);if(b&&b.total===p&&JSON.stringify(b.breakdown)===JSON.stringify(g))return 0;if(b||Rt(e).some(v=>v.date===
o&&v.category==="カード"&&(v.store===a||v.gross===p))||e.automation.pending?.some(v=>v.form?.category==="カード"&&v.form.date===o))throw Error("match");return e.transactions.
push({id:y,requestId:y,type:"sale",category:"カード",date:o,store:a,receipt:i,breakdown:g,product:"シングルまとめ売り "+f+"枚 · "+i,quantity:1,cardCount:f,price:p,total:p,
acquisitionCost:null,fee:null,source:"past-receipt"}),e.auditLog.push({mutationId:y,transactionId:y,revision:e.revision+1,kind:"past-receipt"}),1}function Ve(e){if(!e.automation.salesRef?.
length)return"";let t=Rt(e).filter(r=>r.source!=="受付・照合待ち");return'<section class="panel finance"><h2>累計収支（参照明細込み）</h2>'+Bt("シングルを除く",
t.filter(r=>r.category!=="カード"))+Bt("シングル込み",t)+"<p>送料・手数料の空欄は0円で計算。原価不明分は利益に含めません。年別の内訳・CSVは「履歴」から確認できます。</p></section><h2>現台帳のみ</h2>"}var Wt=e=>String(e??"").normalize("NFKC").trim(),Nt=e=>Wt(e).toUpperCase().replace(/\s+/g," "),Zt=e=>/^[A-Z0-9-]{1,14} \d{1,4}\/(?:\d{1,4}|[A-Z0-9-]+-P)$/.test(Nt(e)),He=e=>e.toLocaleString(
"ja-JP")+"円",zt=e=>e.inventoryLots.filter(t=>t.category==="カード"&&t.quantity>0),Ot=e=>e.variant||"通常",Qe=e=>JSON.stringify([Wt(e.product),Nt(e.set),Ot(e)]);function We(e){
let t=new Set;for(let r of zt(e))(!r.condition||r.condition==="良品")&&(r.condition="美品",t.add(r.id));for(let r of e.marketQuotes)t.has(r.lotId)&&r.category==="カード"&&(!r.
condition||r.condition==="良品")&&(r.condition="美品")}function Ze(e,t,r){if(e.automation.cardOpening||zt(e).length||e.transactions.some(o=>o.category==="カード"&&o.source!==
"past-receipt")||e.automation.pending?.some(o=>o.form?.category==="カード"))return 0;let n=new Set,s=t.trim().split(/\r?\n/).map((o,a)=>{let i=o.split("|").map(Wt),[l,u,c,f,p]=i;
if(i.length!==5||!l||!Zt(u)||!c||!/^\d{1,3}$/.test(f)||!+f||p&&!/^[1-9]\d{0,7}$/.test(p))throw Error("invalid card");let g=Nt(u)+"|"+c;if(n.has(g))throw Error("duplicate");return n.
add(g),{id:"card-opening-"+a,product:l,productKey:l,category:"カード",set:u,variant:c,quantity:+f,unitCost:p?+p:null,condition:"美品",source:"owner-opening"}});return e.inventoryLots.
push(...s),e.automation.cardOpening=r,s.reduce((o,a)=>o+a.quantity,0)}function Ge(e,t,r){let n=zt(e),s=0;for(let o of t.trim().split(/\r?\n/)){let a=o.split("|").map(Wt),[i,l,u,c,f,
p]=a,g=mt(r)-mt(f);if(a.length!==6||!Zt(l)||!i||!u||u==="要確認"||!/^[1-9]\d{0,7}$/.test(c)||!Number.isFinite(g)||g<0||g>=7*864e5||!/^https:\/\/(?:premium\.gamepedia\.jp\/pokeca\/(?:card\/|card-list\?page=)|(?:www\.)?cardrush-pokemon\.jp\/|(?:www\.)?kaitori-toretoku\.jp\/)[A-Za-z0-9%_.?=&+/-]+$/.
test(p))throw Error("invalid quote");let y=n.filter(b=>Qe(b)===Qe({product:i,set:l,variant:u})&&b.condition==="美品"&&!b.identityNeedsReview);if(!y.length)throw Error("not held");
for(let b of y){let v=p.includes("premium.gamepedia.jp/")?"カードラッシュ（攻略大百科経由）":p.includes("kaitori-toretoku.jp/")?"トレトク":"カードラッシュ",
w=e.marketQuotes.find(h=>h.origin==="single-price"&&h.lotId===b.id&&h.sourceStore===v);w&&w.reportedDate>f||w&&w.reportedDate===f&&w.price===+c&&w.link===p||(w&&e.marketQuotes.splice(
e.marketQuotes.indexOf(w),1),e.marketQuotes.push({origin:"single-price",lotId:b.id,productKey:b.productKey||b.product,cardIdentity:Nt(l),category:"カード",condition:b.condition,
claimedFinish:u,price:+c,unit:"card",sourceStore:v,quoteBasis:ye,status:"review",evidenceVerified:!1,postUrl:"",link:p,reportedDate:f}),s++)}}return s}function tr(e,t,r){let n=0,s=0,
o=0,a=zt(e).map(i=>{s+=i.quantity;let l=Qt(e.marketQuotes,i,r).sort((u,c)=>c.price-u.price)[0];return l&&(n+=l.price*i.quantity,o+=i.quantity),"<article><b>"+t(i.product)+"</b> × "+
i.quantity+"<br>"+t(i.set||"型番未確認")+" · "+t(Ot(i))+" · "+t(i.condition||"状態未確認")+"<br>"+(l?He(l.price)+" / 枚 · "+t(l.reportedDate)+"<br>"+(l.link?'<a targe\
t="_blank" rel="noopener noreferrer" href="'+t(l.link)+'">'+t(l.sourceStore)+"</a>":t(l.sourceStore)):"価格未確認")+gn(i,t)+"</article>"}).join("");return'<section class="pane\
l finance"><h2>シングルの参考評価額</h2><strong>'+(o?He(n):"未算定")+"</strong> · "+o+"/"+s+"枚<details><summary>カード別の買取価格</summary><p>型番・加工・状態が一致する調査価格。掲載日から7日以内の参考値だ\
けを合算します。</p>"+a+'<details><summary>シングル価格を更新</summary><form data-action="cards"><label>シングル買取データ<textarea name="rows" required rows="4" maxlength="7200" placeholder\
="商品|型番|加工|単価|掲載日|出典URL"></textarea></label><button class="btn">シングル価格を反映</button></form></details>'+(!s&&!e.automation.cardOpening&&!e.
transactions.some(i=>i.category==="カード"&&i.source!=="past-receipt")?'<details><summary>初回のみ · シングル現物登録</summary><form data-action="stockCards"><label>保有カードデータ<textarea requir\
ed name="rows" rows="4" placeholder="商品|型番|加工|枚数|原価単価"></textarea></label><button class="btn">保有分のみ登録</button></form></details>':"")+"</detail\
s></section>"}var er=["通常","ミラー","モンスターボールミラー","マスターボールミラー","袋入り未開封","開封済み"];function gn(e,t){return Ot(e)!==
"要確認"||!Zt(e.set)?"":'<form data-action="variant"><input type="hidden" name="id" value="'+t(e.id)+'"><label>'+t(e.set)+' の版<select required name="variant"><option value="">版を\
選択</option>'+er.map(r=>"<option>"+r+"</option>").join("")+'</select></label><button class="btn">'+t(e.product)+"の版を保存</button></form>"}function rr(e,{id:t,variant:r}){
let n=zt(e),s=n.find(o=>o.id===t);if(!s||!Zt(s.set)||!er.includes(r))throw Error("variant");if(Ot(s)===r)return 0;if(Ot(s)!=="要確認"||n.some(o=>Nt(o.set)===Nt(s.set)&&Ot(o)===r))
throw Error("conflict");return s.variant=r,1}var yn=[{key:"mimi",test:/買取ミミ|mimi_kaitori/i,account:"mimi_kaitori"},{key:"allium",test:/カードショップアリウム|アリウム|cardshop_allium/i,account:"cardshop\
_allium"},{key:"kuro",test:/トレカショップKURO|カードショップKURO|kuro_tcg/i,account:"kuro_tcg"},{key:"cardrush",test:/カードラッシュ/i,domains:["cardrush-poke\
mon.jp","www.cardrush-pokemon.jp"]},{key:"toretoku",test:/トレトク/i,domains:["kaitori-toretoku.jp","www.kaitori-toretoku.jp"]},{key:"amtaf",test:/AMTAF/i,account:"AMTAF_SHOP"}],
ir=/希望小売価格|メーカー希望|公式定価|定価|参考小売|retail|msrp|販売価格/i,hn=new Set(["review","unavailable","expired","superseded","availability_unconf\
irmed","rejected"]),Oi=540*60*1e3,Kt=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]+/g,"").trim();function nr(e){let t=Kt(e).replace(/[-_・]/g,"");
return["あり","有","有り","シュリンク有","シュリンク有り","シュリンクあり","シュリンク付き","シュリンク付"].includes(t)?"shrink":["なし","無",
"無し","シュリンク無","シュリンク無し","シュリンクなし"].includes(t)?"no-shrink":["テープあり","テープ有り","テープ付き","テープ付","テープ有"].
includes(t)?"tape":["テープなし","テープ無し","テープ無"].includes(t)?"no-tape":t}function mn(e){let t=Kt(e);return t.includes("スタートデッキ100")?/白箱|詰め合わせ|カートン|assortment|whitebox/.
test(t)?"starter-deck-100-white-box":"starter-deck-100-retail-single":""}function bt(e){let t=e?.buybackYen??e?.price;return!Number.isSafeInteger(t)||t<=0||e?.buybackYen!=null&&e?.
price!=null&&e.buybackYen!==e.price?null:t}function me(e){let t=String(e.sourceStore||e.source||"");if(ir.test(t))return null;let r=yn.find(n=>n.test.test(t));return!r||e.category===
"カード"&&!["cardrush","toretoku"].includes(r.key)?null:r}function or(e,t){if(!e||!t||!me({...e,category:t.category})||[e.source,e.sourceStore,e.basis,e.priceBasis,e.priceKind,e.
quoteType].some(i=>ir.test(String(i||"")))||!e.category||String(e.category)!==String(t.category)||e.lotId&&String(e.lotId)!==String(t.id||""))return!1;let r=Kt(e.productKey||e.product),
n=Kt(t.productKey||t.product);if(!r||!n||r!==n)return!1;let s=mn(t.productKey||t.product);if(s&&e.productIdentity!==s)return!1;let o=Kt(e.unit||e.salesUnit),a={BOX:["box","box単品"],
パック:["pack","パック"],カード:["card","カード"],カートン:["case","carton","カートン"]}[t.category];if(!a||!a.includes(o))return!1;if(e.condition===void 0||e.condition===
null||String(e.condition).trim()===""){if(t.condition)return!1}else if(nr(e.condition)!==nr(t.condition))return!1;return bt(e)!==null}function ct(e){if(!e)return null;let t=String(
e),r=/^\d{4}-\d{2}-\d{2}$/.test(t)?Date.parse(t+"T00:00:00+09:00"):Date.parse(t);return Number.isFinite(r)?r:null}function Mt(e,t){let r=String(e.postUrl||e.sourceUrl||"");if(r.length>
2048||/[^\x21-\x7e]|[\\<>"`]|%(?![0-9a-fA-F]{2})/.test(r))return"";let n=/^https:\/\/([a-z0-9.-]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i.exec(r);if(!n)return"";let[,s,o,a="",i=""]=n,l=s.toLowerCase(),
u=o||"/";if(t.account){if(!["x.com","twitter.com","www.x.com","www.twitter.com"].includes(l))return"";let c=/^\/([A-Za-z0-9_]+)\/status\/([0-9]+)\/?$/.exec(u);return!c||c[1].toLowerCase()!==
t.account.toLowerCase()?"":"https://x.com/"+t.account.toLowerCase()+"/status/"+c[2]}return!t.domains?.includes(l)||/(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(u)?"":"https://"+l+u+a+i}
function bn(e,t,r){if(e.fresh===!1||hn.has(String(e.status||"").toLowerCase())||String(e.status||"").toLowerCase()!=="verified"||e.quoteType==="pickup_limited"&&e.availabilityConfirmed!==
!0||!Mt(e,t)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(String(e.postedAt||"")))return!1;let s=ct(e.postedAt);if(s===null||s>r+600*1e3)return!1;
let o=ct(e.validUntil);if(e.validUntil){if(o===null)return!1;let a=/^\d{4}-\d{2}-\d{2}$/.test(String(e.validUntil))?o+1440*60*1e3-1:o;if(r>a)return!1}else if(r-s>1440*60*1e3)return!1;
return!0}function Ut(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r));if(!Number.isFinite(n))return[];let s=new Map;for(let a of Array.isArray(e)?e:[]){if(!or(
a,t))continue;let i=me({...a,category:t.category});if(!i||!Mt(a,i)||!["verified","expired","superseded","unavailable"].includes(String(a.status||"").toLowerCase()))continue;let l=String(
a.postedAt||"");!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(l)||ct(l)===null||ct(l)>n+600*1e3||(s.has(i.key)||s.set(i.key,[]),s.get(i.key).push(
{quote:a,shop:i,postedAtMs:ct(l)}))}let o=[];for(let a of s.values()){a.sort((u,c)=>c.postedAtMs-u.postedAtMs);let i=a[0]?.postedAtMs,l=a.filter(u=>u.postedAtMs===i);l.some(u=>bt(u.
quote)!==bt(l[0].quote)||u.quote.status!==l[0].quote.status||Mt(u.quote,u.shop)!==Mt(l[0].quote,l[0].shop))||bn(l[0].quote,l[0].shop,n)&&o.push(l[0].quote)}return o.sort((a,i)=>bt(
i)-bt(a)||String(i.postedAt).localeCompare(String(a.postedAt)))}function Gt(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r)),s=(Array.isArray(e)?e:[]).filter(
l=>or(l,t));if(!s.length||!Number.isFinite(n))return{status:"missing",quote:null,price:null};let o=Ut(s,t,r);if(o.length)return{status:"current",quote:o[0],price:bt(o[0])};let a=s.
filter(l=>["verified","superseded","expired"].includes(String(l.status||"").toLowerCase())&&!!te(l)&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(
String(l.postedAt||""))&&ct(l.postedAt)!==null);a.sort((l,u)=>(ct(u.postedAt||u.quotedAt||u.checkedAt)||0)-(ct(l.postedAt||l.quotedAt||l.checkedAt)||0));let i=a[0]||null;return{status:i?
"stale":"missing",quote:i,price:i?bt(i):null}}function te(e){let t=me(e||{});return t?Mt(e,t):""}function sr(e){return String(e?.postedAt||e?.quotedAt||e?.checkedAt||"").slice(0,10)}var cr={mimi_kaitori:"買取ミミ",cardshop_allium:"アリウム",amtaf_shop:"AMTAF"},be=e=>String(e||"").normalize("NFKC").trim(),Ct=e=>be(e).toLowerCase().replace(/\s+/g,""),ee=e=>e.
toLocaleString("ja-JP")+"円",ar=e=>new Date(e+324e5).toISOString().slice(0,19)+"+09:00",_t=e=>JSON.stringify([Ct(e.productKey||e.product),e.condition,e.sourceStore]),re=e=>e.origin===
"daily-box",vn=e=>e==="シュリンクなし"?"なし":e;function lr(e,t,r=Date.now()){let n=new Map(e.marketQuotes.filter(re).map(o=>[_t(o),o])),s=0;for(let o of t.trim().split(/\r?\n/)){
let a=o.split("|").map(be),[i,l,u,c,f=""]=a,p=/^https:\/\/x\.com\/(mimi_kaitori|cardshop_allium|AMTAF_SHOP)\/status\/(\d{19})$/i.exec(c);if(!p||!i||i.length>180||a.length>5||!["あり",
"なし","テープ付き","テープなし","未開封","対象外"].includes(l)||!/^\d{1,7}$/.test(u)||+u<1||!["","限定","終了","当日"].includes(f))throw Error("行の形式や出典を確認し\
てください");if(/カートン|carton|ケース販売/i.test(i))throw Error("BOX単価を確認してください");let g=Math.floor(Number(p[2])/4194304)+1288834974657,y=ar(g);
if(g>r+6e4||r-g>7*864e5)throw Error("投稿日時が対象外です");let b={origin:"daily-box",product:i,category:"BOX",condition:l,unit:"box",sourceStore:cr[p[1].toLowerCase()],postUrl:c,
postedAt:y,price:+u,status:f==="終了"?"unavailable":"verified"};if(f==="限定"&&(b.quoteType="pickup_limited"),(f==="当日"||f==="限定")&&(b.validUntil=y.slice(0,10)),/スタートデッキ100/.
test(i)){if(/白箱|詰め合わせ|カートン|assortment|whitebox/i.test(i))throw Error("デッキ単品と外箱を確認してください");b.productIdentity="starter-deck-10\
0-retail-single"}let v=n.get(_t(b));if(!(v&&v.postedAt>y)){if(f!=="終了"&&[...n.values()].some(w=>Ct(w.product)===Ct(i)&&w.condition===l&&w.status==="verified"&&!w.quoteType&&+u>=
4*w.price))throw Error("単価が大幅に上昇しています。カートン価格を確認してください");if(v&&v.postedAt===y){if(JSON.stringify(v)===JSON.stringify(b))continue;
if(f!=="終了")throw Error("同時刻の価格が競合しています")}n.set(_t(b),b),s++}}return s&&(e.marketQuotes=e.marketQuotes.filter(o=>!re(o)).concat([...n.values()].filter(
o=>r-Date.parse(o.postedAt)<8*864e5)),e.automation.boxChecked=ar(r).slice(0,16).replace("T"," ")),s}function ur(e,t,r){let n=new Map,s=(f,p)=>{let g=vn(f.condition),y=JSON.stringify(
[Ct(f.productKey||f.product),g]);n.has(y)||n.set(y,{...f,condition:g,quantity:0}),n.get(y).quantity+=p};for(let f of e.inventoryLots)f.category==="BOX"&&f.quantity>0&&s(f,f.quantity);
let o=e.marketQuotes,a=0,i=0,l=0,u=[...n.values()].map(f=>{let p=Gt(o,f,r),g=Ut(o,f,r);i+=f.quantity,p.status==="current"&&(a+=f.quantity*p.price,l+=f.quantity);let y=Object.values(
cr).map(b=>{let v=g.find(m=>m.sourceStore===b)||o.find(m=>re(m)&&_t(m)===_t({...f,sourceStore:b}));if(!v||!re(v))return"<div>"+b+"<br>—</div>";let h=g.includes(v)?"":v.status==="\
unavailable"?"終了":v.quoteType==="pickup_limited"?"限定・除外":"期限外";return"<div>"+b+"<br><b>"+ee(v.price)+'</b><br><a target="_blank" rel="noopener noreferrer" href=\
"'+t(v.postUrl)+'">'+t(v.postedAt.slice(5,10))+"</a> "+h+"</div>"}).join("");return"<article><b>"+t(f.product)+" · "+t(f.condition||"状態未設定")+"</b><p>"+(f.quantity?f.quantity+
"点":"参考のみ")+(p.status==="current"?" · 最高 "+ee(p.price)+(f.quantity?" · 小計 "+ee(f.quantity*p.price):""):" · 評価対象外")+'</p><div class="prices">'+y+"</di\
v></article>"}).join(""),c=e.automation.openingBoxes||e.inventoryLots.length||e.transactions.length?"":'<details><summary>初回のみ · BOX現物登録</summary><form id="opening-form"><label>現在庫\
データ<textarea required rows="5" name="boxes" placeholder="商品名|状態|点数|原価単価|照合元|取得日"></textarea></label><button class="btn">現在庫を一度だけ登録</button></form></details>';
return'<section class="panel"  id="box-prices"><h2>BOXの参考評価額</h2><strong>'+(l?ee(a):"未算定")+"</strong> · "+l+"/"+i+'点<p class="minor">最終更新 '+t(e.automation.
boxChecked||"未更新")+"<br>同じ状態の最高額を資産に反映。通常24時間有効。数量限定・期限外は除外。</p><details><summary>3店舗の買取価格を見る</summary>"+
u+'<details><summary>価格データを更新</summary><form id="price-form"><label>買取価格データ<textarea name="prices" maxlength="7200" required rows="4" placeholder="商品名|状態|円単価|X投稿URL"></textarea></l\
abel><button class="btn">価格を反映</button></form></details></details>'+c+"</section>"}function pr(e,t,r){if(e.automation.openingBoxes||e.inventoryLots.length||e.transactions.
length||e.automation.pending?.length)return 0;let n=new Set,s=t.trim().split(/\r?\n/).map((o,a)=>{let i=o.split("|").map(be),[l,u,c,f="",p="",g=""]=i;if(f&&!/^\d{1,8}$/.test(f)||p.
length>100||g&&(!/^20\d\d-\d\d-\d\d$/.test(g)||new Date(g).toISOString().slice(0,10)!==g||g>r))throw Error("invalid source");let y=p?"ref:"+Ct(p):JSON.stringify([Ct(l),u]);if(i.length<
3||i.length>6||!l||l.length>160||n.has(y)||!["あり","なし","未開封","テープ付き","テープなし","対象外"].includes(u)||!/^\d{1,4}$/.test(c)||!+c)throw Error("inva\
lid opening");return n.add(y),{id:"opening-box-"+a,category:"BOX",product:l,productKey:l,quantity:+c,condition:u,unitCost:f?+f:null,openingRef:p,acquiredAt:g,source:"owner-opening"}});
return e.inventoryLots=s,e.automation.openingBoxes={date:r},e.revision++,s.reduce((o,a)=>o+a.quantity,0)}var wn=new Set(["BOX","パック","カード"]),Sn=new Set(["あり","なし","テープ付き","テープなし","シュリンクなし","対象外","未開封",""]);var xn=e=>Number(e?.quantity)||0;function ve(){return{schemaVersion:2,revision:0,lastMutationId:"",transactions:[],inventoryLots:[],lotteries:[],marketQuotes:[],auditLog:[],automation:{health:{}}}}function vt(e){if(!e||e.schemaVersion!==2)throw new Error("schemaVersion=2 が必要です");(!e.automation||typeof e.automation!="object")&&(e.automation={health:{}});for(let n of[
"transactions","inventoryLots","lotteries","marketQuotes","auditLog"])if(!Array.isArray(e[n]))throw new Error(n+" が配列ではありません");let t=new Set,r=new Set;for(let n of e.
transactions){if(!n.id||t.has(n.id))throw new Error("transactionId が重複または未設定です");t.add(n.id)}for(let n of e.inventoryLots){if(!n.id||r.has(n.id))throw new Error(
"inventory lot id が重複または未設定です");if(r.add(n.id),xn(n)<=0)throw new Error("在庫数量は正数のみです");if(!wn.has(n.category))throw new Error("在庫カテゴリが不正\
です");if(n.category==="BOX"&&!Sn.has(String(n.condition||"")))throw new Error("BOX condition が不正です")}return!0}var dr=typeof Intl=="object"?new Intl.NumberFormat("ja-JP",{style:"currency",currency:"JPY",maximumFractionDigits:0}):null;function x(e){return String(e??"").replace(/[&<>"']/g,t=>({
"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function B(e){let t=Number(e);return Number.isFinite(t)?t:0}function tt(e){return e!==""&&e!==null&&e!==void 0&&Number.
isFinite(Number(e))}function Q(e){if(dr)return dr.format(B(e));let t=B(e);return(t<0?"-":"")+"￥"+String(Math.round(Math.abs(t))).replace(/\B(?=(\d{3})+(?!\d))/g,",")}function fr(e){
let t=String(e||"").slice(0,10);return/^\d{4}-\d{2}-\d{2}$/.test(t)?t:""}function we(e){return["BOX","パック","カード"].includes(e.category)?e.category:"その他"}var Ft="結果\
発表",kn=/^20\d{2}-(0[1-9]|1[0-2])$/,ne=new Set(["当選","落選","購入済"]);function et(e){let t=String(e||"");if(!/^20\d{2}-\d{2}-\d{2}$/.test(t))return"";let r=new Date(t+
"T00:00:00Z");return Number.isFinite(+r)&&r.toISOString().slice(0,10)===t?t:""}function En(e){let t=[];for(let r of e){if(!r||typeof r!="object")continue;let n=String(r.title||r.product||
"品名未登録"),s=String(r.store||"").trim(),o=String(r.status||"").trim(),a=et(r.resultDate),i=Array.isArray(r.resultDates)?r.resultDates.map(y=>et(typeof y=="string"?y:y?.date)):
[],l=a&&ne.has(o)?[a]:[...new Set([a,...i].filter(Boolean))].sort(),u=et(r.deadline);u&&t.push({date:u,kind:"応募締切",label:n,store:s,status:o});let c=r.receiptStatus==="受取済み"&&
o!=="落選",f=c?et(r.receivedDate):"",p=o==="落選"||c?"":et(r.receiveDeadline),g=l[l.length-1];for(let y of l)t.push({date:y,kind:Ft,label:n,store:s,status:o,pickupDeadline:y===
g?p:"",received:c,receivedDate:f,...r.source==="livepocket"&&r.receiptStatus==="未受取"?{pickupId:r.id}:{},source:r.source,purchaseDeadline:o!=="落選"&&!c?et(r.purchaseDeadline):
"",announcementEnd:o==="応募済"||r.source==="livepocket"?et(r.resultDateEnd):"",announcementOpenEnded:(o==="応募済"||r.source==="livepocket")&&r.resultDateOpenEnded==="yes",saleStart:o!==
"落選"&&!c?et(r.saleStart):"",saleEnd:o!=="落選"&&!c?et(r.saleEnd):""});p&&r.source!=="livepocket"&&!l.length&&t.push({date:p,kind:"受取期限（発表日未登録）",label:n,
store:s,status:o})}return t.sort((r,n)=>r.date.localeCompare(n.date)||r.kind.localeCompare(n.kind))}var Dn=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{12,200}\/(?:exec|dev)$/;
function On(e){return typeof e=="string"&&Dn.test(e)}function Xt(e,t,r="",n="calendar"){return e+"?view=calendar&amp;month="+x(t)+(r?"&amp;date="+x(r):"")+"#"+n}function Nn(e,t,r,n,s,o){
let i=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(e)?e:r.slice(0,7),[l,u]=i.split("-").map(Number),f=new Date(Date.UTC(l,u-1,1)).getUTCDay(),p=new Date(Date.UTC(l,u,0)).getUTCDate(),g=new Map;
for(let w of t)g.set(w.date,(g.get(w.date)||0)+1);let y=[];for(let w=0;w<Math.ceil((f+p)/7)*7;w++){let h=w-f+1;if(h<1||h>p){y.push('<span class="day muted"></span>');continue}let m=i+
"-"+String(h).padStart(2,"0"),S=g.get(m)||0,E=t.filter(I=>I.date===m&&I.kind===Ft),C=["当選","落選"].map(I=>{let q=E.filter(D=>D.status===I).length;return q?'<b class="day-resu\
lt" data-result="'+I+'">'+(S===1?I:I[0]+q)+"</b>":""}).join(""),N=m.replace(/-/g,"/")+(S?" 予定"+S+"件":" 予定なし");y.push('<a class="day'+(r===m?" is-today":"")+(n===m?" i\
s-selected":"")+'" href="'+Xt(s,i,m,"event-list")+'"'+o+' aria-label="'+x(N)+'"'+(n===m?' aria-current="date"':"")+"><span>"+h+"</span>"+(S?"<small>"+(S>9?"9+":S)+"件</small>":"")+
C+"</a>")}let b=new Date(Date.UTC(l,u-2,1)).toISOString().slice(0,7),v=new Date(Date.UTC(l,u,1)).toISOString().slice(0,7);return'<div class="calendar-head"><a aria-label="前月" href=\
"'+Xt(s,b)+'"'+o+">‹</a><strong>"+x(l)+"年"+x(u)+'月</strong><a aria-label="翌月" href="'+Xt(s,v)+'"'+o+'>›</a></div><div class="calendar-grid">'+["日","月","火","水","\
木","金","土"].map((w,h)=>'<span class="weekday w'+h+'">'+w+"</span>").join("")+y.join("")+"</div>"}function Cn(e,t,r=[],n=[]){let s=B(e.quantity),o=we(e),a=String(e.product||e.
productKey||"商品名未設定"),i=/スタートデッキ100/.test(a)&&!/白箱|詰め合わせ|カートン/i.test(a)?a+"（単品パッケージ）":a,l=t.status==="current",c=n.
reduce((m,S)=>!m||S.price>m.price?S:m,null)?.price??null,f=l?Q(t.price)+"（出典確認済み）":c!==null?Q(c)+"（参考価格）":"買取相場未取得",p=l&&t.quote?String(t.
quote.sourceStore||t.quote.source||""):"",g=l?sr(t.quote):"",y=l?te(t.quote):"",b=l?"出典確認済みの買取価格":c!==null?"参考価格・出典未確認（買取保証なし）":
"買取相場確認待ち",v=p?" · "+x(p)+(g?" ("+x(g)+")":""):"",w=y?' <a class="quote-link" href="'+x(y)+'" target="_blank" rel="noopener noreferrer">元投稿</a>':"",h=r.length?
'<div class="shop-offers" aria-label="店舗別の有効な参考買取価格">'+r.slice(0,4).map(m=>{let S=te(m),E=x(m.sourceStore||m.source||"店舗"),C=x(Q(m.buybackYen??m.price)),
N=S?' <a href="'+x(S)+'" target="_blank" rel="noopener noreferrer">出典</a>':"";return'<span class="shop-offer">'+E+" "+C+N+"</span>"}).join("")+"</div>":"";return'<div class="st\
ock-row"><div class="stock-main"><div class="stock-name">'+x(i)+'</div><div class="stock-meta"><span class="pill">'+x(o)+"</span>"+(e.condition?"<span>"+x(e.condition)+"</span>":"")+
(e.set?"<span>"+x(e.set)+"</span>":"")+(e.acquiredAt?"<span>"+x(fr(e.acquiredAt))+"</span>":"")+"</div>"+h+'</div><div class="stock-money"><b>'+x(s)+"点</b><span>"+x(f)+" / 点</spa\
n><small>"+b+v+w+(tt(e.unitCost)?" · 原価 "+x(Q(e.unitCost)):" · 原価未設定")+"</small></div></div>"}function gr(e,t,r="",n=new Date,s="all",o="",{reporting:a=!1,calendarOnly:i=!1,
selectedDate:l="",webAppUrl:u=""}={}){if(u&&!On(u))throw new Error("invalid scratch web app URL");let c=u?x(u):"/app",f=u?' target="_top"':"",p=u?"非公開試作 · 模擬データのみ":
"Toreca Vault staging";if(!e||Number(e.schemaVersion)!==2)throw new Error("invalid snapshot");let g=Array.isArray(e.inventoryLots)?e.inventoryLots.filter(d=>B(d?.quantity)>0):[],y=Array.
isArray(e.transactions)?e.transactions:[],b=Array.isArray(e.lotteries)?e.lotteries:[],v=Array.isArray(e.marketQuotes)?e.marketQuotes:[],w=0,h=0,m=0,S=0,E=0,C=0,N=0,I=0,q=0,D=0,A=0,
T=0,P=new Map,$={BOX:0,パック:0,カード:0},W=new Map,dt=new Map;for(let d of g){let O=B(d.quantity),L=we(d);$[L]=($[L]||0)+O,tt(d.unitCost)?w+=B(d.unitCost)*O:q+=O;let M=Gt(v,
d,n);W.set(d,M),dt.set(d,Ut(v,d,n));let J=Qt(v,d,n);P.set(d,J);let V=J.length?Math.max(...J.map(jt=>jt.price)):null;V!==null&&(A+=V*O,T+=O);let Z=null;M.status==="current"?(Z=M.price,
h+=M.price*O,m+=M.price*O,S+=O):V!==null?(Z=V,h+=Z*O):I+=O,Z!==null&&(N+=O,tt(d.unitCost)&&(E+=Z*O,C+=B(d.unitCost)*O,D+=O))}let ft=y.filter(d=>d.type==="sale"),X=d=>tt(d.acquisitionCost)&&
tt(d.fee)&&tt(d.price),ae=ft.filter(X),Jr=ft.reduce((d,O)=>d+(tt(O.total)?B(O.total):B(O.price)*B(O.quantity)),0),Yr=ae.reduce((d,O)=>d+B(O.price)*B(O.quantity)-B(O.fee)-B(O.acquisitionCost),
0),$t=g.reduce((d,O)=>d+B(O.quantity),0),Vr=N<$t,kt=new Date(n.getTime()+9*36e5).toISOString().slice(0,10),ce=et(l),gt=kn.test(r)?r:ce.slice(0,7)||kt.slice(0,7),yt=ce.startsWith(gt+
"-")?ce:"",le=En(b).filter(d=>d.date.startsWith(gt+"-")),Ce=yt?le.filter(d=>d.date===yt):le,Ie=["all","purchase","sale","opening","inventory-count"],Et=Ie.includes(s)?s:"all",Te=[...y].
sort((d,O)=>String(O.date||"").localeCompare(String(d.date||""))||String(O.id||"").localeCompare(String(d.id||""))),ue=Et==="all"?Te.slice(0,12):Te.filter(d=>d.type===Et),pe=Object.
fromEntries(Ie.map(d=>[d,d==="all"?y.length:y.filter(O=>O.type===d).length])),Hr='<nav class="history-filters" aria-label="取引履歴の絞り込み">'+[["all","すべて"],["pur\
chase","購入"],["sale","売却"],["opening","開封"],["inventory-count","棚卸"]].map(([d,O])=>'<a class="history-filter'+(Et===d?" selected":"")+'" href="'+c+"?month="+gt+(u?"\
&amp;type=":"&type=")+d+'#history"'+f+(Et===d?' aria-current="page"':"")+">"+O+" "+pe[d]+"</a>").join("")+"</nav>",Qr=Et==="all"?pe.all+"件中 直近"+ue.length+"件":pe[Et]+"件すべて",
ht=(d,O,L)=>'<div class="metric"><div>'+x(d)+"</div><strong>"+x(O)+"</strong><small>"+x(L)+"</small></div>",qe=[...g].sort((d,O)=>String(O.acquiredAt||"").localeCompare(String(d.acquiredAt||
""))),Ae=[["BOX","BOX"],["パック","パック"],["カード","カード"]].map(([d,O])=>{let L=qe.filter(J=>we(J)===d),M=L.reduce((J,V)=>J+B(V.quantity),0);return{key:d,label:O,items:L,
amount:M}}),Wr='<nav class="stock-filters" aria-label="在庫カテゴリー">'+Ae.map(d=>'<a href="#stock-'+(d.key==="BOX"?"box":d.key==="パック"?"pack":"card")+'" class="stock\
-filter">'+x(d.label)+" "+x(d.amount)+"点</a>").join("")+"</nav>",Zr=d=>{let O=new Map;for(let L of d){let M=String(L.product||L.productKey||"商品名未設定"),J=String(L.condition||
"").replace(/^シュリンク/,""),V=JSON.stringify([M.normalize("NFKC").toLowerCase().replace(/\s+/g,""),J,L.set||""]),Z=O.get(V)||{product:M,condition:J,set:L.set,quantity:0};Z.quantity+=
B(L.quantity),O.set(V,Z)}return"<details><summary>世帯合計（商品・状態別）</summary>"+[...O.values()].map(L=>"<p>"+x([L.product,L.set,L.condition].filter(Boolean).join(
" · "))+"　<strong>"+x(L.quantity)+"点</strong></p>").join("")+"</details>"},Gr=Ae.map(d=>'<section class="stock-category" id="stock-'+(d.key==="BOX"?"box":d.key==="パック"?"\
pack":"card")+'"><h3>'+x(d.label)+"<small>"+x(d.amount)+"点 · "+x(d.items.length)+"ロット</small></h3>"+(d.items.length?Zr(d.items)+d.items.map(L=>Cn(L,W.get(L),dt.get(L),P.get(
L))).join(""):'<p class="empty">このカテゴリーの在庫はありません。</p>')+"</section>").join(""),Le=(d,O)=>a&&O==="当選"&&/^livepocket-[a-f0-9]{64}$/.test(d)?'<sm\
all><a href="/app/report?pickup='+d+'">受取を報告 · '+d.slice(-6)+"</a></small>":"",Pe=d=>{let L=d.kind===Ft?d.received?"受取済み"+(d.receivedDate?" "+d.receivedDate.replace(
/-/g,"/"):"（日付未確認）"):ne.has(d.status)?d.status:d.status==="応募前"?"応募前":d.source==="livepocket"?"応募済・結果未確認":d.date>=kt?"発表予定":"結果未\
確認":"";return'<div class="event"><time class="event-date" datetime="'+x(d.date)+'">'+x(d.date.slice(5).replace("-","/"))+'</time><span class="event-kind">'+x(d.kind)+'</span><s\
pan class="event-description">'+x(d.label)+"<small>"+x(d.store||"店舗未登録")+"</small>"+(L?'<small data-result="'+x(d.status)+'" class="event-status">'+(d.received&&d.status===
"当選"?"当選 · ":"")+x(L)+"</small>":"")+(d.announcementEnd||d.announcementOpenEnded?"<small>発表期間 "+x(d.date.slice(5).replace("-","/"))+"〜"+(d.announcementEnd?x(d.announcementEnd.
slice(5).replace("-","/")):"（終了日未定）")+"</small>":"")+(d.saleStart&&d.saleEnd?"<small>"+(d.status==="当選"?"販売期間 ":"当選時の販売期間 ")+x(d.saleStart.
slice(5).replace("-","/"))+(d.saleStart!==d.saleEnd?"〜"+x(d.saleEnd.slice(5).replace("-","/")):"")+"</small>":"")+(d.purchaseDeadline?"<small>購入期限 "+x(d.purchaseDeadline)+
"</small>":"")+(d.pickupDeadline?'<small class="event-pickup">'+(ne.has(d.status)?"受取期限 ":"当選時の受取期限 ")+'<time datetime="'+x(d.pickupDeadline)+'">'+x(d.pickupDeadline.
replace(/-/g,"/"))+"</time></small>":"")+Le(d.pickupId,d.status)+"</span></div>"},de=Ce.filter(d=>d.kind===Ft),$e=Ce.filter(d=>d.kind!==Ft),je=d=>(d.date>=kt||d.announcementEnd>=kt||
d.announcementOpenEnded)&&!ne.has(d.status)&&d.status!=="応募前",Be=yt?[]:b.filter(d=>d.source==="livepocket"&&!et(d.resultDate)),tn=de.filter(je),en=de.filter(d=>!je(d)),Re=(d,O)=>O.
length?'<h4 class="event-group">'+x(d)+"</h4>"+O.map(Pe).join(""):"",ze='<section class="panel" id="calendar"><div class="panel-top"><h2>予定カレンダー</h2><span class="minor">発表日・受取期限</s\
pan></div>'+Nn(gt,le,kt,yt,c,f)+'<div id="event-list" class="event-list"><h2>'+x(yt?yt.replace(/-/g,"/"):gt)+" の予定</h2>"+(yt?'<a class="minor calendar-all" href="'+Xt(c,gt,"",
"event-list")+'"'+f+">月全体の予定を見る</a>":"")+"<h3>抽選結果の発表日</h3>"+(de.length?Re("これから発表",tn)+Re("結果確認・過去の発表",en):'<p cl\
ass="empty">発表日が登録された抽選はありません。</p>')+(Be.length?'<h4 class="event-group">発表日未定</h4>'+Be.map(d=>'<p class="event-description">'+x(d.title)+
"<small>"+x(d.store)+'</small><small data-result="'+x(d.status)+'" class="event-status">'+x(d.status)+(d.announcementHint?" · "+x(d.announcementHint):"")+"</small>"+(d.receiptStatus===
"受取済み"?"<small>受取済み "+x(d.receivedDate)+"</small>":d.source==="livepocket"&&d.receiptStatus==="未受取"?Le(d.id,d.status):"")+(d.notifiedDate?"<small>結果通知 "+
x(d.notifiedDate)+"</small>":"")+(d.status==="落選"||d.receiptStatus==="受取済み"?"":(d.saleStart?"<small>販売期間 "+x(d.saleStart)+"〜"+x(d.saleEnd)+"</small>":"")+(d.purchaseDeadline?
"<small>購入期限 "+x(d.purchaseDeadline)+"</small>":"")+(d.receiveDeadline?"<small>受取期限 "+x(d.receiveDeadline)+"</small>":""))+"</p>").join(""):"")+'<h3 class="other-ev\
ents">応募締切・発表日未登録の受取期限</h3>'+($e.length?$e.map(Pe).join(""):'<p class="empty">登録された締切・期限はありません。</p>')+"</div></sec\
tion>",rn=ue.length?ue.map(d=>{let O=Array.isArray(d.breakdown)?d.breakdown.slice(0,8).map(V=>{let Z=String(V?.product||"").trim(),jt=Number(V?.amountYen);return Z&&Number.isSafeInteger(
jt)&&jt>=0?Z+" "+Q(jt):""}).filter(Boolean).join(" · "):"",L=d.type==="condition-change"?"シュリンク除去（未開封）":d.type==="sale"?"売却":d.type==="purchase"?"購入":
d.type==="opening"?"開封":"棚卸",M=d.type==="inventory-count"||d.type==="condition-change"?null:d.type==="sale"?B(d.price)*B(d.quantity)-B(d.fee):tt(d.total)?B(d.total):tt(d.price)?
B(d.price)*B(d.quantity):null,J=d.type==="sale"&&X(d)?M-B(d.acquisitionCost):null;return'<div class="history-row"><div><b>'+x(d.product||d.productKey||"取引")+"</b><small>"+x(fr(
d.date)||"日付未設定")+" · "+x(d.store||"")+"</small>"+(O?"<small>内訳: "+x(O)+"</small>":"")+'</div><div class="history-money"><span class="'+(d.type==="sale"?"positive":"")+
'">'+x(L)+(M===null?"":" · "+x(Q(M)))+"</span>"+(J!==null?"<small>確定利益 "+x(Q(J))+"</small>":d.type==="sale"?"<small>"+(tt(d.acquisitionCost)?"":"原価未確認 ")+(tt(d.fee)?
"":"費用未確認（売上額）")+"</small>":d.type==="purchase"&&M===null?"<small>原価未確認</small>":"")+"</div></div>"}).join(""):'<p class="empty">この種別の取引記録はありません。</p>',
Ke=typeof o=="string"&&/^[A-Za-z0-9_-]{20,120}$/.test(o)?o:"",fe=Ke?"https://docs.google.com/document/d/"+Ke:"",Me=fe?'<section class="panel" id="handover"><div class="panel-top"><\
h2>引き継ぎ</h2><span class="minor">Chat / Work 共通</span></div><p class="meta">共通正本はGoogle Docsに保存されています。更新後は、リンクを開くかダウンロードするとその時点の内容を取得できます。</p><div class="handover-actions"><a class=\
"btn" href="'+fe+'/edit" target="_blank" rel="noopener noreferrer">最新版を開く</a><a class="btn" href="'+fe+'/export?format=txt" target="_blank" rel="noopener noreferrer">引き\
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
<header><div class="brand"><span class="brand-mark">TV</span><span>Toreca Vault</span></div><span class="tag">STAGING · ${a?'<a href="/app/report">取引を報告</a>':"閲覧専用"}\
</span></header>
<main id="top">${i?ze:`<section class="intro"><div class="kicker">ASSET DASHBOARD</div><h1>資産ダッシュボード</h1>
<p class="meta">更新 ${x(kt)} · V2 revision ${x(t)}</p></section>
<div class="metrics">
${ht("在庫の参考評価額",N?Q(h):"未算定",N+"/"+$t+"点の参考価格を合算（未確認の参考価格を含む）"+(Vr?"・一部未取得":""))}
${ht("在庫原価",$t&&q===$t?"未確認":Q(w),q?"原価不明 "+q+"点":"既知の取得原価合計")}
${ht("参考評価差額",D?Q(E-C):"未算定","在庫の参考価格と原価を比較（原価不明・相場未取得分は除外）")}
${ht("確定売却益",ft.length&&!ae.length?"未確定":Q(Yr),ae.length+"/"+ft.length+"件の原価・費用確認済み売却")}
${ht("売上合計",Q(Jr),"費用控除前 · "+ft.length+"件")}
${ht("保有点数",$t+"点","BOX "+$.BOX+" / パック "+$.パック+" / カード "+$.カード)}
${ht("相場未取得",I+"点","古い買取提示額も未取得に含む")}
</div>
<div class="warning">${u?"この試作には模擬データだけを表示しています。":"この画面は新アプリのステージング環境です。本番V2とは独立しており、表示値はステージングの保存データに基づきます。在庫の参考評価には、出典確認済み価格と未確認の参考価格が\
含まれます。いずれも売却保証額ではありません。定価・購入原価は買取価格に代用していません。価格のない商品がある場合は総資産額ではありません。"}\
</div>
<section class="panel" id="inventory"><div class="panel-top"><h2>在庫一覧</h2><span class="minor">${g.length}ロット</span></div>
${qe.length?Wr+Gr:'<p class="empty">在庫がありません。</p>'}
</section>
${ze}
<section class="panel" id="history"><div class="panel-top"><h2>取引履歴</h2><span class="minor">${Qr}</span></div>${Hr}${rn}</section>
${Me}`}
<footer>${a?'<a href="/app/report">購入・受取・開封・売却を報告</a>':"読み取り専用 · "+p+" · データの登録・修正はできません"}</footer>
</main>
<nav class="bottom" aria-label="ページ内メニュー"><a href="${i||u?c:""}#top"${f}><span>⌂</span>資産</a><a href="${i||u?c:""}#inventory"${f}><span>▤</span>在庫</a><a href=\
"${Xt(c,gt)}"${f}><span>▦</span>予定</a><a href="${i||u?c:""}#history"${f}><span>↗</span>履歴</a>${Me&&!i?'<a href="#handover"><span>☷</span>引継ぎ</a>':""}</nav></bod\
y></html>`}var In=/^[A-Za-z0-9._:-]{1,120}$/;function yr(e){let t=e?.sourcePurchaseRequestId,r=e?.sourcePurchaseRequestIds;if(t==null&&r==null)return[];if(t!=null&&r!=null)throw new TypeError("pack opening must use one source\
 selector");let n=r??[t];if(!Array.isArray(n)||n.length<1||n.length>20||n.some(s=>typeof s!="string"||!In.test(s)))throw new TypeError("pack opening source IDs are invalid");if(new Set(
n).size!==n.length)throw new TypeError("pack opening source IDs are duplicated");if(n.includes(e.requestId))throw new TypeError("pack opening cannot reference itself");return n}var ie=new Set(["BOX","パック","カード"]),Tn=new Set(["応募前","応募済","当選","落選","購入済"]),j=e=>typeof structuredClone=="function"?structuredClone(e):JSON.
parse(JSON.stringify(e)),U=e=>Number(e?.quantity)||0,k=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]/g,""),ut=e=>{let t=String(e||"");if(!/^\d{4}-\d{2}-\d{2}$/.
test(t))return!1;let r=new Date(`${t}T00:00:00.000Z`);return!Number.isNaN(r.valueOf())&&r.toISOString().slice(0,10)===t};function qn(e){let t=String(e?.requestId||"").trim();if(!/^[A-Za-z0-9._:-]{1,120}$/.
test(t))throw new TypeError("requestId is missing or invalid");let r=String(e?.type||""),n=`chat:${r}:${t}`;return{requestId:t,type:r,mutationId:n}}function wt(e,t){return e.transactions.
some(r=>String(r.id||"")===t)}function F(e,t,r=[]){return e.revision=Number(e.revision||0)+1,e.lastMutationId=t,e.auditLog.push({mutationId:t,transactionIds:r,revision:e.revision}),
vt(e),e}function pt(e,t){return e.lastMutationId===t||e.auditLog.some(r=>r.mutationId===t)}function An(e){if(vt(j(e)),!Array.isArray(e.transactions)||!Array.isArray(e.inventoryLots)||
!Array.isArray(e.lotteries))throw new TypeError("V2 collections are not initialized")}function oe(e,t,r){if(t.reduce((i,l)=>i+U(l),0)<r)throw new Error("insufficient inventory");t.
sort((i,l)=>String(i.acquiredAt||"").localeCompare(String(l.acquiredAt||""))||String(i.id||"").localeCompare(String(l.id||"")));let s=r,o=0,a=!1;for(let i of t){if(!s)break;let l=Math.
min(U(i),s),u=i.unitCost;u==null||u===""||!Number.isFinite(Number(u))?a=!0:o+=l*Number(u),i.quantity=U(i)-l,s-=l}return e.inventoryLots=e.inventoryLots.filter(i=>U(i)>0),a?null:o}function K(e,t="\
date"){let r=String(e[t]||"");if(!ut(r))throw new TypeError(`${t} must be a valid YYYY-MM-DD date`);return r}function vr(e,t,r,n,s){let o=String(t.product||"").trim(),a=String(t.category||
"").trim(),i=String(t.condition||"").trim(),l=String(t.store||"").trim(),u=K(t),c=Number(t.quantity),f=t.unitCost??t.price,p=f==null||String(f).trim()===""?null:Number(f),g=String(
t.openingBoxProduct||"").trim(),y=String(t.cardSet||t.cardCode||"").trim();if(!o||!ie.has(a)||!Number.isSafeInteger(c)||c<=0)throw new TypeError("invalid purchase fields");if(p===null?
t.costUnknown!==!0:!Number.isFinite(p)||p<0)throw new TypeError("purchase unitCost must be explicit and non-negative");if(g&&(a!=="カード"||c!==1||!y))throw new TypeError("opene\
d-box card fields are incomplete");if(g&&p!==0)throw new TypeError("a single acquired from an opened box must have zero cost");let b=`chat-purchase-${r}`,v=`chat-opening-${r}`,w=`${b}\
-lot`,h=wt(e,b),m=wt(e,v),S=e.inventoryLots.some(P=>String(P.id||"")===w);if(h||S||g&&m){if(h&&S&&(g?m:!m)&&pt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("pa\
rtial duplicate purchase detected; manual review required")}let E=j(e),C=[],N="chat",I="",q=p;if(g){let P=k(g),$=E.inventoryLots.filter(X=>X.category==="BOX"&&U(X)>0&&k(X.productKey||
X.product)===P),W=String(t.openingBoxPurchaseRequestId||"").trim();W&&($=$.filter(X=>String(X.requestId||"")===W));let dt=String(t.openingBoxCondition||"").trim();if(dt&&($=$.filter(
X=>String(X.condition||"")===dt)),!$.length)throw new Error("opened box inventory was not found");if(!dt&&new Set($.map(X=>String(X.condition||""))).size>1)throw new Error("box con\
dition is ambiguous");let ft=oe(E,$,1);E.transactions.push({id:v,type:"opening",product:g,productKey:g,category:"BOX",condition:dt||String($[0]?.condition||""),quantity:1,price:0,total:0,
date:u,source:"chat",requestId:r,memo:`BOX開封｜${g}`,acquisitionCost:ft}),C.push(v),N="opening",I=`開封獲得｜${g}`,q=0}let D=q===null?null:q*c,A={id:b,type:"purchase",product:o,
productKey:o,category:a,condition:i,set:a==="カード"?y:"",quantity:c,price:q,total:D,date:u,store:l,source:N,requestId:r,memo:I},T={id:w,product:o,productKey:o,category:a,condition:i,
set:a==="カード"?y:"",quantity:c,unitCost:q,acquiredAt:u,store:l,source:N,sourceTransactionId:b,requestId:r,memo:I};if(Object.hasOwn(t,"pickupId")){let P=E.lotteries.filter(W=>W.
id===t.pickupId),$=P[0];if(!/^mobile:[a-f0-9]{64}$/.test(r)||!/^livepocket-[a-f0-9]{64}$/.test(t.pickupId)||P.length!==1||$.source!=="livepocket"||$.status!=="当選"||$.receiptStatus!==
"未受取"||k($.title)!==k(o)||k($.store)!==k(l)||g||t.separateReport||$.notifiedDate&&u<$.notifiedDate||u>new Date(s+324e5).toISOString().slice(0,10))throw Object.assign(new TypeError(
"invalid pickup target"),{reasonCode:"pickup-match"});Object.assign($,{status:"購入済",receiptStatus:"受取済み",receivedDate:u,updatedAt:new Date(s).toISOString()}),A.pickupId=
$.id}return E.transactions.push(A),E.inventoryLots.push(T),C.push(b),F(E,n,C),{state:E,duplicate:!1,mutationId:n,transactionIds:C}}function hr(e,t){let r=t.map(n=>[k(n.productKey||
n.product),Number(n.quantity)]).sort((n,s)=>n[0].localeCompare(s[0],"ja"));return JSON.stringify([e,r])}function Ln(e,t,r,n){let s=K(t);if(!Array.isArray(t.counts)||t.counts.length<
1||t.counts.length>100)throw new TypeError("inventory count must contain 1 to 100 products");let o=t.counts.map(p=>{let g=String(p?.product||"").trim(),y=String(p?.category||"パック").
trim(),b=Number(p?.quantity);if(!g||g.length>180||y!=="パック"||!Number.isSafeInteger(b)||b<0)throw new TypeError("inventory counts require a product, category パック, and a non-ne\
gative integer");return{product:g,productKey:k(g),category:y,quantity:b}});if(new Set(o.map(p=>p.productKey)).size!==o.length)throw new TypeError("inventory count contains duplicat\
e product names");let a=hr(s,o),i=e.transactions.find(p=>p.type==="inventory-count"&&String(p.date||"")===s&&Array.isArray(p.counts)&&hr(s,p.counts)===a);if(i)return{state:j(e),duplicate:!0,
mutationId:n,transactionIds:[i.id]};let l=`chat-inventory-count-${r}`;if(wt(e,l)||e.inventoryLots.some(p=>String(p.id||"").startsWith(`${l}-lot-`)))throw new Error("partial duplica\
te inventory count detected; manual review required");let u=j(e),c=[];o.forEach((p,g)=>{let y=u.inventoryLots.filter(w=>w.category==="パック"&&k(w.productKey||w.product)===p.productKey),
b=y.reduce((w,h)=>w+U(h),0),v=Math.abs(p.quantity-b);if(p.quantity<b){let w=[...y].sort((h,m)=>{let S=E=>E.unitCost!==null&&E.unitCost!==void 0&&E.unitCost!==""&&Number.isFinite(Number(
E.unitCost));return Number(S(h))-Number(S(m))||String(m.acquiredAt||"").localeCompare(String(h.acquiredAt||""))||String(m.id||"").localeCompare(String(h.id||""))});for(let h of w){
if(!v)break;let m=Math.min(U(h),v);h.quantity=U(h)-m,v-=m}u.inventoryLots=u.inventoryLots.filter(h=>U(h)>0)}else p.quantity>b&&u.inventoryLots.push({id:`${l}-lot-${g+1}`,product:p.
product,productKey:p.productKey,category:"パック",condition:"未開封",quantity:p.quantity-b,unitCost:null,acquiredAt:s,store:"現物棚卸",source:"owner-inventory-count",requestId:r,
memo:"オーナー報告の現物数で補正。取得原価は未確認。"});c.push({product:p.product,productKey:p.productKey,category:"パック",quantity:p.quantity,beforeQuantity:b,
delta:p.quantity-b})});let f=o.reduce((p,g)=>p+g.quantity,0);return u.transactions.push({id:l,type:"inventory-count",product:"現物棚卸",productKey:"現物棚卸",category:"パック",
condition:"未開封",quantity:f,price:null,total:null,date:s,store:"現物棚卸",source:"owner-report",requestId:r,counts:c,memo:String(t.memo||"オーナー報告を優先した現物数の確定。数量は報告数に合わせ、原価は推\
測しない。")}),F(u,n,[l]),{state:u,duplicate:!1,mutationId:n,transactionIds:[l]}}function Pn(e,t,r,n){let s=String(t.product||"").trim(),o=String(t.category||"").normalize("NF\
KC").trim(),a=o.toUpperCase()==="PACK"?"パック":o,i=String(t.condition||"").trim(),l=String(t.store||t.soldTo||"").trim(),u=K(t),c=Number(t.quantity),f=Number(t.unitPrice??t.price),
p=t.fee==null||String(t.fee).trim()===""?null:Number(t.fee);if(!s||!l||!ie.has(a)||!Number.isSafeInteger(c)||c<=0||!Number.isFinite(f)||f<=0||p!==null&&(!Number.isFinite(p)||p<0))throw new TypeError(
"invalid sale fields");let g=`chat-sale-${r}`;if(wt(e,g)){if(pt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("sale ID exists without its mutation record; manua\
l review required")}let y=k(s),b=e.inventoryLots.filter(N=>U(N)>0&&N.category===a&&k(N.productKey||N.product)===y),v=N=>a==="BOX"?String(N||"").replace(/^シュリンク/,""):String(
N||""),w=b.filter(N=>(!i||v(N.condition)===v(i))&&(!t.cardSet||k(N.set)===k(t.cardSet)));if(a==="カード"&&new Set(w.map(N=>k(N.set))).size>1)throw new Error("ambiguous card set");
if(i&&!w.length)throw new Error("sale inventory was not found");if(!i&&new Set(w.map(N=>v(N.condition))).size>1)throw new Error("inventory condition is ambiguous");if(!w.length)throw new Error(
"sale inventory was not found");let h=j(e),m=new Set(w.map(N=>N.id)),S=h.inventoryLots.filter(N=>m.has(N.id)),E=oe(h,S,c),C={id:g,type:"sale",product:s,productKey:s,category:a,condition:i||
String(S[0]?.condition||""),quantity:c,price:f,total:f*c,fee:p,date:u,store:l,soldTo:l,source:"chat",requestId:r,acquisitionCost:E};return h.transactions.push(C),F(h,n,[g]),{state:h,
duplicate:!1,mutationId:n,transactionIds:[g]}}function $n(e,t,r,n){let s=K(t),o=String(t.product||"").trim(),a=Number(t.quantity);if(!o||!Number.isSafeInteger(a)||a<=0)throw new TypeError(
"invalid shrink removal");let i=j(e),l=i.inventoryLots.filter(f=>f.category==="BOX"&&f.condition==="あり"&&k(f.productKey||f.product)===k(o)&&(!t.store||k(f.store)===k(t.store)));
if(l.length!==1)throw new Error("ambiguous or absent shrink source");let u=l[0];if(U(u)<a)throw new Error("insufficient inventory");U(u)===a?u.condition="なし":(u.quantity-=a,i.inventoryLots.
push({...u,id:"unwrapped-"+r,quantity:a,condition:"なし"}));let c="condition-"+r;return i.transactions.push({id:c,type:"condition-change",product:o,category:"BOX",quantity:a,date:s,
condition:"なし",store:u.store||"",requestId:r,source:"chat"}),F(i,n,[c]),{state:i,duplicate:!1,mutationId:n,transactionIds:[c]}}function jn(e,t,r,n){let s=String(t.product||"").
trim(),o=K(t),a=Number(t.quantity),i=String(t.condition||"").trim(),l=String(t.store||"").trim();if(!s||!Number.isSafeInteger(a)||a<=0)throw new TypeError("invalid box opening fiel\
ds");let u=`chat-opening-${r}`;if(wt(e,u)){if(pt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation record; manual review req\
uired")}let c=e.inventoryLots.filter(h=>U(h)>0&&h.category==="BOX"&&k(h.productKey||h.product)===k(s));if(i&&(c=c.filter(h=>String(h.condition||"").replace(/^シュリンク/,"")===
i.replace(/^シュリンク/,""))),l&&(c=c.filter(h=>k(h.store)===k(l))),!c.length)throw new Error("box inventory was not found");let f=Object.hasOwn(t,"sourceLots"),p=null;if(f){if(p=
t.sourceLots,!Array.isArray(p)||p.length<1||p.length>20||p.length!==a||!Number.isSafeInteger(t.expectedRevision)||t.expectedRevision<0)throw new TypeError("exact box source asserti\
ons and expectedRevision are required");if(e.revision!==t.expectedRevision){let E=new Error("box opening canonical revision changed");throw E.name="RevisionConflict",E}let h=new Set,
m=new Set,S=[];for(let E of p){let C=String(E?.lotId||"").trim(),N=String(E?.purchaseRequestId||"").trim(),I=String(E?.store||"").trim(),q=String(E?.acquiredAt||""),D=E?.unitCost;if(!C||
!N||!I||!ut(q)||!Number.isSafeInteger(D)||D<0||E.quantity!==1||h.has(C)||m.has(N))throw new TypeError("invalid or duplicated box source assertion");h.add(C),m.add(N);let A=c.find(P=>String(
P.id)===C);if(!A||String(A.requestId||"")!==N||String(A.sourceTransactionId||"")!==`chat-purchase-${N}`||String(A.store||"")!==I||String(A.acquiredAt||"")!==q||Number(A.unitCost)!==
D||U(A)!==1||q>o)throw new Error("exact box source lot not found or differs from expected evidence");let T=e.transactions.find(P=>P.id===A.sourceTransactionId);if(!T||T.type!=="pur\
chase"||T.category!=="BOX"||k(T.productKey||T.product)!==k(s)||String(T.requestId||"")!==N||String(T.store||"")!==I||String(T.date||"")!==q||Number(T.price)!==D||Number(T.quantity)<
1)throw new Error("source lot and original purchase transaction do not match");S.push(A)}c=S}else if(c.length!==1)throw new Error("box source lots are ambiguous; explicit sourceLot\
s and expectedRevision required");let g=j(e),y=new Set(c.map(h=>h.id)),b=g.inventoryLots.filter(h=>y.has(h.id)),v=oe(g,b,a),w={id:u,type:"opening",product:s,productKey:s,category:"\
BOX",condition:"開封済み",quantity:a,price:0,total:0,date:o,store:l,source:"chat",requestId:r,acquisitionCost:v,memo:String(t.memo||`BOX開封｜${s}`),...p?{sourceLotIds:p.map(
h=>h.lotId),sourcePurchaseRequestIds:p.map(h=>h.purchaseRequestId)}:{}};return g.transactions.push(w),F(g,n,[u]),{state:g,duplicate:!1,mutationId:n,transactionIds:[u]}}var Se=class extends Error{};
function mr(e){if(!Array.isArray(e)||e.length===0)return null;let t=[];for(let r of e){let n=k(r?.product),s=r?.amountYen;if(!n||!Number.isSafeInteger(s)||s<0)return null;t.push(JSON.
stringify([n,s]))}return JSON.stringify(t.sort())}function Bn(e,t,r,n){let s=String(t.product||"").trim(),o=String(t.category||"").trim(),a=String(t.store||t.soldTo||"").trim(),i=K(
t),l=Number(t.quantity??1),u=t.totalPrice??t.saleTotal,c=t.unitPrice??t.price,f=c==null?Number(u)/l:Number(c),p=u==null?Math.round(f*l):Number(u),g=t.fee==null||String(t.fee).trim()===
""?null:Number(t.fee),y=Array.isArray(t.breakdown)?t.breakdown.map(m=>({product:String(m?.product||"").trim(),amountYen:Number(m?.amountYen),quantity:m?.quantity==null?null:Number(
m.quantity)})):[];if(!s||!a||!ie.has(o)||!Number.isSafeInteger(l)||l<=0||!Number.isSafeInteger(p)||p<=0||!Number.isFinite(f)||f<=0||g!==null&&(!Number.isFinite(g)||g<0)||Math.round(
f*l)!==p||y.some(m=>!m.product||!Number.isSafeInteger(m.amountYen)||m.amountYen<0||m.quantity!==null&&(!Number.isSafeInteger(m.quantity)||m.quantity<=0))||y.length&&y.reduce((m,S)=>m+
S.amountYen,0)!==p)throw new TypeError("invalid aggregate sale fields");let b=`chat-sale-${r}`;if(wt(e,b)){if(pt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("\
sale ID exists without its mutation record; manual review required")}let v=mr(y);if(v&&e.transactions.some(m=>m.type==="sale"&&m.saleMode==="aggregate"&&m.date===i&&k(m.store||m.soldTo)===
k(a)&&m.total===p&&mr(m.breakdown)===v))throw new Se("matching aggregate sale requires review");let w=j(e),h={id:b,type:"sale",saleMode:"aggregate",product:s,productKey:k(s),category:o,
condition:String(t.condition||""),quantity:l,price:f,total:p,fee:g,date:i,store:a,soldTo:a,source:"chat",requestId:r,breakdown:y,inventoryEffect:"none",acquisitionCost:null,memo:String(
t.memo||"開封済みカードのまとめ売却｜在庫は開封時に減算済み")};return w.transactions.push(h),F(w,n,[b]),{state:w,duplicate:!1,mutationId:n,transactionIds:[
b]}}function Rn(e,t,r,n){let s=String(t.product||"").trim(),o=K(t),a=Number(t.quantity),i=String(t.store||"").trim();if(!s||!Number.isSafeInteger(a)||a<=0)throw new TypeError("inva\
lid pack opening fields");let l=`chat-opening-${r}`;if(wt(e,l)){if(pt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation reco\
rd; manual review required")}let u=e.inventoryLots.filter(v=>U(v)>0&&v.category==="パック"&&k(v.productKey||v.product)===k(s)),c=new Set(yr(t));if(c.size&&(u=u.filter(v=>c.has(String(
v.requestId||"")))),i&&(u=u.filter(v=>k(v.store)===k(i))),!u.length)throw new Error("pack inventory was not found");if(u.length>1&&!c.size)throw new Error("pack source lot is ambig\
uous; provide sourcePurchaseRequestId");let f=j(e),p=new Set(u.map(v=>v.id)),g=f.inventoryLots.filter(v=>p.has(v.id)),y=oe(f,g,a),b=i||String(g[0]?.store||"");return f.transactions.
push({id:l,type:"opening",product:s,productKey:s,category:"パック",condition:"開封済み",quantity:a,price:0,total:0,date:o,store:b,source:"chat",requestId:r,memo:String(t.memo||
"パック開封｜シングルは別途報告"),acquisitionCost:y,acquisitionCostBasis:"購入履歴のみ保持"}),F(f,n,[l]),{state:f,duplicate:!1,mutationId:n,transactionIds:[l]}}
function zn(e,t,r,n){let s=t.type==="lottery-result-exact",{livePocketKey:o,resultDate:a="",resultDateEnd:i="",resultDateOpenEnded:l="",saleStart:u="",saleEnd:c=""}=t,f=String(t.title||
"").trim(),p=String(t.store||"").trim(),g=s?"":K(t,"applicationDate");if(!/^lottery:v1:[a-f0-9]{64}$/.test(o)||!f||f.length>200||!p||p.length>120||!(s?["当選","落選"].includes(
t.status)&&ut(a):t.status==="応募済")||[a,i,u,c,t.receiveDeadline,t.purchaseDeadline].some(h=>h&&!ut(h))||!!u!=!!c||u>c||i&&(!a||i<a)||l&&(l!=="yes"||!a||i)||s&&(i||l))throw new TypeError(
"invalid LivePocket lottery evidence");let y=`livepocket-${o.slice(11)}`,b=j(e),v=b.lotteries.filter(h=>h.id===y);if(v.length>1)throw new Error("ambiguous LivePocket application");
let w=v[0];if(!w){if(b.lotteries.some(m=>!String(m.id||"").startsWith("livepocket-")&&k(m.store)===k(p)&&k(m.title||m.product)===k(f)&&(!m.resultDate||!a||s&&!m.applicationDate||String(
m.resultDate).slice(0,10)>=a&&String(m.resultDate).slice(0,10)<=(i||a))))throw Object.assign(new Error("possible preexisting LivePocket application"),{reasonCode:"ambiguous-target"});
w={id:y,title:f,store:p,source:"livepocket",status:"応募済",receiptStatus:"対象外",createdAt:new Date(n).toISOString()},b.lotteries.push(w)}if(w.source!=="livepocket"||k(w.title)!==
k(f)||k(w.store)!==k(p))throw Object.assign(new Error("conflicting LivePocket event details"),{reasonCode:"ambiguous-target"});if(s){if(["当選","落選"].includes(w.status)&&w.status!==
t.status||t.status==="落選"&&(w.status==="購入済"||w.receiptStatus==="受取済み"))throw Object.assign(new Error("conflicting LivePocket result"),{reasonCode:"invalid-transi\
tion"});w.status!=="購入済"&&w.receiptStatus!=="受取済み"&&(w.status=t.status,w.receiptStatus=t.status==="当選"?"未受取":"対象外"),w.notifiedDate=a,w.resultDate??(w.
resultDate="")}else w.applicationDate=g,Object.assign(w,{resultDate:a,resultDateEnd:i,resultDateOpenEnded:l}),t.announcementHint&&(w.announcementHint=t.announcementHint);for(let h of[
"saleStart","saleEnd","receiveDeadline","purchaseDeadline"])t[h]&&(s||!w[h])&&(w[h]=t[h]);return w.updatedAt=new Date(n).toISOString(),F(b,r,[]),{state:b,duplicate:!1,mutationId:r,
lotteryIds:[y]}}function Kn(e,t,r,n,s){let o=String(t.title||t.product||"").trim(),a=String(t.store||"").trim(),i=String(t.status||"応募済").trim(),l=K(t,"applicationDate");if(!o||
!a||!Tn.has(i)||!["応募前","応募済"].includes(i))throw new TypeError("invalid lottery application fields");for(let m of["deadline","resultDate","receiveDeadline"])if(t[m]&&!ut(
t[m]))throw new TypeError(`${m} must be a valid YYYY-MM-DD date`);let u=t.quantity==null||t.quantity===""?null:Number(t.quantity);if(u!==null&&(!Number.isSafeInteger(u)||u<=0))throw new TypeError(
"lottery quantity must be a positive integer");let c=t.unitPrice==null||t.unitPrice===""?null:Number(t.unitPrice),f=t.officialMsrpYen==null||t.officialMsrpYen===""?null:Number(t.officialMsrpYen);
if(c!==null&&(!Number.isSafeInteger(c)||c<0)||f!==null&&(!Number.isSafeInteger(f)||f<0))throw new TypeError("lottery reference prices must be non-negative integers");let p=t.expectedPurchaseTotal==
null||t.expectedPurchaseTotal===""?null:Number(t.expectedPurchaseTotal);if(p!==null&&(!Number.isSafeInteger(p)||p<0))throw new TypeError("lottery expectedPurchaseTotal must be a no\
n-negative integer");let g=String(t.officialProductUrl||"").trim();if(g&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(g)||g.length>1024))throw new TypeError("official product URL\
 must be HTTPS");let y=String(t.owner||"").trim();if(e.lotteries.some(m=>k(m.title)===k(o)&&k(m.store)===k(a)&&String(m.applicationDate||"")===l&&(!y||!String(m.owner||"").trim()||
k(m.owner)===k(y))&&(!String(t.deadline||"")||!String(m.deadline||"")||String(m.deadline)===String(t.deadline))))throw new Error("lottery application may already exist; manual revi\
ew required");let v=`chat-lottery-${r}`,w=e.lotteries.filter(m=>String(m.id||"")===v);if(w.length){if(w.length===1&&pt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error(
"lottery ID exists without its mutation record; manual review required")}let h=j(e);return h.lotteries.push({id:v,title:o,store:a,status:i,deadline:String(t.deadline||""),resultDate:String(
t.resultDate||""),receiveDeadline:String(t.receiveDeadline||""),receiptStatus:i==="当選"?"未受取":i==="購入済"?"受取済み":"対象外",receivedDate:"",memo:String(t.memo||
""),owner:String(t.owner||""),applicationDate:l,source:"chat",requestId:r,evidenceType:t.evidenceType==="screenshot"?"screenshot":"chat-report",product:String(t.product||o),productId:String(
t.productId||""),category:String(t.category||""),quantity:u,shrinkStatus:String(t.shrinkStatus||"未選択"),unitPrice:c,officialMsrpYen:f,officialProductUrl:g,officialMsrpCheckedAt:String(
t.officialMsrpCheckedAt||""),expectedPurchaseTotal:p,paymentStatus:String(t.paymentStatus||"未購入・未支出"),createdAt:new Date(s).toISOString(),updatedAt:new Date(s).toISOString()}),
F(h,n,[]),{state:h,duplicate:!1,mutationId:n,lotteryIds:[v]}}function It(e){let t=k(e);return t.includes("ハドウシーカー")?"pokemon:hadou-seeker":t.includes("ストームエメラルダ")?
"pokemon:storm-emerald":t}function lt(e){let t=k(e);return["本人","本人分"].includes(t)?"self":["嫁分","妻分","家族分","配偶者分"].includes(t)?"family":t}function xe(e,t){
let r=It(t.title||t.product),n=k(t.store),s=lt(t.owner);return It(e.title||e.product)===r&&k(e.store)===n&&(!s||!lt(e.owner)||lt(e.owner)===s)}function wr(e,t,r){let n=e.lotteries.
filter(o=>xe(o,t));if(!r)return n;let s=n.filter(o=>String(o.resultDate||"").slice(0,10)===r);return s.length?s:n.filter(o=>!String(o.resultDate||"").trim())}function qt(e,t,r,n){e.
automation=e.automation&&typeof e.automation=="object"?e.automation:{},e.automation[t]=Array.isArray(e.automation[t])?e.automation[t]:[],e.automation[t].push(r),e.automation[t]=e.automation[t].
slice(-n)}function Mn(e,t,r,n,s){let o=String(t.status||""),a=K(t,"resultDate");if(!["当選","落選"].includes(o))throw new TypeError("lottery result status must be 当選 or 落選");
let i=e.lotteries.filter(p=>xe(p,t)),l=wr(e,t,a);if(l.length>1)throw Object.assign(new Error("lottery result match is ambiguous"),{reasonCode:"ambiguous-target"});if(l.length===0){
if(i.length)throw Object.assign(new Error("lottery result date does not match an existing application"),{reasonCode:"date-mismatch"});let p=String(t.title||t.product||"").trim(),g=String(
t.product||p).trim(),y=String(t.store||"").trim(),b=String(t.owner||"").trim(),v=String(t.category||"").trim(),w=Number(t.quantity),h=String(t.evidenceType||"");if(o!=="当選"||t.
createConfirmedWinIfMissing!==!0||!["screenshot","chat-report"].includes(h)||!p||!g||!y||!b||!ie.has(v)||!Number.isSafeInteger(w)||w<=0)throw Object.assign(new Error("lottery resul\
t target was not found"),{reasonCode:"target-not-found"});let m=`chat-lottery-${r}`;if(e.lotteries.some(P=>String(P.id||"")===m))throw Object.assign(new Error("lottery result ID ex\
ists without its mutation record"),{reasonCode:"invalid-transition"});let S=(P,$)=>{if(P==null||P==="")return null;let W=Number(P);if(!Number.isSafeInteger(W)||W<0)throw new TypeError(
`lottery ${$} must be a non-negative integer`);return W},E=String(t.applicationDate||"");if(E&&!ut(E))throw new TypeError("applicationDate must be a valid YYYY-MM-DD date");let C=t.
deadline?K(t,"deadline"):"",N=t.receiveDeadline?K(t,"receiveDeadline"):"",I=S(t.unitPrice,"unitPrice"),q=S(t.officialMsrpYen,"officialMsrpYen"),D=S(t.expectedPurchaseTotal,"expecte\
dPurchaseTotal"),A=String(t.officialProductUrl||"").trim();if(A&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(A)||A.length>1024))throw new TypeError("official product URL must be\
 HTTPS");let T=j(e);return T.lotteries.push({id:m,title:p,store:y,status:"当選",deadline:C,resultDate:a,receiveDeadline:N,receiptStatus:"未受取",receivedDate:"",memo:String(t.
memo||""),owner:b,applicationDate:E,source:"chat",requestId:r,evidenceType:h,product:g,productId:String(t.productId||""),category:v,quantity:w,shrinkStatus:String(t.shrinkStatus||"\
未選択"),unitPrice:I,officialMsrpYen:q,officialProductUrl:A,officialMsrpCheckedAt:String(t.officialMsrpCheckedAt||""),expectedPurchaseTotal:D,paymentStatus:String(t.paymentStatus||
"未購入・未支出"),createdAt:new Date(s).toISOString(),updatedAt:new Date(s).toISOString()}),qt(T,"chatLotteryResultIds",r,500),F(T,n,[]),{state:T,duplicate:!1,mutationId:n,lotteryIds:[
m],createdFromConfirmedResult:!0}}let u=j(e),c=u.lotteries.find(p=>p.id===l[0].id);if(o==="落選"&&(c.status==="購入済"||c.receiptStatus==="受取済み"))throw new Error("cann\
ot mark a purchased or received lottery as lost");o==="当選"&&(c.status==="購入済"||c.receiptStatus==="受取済み")||(c.status=o),c.resultDate=a,o==="当選"&&t.receiveDeadline&&
(c.receiveDeadline=K(t,"receiveDeadline")),o==="落選"&&c.receiptStatus!=="受取済み"?(c.receiptStatus="対象外",c.receivedDate=""):o==="当選"&&!["未受取","受取済み"].
includes(String(c.receiptStatus||""))&&(c.receiptStatus="未受取");let f=String(t.memo||"").trim();return f&&!String(c.memo||"").includes(f)&&(c.memo=[String(c.memo||"").trim(),f].
filter(Boolean).join("｜")),c.updatedAt=new Date(s).toISOString(),qt(u,"chatLotteryResultIds",r,500),F(u,n,[]),{state:u,duplicate:!1,mutationId:n,lotteryIds:[c.id]}}var Tt=class extends Error{};
function Un(e,t,r,n,s){let o=t.verifiedBoxPurchase;if(!o||typeof o!="object"||Array.isArray(o))throw new TypeError("verified box purchase is required");let{lotteryId:a,orderId:i,condition:l,
quantity:u,unitCost:c}=o,f=K(t,"receivedDate"),p=K(t,"resultDate"),g=K(o,"purchaseDate"),y=lt(t.owner),b=String(t.product||t.title||"").trim(),v=String(t.store||"").trim();if(!y||!b||
!v||!String(a||"").trim()||typeof i!="string"||!/^[A-Za-z0-9._:-]{1,120}$/.test(i)||!["シュリンクあり","シュリンクなし"].includes(l)||!Number.isSafeInteger(u)||u<=0||
!Number.isSafeInteger(c)||c<=0||!Number.isSafeInteger(c*u)||g>f||p>f)throw new TypeError("verified box purchase fields are incomplete");let w=e.lotteries.filter(D=>D.id===a),h=w[0];
if(w.length!==1||!xe(h,t)||lt(h.owner)!==y||String(h.resultDate||"").slice(0,10)!==p||It(b)!==It(h.title||h.product)||![h.orderNumber,h.receiptOrderId].some(D=>D===i)||h.orderNumber&&
h.orderNumber!==i||h.receiptOrderId&&h.receiptOrderId!==i||h.category&&h.category!=="BOX"||h.quantity!=null&&Number(h.quantity)!==u||!["当選","購入済"].includes(h.status)||h.receiptReportedDate&&
f>h.receiptReportedDate||h.receivedDate&&h.receivedDate!==f)throw new Tt("verified order does not match one winning application");if(e.lotteries.some(D=>D!==h&&k(D.store)===k(v)&&[
D.orderNumber,D.receiptOrderId].includes(i)))throw new Tt("order is linked to multiple lottery records");let m=D=>[D.productKey,D.product].some(A=>A&&It(A)===It(b)),S=D=>D.sourceLotteryId===
a||D.orderNumber===i&&k(D.store)===k(v)||!D.sourceLotteryId&&(!D.orderNumber||!D.store)&&m(D)&&(!D.store||k(D.store)===k(v));if(e.transactions.some(D=>D.type==="purchase"&&S(D))||e.
inventoryLots.some(S))throw new Tt("existing purchase or stock requires reconciliation");let E=vr(e,{product:b,category:"BOX",condition:l==="シュリンクあり"?"あり":l,quantity:u,
unitCost:c,date:g,store:v},r,n),C=E.state,N=C.lotteries.find(D=>D.id===a),I=C.transactions.find(D=>D.id===E.transactionIds[0]),q=C.inventoryLots.find(D=>D.sourceTransactionId===I.id);
return Object.assign(I,{sourceLotteryId:a,orderNumber:i}),Object.assign(q,{sourceLotteryId:a,acquiredAt:f}),Object.assign(N,{status:"購入済",receiptStatus:"受取済み",receivedDate:f,
updatedAt:new Date(s).toISOString()}),qt(C,"chatLotteryReceiptIds",r,500),vt(C),{...E,lotteryIds:[a]}}var Jt=class extends Error{};function br(e){return k(e).replace(/^ポケモンカードゲームmega拡張パック/,
"").replace(/box$/,"").replace(/^[「『]+|[」』]+$/g,"")}function _n(e,t,r,n,s){let o=lt(t.owner),a=br(t.title||t.product),i=k(t.store),l=K(t,"reportedDate"),u=t.receivedDate?K(
t,"receivedDate"):"",c=t.resultDate?K(t,"resultDate"):"",f=u||l;if(t.receiptStatusOnly!==!0||!["self","family"].includes(o)||!a||!i||u&&u>l||c&&c>f||Object.hasOwn(t,"verifiedBoxPur\
chase"))throw new TypeError("invalid delivery status report");let p=e.lotteries.filter(h=>{let m=lt(h.owner),S=String(h.resultDate||"").slice(0,10);return br(h.title||h.product)===
a&&k(h.store)===i&&(!m||m===o)&&(!S||S<=f)&&(!c||S===c)&&["当選","購入済"].includes(h.status)}),g=p[0];if(p.length!==1||!g?.id||e.lotteries.filter(h=>h.id===g.id).length!==1||
lt(g.owner)!==o||g.category&&g.category!=="BOX"||g.quantity!=null&&Number(g.quantity)!==1)throw new Jt("delivery does not match exactly one confirmed household BOX win");let y=String(
g.receivedDate||""),b=String(g.receiptReportedDate||"");if(y&&u&&y!==u||b&&u&&u>b)throw new Jt("delivery date conflicts with previous evidence");if(g.receiptStatus==="受取済み"&&
(y||!u))return{state:j(e),duplicate:!0,mutationId:n,lotteryIds:[g.id]};let v=j(e),w=v.lotteries.find(h=>h.id===g.id);return w.receiptStatus="受取済み",w.receivedDate=u||y,w.receiptReportedDate=
b||l,w.updatedAt=new Date(s).toISOString(),qt(v,"chatLotteryReceiptIds",r,500),F(v,n,[]),{state:v,duplicate:!1,mutationId:n,lotteryIds:[w.id]}}function Fn(e,t,r,n,s){let o=String(t.
receivedDate||t.date||"");if(!ut(o))throw new TypeError("receivedDate must be a valid YYYY-MM-DD date");let a=t.resultDate?K(t,"resultDate"):"",i=wr(e,t,a);if(i.length!==1)throw new Error(
i.length?"lottery receipt match is ambiguous":"lottery receipt target was not found");let l=i[0];if(!["当選","購入済"].includes(String(l.status||""))&&l.receiptStatus!=="受取済み")
throw new Error("only a winning lottery can be received");if(l.receiptStatus==="受取済み"){if(String(l.receivedDate||"")!==o)throw new Error("lottery receipt date conflicts wit\
h the recorded receipt");return{state:j(e),duplicate:!0,mutationId:n,lotteryIds:[l.id]}}let u=j(e),c=u.lotteries.find(f=>f.id===l.id);return c.status="購入済",c.receiptStatus="受\
取済み",c.receivedDate=o,c.updatedAt=new Date(s).toISOString(),qt(u,"chatLotteryReceiptIds",r,500),F(u,n,[]),{state:u,duplicate:!1,mutationId:n,lotteryIds:[c.id]}}function Xn(e,t,r,n,s){
let o=Array.isArray(t.resultDates)?[...new Set(t.resultDates.map(String))]:[],a=String(t.status||"");if(!o.length||o.some(c=>!ut(c))||!["当選","落選"].includes(a))throw new TypeError(
"invalid lottery bulk fields");let i=e.lotteries.filter(c=>o.includes(String(c.resultDate||"").slice(0,10)));if(!i.length)throw new Error("lottery bulk targets were not found");if(i.
some(c=>c.status==="購入済"||c.receiptStatus==="受取済み"))throw new Error("bulk result includes a purchased or received lottery");let l=j(e),u=0;for(let c of l.lotteries.filter(
f=>i.some(p=>p.id===f.id))){let f=JSON.stringify(c);c.status=a,a==="落選"?(c.receiptStatus="対象外",c.receivedDate=""):c.receiptStatus!=="受取済み"&&(c.receiptStatus="未受取"),
c.updatedAt=new Date(s).toISOString(),JSON.stringify(c)!==f&&u++}return qt(l,"chatLotteryBulkIds",r,200),F(l,n,[]),{state:l,duplicate:!1,mutationId:n,updated:u,matched:i.length}}function At(e,t,{
now:r=Date.now(),allowStockReceipt:n=!1,allowStatusReceipt:s=!1}={}){if(An(e),!Number.isFinite(r)||r<0)throw new TypeError("now must be a non-negative timestamp");if(!t||typeof t!=
"object"||Array.isArray(t))throw new TypeError("command must be an object");let{requestId:o,type:a,mutationId:i}=qn(t);if(a==="lottery-receipt"&&Object.hasOwn(t,"verifiedBoxPurchas\
e")&&!n)throw new Tt("verified stock receipt is not enabled on this host");if(a==="lottery-receipt"&&Object.hasOwn(t,"receiptStatusOnly")){if(!s)throw new Jt("delivery status repor\
t requires the configured intake");return pt(e,i)?{state:j(e),duplicate:!0,mutationId:i}:_n(e,t,o,i,r)}if(pt(e,i))return{state:j(e),duplicate:!0,mutationId:i};if(["lottery","lotter\
y-result-exact"].includes(a)&&Object.hasOwn(t,"livePocketKey"))return zn(e,t,i,r);if(["purchase","sale","open-box","open-packs","remove-shrink"].includes(a)){let l=o.startsWith("mo\
bile:"),u=a.startsWith("open-")?"opening":a==="remove-shrink"?"condition-change":a,c=a==="open-packs"||t.category==="PACK"?"パック":a==="open-box"||a==="remove-shrink"?"BOX":t.category,
f=k(t.store||t.soldTo);if(e.transactions.some(g=>(l||String(g.requestId||"").startsWith("mobile:"))&&!(a==="purchase"&&t.pickupId&&g.pickupId&&g.pickupId!==t.pickupId)&&g.type===u&&
g.date===t.date&&g.category===c&&k(g.product||g.productKey)===k(t.product)&&Number(g.quantity)===Number(t.quantity)&&(!f||!k(g.store||g.soldTo)||k(g.store||g.soldTo)===f))&&!(l&&t.
separateReport===!0))throw Object.assign(new TypeError("ambiguous matching report"),{reasonCode:"report-match"})}switch(a){case"purchase":return vr(e,t,o,i,r);case"inventory-count":
return Ln(e,t,o,i);case"sale":return Pn(e,t,o,i);case"remove-shrink":return $n(e,t,o,i);case"open-box":return jn(e,t,o,i);case"sale-aggregate":return Bn(e,t,o,i);case"open-packs":return Rn(
e,t,o,i);case"lottery":return Kn(e,t,o,i,r);case"lottery-result-exact":return Mn(e,t,o,i,r);case"lottery-receipt":return Object.hasOwn(t,"verifiedBoxPurchase")?Un(e,t,o,i,r):Fn(e,t,
o,i,r);case"lottery-bulk":return Xn(e,t,o,i,r);default:throw new Error(`command type ${a||"(empty)"} is not implemented; manual review required`)}}function nt(e){if(e!=="sha256")throw Error();return{update:t=>({digest:()=>Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,t,Utilities.Charset.UTF_8).map(r=>(r&255).toString(
16).padStart(2,"0")).join("")})}}var Jn=e=>nt("sha256").update(JSON.stringify(e)).digest("hex"),Vt=e=>String(e??"").normalize("NFKC").trim(),ke=e=>Vt(e).toLowerCase().replace(/\s+/g,""),Sr=["購入","受取","注文",
"売却","開封","シュリンク除去"],xr=["BOX","パック","カード"],kr=["","あり","なし","テープ付き","テープなし","未開封","対象外","良品","美品",
"傷あり"],Yt=e=>String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function Er(e,t,r=!1){let n=Vt(e).replace(/B\s*O\s*X/gi,
"BOX").replace(/(\d)\s+円/g,"$1円").replace(/\r/g,"").replace(/(\d),(?=\d{3})/g,"$1"),s=n.split(`
`).map(Vt),o=b=>s.find(v=>v.startsWith(b+":"))?.slice(b.length+1).trim(),a=s.map(b=>b.replace(/^20\d\d[年/-]\d{1,2}[月/-]\d{1,2}日?\s*/,"").match(/^(.+?)\s*(\d+)\s*(BOX|パック|枚|シングル)(?:\s|$|購入|受取|開封|売却)/i)).
filter(Boolean),i=a.length===1?a[0]:null,l=o("分類")==="カード"||/枚|シングル/.test(i?.[3]||""),u=l?/(?:傷|キズ|きず)(?:あり|有り?|アリ)/.test(n)?"傷あり":/美品/.
test(n)?"美品":"":"",c=i?.[1].replace(/^(購入|売却|受取|開封)\s+/,"").replace(/シュリンク(あり|なし)|テープ(付き|なし)/,"").replace(l?/(?:傷|キズ|きず)(?:あり|有り?|アリ)(?:査定)?|美品/:
/$^/,"").trim()||"",f=c.split(/で(?=.+)/),p=/シュリンク(?:除去|を?外した|を?剥がした)/.test(n)?"シュリンク除去":/受取予定|受取前|未受取|発送済/.
test(n)?"注文":/受取|受け取り|受け取った|届いた/.test(n)?"受取":/注文|予約|発送|通販.*購入/.test(n)?"注文":/売却|売った/.test(n)?"売却":/(?<!未)開封(?!用)/.
test(n)?"開封":/購入|買った/.test(n)?"購入":"",g=n.match(/(20\d\d)[年/-](\d{1,2})[月/-](\d{1,2})/),y=o("単価")||n.match(/(?:単価|各|@)\s*([0-9]+)(?=円|\s|$)/)?.[1]||
(i?.[2]==="1"&&n.match(/\d+円/g)?.length===1&&!/[\d.,][.,]\d/.test(n)?n.match(/(\d+)円/)[1]:"");return{kind:p,date:g?[g[1],g[2].padStart(2,"0"),g[3].padStart(2,"0")].join("-"):r?
"":t,product:o("商品名")||(f.length===2?f[1].trim():c),store:o("店舗")||(f.length===2?f[0].trim():""),quantity:o("数量")||i?.[2]||"",category:o("分類")||(i?/枚|シングル/.
test(i[3])?"カード":i[3].toUpperCase():""),condition:u||n.match(/テープ(?:付き|なし)/)?.[0]||n.match(/シュリンク(あり|なし)/)?.[1]||"",price:r&&/\d[.,]+\d/.test(
n)?"":y.replace(/円$/,""),fee:o("費用")?.replace(/円$/,"")||"",cardSet:o("型番")||"",multiple:a.length>1}}function se(e){let{kind:t,date:r,product:n,store:s,category:o,condition:a,
quantity:i,price:l,fee:u,cardSet:c,separate:f}=Object.fromEntries(Object.entries({store:"",cardSet:"",condition:"",price:"",fee:"",separate:"",...e}).map(([v,w])=>[v,Vt(w)]));if(!Sr.
includes(t)||t==="注文"||!xr.includes(o)||!kr.includes(a)||!n||n.length>(e.pickup?200:160)||s.length>(e.pickup?120:100)||c.length>80||f.length>80||!/^[1-9]\d{0,3}$/.test(i)||!/^20\d\d-\d\d-\d\d$/.
test(r)||![u,l].every(v=>/^\d{0,9}$/.test(v))||o!=="カード"&&["良品","美品","傷あり"].includes(a))throw new TypeError("invalid input");let p=t==="売却"?"sale":t==="開封"?
o==="BOX"?"open-box":"open-packs":t==="シュリンク除去"?"remove-shrink":"purchase";if(p==="sale"&&(!s||!Number(l))||t==="開封"&&o==="カード"||p==="remove-shrink"&&o!=="B\
OX")throw new TypeError("invalid input");let g=Vt(e.pickup);if(g&&(t!=="受取"||!/^livepocket-[a-f0-9]{64}$/.test(g)||f))throw new TypeError("invalid pickup");let b={requestId:"mo\
bile:"+Jn(g?["pickup",g]:[p,r,ke(s),ke(n),o,Number(i),ke(f)]),type:p,date:r,product:n,store:s,category:o,condition:a,quantity:Number(i)};return g&&(b.pickupId=g),f&&(b.separateReport=
!0),o==="カード"&&c&&(b.cardSet=c),p==="purchase"&&Object.assign(b,l?{unitCost:Number(l)}:{costUnknown:!0}),p==="sale"&&Object.assign(b,{unitPrice:Number(l),fee:u?Number(u):null}),
b}function Dr(e,t={},r="",n=""){let s=(a,i,l="text",u=!1)=>"<label>"+i+'<input name="'+a+'" type="'+l+'" value="'+Yt(t[a]??(a==="date"?e:""))+'" '+(u?"required ":"")+(l==="number"?'i\
nputmode="numeric" min="0"':"")+"></label>",o=(a,i,l)=>"<label>"+i+'<select name="'+a+'">'+l.map(u=>'<option value="'+u+'"'+(t[a]===u?" selected":"")+">"+(u||"指定なし")+"</opt\
ion>").join("")+"</select></label>";return`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>取引の報告 · Toreca Vault</title><style>
body{margin:auto;padding:20px;max-width:480px;background:#0b1220;color:#eef5fa;font:16px/1.6 sans-serif}
a,strong{color:#7be0c3}form{background:#142238;padding:16px;border-radius:18px;margin:16px 0}
input,select,textarea,button{display:block;width:100%;box-sizing:border-box;background:#0b1220;color:white;border:1px solid #42566c;border-radius:9px;padding:12px;font-size:16px;ma\
rgin:4px 0 14px}
button{background:#80e3c6;color:#0b1220;font-weight:bold;margin:16px 0 0}small{color:#bfd0dc}
</style><a href="/app">← 資産</a>　<a href="/app#history">取引履歴</a><h2>取引の報告</h2>
<strong role="status">${Yt(r)}</strong>
${n?'<form method="post" action="/app/report"><input type="hidden" name="receipt" value="'+Yt(n)+'"><button name="action" value="status">反映状況を確認</button></form>':""}
${t.pickup?"<p>LivePocket 受取 · "+Yt(t.pickup.slice(-6))+'　<a href="/app/report">通常の報告に戻る</a></p>':`
<label>レシート写真（端末内で読み取り）<input id="receipt-photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
<small id="receipt-status" aria-live="polite">写真は送信されません。読み取った文字は送信前に編集できます。</small>
<script defer src="/app/receipt/tesseract.min.js"></script><script defer src="/app/receipt/reader.js"></script>
<form method="post" action="/app/report"><input type="hidden" id="from-photo" name="fromPhoto" value=""><label>短文・レシートの文字（1商品ずつ）<textarea rows="3" name="text" maxlength="2000" requ\
ired placeholder="購入 商品A 2BOX 各5500円"></textarea></label>
<button name="action" value="preview">入力欄に反映</button></form>`}
<form method="post" action="/app/report">
${t.pickup?'<input type="hidden" name="pickup" value="'+Yt(t.pickup)+'">':""}
<small>内容を確認してください。注文は在庫に入りません。金額不明は空欄、費用なしは0円です。</small>
${o("kind","報告内容",t.pickup?["受取"]:["",...Sr])}${s("date","取引日","date",!0)}${s("product","商品名","text",!0)}
${o("category","分類",["",...xr])}${s("quantity","数量","number",!0)}${o("condition","状態・シュリンク",kr)}
${s("cardSet","カード型番")}${s("store","店舗・売却先")}${s("price","購入・売却の単価（円）","number")}${s("fee","売却費用の合計（円）","number")}
${t.pickup?"":`<small>同じ日・同じ店で同じ商品を同数、別に取引した時だけ入力してください。再送時は同じ番号を使います。</small>
${s("separate","別取引の識別番号")}`}<button name="action" value="submit">内容を確認して送信</button></form></html>`}var Or=/(当選|ご当選|落選|残念|抽選結果)/,Nr=/(抽選申込完了|抽選申込み受付完了|申込受付完了|申込み受付完了|申し込み受付完了|抽選販売応募完了|応募完了|申込みが完了|申込完了|申込み完了|申込み受付が完了|お申込み受付が完了|抽選販売へのお申込み受付)/,
Yn=/(?:抽選申込完了|申込受付完了|抽選販売応募完了|応募完了|申込完了|申込み完了|申込み受付が完了|お申込み受付が完了|抽選販売へのお申込み受付)/,
Vn=/(ポケモン|ポケカ|ONE ?PIECE|ワンピース|ドラゴンボール|ウマ娘|遊戯王|YU[- ]?GI[- ]?OH|遊戯王OCG|UNION ?ARENA|ユニオンアリーナ)/i;function Cr({
subject:e="",text:t="",resultOnly:r=!1}={}){let n=String(e),s=String(t),o=(n+`
`+s).normalize("NFKC"),a=Or.test(n),i=Yn.test(n)||Nr.test(n)||Nr.test(n+`
`+s)&&!Or.test(n);return Vn.test(o)?r&&!a?{kind:"ignore",reason:"not-result"}:a?{kind:"result"}:i?{kind:"application"}:{kind:"ignore",reason:"not-lottery-mail"}:{kind:"ignore",reason:"\
not-card-related"}}var Hn=e=>nt("sha256").update(e).digest("hex"),Ir=/トレカ|トレーディングカード|ポケモンカード|ポケカ|ONE ?PIECE.*カード|ワンピース.*カード|遊戯王|ユニオンアリーナ|UNION ?ARENA|ドラゴンボール.*カード|デュエル・?マスターズ|ヴァイスシュヴァルツ/i;
function St(e,t){let r=new RegExp("^[・●■◆* ]*(?:"+t+")[ ]*:[ ]*(.*)$","i"),n=[...new Set(e.map(s=>s.match(r)?.[1]?.trim()).filter(Boolean))];if(n.length>1)throw Error("conf\
lict");return n[0]||""}function Ee(e){if(!e)return[];let t=[...e.matchAll(/(?:(20\d\d)[年\/.\-])?(\d{1,2})[月\/.\-](\d{1,2})日?/g)];if(!t.length&&/未定|後日/.test(e))return[];
if(!t.length||!t[0][1]||t.length>2)throw Error("date");let r=t.map(([,n,s,o])=>[n||t[0][1],s.padStart(2,"0"),o.padStart(2,"0")].join("-"));if(r[0]>r[r.length-1]||r.some(n=>!Number.
isFinite(Date.parse(n))||new Date(n).toISOString().slice(0,10)!==n))throw Error("date");return r}function Tr({text:e,subject:t,domain:r,internalDate:n,authenticated:s}){let o=e.normalize(
"NFKC").replace(/\r/g,"");if(t=t.normalize("NFKC"),!Ir.test(t+`
`+o)||!/(抽選|当選|当落|落選|応募完了|申込完了|ご用意できません)/.test(t+`
`+o))return{ignore:!0};let a=o.split(`
`).map(f=>f.trim()),l=Cr({subject:t,text:o}).kind==="application"||/応募(?:を受け付けました|が完了しました)|申込(?:み)?受付完了/.test(o),u=/落選(?:となりました|しました|いたしました)|ご用意できませんでした/.
test(o),c=/当選(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(o);if(!l&&!c&&!u&&/抽選販売(?:開始|のお知らせ)|応募受付中|応募はこちら|キャンペーン開催/.
test(t))return{ignore:!0};if(!s)return{};try{let f=St(a,"応募(?:受付)?(?:番号|ID)|お?申(?:し)?込(?:み)?(?:受付)?(?:番号|ID)|エントリー(?:番号|ID)|抽選受付番号"),
p=St(a,"商品名|対象商品|抽選商品|応募商品|お申込み商品"),g=St(a,"店舗名|応募店舗|販売店|ショップ名|ストア名|受取店舗|お受け取り店舗|受け取り店舗"),
y=St(a,"抽選結果|当落|結果");if(!/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(f)||!Ir.test(p)||!g||p.length>200||g.length>120||y&&!["当選","落選"].includes(y)||!/^\d{12,14}$/.
test(String(n)))return{};let b=c||y==="当選",v=u||y==="落選";if(b&&v||!b&&!v&&!l||(b||v)&&l&&!y)return{};let w=new Date(Number(n)+324e5).toISOString().slice(0,10),h=Ee(St(a,"結果\
発表日?|抽選結果発表(?:予定)?日?|当選発表(?:予定)?日?|発表期間")),m=Ee(St(a,"受取期限日?|受け取り期限日?|受取期間|受け取り期間")),S=Ee(
St(a,"購入期限日?|購入期間|支払期限")),C={livePocketKey:"lottery:v1:"+Hn(JSON.stringify(["retailer-v1",r,f])),title:p,store:g,...m.length?{receiveDeadline:m.at(-1)}:{},
...S.length?{purchaseDeadline:S.at(-1)}:{}};return b||v?Object.assign(C,{type:"lottery-result-exact",status:b?"当選":"落選",resultDate:w}):Object.assign(C,{type:"lottery",status:"\
応募済",applicationDate:w,resultDate:h[0]||"",resultDateEnd:h[1]||""}),{draft:{command:C},retailer:!0,announce:h}}catch{return{}}}var Qn=new Set(["application","result","receipt"]),Wn=120,Zn=200;function qr(e){return typeof e=="string"?e.normalize("NFKC").trim():""}function Ar(e){return/[\u0000-\u001f\u007f]/.
test(e)}function Lr(e={},t){let{kind:r,retailerKey:n,applicationId:s}=e;if(!Qn.has(r))throw new TypeError("lottery event kind is invalid");let o=qr(n).toLocaleLowerCase("ja").replace(
/\s+/g," "),a=qr(s);if(!o||!a)return{status:"review",reasonCode:"lottery-identity-incomplete"};if(o.length>Wn||a.length>Zn||Ar(o)||Ar(a))return{status:"review",reasonCode:"lottery-\
identity-invalid"};let i=JSON.stringify(["toreca-vault-lottery-event",1,r,o,a]);return{status:"ready",businessEventKey:`lottery:v1:${t(i)}`}}function De(e){return Lr(e,t=>nt("sha256").update(t).digest("hex"))}var Pr=/^20\d{2}-\d{2}-\d{2}$/,Gn=/ポケカ|ポケモンカード|ワンピース|ONE ?PIECE|ドラゴンボール|ユニオンアリーナ|UNION ?ARENA|遊戯王/i,ti=/^\[LivePocket\](抽選申込完了|抽選結果)のお知らせ\s*\((\d{8,16})\)$/,
ei=/^noreply@livepocket\.jp$/i;function Lt(e,t){let r=[...new Set([...e.matchAll(t)].map(n=>n[1].trim()))];return r.length===1?r[0]:""}function Oe(e){let t=[...e.matchAll(/(?:(20\d{2})[年/.-]\s*)?(\d{1,2})[月/.-]\s*(\d{1,2})(?:日|\b)/g)],
r=0,n=[];for(let[,s,o,a]of t){if(s&&(r=Number(s)),!r)return null;let i=`${r}-${o.padStart(2,"0")}-${a.padStart(2,"0")}`,l=new Date(i+"T00:00:00Z");if(!Pr.test(i)||!Number.isFinite(
+l)||l.toISOString().slice(0,10)!==i)return null;n.push(i)}return n.length>2||n[1]<n[0]?null:n}function $r({from:e="",authenticated:t=!1,internalDate:r,subject:n="",text:s=""}={}){
if(t!==!0||!ei.test(e)||typeof n!="string"||typeof s!="string"||z.byteLength(s,"utf8")>512*1024)return null;let o=ti.exec(n.normalize("NFKC").trim());if(!o)return null;let a=s.normalize(
"NFKC").replace(/\r/g,""),i=Lt(a,/^イベント名\s*:\s*([^\n]+)$/gm);if(!Gn.test(i))return null;let l=o[1]==="抽選結果"?"result":"application",u={kind:l},c=Lt(a,/^申込番号\s*:\s*(\d{8,16})\s*$/gm),
f=Lt(a,/^会場\s*:\s*([^\n]+)$/gm).replace(/\s*\([^()]*[都道府県]\)\s*$/,"").trim(),p=f;if(/\(全国各地\)$/.test(f)){let I=new Set;for(let A of a.split(`
`)){let T=A.trim().match(/^(?:チケット名:\s*)?【([^【】]{1,90}店)】/)?.[1]||A.trim().match(/^(?:チケット名:\s*)?([^:【】]{1,90}店)\s*:\s*[¥￥]\s*\d/)?.[1];if(T)
I.add(T);else{let P=A.trim().match(/^チケット名:[ \t]*([^:【】店]{1,89}店)$/)?.[1]||A.trim().match(/^(?:チケット名:[ \t]*)?([^:【】店]{1,89}店)[ \t]+ポケモンカード[^店\n]*$/)?.[1];
P&&!/各店$|全店$|[、,\/・]|または|いずれか/.test(P)&&I.add(P)}}let q=f.split(/[ (]/)[0],[D]=I;I.size===1?p=D.startsWith(q)?D:q+" "+D:p=""}let g=i.replace(/^【[^】]+】\s*/,
"").replace(/^(?:ポケカ|ポケモンカード)?\s*抽選(?:販売)?\s*[(「](.*)[)」]$/,"$1").trim(),y={classification:u,identity:{status:"review",reasonCode:"livepocket-eviden\
ce-incomplete"}},b=/^\d{12,14}$/.test(String(r))?Number(r):NaN;if(!c||o[2]!==c||!g||g.length>200||!p||p.length>120||!Number.isSafeInteger(b))return y;let v=new Date(b+9*36e5).toISOString().
slice(0,10);if(!Pr.test(v))return y;let w={retailerKey:"livepocket",applicationId:c},h={...De({kind:l,...w}),businessEventIdentity:w},m=De({kind:"application",...w}).businessEventKey,
S=Oe(Lt(a,/^イベント開催日\s*:\s*([^\n]+)$/gm));if(!S)return y;let E=S.length?{saleStart:S[0],saleEnd:S.at(-1)}:{},C={};for(let[I,q]of[["receiveDeadline",/^(?:受取|受け取り|引換)期限[ \t]*:[ \t]*([^\n]+)$/gm],
["purchaseDeadline",/^購入期限[ \t]*:[ \t]*([^\n]+)$/gm]]){let D=Oe(Lt(a,q));D?.length&&(C[I]=D.at(-1))}let N;if(l==="application"){let I=Lt(a,/^当選発表予定日\s*:\s*([^\n]+)$/gm),
q=v.slice(0,4),D=/^\d{1,2}[月/.-]\s*\d{1,2}/.test(I),A=D&&E.saleStart?.startsWith(q+"-"),T=D&&!A?[]:Oe(A?q+"/"+I:I);A&&T&&(T[0]<v||T.at(-1)>E.saleStart)&&(T=[]);let P=/^(?:\d{1,2}月(?:上|中|下)旬|\d{1,2}[月/]\d{1,2}(?:日)?(?:[~〜]\d{1,2}[月/]\d{1,2}日?)?)$/.
test(I)?I:"";if(!T&&/20\d{2}[年/.-]/.test(I))return y;T??(T=[]),N={type:"lottery",title:g,store:p,status:"応募済",applicationDate:v,livePocketKey:m,...C,...E,...!T.length&&P?{announcementHint:P}:
{},...T.length?{resultDate:T[0],...T[1]?{resultDateEnd:T[1]}:/(?:[〜~～]|以降)/.test(I)?{resultDateOpenEnded:"yes"}:{}}:{}}}else{let I=/落選(?:となりました|しました|のお知らせ)/.
test(a),q=/(?:ご?当選)(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(a);if(I===q)return y;N={type:"lottery-result-ex\
act",title:g,store:p,status:I?"落選":"当選",resultDate:v,livePocketKey:m,...C,...E}}return{classification:u,identity:h,draft:{command:N,businessEventIdentity:w}}}var ri=e=>nt("sha256").update(e).digest("hex"),ni='newer_than:30d {from:noreply@livepocket.jp subject:抽選 subject:応募完了 subject:当選 subject:落選 subject:申込完了 subject:当落 subject:ご用意できません\
でした subject:抽選申込み} {ポケモンカード ポケカ トレカ 遊戯王 ワンピース ONEPIECE "ONE PIECE" ユニオンアリーナ ドラゴンボール デュエルマスターズ ヴァイスシュヴァルツ from:noreply@livepocket.jp}',
Br="hourlyLivePocket_",jr=()=>ScriptApp.getProjectTriggers().filter(e=>e.getHandlerFunction()===Br);function Rr(e,t=0){if(!e||t>8||e.filename||e.body?.attachmentId)return"";if(e.mimeType===
"text/plain"&&e.body?.data&&e.body.data.length<72e4){let r=e.body.data,n=typeof r=="string"?Utilities.base64DecodeWebSafe(r):Array.from(r);return Utilities.newBlob(n).getDataAsString(
"UTF-8")}return/^multipart\//.test(e.mimeType)?(e.parts||[]).slice(0,32).map(r=>Rr(r,t+1)).filter(Boolean).join(`
`):""}function ii(e){let t=u=>String(e.payload?.headers?.find(c=>c.name.toLowerCase()===u)?.value||"").trim(),r=t("from").match(/^(?:[^<>]*<)?([^\s<>@]+@([a-z0-9.-]+))>?$/i),n=r?.[1]?.
toLowerCase(),s=r?.[2]?.toLowerCase(),o=t("authentication-results"),a=o.match(/(?:^|[;\s])dmarc=pass\b[^;]*\bheader\.from=([a-z0-9.-]+)(?=\s|;|$)/i)?.[1]?.toLowerCase(),l={authenticated:/^mx\.google\.com\s*;/i.
test(o)&&!!s&&a===s,from:n,domain:s,internalDate:e.internalDate,subject:t("subject"),text:Rr(e.payload)};return n==="noreply@livepocket.jp"?/抽選申込完了|抽選結果/.test(l.
subject)?$r(l)||{}:{ignore:!0}:s==="livepocket.jp"?{}:Tr(l)}function zr(e,t=()=>{}){let r=e,n=new Map(e.automation.livePocketSeen||[]),s=e.automation.mailReviews||[],o=new Set(s.filter(
p=>p.domain==="livepocket.jp"&&n.get(p.key)==="review").map(p=>p.key)),a=Date.now(),i,l=!1,u=0,c=0,f=0;do{t("検索");let p=Gmail.Users.Messages.list("me",{q:ni,maxResults:100,...i?
{pageToken:i}:{}});for(let{id:g}of p.messages||[]){let y=ri(g);if(n.has(y)&&!o.delete(y))continue;if(c>=40||Date.now()-a>35e3){l=!0;break}t("取得");let b=Gmail.Users.Messages.get(
"me",g,{format:"full",fields:"id,internalDate,payload"});if(b.id!==g)throw Error("message mismatch");c++;let v=()=>{n.set(y,"review-v2");let S=Number(b.internalDate),E=Number.isFinite(
S)?new Date(S+324e5).toISOString().slice(0,10):"",C=String(b.payload?.headers?.find(N=>N.name.toLowerCase()==="from")?.value||"").match(/@([a-z0-9.-]{3,90})>?$/i)?.[1]||"送信元未確認";
s.some(N=>N.key===y)||s.push({key:y,date:E,domain:C})};t("解析");let w=ii(b);if(w.ignore){n.set(y,"ignore");continue}let h=w.draft;if(!h){v();continue}let m={...h.command,requestId:"\
mail:"+y};try{t("照合");let S=At(r,m);if(!S.duplicate&&(r=S.state,u++,w.retailer)){let E=r.lotteries.find(C=>C.id===S.lotteryIds[0]);E.mailProvider="retailer",w.announce.length&&
!E.resultDate&&(E.resultDate=w.announce[0],E.resultDateEnd=w.announce[1]||"")}n.set(y,"ok")}catch(S){if(S instanceof TypeError||S.reasonCode||/ambiguous/.test(S.message))v();else throw S}}
i=p.nextPageToken}while(!l&&i&&++f<10);return i&&(l=!0),c&&(r.automation.livePocketSeen=[...n].slice(-1500),r.automation.mailReviews=s.filter(p=>!["ok","ignore"].includes(n.get(p.key))).
slice(-150)),{state:r,checked:c,added:u,remaining:l,review:r.automation.mailReviews?.length||0}}function Kr(){return jr().length||ScriptApp.newTrigger(Br).timeBased().everyHours(1).
create(),jr().length}var Pt=e=>nt("sha256").update(e).digest("hex"),it=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),Ht="vault3:";function st(e,t=e.getProperty(Ht+"head")){if(!t)return ve();
if(!["a","b"].includes(t))throw Error("pointer");let r=Ht+t,{n,sum:s}=JSON.parse(e.getProperty(r));if(!Number.isInteger(n)||n<1||n>28)throw Error("chunks");let o=e.getProperties(),
a=Array.from({length:n},(l,u)=>o[r+u]).join("");if(Pt(a)!==s)throw Error("checksum");let i=JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(a),"application/gzip")).
getDataAsString("UTF-8"));return vt(i),We(i),i}function ot(e,t){vt(t);let r=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(t),"application/json")).getBytes()),
n=r.match(/.{1,7900}/g);if(n.length>28)throw Error("capacity");let s=e.getProperty(Ht+"head")==="a"?"b":"a",o=Ht+s;if(e.setProperties({[o]:JSON.stringify({n:n.length,sum:Pt(r)}),...Object.
fromEntries(n.map((a,i)=>[o+i,a]))}),st(e,s).revision!==t.revision)throw Error("verify");return e.setProperty(Ht+"head",s),st(e)}var xt=e=>String(e??"").normalize("NFKC").trim(),_=e=>xt(
e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),_r=e=>/^TV-\d{6}-[A-Z0-9]{5,16}$/.test(e),Mr=e=>xt(e.ticket).toUpperCase();function Ne(e,t){
if(!_r(t))return"受付IDは TV-日付6桁-英数字5〜16文字で入力してください。";let r=e.transactions.find(i=>i.ticket===t),n=e.automation.pending?.find(i=>i.form.ticket===
t),s=r||n?.form;if(!s)return t+(e.automation.dismissedTickets?.includes(t)?" · 待ち一覧から除外済み。履歴を確認してください。":" · 該当なし。再送前に日付・商品・店舗・数量でも照合し\
てください。");let o=r?"反映済み":s.kind==="注文"?"受取待ち":"確認待ち",a=s.kind||{purchase:"購入・受取",sale:"売却",opening:"開封","condition-change":"\
状態変更"}[s.type]||"取引";return[t,o,a,s.date,s.store,s.product,"数量 "+s.quantity,r?.total!=null?"合計 "+r.total+"円":""].filter(Boolean).join(" · ")}function oi(e){let t=e.
transactions.filter(r=>r.ticket).length;return'<details class="finance"><summary>引き継ぎ・受付IDの照合</summary><p>台帳の更新番号 '+e.revision+" · ID付き取引 "+
t+"件 · 受取・確認待ち "+(e.automation.pending||[]).length+'件</p><form data-action="lookupTicket"><label>照合する受付ID<input name="ticket" required maxlength="26" placeholder="\
TV-年月日6桁-英数字"></label><button class="btn">登録状況を確認</button></form><small>照合だけでは在庫・履歴は変わりません。IDのない取引は履歴で確認できます。</small></details>'}
function si(e){let t=e.automation.pending||[];return t.length?'<section class="panel"><h2>受取・確認待ち（'+t.length+"）</h2>"+t.map(({id:r,form:n})=>"<p>"+(n.ticket?_(n.ticket)+
"<br>":"")+_(n.date)+" · "+_(n.kind)+"<br><strong>"+_(n.product)+"</strong> "+_(n.quantity)+(n.category==="カード"?"枚":_(n.category))+" · "+_(n.store)+'</p><button class="bt\
n" data-resume="'+r+'">'+(n.kind==="注文"?"受取を報告":"内容を確認")+'</button> <button class="btn" data-dismiss="'+r+'">一覧から外す</button>').join("")+"</secti\
on>":""}function Ur(e,t,r,n){var l;let s=r.kind==="注文",o=Pt((s?"order":"review")+n.requestId),a=(l=t.automation).pending??(l.pending=[]);if(a.some(u=>u.id===o)||t.transactions.
some(u=>u.pendingId===o))return R(t,{},"同じ報告は受付済みです。追加していません。");let i=["kind","date","product","store","quantity","category","price","fee",
"condition","separate","cardSet","ticket"];return a.push({id:o,form:Object.fromEntries(i.map(u=>[u,xt(r[u])]))}),R(ot(e,t),{},s?"注文だけでは在庫は増えません。受取待ちに保存しました。":
"在庫不足または対象が曖昧です。確認待ちに保存しました。")}var Fr=e=>Pt(JSON.stringify(e.map(t=>t.key)));function R(e,t={},r=""){let n=PropertiesService.getUserProperties(),
s=JSON.parse(n.getProperty("mailStatus")||"{}"),o=s.error?"確認に失敗しました。再確認してください。":s.at?"最終確認 "+s.at+" · 要確認 "+(e.automation.mailReviews||
[]).length+"件"+(s.remaining?" · 続きあり":""):"未接続",a=n.getProperty("hourly")==="yes",i=e.automation.mailReviews||[],l=i.length?"<details><summary>メール要確認 "+
i.length+'件</summary><button class="btn" id="review-all" aria-expanded="false" aria-controls="review-confirm">すべて確認済みにする（'+i.length+'件）</button><div id="rev\
iew-confirm" hidden>この一覧から外します。Gmailの既読状態・予定・在庫は変わりません。<div><button class="btn" id="review-cancel">キャンセル</button> <button class="btn" data-batch="'+
Fr(i)+'">'+i.length+"件を確認済みにする</button></div></div>予定には未反映です。Gmailでご確認ください。"+i.map(g=>"<p>"+_(g.date)+" · "+_(g.domain)+' <\
button class="btn" data-checked="'+_(g.key)+'">確認済みにする</button></p>').join("")+"</details>":"",u='<div class="warning" id="mail">抽選メール · '+(a?"1時間ごと":
"自動確認オフ")+"<br>"+o+'<br><button id="sync" class="btn">'+(a?"今すぐ確認":"自動取込を開始")+"</button>"+l+"</div>",c=new Date,f={...e,transactions:e.transactions.
map(g=>{let y=e.automation.expenses?.["tx-"+g.id];if(g.type!=="sale")return g;let b=e.automation.travel?.["tx-"+g.id]?.value??0;return{...g,acquisitionCost:y?.cost??g.acquisitionCost,
fee:(y?.fee??g.fee??0)+b}})};return{html:gr(f,e.revision,String(t.month||""),c,String(t.type||"all"),"",{reporting:!0,selectedDate:String(t.date||"")}).replace('<div class="metrics\
">',g=>ur(e,_,c)+tr(e,_,c)+Ve(e)+g).replace('<section class="panel" id="history">',g=>g+oi(e)+Je(e,_,it())).replace("確定売却益","売却益（原価判明分）").replace("件の原\
価・費用確認済み売却","件の原価判明 · 費用空欄は0円").replaceAll("確定利益 ","純利益 ").replace("STAGING · ","").replace('<main id="top">','<main id=\
"top">'+u+si(e)).replace("Toreca Vault · ステージング","Toreca Vault").replace(/<div class="warning">.*?<\/div>/,'<div class="warning">本人限定 · この台帳の登録分のみ集計しています。過去の参照分を含む年別収支\
は履歴から確認できます。</div>'),message:r,view:["inventory","calendar","history"].includes(t.view)?t.view:"top",focus:!!t.date}}function rt(e={},t=""){let r=Dr(it(),e,
t).replace(/<script[^>]*><\/script>/g,"").replace("内容を確認してください。注文は","シングルは指定なしで美品登録。売却時は査定結果と実際の単価を入力してください。注文は").
replace('<button name="action" value="submit">',n=>"<details"+(e.ticket?" open":"")+'><summary>チャット連携（任意）</summary><label>引き継ぎ受付ID<input name="ticket" maxlength="26" value="'+
_(e.ticket)+'" '+(e.pendingId&&e.ticket?"readonly":"")+"></label><small>通常の報告は空欄のままで送信できます。</small></details>"+n).replace("端末内で読み取り",
"端末内で確認").replace("写真は送信されません。読み取った文字は送信前に編集できます。","写真は端末内だけで表示します。文字認識非対応の機種では商品・金額を入力してください。");
return{html:e.pendingId?r.replace('<select name="kind">',n=>'<input type="hidden" name="pendingId" value="'+_(e.pendingId)+'">'+n):r,view:"report"}}function ai(){return HtmlService.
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
  .finance textarea,.finance input{display:block;width:100%;font-size:16px;background:#101e30;color:white;border:1px solid #537085;padding:9px;border-radius:9px;margin:6px 0}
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
</script></body></html>`).setTitle("Toreca Vault").addMetaTag("viewport","width=device-width, initial-scale=1")}function ci(e){let t="selfcheck",r=Utilities.getUuid();if(e.setProperty(
t,r),e.getProperty(t)!==r)throw Error("storage");e.deleteProperty(t);let n=ve(),s={kind:"購入",product:"動作確認用BOX",store:"架空店",date:it(),category:"BOX",quantity:"2",
condition:"あり",price:"1000"};for(let l of[s,{...s,kind:"売却",quantity:"1",price:"2300",fee:"100"}])for(let u=0;u<2;u++)n=At(n,se(l)).state;let o=PropertiesService.getUserProperties(),
a={getProperty:l=>o.getProperty("test:"+l),getProperties:()=>Object.fromEntries(Object.entries(o.getProperties()).filter(([l])=>l.startsWith("test:")).map(([l,u])=>[l.slice(5),u])),
setProperty:(l,u)=>o.setProperty("test:"+l,u),setProperties:l=>o.setProperties(Object.fromEntries(Object.entries(l).map(([u,c])=>["test:"+u,c])))};ot(a,n);let i=st(a);if(i.transactions.
length!==2||i.inventoryLots[0].quantity!==1||i.transactions[1].total!==2300||i.transactions[1].acquisitionCost!==1e3||i.transactions[1].fee!==100)throw Error("test");return"隔離テスト成功\
 · 購入1件・売却1件・残り1BOX・売上2,300円・利益1,200円。台帳への追加なし。"}function li(e){var o;if(!e||JSON.stringify(e).length>8e3)throw Error("inva\
lid");let{action:t,form:r={},options:n={}}=e;if(t==="preview"){let a=Er(r.text,it(),r.fromPhoto==="yes");return rt(a,a.multiple?"商品を1つずつ入力してください。":"入力\
欄をご確認ください。まだ登録していません。")}if(t==="sync"){let a=PropertiesService.getUserProperties(),i=Xr(!0);return R(st(a),{view:"calendar"},i)}let s=LockService.
getUserLock();s.waitLock(1e4);try{let a=PropertiesService.getUserProperties(),i=st(a);if(["variant","pastReceipt","refs","cards","stockCards","supplement"].includes(t)){let b=t==="\
pastReceipt"||t==="refs"||t==="supplement"?{view:"history"}:{},v;try{v=t==="variant"?rr(i,r):t==="pastReceipt"?Ye(i,r.rows,Pt):t==="refs"?Fe(i,r.rows,it()):t==="cards"?Ge(i,r.rows,
it()):t==="stockCards"?Ze(i,r.rows,it()):Xe(i,r)}catch{return R(st(a),b,"未反映です。型番・加工・日付・金額・照合IDを確認してください。")}if(!v)return R(
i,b,"追加・変更はありません。");i.revision++;let w=ot(a,i);return R(w,b,(t==="variant"?"版の確認 ":t==="pastReceipt"?"棚卸前の売却 ":t==="cards"?"シングル価格 ":
t==="refs"?"参照明細 ":t==="stockCards"?"保有カード ":"収支補足 ")+v+(t==="stockCards"?"枚":"件")+"を保存しました。")}if(t==="opening"||t==="prices"){let y=t===
"prices",b;try{b=y?lr(i,r.prices):pr(i,r.boxes,it())}catch{return R(st(a),{},"未反映です。形式・状態・投稿日時・重複を確認してください。")}if(!b)return R(
i,{},"追加・変更はありません。");let v=ot(a,i);if(JSON.stringify(v.marketQuotes)!==JSON.stringify(i.marketQuotes)||JSON.stringify(v.inventoryLots)!==JSON.stringify(i.inventoryLots))
throw Error("verify");return R(v,{},y?"買取価格 "+b+"件を反映しました。":"現在庫 "+b+"点を登録しました。購入・売却履歴には加えていません。")}
if(t==="checkedAll"){let y=i.automation.mailReviews||[];return y.length?n.token!==Fr(y)?R(i,{},"一覧が更新されたため変更していません。もう一度ご確認ください。"):
(i.automation.mailReviews=[],R(ot(a,i),{},y.length+"件を確認済みにしました。Gmail・予定・在庫は変更していません。")):R(i,{},"要確認のメールはありません。")}
if(t==="checked")return i.automation.mailReviews=(i.automation.mailReviews||[]).filter(y=>y.key!==n.id),R(ot(a,i),{},"確認済みにしました。在庫と予定は変更していません。");
if(t==="lookupTicket")return R(i,{view:"history"},Ne(i,Mr(r)));if(t==="check")return R(i,{},ci(a));let l=i.automation.pending||[],u=l.find(y=>y.id===(t==="submit"?r.pendingId:n.id));
if(t==="resume"||t==="dismiss"||t==="submit"&&r.pendingId){if(!u)return R(i,{},"すでに処理された報告です。履歴をご確認ください。");if(t==="dismiss")return u.
form.ticket&&((o=i.automation).dismissedTickets??(o.dismissedTickets=[])).push(u.form.ticket),i.automation.pending=l.filter(b=>b.id!==u.id),R(ot(a,i),{},"待ち一覧から外しました。取引履歴と在庫は変更していま\
せん。");let y=u.form.kind==="注文";if(t==="resume")return rt({...u.form,pendingId:u.id,...y?{kind:"受取",date:it()}:{}},y?"実際の受取日、数量、金額を確認してください。":
"対象の在庫と数量をご確認ください。");if(r.kind!==(y?"受取":u.form.kind))return R(i,{},"取引の種類をご確認ください。")}if(t==="report"){if(!n.pickup)
return rt();let y=i.lotteries.filter(b=>b.id===n.pickup&&b.source==="livepocket"&&b.status==="当選"&&b.receiptStatus==="未受取");return y.length!==1?R(i,{view:"calendar"},"未受取\
の当選が見つかりません。"):rt({kind:"受取",store:y[0].store,product:y[0].title,pickup:y[0].id},"実際に受け取った日に送信してください。")}if(t!=="su\
bmit")return R(i,n);let c=u?.form.ticket||Mr(r);if(c){if(!_r(c))return rt(r,Ne(i,c));if(i.transactions.some(y=>y.ticket===c)||l.some(y=>y!==u&&y.form.ticket===c)||i.automation.dismissedTickets?.
includes(c))return R(i,{view:"history"},"追加していません。"+Ne(i,c));r.ticket=c}if(r.date>it())return rt(r,"未来の日付は登録できません。");let f,p;try{if(r.
kind==="注文"){let m=se({...r,kind:"購入"});if(!/^20\d\d-\d\d-\d\d$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||new Date(r.date).toISOString().slice(0,10)!==r.date)throw new TypeError;
return Ur(a,i,r,m)}p=se(r),p.category==="カード"&&p.type==="purchase"&&["","良品"].includes(p.condition)&&(p.condition="美品");let y=p.type==="sale"&&p.category==="カード"?
p.condition:"";y==="良品"&&(p.condition="美品");let b=p.requestId,v=Pt(JSON.stringify(p)),w=i.transactions.find(m=>m.requestId===b);if(w)return R(i,{view:"history"},w.reportDigest===
v?"反映済みです。重複登録していません。":"同じ取引番号で内容が異なるため、追加していません。別取引の場合のみ識別番号を指定してください。");
if(p.type==="sale"&&p.category==="カード"&&!r.separate&&i.transactions.some(m=>m.source==="past-receipt"&&m.date===p.date&&(m.store===p.store||m.total===p.quantity*p.unitPrice)))
return rt(r,"同日の買取票を登録済みです。別の売却に限り識別番号を入力してください。");if(p.type==="sale"&&!r.separate&&i.automation.salesRef?.some(
m=>m.date===p.date&&m.gross===p.quantity*p.unitPrice&&m.category===p.category))return rt(r,"参照明細に同日・同分類・同額の売却があります。別取引の場合のみ識別番号を指定してください。");
if(p.type==="sale"&&p.category==="カード"){let m=i.inventoryLots.filter(S=>S.category==="カード"&&xt(S.product).toLowerCase()===xt(p.product).toLowerCase()&&(!p.cardSet||xt(S.
set).toLowerCase()===xt(p.cardSet).toLowerCase()));if(new Set(m.map(S=>S.variant||"通常")).size>1)throw Error("ambiguous finish")}if(f=At(i,y?{...p,condition:""}:p),f.duplicate)return R(
i,{view:"history"},"処理済みです。");let h=f.state.transactions.find(m=>m.requestId===b);y&&(h.assessment=y==="良品"?"美品":y,h.breakdown=[{product:"買取査定 "+h.assessment,
amountYen:h.total}]),h.reportDigest=v,c&&(h.ticket=c),u&&(h.pendingId=u.id,f.state.automation.pending=l.filter(m=>m.id!==u.id))}catch(y){if(y.message==="capacity")throw y;return!u&&
p&&["sale","open-box","open-packs","remove-shrink"].includes(p.type)&&/insufficient|not found|ambiguous|absent/i.test(y.message)&&!y.reasonCode?Ur(a,i,r,p):y.reasonCode==="report-m\
atch"?rt(r,"同じ取引の候補があります。別件に限り識別番号を入力してください。"):y.reasonCode==="pickup-match"?rt(r,"商品・店舗・受取日と当選内容をご確認ください。"):
rt(r,y instanceof TypeError?"分類・数量・日付を確認してください。売却には売却先と単価が必要です。":"確認待ちです。在庫数、商品名、店舗、状態をご確認ください。未登録です。")}
let g=ot(a,f.state);if(g.transactions.filter(y=>y.requestId===p.requestId).length!==1)throw Error("receipt");return R(g,{view:"history"},"履歴への反映を1件確認しました。")}finally{
s.releaseLock()}}function Xr(e=!1){let t=PropertiesService.getUserProperties(),r=LockService.getUserLock();if(!r.tryLock(8e3))return"処理中です。少し待って再確認してください。";
let n="読込";try{let s=st(t),{state:o,checked:a,added:i,remaining:l,review:u}=zr(s,p=>{n=p});n="保存";let c=a?ot(t,o):st(t);if(c.revision!==o.revision||c.transactions.length!==
s.transactions.length||c.inventoryLots.length!==s.inventoryLots.length)throw Error("verify");if(e){if(n="定期設定",Kr()!==1)throw Error("trigger");t.setProperty("hourly","yes")}
let f={at:new Date(Date.now()+324e5).toISOString().slice(0,16).replace("T"," "),checked:a,added:i,review:u,remaining:l,count:c.lotteries.length};return t.setProperty("mailStatus",JSON.
stringify(f)),"メール確認 "+a+"件・反映 "+i+"件・確認待ち "+u+"件・予定 "+c.lotteries.length+"件"}catch(s){let o=String(s?.message||""),a=[[/has not been used|not enabled|disabled|accessNotConfigured/i,
"API未有効"],[/insufficient|permission|authorization|scope|access denied/i,"権限"],[/quota|rate limit|too many/i,"回数制限"],[/capacity|too large/i,"容量"],[/decode|byte|base64/i,
"本文形式"],[/not a function/i,"実行形式"],[/parameter|arguments|invalid/i,"引数"],[/not defined/i,"未定義"],[/trigger/i,"実行数"],[/verify|checksum/i,"保存照合"]].
find(([i])=>i.test(o))?.[1]||"未分類";return t.setProperty("mailStatus",JSON.stringify({error:!0,stage:n,code:a})),"メールの同期を完了できませんでした。"+n+" ·\
 "+a}finally{r.releaseLock()}}return ln(ui);})();

function doGet(){return Vault_.home()}
function vaultRequest(data){return Vault_.request(data)}
function hourlyLivePocket_(){Vault_.sync(false)}
