var Vault_=(()=>{var le=Object.defineProperty;var Hr=Object.getOwnPropertyDescriptor;var Qr=Object.getOwnPropertyNames;var Wr=Object.prototype.hasOwnProperty;var Zr=(e,t)=>{for(var r in t)le(e,r,{get:t[r],enumerable:!0})},Gr=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Qr(t))!Wr.call(e,s)&&s!==r&&le(e,s,{get:()=>t[s],
enumerable:!(n=Hr(t,s))||n.enumerable});return e};var tn=e=>Gr(le({},"__esModule",{value:!0}),e);var ti={};Zr(ti,{home:()=>Wn,read:()=>nt,request:()=>Gn,save:()=>rt,sync:()=>Br});function ze(e){let t=0;for(let r of e){let n=r.codePointAt(0);t+=n<=127?1:n<=2047?2:n<=65535?3:4}return t}var z={byteLength:ze};var ue="owner-chat-researched-single-buyback-v1";function kt(e){if(!/^\d{4}-\d{2}-\d{2}$/.test(e))return NaN;let t=Date.parse(e+"T00:00:00+09:00");return Number.isFinite(t)&&new Date(
t+9*36e5).toISOString().slice(0,10)===e?t:NaN}function Ft(e,t,r=new Date){if(t?.category!=="カード"||!Array.isArray(e)||!(r instanceof Date)||Number.isNaN(r.getTime()))return[];
let n=e.filter(s=>{if(s.quoteBasis!==ue||s.status!=="review"||s.evidenceVerified!==!1||s.postUrl!==""||s.lotId!==t.id||s.category!=="カード"||String(s.condition||"")!==String(t.
condition||"")||String(s.productKey||"")!==String(t.productKey||t.product||"")||!Number.isSafeInteger(s.price)||s.price<=0)return!1;let o=kt(String(s.reportedDate||""));return Number.
isFinite(o)&&r.getTime()>=o&&r.getTime()-o<=7*864e5});return n.length?(n.sort((s,o)=>String(o.reportedDate).localeCompare(String(s.reportedDate))),n.filter(s=>s.reportedDate===n[0].
reportedDate)):[]}var G=e=>e==null?"未確定":e.toLocaleString("ja-JP")+"円",it=e=>Number.isSafeInteger(e)&&e>=0,st=e=>{if(!e)return null;if(!/^\d{1,10}$/.test(e))throw Error("amount");return Number(
e)},Xt=e=>String(e??"").normalize("NFKC").trim(),de=["BOX","パック","カード","その他"],en=["BOX・未開封品","バラパック","シングル","その他"],Ke=e=>en[de.indexOf(
e)]||"その他",ht=e=>it(e.gross)&&it(e.cost)&&it(e.fee)?e.gross-e.cost-e.fee:null;function fe(e){return e.transactions.filter(r=>r.type==="sale").map(r=>({key:"tx-"+r.id,date:r.date,
product:r.product,category:r.category,store:r.store,quantity:r.quantity,gross:it(r.total)?r.total:it(r.price)?r.price*r.quantity:null,cost:r.acquisitionCost??null,fee:r.fee??null,source:"\
現台帳"})).concat(e.automation.salesRef||[]).map(r=>{let n=e.automation.expenses?.[r.key];return n?{...r,...n}:r}).sort((r,n)=>n.date.localeCompare(r.date))}function Me(e,t,r){var i;
let n=(i=e.automation).salesRef??(i.salesRef=[]),s=fe(e),o=0;for(let a of t.trim().split(/\r?\n/)){let l=a.split("|").map(Xt),[u,c,g,p,d,h,w,b,m,y]=l;if(l.length!==10||!/^(old|review)-[a-zA-Z0-9_-]{1,64}$/.
test(u)||!Number.isFinite(kt(c))||c>r||!de.includes(g)||!p||!d||!st(w)||h&&!st(h)||y&&!/^-?\d{1,10}$/.test(y))throw Error("row");let v={key:u,date:c,category:g,product:p,store:d,quantity:st(
h),gross:st(w),cost:st(b),fee:st(m),old:y?Number(y):null,source:u.startsWith("review-")?"受付・照合待ち":"旧台帳"},k=n.find(E=>E.key===u);if(!(k&&JSON.stringify(k)===JSON.
stringify(v))){if(k||s.some(E=>E.date===c&&E.gross===v.gross&&E.product===p&&E.store===d))throw Error("duplicate");n.push(v),s.push(v),o++}}return o}function Ue(e,t){var i;let r=fe(
e).find(a=>a.key===t.key);if(!r||r.source==="受付・照合待ち")throw Error("source");let n=st(Xt(t.cost)),s=st(Xt(t.fee)),o=Xt(t.note);if(!o||o.length>160||n===null||s===null||
it(r.cost)&&r.cost!==n||it(r.fee)&&r.fee!==s)throw Error("conflict");return ht(r)!==null?0:(((i=e.automation).expenses??(i.expenses={}))[r.key]={cost:n,fee:s,note:o},1)}var rn=e=>{
let t=String(e??"");return'"'+(typeof e=="string"&&/^\s*[=+@\-]/.test(t)?"'":"")+t.replaceAll('"','""')+'"'};function nn(e){return[["照合ID","出典","日付","区分","商品","\
店舗","数量","売上","売却分原価","費用合計","確認済み純利益","旧表示利益","根拠"],...e.map(t=>[t.key,t.source,t.date,Ke(t.category),t.product,t.store,t.
quantity,t.gross,t.cost,t.fee,ht(t),t.old,t.note])].map(t=>t.map(rn).join(",")).join(`\r
`)}function pe(e,t){let r=t.filter(i=>ht(i)!==null),n=(i,a)=>a.reduce((l,u)=>l+i(u),0),s=t.length-r.length,o=t.filter(i=>i.old!=null);return"<article><b>"+e+" · "+t.length+"件</b><\
p>売上 "+G(t.every(i=>it(i.gross))?n(i=>i.gross,t):null)+"<br>純利益 "+(s?"未確定":"")+(r.length?s?"（確認分 "+G(n(ht,r))+"）":G(n(ht,r)):s?"":"取引なし")+"</p><sm\
all>確認分の原価 "+G(r.length?n(i=>i.cost,r):null)+" · 費用 "+G(r.length?n(i=>i.fee,r):null)+"<br>未確定 "+s+"件"+(o.length?" · 旧表示利益 "+G(n(i=>i.old,o))+"（"+
o.length+"件）":"")+"</small></article>"}function _e(e,t,r){let n=fe(e),s=n.filter(c=>c.source==="受付・照合待ち"),o=n.filter(c=>c.source!=="受付・照合待ち"),i=[...new Set(
[r.slice(0,4),...n.map(c=>c.date.slice(0,4))])].sort().reverse(),a=c=>pe("シングルを除く",c.filter(g=>g.category!=="カード"))+pe("シングル込み",c)+de.map(g=>c.some(
p=>p.category===g)?pe(Ke(g),c.filter(p=>p.category===g)):"").join(""),l=c=>"<article>"+t(c.date)+" · "+t(c.store)+" · "+t(c.source)+"<br><b>"+t(c.product)+"</b> "+(c.quantity==null?
"":c.quantity+"点")+"<br>売上 "+G(c.gross)+" · 純利益 "+G(ht(c))+"<br><small>原価 "+G(c.cost)+" · 費用 "+G(c.fee)+" "+t(c.note||"")+"</small>"+(ht(c)===null&&c.source!==
"受付・照合待ち"?'<details><summary>原価・費用を補足</summary><form data-action="supplement"><input name="key" type="hidden" value="'+t(c.key)+'">'+[["cost","売却分の原価合\
計",c.cost],["fee","送料・手数料などの合計",c.fee]].map(([g,p,d])=>"<label>"+p+'（円）<input name="'+g+'" type="number" required min="0" '+(it(d)?'readonly value="'+
d+'"':"")+"></label>").join("")+'<label>根拠・内訳<input required name="note" maxlength="160"></label><button class="btn">補足を保存</button></form></details>':"")+"</art\
icle>",u=(c,g)=>'<button class="btn" data-csv="'+g+'">明細CSVを保存</button><textarea hidden>'+on(nn(c))+"</textarea>";return'<section class="panel finance" id="annual"><h2>売却\
収支</h2><p>1月〜12月 · 売上から売却分の原価と費用を引いて集計。旧表示利益は参考値です。照合待ちは集計外です。</p><details><summary>累計 · '+
o.length+"件</summary>"+a(o)+"</details>"+i.map(c=>{let g=o.filter(p=>p.date.startsWith(c+"-"));return"<details><summary>"+t(c)+"年 · "+g.length+"件</summary>"+a(g)+(g.length?u(
g,c)+"<details><summary>売却明細と未確定の内訳</summary>"+g.map(l).join("")+"</details>":"")+"</details>"}).join("")+(s.length?"<details><summary>照合待ち · "+s.length+
"件（集計外）</summary>"+u(s,"pending")+s.map(l).join("")+"</details>":"")+'<details><summary>過去の売却を参照用に追加</summary><p>在庫・取引履歴には追加しません。原価・費用は不明なら空欄にします。</p><form data-action=\
"refs"><label>売却参照データ<textarea name="rows" rows="4" required maxlength="7400" placeholder="old-ID|日付|区分|商品|店|数量|売上|原価|費用|旧表示利益"></textarea></label><button class="btn">参照用に保存</butto\
n></form></details></section>'}function on(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")}var Jt=e=>String(e??"").normalize("NFKC").trim(),Yt=e=>Jt(e).toUpperCase().replace(/\s+/g," "),Je=e=>/^[A-Z0-9-]{1,14} \d{1,4}\/(?:\d{1,4}|[A-Z0-9-]+-P)$/.test(Yt(e)),Fe=e=>e.toLocaleString(
"ja-JP")+"円",ge=e=>e.inventoryLots.filter(t=>t.category==="カード"&&t.quantity>0),Ye=e=>e.variant||"通常",Xe=e=>JSON.stringify([Jt(e.product),Yt(e.set),Ye(e)]);function Ve(e,t,r){
if(e.automation.cardOpening||ge(e).length||e.transactions.some(o=>o.category==="カード")||e.automation.pending?.some(o=>o.form?.category==="カード"))return 0;let n=new Set,s=t.
trim().split(/\r?\n/).map((o,i)=>{let a=o.split("|").map(Jt),[l,u,c,g,p]=a;if(a.length!==5||!l||!Je(u)||!c||!/^\d{1,3}$/.test(g)||!+g||p&&!/^[1-9]\d{0,7}$/.test(p))throw Error("inv\
alid card");let d=Yt(u)+"|"+c;if(n.has(d))throw Error("duplicate");return n.add(d),{id:"card-opening-"+i,product:l,productKey:l,category:"カード",set:u,variant:c,quantity:+g,unitCost:p?
+p:null,condition:"良品",source:"owner-opening"}});return e.inventoryLots.push(...s),e.automation.cardOpening=r,s.reduce((o,i)=>o+i.quantity,0)}function He(e,t,r){let n=ge(e),s=0;
for(let o of t.trim().split(/\r?\n/)){let i=o.split("|").map(Jt),[a,l,u,c,g,p]=i,d=kt(r)-kt(g);if(i.length!==6||!Je(l)||!a||!u||u==="要確認"||!/^[1-9]\d{0,7}$/.test(c)||!Number.
isFinite(d)||d<0||d>=7*864e5||!/^https:\/\/(?:premium\.gamepedia\.jp\/pokeca\/card\/|(?:www\.)?cardrush-pokemon\.jp\/|(?:www\.)?kaitori-toretoku\.jp\/)[A-Za-z0-9%_.?=&+/-]+$/.test(
p))throw Error("invalid quote");let h=n.filter(w=>Xe(w)===Xe({product:a,set:l,variant:u})&&w.condition==="良品"&&!w.identityNeedsReview);if(!h.length)throw Error("not held");for(let w of h){
let b=p.includes("premium.gamepedia.jp/")?"カードラッシュ（攻略大百科経由）":p.includes("kaitori-toretoku.jp/")?"トレトク":"カードラッシュ",m=e.marketQuotes.
find(y=>y.origin==="single-price"&&y.lotId===w.id&&y.sourceStore===b);m&&m.reportedDate>g||m&&m.reportedDate===g&&m.price===+c&&m.link===p||(m&&e.marketQuotes.splice(e.marketQuotes.
indexOf(m),1),e.marketQuotes.push({origin:"single-price",lotId:w.id,productKey:w.productKey||w.product,cardIdentity:Yt(l),category:"カード",condition:w.condition,claimedFinish:u,
price:+c,unit:"card",sourceStore:b,quoteBasis:ue,status:"review",evidenceVerified:!1,postUrl:"",link:p,reportedDate:g}),s++)}}return s}function Qe(e,t,r){let n=0,s=0,o=0,i=ge(e).map(
a=>{s+=a.quantity;let l=Ft(e.marketQuotes,a,r).sort((u,c)=>c.price-u.price)[0];return l&&(n+=l.price*a.quantity,o+=a.quantity),"<article><b>"+t(a.product)+"</b> × "+a.quantity+"<b\
r>"+t(a.set||"型番未確認")+" · "+t(Ye(a))+" · "+t(a.condition||"状態未確認")+"<br>"+(l?Fe(l.price)+" / 枚 · "+t(l.reportedDate)+"<br>"+(l.link?'<a target="_blank" rel\
="noopener noreferrer" href="'+t(l.link)+'">'+t(l.sourceStore)+"</a>":t(l.sourceStore)):"価格未確認")+"</article>"}).join("");return'<section class="panel finance"><h2>シングルの参考\
評価額</h2><strong>'+(o?Fe(n):"未算定")+"</strong> · "+o+"/"+s+"枚<details><summary>カード別の買取価格</summary><p>型番・加工・状態が一致する調査価格。掲載日から7日以内の参考値だけを合算します。</p>"+
i+'<details><summary>シングル価格を更新</summary><form data-action="cards"><label>シングル買取データ<textarea name="rows" required rows="4" maxlength="7200" placeholder="商品|型番|加工|単価|掲載日|出典URL"></tex\
tarea></label><button class="btn">シングル価格を反映</button></form></details>'+(!s&&!e.automation.cardOpening&&!e.transactions.some(a=>a.category==="カード")?'<details\
><summary>初回のみ · シングル現物登録</summary><form data-action="stockCards"><label>保有カードデータ<textarea required name="rows" rows="4" placeholder="商品|型番|加工|枚数|原価単価"></textarea></label><button c\
lass="btn">保有分のみ登録</button></form></details>':"")+"</details></section>"}var sn=[{key:"mimi",test:/買取ミミ|mimi_kaitori/i,account:"mimi_kaitori"},{key:"allium",test:/カードショップアリウム|アリウム|cardshop_allium/i,account:"cardshop\
_allium"},{key:"kuro",test:/トレカショップKURO|カードショップKURO|kuro_tcg/i,account:"kuro_tcg"},{key:"cardrush",test:/カードラッシュ/i,domains:["cardrush-poke\
mon.jp","www.cardrush-pokemon.jp"]},{key:"toretoku",test:/トレトク/i,domains:["kaitori-toretoku.jp","www.kaitori-toretoku.jp"]},{key:"amtaf",test:/AMTAF/i,account:"AMTAF_SHOP"}],
Ze=/希望小売価格|メーカー希望|公式定価|定価|参考小売|retail|msrp|販売価格/i,an=new Set(["review","unavailable","expired","superseded","availability_unconf\
irmed","rejected"]),hi=540*60*1e3,qt=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]+/g,"").trim();function We(e){let t=qt(e).replace(/[-_・]/g,"");
return["あり","有","有り","シュリンク有","シュリンク有り","シュリンクあり","シュリンク付き","シュリンク付"].includes(t)?"shrink":["なし","無",
"無し","シュリンク無","シュリンク無し","シュリンクなし"].includes(t)?"no-shrink":["テープあり","テープ有り","テープ付き","テープ付","テープ有"].
includes(t)?"tape":["テープなし","テープ無し","テープ無"].includes(t)?"no-tape":t}function cn(e){let t=qt(e);return t.includes("スタートデッキ100")?/白箱|詰め合わせ|カートン|assortment|whitebox/.
test(t)?"starter-deck-100-white-box":"starter-deck-100-retail-single":""}function mt(e){let t=e?.buybackYen??e?.price;return!Number.isSafeInteger(t)||t<=0||e?.buybackYen!=null&&e?.
price!=null&&e.buybackYen!==e.price?null:t}function ye(e){let t=String(e.sourceStore||e.source||"");if(Ze.test(t))return null;let r=sn.find(n=>n.test.test(t));return!r||e.category===
"カード"&&!["cardrush","toretoku"].includes(r.key)?null:r}function Ge(e,t){if(!e||!t||!ye({...e,category:t.category})||[e.source,e.sourceStore,e.basis,e.priceBasis,e.priceKind,e.
quoteType].some(a=>Ze.test(String(a||"")))||!e.category||String(e.category)!==String(t.category)||e.lotId&&String(e.lotId)!==String(t.id||""))return!1;let r=qt(e.productKey||e.product),
n=qt(t.productKey||t.product);if(!r||!n||r!==n)return!1;let s=cn(t.productKey||t.product);if(s&&e.productIdentity!==s)return!1;let o=qt(e.unit||e.salesUnit),i={BOX:["box","box単品"],
パック:["pack","パック"],カード:["card","カード"],カートン:["case","carton","カートン"]}[t.category];if(!i||!i.includes(o))return!1;if(e.condition===void 0||e.condition===
null||String(e.condition).trim()===""){if(t.condition)return!1}else if(We(e.condition)!==We(t.condition))return!1;return mt(e)!==null}function at(e){if(!e)return null;let t=String(
e),r=/^\d{4}-\d{2}-\d{2}$/.test(t)?Date.parse(t+"T00:00:00+09:00"):Date.parse(t);return Number.isFinite(r)?r:null}function Lt(e,t){let r=String(e.postUrl||e.sourceUrl||"");if(r.length>
2048||/[^\x21-\x7e]|[\\<>"`]|%(?![0-9a-fA-F]{2})/.test(r))return"";let n=/^https:\/\/([a-z0-9.-]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i.exec(r);if(!n)return"";let[,s,o,i="",a=""]=n,l=s.toLowerCase(),
u=o||"/";if(t.account){if(!["x.com","twitter.com","www.x.com","www.twitter.com"].includes(l))return"";let c=/^\/([A-Za-z0-9_]+)\/status\/([0-9]+)\/?$/.exec(u);return!c||c[1].toLowerCase()!==
t.account.toLowerCase()?"":"https://x.com/"+t.account.toLowerCase()+"/status/"+c[2]}return!t.domains?.includes(l)||/(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(u)?"":"https://"+l+u+i+a}
function ln(e,t,r){if(e.fresh===!1||an.has(String(e.status||"").toLowerCase())||String(e.status||"").toLowerCase()!=="verified"||e.quoteType==="pickup_limited"&&e.availabilityConfirmed!==
!0||!Lt(e,t)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(String(e.postedAt||"")))return!1;let s=at(e.postedAt);if(s===null||s>r+600*1e3)return!1;
let o=at(e.validUntil);if(e.validUntil){if(o===null)return!1;let i=/^\d{4}-\d{2}-\d{2}$/.test(String(e.validUntil))?o+1440*60*1e3-1:o;if(r>i)return!1}else if(r-s>1440*60*1e3)return!1;
return!0}function Pt(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r));if(!Number.isFinite(n))return[];let s=new Map;for(let i of Array.isArray(e)?e:[]){if(!Ge(
i,t))continue;let a=ye({...i,category:t.category});if(!a||!Lt(i,a)||!["verified","expired","superseded","unavailable"].includes(String(i.status||"").toLowerCase()))continue;let l=String(
i.postedAt||"");!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(l)||at(l)===null||at(l)>n+600*1e3||(s.has(a.key)||s.set(a.key,[]),s.get(a.key).push(
{quote:i,shop:a,postedAtMs:at(l)}))}let o=[];for(let i of s.values()){i.sort((u,c)=>c.postedAtMs-u.postedAtMs);let a=i[0]?.postedAtMs,l=i.filter(u=>u.postedAtMs===a);l.some(u=>mt(u.
quote)!==mt(l[0].quote)||u.quote.status!==l[0].quote.status||Lt(u.quote,u.shop)!==Lt(l[0].quote,l[0].shop))||ln(l[0].quote,l[0].shop,n)&&o.push(l[0].quote)}return o.sort((i,a)=>mt(
a)-mt(i)||String(a.postedAt).localeCompare(String(i.postedAt)))}function Vt(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r)),s=(Array.isArray(e)?e:[]).filter(
l=>Ge(l,t));if(!s.length||!Number.isFinite(n))return{status:"missing",quote:null,price:null};let o=Pt(s,t,r);if(o.length)return{status:"current",quote:o[0],price:mt(o[0])};let i=s.
filter(l=>["verified","superseded","expired"].includes(String(l.status||"").toLowerCase())&&!!Ht(l)&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(
String(l.postedAt||""))&&at(l.postedAt)!==null);i.sort((l,u)=>(at(u.postedAt||u.quotedAt||u.checkedAt)||0)-(at(l.postedAt||l.quotedAt||l.checkedAt)||0));let a=i[0]||null;return{status:a?
"stale":"missing",quote:a,price:a?mt(a):null}}function Ht(e){let t=ye(e||{});return t?Lt(e,t):""}function tr(e){return String(e?.postedAt||e?.quotedAt||e?.checkedAt||"").slice(0,10)}var rr={mimi_kaitori:"買取ミミ",cardshop_allium:"アリウム",amtaf_shop:"AMTAF"},he=e=>String(e||"").normalize("NFKC").trim(),Wt=e=>he(e).toLowerCase().replace(/\s+/g,""),Qt=e=>e.
toLocaleString("ja-JP")+"円",er=e=>new Date(e+324e5).toISOString().slice(0,19)+"+09:00",$t=e=>JSON.stringify([Wt(e.productKey||e.product),e.condition,e.sourceStore]),jt=e=>e.origin===
"daily-box",un=e=>e==="シュリンクなし"?"なし":e;function nr(e,t,r=Date.now()){let n=new Map(e.marketQuotes.filter(jt).map(o=>[$t(o),o])),s=0;for(let o of t.trim().split(/\r?\n/)){
let i=o.split("|").map(he),[a,l,u,c,g=""]=i,p=/^https:\/\/x\.com\/(mimi_kaitori|cardshop_allium|AMTAF_SHOP)\/status\/(\d{19})$/i.exec(c);if(!p||!a||a.length>180||i.length>5||!["あり",
"なし","テープ付き","テープなし","未開封","対象外"].includes(l)||!/^\d{1,7}$/.test(u)||+u<1||!["","限定","終了","当日"].includes(g))throw Error("行の形式や出典を確認し\
てください");let d=Math.floor(Number(p[2])/4194304)+1288834974657,h=er(d);if(d>r+6e4||r-d>7*864e5)throw Error("投稿日時が対象外です");let w={origin:"daily-box",product:a,
category:"BOX",condition:l,unit:"box",sourceStore:rr[p[1].toLowerCase()],postUrl:c,postedAt:h,price:+u,status:g==="終了"?"unavailable":"verified"};if(g==="限定"&&(w.quoteType="\
pickup_limited"),(g==="当日"||g==="限定")&&(w.validUntil=h.slice(0,10)),/スタートデッキ100/.test(a)){if(/白箱|詰め合わせ|カートン|assortment|whitebox/i.test(a))
throw Error("デッキ単品と外箱を確認してください");w.productIdentity="starter-deck-100-retail-single"}let b=n.get($t(w));if(!(b&&b.postedAt>h)){if(b&&b.postedAt===h){
if(JSON.stringify(b)===JSON.stringify(w))continue;if(g!=="終了")throw Error("同時刻の価格が競合しています")}n.set($t(w),w),s++}}return s&&(e.marketQuotes=e.marketQuotes.
filter(o=>!jt(o)).concat([...n.values()].filter(o=>r-Date.parse(o.postedAt)<8*864e5)),e.automation.boxChecked=er(r).slice(0,16).replace("T"," ")),s}function ir(e,t,r){let n=new Map,
s=(g,p)=>{let d=un(g.condition),h=JSON.stringify([Wt(g.productKey||g.product),d]);n.has(h)||n.set(h,{...g,condition:d,quantity:0}),n.get(h).quantity+=p};for(let g of e.inventoryLots)
g.category==="BOX"&&g.quantity>0&&s(g,g.quantity);let o=e.marketQuotes;for(let g of o.filter(jt))s(g,0);let i=0,a=0,l=0,u=[...n.values()].map(g=>{let p=Vt(o,g,r),d=Pt(o,g,r);a+=g.quantity,
p.status==="current"&&(i+=g.quantity*p.price,l+=g.quantity);let h=Object.values(rr).map(w=>{let b=d.find(v=>v.sourceStore===w)||o.find(v=>jt(v)&&$t(v)===$t({...g,sourceStore:w}));if(!b||
!jt(b))return"<div>"+w+"<br>—</div>";let y=d.includes(b)?"":b.status==="unavailable"?"終了":b.quoteType==="pickup_limited"?"限定・除外":"期限外";return"<div>"+w+"<br><b\
>"+Qt(b.price)+'</b><br><a target="_blank" rel="noopener noreferrer" href="'+t(b.postUrl)+'">'+t(b.postedAt.slice(5,10))+"</a> "+y+"</div>"}).join("");return"<article><b>"+t(g.product)+
" · "+t(g.condition||"状態未設定")+"</b><p>"+(g.quantity?g.quantity+"点":"参考のみ")+(p.status==="current"?" · 最高 "+Qt(p.price)+(g.quantity?" · 小計 "+Qt(g.quantity*
p.price):""):" · 評価対象外")+'</p><div class="prices">'+h+"</div></article>"}).join(""),c=e.automation.openingBoxes||e.inventoryLots.length||e.transactions.length?"":'<detai\
ls><summary>初回のみ · BOX現物登録</summary><form id="opening-form"><label>現在庫データ<textarea required rows="5" name="boxes" placeholder="商品名|状態|点数|原価単価|照合元|取得日"></textarea></label><button cl\
ass="btn">現在庫を一度だけ登録</button></form></details>';return'<section class="panel"  id="box-prices"><h2>BOXの参考評価額</h2><strong>'+(l?Qt(i):"未算定")+"</\
strong> · "+l+"/"+a+'点<p class="minor">最終更新 '+t(e.automation.boxChecked||"未更新")+"<br>同じ状態の最高額を資産に反映。通常24時間有効。数量限定・期限外は除外。</p><details><summary>3店舗の買取価格を見る</summary\
>"+u+'<details><summary>価格データを更新</summary><form id="price-form"><label>買取価格データ<textarea name="prices" maxlength="7200" required rows="4" placeholder="商品名|状態|円単価|X投稿URL"></textarea>\
</label><button class="btn">価格を反映</button></form></details></details>'+c+"</section>"}function or(e,t,r){if(e.automation.openingBoxes||e.inventoryLots.length||e.transactions.
length||e.automation.pending?.length)return 0;let n=new Set,s=t.trim().split(/\r?\n/).map((o,i)=>{let a=o.split("|").map(he),[l,u,c,g="",p="",d=""]=a;if(g&&!/^\d{1,8}$/.test(g)||p.
length>100||d&&(!/^20\d\d-\d\d-\d\d$/.test(d)||new Date(d).toISOString().slice(0,10)!==d||d>r))throw Error("invalid source");let h=p?"ref:"+Wt(p):JSON.stringify([Wt(l),u]);if(a.length<
3||a.length>6||!l||l.length>160||n.has(h)||!["あり","なし","未開封","テープ付き","テープなし","対象外"].includes(u)||!/^\d{1,4}$/.test(c)||!+c)throw Error("inva\
lid opening");return n.add(h),{id:"opening-box-"+i,category:"BOX",product:l,productKey:l,quantity:+c,condition:u,unitCost:g?+g:null,openingRef:p,acquiredAt:d,source:"owner-opening"}});
return e.inventoryLots=s,e.automation.openingBoxes={date:r},e.revision++,s.reduce((o,i)=>o+i.quantity,0)}var pn=new Set(["BOX","パック","カード"]),dn=new Set(["あり","なし","テープ付き","テープなし","シュリンクなし","対象外","未開封",""]);var fn=e=>Number(e?.quantity)||0;function me(){return{schemaVersion:2,revision:0,lastMutationId:"",transactions:[],inventoryLots:[],lotteries:[],marketQuotes:[],auditLog:[],automation:{health:{}}}}function bt(e){if(!e||e.schemaVersion!==2)throw new Error("schemaVersion=2 が必要です");(!e.automation||typeof e.automation!="object")&&(e.automation={health:{}});for(let n of[
"transactions","inventoryLots","lotteries","marketQuotes","auditLog"])if(!Array.isArray(e[n]))throw new Error(n+" が配列ではありません");let t=new Set,r=new Set;for(let n of e.
transactions){if(!n.id||t.has(n.id))throw new Error("transactionId が重複または未設定です");t.add(n.id)}for(let n of e.inventoryLots){if(!n.id||r.has(n.id))throw new Error(
"inventory lot id が重複または未設定です");if(r.add(n.id),fn(n)<=0)throw new Error("在庫数量は正数のみです");if(!pn.has(n.category))throw new Error("在庫カテゴリが不正\
です");if(n.category==="BOX"&&!dn.has(String(n.condition||"")))throw new Error("BOX condition が不正です")}return!0}var sr=typeof Intl=="object"?new Intl.NumberFormat("ja-JP",{style:"currency",currency:"JPY",maximumFractionDigits:0}):null;function S(e){return String(e??"").replace(/[&<>"']/g,t=>({
"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function B(e){let t=Number(e);return Number.isFinite(t)?t:0}function W(e){return e!==""&&e!==null&&e!==void 0&&Number.
isFinite(Number(e))}function V(e){if(sr)return sr.format(B(e));let t=B(e);return(t<0?"-":"")+"￥"+String(Math.round(Math.abs(t))).replace(/\B(?=(\d{3})+(?!\d))/g,",")}function ar(e){
let t=String(e||"").slice(0,10);return/^\d{4}-\d{2}-\d{2}$/.test(t)?t:""}function be(e){return["BOX","パック","カード"].includes(e.category)?e.category:"その他"}var Bt="結果\
発表",gn=/^20\d{2}-(0[1-9]|1[0-2])$/,Zt=new Set(["当選","落選","購入済"]);function Z(e){let t=String(e||"");if(!/^20\d{2}-\d{2}-\d{2}$/.test(t))return"";let r=new Date(t+"\
T00:00:00Z");return Number.isFinite(+r)&&r.toISOString().slice(0,10)===t?t:""}function yn(e){let t=[];for(let r of e){if(!r||typeof r!="object")continue;let n=String(r.title||r.product||
"品名未登録"),s=String(r.store||"").trim(),o=String(r.status||"").trim(),i=Z(r.resultDate),a=Array.isArray(r.resultDates)?r.resultDates.map(h=>Z(typeof h=="string"?h:h?.date)):
[],l=i&&Zt.has(o)?[i]:[...new Set([i,...a].filter(Boolean))].sort(),u=Z(r.deadline);u&&t.push({date:u,kind:"応募締切",label:n,store:s,status:o});let c=r.receiptStatus==="受取済み"&&
o!=="落選",g=c?Z(r.receivedDate):"",p=o==="落選"||c?"":Z(r.receiveDeadline),d=l[l.length-1];for(let h of l)t.push({date:h,kind:Bt,label:n,store:s,status:o,pickupDeadline:h===d?
p:"",received:c,receivedDate:g,...r.source==="livepocket"&&r.receiptStatus==="未受取"?{pickupId:r.id}:{},source:r.source,purchaseDeadline:o!=="落選"&&!c?Z(r.purchaseDeadline):
"",announcementEnd:o==="応募済"||r.source==="livepocket"?Z(r.resultDateEnd):"",announcementOpenEnded:(o==="応募済"||r.source==="livepocket")&&r.resultDateOpenEnded==="yes",saleStart:o!==
"落選"&&!c?Z(r.saleStart):"",saleEnd:o!=="落選"&&!c?Z(r.saleEnd):""});p&&r.source!=="livepocket"&&!l.length&&t.push({date:p,kind:"受取期限（発表日未登録）",label:n,
store:s,status:o})}return t.sort((r,n)=>r.date.localeCompare(n.date)||r.kind.localeCompare(n.kind))}var hn=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{12,200}\/(?:exec|dev)$/;
function mn(e){return typeof e=="string"&&hn.test(e)}function Rt(e,t,r="",n="calendar"){return e+"?view=calendar&amp;month="+S(t)+(r?"&amp;date="+S(r):"")+"#"+n}function bn(e,t,r,n,s,o){
let a=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(e)?e:r.slice(0,7),[l,u]=a.split("-").map(Number),g=new Date(Date.UTC(l,u-1,1)).getUTCDay(),p=new Date(Date.UTC(l,u,0)).getUTCDate(),d=new Map;
for(let m of t)d.set(m.date,(d.get(m.date)||0)+1);let h=[];for(let m=0;m<Math.ceil((g+p)/7)*7;m++){let y=m-g+1;if(y<1||y>p){h.push('<span class="day muted"></span>');continue}let v=a+
"-"+String(y).padStart(2,"0"),k=d.get(v)||0,E=t.filter(C=>C.date===v&&C.kind===Bt),I=["当選","落選"].map(C=>{let A=E.filter(D=>D.status===C).length;return A?'<b class="day-resu\
lt" data-result="'+C+'">'+(k===1?C:C[0]+A)+"</b>":""}).join(""),N=v.replace(/-/g,"/")+(k?" 予定"+k+"件":" 予定なし");h.push('<a class="day'+(r===v?" is-today":"")+(n===v?" i\
s-selected":"")+'" href="'+Rt(s,a,v,"event-list")+'"'+o+' aria-label="'+S(N)+'"'+(n===v?' aria-current="date"':"")+"><span>"+y+"</span>"+(k?"<small>"+(k>9?"9+":k)+"件</small>":"")+
I+"</a>")}let w=new Date(Date.UTC(l,u-2,1)).toISOString().slice(0,7),b=new Date(Date.UTC(l,u,1)).toISOString().slice(0,7);return'<div class="calendar-head"><a aria-label="前月" href=\
"'+Rt(s,w)+'"'+o+">‹</a><strong>"+S(l)+"年"+S(u)+'月</strong><a aria-label="翌月" href="'+Rt(s,b)+'"'+o+'>›</a></div><div class="calendar-grid">'+["日","月","火","水","\
木","金","土"].map((m,y)=>'<span class="weekday w'+y+'">'+m+"</span>").join("")+h.join("")+"</div>"}function vn(e,t,r=[],n=[]){let s=B(e.quantity),o=be(e),i=String(e.product||e.
productKey||"商品名未設定"),a=/スタートデッキ100/.test(i)&&!/白箱|詰め合わせ|カートン/i.test(i)?i+"（単品パッケージ）":i,l=t.status==="current",c=n.
reduce((v,k)=>!v||k.price>v.price?k:v,null)?.price??null,g=l?V(t.price)+"（出典確認済み）":c!==null?V(c)+"（参考価格）":"買取相場未取得",p=l&&t.quote?String(t.
quote.sourceStore||t.quote.source||""):"",d=l?tr(t.quote):"",h=l?Ht(t.quote):"",w=l?"出典確認済みの買取価格":c!==null?"参考価格・出典未確認（買取保証なし）":
"買取相場確認待ち",b=p?" · "+S(p)+(d?" ("+S(d)+")":""):"",m=h?' <a class="quote-link" href="'+S(h)+'" target="_blank" rel="noopener noreferrer">元投稿</a>':"",y=r.length?
'<div class="shop-offers" aria-label="店舗別の有効な参考買取価格">'+r.slice(0,4).map(v=>{let k=Ht(v),E=S(v.sourceStore||v.source||"店舗"),I=S(V(v.buybackYen??v.price)),
N=k?' <a href="'+S(k)+'" target="_blank" rel="noopener noreferrer">出典</a>':"";return'<span class="shop-offer">'+E+" "+I+N+"</span>"}).join("")+"</div>":"";return'<div class="st\
ock-row"><div class="stock-main"><div class="stock-name">'+S(a)+'</div><div class="stock-meta"><span class="pill">'+S(o)+"</span>"+(e.condition?"<span>"+S(e.condition)+"</span>":"")+
(e.set?"<span>"+S(e.set)+"</span>":"")+(e.acquiredAt?"<span>"+S(ar(e.acquiredAt))+"</span>":"")+"</div>"+y+'</div><div class="stock-money"><b>'+S(s)+"点</b><span>"+S(g)+" / 点</spa\
n><small>"+w+b+m+(W(e.unitCost)?" · 原価 "+S(V(e.unitCost)):" · 原価未設定")+"</small></div></div>"}function cr(e,t,r="",n=new Date,s="all",o="",{reporting:i=!1,calendarOnly:a=!1,
selectedDate:l="",webAppUrl:u=""}={}){if(u&&!mn(u))throw new Error("invalid scratch web app URL");let c=u?S(u):"/app",g=u?' target="_top"':"",p=u?"非公開試作 · 模擬データのみ":
"Toreca Vault staging";if(!e||Number(e.schemaVersion)!==2)throw new Error("invalid snapshot");let d=Array.isArray(e.inventoryLots)?e.inventoryLots.filter(f=>B(f?.quantity)>0):[],h=Array.
isArray(e.transactions)?e.transactions:[],w=Array.isArray(e.lotteries)?e.lotteries:[],b=Array.isArray(e.marketQuotes)?e.marketQuotes:[],m=0,y=0,v=0,k=0,E=0,I=0,N=0,C=0,A=0,D=0,q=0,
T=0,P=new Map,$={BOX:0,パック:0,カード:0},H=new Map,pt=new Map;for(let f of d){let O=B(f.quantity),L=be(f);$[L]=($[L]||0)+O,W(f.unitCost)?m+=B(f.unitCost)*O:A+=O;let M=Vt(b,f,
n);H.set(f,M),pt.set(f,Pt(b,f,n));let X=Ft(b,f,n);P.set(f,X);let Y=X.length?Math.max(...X.map(At=>At.price)):null;Y!==null&&(q+=Y*O,T+=O);let Q=null;M.status==="current"?(Q=M.price,
y+=M.price*O,v+=M.price*O,k+=O):Y!==null?(Q=Y,y+=Q*O):C+=O,Q!==null&&(N+=O,W(f.unitCost)&&(E+=Q*O,I+=B(f.unitCost)*O,D+=O))}let dt=h.filter(f=>f.type==="sale"),F=f=>W(f.acquisitionCost)&&
W(f.fee)&&W(f.price),re=dt.filter(F),Rr=dt.reduce((f,O)=>f+(W(O.total)?B(O.total):B(O.price)*B(O.quantity)),0),zr=re.reduce((f,O)=>f+B(O.price)*B(O.quantity)-B(O.fee)-B(O.acquisitionCost),
0),Tt=d.reduce((f,O)=>f+B(O.quantity),0),Kr=N<Tt,St=new Date(n.getTime()+9*36e5).toISOString().slice(0,10),ne=Z(l),ft=gn.test(r)?r:ne.slice(0,7)||St.slice(0,7),gt=ne.startsWith(ft+
"-")?ne:"",ie=yn(w).filter(f=>f.date.startsWith(ft+"-")),De=gt?ie.filter(f=>f.date===gt):ie,Oe=["all","purchase","sale","opening","inventory-count"],xt=Oe.includes(s)?s:"all",Ne=[...h].
sort((f,O)=>String(O.date||"").localeCompare(String(f.date||""))||String(O.id||"").localeCompare(String(f.id||""))),oe=xt==="all"?Ne.slice(0,12):Ne.filter(f=>f.type===xt),se=Object.
fromEntries(Oe.map(f=>[f,f==="all"?h.length:h.filter(O=>O.type===f).length])),Mr='<nav class="history-filters" aria-label="取引履歴の絞り込み">'+[["all","すべて"],["pur\
chase","購入"],["sale","売却"],["opening","開封"],["inventory-count","棚卸"]].map(([f,O])=>'<a class="history-filter'+(xt===f?" selected":"")+'" href="'+c+"?month="+ft+(u?"\
&amp;type=":"&type=")+f+'#history"'+g+(xt===f?' aria-current="page"':"")+">"+O+" "+se[f]+"</a>").join("")+"</nav>",Ur=xt==="all"?se.all+"件中 直近"+oe.length+"件":se[xt]+"件すべて",
yt=(f,O,L)=>'<div class="metric"><div>'+S(f)+"</div><strong>"+S(O)+"</strong><small>"+S(L)+"</small></div>",Ce=[...d].sort((f,O)=>String(O.acquiredAt||"").localeCompare(String(f.acquiredAt||
""))),Ie=[["BOX","BOX"],["パック","パック"],["カード","カード"]].map(([f,O])=>{let L=Ce.filter(X=>be(X)===f),M=L.reduce((X,Y)=>X+B(Y.quantity),0);return{key:f,label:O,items:L,
amount:M}}),_r='<nav class="stock-filters" aria-label="在庫カテゴリー">'+Ie.map(f=>'<a href="#stock-'+(f.key==="BOX"?"box":f.key==="パック"?"pack":"card")+'" class="stock\
-filter">'+S(f.label)+" "+S(f.amount)+"点</a>").join("")+"</nav>",Fr=f=>{let O=new Map;for(let L of f){let M=String(L.product||L.productKey||"商品名未設定"),X=String(L.condition||
"").replace(/^シュリンク/,""),Y=JSON.stringify([M.normalize("NFKC").toLowerCase().replace(/\s+/g,""),X,L.set||""]),Q=O.get(Y)||{product:M,condition:X,set:L.set,quantity:0};Q.quantity+=
B(L.quantity),O.set(Y,Q)}return"<details><summary>世帯合計（商品・状態別）</summary>"+[...O.values()].map(L=>"<p>"+S([L.product,L.set,L.condition].filter(Boolean).join(
" · "))+"　<strong>"+S(L.quantity)+"点</strong></p>").join("")+"</details>"},Xr=Ie.map(f=>'<section class="stock-category" id="stock-'+(f.key==="BOX"?"box":f.key==="パック"?"\
pack":"card")+'"><h3>'+S(f.label)+"<small>"+S(f.amount)+"点 · "+S(f.items.length)+"ロット</small></h3>"+(f.items.length?Fr(f.items)+f.items.map(L=>vn(L,H.get(L),pt.get(L),P.get(
L))).join(""):'<p class="empty">このカテゴリーの在庫はありません。</p>')+"</section>").join(""),Te=(f,O)=>i&&O==="当選"&&/^livepocket-[a-f0-9]{64}$/.test(f)?'<sm\
all><a href="/app/report?pickup='+f+'">受取を報告 · '+f.slice(-6)+"</a></small>":"",Ae=f=>{let L=f.kind===Bt?f.received?"受取済み"+(f.receivedDate?" "+f.receivedDate.replace(
/-/g,"/"):"（日付未確認）"):Zt.has(f.status)?f.status:f.status==="応募前"?"応募前":f.source==="livepocket"?"応募済・結果未確認":f.date>=St?"発表予定":"結果未\
確認":"";return'<div class="event"><time class="event-date" datetime="'+S(f.date)+'">'+S(f.date.slice(5).replace("-","/"))+'</time><span class="event-kind">'+S(f.kind)+'</span><s\
pan class="event-description">'+S(f.label)+"<small>"+S(f.store||"店舗未登録")+"</small>"+(L?'<small data-result="'+S(f.status)+'" class="event-status">'+(f.received&&f.status===
"当選"?"当選 · ":"")+S(L)+"</small>":"")+(f.announcementEnd||f.announcementOpenEnded?"<small>発表期間 "+S(f.date.slice(5).replace("-","/"))+"〜"+(f.announcementEnd?S(f.announcementEnd.
slice(5).replace("-","/")):"（終了日未定）")+"</small>":"")+(f.saleStart&&f.saleEnd?"<small>"+(f.status==="当選"?"販売期間 ":"当選時の販売期間 ")+S(f.saleStart.
slice(5).replace("-","/"))+(f.saleStart!==f.saleEnd?"〜"+S(f.saleEnd.slice(5).replace("-","/")):"")+"</small>":"")+(f.purchaseDeadline?"<small>購入期限 "+S(f.purchaseDeadline)+
"</small>":"")+(f.pickupDeadline?'<small class="event-pickup">'+(Zt.has(f.status)?"受取期限 ":"当選時の受取期限 ")+'<time datetime="'+S(f.pickupDeadline)+'">'+S(f.pickupDeadline.
replace(/-/g,"/"))+"</time></small>":"")+Te(f.pickupId,f.status)+"</span></div>"},ae=De.filter(f=>f.kind===Bt),qe=De.filter(f=>f.kind!==Bt),Le=f=>(f.date>=St||f.announcementEnd>=St||
f.announcementOpenEnded)&&!Zt.has(f.status)&&f.status!=="応募前",Pe=gt?[]:w.filter(f=>f.source==="livepocket"&&!Z(f.resultDate)),Jr=ae.filter(Le),Yr=ae.filter(f=>!Le(f)),$e=(f,O)=>O.
length?'<h4 class="event-group">'+S(f)+"</h4>"+O.map(Ae).join(""):"",je='<section class="panel" id="calendar"><div class="panel-top"><h2>予定カレンダー</h2><span class="minor">発表日・受取期限</s\
pan></div>'+bn(ft,ie,St,gt,c,g)+'<div id="event-list" class="event-list"><h2>'+S(gt?gt.replace(/-/g,"/"):ft)+" の予定</h2>"+(gt?'<a class="minor calendar-all" href="'+Rt(c,ft,"",
"event-list")+'"'+g+">月全体の予定を見る</a>":"")+"<h3>抽選結果の発表日</h3>"+(ae.length?$e("これから発表",Jr)+$e("結果確認・過去の発表",Yr):'<p cl\
ass="empty">発表日が登録された抽選はありません。</p>')+(Pe.length?'<h4 class="event-group">発表日未定</h4>'+Pe.map(f=>'<p class="event-description">'+S(f.title)+
"<small>"+S(f.store)+'</small><small data-result="'+S(f.status)+'" class="event-status">'+S(f.status)+(f.announcementHint?" · "+S(f.announcementHint):"")+"</small>"+(f.receiptStatus===
"受取済み"?"<small>受取済み "+S(f.receivedDate)+"</small>":f.source==="livepocket"&&f.receiptStatus==="未受取"?Te(f.id,f.status):"")+(f.notifiedDate?"<small>結果通知 "+
S(f.notifiedDate)+"</small>":"")+(f.status==="落選"||f.receiptStatus==="受取済み"?"":(f.saleStart?"<small>販売期間 "+S(f.saleStart)+"〜"+S(f.saleEnd)+"</small>":"")+(f.purchaseDeadline?
"<small>購入期限 "+S(f.purchaseDeadline)+"</small>":"")+(f.receiveDeadline?"<small>受取期限 "+S(f.receiveDeadline)+"</small>":""))+"</p>").join(""):"")+'<h3 class="other-ev\
ents">応募締切・発表日未登録の受取期限</h3>'+(qe.length?qe.map(Ae).join(""):'<p class="empty">登録された締切・期限はありません。</p>')+"</div></sec\
tion>",Vr=oe.length?oe.map(f=>{let O=Array.isArray(f.breakdown)?f.breakdown.slice(0,8).map(Y=>{let Q=String(Y?.product||"").trim(),At=Number(Y?.amountYen);return Q&&Number.isSafeInteger(
At)&&At>=0?Q+" "+V(At):""}).filter(Boolean).join(" · "):"",L=f.type==="condition-change"?"シュリンク除去（未開封）":f.type==="sale"?"売却":f.type==="purchase"?"購入":
f.type==="opening"?"開封":"棚卸",M=f.type==="inventory-count"||f.type==="condition-change"?null:f.type==="sale"?B(f.price)*B(f.quantity)-B(f.fee):W(f.total)?B(f.total):W(f.price)?
B(f.price)*B(f.quantity):null,X=f.type==="sale"&&F(f)?M-B(f.acquisitionCost):null;return'<div class="history-row"><div><b>'+S(f.product||f.productKey||"取引")+"</b><small>"+S(ar(
f.date)||"日付未設定")+" · "+S(f.store||"")+"</small>"+(O?"<small>内訳: "+S(O)+"</small>":"")+'</div><div class="history-money"><span class="'+(f.type==="sale"?"positive":"")+
'">'+S(L)+(M===null?"":" · "+S(V(M)))+"</span>"+(X!==null?"<small>確定利益 "+S(V(X))+"</small>":f.type==="sale"?"<small>"+(W(f.acquisitionCost)?"":"原価未確認 ")+(W(f.fee)?
"":"費用未確認（売上額）")+"</small>":f.type==="purchase"&&M===null?"<small>原価未確認</small>":"")+"</div></div>"}).join(""):'<p class="empty">この種別の取引記録はありません。</p>',
Be=typeof o=="string"&&/^[A-Za-z0-9_-]{20,120}$/.test(o)?o:"",ce=Be?"https://docs.google.com/document/d/"+Be:"",Re=ce?'<section class="panel" id="handover"><div class="panel-top"><\
h2>引き継ぎ</h2><span class="minor">Chat / Work 共通</span></div><p class="meta">共通正本はGoogle Docsに保存されています。更新後は、リンクを開くかダウンロードするとその時点の内容を取得できます。</p><div class="handover-actions"><a class=\
"btn" href="'+ce+'/edit" target="_blank" rel="noopener noreferrer">最新版を開く</a><a class="btn" href="'+ce+'/export?format=txt" target="_blank" rel="noopener noreferrer">引き\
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
<header><div class="brand"><span class="brand-mark">TV</span><span>Toreca Vault</span></div><span class="tag">STAGING · ${i?'<a href="/app/report">取引を報告</a>':"閲覧専用"}\
</span></header>
<main id="top">${a?je:`<section class="intro"><div class="kicker">ASSET DASHBOARD</div><h1>資産ダッシュボード</h1>
<p class="meta">更新 ${S(St)} · V2 revision ${S(t)}</p></section>
<div class="metrics">
${yt("在庫の参考評価額",N?V(y):"未算定",N+"/"+Tt+"点の参考価格を合算（未確認の参考価格を含む）"+(Kr?"・一部未取得":""))}
${yt("在庫原価",Tt&&A===Tt?"未確認":V(m),A?"原価不明 "+A+"点":"既知の取得原価合計")}
${yt("参考評価差額",D?V(E-I):"未算定","在庫の参考価格と原価を比較（原価不明・相場未取得分は除外）")}
${yt("確定売却益",dt.length&&!re.length?"未確定":V(zr),re.length+"/"+dt.length+"件の原価・費用確認済み売却")}
${yt("売上合計",V(Rr),"費用控除前 · "+dt.length+"件")}
${yt("保有点数",Tt+"点","BOX "+$.BOX+" / パック "+$.パック+" / カード "+$.カード)}
${yt("相場未取得",C+"点","古い買取提示額も未取得に含む")}
</div>
<div class="warning">${u?"この試作には模擬データだけを表示しています。":"この画面は新アプリのステージング環境です。本番V2とは独立しており、表示値はステージングの保存データに基づきます。在庫の参考評価には、出典確認済み価格と未確認の参考価格が\
含まれます。いずれも売却保証額ではありません。定価・購入原価は買取価格に代用していません。価格のない商品がある場合は総資産額ではありません。"}\
</div>
<section class="panel" id="inventory"><div class="panel-top"><h2>在庫一覧</h2><span class="minor">${d.length}ロット</span></div>
${Ce.length?_r+Xr:'<p class="empty">在庫がありません。</p>'}
</section>
${je}
<section class="panel" id="history"><div class="panel-top"><h2>取引履歴</h2><span class="minor">${Ur}</span></div>${Mr}${Vr}</section>
${Re}`}
<footer>${i?'<a href="/app/report">購入・受取・開封・売却を報告</a>':"読み取り専用 · "+p+" · データの登録・修正はできません"}</footer>
</main>
<nav class="bottom" aria-label="ページ内メニュー"><a href="${a||u?c:""}#top"${g}><span>⌂</span>資産</a><a href="${a||u?c:""}#inventory"${g}><span>▤</span>在庫</a><a href=\
"${Rt(c,ft)}"${g}><span>▦</span>予定</a><a href="${a||u?c:""}#history"${g}><span>↗</span>履歴</a>${Re&&!a?'<a href="#handover"><span>☷</span>引継ぎ</a>':""}</nav></bod\
y></html>`}var wn=/^[A-Za-z0-9._:-]{1,120}$/;function lr(e){let t=e?.sourcePurchaseRequestId,r=e?.sourcePurchaseRequestIds;if(t==null&&r==null)return[];if(t!=null&&r!=null)throw new TypeError("pack opening must use one source\
 selector");let n=r??[t];if(!Array.isArray(n)||n.length<1||n.length>20||n.some(s=>typeof s!="string"||!wn.test(s)))throw new TypeError("pack opening source IDs are invalid");if(new Set(
n).size!==n.length)throw new TypeError("pack opening source IDs are duplicated");if(n.includes(e.requestId))throw new TypeError("pack opening cannot reference itself");return n}var Gt=new Set(["BOX","パック","カード"]),Sn=new Set(["応募前","応募済","当選","落選","購入済"]),j=e=>typeof structuredClone=="function"?structuredClone(e):JSON.
parse(JSON.stringify(e)),U=e=>Number(e?.quantity)||0,x=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]/g,""),lt=e=>{let t=String(e||"");if(!/^\d{4}-\d{2}-\d{2}$/.
test(t))return!1;let r=new Date(`${t}T00:00:00.000Z`);return!Number.isNaN(r.valueOf())&&r.toISOString().slice(0,10)===t};function xn(e){let t=String(e?.requestId||"").trim();if(!/^[A-Za-z0-9._:-]{1,120}$/.
test(t))throw new TypeError("requestId is missing or invalid");let r=String(e?.type||""),n=`chat:${r}:${t}`;return{requestId:t,type:r,mutationId:n}}function vt(e,t){return e.transactions.
some(r=>String(r.id||"")===t)}function _(e,t,r=[]){return e.revision=Number(e.revision||0)+1,e.lastMutationId=t,e.auditLog.push({mutationId:t,transactionIds:r,revision:e.revision}),
bt(e),e}function ut(e,t){return e.lastMutationId===t||e.auditLog.some(r=>r.mutationId===t)}function kn(e){if(bt(j(e)),!Array.isArray(e.transactions)||!Array.isArray(e.inventoryLots)||
!Array.isArray(e.lotteries))throw new TypeError("V2 collections are not initialized")}function te(e,t,r){if(t.reduce((a,l)=>a+U(l),0)<r)throw new Error("insufficient inventory");t.
sort((a,l)=>String(a.acquiredAt||"").localeCompare(String(l.acquiredAt||""))||String(a.id||"").localeCompare(String(l.id||"")));let s=r,o=0,i=!1;for(let a of t){if(!s)break;let l=Math.
min(U(a),s),u=a.unitCost;u==null||u===""||!Number.isFinite(Number(u))?i=!0:o+=l*Number(u),a.quantity=U(a)-l,s-=l}return e.inventoryLots=e.inventoryLots.filter(a=>U(a)>0),i?null:o}function K(e,t="\
date"){let r=String(e[t]||"");if(!lt(r))throw new TypeError(`${t} must be a valid YYYY-MM-DD date`);return r}function fr(e,t,r,n,s){let o=String(t.product||"").trim(),i=String(t.category||
"").trim(),a=String(t.condition||"").trim(),l=String(t.store||"").trim(),u=K(t),c=Number(t.quantity),g=t.unitCost??t.price,p=g==null||String(g).trim()===""?null:Number(g),d=String(
t.openingBoxProduct||"").trim(),h=String(t.cardSet||t.cardCode||"").trim();if(!o||!Gt.has(i)||!Number.isSafeInteger(c)||c<=0)throw new TypeError("invalid purchase fields");if(p===null?
t.costUnknown!==!0:!Number.isFinite(p)||p<0)throw new TypeError("purchase unitCost must be explicit and non-negative");if(d&&(i!=="カード"||c!==1||!h))throw new TypeError("opene\
d-box card fields are incomplete");if(d&&p!==0)throw new TypeError("a single acquired from an opened box must have zero cost");let w=`chat-purchase-${r}`,b=`chat-opening-${r}`,m=`${w}\
-lot`,y=vt(e,w),v=vt(e,b),k=e.inventoryLots.some(P=>String(P.id||"")===m);if(y||k||d&&v){if(y&&k&&(d?v:!v)&&ut(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("pa\
rtial duplicate purchase detected; manual review required")}let E=j(e),I=[],N="chat",C="",A=p;if(d){let P=x(d),$=E.inventoryLots.filter(F=>F.category==="BOX"&&U(F)>0&&x(F.productKey||
F.product)===P),H=String(t.openingBoxPurchaseRequestId||"").trim();H&&($=$.filter(F=>String(F.requestId||"")===H));let pt=String(t.openingBoxCondition||"").trim();if(pt&&($=$.filter(
F=>String(F.condition||"")===pt)),!$.length)throw new Error("opened box inventory was not found");if(!pt&&new Set($.map(F=>String(F.condition||""))).size>1)throw new Error("box con\
dition is ambiguous");let dt=te(E,$,1);E.transactions.push({id:b,type:"opening",product:d,productKey:d,category:"BOX",condition:pt||String($[0]?.condition||""),quantity:1,price:0,total:0,
date:u,source:"chat",requestId:r,memo:`BOX開封｜${d}`,acquisitionCost:dt}),I.push(b),N="opening",C=`開封獲得｜${d}`,A=0}let D=A===null?null:A*c,q={id:w,type:"purchase",product:o,
productKey:o,category:i,condition:a,set:i==="カード"?h:"",quantity:c,price:A,total:D,date:u,store:l,source:N,requestId:r,memo:C},T={id:m,product:o,productKey:o,category:i,condition:a,
set:i==="カード"?h:"",quantity:c,unitCost:A,acquiredAt:u,store:l,source:N,sourceTransactionId:w,requestId:r,memo:C};if(Object.hasOwn(t,"pickupId")){let P=E.lotteries.filter(H=>H.
id===t.pickupId),$=P[0];if(!/^mobile:[a-f0-9]{64}$/.test(r)||!/^livepocket-[a-f0-9]{64}$/.test(t.pickupId)||P.length!==1||$.source!=="livepocket"||$.status!=="当選"||$.receiptStatus!==
"未受取"||x($.title)!==x(o)||x($.store)!==x(l)||d||t.separateReport||$.notifiedDate&&u<$.notifiedDate||u>new Date(s+324e5).toISOString().slice(0,10))throw Object.assign(new TypeError(
"invalid pickup target"),{reasonCode:"pickup-match"});Object.assign($,{status:"購入済",receiptStatus:"受取済み",receivedDate:u,updatedAt:new Date(s).toISOString()}),q.pickupId=
$.id}return E.transactions.push(q),E.inventoryLots.push(T),I.push(w),_(E,n,I),{state:E,duplicate:!1,mutationId:n,transactionIds:I}}function ur(e,t){let r=t.map(n=>[x(n.productKey||
n.product),Number(n.quantity)]).sort((n,s)=>n[0].localeCompare(s[0],"ja"));return JSON.stringify([e,r])}function En(e,t,r,n){let s=K(t);if(!Array.isArray(t.counts)||t.counts.length<
1||t.counts.length>100)throw new TypeError("inventory count must contain 1 to 100 products");let o=t.counts.map(p=>{let d=String(p?.product||"").trim(),h=String(p?.category||"パック").
trim(),w=Number(p?.quantity);if(!d||d.length>180||h!=="パック"||!Number.isSafeInteger(w)||w<0)throw new TypeError("inventory counts require a product, category パック, and a non-ne\
gative integer");return{product:d,productKey:x(d),category:h,quantity:w}});if(new Set(o.map(p=>p.productKey)).size!==o.length)throw new TypeError("inventory count contains duplicat\
e product names");let i=ur(s,o),a=e.transactions.find(p=>p.type==="inventory-count"&&String(p.date||"")===s&&Array.isArray(p.counts)&&ur(s,p.counts)===i);if(a)return{state:j(e),duplicate:!0,
mutationId:n,transactionIds:[a.id]};let l=`chat-inventory-count-${r}`;if(vt(e,l)||e.inventoryLots.some(p=>String(p.id||"").startsWith(`${l}-lot-`)))throw new Error("partial duplica\
te inventory count detected; manual review required");let u=j(e),c=[];o.forEach((p,d)=>{let h=u.inventoryLots.filter(m=>m.category==="パック"&&x(m.productKey||m.product)===p.productKey),
w=h.reduce((m,y)=>m+U(y),0),b=Math.abs(p.quantity-w);if(p.quantity<w){let m=[...h].sort((y,v)=>{let k=E=>E.unitCost!==null&&E.unitCost!==void 0&&E.unitCost!==""&&Number.isFinite(Number(
E.unitCost));return Number(k(y))-Number(k(v))||String(v.acquiredAt||"").localeCompare(String(y.acquiredAt||""))||String(v.id||"").localeCompare(String(y.id||""))});for(let y of m){
if(!b)break;let v=Math.min(U(y),b);y.quantity=U(y)-v,b-=v}u.inventoryLots=u.inventoryLots.filter(y=>U(y)>0)}else p.quantity>w&&u.inventoryLots.push({id:`${l}-lot-${d+1}`,product:p.
product,productKey:p.productKey,category:"パック",condition:"未開封",quantity:p.quantity-w,unitCost:null,acquiredAt:s,store:"現物棚卸",source:"owner-inventory-count",requestId:r,
memo:"オーナー報告の現物数で補正。取得原価は未確認。"});c.push({product:p.product,productKey:p.productKey,category:"パック",quantity:p.quantity,beforeQuantity:w,
delta:p.quantity-w})});let g=o.reduce((p,d)=>p+d.quantity,0);return u.transactions.push({id:l,type:"inventory-count",product:"現物棚卸",productKey:"現物棚卸",category:"パック",
condition:"未開封",quantity:g,price:null,total:null,date:s,store:"現物棚卸",source:"owner-report",requestId:r,counts:c,memo:String(t.memo||"オーナー報告を優先した現物数の確定。数量は報告数に合わせ、原価は推\
測しない。")}),_(u,n,[l]),{state:u,duplicate:!1,mutationId:n,transactionIds:[l]}}function Dn(e,t,r,n){let s=String(t.product||"").trim(),o=String(t.category||"").normalize("NF\
KC").trim(),i=o.toUpperCase()==="PACK"?"パック":o,a=String(t.condition||"").trim(),l=String(t.store||t.soldTo||"").trim(),u=K(t),c=Number(t.quantity),g=Number(t.unitPrice??t.price),
p=t.fee==null||String(t.fee).trim()===""?null:Number(t.fee);if(!s||!l||!Gt.has(i)||!Number.isSafeInteger(c)||c<=0||!Number.isFinite(g)||g<=0||p!==null&&(!Number.isFinite(p)||p<0))throw new TypeError(
"invalid sale fields");let d=`chat-sale-${r}`;if(vt(e,d)){if(ut(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("sale ID exists without its mutation record; manua\
l review required")}let h=x(s),w=e.inventoryLots.filter(N=>U(N)>0&&N.category===i&&x(N.productKey||N.product)===h),b=N=>i==="BOX"?String(N||"").replace(/^シュリンク/,""):String(
N||""),m=w.filter(N=>(!a||b(N.condition)===b(a))&&(!t.cardSet||x(N.set)===x(t.cardSet)));if(i==="カード"&&new Set(m.map(N=>x(N.set))).size>1)throw new Error("ambiguous card set");
if(a&&!m.length)throw new Error("sale inventory was not found");if(!a&&new Set(m.map(N=>b(N.condition))).size>1)throw new Error("inventory condition is ambiguous");if(!m.length)throw new Error(
"sale inventory was not found");let y=j(e),v=new Set(m.map(N=>N.id)),k=y.inventoryLots.filter(N=>v.has(N.id)),E=te(y,k,c),I={id:d,type:"sale",product:s,productKey:s,category:i,condition:a||
String(k[0]?.condition||""),quantity:c,price:g,total:g*c,fee:p,date:u,store:l,soldTo:l,source:"chat",requestId:r,acquisitionCost:E};return y.transactions.push(I),_(y,n,[d]),{state:y,
duplicate:!1,mutationId:n,transactionIds:[d]}}function On(e,t,r,n){let s=K(t),o=String(t.product||"").trim(),i=Number(t.quantity);if(!o||!Number.isSafeInteger(i)||i<=0)throw new TypeError(
"invalid shrink removal");let a=j(e),l=a.inventoryLots.filter(g=>g.category==="BOX"&&g.condition==="あり"&&x(g.productKey||g.product)===x(o)&&(!t.store||x(g.store)===x(t.store)));
if(l.length!==1)throw new Error("ambiguous or absent shrink source");let u=l[0];if(U(u)<i)throw new Error("insufficient inventory");U(u)===i?u.condition="なし":(u.quantity-=i,a.inventoryLots.
push({...u,id:"unwrapped-"+r,quantity:i,condition:"なし"}));let c="condition-"+r;return a.transactions.push({id:c,type:"condition-change",product:o,category:"BOX",quantity:i,date:s,
condition:"なし",store:u.store||"",requestId:r,source:"chat"}),_(a,n,[c]),{state:a,duplicate:!1,mutationId:n,transactionIds:[c]}}function Nn(e,t,r,n){let s=String(t.product||"").
trim(),o=K(t),i=Number(t.quantity),a=String(t.condition||"").trim(),l=String(t.store||"").trim();if(!s||!Number.isSafeInteger(i)||i<=0)throw new TypeError("invalid box opening fiel\
ds");let u=`chat-opening-${r}`;if(vt(e,u)){if(ut(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation record; manual review req\
uired")}let c=e.inventoryLots.filter(y=>U(y)>0&&y.category==="BOX"&&x(y.productKey||y.product)===x(s));if(a&&(c=c.filter(y=>String(y.condition||"").replace(/^シュリンク/,"")===
a.replace(/^シュリンク/,""))),l&&(c=c.filter(y=>x(y.store)===x(l))),!c.length)throw new Error("box inventory was not found");let g=Object.hasOwn(t,"sourceLots"),p=null;if(g){if(p=
t.sourceLots,!Array.isArray(p)||p.length<1||p.length>20||p.length!==i||!Number.isSafeInteger(t.expectedRevision)||t.expectedRevision<0)throw new TypeError("exact box source asserti\
ons and expectedRevision are required");if(e.revision!==t.expectedRevision){let E=new Error("box opening canonical revision changed");throw E.name="RevisionConflict",E}let y=new Set,
v=new Set,k=[];for(let E of p){let I=String(E?.lotId||"").trim(),N=String(E?.purchaseRequestId||"").trim(),C=String(E?.store||"").trim(),A=String(E?.acquiredAt||""),D=E?.unitCost;if(!I||
!N||!C||!lt(A)||!Number.isSafeInteger(D)||D<0||E.quantity!==1||y.has(I)||v.has(N))throw new TypeError("invalid or duplicated box source assertion");y.add(I),v.add(N);let q=c.find(P=>String(
P.id)===I);if(!q||String(q.requestId||"")!==N||String(q.sourceTransactionId||"")!==`chat-purchase-${N}`||String(q.store||"")!==C||String(q.acquiredAt||"")!==A||Number(q.unitCost)!==
D||U(q)!==1||A>o)throw new Error("exact box source lot not found or differs from expected evidence");let T=e.transactions.find(P=>P.id===q.sourceTransactionId);if(!T||T.type!=="pur\
chase"||T.category!=="BOX"||x(T.productKey||T.product)!==x(s)||String(T.requestId||"")!==N||String(T.store||"")!==C||String(T.date||"")!==A||Number(T.price)!==D||Number(T.quantity)<
1)throw new Error("source lot and original purchase transaction do not match");k.push(q)}c=k}else if(c.length!==1)throw new Error("box source lots are ambiguous; explicit sourceLot\
s and expectedRevision required");let d=j(e),h=new Set(c.map(y=>y.id)),w=d.inventoryLots.filter(y=>h.has(y.id)),b=te(d,w,i),m={id:u,type:"opening",product:s,productKey:s,category:"\
BOX",condition:"開封済み",quantity:i,price:0,total:0,date:o,store:l,source:"chat",requestId:r,acquisitionCost:b,memo:String(t.memo||`BOX開封｜${s}`),...p?{sourceLotIds:p.map(
y=>y.lotId),sourcePurchaseRequestIds:p.map(y=>y.purchaseRequestId)}:{}};return d.transactions.push(m),_(d,n,[u]),{state:d,duplicate:!1,mutationId:n,transactionIds:[u]}}var ve=class extends Error{};
function pr(e){if(!Array.isArray(e)||e.length===0)return null;let t=[];for(let r of e){let n=x(r?.product),s=r?.amountYen;if(!n||!Number.isSafeInteger(s)||s<0)return null;t.push(JSON.
stringify([n,s]))}return JSON.stringify(t.sort())}function Cn(e,t,r,n){let s=String(t.product||"").trim(),o=String(t.category||"").trim(),i=String(t.store||t.soldTo||"").trim(),a=K(
t),l=Number(t.quantity??1),u=t.totalPrice??t.saleTotal,c=t.unitPrice??t.price,g=c==null?Number(u)/l:Number(c),p=u==null?Math.round(g*l):Number(u),d=t.fee==null||String(t.fee).trim()===
""?null:Number(t.fee),h=Array.isArray(t.breakdown)?t.breakdown.map(v=>({product:String(v?.product||"").trim(),amountYen:Number(v?.amountYen),quantity:v?.quantity==null?null:Number(
v.quantity)})):[];if(!s||!i||!Gt.has(o)||!Number.isSafeInteger(l)||l<=0||!Number.isSafeInteger(p)||p<=0||!Number.isFinite(g)||g<=0||d!==null&&(!Number.isFinite(d)||d<0)||Math.round(
g*l)!==p||h.some(v=>!v.product||!Number.isSafeInteger(v.amountYen)||v.amountYen<0||v.quantity!==null&&(!Number.isSafeInteger(v.quantity)||v.quantity<=0))||h.length&&h.reduce((v,k)=>v+
k.amountYen,0)!==p)throw new TypeError("invalid aggregate sale fields");let w=`chat-sale-${r}`;if(vt(e,w)){if(ut(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("\
sale ID exists without its mutation record; manual review required")}let b=pr(h);if(b&&e.transactions.some(v=>v.type==="sale"&&v.saleMode==="aggregate"&&v.date===a&&x(v.store||v.soldTo)===
x(i)&&v.total===p&&pr(v.breakdown)===b))throw new ve("matching aggregate sale requires review");let m=j(e),y={id:w,type:"sale",saleMode:"aggregate",product:s,productKey:x(s),category:o,
condition:String(t.condition||""),quantity:l,price:g,total:p,fee:d,date:a,store:i,soldTo:i,source:"chat",requestId:r,breakdown:h,inventoryEffect:"none",acquisitionCost:null,memo:String(
t.memo||"開封済みカードのまとめ売却｜在庫は開封時に減算済み")};return m.transactions.push(y),_(m,n,[w]),{state:m,duplicate:!1,mutationId:n,transactionIds:[
w]}}function In(e,t,r,n){let s=String(t.product||"").trim(),o=K(t),i=Number(t.quantity),a=String(t.store||"").trim();if(!s||!Number.isSafeInteger(i)||i<=0)throw new TypeError("inva\
lid pack opening fields");let l=`chat-opening-${r}`;if(vt(e,l)){if(ut(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation reco\
rd; manual review required")}let u=e.inventoryLots.filter(b=>U(b)>0&&b.category==="パック"&&x(b.productKey||b.product)===x(s)),c=new Set(lr(t));if(c.size&&(u=u.filter(b=>c.has(String(
b.requestId||"")))),a&&(u=u.filter(b=>x(b.store)===x(a))),!u.length)throw new Error("pack inventory was not found");if(u.length>1&&!c.size)throw new Error("pack source lot is ambig\
uous; provide sourcePurchaseRequestId");let g=j(e),p=new Set(u.map(b=>b.id)),d=g.inventoryLots.filter(b=>p.has(b.id)),h=te(g,d,i),w=a||String(d[0]?.store||"");return g.transactions.
push({id:l,type:"opening",product:s,productKey:s,category:"パック",condition:"開封済み",quantity:i,price:0,total:0,date:o,store:w,source:"chat",requestId:r,memo:String(t.memo||
"パック開封｜シングルは別途報告"),acquisitionCost:h,acquisitionCostBasis:"購入履歴のみ保持"}),_(g,n,[l]),{state:g,duplicate:!1,mutationId:n,transactionIds:[l]}}
function Tn(e,t,r,n){let s=t.type==="lottery-result-exact",{livePocketKey:o,resultDate:i="",resultDateEnd:a="",resultDateOpenEnded:l="",saleStart:u="",saleEnd:c=""}=t,g=String(t.title||
"").trim(),p=String(t.store||"").trim(),d=s?"":K(t,"applicationDate");if(!/^lottery:v1:[a-f0-9]{64}$/.test(o)||!g||g.length>200||!p||p.length>120||!(s?["当選","落選"].includes(
t.status)&&lt(i):t.status==="応募済")||[i,a,u,c,t.receiveDeadline,t.purchaseDeadline].some(y=>y&&!lt(y))||!!u!=!!c||u>c||a&&(!i||a<i)||l&&(l!=="yes"||!i||a)||s&&(a||l))throw new TypeError(
"invalid LivePocket lottery evidence");let h=`livepocket-${o.slice(11)}`,w=j(e),b=w.lotteries.filter(y=>y.id===h);if(b.length>1)throw new Error("ambiguous LivePocket application");
let m=b[0];if(!m){if(w.lotteries.some(v=>!String(v.id||"").startsWith("livepocket-")&&x(v.store)===x(p)&&x(v.title||v.product)===x(g)&&(!v.resultDate||!i||s&&!v.applicationDate||String(
v.resultDate).slice(0,10)>=i&&String(v.resultDate).slice(0,10)<=(a||i))))throw Object.assign(new Error("possible preexisting LivePocket application"),{reasonCode:"ambiguous-target"});
m={id:h,title:g,store:p,source:"livepocket",status:"応募済",receiptStatus:"対象外",createdAt:new Date(n).toISOString()},w.lotteries.push(m)}if(m.source!=="livepocket"||x(m.title)!==
x(g)||x(m.store)!==x(p))throw Object.assign(new Error("conflicting LivePocket event details"),{reasonCode:"ambiguous-target"});if(s){if(["当選","落選"].includes(m.status)&&m.status!==
t.status||t.status==="落選"&&(m.status==="購入済"||m.receiptStatus==="受取済み"))throw Object.assign(new Error("conflicting LivePocket result"),{reasonCode:"invalid-transi\
tion"});m.status!=="購入済"&&m.receiptStatus!=="受取済み"&&(m.status=t.status,m.receiptStatus=t.status==="当選"?"未受取":"対象外"),m.notifiedDate=i,m.resultDate??(m.
resultDate="")}else m.applicationDate=d,Object.assign(m,{resultDate:i,resultDateEnd:a,resultDateOpenEnded:l}),t.announcementHint&&(m.announcementHint=t.announcementHint);for(let y of[
"saleStart","saleEnd","receiveDeadline","purchaseDeadline"])t[y]&&(s||!m[y])&&(m[y]=t[y]);return m.updatedAt=new Date(n).toISOString(),_(w,r,[]),{state:w,duplicate:!1,mutationId:r,
lotteryIds:[h]}}function An(e,t,r,n,s){let o=String(t.title||t.product||"").trim(),i=String(t.store||"").trim(),a=String(t.status||"応募済").trim(),l=K(t,"applicationDate");if(!o||
!i||!Sn.has(a)||!["応募前","応募済"].includes(a))throw new TypeError("invalid lottery application fields");for(let v of["deadline","resultDate","receiveDeadline"])if(t[v]&&!lt(
t[v]))throw new TypeError(`${v} must be a valid YYYY-MM-DD date`);let u=t.quantity==null||t.quantity===""?null:Number(t.quantity);if(u!==null&&(!Number.isSafeInteger(u)||u<=0))throw new TypeError(
"lottery quantity must be a positive integer");let c=t.unitPrice==null||t.unitPrice===""?null:Number(t.unitPrice),g=t.officialMsrpYen==null||t.officialMsrpYen===""?null:Number(t.officialMsrpYen);
if(c!==null&&(!Number.isSafeInteger(c)||c<0)||g!==null&&(!Number.isSafeInteger(g)||g<0))throw new TypeError("lottery reference prices must be non-negative integers");let p=t.expectedPurchaseTotal==
null||t.expectedPurchaseTotal===""?null:Number(t.expectedPurchaseTotal);if(p!==null&&(!Number.isSafeInteger(p)||p<0))throw new TypeError("lottery expectedPurchaseTotal must be a no\
n-negative integer");let d=String(t.officialProductUrl||"").trim();if(d&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(d)||d.length>1024))throw new TypeError("official product URL\
 must be HTTPS");let h=String(t.owner||"").trim();if(e.lotteries.some(v=>x(v.title)===x(o)&&x(v.store)===x(i)&&String(v.applicationDate||"")===l&&(!h||!String(v.owner||"").trim()||
x(v.owner)===x(h))&&(!String(t.deadline||"")||!String(v.deadline||"")||String(v.deadline)===String(t.deadline))))throw new Error("lottery application may already exist; manual revi\
ew required");let b=`chat-lottery-${r}`,m=e.lotteries.filter(v=>String(v.id||"")===b);if(m.length){if(m.length===1&&ut(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error(
"lottery ID exists without its mutation record; manual review required")}let y=j(e);return y.lotteries.push({id:b,title:o,store:i,status:a,deadline:String(t.deadline||""),resultDate:String(
t.resultDate||""),receiveDeadline:String(t.receiveDeadline||""),receiptStatus:a==="当選"?"未受取":a==="購入済"?"受取済み":"対象外",receivedDate:"",memo:String(t.memo||
""),owner:String(t.owner||""),applicationDate:l,source:"chat",requestId:r,evidenceType:t.evidenceType==="screenshot"?"screenshot":"chat-report",product:String(t.product||o),productId:String(
t.productId||""),category:String(t.category||""),quantity:u,shrinkStatus:String(t.shrinkStatus||"未選択"),unitPrice:c,officialMsrpYen:g,officialProductUrl:d,officialMsrpCheckedAt:String(
t.officialMsrpCheckedAt||""),expectedPurchaseTotal:p,paymentStatus:String(t.paymentStatus||"未購入・未支出"),createdAt:new Date(s).toISOString(),updatedAt:new Date(s).toISOString()}),
_(y,n,[]),{state:y,duplicate:!1,mutationId:n,lotteryIds:[b]}}function Et(e){let t=x(e);return t.includes("ハドウシーカー")?"pokemon:hadou-seeker":t.includes("ストームエメラルダ")?
"pokemon:storm-emerald":t}function ct(e){let t=x(e);return["本人","本人分"].includes(t)?"self":["嫁分","妻分","家族分","配偶者分"].includes(t)?"family":t}function we(e,t){
let r=Et(t.title||t.product),n=x(t.store),s=ct(t.owner);return Et(e.title||e.product)===r&&x(e.store)===n&&(!s||!ct(e.owner)||ct(e.owner)===s)}function gr(e,t,r){let n=e.lotteries.
filter(o=>we(o,t));if(!r)return n;let s=n.filter(o=>String(o.resultDate||"").slice(0,10)===r);return s.length?s:n.filter(o=>!String(o.resultDate||"").trim())}function Ot(e,t,r,n){e.
automation=e.automation&&typeof e.automation=="object"?e.automation:{},e.automation[t]=Array.isArray(e.automation[t])?e.automation[t]:[],e.automation[t].push(r),e.automation[t]=e.automation[t].
slice(-n)}function qn(e,t,r,n,s){let o=String(t.status||""),i=K(t,"resultDate");if(!["当選","落選"].includes(o))throw new TypeError("lottery result status must be 当選 or 落選");
let a=e.lotteries.filter(p=>we(p,t)),l=gr(e,t,i);if(l.length>1)throw Object.assign(new Error("lottery result match is ambiguous"),{reasonCode:"ambiguous-target"});if(l.length===0){
if(a.length)throw Object.assign(new Error("lottery result date does not match an existing application"),{reasonCode:"date-mismatch"});let p=String(t.title||t.product||"").trim(),d=String(
t.product||p).trim(),h=String(t.store||"").trim(),w=String(t.owner||"").trim(),b=String(t.category||"").trim(),m=Number(t.quantity),y=String(t.evidenceType||"");if(o!=="当選"||t.
createConfirmedWinIfMissing!==!0||!["screenshot","chat-report"].includes(y)||!p||!d||!h||!w||!Gt.has(b)||!Number.isSafeInteger(m)||m<=0)throw Object.assign(new Error("lottery resul\
t target was not found"),{reasonCode:"target-not-found"});let v=`chat-lottery-${r}`;if(e.lotteries.some(P=>String(P.id||"")===v))throw Object.assign(new Error("lottery result ID ex\
ists without its mutation record"),{reasonCode:"invalid-transition"});let k=(P,$)=>{if(P==null||P==="")return null;let H=Number(P);if(!Number.isSafeInteger(H)||H<0)throw new TypeError(
`lottery ${$} must be a non-negative integer`);return H},E=String(t.applicationDate||"");if(E&&!lt(E))throw new TypeError("applicationDate must be a valid YYYY-MM-DD date");let I=t.
deadline?K(t,"deadline"):"",N=t.receiveDeadline?K(t,"receiveDeadline"):"",C=k(t.unitPrice,"unitPrice"),A=k(t.officialMsrpYen,"officialMsrpYen"),D=k(t.expectedPurchaseTotal,"expecte\
dPurchaseTotal"),q=String(t.officialProductUrl||"").trim();if(q&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(q)||q.length>1024))throw new TypeError("official product URL must be\
 HTTPS");let T=j(e);return T.lotteries.push({id:v,title:p,store:h,status:"当選",deadline:I,resultDate:i,receiveDeadline:N,receiptStatus:"未受取",receivedDate:"",memo:String(t.
memo||""),owner:w,applicationDate:E,source:"chat",requestId:r,evidenceType:y,product:d,productId:String(t.productId||""),category:b,quantity:m,shrinkStatus:String(t.shrinkStatus||"\
未選択"),unitPrice:C,officialMsrpYen:A,officialProductUrl:q,officialMsrpCheckedAt:String(t.officialMsrpCheckedAt||""),expectedPurchaseTotal:D,paymentStatus:String(t.paymentStatus||
"未購入・未支出"),createdAt:new Date(s).toISOString(),updatedAt:new Date(s).toISOString()}),Ot(T,"chatLotteryResultIds",r,500),_(T,n,[]),{state:T,duplicate:!1,mutationId:n,lotteryIds:[
v],createdFromConfirmedResult:!0}}let u=j(e),c=u.lotteries.find(p=>p.id===l[0].id);if(o==="落選"&&(c.status==="購入済"||c.receiptStatus==="受取済み"))throw new Error("cann\
ot mark a purchased or received lottery as lost");o==="当選"&&(c.status==="購入済"||c.receiptStatus==="受取済み")||(c.status=o),c.resultDate=i,o==="当選"&&t.receiveDeadline&&
(c.receiveDeadline=K(t,"receiveDeadline")),o==="落選"&&c.receiptStatus!=="受取済み"?(c.receiptStatus="対象外",c.receivedDate=""):o==="当選"&&!["未受取","受取済み"].
includes(String(c.receiptStatus||""))&&(c.receiptStatus="未受取");let g=String(t.memo||"").trim();return g&&!String(c.memo||"").includes(g)&&(c.memo=[String(c.memo||"").trim(),g].
filter(Boolean).join("｜")),c.updatedAt=new Date(s).toISOString(),Ot(u,"chatLotteryResultIds",r,500),_(u,n,[]),{state:u,duplicate:!1,mutationId:n,lotteryIds:[c.id]}}var Dt=class extends Error{};
function Ln(e,t,r,n,s){let o=t.verifiedBoxPurchase;if(!o||typeof o!="object"||Array.isArray(o))throw new TypeError("verified box purchase is required");let{lotteryId:i,orderId:a,condition:l,
quantity:u,unitCost:c}=o,g=K(t,"receivedDate"),p=K(t,"resultDate"),d=K(o,"purchaseDate"),h=ct(t.owner),w=String(t.product||t.title||"").trim(),b=String(t.store||"").trim();if(!h||!w||
!b||!String(i||"").trim()||typeof a!="string"||!/^[A-Za-z0-9._:-]{1,120}$/.test(a)||!["シュリンクあり","シュリンクなし"].includes(l)||!Number.isSafeInteger(u)||u<=0||
!Number.isSafeInteger(c)||c<=0||!Number.isSafeInteger(c*u)||d>g||p>g)throw new TypeError("verified box purchase fields are incomplete");let m=e.lotteries.filter(D=>D.id===i),y=m[0];
if(m.length!==1||!we(y,t)||ct(y.owner)!==h||String(y.resultDate||"").slice(0,10)!==p||Et(w)!==Et(y.title||y.product)||![y.orderNumber,y.receiptOrderId].some(D=>D===a)||y.orderNumber&&
y.orderNumber!==a||y.receiptOrderId&&y.receiptOrderId!==a||y.category&&y.category!=="BOX"||y.quantity!=null&&Number(y.quantity)!==u||!["当選","購入済"].includes(y.status)||y.receiptReportedDate&&
g>y.receiptReportedDate||y.receivedDate&&y.receivedDate!==g)throw new Dt("verified order does not match one winning application");if(e.lotteries.some(D=>D!==y&&x(D.store)===x(b)&&[
D.orderNumber,D.receiptOrderId].includes(a)))throw new Dt("order is linked to multiple lottery records");let v=D=>[D.productKey,D.product].some(q=>q&&Et(q)===Et(w)),k=D=>D.sourceLotteryId===
i||D.orderNumber===a&&x(D.store)===x(b)||!D.sourceLotteryId&&(!D.orderNumber||!D.store)&&v(D)&&(!D.store||x(D.store)===x(b));if(e.transactions.some(D=>D.type==="purchase"&&k(D))||e.
inventoryLots.some(k))throw new Dt("existing purchase or stock requires reconciliation");let E=fr(e,{product:w,category:"BOX",condition:l==="シュリンクあり"?"あり":l,quantity:u,
unitCost:c,date:d,store:b},r,n),I=E.state,N=I.lotteries.find(D=>D.id===i),C=I.transactions.find(D=>D.id===E.transactionIds[0]),A=I.inventoryLots.find(D=>D.sourceTransactionId===C.id);
return Object.assign(C,{sourceLotteryId:i,orderNumber:a}),Object.assign(A,{sourceLotteryId:i,acquiredAt:g}),Object.assign(N,{status:"購入済",receiptStatus:"受取済み",receivedDate:g,
updatedAt:new Date(s).toISOString()}),Ot(I,"chatLotteryReceiptIds",r,500),bt(I),{...E,lotteryIds:[i]}}var zt=class extends Error{};function dr(e){return x(e).replace(/^ポケモンカードゲームmega拡張パック/,
"").replace(/box$/,"").replace(/^[「『]+|[」』]+$/g,"")}function Pn(e,t,r,n,s){let o=ct(t.owner),i=dr(t.title||t.product),a=x(t.store),l=K(t,"reportedDate"),u=t.receivedDate?K(
t,"receivedDate"):"",c=t.resultDate?K(t,"resultDate"):"",g=u||l;if(t.receiptStatusOnly!==!0||!["self","family"].includes(o)||!i||!a||u&&u>l||c&&c>g||Object.hasOwn(t,"verifiedBoxPur\
chase"))throw new TypeError("invalid delivery status report");let p=e.lotteries.filter(y=>{let v=ct(y.owner),k=String(y.resultDate||"").slice(0,10);return dr(y.title||y.product)===
i&&x(y.store)===a&&(!v||v===o)&&(!k||k<=g)&&(!c||k===c)&&["当選","購入済"].includes(y.status)}),d=p[0];if(p.length!==1||!d?.id||e.lotteries.filter(y=>y.id===d.id).length!==1||
ct(d.owner)!==o||d.category&&d.category!=="BOX"||d.quantity!=null&&Number(d.quantity)!==1)throw new zt("delivery does not match exactly one confirmed household BOX win");let h=String(
d.receivedDate||""),w=String(d.receiptReportedDate||"");if(h&&u&&h!==u||w&&u&&u>w)throw new zt("delivery date conflicts with previous evidence");if(d.receiptStatus==="受取済み"&&
(h||!u))return{state:j(e),duplicate:!0,mutationId:n,lotteryIds:[d.id]};let b=j(e),m=b.lotteries.find(y=>y.id===d.id);return m.receiptStatus="受取済み",m.receivedDate=u||h,m.receiptReportedDate=
w||l,m.updatedAt=new Date(s).toISOString(),Ot(b,"chatLotteryReceiptIds",r,500),_(b,n,[]),{state:b,duplicate:!1,mutationId:n,lotteryIds:[m.id]}}function $n(e,t,r,n,s){let o=String(t.
receivedDate||t.date||"");if(!lt(o))throw new TypeError("receivedDate must be a valid YYYY-MM-DD date");let i=t.resultDate?K(t,"resultDate"):"",a=gr(e,t,i);if(a.length!==1)throw new Error(
a.length?"lottery receipt match is ambiguous":"lottery receipt target was not found");let l=a[0];if(!["当選","購入済"].includes(String(l.status||""))&&l.receiptStatus!=="受取済み")
throw new Error("only a winning lottery can be received");if(l.receiptStatus==="受取済み"){if(String(l.receivedDate||"")!==o)throw new Error("lottery receipt date conflicts wit\
h the recorded receipt");return{state:j(e),duplicate:!0,mutationId:n,lotteryIds:[l.id]}}let u=j(e),c=u.lotteries.find(g=>g.id===l.id);return c.status="購入済",c.receiptStatus="受\
取済み",c.receivedDate=o,c.updatedAt=new Date(s).toISOString(),Ot(u,"chatLotteryReceiptIds",r,500),_(u,n,[]),{state:u,duplicate:!1,mutationId:n,lotteryIds:[c.id]}}function jn(e,t,r,n,s){
let o=Array.isArray(t.resultDates)?[...new Set(t.resultDates.map(String))]:[],i=String(t.status||"");if(!o.length||o.some(c=>!lt(c))||!["当選","落選"].includes(i))throw new TypeError(
"invalid lottery bulk fields");let a=e.lotteries.filter(c=>o.includes(String(c.resultDate||"").slice(0,10)));if(!a.length)throw new Error("lottery bulk targets were not found");if(a.
some(c=>c.status==="購入済"||c.receiptStatus==="受取済み"))throw new Error("bulk result includes a purchased or received lottery");let l=j(e),u=0;for(let c of l.lotteries.filter(
g=>a.some(p=>p.id===g.id))){let g=JSON.stringify(c);c.status=i,i==="落選"?(c.receiptStatus="対象外",c.receivedDate=""):c.receiptStatus!=="受取済み"&&(c.receiptStatus="未受取"),
c.updatedAt=new Date(s).toISOString(),JSON.stringify(c)!==g&&u++}return Ot(l,"chatLotteryBulkIds",r,200),_(l,n,[]),{state:l,duplicate:!1,mutationId:n,updated:u,matched:a.length}}function Nt(e,t,{
now:r=Date.now(),allowStockReceipt:n=!1,allowStatusReceipt:s=!1}={}){if(kn(e),!Number.isFinite(r)||r<0)throw new TypeError("now must be a non-negative timestamp");if(!t||typeof t!=
"object"||Array.isArray(t))throw new TypeError("command must be an object");let{requestId:o,type:i,mutationId:a}=xn(t);if(i==="lottery-receipt"&&Object.hasOwn(t,"verifiedBoxPurchas\
e")&&!n)throw new Dt("verified stock receipt is not enabled on this host");if(i==="lottery-receipt"&&Object.hasOwn(t,"receiptStatusOnly")){if(!s)throw new zt("delivery status repor\
t requires the configured intake");return ut(e,a)?{state:j(e),duplicate:!0,mutationId:a}:Pn(e,t,o,a,r)}if(ut(e,a))return{state:j(e),duplicate:!0,mutationId:a};if(["lottery","lotter\
y-result-exact"].includes(i)&&Object.hasOwn(t,"livePocketKey"))return Tn(e,t,a,r);if(["purchase","sale","open-box","open-packs","remove-shrink"].includes(i)){let l=o.startsWith("mo\
bile:"),u=i.startsWith("open-")?"opening":i==="remove-shrink"?"condition-change":i,c=i==="open-packs"||t.category==="PACK"?"パック":i==="open-box"||i==="remove-shrink"?"BOX":t.category,
g=x(t.store||t.soldTo);if(e.transactions.some(d=>(l||String(d.requestId||"").startsWith("mobile:"))&&!(i==="purchase"&&t.pickupId&&d.pickupId&&d.pickupId!==t.pickupId)&&d.type===u&&
d.date===t.date&&d.category===c&&x(d.product||d.productKey)===x(t.product)&&Number(d.quantity)===Number(t.quantity)&&(!g||!x(d.store||d.soldTo)||x(d.store||d.soldTo)===g))&&!(l&&t.
separateReport===!0))throw Object.assign(new TypeError("ambiguous matching report"),{reasonCode:"report-match"})}switch(i){case"purchase":return fr(e,t,o,a,r);case"inventory-count":
return En(e,t,o,a);case"sale":return Dn(e,t,o,a);case"remove-shrink":return On(e,t,o,a);case"open-box":return Nn(e,t,o,a);case"sale-aggregate":return Cn(e,t,o,a);case"open-packs":return In(
e,t,o,a);case"lottery":return An(e,t,o,a,r);case"lottery-result-exact":return qn(e,t,o,a,r);case"lottery-receipt":return Object.hasOwn(t,"verifiedBoxPurchase")?Ln(e,t,o,a,r):$n(e,t,
o,a,r);case"lottery-bulk":return jn(e,t,o,a,r);default:throw new Error(`command type ${i||"(empty)"} is not implemented; manual review required`)}}function tt(e){if(e!=="sha256")throw Error();return{update:t=>({digest:()=>Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,t,Utilities.Charset.UTF_8).map(r=>(r&255).toString(
16).padStart(2,"0")).join("")})}}var Bn=e=>tt("sha256").update(JSON.stringify(e)).digest("hex"),Mt=e=>String(e??"").normalize("NFKC").trim(),Se=e=>Mt(e).toLowerCase().replace(/\s+/g,""),yr=["購入","受取","注文",
"売却","開封","シュリンク除去"],hr=["BOX","パック","カード"],mr=["","あり","なし","テープ付き","テープなし","未開封","対象外","良品"],Kt=e=>String(
e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function br(e,t,r=!1){let n=Mt(e).replace(/B\s*O\s*X/gi,"BOX").replace(/(\d)\s+円/g,
"$1円").replace(/\r/g,"").replace(/(\d),(?=\d{3})/g,"$1"),s=n.split(`
`).map(Mt),o=d=>s.find(h=>h.startsWith(d+":"))?.slice(d.length+1).trim(),i=s.map(d=>d.replace(/^20\d\d[年/-]\d{1,2}[月/-]\d{1,2}日?\s*/,"").match(/^(.+?)\s*(\d+)\s*(BOX|パック|枚|シングル)(?:\s|$|購入|受取|開封|売却)/i)).
filter(Boolean),a=i.length===1?i[0]:null,l=a?.[1].replace(/^(購入|売却|受取|開封)\s+/,"").replace(/シュリンク(あり|なし)|テープ(付き|なし)/,"").trim()||"",u=l.
split(/で(?=.+)/),c=/シュリンク(?:除去|を?外した|を?剥がした)/.test(n)?"シュリンク除去":/受取予定|受取前|未受取|発送済/.test(n)?"注文":/受取|受け取り|受け取った|届いた/.
test(n)?"受取":/注文|予約|発送|通販.*購入/.test(n)?"注文":/売却|売った/.test(n)?"売却":/(?<!未)開封(?!用)/.test(n)?"開封":/購入|買った/.test(n)?"購入":
"",g=n.match(/(20\d\d)[年/-](\d{1,2})[月/-](\d{1,2})/),p=o("単価")||n.match(/(?:単価|各|@)\s*([0-9]+)(?=円|\s|$)/)?.[1]||(a?.[2]==="1"&&n.match(/\d+円/g)?.length===1&&!/[\d.,][.,]\d/.
test(n)?n.match(/(\d+)円/)[1]:"");return{kind:c,date:g?[g[1],g[2].padStart(2,"0"),g[3].padStart(2,"0")].join("-"):r?"":t,product:o("商品名")||(u.length===2?u[1].trim():l),store:o(
"店舗")||(u.length===2?u[0].trim():""),quantity:o("数量")||a?.[2]||"",category:o("分類")||(a?/枚|シングル/.test(a[3])?"カード":a[3].toUpperCase():""),condition:n.match(
/テープ(?:付き|なし)/)?.[0]||n.match(/シュリンク(あり|なし)/)?.[1]||"",price:r&&/\d[.,]+\d/.test(n)?"":p.replace(/円$/,""),fee:o("費用")?.replace(/円$/,"")||"",
cardSet:o("型番")||"",multiple:i.length>1}}function ee(e){let{kind:t,date:r,product:n,store:s,category:o,condition:i,quantity:a,price:l,fee:u,cardSet:c,separate:g}=Object.fromEntries(
Object.entries({store:"",cardSet:"",condition:"",price:"",fee:"",separate:"",...e}).map(([b,m])=>[b,Mt(m)]));if(!yr.includes(t)||t==="注文"||!hr.includes(o)||!mr.includes(i)||!n||
n.length>(e.pickup?200:160)||s.length>(e.pickup?120:100)||c.length>80||g.length>80||!/^[1-9]\d{0,3}$/.test(a)||!/^20\d\d-\d\d-\d\d$/.test(r)||![u,l].every(b=>/^\d{0,9}$/.test(b))||
o==="BOX"&&i==="良品")throw new TypeError("invalid input");let p=t==="売却"?"sale":t==="開封"?o==="BOX"?"open-box":"open-packs":t==="シュリンク除去"?"remove-shrink":"p\
urchase";if(p==="sale"&&(!s||!Number(l))||t==="開封"&&o==="カード"||p==="remove-shrink"&&o!=="BOX")throw new TypeError("invalid input");let d=Mt(e.pickup);if(d&&(t!=="受取"||
!/^livepocket-[a-f0-9]{64}$/.test(d)||g))throw new TypeError("invalid pickup");let w={requestId:"mobile:"+Bn(d?["pickup",d]:[p,r,Se(s),Se(n),o,Number(a),Se(g)]),type:p,date:r,product:n,
store:s,category:o,condition:i,quantity:Number(a)};return d&&(w.pickupId=d),g&&(w.separateReport=!0),o==="カード"&&c&&(w.cardSet=c),p==="purchase"&&Object.assign(w,l?{unitCost:Number(
l)}:{costUnknown:!0}),p==="sale"&&Object.assign(w,{unitPrice:Number(l),fee:u?Number(u):null}),w}function vr(e,t={},r="",n=""){let s=(i,a,l="text",u=!1)=>"<label>"+a+'<input name="'+i+'" type="'+l+'" value="'+Kt(t[i]??(i==="date"?e:""))+'" '+(u?"required ":"")+(l==="number"?'i\
nputmode="numeric" min="0"':"")+"></label>",o=(i,a,l)=>"<label>"+a+'<select name="'+i+'">'+l.map(u=>'<option value="'+u+'"'+(t[i]===u?" selected":"")+">"+(u||"指定なし")+"</opt\
ion>").join("")+"</select></label>";return`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>取引の報告 · Toreca Vault</title><style>
body{margin:auto;padding:20px;max-width:480px;background:#0b1220;color:#eef5fa;font:16px/1.6 sans-serif}
a,strong{color:#7be0c3}form{background:#142238;padding:16px;border-radius:18px;margin:16px 0}
input,select,textarea,button{display:block;width:100%;box-sizing:border-box;background:#0b1220;color:white;border:1px solid #42566c;border-radius:9px;padding:12px;font-size:16px;ma\
rgin:4px 0 14px}
button{background:#80e3c6;color:#0b1220;font-weight:bold;margin:16px 0 0}small{color:#bfd0dc}
</style><a href="/app">← 資産</a>　<a href="/app#history">取引履歴</a><h2>取引の報告</h2>
<strong role="status">${Kt(r)}</strong>
${n?'<form method="post" action="/app/report"><input type="hidden" name="receipt" value="'+Kt(n)+'"><button name="action" value="status">反映状況を確認</button></form>':""}
${t.pickup?"<p>LivePocket 受取 · "+Kt(t.pickup.slice(-6))+'　<a href="/app/report">通常の報告に戻る</a></p>':`
<label>レシート写真（端末内で読み取り）<input id="receipt-photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
<small id="receipt-status" aria-live="polite">写真は送信されません。読み取った文字は送信前に編集できます。</small>
<script defer src="/app/receipt/tesseract.min.js"></script><script defer src="/app/receipt/reader.js"></script>
<form method="post" action="/app/report"><input type="hidden" id="from-photo" name="fromPhoto" value=""><label>短文・レシートの文字（1商品ずつ）<textarea rows="3" name="text" maxlength="2000" requ\
ired placeholder="購入 商品A 2BOX 各5500円"></textarea></label>
<button name="action" value="preview">入力欄に反映</button></form>`}
<form method="post" action="/app/report">
${t.pickup?'<input type="hidden" name="pickup" value="'+Kt(t.pickup)+'">':""}
<small>内容を確認してください。注文は在庫に入りません。金額不明は空欄、費用なしは0円です。</small>
${o("kind","報告内容",t.pickup?["受取"]:["",...yr])}${s("date","取引日","date",!0)}${s("product","商品名","text",!0)}
${o("category","分類",["",...hr])}${s("quantity","数量","number",!0)}${o("condition","状態・シュリンク",mr)}
${s("cardSet","カード型番")}${s("store","店舗・売却先")}${s("price","購入・売却の単価（円）","number")}${s("fee","売却費用の合計（円）","number")}
${t.pickup?"":`<small>同じ日・同じ店で同じ商品を同数、別に取引した時だけ入力してください。再送時は同じ番号を使います。</small>
${s("separate","別取引の識別番号")}`}<button name="action" value="submit">内容を確認して送信</button></form></html>`}var wr=/(当選|ご当選|落選|残念|抽選結果)/,Sr=/(抽選申込完了|抽選申込み受付完了|申込受付完了|申込み受付完了|申し込み受付完了|抽選販売応募完了|応募完了|申込みが完了|申込完了|申込み完了|申込み受付が完了|お申込み受付が完了|抽選販売へのお申込み受付)/,
Rn=/(?:抽選申込完了|申込受付完了|抽選販売応募完了|応募完了|申込完了|申込み完了|申込み受付が完了|お申込み受付が完了|抽選販売へのお申込み受付)/,
zn=/(ポケモン|ポケカ|ONE ?PIECE|ワンピース|ドラゴンボール|ウマ娘|遊戯王|YU[- ]?GI[- ]?OH|遊戯王OCG|UNION ?ARENA|ユニオンアリーナ)/i;function xr({
subject:e="",text:t="",resultOnly:r=!1}={}){let n=String(e),s=String(t),o=(n+`
`+s).normalize("NFKC"),i=wr.test(n),a=Rn.test(n)||Sr.test(n)||Sr.test(n+`
`+s)&&!wr.test(n);return zn.test(o)?r&&!i?{kind:"ignore",reason:"not-result"}:i?{kind:"result"}:a?{kind:"application"}:{kind:"ignore",reason:"not-lottery-mail"}:{kind:"ignore",reason:"\
not-card-related"}}var Kn=e=>tt("sha256").update(e).digest("hex"),kr=/トレカ|トレーディングカード|ポケモンカード|ポケカ|ONE ?PIECE.*カード|ワンピース.*カード|遊戯王|ユニオンアリーナ|UNION ?ARENA|ドラゴンボール.*カード|デュエル・?マスターズ|ヴァイスシュヴァルツ/i;
function wt(e,t){let r=new RegExp("^[・●■◆* ]*(?:"+t+")[ ]*:[ ]*(.*)$","i"),n=[...new Set(e.map(s=>s.match(r)?.[1]?.trim()).filter(Boolean))];if(n.length>1)throw Error("conf\
lict");return n[0]||""}function xe(e){if(!e)return[];let t=[...e.matchAll(/(?:(20\d\d)[年\/.\-])?(\d{1,2})[月\/.\-](\d{1,2})日?/g)];if(!t.length&&/未定|後日/.test(e))return[];
if(!t.length||!t[0][1]||t.length>2)throw Error("date");let r=t.map(([,n,s,o])=>[n||t[0][1],s.padStart(2,"0"),o.padStart(2,"0")].join("-"));if(r[0]>r[r.length-1]||r.some(n=>!Number.
isFinite(Date.parse(n))||new Date(n).toISOString().slice(0,10)!==n))throw Error("date");return r}function Er({text:e,subject:t,domain:r,internalDate:n,authenticated:s}){let o=e.normalize(
"NFKC").replace(/\r/g,"");if(t=t.normalize("NFKC"),!kr.test(t+`
`+o)||!/(抽選|当選|当落|落選|応募完了|申込完了|ご用意できません)/.test(t+`
`+o))return{ignore:!0};let i=o.split(`
`).map(g=>g.trim()),l=xr({subject:t,text:o}).kind==="application"||/応募(?:を受け付けました|が完了しました)|申込(?:み)?受付完了/.test(o),u=/落選(?:となりました|しました|いたしました)|ご用意できませんでした/.
test(o),c=/当選(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(o);if(!l&&!c&&!u&&/抽選販売(?:開始|のお知らせ)|応募受付中|応募はこちら|キャンペーン開催/.
test(t))return{ignore:!0};if(!s)return{};try{let g=wt(i,"応募(?:受付)?(?:番号|ID)|お?申(?:し)?込(?:み)?(?:受付)?(?:番号|ID)|エントリー(?:番号|ID)|抽選受付番号"),
p=wt(i,"商品名|対象商品|抽選商品|応募商品|お申込み商品"),d=wt(i,"店舗名|応募店舗|販売店|ショップ名|ストア名|受取店舗|お受け取り店舗|受け取り店舗"),
h=wt(i,"抽選結果|当落|結果");if(!/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(g)||!kr.test(p)||!d||p.length>200||d.length>120||h&&!["当選","落選"].includes(h)||!/^\d{12,14}$/.
test(String(n)))return{};let w=c||h==="当選",b=u||h==="落選";if(w&&b||!w&&!b&&!l||(w||b)&&l&&!h)return{};let m=new Date(Number(n)+324e5).toISOString().slice(0,10),y=xe(wt(i,"結果\
発表日?|抽選結果発表(?:予定)?日?|当選発表(?:予定)?日?|発表期間")),v=xe(wt(i,"受取期限日?|受け取り期限日?|受取期間|受け取り期間")),k=xe(
wt(i,"購入期限日?|購入期間|支払期限")),I={livePocketKey:"lottery:v1:"+Kn(JSON.stringify(["retailer-v1",r,g])),title:p,store:d,...v.length?{receiveDeadline:v.at(-1)}:{},
...k.length?{purchaseDeadline:k.at(-1)}:{}};return w||b?Object.assign(I,{type:"lottery-result-exact",status:w?"当選":"落選",resultDate:m}):Object.assign(I,{type:"lottery",status:"\
応募済",applicationDate:m,resultDate:y[0]||"",resultDateEnd:y[1]||""}),{draft:{command:I},retailer:!0,announce:y}}catch{return{}}}var Mn=new Set(["application","result","receipt"]),Un=120,_n=200;function Dr(e){return typeof e=="string"?e.normalize("NFKC").trim():""}function Or(e){return/[\u0000-\u001f\u007f]/.
test(e)}function Nr(e={},t){let{kind:r,retailerKey:n,applicationId:s}=e;if(!Mn.has(r))throw new TypeError("lottery event kind is invalid");let o=Dr(n).toLocaleLowerCase("ja").replace(
/\s+/g," "),i=Dr(s);if(!o||!i)return{status:"review",reasonCode:"lottery-identity-incomplete"};if(o.length>Un||i.length>_n||Or(o)||Or(i))return{status:"review",reasonCode:"lottery-\
identity-invalid"};let a=JSON.stringify(["toreca-vault-lottery-event",1,r,o,i]);return{status:"ready",businessEventKey:`lottery:v1:${t(a)}`}}function ke(e){return Nr(e,t=>tt("sha256").update(t).digest("hex"))}var Cr=/^20\d{2}-\d{2}-\d{2}$/,Fn=/ポケカ|ポケモンカード|ワンピース|ONE ?PIECE|ドラゴンボール|ユニオンアリーナ|UNION ?ARENA|遊戯王/i,Xn=/^\[LivePocket\](抽選申込完了|抽選結果)のお知らせ\s*\((\d{8,16})\)$/,
Jn=/^noreply@livepocket\.jp$/i;function Ct(e,t){let r=[...new Set([...e.matchAll(t)].map(n=>n[1].trim()))];return r.length===1?r[0]:""}function Ee(e){let t=[...e.matchAll(/(?:(20\d{2})[年/.-]\s*)?(\d{1,2})[月/.-]\s*(\d{1,2})(?:日|\b)/g)],
r=0,n=[];for(let[,s,o,i]of t){if(s&&(r=Number(s)),!r)return null;let a=`${r}-${o.padStart(2,"0")}-${i.padStart(2,"0")}`,l=new Date(a+"T00:00:00Z");if(!Cr.test(a)||!Number.isFinite(
+l)||l.toISOString().slice(0,10)!==a)return null;n.push(a)}return n.length>2||n[1]<n[0]?null:n}function Ir({from:e="",authenticated:t=!1,internalDate:r,subject:n="",text:s=""}={}){
if(t!==!0||!Jn.test(e)||typeof n!="string"||typeof s!="string"||z.byteLength(s,"utf8")>512*1024)return null;let o=Xn.exec(n.normalize("NFKC").trim());if(!o)return null;let i=s.normalize(
"NFKC").replace(/\r/g,""),a=Ct(i,/^イベント名\s*:\s*([^\n]+)$/gm);if(!Fn.test(a))return null;let l=o[1]==="抽選結果"?"result":"application",u={kind:l},c=Ct(i,/^申込番号\s*:\s*(\d{8,16})\s*$/gm),
g=Ct(i,/^会場\s*:\s*([^\n]+)$/gm).replace(/\s*\([^()]*[都道府県]\)\s*$/,"").trim(),p=g;if(/\(全国各地\)$/.test(g)){let C=new Set;for(let q of i.split(`
`)){let T=q.trim().match(/^(?:チケット名:\s*)?【([^【】]{1,90}店)】/)?.[1]||q.trim().match(/^(?:チケット名:\s*)?([^:【】]{1,90}店)\s*:\s*[¥￥]\s*\d/)?.[1];if(T)
C.add(T);else{let P=q.trim().match(/^チケット名:[ \t]*([^:【】店]{1,89}店)$/)?.[1]||q.trim().match(/^(?:チケット名:[ \t]*)?([^:【】店]{1,89}店)[ \t]+ポケモンカード[^店\n]*$/)?.[1];
P&&!/各店$|全店$|[、,\/・]|または|いずれか/.test(P)&&C.add(P)}}let A=g.split(/[ (]/)[0],[D]=C;C.size===1?p=D.startsWith(A)?D:A+" "+D:p=""}let d=a.replace(/^【[^】]+】\s*/,
"").replace(/^(?:ポケカ|ポケモンカード)?\s*抽選(?:販売)?\s*[(「](.*)[)」]$/,"$1").trim(),h={classification:u,identity:{status:"review",reasonCode:"livepocket-eviden\
ce-incomplete"}},w=/^\d{12,14}$/.test(String(r))?Number(r):NaN;if(!c||o[2]!==c||!d||d.length>200||!p||p.length>120||!Number.isSafeInteger(w))return h;let b=new Date(w+9*36e5).toISOString().
slice(0,10);if(!Cr.test(b))return h;let m={retailerKey:"livepocket",applicationId:c},y={...ke({kind:l,...m}),businessEventIdentity:m},v=ke({kind:"application",...m}).businessEventKey,
k=Ee(Ct(i,/^イベント開催日\s*:\s*([^\n]+)$/gm));if(!k)return h;let E=k.length?{saleStart:k[0],saleEnd:k.at(-1)}:{},I={};for(let[C,A]of[["receiveDeadline",/^(?:受取|受け取り|引換)期限[ \t]*:[ \t]*([^\n]+)$/gm],
["purchaseDeadline",/^購入期限[ \t]*:[ \t]*([^\n]+)$/gm]]){let D=Ee(Ct(i,A));D?.length&&(I[C]=D.at(-1))}let N;if(l==="application"){let C=Ct(i,/^当選発表予定日\s*:\s*([^\n]+)$/gm),
A=b.slice(0,4),D=/^\d{1,2}[月/.-]\s*\d{1,2}/.test(C),q=D&&E.saleStart?.startsWith(A+"-"),T=D&&!q?[]:Ee(q?A+"/"+C:C);q&&T&&(T[0]<b||T.at(-1)>E.saleStart)&&(T=[]);let P=/^(?:\d{1,2}月(?:上|中|下)旬|\d{1,2}[月/]\d{1,2}(?:日)?(?:[~〜]\d{1,2}[月/]\d{1,2}日?)?)$/.
test(C)?C:"";if(!T&&/20\d{2}[年/.-]/.test(C))return h;T??(T=[]),N={type:"lottery",title:d,store:p,status:"応募済",applicationDate:b,livePocketKey:v,...I,...E,...!T.length&&P?{announcementHint:P}:
{},...T.length?{resultDate:T[0],...T[1]?{resultDateEnd:T[1]}:/(?:[〜~～]|以降)/.test(C)?{resultDateOpenEnded:"yes"}:{}}:{}}}else{let C=/落選(?:となりました|しました|のお知らせ)/.
test(i),A=/(?:ご?当選)(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(i);if(C===A)return h;N={type:"lottery-result-ex\
act",title:d,store:p,status:C?"落選":"当選",resultDate:b,livePocketKey:v,...I,...E}}return{classification:u,identity:y,draft:{command:N,businessEventIdentity:m}}}var Yn=e=>tt("sha256").update(e).digest("hex"),Vn='newer_than:30d {from:noreply@livepocket.jp subject:抽選 subject:応募完了 subject:当選 subject:落選 subject:申込完了 subject:当落 subject:ご用意できません\
でした subject:抽選申込み} {ポケモンカード ポケカ トレカ 遊戯王 ワンピース ONEPIECE "ONE PIECE" ユニオンアリーナ ドラゴンボール デュエルマスターズ ヴァイスシュヴァルツ from:noreply@livepocket.jp}',
Ar="hourlyLivePocket_",Tr=()=>ScriptApp.getProjectTriggers().filter(e=>e.getHandlerFunction()===Ar);function qr(e,t=0){if(!e||t>8||e.filename||e.body?.attachmentId)return"";if(e.mimeType===
"text/plain"&&e.body?.data&&e.body.data.length<72e4){let r=e.body.data,n=typeof r=="string"?Utilities.base64DecodeWebSafe(r):Array.from(r);return Utilities.newBlob(n).getDataAsString(
"UTF-8")}return/^multipart\//.test(e.mimeType)?(e.parts||[]).slice(0,32).map(r=>qr(r,t+1)).filter(Boolean).join(`
`):""}function Hn(e){let t=u=>String(e.payload?.headers?.find(c=>c.name.toLowerCase()===u)?.value||"").trim(),r=t("from").match(/^(?:[^<>]*<)?([^\s<>@]+@([a-z0-9.-]+))>?$/i),n=r?.[1]?.
toLowerCase(),s=r?.[2]?.toLowerCase(),o=t("authentication-results"),i=o.match(/(?:^|[;\s])dmarc=pass\b[^;]*\bheader\.from=([a-z0-9.-]+)(?=\s|;|$)/i)?.[1]?.toLowerCase(),l={authenticated:/^mx\.google\.com\s*;/i.
test(o)&&!!s&&i===s,from:n,domain:s,internalDate:e.internalDate,subject:t("subject"),text:qr(e.payload)};return n==="noreply@livepocket.jp"?/抽選申込完了|抽選結果/.test(l.
subject)?Ir(l)||{}:{ignore:!0}:s==="livepocket.jp"?{}:Er(l)}function Lr(e,t=()=>{}){let r=e,n=new Map(e.automation.livePocketSeen||[]),s=e.automation.mailReviews||[],o=new Set(s.filter(
p=>p.domain==="livepocket.jp"&&n.get(p.key)==="review").map(p=>p.key)),i=Date.now(),a,l=!1,u=0,c=0,g=0;do{t("検索");let p=Gmail.Users.Messages.list("me",{q:Vn,maxResults:100,...a?
{pageToken:a}:{}});for(let{id:d}of p.messages||[]){let h=Yn(d);if(n.has(h)&&!o.delete(h))continue;if(c>=40||Date.now()-i>35e3){l=!0;break}t("取得");let w=Gmail.Users.Messages.get(
"me",d,{format:"full",fields:"id,internalDate,payload"});if(w.id!==d)throw Error("message mismatch");c++;let b=()=>{n.set(h,"review-v2");let k=Number(w.internalDate),E=Number.isFinite(
k)?new Date(k+324e5).toISOString().slice(0,10):"",I=String(w.payload?.headers?.find(N=>N.name.toLowerCase()==="from")?.value||"").match(/@([a-z0-9.-]{3,90})>?$/i)?.[1]||"送信元未確認";
s.some(N=>N.key===h)||s.push({key:h,date:E,domain:I})};t("解析");let m=Hn(w);if(m.ignore){n.set(h,"ignore");continue}let y=m.draft;if(!y){b();continue}let v={...y.command,requestId:"\
mail:"+h};try{t("照合");let k=Nt(r,v);if(!k.duplicate&&(r=k.state,u++,m.retailer)){let E=r.lotteries.find(I=>I.id===k.lotteryIds[0]);E.mailProvider="retailer",m.announce.length&&
!E.resultDate&&(E.resultDate=m.announce[0],E.resultDateEnd=m.announce[1]||"")}n.set(h,"ok")}catch(k){if(k instanceof TypeError||k.reasonCode||/ambiguous/.test(k.message))b();else throw k}}
a=p.nextPageToken}while(!l&&a&&++g<10);return a&&(l=!0),c&&(r.automation.livePocketSeen=[...n].slice(-1500),r.automation.mailReviews=s.filter(p=>!["ok","ignore"].includes(n.get(p.key))).
slice(-150)),{state:r,checked:c,added:u,remaining:l,review:r.automation.mailReviews?.length||0}}function Pr(){return Tr().length||ScriptApp.newTrigger(Ar).timeBased().everyHours(1).
create(),Tr().length}var _t=e=>tt("sha256").update(e).digest("hex"),et=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),Ut="vault3:";function nt(e,t=e.getProperty(Ut+"head")){if(!t)return me();
if(!["a","b"].includes(t))throw Error("pointer");let r=Ut+t,{n,sum:s}=JSON.parse(e.getProperty(r));if(!Number.isInteger(n)||n<1||n>28)throw Error("chunks");let o=e.getProperties(),
i=Array.from({length:n},(l,u)=>o[r+u]).join("");if(_t(i)!==s)throw Error("checksum");let a=JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(i),"application/gzip")).
getDataAsString("UTF-8"));return bt(a),a}function rt(e,t){bt(t);let r=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(t),"application/json")).getBytes()),n=r.
match(/.{1,7900}/g);if(n.length>28)throw Error("capacity");let s=e.getProperty(Ut+"head")==="a"?"b":"a",o=Ut+s;if(e.setProperties({[o]:JSON.stringify({n:n.length,sum:_t(r)}),...Object.
fromEntries(n.map((i,a)=>[o+a,i]))}),nt(e,s).revision!==t.revision)throw Error("verify");return e.setProperty(Ut+"head",s),nt(e)}var It=e=>String(e??"").normalize("NFKC").trim(),J=e=>It(
e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function Qn(e){let t=e.automation.pending||[];return t.length?'<section class="pan\
el"><h2>受取・確認待ち（'+t.length+"）</h2>"+t.map(({id:r,form:n})=>"<p>"+J(n.date)+" · "+J(n.kind)+"<br><strong>"+J(n.product)+"</strong> "+J(n.quantity)+(n.category==="\
カード"?"枚":J(n.category))+" · "+J(n.store)+'</p><button class="btn" data-resume="'+r+'">'+(n.kind==="注文"?"受取を報告":"内容を確認")+'</button> <button class="b\
tn" data-dismiss="'+r+'">一覧から外す</button>').join("")+"</section>":""}function $r(e,t,r,n){var l;let s=r.kind==="注文",o=_t((s?"order":"review")+n.requestId),i=(l=t.automation).
pending??(l.pending=[]);if(i.some(u=>u.id===o)||t.transactions.some(u=>u.pendingId===o))return R(t,{},"同じ報告は受付済みです。追加していません。");let a=["kin\
d","date","product","store","quantity","category","price","fee","condition","separate","cardSet"];return i.push({id:o,form:Object.fromEntries(a.map(u=>[u,It(r[u])]))}),R(rt(e,t),{},
s?"注文だけでは在庫は増えません。受取待ちに保存しました。":"在庫不足または対象が曖昧です。確認待ちに保存しました。")}var jr=e=>_t(
JSON.stringify(e.map(t=>t.key)));function R(e,t={},r=""){let n=PropertiesService.getUserProperties(),s=JSON.parse(n.getProperty("mailStatus")||"{}"),o=s.error?"確認に失敗しました。再確認してください。":
s.at?"最終確認 "+s.at+" · 要確認 "+(e.automation.mailReviews||[]).length+"件"+(s.remaining?" · 続きあり":""):"未接続",i=n.getProperty("hourly")==="yes",a=e.automation.
mailReviews||[],l=a.length?"<details><summary>メール要確認 "+a.length+'件</summary><button class="btn" id="review-all" aria-expanded="false" aria-controls="review-confirm">すべて\
確認済みにする（'+a.length+'件）</button><div id="review-confirm" hidden>この一覧から外します。Gmailの既読状態・予定・在庫は変わりません。<div><button class="btn" id="review-cancel">キャンセル</button> <button\
 class="btn" data-batch="'+jr(a)+'">'+a.length+"件を確認済みにする</button></div></div>予定には未反映です。Gmailでご確認ください。"+a.map(d=>"<p>"+J(d.date)+
" · "+J(d.domain)+' <button class="btn" data-checked="'+J(d.key)+'">確認済みにする</button></p>').join("")+"</details>":"",u='<div class="warning" id="mail">抽選メール · '+
(i?"1時間ごと":"自動確認オフ")+"<br>"+o+'<br><button id="sync" class="btn">'+(i?"今すぐ確認":"自動取込を開始")+"</button>"+l+"</div>",c=new Date,g={...e,transactions:e.
transactions.map(d=>{let h=e.automation.expenses?.["tx-"+d.id];return h?{...d,acquisitionCost:h.cost,fee:h.fee}:d})};return{html:cr(g,e.revision,String(t.month||""),c,String(t.type||
"all"),"",{reporting:!0,selectedDate:String(t.date||"")}).replace('<div class="metrics">',d=>ir(e,J,c)+Qe(e,J,c)+d).replace('<section class="panel" id="history">',d=>d+_e(e,J,et())).
replace("STAGING · ","").replace('<main id="top">','<main id="top">'+u+Qn(e)).replace("Toreca Vault · ステージング","Toreca Vault").replace(/<div class="warning">.*?<\/div>/,
'<div class="warning">本人限定 · この台帳の登録分のみ集計しています。過去の参照分を含む年別収支は履歴から確認できます。</div>'),message:r,
view:["inventory","calendar","history"].includes(t.view)?t.view:"top",focus:!!t.date}}function ot(e={},t=""){let r=vr(et(),e,t).replace(/<script[^>]*><\/script>/g,"").replace("端末内で\
読み取り","端末内で確認").replace("写真は送信されません。読み取った文字は送信前に編集できます。","写真は端末内だけで表示します。文字認識非対応の機種では商品・金額を入力してください。");
return{html:e.pendingId?r.replace("<small>内容を確認",'<input type="hidden" name="pendingId" value="'+J(e.pendingId)+'"><small>内容を確認'):r,view:"report"}}function Wn(){
return HtmlService.createHtmlOutput(`<!doctype html><html lang="ja" style="background:#0b1220;color-scheme:dark"><head><meta charset="utf-8"><style id="theme"></style></head><body \
style="background:#0b1220;color:#eef5fa"><div id="notice" role="status" style="padding:12px;text-align:center;color:#80e3c6">Toreca Vault を読み込み中…</div><div id="screen"></div><scrip\
t>const $=s=>document.querySelector(s);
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
</script></body></html>`).setTitle("Toreca Vault").addMetaTag("viewport","width=device-width, initial-scale=1")}function Zn(e){let t="selfcheck",r=Utilities.getUuid();if(e.setProperty(
t,r),e.getProperty(t)!==r)throw Error("storage");e.deleteProperty(t);let n=me(),s={kind:"購入",product:"動作確認用BOX",store:"架空店",date:et(),category:"BOX",quantity:"2",
condition:"あり",price:"1000"};for(let l of[s,{...s,kind:"売却",quantity:"1",price:"2300",fee:"100"}])for(let u=0;u<2;u++)n=Nt(n,ee(l)).state;let o=PropertiesService.getUserProperties(),
i={getProperty:l=>o.getProperty("test:"+l),getProperties:()=>Object.fromEntries(Object.entries(o.getProperties()).filter(([l])=>l.startsWith("test:")).map(([l,u])=>[l.slice(5),u])),
setProperty:(l,u)=>o.setProperty("test:"+l,u),setProperties:l=>o.setProperties(Object.fromEntries(Object.entries(l).map(([u,c])=>["test:"+u,c])))};rt(i,n);let a=nt(i);if(a.transactions.
length!==2||a.inventoryLots[0].quantity!==1||a.transactions[1].total!==2300||a.transactions[1].acquisitionCost!==1e3||a.transactions[1].fee!==100)throw Error("test");return"隔離テスト成功\
 · 購入1件・売却1件・残り1BOX・売上2,300円・利益1,200円。台帳への追加なし。"}function Gn(e){if(!e||JSON.stringify(e).length>8e3)throw Error("invalid");
let{action:t,form:r={},options:n={}}=e;if(t==="preview"){let o=br(r.text,et(),r.fromPhoto==="yes");return ot(o,o.multiple?"商品を1つずつ入力してください。":"入力欄をご確認く\
ださい。まだ登録していません。")}if(t==="sync"){let o=PropertiesService.getUserProperties(),i=Br(!0);return R(nt(o),{view:"calendar"},i)}let s=LockService.getUserLock();
s.waitLock(1e4);try{let o=PropertiesService.getUserProperties(),i=nt(o);if(["refs","cards","stockCards","supplement"].includes(t)){let d=t==="refs"||t==="supplement"?{view:"history"}:
{},h;try{h=t==="refs"?Me(i,r.rows,et()):t==="cards"?He(i,r.rows,et()):t==="stockCards"?Ve(i,r.rows,et()):Ue(i,r)}catch{return R(nt(o),d,"未反映です。型番・加工・日付・金額・照合IDを確認してください。")}
if(!h)return R(i,d,"追加・変更はありません。");i.revision++;let w=rt(o,i);return R(w,d,(t==="cards"?"シングル価格 ":t==="refs"?"参照明細 ":t==="stockCards"?"保\
有カード ":"収支補足 ")+h+(t==="stockCards"?"枚":"件")+"を保存しました。")}if(t==="opening"||t==="prices"){let p=t==="prices",d;try{d=p?nr(i,r.prices):or(i,r.boxes,
et())}catch{return R(nt(o),{},"未反映です。形式・状態・投稿日時・重複を確認してください。")}if(!d)return R(i,{},"追加・変更はありません。");
let h=rt(o,i);if(JSON.stringify(h.marketQuotes)!==JSON.stringify(i.marketQuotes)||JSON.stringify(h.inventoryLots)!==JSON.stringify(i.inventoryLots))throw Error("verify");return R(h,
{},p?"買取価格 "+d+"件を反映しました。":"現在庫 "+d+"点を登録しました。購入・売却履歴には加えていません。")}if(t==="checkedAll"){let p=i.automation.
mailReviews||[];return p.length?n.token!==jr(p)?R(i,{},"一覧が更新されたため変更していません。もう一度ご確認ください。"):(i.automation.mailReviews=[],
R(rt(o,i),{},p.length+"件を確認済みにしました。Gmail・予定・在庫は変更していません。")):R(i,{},"要確認のメールはありません。")}if(t==="che\
cked")return i.automation.mailReviews=(i.automation.mailReviews||[]).filter(p=>p.key!==n.id),R(rt(o,i),{},"確認済みにしました。在庫と予定は変更していません。");
if(t==="check")return R(i,{},Zn(o));let a=i.automation.pending||[],l=a.find(p=>p.id===(t==="submit"?r.pendingId:n.id));if(t==="resume"||t==="dismiss"||t==="submit"&&r.pendingId){if(!l)
return R(i,{},"すでに処理された報告です。履歴をご確認ください。");if(t==="dismiss")return i.automation.pending=a.filter(d=>d.id!==l.id),R(rt(o,i),{},"待ち一覧から\
外しました。取引履歴と在庫は変更していません。");let p=l.form.kind==="注文";if(t==="resume")return ot({...l.form,pendingId:l.id,...p?{kind:"受取",date:et()}:
{}},p?"実際の受取日、数量、金額を確認してください。":"対象の在庫と数量をご確認ください。");if(r.kind!==(p?"受取":l.form.kind))return R(i,{},
"取引の種類をご確認ください。")}if(t==="report"){if(!n.pickup)return ot();let p=i.lotteries.filter(d=>d.id===n.pickup&&d.source==="livepocket"&&d.status==="当選"&&d.
receiptStatus==="未受取");return p.length!==1?R(i,{view:"calendar"},"未受取の当選が見つかりません。"):ot({kind:"受取",store:p[0].store,product:p[0].title,pickup:p[0].
id},"実際に受け取った日に送信してください。")}if(t!=="submit")return R(i,n);if(r.date>et())return ot(r,"未来の日付は登録できません。");let u,c;try{
if(r.kind==="注文"){let b=ee({...r,kind:"購入"});if(!/^20\d\d-\d\d-\d\d$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||new Date(r.date).toISOString().slice(0,10)!==r.date)
throw new TypeError;return $r(o,i,r,b)}c=ee(r);let p=c.requestId,d=_t(JSON.stringify(c)),h=i.transactions.find(b=>b.requestId===p);if(h)return R(i,{view:"history"},h.reportDigest===
d?"反映済みです。重複登録していません。":"同じ取引番号で内容が異なるため、追加していません。別取引の場合のみ識別番号を指定してください。");
if(c.type==="sale"&&!r.separate&&i.automation.salesRef?.some(b=>b.date===c.date&&b.gross===c.quantity*c.unitPrice&&b.category===c.category))return ot(r,"参照明細に同日・同分類・同額の売却があります。別取引の\
場合のみ識別番号を指定してください。");if(c.type==="sale"&&c.category==="カード"){let b=i.inventoryLots.filter(m=>m.category==="カード"&&It(m.product).toLowerCase()===
It(c.product).toLowerCase()&&(!c.cardSet||It(m.set).toLowerCase()===It(c.cardSet).toLowerCase()));if(new Set(b.map(m=>m.variant||"通常")).size>1)throw Error("ambiguous finish")}if(u=
Nt(i,c),u.duplicate)return R(i,{view:"history"},"処理済みです。");let w=u.state.transactions.find(b=>b.requestId===p);w.reportDigest=d,l&&(w.pendingId=l.id,u.state.automation.
pending=a.filter(b=>b.id!==l.id))}catch(p){if(p.message==="capacity")throw p;return!l&&c&&["sale","open-box","open-packs","remove-shrink"].includes(c.type)&&/insufficient|not found|ambiguous|absent/i.
test(p.message)&&!p.reasonCode?$r(o,i,r,c):p.reasonCode==="report-match"?ot(r,"同じ取引の候補があります。別件に限り識別番号を入力してください。"):p.
reasonCode==="pickup-match"?ot(r,"商品・店舗・受取日と当選内容をご確認ください。"):ot(r,p instanceof TypeError?"分類・数量・日付を確認してください。売却には売却先と単価が必要です。":
"確認待ちです。在庫数、商品名、店舗、状態をご確認ください。未登録です。")}let g=rt(o,u.state);if(g.transactions.filter(p=>p.requestId===c.requestId).
length!==1)throw Error("receipt");return R(g,{view:"history"},"履歴への反映を1件確認しました。")}finally{s.releaseLock()}}function Br(e=!1){let t=PropertiesService.getUserProperties(),
r=LockService.getUserLock();if(!r.tryLock(8e3))return"処理中です。少し待って再確認してください。";let n="読込";try{let s=nt(t),{state:o,checked:i,added:a,remaining:l,
review:u}=Lr(s,p=>{n=p});n="保存";let c=i?rt(t,o):nt(t);if(c.revision!==o.revision||c.transactions.length!==s.transactions.length||c.inventoryLots.length!==s.inventoryLots.length)
throw Error("verify");if(e){if(n="定期設定",Pr()!==1)throw Error("trigger");t.setProperty("hourly","yes")}let g={at:new Date(Date.now()+324e5).toISOString().slice(0,16).replace(
"T"," "),checked:i,added:a,review:u,remaining:l,count:c.lotteries.length};return t.setProperty("mailStatus",JSON.stringify(g)),"メール確認 "+i+"件・反映 "+a+"件・確認待ち "+
u+"件・予定 "+c.lotteries.length+"件"}catch(s){let o=String(s?.message||""),i=[[/has not been used|not enabled|disabled|accessNotConfigured/i,"API未有効"],[/insufficient|permission|authorization|scope|access denied/i,
"権限"],[/quota|rate limit|too many/i,"回数制限"],[/capacity|too large/i,"容量"],[/decode|byte|base64/i,"本文形式"],[/not a function/i,"実行形式"],[/parameter|arguments|invalid/i,
"引数"],[/not defined/i,"未定義"],[/trigger/i,"実行数"],[/verify|checksum/i,"保存照合"]].find(([a])=>a.test(o))?.[1]||"未分類";return t.setProperty("mailStatus",JSON.
stringify({error:!0,stage:n,code:i})),"メールの同期を完了できませんでした。"+n+" · "+i}finally{r.releaseLock()}}return tn(ti);})();

function doGet(){return Vault_.home()}
function vaultRequest(data){return Vault_.request(data)}
function hourlyLivePocket_(){Vault_.sync(false)}
