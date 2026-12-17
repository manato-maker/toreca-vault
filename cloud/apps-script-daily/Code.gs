var Vault_=(()=>{var ge=Object.defineProperty;var tn=Object.getOwnPropertyDescriptor;var en=Object.getOwnPropertyNames;var rn=Object.prototype.hasOwnProperty;var nn=(e,t)=>{for(var r in t)ge(e,r,{get:t[r],enumerable:!0})},on=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let c of en(t))!rn.call(e,c)&&c!==r&&ge(e,c,{get:()=>t[c],
enumerable:!(n=tn(t,c))||n.enumerable});return e};var sn=e=>on(ge({},"__esModule",{value:!0}),e);var si={};nn(si,{home:()=>ni,read:()=>st,request:()=>oi,save:()=>ot,sync:()=>Ur});function Me(e){let t=0;for(let r of e){let n=r.codePointAt(0);t+=n<=127?1:n<=2047?2:n<=65535?3:4}return t}var z={byteLength:Me};var ye="owner-chat-researched-single-buyback-v1";function mt(e){if(!/^\d{4}-\d{2}-\d{2}$/.test(e))return NaN;let t=Date.parse(e+"T00:00:00+09:00");return Number.isFinite(t)&&new Date(
t+9*36e5).toISOString().slice(0,10)===e?t:NaN}function Qt(e,t,r=new Date){if(t?.category!=="カード"||!Array.isArray(e)||!(r instanceof Date)||Number.isNaN(r.getTime()))return[];
let n=e.filter(c=>{if(c.quoteBasis!==ye||c.status!=="review"||c.evidenceVerified!==!1||c.postUrl!==""||c.lotId!==t.id||c.category!=="カード"||String(c.condition||"")!==String(t.
condition||"")||String(c.productKey||"")!==String(t.productKey||t.product||"")||!Number.isSafeInteger(c.price)||c.price<=0)return!1;let i=mt(String(c.reportedDate||""));return Number.
isFinite(i)&&r.getTime()>=i&&r.getTime()-i<=7*864e5});return n.length?(n.sort((c,i)=>String(i.reportedDate).localeCompare(String(c.reportedDate))),n.filter(c=>c.reportedDate===n[0].
reportedDate)):[]}var H=e=>e==null?"未確定":e.toLocaleString("ja-JP")+"円",Z=e=>Number.isSafeInteger(e)&&e>=0,J=e=>{if(!e)return null;if(!/^\d{1,10}$/.test(e))throw Error("amount");return Number(
e)},at=e=>String(e??"").normalize("NFKC").trim(),he=["BOX","パック","カード","その他"],an=["BOX・未開封品","バラパック","シングル","その他"],Ue=e=>an[he.indexOf(
e)]||"その他",Et=e=>Z(e.gross)&&Z(e.cost)&&(e.fee==null||Z(e.fee))?e.gross-e.cost-(e.fee??0)-(e.extra??0):null;function Rt(e){return e.transactions.filter(r=>r.type==="sale").map(
r=>({key:"tx-"+r.id,date:r.date,product:r.product,category:r.category,store:r.store,quantity:r.cardCount||r.quantity,gross:Z(r.total)?r.total:Z(r.price)?r.price*r.quantity:null,cost:r.
acquisitionCost??null,fee:r.fee??null,source:r.receipt?"棚卸前レシート":"現台帳",note:r.breakdown?.map(n=>n.product+" "+n.amountYen+"円").join(" / ")})).concat(e.automation.
salesRef||[]).map(r=>{let n=e.automation.expenses?.[r.key],c=e.automation.travel?.[r.key];return c&&(r={...r,extra:c.value,note:[r.note,c.note].filter(Boolean).join(" / ")}),n?{...r,
...n,note:[r.note,n.note].filter(Boolean).join(" / ")}:r}).sort((r,n)=>n.date.localeCompare(r.date))}function _e(e,t,r){var o;let n=(o=e.automation).salesRef??(o.salesRef=[]),c=Rt(
e),i=0;for(let s of t.trim().split(/\r?\n/)){let l=s.split("|").map(at),[u,a,g,p,d,m,b,v,h,y,w]=l;if(l.length!==10&&l.length!==11||w&&w.length>160||!/^(old|review)-[a-zA-Z0-9_-]{1,64}$/.
test(u)||!Number.isFinite(mt(a))||a>r||!he.includes(g)||!p||!d||!J(b)||m&&!J(m)||y&&!/^-?\d{1,10}$/.test(y))throw Error("row");let S={key:u,date:a,category:g,product:p,store:d,quantity:J(
m),gross:J(b),cost:J(v),fee:J(h),old:y?Number(y):null,source:u.startsWith("review-")?"受付・照合待ち":u.startsWith("old-intake")?"受付表":"旧台帳",...w?{note:w}:{}},E=n.
find(C=>C.key===u);if(!(E&&JSON.stringify(E)===JSON.stringify(S))){if(E||c.some(C=>C.date===a&&C.gross===S.gross&&C.product===p&&C.store===d))throw Error("duplicate");n.push(S),c.push(
S),i++}}return i}function Fe(e,t){var s,l;let r=Rt(e).find(u=>u.key===t.key);if(!r||r.source==="受付・照合待ち")throw Error("source");if(t.extra!=null){let u=J(at(t.extra)),
a=at(t.note);if(!a||a.length>160||u===null)throw Error("travel");if(r.extra===u)return 0;if(String(r.extra??"")!==t.previous)throw Error("stale");return((s=e.automation).travel??(s.
travel={}))[r.key]={value:u,note:a},1}let n=J(at(t.cost))??r.cost,c=J(at(t.fee))??r.fee,i=at(t.note);if(!i||i.length>160||n==null&&c==null||Z(r.cost)&&r.cost!==n||Z(r.fee)&&r.fee!==
c)throw Error("conflict");if(r.cost===n&&r.fee===c)return 0;let o=e.automation.expenses?.[r.key]?.note;return((l=e.automation).expenses??(l.expenses={}))[r.key]={cost:n,fee:c,note:[
o,i].filter(Boolean).join(" / ")},1}var cn=e=>{let t=String(e??"");return'"'+(typeof e=="string"&&/^\s*[=+@\-]/.test(t)?"'":"")+t.replaceAll('"','""')+'"'};function ln(e){return[["\
照合ID","出典","日付","区分","商品","店舗","数量","売上","売却分原価","基本費用","追加交通費等","純利益（基本費用空欄は0円）","旧表示利益",
"根拠"],...e.map(t=>[t.key,t.source,t.date,Ue(t.category),t.product,t.store,t.quantity,t.gross,t.cost,t.fee,t.extra,Et(t),t.old,t.note])].map(t=>t.map(cn).join(",")).join(`\r
`)}function Bt(e,t){let r=t.filter(s=>Et(s)!==null),n=(s,l)=>l.reduce((u,a)=>u+s(a),0),c=t.filter(s=>Z(s.gross)&&Z(s.cost)),i=t.length-r.length,o=t.filter(s=>s.old!=null);return"<a\
rticle><b>"+e+" · "+t.length+"件</b><p>売上 "+H(t.every(s=>Z(s.gross))?n(s=>s.gross,t):null)+"<br>純利益 "+(i?"未確定":"")+(r.length?i?"（原価判明分 "+H(n(Et,r))+"）":
H(n(Et,r)):i?"":"取引なし")+(c.length?"<br>費用控除前の粗利益 "+H(n(s=>s.gross-s.cost,c))+"（原価判明 "+c.length+"件）":"")+"</p><small>原価判明分の原価 "+
H(r.length?n(s=>s.cost,r):null)+" · 費用 "+H(r.length?n(s=>(s.fee??0)+(s.extra??0),r):null)+"<br>未確定 "+i+"件"+(o.length?" · 旧表示利益 "+H(n(s=>s.old,o))+"（"+o.length+
"件）":"")+"</small></article>"}function Xe(e,t,r){let n=Rt(e),c=n.filter(a=>a.source==="受付・照合待ち"),i=n.filter(a=>a.source!=="受付・照合待ち"),o=[...new Set([
r.slice(0,4),...n.map(a=>a.date.slice(0,4))])].sort().reverse(),s=a=>Bt("シングルを除く",a.filter(g=>g.category!=="カード"))+Bt("シングル込み",a)+he.map(g=>a.some(p=>p.
category===g)?Bt(Ue(g),a.filter(p=>p.category===g)):"").join(""),l=a=>"<article>"+t(a.date)+" · "+t(a.store)+" · "+t(a.source)+"<br><b>"+t(a.product)+"</b> "+(a.quantity==null?"":
a.quantity+"点")+"<br>売上 "+H(a.gross)+" · 純利益 "+H(Et(a))+"<br><small>原価 "+H(a.cost)+" · 費用 "+(a.fee==null?"0円（空欄）":H(a.fee))+(a.extra!=null?" · 追加費用 "+
H(a.extra):"")+" "+t(a.note||"")+"</small>"+((Et(a)===null||a.fee==null)&&a.source!=="受付・照合待ち"?'<details><summary>原価・費用を補足（片方のみ可）</summary><form data-action="suppleme\
nt"><input name="key" type="hidden" value="'+t(a.key)+'">'+[["cost","売却分の原価合計",a.cost],["fee","送料・手数料など（追加費用を除く）",a.fee]].map(([g,
p,d])=>"<label>"+p+'（円）<input name="'+g+'" type="number" min="0" '+(Z(d)?'readonly value="'+d+'"':"")+"></label>").join("")+'<label>根拠・内訳<input required name="note" maxlength\
="160"></label><button class="btn">補足を保存</button></form></details>':"")+(a.source==="受付・照合待ち"?"":'<details><summary>追加の交通費などを設定</summary><form data-action="\
supplement"><input type="hidden" name="key" value="'+t(a.key)+'"><input type="hidden" name="previous" value="'+(a.extra??"")+'"><label>この明細に配分する合計額（円）<input type="number" name="ext\
ra" min="0" required value="'+(a.extra??"")+'"></label><p>同じ交通費は一度だけ計上してください。入力済みの追加額は置き換わります。</p><label>根拠・内訳<input required name="note" maxlength="160"></label><button class="btn\
">追加費用を保存</button></form></details>')+"</article>",u=(a,g)=>'<button class="btn" data-csv="'+g+'">明細CSVを保存</button><textarea hidden>'+un(ln(a))+"</textarea>";
return'<section class="panel finance" id="annual"><h2>売却収支</h2><p>1月〜12月 · 売上から売却分の原価と費用を引いて集計。送料・手数料の空欄は0円で計算し、原価不明分は利益に含めません。旧表示利益は参考値です。照合待ちは集計外です。</p><details><summary>累計 · '+
i.length+"件</summary>"+s(i)+"</details>"+o.map(a=>{let g=i.filter(p=>p.date.startsWith(a+"-"));return"<details><summary>"+t(a)+"年 · "+g.length+"件</summary>"+s(g)+(g.length?u(
g,a)+"<details><summary>売却明細と未確定の内訳</summary>"+g.map(l).join("")+"</details>":"")+"</details>"}).join("")+(c.length?"<details><summary>照合待ち · "+c.length+
"件（集計外）</summary>"+u(c,"pending")+c.map(l).join("")+"</details>":"")+(e.automation.openingBoxes?"<details><summary>初回棚卸より前のシングル買取票</summary><p>"+
t(e.automation.openingBoxes.date)+'より前の売却専用。現物は減らさず履歴・売上に1件追加します。</p><form data-action="pastReceipt"><label>買取票の明細<textarea required name="rows" rows="6" placeholder="日付|店|伝票番号|総枚数\
|合計&#10;品名|枚数|単価"></textarea></label><button class="btn">棚卸前の売却を記録</button></form></details>':"")+'<details><summary>過去の売却を参照用に追加</summary><p>在庫・取\
引履歴には追加しません。原価・費用は不明なら空欄にします。</p><form data-action="refs"><label>売却参照データ<textarea name="rows" rows="4" required maxlength="7400" placeholder="old-ID|日付|区分|商品|店|数量|売上|原価|費用|旧表示利益|根拠\
（任意）"></textarea></label><button class="btn">参照用に保存</button></form></details></section>'}function un(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").
replaceAll(">","&gt;")}function Je(e,t,r){let n=t.trim().split(/\r?\n/),c=n.shift().split("|").map(at),[i,o,s,l,u]=c,a=e.automation.openingBoxes?.date;if(!a||c.length!==5||!Number.
isFinite(mt(i))||i>=a||!o||!/^[a-zA-Z0-9-]{2,50}$/.test(s)||!J(l)||!J(u)||!n.length||n.length>100)throw Error("header");let g=0,p=0,d=n.map(v=>{let h=v.split("|").map(at),[y,w,S]=h;
if(h.length!==3||!y||!J(w)||J(S)===null)throw Error("item");return g+=+w,p+=w*S,{product:y+" ×"+w,quantity:+w,unitPrice:+S,amountYen:w*S}});if(g!==+l||p!==+u)throw Error("totals");
let m="past-"+r(JSON.stringify([i,o,s])),b=e.transactions.find(v=>v.id===m);if(b&&b.total===p&&JSON.stringify(b.breakdown)===JSON.stringify(d))return 0;if(b||Rt(e).some(v=>v.date===
i&&v.category==="カード"&&(v.store===o||v.gross===p))||e.automation.pending?.some(v=>v.form?.category==="カード"&&v.form.date===i))throw Error("match");return e.transactions.
push({id:m,requestId:m,type:"sale",category:"カード",date:i,store:o,receipt:s,breakdown:d,product:"シングルまとめ売り "+g+"枚 · "+s,quantity:1,cardCount:g,price:p,total:p,
acquisitionCost:null,fee:null,source:"past-receipt"}),e.auditLog.push({mutationId:m,transactionId:m,revision:e.revision+1,kind:"past-receipt"}),1}function Ye(e){if(!e.automation.salesRef?.
length)return"";let t=Rt(e).filter(r=>r.source!=="受付・照合待ち");return'<section class="panel finance"><h2>累計収支（参照明細込み）</h2>'+Bt("シングルを除く",
t.filter(r=>r.category!=="カード"))+Bt("シングル込み",t)+"<p>送料・手数料の空欄は0円で計算。原価不明分は利益に含めません。年別の内訳・CSVは「履歴」から確認できます。</p></section><h2>現台帳のみ</h2>"}var Wt=e=>String(e??"").normalize("NFKC").trim(),Ot=e=>Wt(e).toUpperCase().replace(/\s+/g," "),Gt=e=>/^[A-Z0-9-]{1,14} \d{1,4}\/(?:\d{1,4}|[A-Z0-9-]+-P)$/.test(Ot(e)),Ve=e=>e.toLocaleString(
"ja-JP")+"円",zt=e=>e.inventoryLots.filter(t=>t.category==="カード"&&t.quantity>0),Dt=e=>e.variant||"通常",He=e=>JSON.stringify([Wt(e.product),Ot(e.set),Dt(e)]);function Qe(e){
let t=new Set;for(let r of zt(e))(!r.condition||r.condition==="良品")&&(r.condition="美品",t.add(r.id));for(let r of e.marketQuotes)t.has(r.lotId)&&r.category==="カード"&&(!r.
condition||r.condition==="良品")&&(r.condition="美品")}function We(e,t,r){if(e.automation.cardOpening||zt(e).length||e.transactions.some(i=>i.category==="カード"&&i.source!==
"past-receipt")||e.automation.pending?.some(i=>i.form?.category==="カード"))return 0;let n=new Set,c=t.trim().split(/\r?\n/).map((i,o)=>{let s=i.split("|").map(Wt),[l,u,a,g,p]=s;
if(s.length!==5||!l||!Gt(u)||!a||!/^\d{1,3}$/.test(g)||!+g||p&&!/^[1-9]\d{0,7}$/.test(p))throw Error("invalid card");let d=Ot(u)+"|"+a;if(n.has(d))throw Error("duplicate");return n.
add(d),{id:"card-opening-"+o,product:l,productKey:l,category:"カード",set:u,variant:a,quantity:+g,unitCost:p?+p:null,condition:"美品",source:"owner-opening"}});return e.inventoryLots.
push(...c),e.automation.cardOpening=r,c.reduce((i,o)=>i+o.quantity,0)}function Ge(e,t,r){let n=zt(e),c=0;for(let i of t.trim().split(/\r?\n/)){let o=i.split("|").map(Wt),[s,l,u,a,g,
p]=o,d=mt(r)-mt(g);if(o.length!==6||!Gt(l)||!s||!u||u==="要確認"||!/^[1-9]\d{0,7}$/.test(a)||!Number.isFinite(d)||d<0||d>=7*864e5||!/^https:\/\/(?:premium\.gamepedia\.jp\/pokeca\/(?:card\/|card-list\?page=)|(?:www\.)?cardrush-pokemon\.jp\/|(?:www\.)?kaitori-toretoku\.jp\/)[A-Za-z0-9%_.?=&+/-]+$/.
test(p))throw Error("invalid quote");let m=n.filter(b=>He(b)===He({product:s,set:l,variant:u})&&b.condition==="美品"&&!b.identityNeedsReview);if(!m.length)throw Error("not held");
for(let b of m){let v=p.includes("premium.gamepedia.jp/")?"カードラッシュ（攻略大百科経由）":p.includes("kaitori-toretoku.jp/")?"トレトク":"カードラッシュ",
h=e.marketQuotes.find(y=>y.origin==="single-price"&&y.lotId===b.id&&y.sourceStore===v);h&&h.reportedDate>g||h&&h.reportedDate===g&&h.price===+a&&h.link===p||(h&&e.marketQuotes.splice(
e.marketQuotes.indexOf(h),1),e.marketQuotes.push({origin:"single-price",lotId:b.id,productKey:b.productKey||b.product,cardIdentity:Ot(l),category:"カード",condition:b.condition,
claimedFinish:u,price:+a,unit:"card",sourceStore:v,quoteBasis:ye,status:"review",evidenceVerified:!1,postUrl:"",link:p,reportedDate:g}),c++)}}return c}function Ze(e,t,r){let n=0,c=0,
i=0,o=zt(e).map(s=>{c+=s.quantity;let l=Qt(e.marketQuotes,s,r).sort((u,a)=>a.price-u.price)[0];return l&&(n+=l.price*s.quantity,i+=s.quantity),"<article><b>"+t(s.product)+"</b> × "+
s.quantity+"<br>"+t(s.set||"型番未確認")+" · "+t(Dt(s))+" · "+t(s.condition||"状態未確認")+"<br>"+(l?Ve(l.price)+" / 枚 · "+t(l.reportedDate)+"<br>"+(l.link?'<a targe\
t="_blank" rel="noopener noreferrer" href="'+t(l.link)+'">'+t(l.sourceStore)+"</a>":t(l.sourceStore)):"価格未確認")+pn(s,t)+"</article>"}).join("");return'<section class="pane\
l finance"><h2>シングルの参考評価額</h2><strong>'+(i?Ve(n):"未算定")+"</strong> · "+i+"/"+c+"枚<details><summary>カード別の買取価格</summary><p>型番・加工・状態が一致する調査価格。掲載日から7日以内の参考値だ\
けを合算します。</p>"+o+'<details><summary>シングル価格を更新</summary><form data-action="cards"><label>シングル買取データ<textarea name="rows" required rows="4" maxlength="7200" placeholder\
="商品|型番|加工|単価|掲載日|出典URL"></textarea></label><button class="btn">シングル価格を反映</button></form></details>'+(!c&&!e.automation.cardOpening&&!e.
transactions.some(s=>s.category==="カード"&&s.source!=="past-receipt")?'<details><summary>初回のみ · シングル現物登録</summary><form data-action="stockCards"><label>保有カードデータ<textarea requir\
ed name="rows" rows="4" placeholder="商品|型番|加工|枚数|原価単価"></textarea></label><button class="btn">保有分のみ登録</button></form></details>':"")+"</detail\
s></section>"}var tr=["通常","ミラー","モンスターボールミラー","マスターボールミラー","袋入り未開封","開封済み"];function pn(e,t){return Dt(e)!==
"要確認"||!Gt(e.set)?"":'<form data-action="variant"><input type="hidden" name="id" value="'+t(e.id)+'"><label>'+t(e.set)+' の版<select required name="variant"><option value="">版を\
選択</option>'+tr.map(r=>"<option>"+r+"</option>").join("")+'</select></label><button class="btn">'+t(e.product)+"の版を保存</button></form>"}function er(e,{id:t,variant:r}){
let n=zt(e),c=n.find(i=>i.id===t);if(!c||!Gt(c.set)||!tr.includes(r))throw Error("variant");if(Dt(c)===r)return 0;if(Dt(c)!=="要確認"||n.some(i=>Ot(i.set)===Ot(c.set)&&Dt(i)===r))
throw Error("conflict");return c.variant=r,1}var dn=[{key:"mimi",test:/買取ミミ|mimi_kaitori/i,account:"mimi_kaitori"},{key:"allium",test:/カードショップアリウム|アリウム|cardshop_allium/i,account:"cardshop\
_allium"},{key:"kuro",test:/トレカショップKURO|カードショップKURO|kuro_tcg/i,account:"kuro_tcg"},{key:"cardrush",test:/カードラッシュ/i,domains:["cardrush-poke\
mon.jp","www.cardrush-pokemon.jp"]},{key:"toretoku",test:/トレトク/i,domains:["kaitori-toretoku.jp","www.kaitori-toretoku.jp"]},{key:"amtaf",test:/AMTAF/i,account:"AMTAF_SHOP"}],
nr=/希望小売価格|メーカー希望|公式定価|定価|参考小売|retail|msrp|販売価格/i,fn=new Set(["review","unavailable","expired","superseded","availability_unconf\
irmed","rejected"]),xi=540*60*1e3,Kt=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]+/g,"").trim();function rr(e){let t=Kt(e).replace(/[-_・]/g,"");
return["あり","有","有り","シュリンク有","シュリンク有り","シュリンクあり","シュリンク付き","シュリンク付"].includes(t)?"shrink":["なし","無",
"無し","シュリンク無","シュリンク無し","シュリンクなし"].includes(t)?"no-shrink":["テープあり","テープ有り","テープ付き","テープ付","テープ有"].
includes(t)?"tape":["テープなし","テープ無し","テープ無"].includes(t)?"no-tape":t}function gn(e){let t=Kt(e);return t.includes("スタートデッキ100")?/白箱|詰め合わせ|カートン|assortment|whitebox/.
test(t)?"starter-deck-100-white-box":"starter-deck-100-retail-single":""}function bt(e){let t=e?.buybackYen??e?.price;return!Number.isSafeInteger(t)||t<=0||e?.buybackYen!=null&&e?.
price!=null&&e.buybackYen!==e.price?null:t}function me(e){let t=String(e.sourceStore||e.source||"");if(nr.test(t))return null;let r=dn.find(n=>n.test.test(t));return!r||e.category===
"カード"&&!["cardrush","toretoku"].includes(r.key)?null:r}function ir(e,t){if(!e||!t||!me({...e,category:t.category})||[e.source,e.sourceStore,e.basis,e.priceBasis,e.priceKind,e.
quoteType].some(s=>nr.test(String(s||"")))||!e.category||String(e.category)!==String(t.category)||e.lotId&&String(e.lotId)!==String(t.id||""))return!1;let r=Kt(e.productKey||e.product),
n=Kt(t.productKey||t.product);if(!r||!n||r!==n)return!1;let c=gn(t.productKey||t.product);if(c&&e.productIdentity!==c)return!1;let i=Kt(e.unit||e.salesUnit),o={BOX:["box","box単品"],
パック:["pack","パック"],カード:["card","カード"],カートン:["case","carton","カートン"]}[t.category];if(!o||!o.includes(i))return!1;if(e.condition===void 0||e.condition===
null||String(e.condition).trim()===""){if(t.condition)return!1}else if(rr(e.condition)!==rr(t.condition))return!1;return bt(e)!==null}function ct(e){if(!e)return null;let t=String(
e),r=/^\d{4}-\d{2}-\d{2}$/.test(t)?Date.parse(t+"T00:00:00+09:00"):Date.parse(t);return Number.isFinite(r)?r:null}function Mt(e,t){let r=String(e.postUrl||e.sourceUrl||"");if(r.length>
2048||/[^\x21-\x7e]|[\\<>"`]|%(?![0-9a-fA-F]{2})/.test(r))return"";let n=/^https:\/\/([a-z0-9.-]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i.exec(r);if(!n)return"";let[,c,i,o="",s=""]=n,l=c.toLowerCase(),
u=i||"/";if(t.account){if(!["x.com","twitter.com","www.x.com","www.twitter.com"].includes(l))return"";let a=/^\/([A-Za-z0-9_]+)\/status\/([0-9]+)\/?$/.exec(u);return!a||a[1].toLowerCase()!==
t.account.toLowerCase()?"":"https://x.com/"+t.account.toLowerCase()+"/status/"+a[2]}return!t.domains?.includes(l)||/(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(u)?"":"https://"+l+u+o+s}
function yn(e,t,r){if(e.fresh===!1||fn.has(String(e.status||"").toLowerCase())||String(e.status||"").toLowerCase()!=="verified"||e.quoteType==="pickup_limited"&&e.availabilityConfirmed!==
!0||!Mt(e,t)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(String(e.postedAt||"")))return!1;let c=ct(e.postedAt);if(c===null||c>r+600*1e3)return!1;
let i=ct(e.validUntil);if(e.validUntil){if(i===null)return!1;let o=/^\d{4}-\d{2}-\d{2}$/.test(String(e.validUntil))?i+1440*60*1e3-1:i;if(r>o)return!1}else if(r-c>1440*60*1e3)return!1;
return!0}function Ut(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r));if(!Number.isFinite(n))return[];let c=new Map;for(let o of Array.isArray(e)?e:[]){if(!ir(
o,t))continue;let s=me({...o,category:t.category});if(!s||!Mt(o,s)||!["verified","expired","superseded","unavailable"].includes(String(o.status||"").toLowerCase()))continue;let l=String(
o.postedAt||"");!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(l)||ct(l)===null||ct(l)>n+600*1e3||(c.has(s.key)||c.set(s.key,[]),c.get(s.key).push(
{quote:o,shop:s,postedAtMs:ct(l)}))}let i=[];for(let o of c.values()){o.sort((u,a)=>a.postedAtMs-u.postedAtMs);let s=o[0]?.postedAtMs,l=o.filter(u=>u.postedAtMs===s);l.some(u=>bt(u.
quote)!==bt(l[0].quote)||u.quote.status!==l[0].quote.status||Mt(u.quote,u.shop)!==Mt(l[0].quote,l[0].shop))||yn(l[0].quote,l[0].shop,n)&&i.push(l[0].quote)}return i.sort((o,s)=>bt(
s)-bt(o)||String(s.postedAt).localeCompare(String(o.postedAt)))}function Zt(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r)),c=(Array.isArray(e)?e:[]).filter(
l=>ir(l,t));if(!c.length||!Number.isFinite(n))return{status:"missing",quote:null,price:null};let i=Ut(c,t,r);if(i.length)return{status:"current",quote:i[0],price:bt(i[0])};let o=c.
filter(l=>["verified","superseded","expired"].includes(String(l.status||"").toLowerCase())&&!!te(l)&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(
String(l.postedAt||""))&&ct(l.postedAt)!==null);o.sort((l,u)=>(ct(u.postedAt||u.quotedAt||u.checkedAt)||0)-(ct(l.postedAt||l.quotedAt||l.checkedAt)||0));let s=o[0]||null;return{status:s?
"stale":"missing",quote:s,price:s?bt(s):null}}function te(e){let t=me(e||{});return t?Mt(e,t):""}function or(e){return String(e?.postedAt||e?.quotedAt||e?.checkedAt||"").slice(0,10)}var ar={mimi_kaitori:"買取ミミ",cardshop_allium:"アリウム",amtaf_shop:"AMTAF"},be=e=>String(e||"").normalize("NFKC").trim(),Nt=e=>be(e).toLowerCase().replace(/\s+/g,""),ee=e=>e.
toLocaleString("ja-JP")+"円",sr=e=>new Date(e+324e5).toISOString().slice(0,19)+"+09:00",_t=e=>JSON.stringify([Nt(e.productKey||e.product),e.condition,e.sourceStore]),re=e=>e.origin===
"daily-box",hn=e=>e==="シュリンクなし"?"なし":e;function cr(e,t,r=Date.now()){let n=new Map(e.marketQuotes.filter(re).map(i=>[_t(i),i])),c=0;for(let i of t.trim().split(/\r?\n/)){
let o=i.split("|").map(be),[s,l,u,a,g=""]=o,p=/^https:\/\/x\.com\/(mimi_kaitori|cardshop_allium|AMTAF_SHOP)\/status\/(\d{19})$/i.exec(a);if(!p||!s||s.length>180||o.length>5||!["あり",
"なし","テープ付き","テープなし","未開封","対象外"].includes(l)||!/^\d{1,7}$/.test(u)||+u<1||!["","限定","終了","当日"].includes(g))throw Error("行の形式や出典を確認し\
てください");if(/カートン|carton|ケース販売/i.test(s))throw Error("BOX単価を確認してください");let d=Math.floor(Number(p[2])/4194304)+1288834974657,m=sr(d);
if(d>r+6e4||r-d>7*864e5)throw Error("投稿日時が対象外です");let b={origin:"daily-box",product:s,category:"BOX",condition:l,unit:"box",sourceStore:ar[p[1].toLowerCase()],postUrl:a,
postedAt:m,price:+u,status:g==="終了"?"unavailable":"verified"};if(g==="限定"&&(b.quoteType="pickup_limited"),(g==="当日"||g==="限定")&&(b.validUntil=m.slice(0,10)),/スタートデッキ100/.
test(s)){if(/白箱|詰め合わせ|カートン|assortment|whitebox/i.test(s))throw Error("デッキ単品と外箱を確認してください");b.productIdentity="starter-deck-10\
0-retail-single"}let v=n.get(_t(b));if(!(v&&v.postedAt>m)){if(g!=="終了"&&[...n.values()].some(h=>Nt(h.product)===Nt(s)&&h.condition===l&&h.status==="verified"&&!h.quoteType&&+u>=
4*h.price))throw Error("単価が大幅に上昇しています。カートン価格を確認してください");if(v&&v.postedAt===m){if(JSON.stringify(v)===JSON.stringify(b))continue;
if(g!=="終了")throw Error("同時刻の価格が競合しています")}n.set(_t(b),b),c++}}return c&&(e.marketQuotes=e.marketQuotes.filter(i=>!re(i)).concat([...n.values()].filter(
i=>r-Date.parse(i.postedAt)<8*864e5)),e.automation.boxChecked=sr(r).slice(0,16).replace("T"," ")),c}function lr(e,t,r){let n=new Map,c=(g,p)=>{let d=hn(g.condition),m=JSON.stringify(
[Nt(g.productKey||g.product),d]);n.has(m)||n.set(m,{...g,condition:d,quantity:0}),n.get(m).quantity+=p};for(let g of e.inventoryLots)g.category==="BOX"&&g.quantity>0&&c(g,g.quantity);
let i=e.marketQuotes,o=0,s=0,l=0,u=[...n.values()].map(g=>{let p=Zt(i,g,r),d=Ut(i,g,r);s+=g.quantity,p.status==="current"&&(o+=g.quantity*p.price,l+=g.quantity);let m=Object.values(
ar).map(b=>{let v=d.find(w=>w.sourceStore===b)||i.find(w=>re(w)&&_t(w)===_t({...g,sourceStore:b}));if(!v||!re(v))return"<div>"+b+"<br>—</div>";let y=d.includes(v)?"":v.status==="\
unavailable"?"終了":v.quoteType==="pickup_limited"?"限定・除外":"期限外";return"<div>"+b+"<br><b>"+ee(v.price)+'</b><br><a target="_blank" rel="noopener noreferrer" href=\
"'+t(v.postUrl)+'">'+t(v.postedAt.slice(5,10))+"</a> "+y+"</div>"}).join("");return"<article><b>"+t(g.product)+" · "+t(g.condition||"状態未設定")+"</b><p>"+(g.quantity?g.quantity+
"点":"参考のみ")+(p.status==="current"?" · 最高 "+ee(p.price)+(g.quantity?" · 小計 "+ee(g.quantity*p.price):""):" · 評価対象外")+'</p><div class="prices">'+m+"</di\
v></article>"}).join(""),a=e.automation.openingBoxes||e.inventoryLots.length||e.transactions.length?"":'<details><summary>初回のみ · BOX現物登録</summary><form id="opening-form"><label>現在庫\
データ<textarea required rows="5" name="boxes" placeholder="商品名|状態|点数|原価単価|照合元|取得日"></textarea></label><button class="btn">現在庫を一度だけ登録</button></form></details>';
return'<section class="panel"  id="box-prices"><h2>BOXの参考評価額</h2><strong>'+(l?ee(o):"未算定")+"</strong> · "+l+"/"+s+'点<p class="minor">最終更新 '+t(e.automation.
boxChecked||"未更新")+"<br>同じ状態の最高額を資産に反映。通常24時間有効。数量限定・期限外は除外。</p><details><summary>3店舗の買取価格を見る</summary>"+
u+'<details><summary>価格データを更新</summary><form id="price-form"><label>買取価格データ<textarea name="prices" maxlength="7200" required rows="4" placeholder="商品名|状態|円単価|X投稿URL"></textarea></l\
abel><button class="btn">価格を反映</button></form></details></details>'+a+"</section>"}function ur(e,t,r){if(e.automation.openingBoxes||e.inventoryLots.length||e.transactions.
length||e.automation.pending?.length)return 0;let n=new Set,c=t.trim().split(/\r?\n/).map((i,o)=>{let s=i.split("|").map(be),[l,u,a,g="",p="",d=""]=s;if(g&&!/^\d{1,8}$/.test(g)||p.
length>100||d&&(!/^20\d\d-\d\d-\d\d$/.test(d)||new Date(d).toISOString().slice(0,10)!==d||d>r))throw Error("invalid source");let m=p?"ref:"+Nt(p):JSON.stringify([Nt(l),u]);if(s.length<
3||s.length>6||!l||l.length>160||n.has(m)||!["あり","なし","未開封","テープ付き","テープなし","対象外"].includes(u)||!/^\d{1,4}$/.test(a)||!+a)throw Error("inva\
lid opening");return n.add(m),{id:"opening-box-"+o,category:"BOX",product:l,productKey:l,quantity:+a,condition:u,unitCost:g?+g:null,openingRef:p,acquiredAt:d,source:"owner-opening"}});
return e.inventoryLots=c,e.automation.openingBoxes={date:r},e.revision++,c.reduce((i,o)=>i+o.quantity,0)}var mn=new Set(["BOX","パック","カード"]),bn=new Set(["あり","なし","テープ付き","テープなし","シュリンクなし","対象外","未開封",""]);var vn=e=>Number(e?.quantity)||0;function ve(){return{schemaVersion:2,revision:0,lastMutationId:"",transactions:[],inventoryLots:[],lotteries:[],marketQuotes:[],auditLog:[],automation:{health:{}}}}function vt(e){if(!e||e.schemaVersion!==2)throw new Error("schemaVersion=2 が必要です");(!e.automation||typeof e.automation!="object")&&(e.automation={health:{}});for(let n of[
"transactions","inventoryLots","lotteries","marketQuotes","auditLog"])if(!Array.isArray(e[n]))throw new Error(n+" が配列ではありません");let t=new Set,r=new Set;for(let n of e.
transactions){if(!n.id||t.has(n.id))throw new Error("transactionId が重複または未設定です");t.add(n.id)}for(let n of e.inventoryLots){if(!n.id||r.has(n.id))throw new Error(
"inventory lot id が重複または未設定です");if(r.add(n.id),vn(n)<=0)throw new Error("在庫数量は正数のみです");if(!mn.has(n.category))throw new Error("在庫カテゴリが不正\
です");if(n.category==="BOX"&&!bn.has(String(n.condition||"")))throw new Error("BOX condition が不正です")}return!0}var pr=typeof Intl=="object"?new Intl.NumberFormat("ja-JP",{style:"currency",currency:"JPY",maximumFractionDigits:0}):null;function x(e){return String(e??"").replace(/[&<>"']/g,t=>({
"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function B(e){let t=Number(e);return Number.isFinite(t)?t:0}function tt(e){return e!==""&&e!==null&&e!==void 0&&Number.
isFinite(Number(e))}function Q(e){if(pr)return pr.format(B(e));let t=B(e);return(t<0?"-":"")+"￥"+String(Math.round(Math.abs(t))).replace(/\B(?=(\d{3})+(?!\d))/g,",")}function dr(e){
let t=String(e||"").slice(0,10);return/^\d{4}-\d{2}-\d{2}$/.test(t)?t:""}function we(e){return["BOX","パック","カード"].includes(e.category)?e.category:"その他"}var Ft="結果\
発表",wn=/^20\d{2}-(0[1-9]|1[0-2])$/,ne=new Set(["当選","落選","購入済"]);function et(e){let t=String(e||"");if(!/^20\d{2}-\d{2}-\d{2}$/.test(t))return"";let r=new Date(t+
"T00:00:00Z");return Number.isFinite(+r)&&r.toISOString().slice(0,10)===t?t:""}function Sn(e){let t=[];for(let r of e){if(!r||typeof r!="object")continue;let n=String(r.title||r.product||
"品名未登録"),c=String(r.store||"").trim(),i=String(r.status||"").trim(),o=et(r.resultDate),s=Array.isArray(r.resultDates)?r.resultDates.map(m=>et(typeof m=="string"?m:m?.date)):
[],l=o&&ne.has(i)?[o]:[...new Set([o,...s].filter(Boolean))].sort(),u=et(r.deadline);u&&t.push({date:u,kind:"応募締切",label:n,store:c,status:i});let a=r.receiptStatus==="受取済み"&&
i!=="落選",g=a?et(r.receivedDate):"",p=i==="落選"||a?"":et(r.receiveDeadline),d=l[l.length-1];for(let m of l)t.push({date:m,kind:Ft,label:n,store:c,status:i,pickupDeadline:m===
d?p:"",received:a,receivedDate:g,...r.source==="livepocket"&&r.receiptStatus==="未受取"?{pickupId:r.id}:{},source:r.source,purchaseDeadline:i!=="落選"&&!a?et(r.purchaseDeadline):
"",announcementEnd:i==="応募済"||r.source==="livepocket"?et(r.resultDateEnd):"",announcementOpenEnded:(i==="応募済"||r.source==="livepocket")&&r.resultDateOpenEnded==="yes",saleStart:i!==
"落選"&&!a?et(r.saleStart):"",saleEnd:i!=="落選"&&!a?et(r.saleEnd):""});p&&r.source!=="livepocket"&&!l.length&&t.push({date:p,kind:"受取期限（発表日未登録）",label:n,
store:c,status:i})}return t.sort((r,n)=>r.date.localeCompare(n.date)||r.kind.localeCompare(n.kind))}var xn=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{12,200}\/(?:exec|dev)$/;
function kn(e){return typeof e=="string"&&xn.test(e)}function Xt(e,t,r="",n="calendar"){return e+"?view=calendar&amp;month="+x(t)+(r?"&amp;date="+x(r):"")+"#"+n}function En(e,t,r,n,c,i){
let s=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(e)?e:r.slice(0,7),[l,u]=s.split("-").map(Number),g=new Date(Date.UTC(l,u-1,1)).getUTCDay(),p=new Date(Date.UTC(l,u,0)).getUTCDate(),d=new Map;
for(let h of t)d.set(h.date,(d.get(h.date)||0)+1);let m=[];for(let h=0;h<Math.ceil((g+p)/7)*7;h++){let y=h-g+1;if(y<1||y>p){m.push('<span class="day muted"></span>');continue}let w=s+
"-"+String(y).padStart(2,"0"),S=d.get(w)||0,E=t.filter(I=>I.date===w&&I.kind===Ft),C=["当選","落選"].map(I=>{let T=E.filter(D=>D.status===I).length;return T?'<b class="day-resu\
lt" data-result="'+I+'">'+(S===1?I:I[0]+T)+"</b>":""}).join(""),N=w.replace(/-/g,"/")+(S?" 予定"+S+"件":" 予定なし");m.push('<a class="day'+(r===w?" is-today":"")+(n===w?" i\
s-selected":"")+'" href="'+Xt(c,s,w,"event-list")+'"'+i+' aria-label="'+x(N)+'"'+(n===w?' aria-current="date"':"")+"><span>"+y+"</span>"+(S?"<small>"+(S>9?"9+":S)+"件</small>":"")+
C+"</a>")}let b=new Date(Date.UTC(l,u-2,1)).toISOString().slice(0,7),v=new Date(Date.UTC(l,u,1)).toISOString().slice(0,7);return'<div class="calendar-head"><a aria-label="前月" href=\
"'+Xt(c,b)+'"'+i+">‹</a><strong>"+x(l)+"年"+x(u)+'月</strong><a aria-label="翌月" href="'+Xt(c,v)+'"'+i+'>›</a></div><div class="calendar-grid">'+["日","月","火","水","\
木","金","土"].map((h,y)=>'<span class="weekday w'+y+'">'+h+"</span>").join("")+m.join("")+"</div>"}function Dn(e,t,r=[],n=[]){let c=B(e.quantity),i=we(e),o=String(e.product||e.
productKey||"商品名未設定"),s=/スタートデッキ100/.test(o)&&!/白箱|詰め合わせ|カートン/i.test(o)?o+"（単品パッケージ）":o,l=t.status==="current",a=n.
reduce((w,S)=>!w||S.price>w.price?S:w,null)?.price??null,g=l?Q(t.price)+"（出典確認済み）":a!==null?Q(a)+"（参考価格）":"買取相場未取得",p=l&&t.quote?String(t.
quote.sourceStore||t.quote.source||""):"",d=l?or(t.quote):"",m=l?te(t.quote):"",b=l?"出典確認済みの買取価格":a!==null?"参考価格・出典未確認（買取保証なし）":
"買取相場確認待ち",v=p?" · "+x(p)+(d?" ("+x(d)+")":""):"",h=m?' <a class="quote-link" href="'+x(m)+'" target="_blank" rel="noopener noreferrer">元投稿</a>':"",y=r.length?
'<div class="shop-offers" aria-label="店舗別の有効な参考買取価格">'+r.slice(0,4).map(w=>{let S=te(w),E=x(w.sourceStore||w.source||"店舗"),C=x(Q(w.buybackYen??w.price)),
N=S?' <a href="'+x(S)+'" target="_blank" rel="noopener noreferrer">出典</a>':"";return'<span class="shop-offer">'+E+" "+C+N+"</span>"}).join("")+"</div>":"";return'<div class="st\
ock-row"><div class="stock-main"><div class="stock-name">'+x(s)+'</div><div class="stock-meta"><span class="pill">'+x(i)+"</span>"+(e.condition?"<span>"+x(e.condition)+"</span>":"")+
(e.set?"<span>"+x(e.set)+"</span>":"")+(e.acquiredAt?"<span>"+x(dr(e.acquiredAt))+"</span>":"")+"</div>"+y+'</div><div class="stock-money"><b>'+x(c)+"点</b><span>"+x(g)+" / 点</spa\
n><small>"+b+v+h+(tt(e.unitCost)?" · 原価 "+x(Q(e.unitCost)):" · 原価未設定")+"</small></div></div>"}function fr(e,t,r="",n=new Date,c="all",i="",{reporting:o=!1,calendarOnly:s=!1,
selectedDate:l="",webAppUrl:u=""}={}){if(u&&!kn(u))throw new Error("invalid scratch web app URL");let a=u?x(u):"/app",g=u?' target="_top"':"",p=u?"非公開試作 · 模擬データのみ":
"Toreca Vault staging";if(!e||Number(e.schemaVersion)!==2)throw new Error("invalid snapshot");let d=Array.isArray(e.inventoryLots)?e.inventoryLots.filter(f=>B(f?.quantity)>0):[],m=Array.
isArray(e.transactions)?e.transactions:[],b=Array.isArray(e.lotteries)?e.lotteries:[],v=Array.isArray(e.marketQuotes)?e.marketQuotes:[],h=0,y=0,w=0,S=0,E=0,C=0,N=0,I=0,T=0,D=0,A=0,
q=0,P=new Map,$={BOX:0,パック:0,カード:0},W=new Map,dt=new Map;for(let f of d){let O=B(f.quantity),L=we(f);$[L]=($[L]||0)+O,tt(f.unitCost)?h+=B(f.unitCost)*O:T+=O;let M=Zt(v,
f,n);W.set(f,M),dt.set(f,Ut(v,f,n));let X=Qt(v,f,n);P.set(f,X);let V=X.length?Math.max(...X.map(jt=>jt.price)):null;V!==null&&(A+=V*O,q+=O);let G=null;M.status==="current"?(G=M.price,
y+=M.price*O,w+=M.price*O,S+=O):V!==null?(G=V,y+=G*O):I+=O,G!==null&&(N+=O,tt(f.unitCost)&&(E+=G*O,C+=B(f.unitCost)*O,D+=O))}let ft=m.filter(f=>f.type==="sale"),F=f=>tt(f.acquisitionCost)&&
tt(f.fee)&&tt(f.price),ae=ft.filter(F),_r=ft.reduce((f,O)=>f+(tt(O.total)?B(O.total):B(O.price)*B(O.quantity)),0),Fr=ae.reduce((f,O)=>f+B(O.price)*B(O.quantity)-B(O.fee)-B(O.acquisitionCost),
0),$t=d.reduce((f,O)=>f+B(O.quantity),0),Xr=N<$t,xt=new Date(n.getTime()+9*36e5).toISOString().slice(0,10),ce=et(l),gt=wn.test(r)?r:ce.slice(0,7)||xt.slice(0,7),yt=ce.startsWith(gt+
"-")?ce:"",le=Sn(b).filter(f=>f.date.startsWith(gt+"-")),Ne=yt?le.filter(f=>f.date===yt):le,Ce=["all","purchase","sale","opening","inventory-count"],kt=Ce.includes(c)?c:"all",Ie=[...m].
sort((f,O)=>String(O.date||"").localeCompare(String(f.date||""))||String(O.id||"").localeCompare(String(f.id||""))),ue=kt==="all"?Ie.slice(0,12):Ie.filter(f=>f.type===kt),pe=Object.
fromEntries(Ce.map(f=>[f,f==="all"?m.length:m.filter(O=>O.type===f).length])),Jr='<nav class="history-filters" aria-label="取引履歴の絞り込み">'+[["all","すべて"],["pur\
chase","購入"],["sale","売却"],["opening","開封"],["inventory-count","棚卸"]].map(([f,O])=>'<a class="history-filter'+(kt===f?" selected":"")+'" href="'+a+"?month="+gt+(u?"\
&amp;type=":"&type=")+f+'#history"'+g+(kt===f?' aria-current="page"':"")+">"+O+" "+pe[f]+"</a>").join("")+"</nav>",Yr=kt==="all"?pe.all+"件中 直近"+ue.length+"件":pe[kt]+"件すべて",
ht=(f,O,L)=>'<div class="metric"><div>'+x(f)+"</div><strong>"+x(O)+"</strong><small>"+x(L)+"</small></div>",qe=[...d].sort((f,O)=>String(O.acquiredAt||"").localeCompare(String(f.acquiredAt||
""))),Te=[["BOX","BOX"],["パック","パック"],["カード","カード"]].map(([f,O])=>{let L=qe.filter(X=>we(X)===f),M=L.reduce((X,V)=>X+B(V.quantity),0);return{key:f,label:O,items:L,
amount:M}}),Vr='<nav class="stock-filters" aria-label="在庫カテゴリー">'+Te.map(f=>'<a href="#stock-'+(f.key==="BOX"?"box":f.key==="パック"?"pack":"card")+'" class="stock\
-filter">'+x(f.label)+" "+x(f.amount)+"点</a>").join("")+"</nav>",Hr=f=>{let O=new Map;for(let L of f){let M=String(L.product||L.productKey||"商品名未設定"),X=String(L.condition||
"").replace(/^シュリンク/,""),V=JSON.stringify([M.normalize("NFKC").toLowerCase().replace(/\s+/g,""),X,L.set||""]),G=O.get(V)||{product:M,condition:X,set:L.set,quantity:0};G.quantity+=
B(L.quantity),O.set(V,G)}return"<details><summary>世帯合計（商品・状態別）</summary>"+[...O.values()].map(L=>"<p>"+x([L.product,L.set,L.condition].filter(Boolean).join(
" · "))+"　<strong>"+x(L.quantity)+"点</strong></p>").join("")+"</details>"},Qr=Te.map(f=>'<section class="stock-category" id="stock-'+(f.key==="BOX"?"box":f.key==="パック"?"\
pack":"card")+'"><h3>'+x(f.label)+"<small>"+x(f.amount)+"点 · "+x(f.items.length)+"ロット</small></h3>"+(f.items.length?Hr(f.items)+f.items.map(L=>Dn(L,W.get(L),dt.get(L),P.get(
L))).join(""):'<p class="empty">このカテゴリーの在庫はありません。</p>')+"</section>").join(""),Ae=(f,O)=>o&&O==="当選"&&/^livepocket-[a-f0-9]{64}$/.test(f)?'<sm\
all><a href="/app/report?pickup='+f+'">受取を報告 · '+f.slice(-6)+"</a></small>":"",Le=f=>{let L=f.kind===Ft?f.received?"受取済み"+(f.receivedDate?" "+f.receivedDate.replace(
/-/g,"/"):"（日付未確認）"):ne.has(f.status)?f.status:f.status==="応募前"?"応募前":f.source==="livepocket"?"応募済・結果未確認":f.date>=xt?"発表予定":"結果未\
確認":"";return'<div class="event"><time class="event-date" datetime="'+x(f.date)+'">'+x(f.date.slice(5).replace("-","/"))+'</time><span class="event-kind">'+x(f.kind)+'</span><s\
pan class="event-description">'+x(f.label)+"<small>"+x(f.store||"店舗未登録")+"</small>"+(L?'<small data-result="'+x(f.status)+'" class="event-status">'+(f.received&&f.status===
"当選"?"当選 · ":"")+x(L)+"</small>":"")+(f.announcementEnd||f.announcementOpenEnded?"<small>発表期間 "+x(f.date.slice(5).replace("-","/"))+"〜"+(f.announcementEnd?x(f.announcementEnd.
slice(5).replace("-","/")):"（終了日未定）")+"</small>":"")+(f.saleStart&&f.saleEnd?"<small>"+(f.status==="当選"?"販売期間 ":"当選時の販売期間 ")+x(f.saleStart.
slice(5).replace("-","/"))+(f.saleStart!==f.saleEnd?"〜"+x(f.saleEnd.slice(5).replace("-","/")):"")+"</small>":"")+(f.purchaseDeadline?"<small>購入期限 "+x(f.purchaseDeadline)+
"</small>":"")+(f.pickupDeadline?'<small class="event-pickup">'+(ne.has(f.status)?"受取期限 ":"当選時の受取期限 ")+'<time datetime="'+x(f.pickupDeadline)+'">'+x(f.pickupDeadline.
replace(/-/g,"/"))+"</time></small>":"")+Ae(f.pickupId,f.status)+"</span></div>"},de=Ne.filter(f=>f.kind===Ft),Pe=Ne.filter(f=>f.kind!==Ft),$e=f=>(f.date>=xt||f.announcementEnd>=xt||
f.announcementOpenEnded)&&!ne.has(f.status)&&f.status!=="応募前",je=yt?[]:b.filter(f=>f.source==="livepocket"&&!et(f.resultDate)),Wr=de.filter($e),Gr=de.filter(f=>!$e(f)),Be=(f,O)=>O.
length?'<h4 class="event-group">'+x(f)+"</h4>"+O.map(Le).join(""):"",Re='<section class="panel" id="calendar"><div class="panel-top"><h2>予定カレンダー</h2><span class="minor">発表日・受取期限</s\
pan></div>'+En(gt,le,xt,yt,a,g)+'<div id="event-list" class="event-list"><h2>'+x(yt?yt.replace(/-/g,"/"):gt)+" の予定</h2>"+(yt?'<a class="minor calendar-all" href="'+Xt(a,gt,"",
"event-list")+'"'+g+">月全体の予定を見る</a>":"")+"<h3>抽選結果の発表日</h3>"+(de.length?Be("これから発表",Wr)+Be("結果確認・過去の発表",Gr):'<p cl\
ass="empty">発表日が登録された抽選はありません。</p>')+(je.length?'<h4 class="event-group">発表日未定</h4>'+je.map(f=>'<p class="event-description">'+x(f.title)+
"<small>"+x(f.store)+'</small><small data-result="'+x(f.status)+'" class="event-status">'+x(f.status)+(f.announcementHint?" · "+x(f.announcementHint):"")+"</small>"+(f.receiptStatus===
"受取済み"?"<small>受取済み "+x(f.receivedDate)+"</small>":f.source==="livepocket"&&f.receiptStatus==="未受取"?Ae(f.id,f.status):"")+(f.notifiedDate?"<small>結果通知 "+
x(f.notifiedDate)+"</small>":"")+(f.status==="落選"||f.receiptStatus==="受取済み"?"":(f.saleStart?"<small>販売期間 "+x(f.saleStart)+"〜"+x(f.saleEnd)+"</small>":"")+(f.purchaseDeadline?
"<small>購入期限 "+x(f.purchaseDeadline)+"</small>":"")+(f.receiveDeadline?"<small>受取期限 "+x(f.receiveDeadline)+"</small>":""))+"</p>").join(""):"")+'<h3 class="other-ev\
ents">応募締切・発表日未登録の受取期限</h3>'+(Pe.length?Pe.map(Le).join(""):'<p class="empty">登録された締切・期限はありません。</p>')+"</div></sec\
tion>",Zr=ue.length?ue.map(f=>{let O=Array.isArray(f.breakdown)?f.breakdown.slice(0,8).map(V=>{let G=String(V?.product||"").trim(),jt=Number(V?.amountYen);return G&&Number.isSafeInteger(
jt)&&jt>=0?G+" "+Q(jt):""}).filter(Boolean).join(" · "):"",L=f.type==="condition-change"?"シュリンク除去（未開封）":f.type==="sale"?"売却":f.type==="purchase"?"購入":
f.type==="opening"?"開封":"棚卸",M=f.type==="inventory-count"||f.type==="condition-change"?null:f.type==="sale"?B(f.price)*B(f.quantity)-B(f.fee):tt(f.total)?B(f.total):tt(f.price)?
B(f.price)*B(f.quantity):null,X=f.type==="sale"&&F(f)?M-B(f.acquisitionCost):null;return'<div class="history-row"><div><b>'+x(f.product||f.productKey||"取引")+"</b><small>"+x(dr(
f.date)||"日付未設定")+" · "+x(f.store||"")+"</small>"+(O?"<small>内訳: "+x(O)+"</small>":"")+'</div><div class="history-money"><span class="'+(f.type==="sale"?"positive":"")+
'">'+x(L)+(M===null?"":" · "+x(Q(M)))+"</span>"+(X!==null?"<small>確定利益 "+x(Q(X))+"</small>":f.type==="sale"?"<small>"+(tt(f.acquisitionCost)?"":"原価未確認 ")+(tt(f.fee)?
"":"費用未確認（売上額）")+"</small>":f.type==="purchase"&&M===null?"<small>原価未確認</small>":"")+"</div></div>"}).join(""):'<p class="empty">この種別の取引記録はありません。</p>',
ze=typeof i=="string"&&/^[A-Za-z0-9_-]{20,120}$/.test(i)?i:"",fe=ze?"https://docs.google.com/document/d/"+ze:"",Ke=fe?'<section class="panel" id="handover"><div class="panel-top"><\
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
<header><div class="brand"><span class="brand-mark">TV</span><span>Toreca Vault</span></div><span class="tag">STAGING · ${o?'<a href="/app/report">取引を報告</a>':"閲覧専用"}\
</span></header>
<main id="top">${s?Re:`<section class="intro"><div class="kicker">ASSET DASHBOARD</div><h1>資産ダッシュボード</h1>
<p class="meta">更新 ${x(xt)} · V2 revision ${x(t)}</p></section>
<div class="metrics">
${ht("在庫の参考評価額",N?Q(y):"未算定",N+"/"+$t+"点の参考価格を合算（未確認の参考価格を含む）"+(Xr?"・一部未取得":""))}
${ht("在庫原価",$t&&T===$t?"未確認":Q(h),T?"原価不明 "+T+"点":"既知の取得原価合計")}
${ht("参考評価差額",D?Q(E-C):"未算定","在庫の参考価格と原価を比較（原価不明・相場未取得分は除外）")}
${ht("確定売却益",ft.length&&!ae.length?"未確定":Q(Fr),ae.length+"/"+ft.length+"件の原価・費用確認済み売却")}
${ht("売上合計",Q(_r),"費用控除前 · "+ft.length+"件")}
${ht("保有点数",$t+"点","BOX "+$.BOX+" / パック "+$.パック+" / カード "+$.カード)}
${ht("相場未取得",I+"点","古い買取提示額も未取得に含む")}
</div>
<div class="warning">${u?"この試作には模擬データだけを表示しています。":"この画面は新アプリのステージング環境です。本番V2とは独立しており、表示値はステージングの保存データに基づきます。在庫の参考評価には、出典確認済み価格と未確認の参考価格が\
含まれます。いずれも売却保証額ではありません。定価・購入原価は買取価格に代用していません。価格のない商品がある場合は総資産額ではありません。"}\
</div>
<section class="panel" id="inventory"><div class="panel-top"><h2>在庫一覧</h2><span class="minor">${d.length}ロット</span></div>
${qe.length?Vr+Qr:'<p class="empty">在庫がありません。</p>'}
</section>
${Re}
<section class="panel" id="history"><div class="panel-top"><h2>取引履歴</h2><span class="minor">${Yr}</span></div>${Jr}${Zr}</section>
${Ke}`}
<footer>${o?'<a href="/app/report">購入・受取・開封・売却を報告</a>':"読み取り専用 · "+p+" · データの登録・修正はできません"}</footer>
</main>
<nav class="bottom" aria-label="ページ内メニュー"><a href="${s||u?a:""}#top"${g}><span>⌂</span>資産</a><a href="${s||u?a:""}#inventory"${g}><span>▤</span>在庫</a><a href=\
"${Xt(a,gt)}"${g}><span>▦</span>予定</a><a href="${s||u?a:""}#history"${g}><span>↗</span>履歴</a>${Ke&&!s?'<a href="#handover"><span>☷</span>引継ぎ</a>':""}</nav></bod\
y></html>`}var On=/^[A-Za-z0-9._:-]{1,120}$/;function gr(e){let t=e?.sourcePurchaseRequestId,r=e?.sourcePurchaseRequestIds;if(t==null&&r==null)return[];if(t!=null&&r!=null)throw new TypeError("pack opening must use one source\
 selector");let n=r??[t];if(!Array.isArray(n)||n.length<1||n.length>20||n.some(c=>typeof c!="string"||!On.test(c)))throw new TypeError("pack opening source IDs are invalid");if(new Set(
n).size!==n.length)throw new TypeError("pack opening source IDs are duplicated");if(n.includes(e.requestId))throw new TypeError("pack opening cannot reference itself");return n}var ie=new Set(["BOX","パック","カード"]),Nn=new Set(["応募前","応募済","当選","落選","購入済"]),j=e=>typeof structuredClone=="function"?structuredClone(e):JSON.
parse(JSON.stringify(e)),U=e=>Number(e?.quantity)||0,k=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]/g,""),ut=e=>{let t=String(e||"");if(!/^\d{4}-\d{2}-\d{2}$/.
test(t))return!1;let r=new Date(`${t}T00:00:00.000Z`);return!Number.isNaN(r.valueOf())&&r.toISOString().slice(0,10)===t};function Cn(e){let t=String(e?.requestId||"").trim();if(!/^[A-Za-z0-9._:-]{1,120}$/.
test(t))throw new TypeError("requestId is missing or invalid");let r=String(e?.type||""),n=`chat:${r}:${t}`;return{requestId:t,type:r,mutationId:n}}function wt(e,t){return e.transactions.
some(r=>String(r.id||"")===t)}function _(e,t,r=[]){return e.revision=Number(e.revision||0)+1,e.lastMutationId=t,e.auditLog.push({mutationId:t,transactionIds:r,revision:e.revision}),
vt(e),e}function pt(e,t){return e.lastMutationId===t||e.auditLog.some(r=>r.mutationId===t)}function In(e){if(vt(j(e)),!Array.isArray(e.transactions)||!Array.isArray(e.inventoryLots)||
!Array.isArray(e.lotteries))throw new TypeError("V2 collections are not initialized")}function oe(e,t,r){if(t.reduce((s,l)=>s+U(l),0)<r)throw new Error("insufficient inventory");t.
sort((s,l)=>String(s.acquiredAt||"").localeCompare(String(l.acquiredAt||""))||String(s.id||"").localeCompare(String(l.id||"")));let c=r,i=0,o=!1;for(let s of t){if(!c)break;let l=Math.
min(U(s),c),u=s.unitCost;u==null||u===""||!Number.isFinite(Number(u))?o=!0:i+=l*Number(u),s.quantity=U(s)-l,c-=l}return e.inventoryLots=e.inventoryLots.filter(s=>U(s)>0),o?null:i}function K(e,t="\
date"){let r=String(e[t]||"");if(!ut(r))throw new TypeError(`${t} must be a valid YYYY-MM-DD date`);return r}function br(e,t,r,n,c){let i=String(t.product||"").trim(),o=String(t.category||
"").trim(),s=String(t.condition||"").trim(),l=String(t.store||"").trim(),u=K(t),a=Number(t.quantity),g=t.unitCost??t.price,p=g==null||String(g).trim()===""?null:Number(g),d=String(
t.openingBoxProduct||"").trim(),m=String(t.cardSet||t.cardCode||"").trim();if(!i||!ie.has(o)||!Number.isSafeInteger(a)||a<=0)throw new TypeError("invalid purchase fields");if(p===null?
t.costUnknown!==!0:!Number.isFinite(p)||p<0)throw new TypeError("purchase unitCost must be explicit and non-negative");if(d&&(o!=="カード"||a!==1||!m))throw new TypeError("opene\
d-box card fields are incomplete");if(d&&p!==0)throw new TypeError("a single acquired from an opened box must have zero cost");let b=`chat-purchase-${r}`,v=`chat-opening-${r}`,h=`${b}\
-lot`,y=wt(e,b),w=wt(e,v),S=e.inventoryLots.some(P=>String(P.id||"")===h);if(y||S||d&&w){if(y&&S&&(d?w:!w)&&pt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("pa\
rtial duplicate purchase detected; manual review required")}let E=j(e),C=[],N="chat",I="",T=p;if(d){let P=k(d),$=E.inventoryLots.filter(F=>F.category==="BOX"&&U(F)>0&&k(F.productKey||
F.product)===P),W=String(t.openingBoxPurchaseRequestId||"").trim();W&&($=$.filter(F=>String(F.requestId||"")===W));let dt=String(t.openingBoxCondition||"").trim();if(dt&&($=$.filter(
F=>String(F.condition||"")===dt)),!$.length)throw new Error("opened box inventory was not found");if(!dt&&new Set($.map(F=>String(F.condition||""))).size>1)throw new Error("box con\
dition is ambiguous");let ft=oe(E,$,1);E.transactions.push({id:v,type:"opening",product:d,productKey:d,category:"BOX",condition:dt||String($[0]?.condition||""),quantity:1,price:0,total:0,
date:u,source:"chat",requestId:r,memo:`BOX開封｜${d}`,acquisitionCost:ft}),C.push(v),N="opening",I=`開封獲得｜${d}`,T=0}let D=T===null?null:T*a,A={id:b,type:"purchase",product:i,
productKey:i,category:o,condition:s,set:o==="カード"?m:"",quantity:a,price:T,total:D,date:u,store:l,source:N,requestId:r,memo:I},q={id:h,product:i,productKey:i,category:o,condition:s,
set:o==="カード"?m:"",quantity:a,unitCost:T,acquiredAt:u,store:l,source:N,sourceTransactionId:b,requestId:r,memo:I};if(Object.hasOwn(t,"pickupId")){let P=E.lotteries.filter(W=>W.
id===t.pickupId),$=P[0];if(!/^mobile:[a-f0-9]{64}$/.test(r)||!/^livepocket-[a-f0-9]{64}$/.test(t.pickupId)||P.length!==1||$.source!=="livepocket"||$.status!=="当選"||$.receiptStatus!==
"未受取"||k($.title)!==k(i)||k($.store)!==k(l)||d||t.separateReport||$.notifiedDate&&u<$.notifiedDate||u>new Date(c+324e5).toISOString().slice(0,10))throw Object.assign(new TypeError(
"invalid pickup target"),{reasonCode:"pickup-match"});Object.assign($,{status:"購入済",receiptStatus:"受取済み",receivedDate:u,updatedAt:new Date(c).toISOString()}),A.pickupId=
$.id}return E.transactions.push(A),E.inventoryLots.push(q),C.push(b),_(E,n,C),{state:E,duplicate:!1,mutationId:n,transactionIds:C}}function yr(e,t){let r=t.map(n=>[k(n.productKey||
n.product),Number(n.quantity)]).sort((n,c)=>n[0].localeCompare(c[0],"ja"));return JSON.stringify([e,r])}function qn(e,t,r,n){let c=K(t);if(!Array.isArray(t.counts)||t.counts.length<
1||t.counts.length>100)throw new TypeError("inventory count must contain 1 to 100 products");let i=t.counts.map(p=>{let d=String(p?.product||"").trim(),m=String(p?.category||"パック").
trim(),b=Number(p?.quantity);if(!d||d.length>180||m!=="パック"||!Number.isSafeInteger(b)||b<0)throw new TypeError("inventory counts require a product, category パック, and a non-ne\
gative integer");return{product:d,productKey:k(d),category:m,quantity:b}});if(new Set(i.map(p=>p.productKey)).size!==i.length)throw new TypeError("inventory count contains duplicat\
e product names");let o=yr(c,i),s=e.transactions.find(p=>p.type==="inventory-count"&&String(p.date||"")===c&&Array.isArray(p.counts)&&yr(c,p.counts)===o);if(s)return{state:j(e),duplicate:!0,
mutationId:n,transactionIds:[s.id]};let l=`chat-inventory-count-${r}`;if(wt(e,l)||e.inventoryLots.some(p=>String(p.id||"").startsWith(`${l}-lot-`)))throw new Error("partial duplica\
te inventory count detected; manual review required");let u=j(e),a=[];i.forEach((p,d)=>{let m=u.inventoryLots.filter(h=>h.category==="パック"&&k(h.productKey||h.product)===p.productKey),
b=m.reduce((h,y)=>h+U(y),0),v=Math.abs(p.quantity-b);if(p.quantity<b){let h=[...m].sort((y,w)=>{let S=E=>E.unitCost!==null&&E.unitCost!==void 0&&E.unitCost!==""&&Number.isFinite(Number(
E.unitCost));return Number(S(y))-Number(S(w))||String(w.acquiredAt||"").localeCompare(String(y.acquiredAt||""))||String(w.id||"").localeCompare(String(y.id||""))});for(let y of h){
if(!v)break;let w=Math.min(U(y),v);y.quantity=U(y)-w,v-=w}u.inventoryLots=u.inventoryLots.filter(y=>U(y)>0)}else p.quantity>b&&u.inventoryLots.push({id:`${l}-lot-${d+1}`,product:p.
product,productKey:p.productKey,category:"パック",condition:"未開封",quantity:p.quantity-b,unitCost:null,acquiredAt:c,store:"現物棚卸",source:"owner-inventory-count",requestId:r,
memo:"オーナー報告の現物数で補正。取得原価は未確認。"});a.push({product:p.product,productKey:p.productKey,category:"パック",quantity:p.quantity,beforeQuantity:b,
delta:p.quantity-b})});let g=i.reduce((p,d)=>p+d.quantity,0);return u.transactions.push({id:l,type:"inventory-count",product:"現物棚卸",productKey:"現物棚卸",category:"パック",
condition:"未開封",quantity:g,price:null,total:null,date:c,store:"現物棚卸",source:"owner-report",requestId:r,counts:a,memo:String(t.memo||"オーナー報告を優先した現物数の確定。数量は報告数に合わせ、原価は推\
測しない。")}),_(u,n,[l]),{state:u,duplicate:!1,mutationId:n,transactionIds:[l]}}function Tn(e,t,r,n){let c=String(t.product||"").trim(),i=String(t.category||"").normalize("NF\
KC").trim(),o=i.toUpperCase()==="PACK"?"パック":i,s=String(t.condition||"").trim(),l=String(t.store||t.soldTo||"").trim(),u=K(t),a=Number(t.quantity),g=Number(t.unitPrice??t.price),
p=t.fee==null||String(t.fee).trim()===""?null:Number(t.fee);if(!c||!l||!ie.has(o)||!Number.isSafeInteger(a)||a<=0||!Number.isFinite(g)||g<=0||p!==null&&(!Number.isFinite(p)||p<0))throw new TypeError(
"invalid sale fields");let d=`chat-sale-${r}`;if(wt(e,d)){if(pt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("sale ID exists without its mutation record; manua\
l review required")}let m=k(c),b=e.inventoryLots.filter(N=>U(N)>0&&N.category===o&&k(N.productKey||N.product)===m),v=N=>o==="BOX"?String(N||"").replace(/^シュリンク/,""):String(
N||""),h=b.filter(N=>(!s||v(N.condition)===v(s))&&(!t.cardSet||k(N.set)===k(t.cardSet)));if(o==="カード"&&new Set(h.map(N=>k(N.set))).size>1)throw new Error("ambiguous card set");
if(s&&!h.length)throw new Error("sale inventory was not found");if(!s&&new Set(h.map(N=>v(N.condition))).size>1)throw new Error("inventory condition is ambiguous");if(!h.length)throw new Error(
"sale inventory was not found");let y=j(e),w=new Set(h.map(N=>N.id)),S=y.inventoryLots.filter(N=>w.has(N.id)),E=oe(y,S,a),C={id:d,type:"sale",product:c,productKey:c,category:o,condition:s||
String(S[0]?.condition||""),quantity:a,price:g,total:g*a,fee:p,date:u,store:l,soldTo:l,source:"chat",requestId:r,acquisitionCost:E};return y.transactions.push(C),_(y,n,[d]),{state:y,
duplicate:!1,mutationId:n,transactionIds:[d]}}function An(e,t,r,n){let c=K(t),i=String(t.product||"").trim(),o=Number(t.quantity);if(!i||!Number.isSafeInteger(o)||o<=0)throw new TypeError(
"invalid shrink removal");let s=j(e),l=s.inventoryLots.filter(g=>g.category==="BOX"&&g.condition==="あり"&&k(g.productKey||g.product)===k(i)&&(!t.store||k(g.store)===k(t.store)));
if(l.length!==1)throw new Error("ambiguous or absent shrink source");let u=l[0];if(U(u)<o)throw new Error("insufficient inventory");U(u)===o?u.condition="なし":(u.quantity-=o,s.inventoryLots.
push({...u,id:"unwrapped-"+r,quantity:o,condition:"なし"}));let a="condition-"+r;return s.transactions.push({id:a,type:"condition-change",product:i,category:"BOX",quantity:o,date:c,
condition:"なし",store:u.store||"",requestId:r,source:"chat"}),_(s,n,[a]),{state:s,duplicate:!1,mutationId:n,transactionIds:[a]}}function Ln(e,t,r,n){let c=String(t.product||"").
trim(),i=K(t),o=Number(t.quantity),s=String(t.condition||"").trim(),l=String(t.store||"").trim();if(!c||!Number.isSafeInteger(o)||o<=0)throw new TypeError("invalid box opening fiel\
ds");let u=`chat-opening-${r}`;if(wt(e,u)){if(pt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation record; manual review req\
uired")}let a=e.inventoryLots.filter(y=>U(y)>0&&y.category==="BOX"&&k(y.productKey||y.product)===k(c));if(s&&(a=a.filter(y=>String(y.condition||"").replace(/^シュリンク/,"")===
s.replace(/^シュリンク/,""))),l&&(a=a.filter(y=>k(y.store)===k(l))),!a.length)throw new Error("box inventory was not found");let g=Object.hasOwn(t,"sourceLots"),p=null;if(g){if(p=
t.sourceLots,!Array.isArray(p)||p.length<1||p.length>20||p.length!==o||!Number.isSafeInteger(t.expectedRevision)||t.expectedRevision<0)throw new TypeError("exact box source asserti\
ons and expectedRevision are required");if(e.revision!==t.expectedRevision){let E=new Error("box opening canonical revision changed");throw E.name="RevisionConflict",E}let y=new Set,
w=new Set,S=[];for(let E of p){let C=String(E?.lotId||"").trim(),N=String(E?.purchaseRequestId||"").trim(),I=String(E?.store||"").trim(),T=String(E?.acquiredAt||""),D=E?.unitCost;if(!C||
!N||!I||!ut(T)||!Number.isSafeInteger(D)||D<0||E.quantity!==1||y.has(C)||w.has(N))throw new TypeError("invalid or duplicated box source assertion");y.add(C),w.add(N);let A=a.find(P=>String(
P.id)===C);if(!A||String(A.requestId||"")!==N||String(A.sourceTransactionId||"")!==`chat-purchase-${N}`||String(A.store||"")!==I||String(A.acquiredAt||"")!==T||Number(A.unitCost)!==
D||U(A)!==1||T>i)throw new Error("exact box source lot not found or differs from expected evidence");let q=e.transactions.find(P=>P.id===A.sourceTransactionId);if(!q||q.type!=="pur\
chase"||q.category!=="BOX"||k(q.productKey||q.product)!==k(c)||String(q.requestId||"")!==N||String(q.store||"")!==I||String(q.date||"")!==T||Number(q.price)!==D||Number(q.quantity)<
1)throw new Error("source lot and original purchase transaction do not match");S.push(A)}a=S}else if(a.length!==1)throw new Error("box source lots are ambiguous; explicit sourceLot\
s and expectedRevision required");let d=j(e),m=new Set(a.map(y=>y.id)),b=d.inventoryLots.filter(y=>m.has(y.id)),v=oe(d,b,o),h={id:u,type:"opening",product:c,productKey:c,category:"\
BOX",condition:"開封済み",quantity:o,price:0,total:0,date:i,store:l,source:"chat",requestId:r,acquisitionCost:v,memo:String(t.memo||`BOX開封｜${c}`),...p?{sourceLotIds:p.map(
y=>y.lotId),sourcePurchaseRequestIds:p.map(y=>y.purchaseRequestId)}:{}};return d.transactions.push(h),_(d,n,[u]),{state:d,duplicate:!1,mutationId:n,transactionIds:[u]}}var Se=class extends Error{};
function hr(e){if(!Array.isArray(e)||e.length===0)return null;let t=[];for(let r of e){let n=k(r?.product),c=r?.amountYen;if(!n||!Number.isSafeInteger(c)||c<0)return null;t.push(JSON.
stringify([n,c]))}return JSON.stringify(t.sort())}function Pn(e,t,r,n){let c=String(t.product||"").trim(),i=String(t.category||"").trim(),o=String(t.store||t.soldTo||"").trim(),s=K(
t),l=Number(t.quantity??1),u=t.totalPrice??t.saleTotal,a=t.unitPrice??t.price,g=a==null?Number(u)/l:Number(a),p=u==null?Math.round(g*l):Number(u),d=t.fee==null||String(t.fee).trim()===
""?null:Number(t.fee),m=Array.isArray(t.breakdown)?t.breakdown.map(w=>({product:String(w?.product||"").trim(),amountYen:Number(w?.amountYen),quantity:w?.quantity==null?null:Number(
w.quantity)})):[];if(!c||!o||!ie.has(i)||!Number.isSafeInteger(l)||l<=0||!Number.isSafeInteger(p)||p<=0||!Number.isFinite(g)||g<=0||d!==null&&(!Number.isFinite(d)||d<0)||Math.round(
g*l)!==p||m.some(w=>!w.product||!Number.isSafeInteger(w.amountYen)||w.amountYen<0||w.quantity!==null&&(!Number.isSafeInteger(w.quantity)||w.quantity<=0))||m.length&&m.reduce((w,S)=>w+
S.amountYen,0)!==p)throw new TypeError("invalid aggregate sale fields");let b=`chat-sale-${r}`;if(wt(e,b)){if(pt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("\
sale ID exists without its mutation record; manual review required")}let v=hr(m);if(v&&e.transactions.some(w=>w.type==="sale"&&w.saleMode==="aggregate"&&w.date===s&&k(w.store||w.soldTo)===
k(o)&&w.total===p&&hr(w.breakdown)===v))throw new Se("matching aggregate sale requires review");let h=j(e),y={id:b,type:"sale",saleMode:"aggregate",product:c,productKey:k(c),category:i,
condition:String(t.condition||""),quantity:l,price:g,total:p,fee:d,date:s,store:o,soldTo:o,source:"chat",requestId:r,breakdown:m,inventoryEffect:"none",acquisitionCost:null,memo:String(
t.memo||"開封済みカードのまとめ売却｜在庫は開封時に減算済み")};return h.transactions.push(y),_(h,n,[b]),{state:h,duplicate:!1,mutationId:n,transactionIds:[
b]}}function $n(e,t,r,n){let c=String(t.product||"").trim(),i=K(t),o=Number(t.quantity),s=String(t.store||"").trim();if(!c||!Number.isSafeInteger(o)||o<=0)throw new TypeError("inva\
lid pack opening fields");let l=`chat-opening-${r}`;if(wt(e,l)){if(pt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation reco\
rd; manual review required")}let u=e.inventoryLots.filter(v=>U(v)>0&&v.category==="パック"&&k(v.productKey||v.product)===k(c)),a=new Set(gr(t));if(a.size&&(u=u.filter(v=>a.has(String(
v.requestId||"")))),s&&(u=u.filter(v=>k(v.store)===k(s))),!u.length)throw new Error("pack inventory was not found");if(u.length>1&&!a.size)throw new Error("pack source lot is ambig\
uous; provide sourcePurchaseRequestId");let g=j(e),p=new Set(u.map(v=>v.id)),d=g.inventoryLots.filter(v=>p.has(v.id)),m=oe(g,d,o),b=s||String(d[0]?.store||"");return g.transactions.
push({id:l,type:"opening",product:c,productKey:c,category:"パック",condition:"開封済み",quantity:o,price:0,total:0,date:i,store:b,source:"chat",requestId:r,memo:String(t.memo||
"パック開封｜シングルは別途報告"),acquisitionCost:m,acquisitionCostBasis:"購入履歴のみ保持"}),_(g,n,[l]),{state:g,duplicate:!1,mutationId:n,transactionIds:[l]}}
function jn(e,t,r,n){let c=t.type==="lottery-result-exact",{livePocketKey:i,resultDate:o="",resultDateEnd:s="",resultDateOpenEnded:l="",saleStart:u="",saleEnd:a=""}=t,g=String(t.title||
"").trim(),p=String(t.store||"").trim(),d=c?"":K(t,"applicationDate");if(!/^lottery:v1:[a-f0-9]{64}$/.test(i)||!g||g.length>200||!p||p.length>120||!(c?["当選","落選"].includes(
t.status)&&ut(o):t.status==="応募済")||[o,s,u,a,t.receiveDeadline,t.purchaseDeadline].some(y=>y&&!ut(y))||!!u!=!!a||u>a||s&&(!o||s<o)||l&&(l!=="yes"||!o||s)||c&&(s||l))throw new TypeError(
"invalid LivePocket lottery evidence");let m=`livepocket-${i.slice(11)}`,b=j(e),v=b.lotteries.filter(y=>y.id===m);if(v.length>1)throw new Error("ambiguous LivePocket application");
let h=v[0];if(!h){if(b.lotteries.some(w=>!String(w.id||"").startsWith("livepocket-")&&k(w.store)===k(p)&&k(w.title||w.product)===k(g)&&(!w.resultDate||!o||c&&!w.applicationDate||String(
w.resultDate).slice(0,10)>=o&&String(w.resultDate).slice(0,10)<=(s||o))))throw Object.assign(new Error("possible preexisting LivePocket application"),{reasonCode:"ambiguous-target"});
h={id:m,title:g,store:p,source:"livepocket",status:"応募済",receiptStatus:"対象外",createdAt:new Date(n).toISOString()},b.lotteries.push(h)}if(h.source!=="livepocket"||k(h.title)!==
k(g)||k(h.store)!==k(p))throw Object.assign(new Error("conflicting LivePocket event details"),{reasonCode:"ambiguous-target"});if(c){if(["当選","落選"].includes(h.status)&&h.status!==
t.status||t.status==="落選"&&(h.status==="購入済"||h.receiptStatus==="受取済み"))throw Object.assign(new Error("conflicting LivePocket result"),{reasonCode:"invalid-transi\
tion"});h.status!=="購入済"&&h.receiptStatus!=="受取済み"&&(h.status=t.status,h.receiptStatus=t.status==="当選"?"未受取":"対象外"),h.notifiedDate=o,h.resultDate??(h.
resultDate="")}else h.applicationDate=d,Object.assign(h,{resultDate:o,resultDateEnd:s,resultDateOpenEnded:l}),t.announcementHint&&(h.announcementHint=t.announcementHint);for(let y of[
"saleStart","saleEnd","receiveDeadline","purchaseDeadline"])t[y]&&(c||!h[y])&&(h[y]=t[y]);return h.updatedAt=new Date(n).toISOString(),_(b,r,[]),{state:b,duplicate:!1,mutationId:r,
lotteryIds:[m]}}function Bn(e,t,r,n,c){let i=String(t.title||t.product||"").trim(),o=String(t.store||"").trim(),s=String(t.status||"応募済").trim(),l=K(t,"applicationDate");if(!i||
!o||!Nn.has(s)||!["応募前","応募済"].includes(s))throw new TypeError("invalid lottery application fields");for(let w of["deadline","resultDate","receiveDeadline"])if(t[w]&&!ut(
t[w]))throw new TypeError(`${w} must be a valid YYYY-MM-DD date`);let u=t.quantity==null||t.quantity===""?null:Number(t.quantity);if(u!==null&&(!Number.isSafeInteger(u)||u<=0))throw new TypeError(
"lottery quantity must be a positive integer");let a=t.unitPrice==null||t.unitPrice===""?null:Number(t.unitPrice),g=t.officialMsrpYen==null||t.officialMsrpYen===""?null:Number(t.officialMsrpYen);
if(a!==null&&(!Number.isSafeInteger(a)||a<0)||g!==null&&(!Number.isSafeInteger(g)||g<0))throw new TypeError("lottery reference prices must be non-negative integers");let p=t.expectedPurchaseTotal==
null||t.expectedPurchaseTotal===""?null:Number(t.expectedPurchaseTotal);if(p!==null&&(!Number.isSafeInteger(p)||p<0))throw new TypeError("lottery expectedPurchaseTotal must be a no\
n-negative integer");let d=String(t.officialProductUrl||"").trim();if(d&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(d)||d.length>1024))throw new TypeError("official product URL\
 must be HTTPS");let m=String(t.owner||"").trim();if(e.lotteries.some(w=>k(w.title)===k(i)&&k(w.store)===k(o)&&String(w.applicationDate||"")===l&&(!m||!String(w.owner||"").trim()||
k(w.owner)===k(m))&&(!String(t.deadline||"")||!String(w.deadline||"")||String(w.deadline)===String(t.deadline))))throw new Error("lottery application may already exist; manual revi\
ew required");let v=`chat-lottery-${r}`,h=e.lotteries.filter(w=>String(w.id||"")===v);if(h.length){if(h.length===1&&pt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error(
"lottery ID exists without its mutation record; manual review required")}let y=j(e);return y.lotteries.push({id:v,title:i,store:o,status:s,deadline:String(t.deadline||""),resultDate:String(
t.resultDate||""),receiveDeadline:String(t.receiveDeadline||""),receiptStatus:s==="当選"?"未受取":s==="購入済"?"受取済み":"対象外",receivedDate:"",memo:String(t.memo||
""),owner:String(t.owner||""),applicationDate:l,source:"chat",requestId:r,evidenceType:t.evidenceType==="screenshot"?"screenshot":"chat-report",product:String(t.product||i),productId:String(
t.productId||""),category:String(t.category||""),quantity:u,shrinkStatus:String(t.shrinkStatus||"未選択"),unitPrice:a,officialMsrpYen:g,officialProductUrl:d,officialMsrpCheckedAt:String(
t.officialMsrpCheckedAt||""),expectedPurchaseTotal:p,paymentStatus:String(t.paymentStatus||"未購入・未支出"),createdAt:new Date(c).toISOString(),updatedAt:new Date(c).toISOString()}),
_(y,n,[]),{state:y,duplicate:!1,mutationId:n,lotteryIds:[v]}}function Ct(e){let t=k(e);return t.includes("ハドウシーカー")?"pokemon:hadou-seeker":t.includes("ストームエメラルダ")?
"pokemon:storm-emerald":t}function lt(e){let t=k(e);return["本人","本人分"].includes(t)?"self":["嫁分","妻分","家族分","配偶者分"].includes(t)?"family":t}function xe(e,t){
let r=Ct(t.title||t.product),n=k(t.store),c=lt(t.owner);return Ct(e.title||e.product)===r&&k(e.store)===n&&(!c||!lt(e.owner)||lt(e.owner)===c)}function vr(e,t,r){let n=e.lotteries.
filter(i=>xe(i,t));if(!r)return n;let c=n.filter(i=>String(i.resultDate||"").slice(0,10)===r);return c.length?c:n.filter(i=>!String(i.resultDate||"").trim())}function qt(e,t,r,n){e.
automation=e.automation&&typeof e.automation=="object"?e.automation:{},e.automation[t]=Array.isArray(e.automation[t])?e.automation[t]:[],e.automation[t].push(r),e.automation[t]=e.automation[t].
slice(-n)}function Rn(e,t,r,n,c){let i=String(t.status||""),o=K(t,"resultDate");if(!["当選","落選"].includes(i))throw new TypeError("lottery result status must be 当選 or 落選");
let s=e.lotteries.filter(p=>xe(p,t)),l=vr(e,t,o);if(l.length>1)throw Object.assign(new Error("lottery result match is ambiguous"),{reasonCode:"ambiguous-target"});if(l.length===0){
if(s.length)throw Object.assign(new Error("lottery result date does not match an existing application"),{reasonCode:"date-mismatch"});let p=String(t.title||t.product||"").trim(),d=String(
t.product||p).trim(),m=String(t.store||"").trim(),b=String(t.owner||"").trim(),v=String(t.category||"").trim(),h=Number(t.quantity),y=String(t.evidenceType||"");if(i!=="当選"||t.
createConfirmedWinIfMissing!==!0||!["screenshot","chat-report"].includes(y)||!p||!d||!m||!b||!ie.has(v)||!Number.isSafeInteger(h)||h<=0)throw Object.assign(new Error("lottery resul\
t target was not found"),{reasonCode:"target-not-found"});let w=`chat-lottery-${r}`;if(e.lotteries.some(P=>String(P.id||"")===w))throw Object.assign(new Error("lottery result ID ex\
ists without its mutation record"),{reasonCode:"invalid-transition"});let S=(P,$)=>{if(P==null||P==="")return null;let W=Number(P);if(!Number.isSafeInteger(W)||W<0)throw new TypeError(
`lottery ${$} must be a non-negative integer`);return W},E=String(t.applicationDate||"");if(E&&!ut(E))throw new TypeError("applicationDate must be a valid YYYY-MM-DD date");let C=t.
deadline?K(t,"deadline"):"",N=t.receiveDeadline?K(t,"receiveDeadline"):"",I=S(t.unitPrice,"unitPrice"),T=S(t.officialMsrpYen,"officialMsrpYen"),D=S(t.expectedPurchaseTotal,"expecte\
dPurchaseTotal"),A=String(t.officialProductUrl||"").trim();if(A&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(A)||A.length>1024))throw new TypeError("official product URL must be\
 HTTPS");let q=j(e);return q.lotteries.push({id:w,title:p,store:m,status:"当選",deadline:C,resultDate:o,receiveDeadline:N,receiptStatus:"未受取",receivedDate:"",memo:String(t.
memo||""),owner:b,applicationDate:E,source:"chat",requestId:r,evidenceType:y,product:d,productId:String(t.productId||""),category:v,quantity:h,shrinkStatus:String(t.shrinkStatus||"\
未選択"),unitPrice:I,officialMsrpYen:T,officialProductUrl:A,officialMsrpCheckedAt:String(t.officialMsrpCheckedAt||""),expectedPurchaseTotal:D,paymentStatus:String(t.paymentStatus||
"未購入・未支出"),createdAt:new Date(c).toISOString(),updatedAt:new Date(c).toISOString()}),qt(q,"chatLotteryResultIds",r,500),_(q,n,[]),{state:q,duplicate:!1,mutationId:n,lotteryIds:[
w],createdFromConfirmedResult:!0}}let u=j(e),a=u.lotteries.find(p=>p.id===l[0].id);if(i==="落選"&&(a.status==="購入済"||a.receiptStatus==="受取済み"))throw new Error("cann\
ot mark a purchased or received lottery as lost");i==="当選"&&(a.status==="購入済"||a.receiptStatus==="受取済み")||(a.status=i),a.resultDate=o,i==="当選"&&t.receiveDeadline&&
(a.receiveDeadline=K(t,"receiveDeadline")),i==="落選"&&a.receiptStatus!=="受取済み"?(a.receiptStatus="対象外",a.receivedDate=""):i==="当選"&&!["未受取","受取済み"].
includes(String(a.receiptStatus||""))&&(a.receiptStatus="未受取");let g=String(t.memo||"").trim();return g&&!String(a.memo||"").includes(g)&&(a.memo=[String(a.memo||"").trim(),g].
filter(Boolean).join("｜")),a.updatedAt=new Date(c).toISOString(),qt(u,"chatLotteryResultIds",r,500),_(u,n,[]),{state:u,duplicate:!1,mutationId:n,lotteryIds:[a.id]}}var It=class extends Error{};
function zn(e,t,r,n,c){let i=t.verifiedBoxPurchase;if(!i||typeof i!="object"||Array.isArray(i))throw new TypeError("verified box purchase is required");let{lotteryId:o,orderId:s,condition:l,
quantity:u,unitCost:a}=i,g=K(t,"receivedDate"),p=K(t,"resultDate"),d=K(i,"purchaseDate"),m=lt(t.owner),b=String(t.product||t.title||"").trim(),v=String(t.store||"").trim();if(!m||!b||
!v||!String(o||"").trim()||typeof s!="string"||!/^[A-Za-z0-9._:-]{1,120}$/.test(s)||!["シュリンクあり","シュリンクなし"].includes(l)||!Number.isSafeInteger(u)||u<=0||
!Number.isSafeInteger(a)||a<=0||!Number.isSafeInteger(a*u)||d>g||p>g)throw new TypeError("verified box purchase fields are incomplete");let h=e.lotteries.filter(D=>D.id===o),y=h[0];
if(h.length!==1||!xe(y,t)||lt(y.owner)!==m||String(y.resultDate||"").slice(0,10)!==p||Ct(b)!==Ct(y.title||y.product)||![y.orderNumber,y.receiptOrderId].some(D=>D===s)||y.orderNumber&&
y.orderNumber!==s||y.receiptOrderId&&y.receiptOrderId!==s||y.category&&y.category!=="BOX"||y.quantity!=null&&Number(y.quantity)!==u||!["当選","購入済"].includes(y.status)||y.receiptReportedDate&&
g>y.receiptReportedDate||y.receivedDate&&y.receivedDate!==g)throw new It("verified order does not match one winning application");if(e.lotteries.some(D=>D!==y&&k(D.store)===k(v)&&[
D.orderNumber,D.receiptOrderId].includes(s)))throw new It("order is linked to multiple lottery records");let w=D=>[D.productKey,D.product].some(A=>A&&Ct(A)===Ct(b)),S=D=>D.sourceLotteryId===
o||D.orderNumber===s&&k(D.store)===k(v)||!D.sourceLotteryId&&(!D.orderNumber||!D.store)&&w(D)&&(!D.store||k(D.store)===k(v));if(e.transactions.some(D=>D.type==="purchase"&&S(D))||e.
inventoryLots.some(S))throw new It("existing purchase or stock requires reconciliation");let E=br(e,{product:b,category:"BOX",condition:l==="シュリンクあり"?"あり":l,quantity:u,
unitCost:a,date:d,store:v},r,n),C=E.state,N=C.lotteries.find(D=>D.id===o),I=C.transactions.find(D=>D.id===E.transactionIds[0]),T=C.inventoryLots.find(D=>D.sourceTransactionId===I.id);
return Object.assign(I,{sourceLotteryId:o,orderNumber:s}),Object.assign(T,{sourceLotteryId:o,acquiredAt:g}),Object.assign(N,{status:"購入済",receiptStatus:"受取済み",receivedDate:g,
updatedAt:new Date(c).toISOString()}),qt(C,"chatLotteryReceiptIds",r,500),vt(C),{...E,lotteryIds:[o]}}var Jt=class extends Error{};function mr(e){return k(e).replace(/^ポケモンカードゲームmega拡張パック/,
"").replace(/box$/,"").replace(/^[「『]+|[」』]+$/g,"")}function Kn(e,t,r,n,c){let i=lt(t.owner),o=mr(t.title||t.product),s=k(t.store),l=K(t,"reportedDate"),u=t.receivedDate?K(
t,"receivedDate"):"",a=t.resultDate?K(t,"resultDate"):"",g=u||l;if(t.receiptStatusOnly!==!0||!["self","family"].includes(i)||!o||!s||u&&u>l||a&&a>g||Object.hasOwn(t,"verifiedBoxPur\
chase"))throw new TypeError("invalid delivery status report");let p=e.lotteries.filter(y=>{let w=lt(y.owner),S=String(y.resultDate||"").slice(0,10);return mr(y.title||y.product)===
o&&k(y.store)===s&&(!w||w===i)&&(!S||S<=g)&&(!a||S===a)&&["当選","購入済"].includes(y.status)}),d=p[0];if(p.length!==1||!d?.id||e.lotteries.filter(y=>y.id===d.id).length!==1||
lt(d.owner)!==i||d.category&&d.category!=="BOX"||d.quantity!=null&&Number(d.quantity)!==1)throw new Jt("delivery does not match exactly one confirmed household BOX win");let m=String(
d.receivedDate||""),b=String(d.receiptReportedDate||"");if(m&&u&&m!==u||b&&u&&u>b)throw new Jt("delivery date conflicts with previous evidence");if(d.receiptStatus==="受取済み"&&
(m||!u))return{state:j(e),duplicate:!0,mutationId:n,lotteryIds:[d.id]};let v=j(e),h=v.lotteries.find(y=>y.id===d.id);return h.receiptStatus="受取済み",h.receivedDate=u||m,h.receiptReportedDate=
b||l,h.updatedAt=new Date(c).toISOString(),qt(v,"chatLotteryReceiptIds",r,500),_(v,n,[]),{state:v,duplicate:!1,mutationId:n,lotteryIds:[h.id]}}function Mn(e,t,r,n,c){let i=String(t.
receivedDate||t.date||"");if(!ut(i))throw new TypeError("receivedDate must be a valid YYYY-MM-DD date");let o=t.resultDate?K(t,"resultDate"):"",s=vr(e,t,o);if(s.length!==1)throw new Error(
s.length?"lottery receipt match is ambiguous":"lottery receipt target was not found");let l=s[0];if(!["当選","購入済"].includes(String(l.status||""))&&l.receiptStatus!=="受取済み")
throw new Error("only a winning lottery can be received");if(l.receiptStatus==="受取済み"){if(String(l.receivedDate||"")!==i)throw new Error("lottery receipt date conflicts wit\
h the recorded receipt");return{state:j(e),duplicate:!0,mutationId:n,lotteryIds:[l.id]}}let u=j(e),a=u.lotteries.find(g=>g.id===l.id);return a.status="購入済",a.receiptStatus="受\
取済み",a.receivedDate=i,a.updatedAt=new Date(c).toISOString(),qt(u,"chatLotteryReceiptIds",r,500),_(u,n,[]),{state:u,duplicate:!1,mutationId:n,lotteryIds:[a.id]}}function Un(e,t,r,n,c){
let i=Array.isArray(t.resultDates)?[...new Set(t.resultDates.map(String))]:[],o=String(t.status||"");if(!i.length||i.some(a=>!ut(a))||!["当選","落選"].includes(o))throw new TypeError(
"invalid lottery bulk fields");let s=e.lotteries.filter(a=>i.includes(String(a.resultDate||"").slice(0,10)));if(!s.length)throw new Error("lottery bulk targets were not found");if(s.
some(a=>a.status==="購入済"||a.receiptStatus==="受取済み"))throw new Error("bulk result includes a purchased or received lottery");let l=j(e),u=0;for(let a of l.lotteries.filter(
g=>s.some(p=>p.id===g.id))){let g=JSON.stringify(a);a.status=o,o==="落選"?(a.receiptStatus="対象外",a.receivedDate=""):a.receiptStatus!=="受取済み"&&(a.receiptStatus="未受取"),
a.updatedAt=new Date(c).toISOString(),JSON.stringify(a)!==g&&u++}return qt(l,"chatLotteryBulkIds",r,200),_(l,n,[]),{state:l,duplicate:!1,mutationId:n,updated:u,matched:s.length}}function Tt(e,t,{
now:r=Date.now(),allowStockReceipt:n=!1,allowStatusReceipt:c=!1}={}){if(In(e),!Number.isFinite(r)||r<0)throw new TypeError("now must be a non-negative timestamp");if(!t||typeof t!=
"object"||Array.isArray(t))throw new TypeError("command must be an object");let{requestId:i,type:o,mutationId:s}=Cn(t);if(o==="lottery-receipt"&&Object.hasOwn(t,"verifiedBoxPurchas\
e")&&!n)throw new It("verified stock receipt is not enabled on this host");if(o==="lottery-receipt"&&Object.hasOwn(t,"receiptStatusOnly")){if(!c)throw new Jt("delivery status repor\
t requires the configured intake");return pt(e,s)?{state:j(e),duplicate:!0,mutationId:s}:Kn(e,t,i,s,r)}if(pt(e,s))return{state:j(e),duplicate:!0,mutationId:s};if(["lottery","lotter\
y-result-exact"].includes(o)&&Object.hasOwn(t,"livePocketKey"))return jn(e,t,s,r);if(["purchase","sale","open-box","open-packs","remove-shrink"].includes(o)){let l=i.startsWith("mo\
bile:"),u=o.startsWith("open-")?"opening":o==="remove-shrink"?"condition-change":o,a=o==="open-packs"||t.category==="PACK"?"パック":o==="open-box"||o==="remove-shrink"?"BOX":t.category,
g=k(t.store||t.soldTo);if(e.transactions.some(d=>(l||String(d.requestId||"").startsWith("mobile:"))&&!(o==="purchase"&&t.pickupId&&d.pickupId&&d.pickupId!==t.pickupId)&&d.type===u&&
d.date===t.date&&d.category===a&&k(d.product||d.productKey)===k(t.product)&&Number(d.quantity)===Number(t.quantity)&&(!g||!k(d.store||d.soldTo)||k(d.store||d.soldTo)===g))&&!(l&&t.
separateReport===!0))throw Object.assign(new TypeError("ambiguous matching report"),{reasonCode:"report-match"})}switch(o){case"purchase":return br(e,t,i,s,r);case"inventory-count":
return qn(e,t,i,s);case"sale":return Tn(e,t,i,s);case"remove-shrink":return An(e,t,i,s);case"open-box":return Ln(e,t,i,s);case"sale-aggregate":return Pn(e,t,i,s);case"open-packs":return $n(
e,t,i,s);case"lottery":return Bn(e,t,i,s,r);case"lottery-result-exact":return Rn(e,t,i,s,r);case"lottery-receipt":return Object.hasOwn(t,"verifiedBoxPurchase")?zn(e,t,i,s,r):Mn(e,t,
i,s,r);case"lottery-bulk":return Un(e,t,i,s,r);default:throw new Error(`command type ${o||"(empty)"} is not implemented; manual review required`)}}function rt(e){if(e!=="sha256")throw Error();return{update:t=>({digest:()=>Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,t,Utilities.Charset.UTF_8).map(r=>(r&255).toString(
16).padStart(2,"0")).join("")})}}var _n=e=>rt("sha256").update(JSON.stringify(e)).digest("hex"),Vt=e=>String(e??"").normalize("NFKC").trim(),ke=e=>Vt(e).toLowerCase().replace(/\s+/g,""),wr=["購入","受取","注文",
"売却","開封","シュリンク除去"],Sr=["BOX","パック","カード"],xr=["","あり","なし","テープ付き","テープなし","未開封","対象外","良品","美品",
"傷あり"],Yt=e=>String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function kr(e,t,r=!1){let n=Vt(e).replace(/B\s*O\s*X/gi,
"BOX").replace(/(\d)\s+円/g,"$1円").replace(/\r/g,"").replace(/(\d),(?=\d{3})/g,"$1"),c=n.split(`
`).map(Vt),i=b=>c.find(v=>v.startsWith(b+":"))?.slice(b.length+1).trim(),o=c.map(b=>b.replace(/^20\d\d[年/-]\d{1,2}[月/-]\d{1,2}日?\s*/,"").match(/^(.+?)\s*(\d+)\s*(BOX|パック|枚|シングル)(?:\s|$|購入|受取|開封|売却)/i)).
filter(Boolean),s=o.length===1?o[0]:null,l=i("分類")==="カード"||/枚|シングル/.test(s?.[3]||""),u=l?/(?:傷|キズ|きず)(?:あり|有り?|アリ)/.test(n)?"傷あり":/美品/.
test(n)?"美品":"":"",a=s?.[1].replace(/^(購入|売却|受取|開封)\s+/,"").replace(/シュリンク(あり|なし)|テープ(付き|なし)/,"").replace(l?/(?:傷|キズ|きず)(?:あり|有り?|アリ)(?:査定)?|美品/:
/$^/,"").trim()||"",g=a.split(/で(?=.+)/),p=/シュリンク(?:除去|を?外した|を?剥がした)/.test(n)?"シュリンク除去":/受取予定|受取前|未受取|発送済/.
test(n)?"注文":/受取|受け取り|受け取った|届いた/.test(n)?"受取":/注文|予約|発送|通販.*購入/.test(n)?"注文":/売却|売った/.test(n)?"売却":/(?<!未)開封(?!用)/.
test(n)?"開封":/購入|買った/.test(n)?"購入":"",d=n.match(/(20\d\d)[年/-](\d{1,2})[月/-](\d{1,2})/),m=i("単価")||n.match(/(?:単価|各|@)\s*([0-9]+)(?=円|\s|$)/)?.[1]||
(s?.[2]==="1"&&n.match(/\d+円/g)?.length===1&&!/[\d.,][.,]\d/.test(n)?n.match(/(\d+)円/)[1]:"");return{kind:p,date:d?[d[1],d[2].padStart(2,"0"),d[3].padStart(2,"0")].join("-"):r?
"":t,product:i("商品名")||(g.length===2?g[1].trim():a),store:i("店舗")||(g.length===2?g[0].trim():""),quantity:i("数量")||s?.[2]||"",category:i("分類")||(s?/枚|シングル/.
test(s[3])?"カード":s[3].toUpperCase():""),condition:u||n.match(/テープ(?:付き|なし)/)?.[0]||n.match(/シュリンク(あり|なし)/)?.[1]||"",price:r&&/\d[.,]+\d/.test(
n)?"":m.replace(/円$/,""),fee:i("費用")?.replace(/円$/,"")||"",cardSet:i("型番")||"",multiple:o.length>1}}function se(e){let{kind:t,date:r,product:n,store:c,category:i,condition:o,
quantity:s,price:l,fee:u,cardSet:a,separate:g}=Object.fromEntries(Object.entries({store:"",cardSet:"",condition:"",price:"",fee:"",separate:"",...e}).map(([v,h])=>[v,Vt(h)]));if(!wr.
includes(t)||t==="注文"||!Sr.includes(i)||!xr.includes(o)||!n||n.length>(e.pickup?200:160)||c.length>(e.pickup?120:100)||a.length>80||g.length>80||!/^[1-9]\d{0,3}$/.test(s)||!/^20\d\d-\d\d-\d\d$/.
test(r)||![u,l].every(v=>/^\d{0,9}$/.test(v))||i!=="カード"&&["良品","美品","傷あり"].includes(o))throw new TypeError("invalid input");let p=t==="売却"?"sale":t==="開封"?
i==="BOX"?"open-box":"open-packs":t==="シュリンク除去"?"remove-shrink":"purchase";if(p==="sale"&&(!c||!Number(l))||t==="開封"&&i==="カード"||p==="remove-shrink"&&i!=="B\
OX")throw new TypeError("invalid input");let d=Vt(e.pickup);if(d&&(t!=="受取"||!/^livepocket-[a-f0-9]{64}$/.test(d)||g))throw new TypeError("invalid pickup");let b={requestId:"mo\
bile:"+_n(d?["pickup",d]:[p,r,ke(c),ke(n),i,Number(s),ke(g)]),type:p,date:r,product:n,store:c,category:i,condition:o,quantity:Number(s)};return d&&(b.pickupId=d),g&&(b.separateReport=
!0),i==="カード"&&a&&(b.cardSet=a),p==="purchase"&&Object.assign(b,l?{unitCost:Number(l)}:{costUnknown:!0}),p==="sale"&&Object.assign(b,{unitPrice:Number(l),fee:u?Number(u):null}),
b}function Er(e,t={},r="",n=""){let c=(o,s,l="text",u=!1)=>"<label>"+s+'<input name="'+o+'" type="'+l+'" value="'+Yt(t[o]??(o==="date"?e:""))+'" '+(u?"required ":"")+(l==="number"?'i\
nputmode="numeric" min="0"':"")+"></label>",i=(o,s,l)=>"<label>"+s+'<select name="'+o+'">'+l.map(u=>'<option value="'+u+'"'+(t[o]===u?" selected":"")+">"+(u||"指定なし")+"</opt\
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
${i("kind","報告内容",t.pickup?["受取"]:["",...wr])}${c("date","取引日","date",!0)}${c("product","商品名","text",!0)}
${i("category","分類",["",...Sr])}${c("quantity","数量","number",!0)}${i("condition","状態・シュリンク",xr)}
${c("cardSet","カード型番")}${c("store","店舗・売却先")}${c("price","購入・売却の単価（円）","number")}${c("fee","売却費用の合計（円）","number")}
${t.pickup?"":`<small>同じ日・同じ店で同じ商品を同数、別に取引した時だけ入力してください。再送時は同じ番号を使います。</small>
${c("separate","別取引の識別番号")}`}<button name="action" value="submit">内容を確認して送信</button></form></html>`}var Dr=/(当選|ご当選|落選|残念|抽選結果)/,Or=/(抽選申込完了|抽選申込み受付完了|申込受付完了|申込み受付完了|申し込み受付完了|抽選販売応募完了|応募完了|申込みが完了|申込完了|申込み完了|申込み受付が完了|お申込み受付が完了|抽選販売へのお申込み受付)/,
Fn=/(?:抽選申込完了|申込受付完了|抽選販売応募完了|応募完了|申込完了|申込み完了|申込み受付が完了|お申込み受付が完了|抽選販売へのお申込み受付)/,
Xn=/(ポケモン|ポケカ|ONE ?PIECE|ワンピース|ドラゴンボール|ウマ娘|遊戯王|YU[- ]?GI[- ]?OH|遊戯王OCG|UNION ?ARENA|ユニオンアリーナ)/i;function Nr({
subject:e="",text:t="",resultOnly:r=!1}={}){let n=String(e),c=String(t),i=(n+`
`+c).normalize("NFKC"),o=Dr.test(n),s=Fn.test(n)||Or.test(n)||Or.test(n+`
`+c)&&!Dr.test(n);return Xn.test(i)?r&&!o?{kind:"ignore",reason:"not-result"}:o?{kind:"result"}:s?{kind:"application"}:{kind:"ignore",reason:"not-lottery-mail"}:{kind:"ignore",reason:"\
not-card-related"}}var Jn=e=>rt("sha256").update(e).digest("hex"),Cr=/トレカ|トレーディングカード|ポケモンカード|ポケカ|ONE ?PIECE.*カード|ワンピース.*カード|遊戯王|ユニオンアリーナ|UNION ?ARENA|ドラゴンボール.*カード|デュエル・?マスターズ|ヴァイスシュヴァルツ/i;
function St(e,t){let r=new RegExp("^[・●■◆* ]*(?:"+t+")[ ]*:[ ]*(.*)$","i"),n=[...new Set(e.map(c=>c.match(r)?.[1]?.trim()).filter(Boolean))];if(n.length>1)throw Error("conf\
lict");return n[0]||""}function Ee(e){if(!e)return[];let t=[...e.matchAll(/(?:(20\d\d)[年\/.\-])?(\d{1,2})[月\/.\-](\d{1,2})日?/g)];if(!t.length&&/未定|後日/.test(e))return[];
if(!t.length||!t[0][1]||t.length>2)throw Error("date");let r=t.map(([,n,c,i])=>[n||t[0][1],c.padStart(2,"0"),i.padStart(2,"0")].join("-"));if(r[0]>r[r.length-1]||r.some(n=>!Number.
isFinite(Date.parse(n))||new Date(n).toISOString().slice(0,10)!==n))throw Error("date");return r}function Ir({text:e,subject:t,domain:r,internalDate:n,authenticated:c}){let i=e.normalize(
"NFKC").replace(/\r/g,"");if(t=t.normalize("NFKC"),!Cr.test(t+`
`+i)||!/(抽選|当選|当落|落選|応募完了|申込完了|ご用意できません)/.test(t+`
`+i))return{ignore:!0};let o=i.split(`
`).map(g=>g.trim()),l=Nr({subject:t,text:i}).kind==="application"||/応募(?:を受け付けました|が完了しました)|申込(?:み)?受付完了/.test(i),u=/落選(?:となりました|しました|いたしました)|ご用意できませんでした/.
test(i),a=/当選(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(i);if(!l&&!a&&!u&&/抽選販売(?:開始|のお知らせ)|応募受付中|応募はこちら|キャンペーン開催/.
test(t))return{ignore:!0};if(!c)return{};try{let g=St(o,"応募(?:受付)?(?:番号|ID)|お?申(?:し)?込(?:み)?(?:受付)?(?:番号|ID)|エントリー(?:番号|ID)|抽選受付番号"),
p=St(o,"商品名|対象商品|抽選商品|応募商品|お申込み商品"),d=St(o,"店舗名|応募店舗|販売店|ショップ名|ストア名|受取店舗|お受け取り店舗|受け取り店舗"),
m=St(o,"抽選結果|当落|結果");if(!/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(g)||!Cr.test(p)||!d||p.length>200||d.length>120||m&&!["当選","落選"].includes(m)||!/^\d{12,14}$/.
test(String(n)))return{};let b=a||m==="当選",v=u||m==="落選";if(b&&v||!b&&!v&&!l||(b||v)&&l&&!m)return{};let h=new Date(Number(n)+324e5).toISOString().slice(0,10),y=Ee(St(o,"結果\
発表日?|抽選結果発表(?:予定)?日?|当選発表(?:予定)?日?|発表期間")),w=Ee(St(o,"受取期限日?|受け取り期限日?|受取期間|受け取り期間")),S=Ee(
St(o,"購入期限日?|購入期間|支払期限")),C={livePocketKey:"lottery:v1:"+Jn(JSON.stringify(["retailer-v1",r,g])),title:p,store:d,...w.length?{receiveDeadline:w.at(-1)}:{},
...S.length?{purchaseDeadline:S.at(-1)}:{}};return b||v?Object.assign(C,{type:"lottery-result-exact",status:b?"当選":"落選",resultDate:h}):Object.assign(C,{type:"lottery",status:"\
応募済",applicationDate:h,resultDate:y[0]||"",resultDateEnd:y[1]||""}),{draft:{command:C},retailer:!0,announce:y}}catch{return{}}}var Yn=new Set(["application","result","receipt"]),Vn=120,Hn=200;function qr(e){return typeof e=="string"?e.normalize("NFKC").trim():""}function Tr(e){return/[\u0000-\u001f\u007f]/.
test(e)}function Ar(e={},t){let{kind:r,retailerKey:n,applicationId:c}=e;if(!Yn.has(r))throw new TypeError("lottery event kind is invalid");let i=qr(n).toLocaleLowerCase("ja").replace(
/\s+/g," "),o=qr(c);if(!i||!o)return{status:"review",reasonCode:"lottery-identity-incomplete"};if(i.length>Vn||o.length>Hn||Tr(i)||Tr(o))return{status:"review",reasonCode:"lottery-\
identity-invalid"};let s=JSON.stringify(["toreca-vault-lottery-event",1,r,i,o]);return{status:"ready",businessEventKey:`lottery:v1:${t(s)}`}}function De(e){return Ar(e,t=>rt("sha256").update(t).digest("hex"))}var Lr=/^20\d{2}-\d{2}-\d{2}$/,Qn=/ポケカ|ポケモンカード|ワンピース|ONE ?PIECE|ドラゴンボール|ユニオンアリーナ|UNION ?ARENA|遊戯王/i,Wn=/^\[LivePocket\](抽選申込完了|抽選結果)のお知らせ\s*\((\d{8,16})\)$/,
Gn=/^noreply@livepocket\.jp$/i;function At(e,t){let r=[...new Set([...e.matchAll(t)].map(n=>n[1].trim()))];return r.length===1?r[0]:""}function Oe(e){let t=[...e.matchAll(/(?:(20\d{2})[年/.-]\s*)?(\d{1,2})[月/.-]\s*(\d{1,2})(?:日|\b)/g)],
r=0,n=[];for(let[,c,i,o]of t){if(c&&(r=Number(c)),!r)return null;let s=`${r}-${i.padStart(2,"0")}-${o.padStart(2,"0")}`,l=new Date(s+"T00:00:00Z");if(!Lr.test(s)||!Number.isFinite(
+l)||l.toISOString().slice(0,10)!==s)return null;n.push(s)}return n.length>2||n[1]<n[0]?null:n}function Pr({from:e="",authenticated:t=!1,internalDate:r,subject:n="",text:c=""}={}){
if(t!==!0||!Gn.test(e)||typeof n!="string"||typeof c!="string"||z.byteLength(c,"utf8")>512*1024)return null;let i=Wn.exec(n.normalize("NFKC").trim());if(!i)return null;let o=c.normalize(
"NFKC").replace(/\r/g,""),s=At(o,/^イベント名\s*:\s*([^\n]+)$/gm);if(!Qn.test(s))return null;let l=i[1]==="抽選結果"?"result":"application",u={kind:l},a=At(o,/^申込番号\s*:\s*(\d{8,16})\s*$/gm),
g=At(o,/^会場\s*:\s*([^\n]+)$/gm).replace(/\s*\([^()]*[都道府県]\)\s*$/,"").trim(),p=g;if(/\(全国各地\)$/.test(g)){let I=new Set;for(let A of o.split(`
`)){let q=A.trim().match(/^(?:チケット名:\s*)?【([^【】]{1,90}店)】/)?.[1]||A.trim().match(/^(?:チケット名:\s*)?([^:【】]{1,90}店)\s*:\s*[¥￥]\s*\d/)?.[1];if(q)
I.add(q);else{let P=A.trim().match(/^チケット名:[ \t]*([^:【】店]{1,89}店)$/)?.[1]||A.trim().match(/^(?:チケット名:[ \t]*)?([^:【】店]{1,89}店)[ \t]+ポケモンカード[^店\n]*$/)?.[1];
P&&!/各店$|全店$|[、,\/・]|または|いずれか/.test(P)&&I.add(P)}}let T=g.split(/[ (]/)[0],[D]=I;I.size===1?p=D.startsWith(T)?D:T+" "+D:p=""}let d=s.replace(/^【[^】]+】\s*/,
"").replace(/^(?:ポケカ|ポケモンカード)?\s*抽選(?:販売)?\s*[(「](.*)[)」]$/,"$1").trim(),m={classification:u,identity:{status:"review",reasonCode:"livepocket-eviden\
ce-incomplete"}},b=/^\d{12,14}$/.test(String(r))?Number(r):NaN;if(!a||i[2]!==a||!d||d.length>200||!p||p.length>120||!Number.isSafeInteger(b))return m;let v=new Date(b+9*36e5).toISOString().
slice(0,10);if(!Lr.test(v))return m;let h={retailerKey:"livepocket",applicationId:a},y={...De({kind:l,...h}),businessEventIdentity:h},w=De({kind:"application",...h}).businessEventKey,
S=Oe(At(o,/^イベント開催日\s*:\s*([^\n]+)$/gm));if(!S)return m;let E=S.length?{saleStart:S[0],saleEnd:S.at(-1)}:{},C={};for(let[I,T]of[["receiveDeadline",/^(?:受取|受け取り|引換)期限[ \t]*:[ \t]*([^\n]+)$/gm],
["purchaseDeadline",/^購入期限[ \t]*:[ \t]*([^\n]+)$/gm]]){let D=Oe(At(o,T));D?.length&&(C[I]=D.at(-1))}let N;if(l==="application"){let I=At(o,/^当選発表予定日\s*:\s*([^\n]+)$/gm),
T=v.slice(0,4),D=/^\d{1,2}[月/.-]\s*\d{1,2}/.test(I),A=D&&E.saleStart?.startsWith(T+"-"),q=D&&!A?[]:Oe(A?T+"/"+I:I);A&&q&&(q[0]<v||q.at(-1)>E.saleStart)&&(q=[]);let P=/^(?:\d{1,2}月(?:上|中|下)旬|\d{1,2}[月/]\d{1,2}(?:日)?(?:[~〜]\d{1,2}[月/]\d{1,2}日?)?)$/.
test(I)?I:"";if(!q&&/20\d{2}[年/.-]/.test(I))return m;q??(q=[]),N={type:"lottery",title:d,store:p,status:"応募済",applicationDate:v,livePocketKey:w,...C,...E,...!q.length&&P?{announcementHint:P}:
{},...q.length?{resultDate:q[0],...q[1]?{resultDateEnd:q[1]}:/(?:[〜~～]|以降)/.test(I)?{resultDateOpenEnded:"yes"}:{}}:{}}}else{let I=/落選(?:となりました|しました|のお知らせ)/.
test(o),T=/(?:ご?当選)(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(o);if(I===T)return m;N={type:"lottery-result-ex\
act",title:d,store:p,status:I?"落選":"当選",resultDate:v,livePocketKey:w,...C,...E}}return{classification:u,identity:y,draft:{command:N,businessEventIdentity:h}}}var Zn=e=>rt("sha256").update(e).digest("hex"),ti='newer_than:30d {from:noreply@livepocket.jp subject:抽選 subject:応募完了 subject:当選 subject:落選 subject:申込完了 subject:当落 subject:ご用意できません\
でした subject:抽選申込み} {ポケモンカード ポケカ トレカ 遊戯王 ワンピース ONEPIECE "ONE PIECE" ユニオンアリーナ ドラゴンボール デュエルマスターズ ヴァイスシュヴァルツ from:noreply@livepocket.jp}',
jr="hourlyLivePocket_",$r=()=>ScriptApp.getProjectTriggers().filter(e=>e.getHandlerFunction()===jr);function Br(e,t=0){if(!e||t>8||e.filename||e.body?.attachmentId)return"";if(e.mimeType===
"text/plain"&&e.body?.data&&e.body.data.length<72e4){let r=e.body.data,n=typeof r=="string"?Utilities.base64DecodeWebSafe(r):Array.from(r);return Utilities.newBlob(n).getDataAsString(
"UTF-8")}return/^multipart\//.test(e.mimeType)?(e.parts||[]).slice(0,32).map(r=>Br(r,t+1)).filter(Boolean).join(`
`):""}function ei(e){let t=u=>String(e.payload?.headers?.find(a=>a.name.toLowerCase()===u)?.value||"").trim(),r=t("from").match(/^(?:[^<>]*<)?([^\s<>@]+@([a-z0-9.-]+))>?$/i),n=r?.[1]?.
toLowerCase(),c=r?.[2]?.toLowerCase(),i=t("authentication-results"),o=i.match(/(?:^|[;\s])dmarc=pass\b[^;]*\bheader\.from=([a-z0-9.-]+)(?=\s|;|$)/i)?.[1]?.toLowerCase(),l={authenticated:/^mx\.google\.com\s*;/i.
test(i)&&!!c&&o===c,from:n,domain:c,internalDate:e.internalDate,subject:t("subject"),text:Br(e.payload)};return n==="noreply@livepocket.jp"?/抽選申込完了|抽選結果/.test(l.
subject)?Pr(l)||{}:{ignore:!0}:c==="livepocket.jp"?{}:Ir(l)}function Rr(e,t=()=>{}){let r=e,n=new Map(e.automation.livePocketSeen||[]),c=e.automation.mailReviews||[],i=new Set(c.filter(
p=>p.domain==="livepocket.jp"&&n.get(p.key)==="review").map(p=>p.key)),o=Date.now(),s,l=!1,u=0,a=0,g=0;do{t("検索");let p=Gmail.Users.Messages.list("me",{q:ti,maxResults:100,...s?
{pageToken:s}:{}});for(let{id:d}of p.messages||[]){let m=Zn(d);if(n.has(m)&&!i.delete(m))continue;if(a>=40||Date.now()-o>35e3){l=!0;break}t("取得");let b=Gmail.Users.Messages.get(
"me",d,{format:"full",fields:"id,internalDate,payload"});if(b.id!==d)throw Error("message mismatch");a++;let v=()=>{n.set(m,"review-v2");let S=Number(b.internalDate),E=Number.isFinite(
S)?new Date(S+324e5).toISOString().slice(0,10):"",C=String(b.payload?.headers?.find(N=>N.name.toLowerCase()==="from")?.value||"").match(/@([a-z0-9.-]{3,90})>?$/i)?.[1]||"送信元未確認";
c.some(N=>N.key===m)||c.push({key:m,date:E,domain:C})};t("解析");let h=ei(b);if(h.ignore){n.set(m,"ignore");continue}let y=h.draft;if(!y){v();continue}let w={...y.command,requestId:"\
mail:"+m};try{t("照合");let S=Tt(r,w);if(!S.duplicate&&(r=S.state,u++,h.retailer)){let E=r.lotteries.find(C=>C.id===S.lotteryIds[0]);E.mailProvider="retailer",h.announce.length&&
!E.resultDate&&(E.resultDate=h.announce[0],E.resultDateEnd=h.announce[1]||"")}n.set(m,"ok")}catch(S){if(S instanceof TypeError||S.reasonCode||/ambiguous/.test(S.message))v();else throw S}}
s=p.nextPageToken}while(!l&&s&&++g<10);return s&&(l=!0),a&&(r.automation.livePocketSeen=[...n].slice(-1500),r.automation.mailReviews=c.filter(p=>!["ok","ignore"].includes(n.get(p.key))).
slice(-150)),{state:r,checked:a,added:u,remaining:l,review:r.automation.mailReviews?.length||0}}function zr(){return $r().length||ScriptApp.newTrigger(jr).timeBased().everyHours(1).
create(),$r().length}var Pt=e=>rt("sha256").update(e).digest("hex"),it=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),Ht="vault3:";function st(e,t=e.getProperty(Ht+"head")){if(!t)return ve();
if(!["a","b"].includes(t))throw Error("pointer");let r=Ht+t,{n,sum:c}=JSON.parse(e.getProperty(r));if(!Number.isInteger(n)||n<1||n>28)throw Error("chunks");let i=e.getProperties(),
o=Array.from({length:n},(l,u)=>i[r+u]).join("");if(Pt(o)!==c)throw Error("checksum");let s=JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(o),"application/gzip")).
getDataAsString("UTF-8"));return vt(s),Qe(s),s}function ot(e,t){vt(t);let r=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(t),"application/json")).getBytes()),
n=r.match(/.{1,7900}/g);if(n.length>28)throw Error("capacity");let c=e.getProperty(Ht+"head")==="a"?"b":"a",i=Ht+c;if(e.setProperties({[i]:JSON.stringify({n:n.length,sum:Pt(r)}),...Object.
fromEntries(n.map((o,s)=>[i+s,o]))}),st(e,c).revision!==t.revision)throw Error("verify");return e.setProperty(Ht+"head",c),st(e)}var Lt=e=>String(e??"").normalize("NFKC").trim(),Y=e=>Lt(
e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function ri(e){let t=e.automation.pending||[];return t.length?'<section class="pan\
el"><h2>受取・確認待ち（'+t.length+"）</h2>"+t.map(({id:r,form:n})=>"<p>"+Y(n.date)+" · "+Y(n.kind)+"<br><strong>"+Y(n.product)+"</strong> "+Y(n.quantity)+(n.category==="\
カード"?"枚":Y(n.category))+" · "+Y(n.store)+'</p><button class="btn" data-resume="'+r+'">'+(n.kind==="注文"?"受取を報告":"内容を確認")+'</button> <button class="b\
tn" data-dismiss="'+r+'">一覧から外す</button>').join("")+"</section>":""}function Kr(e,t,r,n){var l;let c=r.kind==="注文",i=Pt((c?"order":"review")+n.requestId),o=(l=t.automation).
pending??(l.pending=[]);if(o.some(u=>u.id===i)||t.transactions.some(u=>u.pendingId===i))return R(t,{},"同じ報告は受付済みです。追加していません。");let s=["kin\
d","date","product","store","quantity","category","price","fee","condition","separate","cardSet"];return o.push({id:i,form:Object.fromEntries(s.map(u=>[u,Lt(r[u])]))}),R(ot(e,t),{},
c?"注文だけでは在庫は増えません。受取待ちに保存しました。":"在庫不足または対象が曖昧です。確認待ちに保存しました。")}var Mr=e=>Pt(
JSON.stringify(e.map(t=>t.key)));function R(e,t={},r=""){let n=PropertiesService.getUserProperties(),c=JSON.parse(n.getProperty("mailStatus")||"{}"),i=c.error?"確認に失敗しました。再確認してください。":
c.at?"最終確認 "+c.at+" · 要確認 "+(e.automation.mailReviews||[]).length+"件"+(c.remaining?" · 続きあり":""):"未接続",o=n.getProperty("hourly")==="yes",s=e.automation.
mailReviews||[],l=s.length?"<details><summary>メール要確認 "+s.length+'件</summary><button class="btn" id="review-all" aria-expanded="false" aria-controls="review-confirm">すべて\
確認済みにする（'+s.length+'件）</button><div id="review-confirm" hidden>この一覧から外します。Gmailの既読状態・予定・在庫は変わりません。<div><button class="btn" id="review-cancel">キャンセル</button> <button\
 class="btn" data-batch="'+Mr(s)+'">'+s.length+"件を確認済みにする</button></div></div>予定には未反映です。Gmailでご確認ください。"+s.map(d=>"<p>"+Y(d.date)+
" · "+Y(d.domain)+' <button class="btn" data-checked="'+Y(d.key)+'">確認済みにする</button></p>').join("")+"</details>":"",u='<div class="warning" id="mail">抽選メール · '+
(o?"1時間ごと":"自動確認オフ")+"<br>"+i+'<br><button id="sync" class="btn">'+(o?"今すぐ確認":"自動取込を開始")+"</button>"+l+"</div>",a=new Date,g={...e,transactions:e.
transactions.map(d=>{let m=e.automation.expenses?.["tx-"+d.id];if(d.type!=="sale")return d;let b=e.automation.travel?.["tx-"+d.id]?.value??0;return{...d,acquisitionCost:m?.cost??d.
acquisitionCost,fee:(m?.fee??d.fee??0)+b}})};return{html:fr(g,e.revision,String(t.month||""),a,String(t.type||"all"),"",{reporting:!0,selectedDate:String(t.date||"")}).replace('<di\
v class="metrics">',d=>lr(e,Y,a)+Ze(e,Y,a)+Ye(e)+d).replace('<section class="panel" id="history">',d=>d+Xe(e,Y,it())).replace("確定売却益","売却益（原価判明分）").replace(
"件の原価・費用確認済み売却","件の原価判明 · 費用空欄は0円").replaceAll("確定利益 ","純利益 ").replace("STAGING · ","").replace('<main id="top">',
'<main id="top">'+u+ri(e)).replace("Toreca Vault · ステージング","Toreca Vault").replace(/<div class="warning">.*?<\/div>/,'<div class="warning">本人限定 · この台帳の登録分のみ集計しています。過去の\
参照分を含む年別収支は履歴から確認できます。</div>'),message:r,view:["inventory","calendar","history"].includes(t.view)?t.view:"top",focus:!!t.date}}function nt(e={},t=""){
let r=Er(it(),e,t).replace(/<script[^>]*><\/script>/g,"").replace("内容を確認してください。注文は","シングルは指定なしで美品登録。売却時は査定結果と実際の単価を入力してください。注文は").
replace("端末内で読み取り","端末内で確認").replace("写真は送信されません。読み取った文字は送信前に編集できます。","写真は端末内だけで表示します。文字認識非対\
応の機種では商品・金額を入力してください。");return{html:e.pendingId?r.replace("<small>内容を確認",'<input type="hidden" name="pendingId" value="'+Y(e.pendingId)+
'"><small>内容を確認'):r,view:"report"}}function ni(){return HtmlService.createHtmlOutput(`<!doctype html><html lang="ja" style="background:#0b1220;color-scheme:dark"><head><m\
eta charset="utf-8"><style id="theme"></style></head><body style="background:#0b1220;color:#eef5fa"><div id="notice" role="status" style="padding:12px;text-align:center;color:#80e3\
c6">Toreca Vault を読み込み中…</div><div id="screen"></div><script>const $=s=>document.querySelector(s);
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
</script></body></html>`).setTitle("Toreca Vault").addMetaTag("viewport","width=device-width, initial-scale=1")}function ii(e){let t="selfcheck",r=Utilities.getUuid();if(e.setProperty(
t,r),e.getProperty(t)!==r)throw Error("storage");e.deleteProperty(t);let n=ve(),c={kind:"購入",product:"動作確認用BOX",store:"架空店",date:it(),category:"BOX",quantity:"2",
condition:"あり",price:"1000"};for(let l of[c,{...c,kind:"売却",quantity:"1",price:"2300",fee:"100"}])for(let u=0;u<2;u++)n=Tt(n,se(l)).state;let i=PropertiesService.getUserProperties(),
o={getProperty:l=>i.getProperty("test:"+l),getProperties:()=>Object.fromEntries(Object.entries(i.getProperties()).filter(([l])=>l.startsWith("test:")).map(([l,u])=>[l.slice(5),u])),
setProperty:(l,u)=>i.setProperty("test:"+l,u),setProperties:l=>i.setProperties(Object.fromEntries(Object.entries(l).map(([u,a])=>["test:"+u,a])))};ot(o,n);let s=st(o);if(s.transactions.
length!==2||s.inventoryLots[0].quantity!==1||s.transactions[1].total!==2300||s.transactions[1].acquisitionCost!==1e3||s.transactions[1].fee!==100)throw Error("test");return"隔離テスト成功\
 · 購入1件・売却1件・残り1BOX・売上2,300円・利益1,200円。台帳への追加なし。"}function oi(e){if(!e||JSON.stringify(e).length>8e3)throw Error("invalid");
let{action:t,form:r={},options:n={}}=e;if(t==="preview"){let i=kr(r.text,it(),r.fromPhoto==="yes");return nt(i,i.multiple?"商品を1つずつ入力してください。":"入力欄をご確認く\
ださい。まだ登録していません。")}if(t==="sync"){let i=PropertiesService.getUserProperties(),o=Ur(!0);return R(st(i),{view:"calendar"},o)}let c=LockService.getUserLock();
c.waitLock(1e4);try{let i=PropertiesService.getUserProperties(),o=st(i);if(["variant","pastReceipt","refs","cards","stockCards","supplement"].includes(t)){let d=t==="pastReceipt"||
t==="refs"||t==="supplement"?{view:"history"}:{},m;try{m=t==="variant"?er(o,r):t==="pastReceipt"?Je(o,r.rows,Pt):t==="refs"?_e(o,r.rows,it()):t==="cards"?Ge(o,r.rows,it()):t==="sto\
ckCards"?We(o,r.rows,it()):Fe(o,r)}catch{return R(st(i),d,"未反映です。型番・加工・日付・金額・照合IDを確認してください。")}if(!m)return R(o,d,"追加・変更は\
ありません。");o.revision++;let b=ot(i,o);return R(b,d,(t==="variant"?"版の確認 ":t==="pastReceipt"?"棚卸前の売却 ":t==="cards"?"シングル価格 ":t==="refs"?"参照\
明細 ":t==="stockCards"?"保有カード ":"収支補足 ")+m+(t==="stockCards"?"枚":"件")+"を保存しました。")}if(t==="opening"||t==="prices"){let p=t==="prices",d;try{
d=p?cr(o,r.prices):ur(o,r.boxes,it())}catch{return R(st(i),{},"未反映です。形式・状態・投稿日時・重複を確認してください。")}if(!d)return R(o,{},"追加・変更は\
ありません。");let m=ot(i,o);if(JSON.stringify(m.marketQuotes)!==JSON.stringify(o.marketQuotes)||JSON.stringify(m.inventoryLots)!==JSON.stringify(o.inventoryLots))throw Error(
"verify");return R(m,{},p?"買取価格 "+d+"件を反映しました。":"現在庫 "+d+"点を登録しました。購入・売却履歴には加えていません。")}if(t==="c\
heckedAll"){let p=o.automation.mailReviews||[];return p.length?n.token!==Mr(p)?R(o,{},"一覧が更新されたため変更していません。もう一度ご確認ください。"):
(o.automation.mailReviews=[],R(ot(i,o),{},p.length+"件を確認済みにしました。Gmail・予定・在庫は変更していません。")):R(o,{},"要確認のメールはありません。")}
if(t==="checked")return o.automation.mailReviews=(o.automation.mailReviews||[]).filter(p=>p.key!==n.id),R(ot(i,o),{},"確認済みにしました。在庫と予定は変更していません。");
if(t==="check")return R(o,{},ii(i));let s=o.automation.pending||[],l=s.find(p=>p.id===(t==="submit"?r.pendingId:n.id));if(t==="resume"||t==="dismiss"||t==="submit"&&r.pendingId){if(!l)
return R(o,{},"すでに処理された報告です。履歴をご確認ください。");if(t==="dismiss")return o.automation.pending=s.filter(d=>d.id!==l.id),R(ot(i,o),{},"待ち一覧から\
外しました。取引履歴と在庫は変更していません。");let p=l.form.kind==="注文";if(t==="resume")return nt({...l.form,pendingId:l.id,...p?{kind:"受取",date:it()}:
{}},p?"実際の受取日、数量、金額を確認してください。":"対象の在庫と数量をご確認ください。");if(r.kind!==(p?"受取":l.form.kind))return R(o,{},
"取引の種類をご確認ください。")}if(t==="report"){if(!n.pickup)return nt();let p=o.lotteries.filter(d=>d.id===n.pickup&&d.source==="livepocket"&&d.status==="当選"&&d.
receiptStatus==="未受取");return p.length!==1?R(o,{view:"calendar"},"未受取の当選が見つかりません。"):nt({kind:"受取",store:p[0].store,product:p[0].title,pickup:p[0].
id},"実際に受け取った日に送信してください。")}if(t!=="submit")return R(o,n);if(r.date>it())return nt(r,"未来の日付は登録できません。");let u,a;try{
if(r.kind==="注文"){let h=se({...r,kind:"購入"});if(!/^20\d\d-\d\d-\d\d$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||new Date(r.date).toISOString().slice(0,10)!==r.date)
throw new TypeError;return Kr(i,o,r,h)}a=se(r),a.category==="カード"&&a.type==="purchase"&&["","良品"].includes(a.condition)&&(a.condition="美品");let p=a.type==="sale"&&a.category===
"カード"?a.condition:"";p==="良品"&&(a.condition="美品");let d=a.requestId,m=Pt(JSON.stringify(a)),b=o.transactions.find(h=>h.requestId===d);if(b)return R(o,{view:"history"},
b.reportDigest===m?"反映済みです。重複登録していません。":"同じ取引番号で内容が異なるため、追加していません。別取引の場合のみ識別番号を指定してください。");
if(a.type==="sale"&&a.category==="カード"&&!r.separate&&o.transactions.some(h=>h.source==="past-receipt"&&h.date===a.date&&(h.store===a.store||h.total===a.quantity*a.unitPrice)))
return nt(r,"同日の買取票を登録済みです。別の売却に限り識別番号を入力してください。");if(a.type==="sale"&&!r.separate&&o.automation.salesRef?.some(
h=>h.date===a.date&&h.gross===a.quantity*a.unitPrice&&h.category===a.category))return nt(r,"参照明細に同日・同分類・同額の売却があります。別取引の場合のみ識別番号を指定してください。");
if(a.type==="sale"&&a.category==="カード"){let h=o.inventoryLots.filter(y=>y.category==="カード"&&Lt(y.product).toLowerCase()===Lt(a.product).toLowerCase()&&(!a.cardSet||Lt(y.
set).toLowerCase()===Lt(a.cardSet).toLowerCase()));if(new Set(h.map(y=>y.variant||"通常")).size>1)throw Error("ambiguous finish")}if(u=Tt(o,p?{...a,condition:""}:a),u.duplicate)return R(
o,{view:"history"},"処理済みです。");let v=u.state.transactions.find(h=>h.requestId===d);p&&(v.assessment=p==="良品"?"美品":p,v.breakdown=[{product:"買取査定 "+v.assessment,
amountYen:v.total}]),v.reportDigest=m,l&&(v.pendingId=l.id,u.state.automation.pending=s.filter(h=>h.id!==l.id))}catch(p){if(p.message==="capacity")throw p;return!l&&a&&["sale","ope\
n-box","open-packs","remove-shrink"].includes(a.type)&&/insufficient|not found|ambiguous|absent/i.test(p.message)&&!p.reasonCode?Kr(i,o,r,a):p.reasonCode==="report-match"?nt(r,"同じ取\
引の候補があります。別件に限り識別番号を入力してください。"):p.reasonCode==="pickup-match"?nt(r,"商品・店舗・受取日と当選内容をご確認ください。"):
nt(r,p instanceof TypeError?"分類・数量・日付を確認してください。売却には売却先と単価が必要です。":"確認待ちです。在庫数、商品名、店舗、状態をご確認ください。未登録です。")}
let g=ot(i,u.state);if(g.transactions.filter(p=>p.requestId===a.requestId).length!==1)throw Error("receipt");return R(g,{view:"history"},"履歴への反映を1件確認しました。")}finally{
c.releaseLock()}}function Ur(e=!1){let t=PropertiesService.getUserProperties(),r=LockService.getUserLock();if(!r.tryLock(8e3))return"処理中です。少し待って再確認してください。";
let n="読込";try{let c=st(t),{state:i,checked:o,added:s,remaining:l,review:u}=Rr(c,p=>{n=p});n="保存";let a=o?ot(t,i):st(t);if(a.revision!==i.revision||a.transactions.length!==
c.transactions.length||a.inventoryLots.length!==c.inventoryLots.length)throw Error("verify");if(e){if(n="定期設定",zr()!==1)throw Error("trigger");t.setProperty("hourly","yes")}
let g={at:new Date(Date.now()+324e5).toISOString().slice(0,16).replace("T"," "),checked:o,added:s,review:u,remaining:l,count:a.lotteries.length};return t.setProperty("mailStatus",JSON.
stringify(g)),"メール確認 "+o+"件・反映 "+s+"件・確認待ち "+u+"件・予定 "+a.lotteries.length+"件"}catch(c){let i=String(c?.message||""),o=[[/has not been used|not enabled|disabled|accessNotConfigured/i,
"API未有効"],[/insufficient|permission|authorization|scope|access denied/i,"権限"],[/quota|rate limit|too many/i,"回数制限"],[/capacity|too large/i,"容量"],[/decode|byte|base64/i,
"本文形式"],[/not a function/i,"実行形式"],[/parameter|arguments|invalid/i,"引数"],[/not defined/i,"未定義"],[/trigger/i,"実行数"],[/verify|checksum/i,"保存照合"]].
find(([s])=>s.test(i))?.[1]||"未分類";return t.setProperty("mailStatus",JSON.stringify({error:!0,stage:n,code:o})),"メールの同期を完了できませんでした。"+n+" ·\
 "+o}finally{r.releaseLock()}}return sn(si);})();

function doGet(){return Vault_.home()}
function vaultRequest(data){return Vault_.request(data)}
function hourlyLivePocket_(){Vault_.sync(false)}
