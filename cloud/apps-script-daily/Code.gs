var Vault_=(()=>{var Zt=Object.defineProperty;var Er=Object.getOwnPropertyDescriptor;var Or=Object.getOwnPropertyNames;var Nr=Object.prototype.hasOwnProperty;var Ir=(e,t)=>{for(var r in t)Zt(e,r,{get:t[r],enumerable:!0})},Cr=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Or(t))!Nr.call(e,s)&&s!==r&&Zt(e,s,{get:()=>t[s],
enumerable:!(n=Er(t,s))||n.enumerable});return e};var Tr=e=>Cr(Zt({},"__esModule",{value:!0}),e);var In={};Ir(In,{home:()=>En,read:()=>et,request:()=>Nn,save:()=>tt,sync:()=>fr});function De(e){let t=0;for(let r of e){let n=r.codePointAt(0);t+=n<=127?1:n<=2047?2:n<=65535?3:4}return t}var M={byteLength:De};var Ar=[{key:"mimi",test:/買取ミミ|mimi_kaitori/i,account:"mimi_kaitori"},{key:"allium",test:/カードショップアリウム|アリウム|cardshop_allium/i,account:"cardshop\
_allium"},{key:"kuro",test:/トレカショップKURO|カードショップKURO|kuro_tcg/i,account:"kuro_tcg"},{key:"cardrush",test:/カードラッシュ/i,domains:["cardrush-poke\
mon.jp","www.cardrush-pokemon.jp"]},{key:"toretoku",test:/トレトク/i,domains:["kaitori-toretoku.jp","www.kaitori-toretoku.jp"]},{key:"amtaf",test:/AMTAF/i,account:"AMTAF_SHOP"}],
Oe=/希望小売価格|メーカー希望|公式定価|定価|参考小売|retail|msrp|販売価格/i,Lr=new Set(["review","unavailable","expired","superseded","availability_unconf\
irmed","rejected"]),jn=540*60*1e3,Ot=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]+/g,"").trim();function Ee(e){let t=Ot(e).replace(/[-_・]/g,"");
return["あり","有","有り","シュリンク有","シュリンク有り","シュリンクあり","シュリンク付き","シュリンク付"].includes(t)?"shrink":["なし","無",
"無し","シュリンク無","シュリンク無し","シュリンクなし"].includes(t)?"no-shrink":["テープあり","テープ有り","テープ付き","テープ付","テープ有"].
includes(t)?"tape":["テープなし","テープ無し","テープ無"].includes(t)?"no-tape":t}function qr(e){let t=Ot(e);return t.includes("スタートデッキ100")?/白箱|詰め合わせ|カートン|assortment|whitebox/.
test(t)?"starter-deck-100-white-box":"starter-deck-100-retail-single":""}function dt(e){let t=e?.buybackYen??e?.price;return!Number.isSafeInteger(t)||t<=0||e?.buybackYen!=null&&e?.
price!=null&&e.buybackYen!==e.price?null:t}function te(e){let t=String(e.sourceStore||e.source||"");if(Oe.test(t))return null;let r=Ar.find(n=>n.test.test(t));return!r||e.category===
"カード"&&!["cardrush","toretoku"].includes(r.key)?null:r}function Ne(e,t){if(!e||!t||!te({...e,category:t.category})||[e.source,e.sourceStore,e.basis,e.priceBasis,e.priceKind,e.
quoteType].some(a=>Oe.test(String(a||"")))||!e.category||String(e.category)!==String(t.category)||e.lotId&&String(e.lotId)!==String(t.id||""))return!1;let r=Ot(e.productKey||e.product),
n=Ot(t.productKey||t.product);if(!r||!n||r!==n)return!1;let s=qr(t.productKey||t.product);if(s&&e.productIdentity!==s)return!1;let o=Ot(e.unit||e.salesUnit),i={BOX:["box","box単品"],
パック:["pack","パック"],カード:["card","カード"],カートン:["case","carton","カートン"]}[t.category];if(!i||!i.includes(o))return!1;if(e.condition===void 0||e.condition===
null||String(e.condition).trim()===""){if(t.condition)return!1}else if(Ee(e.condition)!==Ee(t.condition))return!1;return dt(e)!==null}function rt(e){if(!e)return null;let t=String(
e),r=/^\d{4}-\d{2}-\d{2}$/.test(t)?Date.parse(t+"T00:00:00+09:00"):Date.parse(t);return Number.isFinite(r)?r:null}function Nt(e,t){let r=String(e.postUrl||e.sourceUrl||"");if(r.length>
2048||/[^\x21-\x7e]|[\\<>"`]|%(?![0-9a-fA-F]{2})/.test(r))return"";let n=/^https:\/\/([a-z0-9.-]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i.exec(r);if(!n)return"";let[,s,o,i="",a=""]=n,c=s.toLowerCase(),
l=o||"/";if(t.account){if(!["x.com","twitter.com","www.x.com","www.twitter.com"].includes(c))return"";let d=/^\/([A-Za-z0-9_]+)\/status\/([0-9]+)\/?$/.exec(l);return!d||d[1].toLowerCase()!==
t.account.toLowerCase()?"":"https://x.com/"+t.account.toLowerCase()+"/status/"+d[2]}return!t.domains?.includes(c)||/(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(l)?"":"https://"+c+l+i+a}
function Pr(e,t,r){if(e.fresh===!1||Lr.has(String(e.status||"").toLowerCase())||String(e.status||"").toLowerCase()!=="verified"||e.quoteType==="pickup_limited"&&e.availabilityConfirmed!==
!0||!Nt(e,t)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(String(e.postedAt||"")))return!1;let s=rt(e.postedAt);if(s===null||s>r+600*1e3)return!1;
let o=rt(e.validUntil);if(e.validUntil){if(o===null)return!1;let i=/^\d{4}-\d{2}-\d{2}$/.test(String(e.validUntil))?o+1440*60*1e3-1:o;if(r>i)return!1}else if(r-s>1440*60*1e3)return!1;
return!0}function It(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r));if(!Number.isFinite(n))return[];let s=new Map;for(let i of Array.isArray(e)?e:[]){if(!Ne(
i,t))continue;let a=te({...i,category:t.category});if(!a||!Nt(i,a)||!["verified","expired","superseded","unavailable"].includes(String(i.status||"").toLowerCase()))continue;let c=String(
i.postedAt||"");!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(c)||rt(c)===null||rt(c)>n+600*1e3||(s.has(a.key)||s.set(a.key,[]),s.get(a.key).push(
{quote:i,shop:a,postedAtMs:rt(c)}))}let o=[];for(let i of s.values()){i.sort((l,d)=>d.postedAtMs-l.postedAtMs);let a=i[0]?.postedAtMs,c=i.filter(l=>l.postedAtMs===a);c.some(l=>dt(l.
quote)!==dt(c[0].quote)||l.quote.status!==c[0].quote.status||Nt(l.quote,l.shop)!==Nt(c[0].quote,c[0].shop))||Pr(c[0].quote,c[0].shop,n)&&o.push(c[0].quote)}return o.sort((i,a)=>dt(
a)-dt(i)||String(a.postedAt).localeCompare(String(i.postedAt)))}function Rt(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r)),s=(Array.isArray(e)?e:[]).filter(
c=>Ne(c,t));if(!s.length||!Number.isFinite(n))return{status:"missing",quote:null,price:null};let o=It(s,t,r);if(o.length)return{status:"current",quote:o[0],price:dt(o[0])};let i=s.
filter(c=>["verified","superseded","expired"].includes(String(c.status||"").toLowerCase())&&!!zt(c)&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(
String(c.postedAt||""))&&rt(c.postedAt)!==null);i.sort((c,l)=>(rt(l.postedAt||l.quotedAt||l.checkedAt)||0)-(rt(c.postedAt||c.quotedAt||c.checkedAt)||0));let a=i[0]||null;return{status:a?
"stale":"missing",quote:a,price:a?dt(a):null}}function zt(e){let t=te(e||{});return t?Nt(e,t):""}function Ie(e){return String(e?.postedAt||e?.quotedAt||e?.checkedAt||"").slice(0,10)}var Te={mimi_kaitori:"買取ミミ",cardshop_allium:"アリウム",amtaf_shop:"AMTAF"},ee=e=>String(e||"").normalize("NFKC").trim(),Kt=e=>ee(e).toLowerCase().replace(/\s+/g,""),Mt=e=>e.
toLocaleString("ja-JP")+"円",Ce=e=>new Date(e+324e5).toISOString().slice(0,19)+"+09:00",Ct=e=>JSON.stringify([Kt(e.productKey||e.product),e.condition,e.sourceStore]),Tt=e=>e.origin===
"daily-box",$r=e=>e==="シュリンクなし"?"なし":e;function Ae(e,t,r=Date.now()){let n=new Map(e.marketQuotes.filter(Tt).map(o=>[Ct(o),o])),s=0;for(let o of t.trim().split(/\r?\n/)){
let i=o.split("|").map(ee),[a,c,l,d,g=""]=i,u=/^https:\/\/x\.com\/(mimi_kaitori|cardshop_allium|AMTAF_SHOP)\/status\/(\d{19})$/i.exec(d);if(!u||!a||a.length>180||i.length>5||!["あり",
"なし","テープ付き","テープなし","未開封","対象外"].includes(c)||!/^\d{1,7}$/.test(l)||+l<1||!["","限定","終了","当日"].includes(g))throw Error("行の形式や出典を確認し\
てください");let f=Math.floor(Number(u[2])/4194304)+1288834974657,h=Ce(f);if(f>r+6e4||r-f>7*864e5)throw Error("投稿日時が対象外です");let w={origin:"daily-box",product:a,
category:"BOX",condition:c,unit:"box",sourceStore:Te[u[1].toLowerCase()],postUrl:d,postedAt:h,price:+l,status:g==="終了"?"unavailable":"verified"};if(g==="限定"&&(w.quoteType="\
pickup_limited"),(g==="当日"||g==="限定")&&(w.validUntil=h.slice(0,10)),/スタートデッキ100/.test(a)){if(/白箱|詰め合わせ|カートン|assortment|whitebox/i.test(a))
throw Error("デッキ単品と外箱を確認してください");w.productIdentity="starter-deck-100-retail-single"}let v=n.get(Ct(w));if(!(v&&v.postedAt>h)){if(v&&v.postedAt===h){
if(JSON.stringify(v)===JSON.stringify(w))continue;if(g!=="終了")throw Error("同時刻の価格が競合しています")}n.set(Ct(w),w),s++}}return s&&(e.marketQuotes=e.marketQuotes.
filter(o=>!Tt(o)).concat([...n.values()].filter(o=>r-Date.parse(o.postedAt)<8*864e5)),e.automation.boxChecked=Ce(r).slice(0,16).replace("T"," ")),s}function Le(e,t,r){let n=new Map,
s=(g,u)=>{let f=$r(g.condition),h=JSON.stringify([Kt(g.productKey||g.product),f]);n.has(h)||n.set(h,{...g,condition:f,quantity:0}),n.get(h).quantity+=u};for(let g of e.inventoryLots)
g.category==="BOX"&&g.quantity>0&&s(g,g.quantity);let o=e.marketQuotes;for(let g of o.filter(Tt))s(g,0);let i=0,a=0,c=0,l=[...n.values()].map(g=>{let u=Rt(o,g,r),f=It(o,g,r);a+=g.quantity,
u.status==="current"&&(i+=g.quantity*u.price,c+=g.quantity);let h=Object.values(Te).map(w=>{let v=f.find(m=>m.sourceStore===w)||o.find(m=>Tt(m)&&Ct(m)===Ct({...g,sourceStore:w}));if(!v||
!Tt(v))return"<div>"+w+"<br>—</div>";let y=f.includes(v)?"":v.status==="unavailable"?"終了":v.quoteType==="pickup_limited"?"限定・除外":"期限外";return"<div>"+w+"<br><b\
>"+Mt(v.price)+'</b><br><a target="_blank" rel="noopener noreferrer" href="'+t(v.postUrl)+'">'+t(v.postedAt.slice(5,10))+"</a> "+y+"</div>"}).join("");return"<article><b>"+t(g.product)+
" · "+t(g.condition||"状態未設定")+"</b><p>"+(g.quantity?g.quantity+"点":"参考のみ")+(u.status==="current"?" · 最高 "+Mt(u.price)+(g.quantity?" · 小計 "+Mt(g.quantity*
u.price):""):" · 評価対象外")+'</p><div class="prices">'+h+"</div></article>"}).join(""),d=e.automation.openingBoxes||e.inventoryLots.length||e.transactions.length?"":'<detai\
ls><summary>初回のみ · BOX現物登録</summary><form id="opening-form"><label>現在庫データ<textarea required rows="5" name="boxes" placeholder="商品名|状態|点数|原価単価|照合元|取得日"></textarea></label><button cl\
ass="btn">現在庫を一度だけ登録</button></form></details>';return'<section class="panel"  id="box-prices"><h2>BOXの参考評価額</h2><strong>'+(c?Mt(i):"未算定")+"</\
strong> · "+c+"/"+a+'点<p class="minor">最終更新 '+t(e.automation.boxChecked||"未更新")+"<br>同じ状態の最高額を資産に反映。通常24時間有効。数量限定・期限外は除外。</p><details><summary>3店舗の買取価格を見る</summary\
>"+l+'<details><summary>価格データを更新</summary><form id="price-form"><label>買取価格データ<textarea name="prices" maxlength="7200" required rows="4" placeholder="商品名|状態|円単価|X投稿URL"></textarea>\
</label><button class="btn">価格を反映</button></form></details></details>'+d+"</section>"}function qe(e,t,r){if(e.automation.openingBoxes||e.inventoryLots.length||e.transactions.
length||e.automation.pending?.length)return 0;let n=new Set,s=t.trim().split(/\r?\n/).map((o,i)=>{let a=o.split("|").map(ee),[c,l,d,g="",u="",f=""]=a;if(g&&!/^\d{1,8}$/.test(g)||u.
length>100||f&&(!/^20\d\d-\d\d-\d\d$/.test(f)||new Date(f).toISOString().slice(0,10)!==f||f>r))throw Error("invalid source");let h=u?"ref:"+Kt(u):JSON.stringify([Kt(c),l]);if(a.length<
3||a.length>6||!c||c.length>160||n.has(h)||!["あり","なし","未開封","テープ付き","テープなし","対象外"].includes(l)||!/^\d{1,4}$/.test(d)||!+d)throw Error("inva\
lid opening");return n.add(h),{id:"opening-box-"+i,category:"BOX",product:c,productKey:c,quantity:+d,condition:l,unitCost:g?+g:null,openingRef:u,acquiredAt:f,source:"owner-opening"}});
return e.inventoryLots=s,e.automation.openingBoxes={date:r},e.revision++,s.reduce((o,i)=>o+i.quantity,0)}var jr=new Set(["BOX","パック","カード"]),Br=new Set(["あり","なし","テープ付き","テープなし","シュリンクなし","対象外","未開封",""]);var Rr=e=>Number(e?.quantity)||0;function re(){return{schemaVersion:2,revision:0,lastMutationId:"",transactions:[],inventoryLots:[],lotteries:[],marketQuotes:[],auditLog:[],automation:{health:{}}}}function ft(e){if(!e||e.schemaVersion!==2)throw new Error("schemaVersion=2 が必要です");(!e.automation||typeof e.automation!="object")&&(e.automation={health:{}});for(let n of[
"transactions","inventoryLots","lotteries","marketQuotes","auditLog"])if(!Array.isArray(e[n]))throw new Error(n+" が配列ではありません");let t=new Set,r=new Set;for(let n of e.
transactions){if(!n.id||t.has(n.id))throw new Error("transactionId が重複または未設定です");t.add(n.id)}for(let n of e.inventoryLots){if(!n.id||r.has(n.id))throw new Error(
"inventory lot id が重複または未設定です");if(r.add(n.id),Rr(n)<=0)throw new Error("在庫数量は正数のみです");if(!jr.has(n.category))throw new Error("在庫カテゴリが不正\
です");if(n.category==="BOX"&&!Br.has(String(n.condition||"")))throw new Error("BOX condition が不正です")}return!0}var zr="owner-chat-researched-single-buyback-v1";function Mr(e){if(!/^\d{4}-\d{2}-\d{2}$/.test(e))return NaN;let t=Date.parse(e+"T00:00:00+09:00");return Number.isFinite(t)&&new Date(
t+9*36e5).toISOString().slice(0,10)===e?t:NaN}function Pe(e,t,r=new Date){if(t?.category!=="カード"||!Array.isArray(e)||!(r instanceof Date)||Number.isNaN(r.getTime()))return[];
let n=e.filter(s=>{if(s.quoteBasis!==zr||s.status!=="review"||s.evidenceVerified!==!1||s.postUrl!==""||s.lotId!==t.id||s.category!=="カード"||String(s.condition||"")!==String(t.
condition||"")||String(s.productKey||"")!==String(t.productKey||t.product||"")||!Number.isSafeInteger(s.price)||s.price<=0)return!1;let o=Mr(String(s.reportedDate||""));return Number.
isFinite(o)&&r.getTime()>=o&&r.getTime()-o<=7*864e5});return n.length?(n.sort((s,o)=>String(o.reportedDate).localeCompare(String(s.reportedDate))),n.filter(s=>s.reportedDate===n[0].
reportedDate)):[]}var $e=typeof Intl=="object"?new Intl.NumberFormat("ja-JP",{style:"currency",currency:"JPY",maximumFractionDigits:0}):null;function S(e){return String(e??"").replace(/[&<>"']/g,t=>({
"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function B(e){let t=Number(e);return Number.isFinite(t)?t:0}function W(e){return e!==""&&e!==null&&e!==void 0&&Number.
isFinite(Number(e))}function J(e){if($e)return $e.format(B(e));let t=B(e);return(t<0?"-":"")+"￥"+String(Math.round(Math.abs(t))).replace(/\B(?=(\d{3})+(?!\d))/g,",")}function je(e){
let t=String(e||"").slice(0,10);return/^\d{4}-\d{2}-\d{2}$/.test(t)?t:""}function ne(e){return["BOX","パック","カード"].includes(e.category)?e.category:"その他"}var At="結果\
発表",Kr=/^20\d{2}-(0[1-9]|1[0-2])$/,Ut=new Set(["当選","落選","購入済"]);function G(e){let t=String(e||"");if(!/^20\d{2}-\d{2}-\d{2}$/.test(t))return"";let r=new Date(t+"\
T00:00:00Z");return Number.isFinite(+r)&&r.toISOString().slice(0,10)===t?t:""}function Ur(e){let t=[];for(let r of e){if(!r||typeof r!="object")continue;let n=String(r.title||r.product||
"品名未登録"),s=String(r.store||"").trim(),o=String(r.status||"").trim(),i=G(r.resultDate),a=Array.isArray(r.resultDates)?r.resultDates.map(h=>G(typeof h=="string"?h:h?.date)):
[],c=i&&Ut.has(o)?[i]:[...new Set([i,...a].filter(Boolean))].sort(),l=G(r.deadline);l&&t.push({date:l,kind:"応募締切",label:n,store:s,status:o});let d=r.receiptStatus==="受取済み"&&
o!=="落選",g=d?G(r.receivedDate):"",u=o==="落選"||d?"":G(r.receiveDeadline),f=c[c.length-1];for(let h of c)t.push({date:h,kind:At,label:n,store:s,status:o,pickupDeadline:h===f?
u:"",received:d,receivedDate:g,...r.source==="livepocket"&&r.receiptStatus==="未受取"?{pickupId:r.id}:{},source:r.source,purchaseDeadline:o!=="落選"&&!d?G(r.purchaseDeadline):
"",announcementEnd:o==="応募済"||r.source==="livepocket"?G(r.resultDateEnd):"",announcementOpenEnded:(o==="応募済"||r.source==="livepocket")&&r.resultDateOpenEnded==="yes",saleStart:o!==
"落選"&&!d?G(r.saleStart):"",saleEnd:o!=="落選"&&!d?G(r.saleEnd):""});u&&r.source!=="livepocket"&&!c.length&&t.push({date:u,kind:"受取期限（発表日未登録）",label:n,
store:s,status:o})}return t.sort((r,n)=>r.date.localeCompare(n.date)||r.kind.localeCompare(n.kind))}var _r=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{12,200}\/(?:exec|dev)$/;
function Fr(e){return typeof e=="string"&&_r.test(e)}function Lt(e,t,r="",n="calendar"){return e+"?view=calendar&amp;month="+S(t)+(r?"&amp;date="+S(r):"")+"#"+n}function Xr(e,t,r,n,s,o){
let a=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(e)?e:r.slice(0,7),[c,l]=a.split("-").map(Number),g=new Date(Date.UTC(c,l-1,1)).getUTCDay(),u=new Date(Date.UTC(c,l,0)).getUTCDate(),f=new Map;
for(let b of t)f.set(b.date,(f.get(b.date)||0)+1);let h=[];for(let b=0;b<Math.ceil((g+u)/7)*7;b++){let y=b-g+1;if(y<1||y>u){h.push('<span class="day muted"></span>');continue}let m=a+
"-"+String(y).padStart(2,"0"),k=f.get(m)||0,E=t.filter(I=>I.date===m&&I.kind===At),C=["当選","落選"].map(I=>{let A=E.filter(D=>D.status===I).length;return A?'<b class="day-resu\
lt" data-result="'+I+'">'+(k===1?I:I[0]+A)+"</b>":""}).join(""),N=m.replace(/-/g,"/")+(k?" 予定"+k+"件":" 予定なし");h.push('<a class="day'+(r===m?" is-today":"")+(n===m?" i\
s-selected":"")+'" href="'+Lt(s,a,m,"event-list")+'"'+o+' aria-label="'+S(N)+'"'+(n===m?' aria-current="date"':"")+"><span>"+y+"</span>"+(k?"<small>"+(k>9?"9+":k)+"件</small>":"")+
C+"</a>")}let w=new Date(Date.UTC(c,l-2,1)).toISOString().slice(0,7),v=new Date(Date.UTC(c,l,1)).toISOString().slice(0,7);return'<div class="calendar-head"><a aria-label="前月" href=\
"'+Lt(s,w)+'"'+o+">‹</a><strong>"+S(c)+"年"+S(l)+'月</strong><a aria-label="翌月" href="'+Lt(s,v)+'"'+o+'>›</a></div><div class="calendar-grid">'+["日","月","火","水","\
木","金","土"].map((b,y)=>'<span class="weekday w'+y+'">'+b+"</span>").join("")+h.join("")+"</div>"}function Yr(e,t,r=[],n=[]){let s=B(e.quantity),o=ne(e),i=String(e.product||e.
productKey||"商品名未設定"),a=/スタートデッキ100/.test(i)&&!/白箱|詰め合わせ|カートン/i.test(i)?i+"（単品パッケージ）":i,c=t.status==="current",d=n.
reduce((m,k)=>!m||k.price>m.price?k:m,null)?.price??null,g=c?J(t.price)+"（出典確認済み）":d!==null?J(d)+"（参考価格）":"買取相場未取得",u=c&&t.quote?String(t.
quote.sourceStore||t.quote.source||""):"",f=c?Ie(t.quote):"",h=c?zt(t.quote):"",w=c?"出典確認済みの買取価格":d!==null?"参考価格・出典未確認（買取保証なし）":
"買取相場確認待ち",v=u?" · "+S(u)+(f?" ("+S(f)+")":""):"",b=h?' <a class="quote-link" href="'+S(h)+'" target="_blank" rel="noopener noreferrer">元投稿</a>':"",y=r.length?
'<div class="shop-offers" aria-label="店舗別の有効な参考買取価格">'+r.slice(0,4).map(m=>{let k=zt(m),E=S(m.sourceStore||m.source||"店舗"),C=S(J(m.buybackYen??m.price)),
N=k?' <a href="'+S(k)+'" target="_blank" rel="noopener noreferrer">出典</a>':"";return'<span class="shop-offer">'+E+" "+C+N+"</span>"}).join("")+"</div>":"";return'<div class="st\
ock-row"><div class="stock-main"><div class="stock-name">'+S(a)+'</div><div class="stock-meta"><span class="pill">'+S(o)+"</span>"+(e.condition?"<span>"+S(e.condition)+"</span>":"")+
(e.set?"<span>"+S(e.set)+"</span>":"")+(e.acquiredAt?"<span>"+S(je(e.acquiredAt))+"</span>":"")+"</div>"+y+'</div><div class="stock-money"><b>'+S(s)+"点</b><span>"+S(g)+" / 点</spa\
n><small>"+w+v+b+(W(e.unitCost)?" · 原価 "+S(J(e.unitCost)):" · 原価未設定")+"</small></div></div>"}function Be(e,t,r="",n=new Date,s="all",o="",{reporting:i=!1,calendarOnly:a=!1,
selectedDate:c="",webAppUrl:l=""}={}){if(l&&!Fr(l))throw new Error("invalid scratch web app URL");let d=l?S(l):"/app",g=l?' target="_top"':"",u=l?"非公開試作 · 模擬データのみ":
"Toreca Vault staging";if(!e||Number(e.schemaVersion)!==2)throw new Error("invalid snapshot");let f=Array.isArray(e.inventoryLots)?e.inventoryLots.filter(p=>B(p?.quantity)>0):[],h=Array.
isArray(e.transactions)?e.transactions:[],w=Array.isArray(e.lotteries)?e.lotteries:[],v=Array.isArray(e.marketQuotes)?e.marketQuotes:[],b=0,y=0,m=0,k=0,E=0,C=0,N=0,I=0,A=0,D=0,L=0,
T=0,P=new Map,$={BOX:0,パック:0,カード:0},V=new Map,at=new Map;for(let p of f){let O=B(p.quantity),q=ne(p);$[q]=($[q]||0)+O,W(p.unitCost)?b+=B(p.unitCost)*O:A+=O;let K=Rt(v,p,
n);V.set(p,K),at.set(p,It(v,p,n));let X=Pe(v,p,n);P.set(p,X);let Y=X.length?Math.max(...X.map(Et=>Et.price)):null;Y!==null&&(L+=Y*O,T+=O);let H=null;K.status==="current"?(H=K.price,
y+=K.price*O,m+=K.price*O,k+=O):Y!==null?(H=Y,y+=H*O):I+=O,H!==null&&(N+=O,W(p.unitCost)&&(E+=H*O,C+=B(p.unitCost)*O,D+=O))}let ct=h.filter(p=>p.type==="sale"),F=p=>W(p.acquisitionCost)&&
W(p.fee)&&W(p.price),Yt=ct.filter(F),gr=ct.reduce((p,O)=>p+(W(O.total)?B(O.total):B(O.price)*B(O.quantity)),0),yr=Yt.reduce((p,O)=>p+B(O.price)*B(O.quantity)-B(O.fee)-B(O.acquisitionCost),
0),Dt=f.reduce((p,O)=>p+B(O.quantity),0),hr=N<Dt,ht=new Date(n.getTime()+9*36e5).toISOString().slice(0,10),Jt=G(c),lt=Kr.test(r)?r:Jt.slice(0,7)||ht.slice(0,7),ut=Jt.startsWith(lt+
"-")?Jt:"",Vt=Ur(w).filter(p=>p.date.startsWith(lt+"-")),ue=ut?Vt.filter(p=>p.date===ut):Vt,pe=["all","purchase","sale","opening","inventory-count"],mt=pe.includes(s)?s:"all",de=[...h].
sort((p,O)=>String(O.date||"").localeCompare(String(p.date||""))||String(O.id||"").localeCompare(String(p.id||""))),Ht=mt==="all"?de.slice(0,12):de.filter(p=>p.type===mt),Wt=Object.
fromEntries(pe.map(p=>[p,p==="all"?h.length:h.filter(O=>O.type===p).length])),mr='<nav class="history-filters" aria-label="取引履歴の絞り込み">'+[["all","すべて"],["pur\
chase","購入"],["sale","売却"],["opening","開封"],["inventory-count","棚卸"]].map(([p,O])=>'<a class="history-filter'+(mt===p?" selected":"")+'" href="'+d+"?month="+lt+(l?"\
&amp;type=":"&type=")+p+'#history"'+g+(mt===p?' aria-current="page"':"")+">"+O+" "+Wt[p]+"</a>").join("")+"</nav>",vr=mt==="all"?Wt.all+"件中 直近"+Ht.length+"件":Wt[mt]+"件すべて",
pt=(p,O,q)=>'<div class="metric"><div>'+S(p)+"</div><strong>"+S(O)+"</strong><small>"+S(q)+"</small></div>",fe=[...f].sort((p,O)=>String(O.acquiredAt||"").localeCompare(String(p.acquiredAt||
""))),ge=[["BOX","BOX"],["パック","パック"],["カード","カード"]].map(([p,O])=>{let q=fe.filter(X=>ne(X)===p),K=q.reduce((X,Y)=>X+B(Y.quantity),0);return{key:p,label:O,items:q,
amount:K}}),br='<nav class="stock-filters" aria-label="在庫カテゴリー">'+ge.map(p=>'<a href="#stock-'+(p.key==="BOX"?"box":p.key==="パック"?"pack":"card")+'" class="stock\
-filter">'+S(p.label)+" "+S(p.amount)+"点</a>").join("")+"</nav>",wr=p=>{let O=new Map;for(let q of p){let K=String(q.product||q.productKey||"商品名未設定"),X=String(q.condition||
"").replace(/^シュリンク/,""),Y=JSON.stringify([K.normalize("NFKC").toLowerCase().replace(/\s+/g,""),X,q.set||""]),H=O.get(Y)||{product:K,condition:X,set:q.set,quantity:0};H.quantity+=
B(q.quantity),O.set(Y,H)}return"<details><summary>世帯合計（商品・状態別）</summary>"+[...O.values()].map(q=>"<p>"+S([q.product,q.set,q.condition].filter(Boolean).join(
" · "))+"　<strong>"+S(q.quantity)+"点</strong></p>").join("")+"</details>"},Sr=ge.map(p=>'<section class="stock-category" id="stock-'+(p.key==="BOX"?"box":p.key==="パック"?"\
pack":"card")+'"><h3>'+S(p.label)+"<small>"+S(p.amount)+"点 · "+S(p.items.length)+"ロット</small></h3>"+(p.items.length?wr(p.items)+p.items.map(q=>Yr(q,V.get(q),at.get(q),P.get(
q))).join(""):'<p class="empty">このカテゴリーの在庫はありません。</p>')+"</section>").join(""),ye=(p,O)=>i&&O==="当選"&&/^livepocket-[a-f0-9]{64}$/.test(p)?'<sm\
all><a href="/app/report?pickup='+p+'">受取を報告 · '+p.slice(-6)+"</a></small>":"",he=p=>{let q=p.kind===At?p.received?"受取済み"+(p.receivedDate?" "+p.receivedDate.replace(
/-/g,"/"):"（日付未確認）"):Ut.has(p.status)?p.status:p.status==="応募前"?"応募前":p.source==="livepocket"?"応募済・結果未確認":p.date>=ht?"発表予定":"結果未\
確認":"";return'<div class="event"><time class="event-date" datetime="'+S(p.date)+'">'+S(p.date.slice(5).replace("-","/"))+'</time><span class="event-kind">'+S(p.kind)+'</span><s\
pan class="event-description">'+S(p.label)+"<small>"+S(p.store||"店舗未登録")+"</small>"+(q?'<small data-result="'+S(p.status)+'" class="event-status">'+(p.received&&p.status===
"当選"?"当選 · ":"")+S(q)+"</small>":"")+(p.announcementEnd||p.announcementOpenEnded?"<small>発表期間 "+S(p.date.slice(5).replace("-","/"))+"〜"+(p.announcementEnd?S(p.announcementEnd.
slice(5).replace("-","/")):"（終了日未定）")+"</small>":"")+(p.saleStart&&p.saleEnd?"<small>"+(p.status==="当選"?"販売期間 ":"当選時の販売期間 ")+S(p.saleStart.
slice(5).replace("-","/"))+(p.saleStart!==p.saleEnd?"〜"+S(p.saleEnd.slice(5).replace("-","/")):"")+"</small>":"")+(p.purchaseDeadline?"<small>購入期限 "+S(p.purchaseDeadline)+
"</small>":"")+(p.pickupDeadline?'<small class="event-pickup">'+(Ut.has(p.status)?"受取期限 ":"当選時の受取期限 ")+'<time datetime="'+S(p.pickupDeadline)+'">'+S(p.pickupDeadline.
replace(/-/g,"/"))+"</time></small>":"")+ye(p.pickupId,p.status)+"</span></div>"},Gt=ue.filter(p=>p.kind===At),me=ue.filter(p=>p.kind!==At),ve=p=>(p.date>=ht||p.announcementEnd>=ht||
p.announcementOpenEnded)&&!Ut.has(p.status)&&p.status!=="応募前",be=ut?[]:w.filter(p=>p.source==="livepocket"&&!G(p.resultDate)),xr=Gt.filter(ve),kr=Gt.filter(p=>!ve(p)),we=(p,O)=>O.
length?'<h4 class="event-group">'+S(p)+"</h4>"+O.map(he).join(""):"",Se='<section class="panel" id="calendar"><div class="panel-top"><h2>予定カレンダー</h2><span class="minor">発表日・受取期限</s\
pan></div>'+Xr(lt,Vt,ht,ut,d,g)+'<div id="event-list" class="event-list"><h2>'+S(ut?ut.replace(/-/g,"/"):lt)+" の予定</h2>"+(ut?'<a class="minor calendar-all" href="'+Lt(d,lt,"",
"event-list")+'"'+g+">月全体の予定を見る</a>":"")+"<h3>抽選結果の発表日</h3>"+(Gt.length?we("これから発表",xr)+we("結果確認・過去の発表",kr):'<p cl\
ass="empty">発表日が登録された抽選はありません。</p>')+(be.length?'<h4 class="event-group">発表日未定</h4>'+be.map(p=>'<p class="event-description">'+S(p.title)+
"<small>"+S(p.store)+'</small><small data-result="'+S(p.status)+'" class="event-status">'+S(p.status)+(p.announcementHint?" · "+S(p.announcementHint):"")+"</small>"+(p.receiptStatus===
"受取済み"?"<small>受取済み "+S(p.receivedDate)+"</small>":p.source==="livepocket"&&p.receiptStatus==="未受取"?ye(p.id,p.status):"")+(p.notifiedDate?"<small>結果通知 "+
S(p.notifiedDate)+"</small>":"")+(p.status==="落選"||p.receiptStatus==="受取済み"?"":(p.saleStart?"<small>販売期間 "+S(p.saleStart)+"〜"+S(p.saleEnd)+"</small>":"")+(p.purchaseDeadline?
"<small>購入期限 "+S(p.purchaseDeadline)+"</small>":"")+(p.receiveDeadline?"<small>受取期限 "+S(p.receiveDeadline)+"</small>":""))+"</p>").join(""):"")+'<h3 class="other-ev\
ents">応募締切・発表日未登録の受取期限</h3>'+(me.length?me.map(he).join(""):'<p class="empty">登録された締切・期限はありません。</p>')+"</div></sec\
tion>",Dr=Ht.length?Ht.map(p=>{let O=Array.isArray(p.breakdown)?p.breakdown.slice(0,8).map(Y=>{let H=String(Y?.product||"").trim(),Et=Number(Y?.amountYen);return H&&Number.isSafeInteger(
Et)&&Et>=0?H+" "+J(Et):""}).filter(Boolean).join(" · "):"",q=p.type==="condition-change"?"シュリンク除去（未開封）":p.type==="sale"?"売却":p.type==="purchase"?"購入":
p.type==="opening"?"開封":"棚卸",K=p.type==="inventory-count"||p.type==="condition-change"?null:p.type==="sale"?B(p.price)*B(p.quantity)-B(p.fee):W(p.total)?B(p.total):W(p.price)?
B(p.price)*B(p.quantity):null,X=p.type==="sale"&&F(p)?K-B(p.acquisitionCost):null;return'<div class="history-row"><div><b>'+S(p.product||p.productKey||"取引")+"</b><small>"+S(je(
p.date)||"日付未設定")+" · "+S(p.store||"")+"</small>"+(O?"<small>内訳: "+S(O)+"</small>":"")+'</div><div class="history-money"><span class="'+(p.type==="sale"?"positive":"")+
'">'+S(q)+(K===null?"":" · "+S(J(K)))+"</span>"+(X!==null?"<small>確定利益 "+S(J(X))+"</small>":p.type==="sale"?"<small>"+(W(p.acquisitionCost)?"":"原価未確認 ")+(W(p.fee)?
"":"費用未確認（売上額）")+"</small>":p.type==="purchase"&&K===null?"<small>原価未確認</small>":"")+"</div></div>"}).join(""):'<p class="empty">この種別の取引記録はありません。</p>',
xe=typeof o=="string"&&/^[A-Za-z0-9_-]{20,120}$/.test(o)?o:"",Qt=xe?"https://docs.google.com/document/d/"+xe:"",ke=Qt?'<section class="panel" id="handover"><div class="panel-top"><\
h2>引き継ぎ</h2><span class="minor">Chat / Work 共通</span></div><p class="meta">共通正本はGoogle Docsに保存されています。更新後は、リンクを開くかダウンロードするとその時点の内容を取得できます。</p><div class="handover-actions"><a class=\
"btn" href="'+Qt+'/edit" target="_blank" rel="noopener noreferrer">最新版を開く</a><a class="btn" href="'+Qt+'/export?format=txt" target="_blank" rel="noopener noreferrer">引き\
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
<main id="top">${a?Se:`<section class="intro"><div class="kicker">ASSET DASHBOARD</div><h1>資産ダッシュボード</h1>
<p class="meta">更新 ${S(ht)} · V2 revision ${S(t)}</p></section>
<div class="metrics">
${pt("在庫の参考評価額",N?J(y):"未算定",N+"/"+Dt+"点の参考価格を合算（未確認の参考価格を含む）"+(hr?"・一部未取得":""))}
${pt("在庫原価",Dt&&A===Dt?"未確認":J(b),A?"原価不明 "+A+"点":"既知の取得原価合計")}
${pt("参考評価差額",D?J(E-C):"未算定","在庫の参考価格と原価を比較（原価不明・相場未取得分は除外）")}
${pt("確定売却益",ct.length&&!Yt.length?"未確定":J(yr),Yt.length+"/"+ct.length+"件の原価・費用確認済み売却")}
${pt("売上合計",J(gr),"費用控除前 · "+ct.length+"件")}
${pt("保有点数",Dt+"点","BOX "+$.BOX+" / パック "+$.パック+" / カード "+$.カード)}
${pt("相場未取得",I+"点","古い買取提示額も未取得に含む")}
</div>
<div class="warning">${l?"この試作には模擬データだけを表示しています。":"この画面は新アプリのステージング環境です。本番V2とは独立しており、表示値はステージングの保存データに基づきます。在庫の参考評価には、出典確認済み価格と未確認の参考価格が\
含まれます。いずれも売却保証額ではありません。定価・購入原価は買取価格に代用していません。価格のない商品がある場合は総資産額ではありません。"}\
</div>
<section class="panel" id="inventory"><div class="panel-top"><h2>在庫一覧</h2><span class="minor">${f.length}ロット</span></div>
${fe.length?br+Sr:'<p class="empty">在庫がありません。</p>'}
</section>
${Se}
<section class="panel" id="history"><div class="panel-top"><h2>取引履歴</h2><span class="minor">${vr}</span></div>${mr}${Dr}</section>
${ke}`}
<footer>${i?'<a href="/app/report">購入・受取・開封・売却を報告</a>':"読み取り専用 · "+u+" · データの登録・修正はできません"}</footer>
</main>
<nav class="bottom" aria-label="ページ内メニュー"><a href="${a||l?d:""}#top"${g}><span>⌂</span>資産</a><a href="${a||l?d:""}#inventory"${g}><span>▤</span>在庫</a><a href=\
"${Lt(d,lt)}"${g}><span>▦</span>予定</a><a href="${a||l?d:""}#history"${g}><span>↗</span>履歴</a>${ke&&!a?'<a href="#handover"><span>☷</span>引継ぎ</a>':""}</nav></bod\
y></html>`}var Jr=/^[A-Za-z0-9._:-]{1,120}$/;function Re(e){let t=e?.sourcePurchaseRequestId,r=e?.sourcePurchaseRequestIds;if(t==null&&r==null)return[];if(t!=null&&r!=null)throw new TypeError("pack opening must use one source\
 selector");let n=r??[t];if(!Array.isArray(n)||n.length<1||n.length>20||n.some(s=>typeof s!="string"||!Jr.test(s)))throw new TypeError("pack opening source IDs are invalid");if(new Set(
n).size!==n.length)throw new TypeError("pack opening source IDs are duplicated");if(n.includes(e.requestId))throw new TypeError("pack opening cannot reference itself");return n}var _t=new Set(["BOX","パック","カード"]),Vr=new Set(["応募前","応募済","当選","落選","購入済"]),j=e=>typeof structuredClone=="function"?structuredClone(e):JSON.
parse(JSON.stringify(e)),U=e=>Number(e?.quantity)||0,x=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]/g,""),it=e=>{let t=String(e||"");if(!/^\d{4}-\d{2}-\d{2}$/.
test(t))return!1;let r=new Date(`${t}T00:00:00.000Z`);return!Number.isNaN(r.valueOf())&&r.toISOString().slice(0,10)===t};function Hr(e){let t=String(e?.requestId||"").trim();if(!/^[A-Za-z0-9._:-]{1,120}$/.
test(t))throw new TypeError("requestId is missing or invalid");let r=String(e?.type||""),n=`chat:${r}:${t}`;return{requestId:t,type:r,mutationId:n}}function gt(e,t){return e.transactions.
some(r=>String(r.id||"")===t)}function _(e,t,r=[]){return e.revision=Number(e.revision||0)+1,e.lastMutationId=t,e.auditLog.push({mutationId:t,transactionIds:r,revision:e.revision}),
ft(e),e}function ot(e,t){return e.lastMutationId===t||e.auditLog.some(r=>r.mutationId===t)}function Wr(e){if(ft(j(e)),!Array.isArray(e.transactions)||!Array.isArray(e.inventoryLots)||
!Array.isArray(e.lotteries))throw new TypeError("V2 collections are not initialized")}function Ft(e,t,r){if(t.reduce((a,c)=>a+U(c),0)<r)throw new Error("insufficient inventory");t.
sort((a,c)=>String(a.acquiredAt||"").localeCompare(String(c.acquiredAt||""))||String(a.id||"").localeCompare(String(c.id||"")));let s=r,o=0,i=!1;for(let a of t){if(!s)break;let c=Math.
min(U(a),s),l=a.unitCost;l==null||l===""||!Number.isFinite(Number(l))?i=!0:o+=c*Number(l),a.quantity=U(a)-c,s-=c}return e.inventoryLots=e.inventoryLots.filter(a=>U(a)>0),i?null:o}function R(e,t="\
date"){let r=String(e[t]||"");if(!it(r))throw new TypeError(`${t} must be a valid YYYY-MM-DD date`);return r}function Ue(e,t,r,n,s){let o=String(t.product||"").trim(),i=String(t.category||
"").trim(),a=String(t.condition||"").trim(),c=String(t.store||"").trim(),l=R(t),d=Number(t.quantity),g=t.unitCost??t.price,u=g==null||String(g).trim()===""?null:Number(g),f=String(
t.openingBoxProduct||"").trim(),h=String(t.cardSet||t.cardCode||"").trim();if(!o||!_t.has(i)||!Number.isSafeInteger(d)||d<=0)throw new TypeError("invalid purchase fields");if(u===null?
t.costUnknown!==!0:!Number.isFinite(u)||u<0)throw new TypeError("purchase unitCost must be explicit and non-negative");if(f&&(i!=="カード"||d!==1||!h))throw new TypeError("opene\
d-box card fields are incomplete");if(f&&u!==0)throw new TypeError("a single acquired from an opened box must have zero cost");let w=`chat-purchase-${r}`,v=`chat-opening-${r}`,b=`${w}\
-lot`,y=gt(e,w),m=gt(e,v),k=e.inventoryLots.some(P=>String(P.id||"")===b);if(y||k||f&&m){if(y&&k&&(f?m:!m)&&ot(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("pa\
rtial duplicate purchase detected; manual review required")}let E=j(e),C=[],N="chat",I="",A=u;if(f){let P=x(f),$=E.inventoryLots.filter(F=>F.category==="BOX"&&U(F)>0&&x(F.productKey||
F.product)===P),V=String(t.openingBoxPurchaseRequestId||"").trim();V&&($=$.filter(F=>String(F.requestId||"")===V));let at=String(t.openingBoxCondition||"").trim();if(at&&($=$.filter(
F=>String(F.condition||"")===at)),!$.length)throw new Error("opened box inventory was not found");if(!at&&new Set($.map(F=>String(F.condition||""))).size>1)throw new Error("box con\
dition is ambiguous");let ct=Ft(E,$,1);E.transactions.push({id:v,type:"opening",product:f,productKey:f,category:"BOX",condition:at||String($[0]?.condition||""),quantity:1,price:0,total:0,
date:l,source:"chat",requestId:r,memo:`BOX開封｜${f}`,acquisitionCost:ct}),C.push(v),N="opening",I=`開封獲得｜${f}`,A=0}let D=A===null?null:A*d,L={id:w,type:"purchase",product:o,
productKey:o,category:i,condition:a,set:i==="カード"?h:"",quantity:d,price:A,total:D,date:l,store:c,source:N,requestId:r,memo:I},T={id:b,product:o,productKey:o,category:i,condition:a,
set:i==="カード"?h:"",quantity:d,unitCost:A,acquiredAt:l,store:c,source:N,sourceTransactionId:w,requestId:r,memo:I};if(Object.hasOwn(t,"pickupId")){let P=E.lotteries.filter(V=>V.
id===t.pickupId),$=P[0];if(!/^mobile:[a-f0-9]{64}$/.test(r)||!/^livepocket-[a-f0-9]{64}$/.test(t.pickupId)||P.length!==1||$.source!=="livepocket"||$.status!=="当選"||$.receiptStatus!==
"未受取"||x($.title)!==x(o)||x($.store)!==x(c)||f||t.separateReport||$.notifiedDate&&l<$.notifiedDate||l>new Date(s+324e5).toISOString().slice(0,10))throw Object.assign(new TypeError(
"invalid pickup target"),{reasonCode:"pickup-match"});Object.assign($,{status:"購入済",receiptStatus:"受取済み",receivedDate:l,updatedAt:new Date(s).toISOString()}),L.pickupId=
$.id}return E.transactions.push(L),E.inventoryLots.push(T),C.push(w),_(E,n,C),{state:E,duplicate:!1,mutationId:n,transactionIds:C}}function ze(e,t){let r=t.map(n=>[x(n.productKey||
n.product),Number(n.quantity)]).sort((n,s)=>n[0].localeCompare(s[0],"ja"));return JSON.stringify([e,r])}function Gr(e,t,r,n){let s=R(t);if(!Array.isArray(t.counts)||t.counts.length<
1||t.counts.length>100)throw new TypeError("inventory count must contain 1 to 100 products");let o=t.counts.map(u=>{let f=String(u?.product||"").trim(),h=String(u?.category||"パック").
trim(),w=Number(u?.quantity);if(!f||f.length>180||h!=="パック"||!Number.isSafeInteger(w)||w<0)throw new TypeError("inventory counts require a product, category パック, and a non-ne\
gative integer");return{product:f,productKey:x(f),category:h,quantity:w}});if(new Set(o.map(u=>u.productKey)).size!==o.length)throw new TypeError("inventory count contains duplicat\
e product names");let i=ze(s,o),a=e.transactions.find(u=>u.type==="inventory-count"&&String(u.date||"")===s&&Array.isArray(u.counts)&&ze(s,u.counts)===i);if(a)return{state:j(e),duplicate:!0,
mutationId:n,transactionIds:[a.id]};let c=`chat-inventory-count-${r}`;if(gt(e,c)||e.inventoryLots.some(u=>String(u.id||"").startsWith(`${c}-lot-`)))throw new Error("partial duplica\
te inventory count detected; manual review required");let l=j(e),d=[];o.forEach((u,f)=>{let h=l.inventoryLots.filter(b=>b.category==="パック"&&x(b.productKey||b.product)===u.productKey),
w=h.reduce((b,y)=>b+U(y),0),v=Math.abs(u.quantity-w);if(u.quantity<w){let b=[...h].sort((y,m)=>{let k=E=>E.unitCost!==null&&E.unitCost!==void 0&&E.unitCost!==""&&Number.isFinite(Number(
E.unitCost));return Number(k(y))-Number(k(m))||String(m.acquiredAt||"").localeCompare(String(y.acquiredAt||""))||String(m.id||"").localeCompare(String(y.id||""))});for(let y of b){
if(!v)break;let m=Math.min(U(y),v);y.quantity=U(y)-m,v-=m}l.inventoryLots=l.inventoryLots.filter(y=>U(y)>0)}else u.quantity>w&&l.inventoryLots.push({id:`${c}-lot-${f+1}`,product:u.
product,productKey:u.productKey,category:"パック",condition:"未開封",quantity:u.quantity-w,unitCost:null,acquiredAt:s,store:"現物棚卸",source:"owner-inventory-count",requestId:r,
memo:"オーナー報告の現物数で補正。取得原価は未確認。"});d.push({product:u.product,productKey:u.productKey,category:"パック",quantity:u.quantity,beforeQuantity:w,
delta:u.quantity-w})});let g=o.reduce((u,f)=>u+f.quantity,0);return l.transactions.push({id:c,type:"inventory-count",product:"現物棚卸",productKey:"現物棚卸",category:"パック",
condition:"未開封",quantity:g,price:null,total:null,date:s,store:"現物棚卸",source:"owner-report",requestId:r,counts:d,memo:String(t.memo||"オーナー報告を優先した現物数の確定。数量は報告数に合わせ、原価は推\
測しない。")}),_(l,n,[c]),{state:l,duplicate:!1,mutationId:n,transactionIds:[c]}}function Qr(e,t,r,n){let s=String(t.product||"").trim(),o=String(t.category||"").normalize("NF\
KC").trim(),i=o.toUpperCase()==="PACK"?"パック":o,a=String(t.condition||"").trim(),c=String(t.store||t.soldTo||"").trim(),l=R(t),d=Number(t.quantity),g=Number(t.unitPrice??t.price),
u=t.fee==null||String(t.fee).trim()===""?null:Number(t.fee);if(!s||!c||!_t.has(i)||!Number.isSafeInteger(d)||d<=0||!Number.isFinite(g)||g<=0||u!==null&&(!Number.isFinite(u)||u<0))throw new TypeError(
"invalid sale fields");let f=`chat-sale-${r}`;if(gt(e,f)){if(ot(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("sale ID exists without its mutation record; manua\
l review required")}let h=x(s),w=e.inventoryLots.filter(N=>U(N)>0&&N.category===i&&x(N.productKey||N.product)===h),v=N=>i==="BOX"?String(N||"").replace(/^シュリンク/,""):String(
N||""),b=w.filter(N=>(!a||v(N.condition)===v(a))&&(!t.cardSet||x(N.set)===x(t.cardSet)));if(i==="カード"&&new Set(b.map(N=>x(N.set))).size>1)throw new Error("ambiguous card set");
if(a&&!b.length)throw new Error("sale inventory was not found");if(!a&&new Set(b.map(N=>v(N.condition))).size>1)throw new Error("inventory condition is ambiguous");if(!b.length)throw new Error(
"sale inventory was not found");let y=j(e),m=new Set(b.map(N=>N.id)),k=y.inventoryLots.filter(N=>m.has(N.id)),E=Ft(y,k,d),C={id:f,type:"sale",product:s,productKey:s,category:i,condition:a||
String(k[0]?.condition||""),quantity:d,price:g,total:g*d,fee:u,date:l,store:c,soldTo:c,source:"chat",requestId:r,acquisitionCost:E};return y.transactions.push(C),_(y,n,[f]),{state:y,
duplicate:!1,mutationId:n,transactionIds:[f]}}function Zr(e,t,r,n){let s=R(t),o=String(t.product||"").trim(),i=Number(t.quantity);if(!o||!Number.isSafeInteger(i)||i<=0)throw new TypeError(
"invalid shrink removal");let a=j(e),c=a.inventoryLots.filter(g=>g.category==="BOX"&&g.condition==="あり"&&x(g.productKey||g.product)===x(o)&&(!t.store||x(g.store)===x(t.store)));
if(c.length!==1)throw new Error("ambiguous or absent shrink source");let l=c[0];if(U(l)<i)throw new Error("insufficient inventory");U(l)===i?l.condition="なし":(l.quantity-=i,a.inventoryLots.
push({...l,id:"unwrapped-"+r,quantity:i,condition:"なし"}));let d="condition-"+r;return a.transactions.push({id:d,type:"condition-change",product:o,category:"BOX",quantity:i,date:s,
condition:"なし",store:l.store||"",requestId:r,source:"chat"}),_(a,n,[d]),{state:a,duplicate:!1,mutationId:n,transactionIds:[d]}}function tn(e,t,r,n){let s=String(t.product||"").
trim(),o=R(t),i=Number(t.quantity),a=String(t.condition||"").trim(),c=String(t.store||"").trim();if(!s||!Number.isSafeInteger(i)||i<=0)throw new TypeError("invalid box opening fiel\
ds");let l=`chat-opening-${r}`;if(gt(e,l)){if(ot(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation record; manual review req\
uired")}let d=e.inventoryLots.filter(y=>U(y)>0&&y.category==="BOX"&&x(y.productKey||y.product)===x(s));if(a&&(d=d.filter(y=>String(y.condition||"").replace(/^シュリンク/,"")===
a.replace(/^シュリンク/,""))),c&&(d=d.filter(y=>x(y.store)===x(c))),!d.length)throw new Error("box inventory was not found");let g=Object.hasOwn(t,"sourceLots"),u=null;if(g){if(u=
t.sourceLots,!Array.isArray(u)||u.length<1||u.length>20||u.length!==i||!Number.isSafeInteger(t.expectedRevision)||t.expectedRevision<0)throw new TypeError("exact box source asserti\
ons and expectedRevision are required");if(e.revision!==t.expectedRevision){let E=new Error("box opening canonical revision changed");throw E.name="RevisionConflict",E}let y=new Set,
m=new Set,k=[];for(let E of u){let C=String(E?.lotId||"").trim(),N=String(E?.purchaseRequestId||"").trim(),I=String(E?.store||"").trim(),A=String(E?.acquiredAt||""),D=E?.unitCost;if(!C||
!N||!I||!it(A)||!Number.isSafeInteger(D)||D<0||E.quantity!==1||y.has(C)||m.has(N))throw new TypeError("invalid or duplicated box source assertion");y.add(C),m.add(N);let L=d.find(P=>String(
P.id)===C);if(!L||String(L.requestId||"")!==N||String(L.sourceTransactionId||"")!==`chat-purchase-${N}`||String(L.store||"")!==I||String(L.acquiredAt||"")!==A||Number(L.unitCost)!==
D||U(L)!==1||A>o)throw new Error("exact box source lot not found or differs from expected evidence");let T=e.transactions.find(P=>P.id===L.sourceTransactionId);if(!T||T.type!=="pur\
chase"||T.category!=="BOX"||x(T.productKey||T.product)!==x(s)||String(T.requestId||"")!==N||String(T.store||"")!==I||String(T.date||"")!==A||Number(T.price)!==D||Number(T.quantity)<
1)throw new Error("source lot and original purchase transaction do not match");k.push(L)}d=k}else if(d.length!==1)throw new Error("box source lots are ambiguous; explicit sourceLot\
s and expectedRevision required");let f=j(e),h=new Set(d.map(y=>y.id)),w=f.inventoryLots.filter(y=>h.has(y.id)),v=Ft(f,w,i),b={id:l,type:"opening",product:s,productKey:s,category:"\
BOX",condition:"開封済み",quantity:i,price:0,total:0,date:o,store:c,source:"chat",requestId:r,acquisitionCost:v,memo:String(t.memo||`BOX開封｜${s}`),...u?{sourceLotIds:u.map(
y=>y.lotId),sourcePurchaseRequestIds:u.map(y=>y.purchaseRequestId)}:{}};return f.transactions.push(b),_(f,n,[l]),{state:f,duplicate:!1,mutationId:n,transactionIds:[l]}}var ie=class extends Error{};
function Me(e){if(!Array.isArray(e)||e.length===0)return null;let t=[];for(let r of e){let n=x(r?.product),s=r?.amountYen;if(!n||!Number.isSafeInteger(s)||s<0)return null;t.push(JSON.
stringify([n,s]))}return JSON.stringify(t.sort())}function en(e,t,r,n){let s=String(t.product||"").trim(),o=String(t.category||"").trim(),i=String(t.store||t.soldTo||"").trim(),a=R(
t),c=Number(t.quantity??1),l=t.totalPrice??t.saleTotal,d=t.unitPrice??t.price,g=d==null?Number(l)/c:Number(d),u=l==null?Math.round(g*c):Number(l),f=t.fee==null||String(t.fee).trim()===
""?null:Number(t.fee),h=Array.isArray(t.breakdown)?t.breakdown.map(m=>({product:String(m?.product||"").trim(),amountYen:Number(m?.amountYen),quantity:m?.quantity==null?null:Number(
m.quantity)})):[];if(!s||!i||!_t.has(o)||!Number.isSafeInteger(c)||c<=0||!Number.isSafeInteger(u)||u<=0||!Number.isFinite(g)||g<=0||f!==null&&(!Number.isFinite(f)||f<0)||Math.round(
g*c)!==u||h.some(m=>!m.product||!Number.isSafeInteger(m.amountYen)||m.amountYen<0||m.quantity!==null&&(!Number.isSafeInteger(m.quantity)||m.quantity<=0))||h.length&&h.reduce((m,k)=>m+
k.amountYen,0)!==u)throw new TypeError("invalid aggregate sale fields");let w=`chat-sale-${r}`;if(gt(e,w)){if(ot(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("\
sale ID exists without its mutation record; manual review required")}let v=Me(h);if(v&&e.transactions.some(m=>m.type==="sale"&&m.saleMode==="aggregate"&&m.date===a&&x(m.store||m.soldTo)===
x(i)&&m.total===u&&Me(m.breakdown)===v))throw new ie("matching aggregate sale requires review");let b=j(e),y={id:w,type:"sale",saleMode:"aggregate",product:s,productKey:x(s),category:o,
condition:String(t.condition||""),quantity:c,price:g,total:u,fee:f,date:a,store:i,soldTo:i,source:"chat",requestId:r,breakdown:h,inventoryEffect:"none",acquisitionCost:null,memo:String(
t.memo||"開封済みカードのまとめ売却｜在庫は開封時に減算済み")};return b.transactions.push(y),_(b,n,[w]),{state:b,duplicate:!1,mutationId:n,transactionIds:[
w]}}function rn(e,t,r,n){let s=String(t.product||"").trim(),o=R(t),i=Number(t.quantity),a=String(t.store||"").trim();if(!s||!Number.isSafeInteger(i)||i<=0)throw new TypeError("inva\
lid pack opening fields");let c=`chat-opening-${r}`;if(gt(e,c)){if(ot(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation reco\
rd; manual review required")}let l=e.inventoryLots.filter(v=>U(v)>0&&v.category==="パック"&&x(v.productKey||v.product)===x(s)),d=new Set(Re(t));if(d.size&&(l=l.filter(v=>d.has(String(
v.requestId||"")))),a&&(l=l.filter(v=>x(v.store)===x(a))),!l.length)throw new Error("pack inventory was not found");if(l.length>1&&!d.size)throw new Error("pack source lot is ambig\
uous; provide sourcePurchaseRequestId");let g=j(e),u=new Set(l.map(v=>v.id)),f=g.inventoryLots.filter(v=>u.has(v.id)),h=Ft(g,f,i),w=a||String(f[0]?.store||"");return g.transactions.
push({id:c,type:"opening",product:s,productKey:s,category:"パック",condition:"開封済み",quantity:i,price:0,total:0,date:o,store:w,source:"chat",requestId:r,memo:String(t.memo||
"パック開封｜シングルは別途報告"),acquisitionCost:h,acquisitionCostBasis:"購入履歴のみ保持"}),_(g,n,[c]),{state:g,duplicate:!1,mutationId:n,transactionIds:[c]}}
function nn(e,t,r,n){let s=t.type==="lottery-result-exact",{livePocketKey:o,resultDate:i="",resultDateEnd:a="",resultDateOpenEnded:c="",saleStart:l="",saleEnd:d=""}=t,g=String(t.title||
"").trim(),u=String(t.store||"").trim(),f=s?"":R(t,"applicationDate");if(!/^lottery:v1:[a-f0-9]{64}$/.test(o)||!g||g.length>200||!u||u.length>120||!(s?["当選","落選"].includes(
t.status)&&it(i):t.status==="応募済")||[i,a,l,d,t.receiveDeadline,t.purchaseDeadline].some(y=>y&&!it(y))||!!l!=!!d||l>d||a&&(!i||a<i)||c&&(c!=="yes"||!i||a)||s&&(a||c))throw new TypeError(
"invalid LivePocket lottery evidence");let h=`livepocket-${o.slice(11)}`,w=j(e),v=w.lotteries.filter(y=>y.id===h);if(v.length>1)throw new Error("ambiguous LivePocket application");
let b=v[0];if(!b){if(w.lotteries.some(m=>!String(m.id||"").startsWith("livepocket-")&&x(m.store)===x(u)&&x(m.title||m.product)===x(g)&&(!m.resultDate||!i||s&&!m.applicationDate||String(
m.resultDate).slice(0,10)>=i&&String(m.resultDate).slice(0,10)<=(a||i))))throw Object.assign(new Error("possible preexisting LivePocket application"),{reasonCode:"ambiguous-target"});
b={id:h,title:g,store:u,source:"livepocket",status:"応募済",receiptStatus:"対象外",createdAt:new Date(n).toISOString()},w.lotteries.push(b)}if(b.source!=="livepocket"||x(b.title)!==
x(g)||x(b.store)!==x(u))throw Object.assign(new Error("conflicting LivePocket event details"),{reasonCode:"ambiguous-target"});if(s){if(["当選","落選"].includes(b.status)&&b.status!==
t.status||t.status==="落選"&&(b.status==="購入済"||b.receiptStatus==="受取済み"))throw Object.assign(new Error("conflicting LivePocket result"),{reasonCode:"invalid-transi\
tion"});b.status!=="購入済"&&b.receiptStatus!=="受取済み"&&(b.status=t.status,b.receiptStatus=t.status==="当選"?"未受取":"対象外"),b.notifiedDate=i,b.resultDate??(b.
resultDate="")}else b.applicationDate=f,Object.assign(b,{resultDate:i,resultDateEnd:a,resultDateOpenEnded:c}),t.announcementHint&&(b.announcementHint=t.announcementHint);for(let y of[
"saleStart","saleEnd","receiveDeadline","purchaseDeadline"])t[y]&&(s||!b[y])&&(b[y]=t[y]);return b.updatedAt=new Date(n).toISOString(),_(w,r,[]),{state:w,duplicate:!1,mutationId:r,
lotteryIds:[h]}}function on(e,t,r,n,s){let o=String(t.title||t.product||"").trim(),i=String(t.store||"").trim(),a=String(t.status||"応募済").trim(),c=R(t,"applicationDate");if(!o||
!i||!Vr.has(a)||!["応募前","応募済"].includes(a))throw new TypeError("invalid lottery application fields");for(let m of["deadline","resultDate","receiveDeadline"])if(t[m]&&!it(
t[m]))throw new TypeError(`${m} must be a valid YYYY-MM-DD date`);let l=t.quantity==null||t.quantity===""?null:Number(t.quantity);if(l!==null&&(!Number.isSafeInteger(l)||l<=0))throw new TypeError(
"lottery quantity must be a positive integer");let d=t.unitPrice==null||t.unitPrice===""?null:Number(t.unitPrice),g=t.officialMsrpYen==null||t.officialMsrpYen===""?null:Number(t.officialMsrpYen);
if(d!==null&&(!Number.isSafeInteger(d)||d<0)||g!==null&&(!Number.isSafeInteger(g)||g<0))throw new TypeError("lottery reference prices must be non-negative integers");let u=t.expectedPurchaseTotal==
null||t.expectedPurchaseTotal===""?null:Number(t.expectedPurchaseTotal);if(u!==null&&(!Number.isSafeInteger(u)||u<0))throw new TypeError("lottery expectedPurchaseTotal must be a no\
n-negative integer");let f=String(t.officialProductUrl||"").trim();if(f&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(f)||f.length>1024))throw new TypeError("official product URL\
 must be HTTPS");let h=String(t.owner||"").trim();if(e.lotteries.some(m=>x(m.title)===x(o)&&x(m.store)===x(i)&&String(m.applicationDate||"")===c&&(!h||!String(m.owner||"").trim()||
x(m.owner)===x(h))&&(!String(t.deadline||"")||!String(m.deadline||"")||String(m.deadline)===String(t.deadline))))throw new Error("lottery application may already exist; manual revi\
ew required");let v=`chat-lottery-${r}`,b=e.lotteries.filter(m=>String(m.id||"")===v);if(b.length){if(b.length===1&&ot(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error(
"lottery ID exists without its mutation record; manual review required")}let y=j(e);return y.lotteries.push({id:v,title:o,store:i,status:a,deadline:String(t.deadline||""),resultDate:String(
t.resultDate||""),receiveDeadline:String(t.receiveDeadline||""),receiptStatus:a==="当選"?"未受取":a==="購入済"?"受取済み":"対象外",receivedDate:"",memo:String(t.memo||
""),owner:String(t.owner||""),applicationDate:c,source:"chat",requestId:r,evidenceType:t.evidenceType==="screenshot"?"screenshot":"chat-report",product:String(t.product||o),productId:String(
t.productId||""),category:String(t.category||""),quantity:l,shrinkStatus:String(t.shrinkStatus||"未選択"),unitPrice:d,officialMsrpYen:g,officialProductUrl:f,officialMsrpCheckedAt:String(
t.officialMsrpCheckedAt||""),expectedPurchaseTotal:u,paymentStatus:String(t.paymentStatus||"未購入・未支出"),createdAt:new Date(s).toISOString(),updatedAt:new Date(s).toISOString()}),
_(y,n,[]),{state:y,duplicate:!1,mutationId:n,lotteryIds:[v]}}function vt(e){let t=x(e);return t.includes("ハドウシーカー")?"pokemon:hadou-seeker":t.includes("ストームエメラルダ")?
"pokemon:storm-emerald":t}function nt(e){let t=x(e);return["本人","本人分"].includes(t)?"self":["嫁分","妻分","家族分","配偶者分"].includes(t)?"family":t}function oe(e,t){
let r=vt(t.title||t.product),n=x(t.store),s=nt(t.owner);return vt(e.title||e.product)===r&&x(e.store)===n&&(!s||!nt(e.owner)||nt(e.owner)===s)}function _e(e,t,r){let n=e.lotteries.
filter(o=>oe(o,t));if(!r)return n;let s=n.filter(o=>String(o.resultDate||"").slice(0,10)===r);return s.length?s:n.filter(o=>!String(o.resultDate||"").trim())}function wt(e,t,r,n){e.
automation=e.automation&&typeof e.automation=="object"?e.automation:{},e.automation[t]=Array.isArray(e.automation[t])?e.automation[t]:[],e.automation[t].push(r),e.automation[t]=e.automation[t].
slice(-n)}function sn(e,t,r,n,s){let o=String(t.status||""),i=R(t,"resultDate");if(!["当選","落選"].includes(o))throw new TypeError("lottery result status must be 当選 or 落選");
let a=e.lotteries.filter(u=>oe(u,t)),c=_e(e,t,i);if(c.length>1)throw Object.assign(new Error("lottery result match is ambiguous"),{reasonCode:"ambiguous-target"});if(c.length===0){
if(a.length)throw Object.assign(new Error("lottery result date does not match an existing application"),{reasonCode:"date-mismatch"});let u=String(t.title||t.product||"").trim(),f=String(
t.product||u).trim(),h=String(t.store||"").trim(),w=String(t.owner||"").trim(),v=String(t.category||"").trim(),b=Number(t.quantity),y=String(t.evidenceType||"");if(o!=="当選"||t.
createConfirmedWinIfMissing!==!0||!["screenshot","chat-report"].includes(y)||!u||!f||!h||!w||!_t.has(v)||!Number.isSafeInteger(b)||b<=0)throw Object.assign(new Error("lottery resul\
t target was not found"),{reasonCode:"target-not-found"});let m=`chat-lottery-${r}`;if(e.lotteries.some(P=>String(P.id||"")===m))throw Object.assign(new Error("lottery result ID ex\
ists without its mutation record"),{reasonCode:"invalid-transition"});let k=(P,$)=>{if(P==null||P==="")return null;let V=Number(P);if(!Number.isSafeInteger(V)||V<0)throw new TypeError(
`lottery ${$} must be a non-negative integer`);return V},E=String(t.applicationDate||"");if(E&&!it(E))throw new TypeError("applicationDate must be a valid YYYY-MM-DD date");let C=t.
deadline?R(t,"deadline"):"",N=t.receiveDeadline?R(t,"receiveDeadline"):"",I=k(t.unitPrice,"unitPrice"),A=k(t.officialMsrpYen,"officialMsrpYen"),D=k(t.expectedPurchaseTotal,"expecte\
dPurchaseTotal"),L=String(t.officialProductUrl||"").trim();if(L&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(L)||L.length>1024))throw new TypeError("official product URL must be\
 HTTPS");let T=j(e);return T.lotteries.push({id:m,title:u,store:h,status:"当選",deadline:C,resultDate:i,receiveDeadline:N,receiptStatus:"未受取",receivedDate:"",memo:String(t.
memo||""),owner:w,applicationDate:E,source:"chat",requestId:r,evidenceType:y,product:f,productId:String(t.productId||""),category:v,quantity:b,shrinkStatus:String(t.shrinkStatus||"\
未選択"),unitPrice:I,officialMsrpYen:A,officialProductUrl:L,officialMsrpCheckedAt:String(t.officialMsrpCheckedAt||""),expectedPurchaseTotal:D,paymentStatus:String(t.paymentStatus||
"未購入・未支出"),createdAt:new Date(s).toISOString(),updatedAt:new Date(s).toISOString()}),wt(T,"chatLotteryResultIds",r,500),_(T,n,[]),{state:T,duplicate:!1,mutationId:n,lotteryIds:[
m],createdFromConfirmedResult:!0}}let l=j(e),d=l.lotteries.find(u=>u.id===c[0].id);if(o==="落選"&&(d.status==="購入済"||d.receiptStatus==="受取済み"))throw new Error("cann\
ot mark a purchased or received lottery as lost");o==="当選"&&(d.status==="購入済"||d.receiptStatus==="受取済み")||(d.status=o),d.resultDate=i,o==="当選"&&t.receiveDeadline&&
(d.receiveDeadline=R(t,"receiveDeadline")),o==="落選"&&d.receiptStatus!=="受取済み"?(d.receiptStatus="対象外",d.receivedDate=""):o==="当選"&&!["未受取","受取済み"].
includes(String(d.receiptStatus||""))&&(d.receiptStatus="未受取");let g=String(t.memo||"").trim();return g&&!String(d.memo||"").includes(g)&&(d.memo=[String(d.memo||"").trim(),g].
filter(Boolean).join("｜")),d.updatedAt=new Date(s).toISOString(),wt(l,"chatLotteryResultIds",r,500),_(l,n,[]),{state:l,duplicate:!1,mutationId:n,lotteryIds:[d.id]}}var bt=class extends Error{};
function an(e,t,r,n,s){let o=t.verifiedBoxPurchase;if(!o||typeof o!="object"||Array.isArray(o))throw new TypeError("verified box purchase is required");let{lotteryId:i,orderId:a,condition:c,
quantity:l,unitCost:d}=o,g=R(t,"receivedDate"),u=R(t,"resultDate"),f=R(o,"purchaseDate"),h=nt(t.owner),w=String(t.product||t.title||"").trim(),v=String(t.store||"").trim();if(!h||!w||
!v||!String(i||"").trim()||typeof a!="string"||!/^[A-Za-z0-9._:-]{1,120}$/.test(a)||!["シュリンクあり","シュリンクなし"].includes(c)||!Number.isSafeInteger(l)||l<=0||
!Number.isSafeInteger(d)||d<=0||!Number.isSafeInteger(d*l)||f>g||u>g)throw new TypeError("verified box purchase fields are incomplete");let b=e.lotteries.filter(D=>D.id===i),y=b[0];
if(b.length!==1||!oe(y,t)||nt(y.owner)!==h||String(y.resultDate||"").slice(0,10)!==u||vt(w)!==vt(y.title||y.product)||![y.orderNumber,y.receiptOrderId].some(D=>D===a)||y.orderNumber&&
y.orderNumber!==a||y.receiptOrderId&&y.receiptOrderId!==a||y.category&&y.category!=="BOX"||y.quantity!=null&&Number(y.quantity)!==l||!["当選","購入済"].includes(y.status)||y.receiptReportedDate&&
g>y.receiptReportedDate||y.receivedDate&&y.receivedDate!==g)throw new bt("verified order does not match one winning application");if(e.lotteries.some(D=>D!==y&&x(D.store)===x(v)&&[
D.orderNumber,D.receiptOrderId].includes(a)))throw new bt("order is linked to multiple lottery records");let m=D=>[D.productKey,D.product].some(L=>L&&vt(L)===vt(w)),k=D=>D.sourceLotteryId===
i||D.orderNumber===a&&x(D.store)===x(v)||!D.sourceLotteryId&&(!D.orderNumber||!D.store)&&m(D)&&(!D.store||x(D.store)===x(v));if(e.transactions.some(D=>D.type==="purchase"&&k(D))||e.
inventoryLots.some(k))throw new bt("existing purchase or stock requires reconciliation");let E=Ue(e,{product:w,category:"BOX",condition:c==="シュリンクあり"?"あり":c,quantity:l,
unitCost:d,date:f,store:v},r,n),C=E.state,N=C.lotteries.find(D=>D.id===i),I=C.transactions.find(D=>D.id===E.transactionIds[0]),A=C.inventoryLots.find(D=>D.sourceTransactionId===I.id);
return Object.assign(I,{sourceLotteryId:i,orderNumber:a}),Object.assign(A,{sourceLotteryId:i,acquiredAt:g}),Object.assign(N,{status:"購入済",receiptStatus:"受取済み",receivedDate:g,
updatedAt:new Date(s).toISOString()}),wt(C,"chatLotteryReceiptIds",r,500),ft(C),{...E,lotteryIds:[i]}}var qt=class extends Error{};function Ke(e){return x(e).replace(/^ポケモンカードゲームmega拡張パック/,
"").replace(/box$/,"").replace(/^[「『]+|[」』]+$/g,"")}function cn(e,t,r,n,s){let o=nt(t.owner),i=Ke(t.title||t.product),a=x(t.store),c=R(t,"reportedDate"),l=t.receivedDate?R(
t,"receivedDate"):"",d=t.resultDate?R(t,"resultDate"):"",g=l||c;if(t.receiptStatusOnly!==!0||!["self","family"].includes(o)||!i||!a||l&&l>c||d&&d>g||Object.hasOwn(t,"verifiedBoxPur\
chase"))throw new TypeError("invalid delivery status report");let u=e.lotteries.filter(y=>{let m=nt(y.owner),k=String(y.resultDate||"").slice(0,10);return Ke(y.title||y.product)===
i&&x(y.store)===a&&(!m||m===o)&&(!k||k<=g)&&(!d||k===d)&&["当選","購入済"].includes(y.status)}),f=u[0];if(u.length!==1||!f?.id||e.lotteries.filter(y=>y.id===f.id).length!==1||
nt(f.owner)!==o||f.category&&f.category!=="BOX"||f.quantity!=null&&Number(f.quantity)!==1)throw new qt("delivery does not match exactly one confirmed household BOX win");let h=String(
f.receivedDate||""),w=String(f.receiptReportedDate||"");if(h&&l&&h!==l||w&&l&&l>w)throw new qt("delivery date conflicts with previous evidence");if(f.receiptStatus==="受取済み"&&
(h||!l))return{state:j(e),duplicate:!0,mutationId:n,lotteryIds:[f.id]};let v=j(e),b=v.lotteries.find(y=>y.id===f.id);return b.receiptStatus="受取済み",b.receivedDate=l||h,b.receiptReportedDate=
w||c,b.updatedAt=new Date(s).toISOString(),wt(v,"chatLotteryReceiptIds",r,500),_(v,n,[]),{state:v,duplicate:!1,mutationId:n,lotteryIds:[b.id]}}function ln(e,t,r,n,s){let o=String(t.
receivedDate||t.date||"");if(!it(o))throw new TypeError("receivedDate must be a valid YYYY-MM-DD date");let i=t.resultDate?R(t,"resultDate"):"",a=_e(e,t,i);if(a.length!==1)throw new Error(
a.length?"lottery receipt match is ambiguous":"lottery receipt target was not found");let c=a[0];if(!["当選","購入済"].includes(String(c.status||""))&&c.receiptStatus!=="受取済み")
throw new Error("only a winning lottery can be received");if(c.receiptStatus==="受取済み"){if(String(c.receivedDate||"")!==o)throw new Error("lottery receipt date conflicts wit\
h the recorded receipt");return{state:j(e),duplicate:!0,mutationId:n,lotteryIds:[c.id]}}let l=j(e),d=l.lotteries.find(g=>g.id===c.id);return d.status="購入済",d.receiptStatus="受\
取済み",d.receivedDate=o,d.updatedAt=new Date(s).toISOString(),wt(l,"chatLotteryReceiptIds",r,500),_(l,n,[]),{state:l,duplicate:!1,mutationId:n,lotteryIds:[d.id]}}function un(e,t,r,n,s){
let o=Array.isArray(t.resultDates)?[...new Set(t.resultDates.map(String))]:[],i=String(t.status||"");if(!o.length||o.some(d=>!it(d))||!["当選","落選"].includes(i))throw new TypeError(
"invalid lottery bulk fields");let a=e.lotteries.filter(d=>o.includes(String(d.resultDate||"").slice(0,10)));if(!a.length)throw new Error("lottery bulk targets were not found");if(a.
some(d=>d.status==="購入済"||d.receiptStatus==="受取済み"))throw new Error("bulk result includes a purchased or received lottery");let c=j(e),l=0;for(let d of c.lotteries.filter(
g=>a.some(u=>u.id===g.id))){let g=JSON.stringify(d);d.status=i,i==="落選"?(d.receiptStatus="対象外",d.receivedDate=""):d.receiptStatus!=="受取済み"&&(d.receiptStatus="未受取"),
d.updatedAt=new Date(s).toISOString(),JSON.stringify(d)!==g&&l++}return wt(c,"chatLotteryBulkIds",r,200),_(c,n,[]),{state:c,duplicate:!1,mutationId:n,updated:l,matched:a.length}}function St(e,t,{
now:r=Date.now(),allowStockReceipt:n=!1,allowStatusReceipt:s=!1}={}){if(Wr(e),!Number.isFinite(r)||r<0)throw new TypeError("now must be a non-negative timestamp");if(!t||typeof t!=
"object"||Array.isArray(t))throw new TypeError("command must be an object");let{requestId:o,type:i,mutationId:a}=Hr(t);if(i==="lottery-receipt"&&Object.hasOwn(t,"verifiedBoxPurchas\
e")&&!n)throw new bt("verified stock receipt is not enabled on this host");if(i==="lottery-receipt"&&Object.hasOwn(t,"receiptStatusOnly")){if(!s)throw new qt("delivery status repor\
t requires the configured intake");return ot(e,a)?{state:j(e),duplicate:!0,mutationId:a}:cn(e,t,o,a,r)}if(ot(e,a))return{state:j(e),duplicate:!0,mutationId:a};if(["lottery","lotter\
y-result-exact"].includes(i)&&Object.hasOwn(t,"livePocketKey"))return nn(e,t,a,r);if(["purchase","sale","open-box","open-packs","remove-shrink"].includes(i)){let c=o.startsWith("mo\
bile:"),l=i.startsWith("open-")?"opening":i==="remove-shrink"?"condition-change":i,d=i==="open-packs"||t.category==="PACK"?"パック":i==="open-box"||i==="remove-shrink"?"BOX":t.category,
g=x(t.store||t.soldTo);if(e.transactions.some(f=>(c||String(f.requestId||"").startsWith("mobile:"))&&!(i==="purchase"&&t.pickupId&&f.pickupId&&f.pickupId!==t.pickupId)&&f.type===l&&
f.date===t.date&&f.category===d&&x(f.product||f.productKey)===x(t.product)&&Number(f.quantity)===Number(t.quantity)&&(!g||!x(f.store||f.soldTo)||x(f.store||f.soldTo)===g))&&!(c&&t.
separateReport===!0))throw Object.assign(new TypeError("ambiguous matching report"),{reasonCode:"report-match"})}switch(i){case"purchase":return Ue(e,t,o,a,r);case"inventory-count":
return Gr(e,t,o,a);case"sale":return Qr(e,t,o,a);case"remove-shrink":return Zr(e,t,o,a);case"open-box":return tn(e,t,o,a);case"sale-aggregate":return en(e,t,o,a);case"open-packs":return rn(
e,t,o,a);case"lottery":return on(e,t,o,a,r);case"lottery-result-exact":return sn(e,t,o,a,r);case"lottery-receipt":return Object.hasOwn(t,"verifiedBoxPurchase")?an(e,t,o,a,r):ln(e,t,
o,a,r);case"lottery-bulk":return un(e,t,o,a,r);default:throw new Error(`command type ${i||"(empty)"} is not implemented; manual review required`)}}function Z(e){if(e!=="sha256")throw Error();return{update:t=>({digest:()=>Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,t,Utilities.Charset.UTF_8).map(r=>(r&255).toString(
16).padStart(2,"0")).join("")})}}var pn=e=>Z("sha256").update(JSON.stringify(e)).digest("hex"),$t=e=>String(e??"").normalize("NFKC").trim(),se=e=>$t(e).toLowerCase().replace(/\s+/g,""),Fe=["購入","受取","注文",
"売却","開封","シュリンク除去"],Xe=["BOX","パック","カード"],Ye=["","あり","なし","テープ付き","テープなし","未開封","対象外","良品"],Pt=e=>String(
e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function Je(e,t,r=!1){let n=$t(e).replace(/B\s*O\s*X/gi,"BOX").replace(/(\d)\s+円/g,
"$1円").replace(/\r/g,"").replace(/(\d),(?=\d{3})/g,"$1"),s=n.split(`
`).map($t),o=f=>s.find(h=>h.startsWith(f+":"))?.slice(f.length+1).trim(),i=s.map(f=>f.replace(/^20\d\d[年/-]\d{1,2}[月/-]\d{1,2}日?\s*/,"").match(/^(.+?)\s*(\d+)\s*(BOX|パック|枚|シングル)(?:\s|$|購入|受取|開封|売却)/i)).
filter(Boolean),a=i.length===1?i[0]:null,c=a?.[1].replace(/^(購入|売却|受取|開封)\s+/,"").replace(/シュリンク(あり|なし)|テープ(付き|なし)/,"").trim()||"",l=c.
split(/で(?=.+)/),d=/シュリンク(?:除去|を?外した|を?剥がした)/.test(n)?"シュリンク除去":/受取予定|受取前|未受取|発送済/.test(n)?"注文":/受取|受け取り|受け取った|届いた/.
test(n)?"受取":/注文|予約|発送|通販.*購入/.test(n)?"注文":/売却|売った/.test(n)?"売却":/(?<!未)開封(?!用)/.test(n)?"開封":/購入|買った/.test(n)?"購入":
"",g=n.match(/(20\d\d)[年/-](\d{1,2})[月/-](\d{1,2})/),u=o("単価")||n.match(/(?:単価|各|@)\s*([0-9]+)(?=円|\s|$)/)?.[1]||(a?.[2]==="1"&&n.match(/\d+円/g)?.length===1&&!/[\d.,][.,]\d/.
test(n)?n.match(/(\d+)円/)[1]:"");return{kind:d,date:g?[g[1],g[2].padStart(2,"0"),g[3].padStart(2,"0")].join("-"):r?"":t,product:o("商品名")||(l.length===2?l[1].trim():c),store:o(
"店舗")||(l.length===2?l[0].trim():""),quantity:o("数量")||a?.[2]||"",category:o("分類")||(a?/枚|シングル/.test(a[3])?"カード":a[3].toUpperCase():""),condition:n.match(
/テープ(?:付き|なし)/)?.[0]||n.match(/シュリンク(あり|なし)/)?.[1]||"",price:r&&/\d[.,]+\d/.test(n)?"":u.replace(/円$/,""),fee:o("費用")?.replace(/円$/,"")||"",
cardSet:o("型番")||"",multiple:i.length>1}}function Xt(e){let{kind:t,date:r,product:n,store:s,category:o,condition:i,quantity:a,price:c,fee:l,cardSet:d,separate:g}=Object.fromEntries(
Object.entries({store:"",cardSet:"",condition:"",price:"",fee:"",separate:"",...e}).map(([v,b])=>[v,$t(b)]));if(!Fe.includes(t)||t==="注文"||!Xe.includes(o)||!Ye.includes(i)||!n||
n.length>(e.pickup?200:160)||s.length>(e.pickup?120:100)||d.length>80||g.length>80||!/^[1-9]\d{0,3}$/.test(a)||!/^20\d\d-\d\d-\d\d$/.test(r)||![l,c].every(v=>/^\d{0,9}$/.test(v))||
o==="BOX"&&i==="良品")throw new TypeError("invalid input");let u=t==="売却"?"sale":t==="開封"?o==="BOX"?"open-box":"open-packs":t==="シュリンク除去"?"remove-shrink":"p\
urchase";if(u==="sale"&&(!s||!Number(c))||t==="開封"&&o==="カード"||u==="remove-shrink"&&o!=="BOX")throw new TypeError("invalid input");let f=$t(e.pickup);if(f&&(t!=="受取"||
!/^livepocket-[a-f0-9]{64}$/.test(f)||g))throw new TypeError("invalid pickup");let w={requestId:"mobile:"+pn(f?["pickup",f]:[u,r,se(s),se(n),o,Number(a),se(g)]),type:u,date:r,product:n,
store:s,category:o,condition:i,quantity:Number(a)};return f&&(w.pickupId=f),g&&(w.separateReport=!0),o==="カード"&&d&&(w.cardSet=d),u==="purchase"&&Object.assign(w,c?{unitCost:Number(
c)}:{costUnknown:!0}),u==="sale"&&Object.assign(w,{unitPrice:Number(c),fee:l?Number(l):null}),w}function Ve(e,t={},r="",n=""){let s=(i,a,c="text",l=!1)=>"<label>"+a+'<input name="'+i+'" type="'+c+'" value="'+Pt(t[i]??(i==="date"?e:""))+'" '+(l?"required ":"")+(c==="number"?'i\
nputmode="numeric" min="0"':"")+"></label>",o=(i,a,c)=>"<label>"+a+'<select name="'+i+'">'+c.map(l=>'<option value="'+l+'"'+(t[i]===l?" selected":"")+">"+(l||"指定なし")+"</opt\
ion>").join("")+"</select></label>";return`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>取引の報告 · Toreca Vault</title><style>
body{margin:auto;padding:20px;max-width:480px;background:#0b1220;color:#eef5fa;font:16px/1.6 sans-serif}
a,strong{color:#7be0c3}form{background:#142238;padding:16px;border-radius:18px;margin:16px 0}
input,select,textarea,button{display:block;width:100%;box-sizing:border-box;background:#0b1220;color:white;border:1px solid #42566c;border-radius:9px;padding:12px;font-size:16px;ma\
rgin:4px 0 14px}
button{background:#80e3c6;color:#0b1220;font-weight:bold;margin:16px 0 0}small{color:#bfd0dc}
</style><a href="/app">← 資産</a>　<a href="/app#history">取引履歴</a><h2>取引の報告</h2>
<strong role="status">${Pt(r)}</strong>
${n?'<form method="post" action="/app/report"><input type="hidden" name="receipt" value="'+Pt(n)+'"><button name="action" value="status">反映状況を確認</button></form>':""}
${t.pickup?"<p>LivePocket 受取 · "+Pt(t.pickup.slice(-6))+'　<a href="/app/report">通常の報告に戻る</a></p>':`
<label>レシート写真（端末内で読み取り）<input id="receipt-photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
<small id="receipt-status" aria-live="polite">写真は送信されません。読み取った文字は送信前に編集できます。</small>
<script defer src="/app/receipt/tesseract.min.js"></script><script defer src="/app/receipt/reader.js"></script>
<form method="post" action="/app/report"><input type="hidden" id="from-photo" name="fromPhoto" value=""><label>短文・レシートの文字（1商品ずつ）<textarea rows="3" name="text" maxlength="2000" requ\
ired placeholder="購入 商品A 2BOX 各5500円"></textarea></label>
<button name="action" value="preview">入力欄に反映</button></form>`}
<form method="post" action="/app/report">
${t.pickup?'<input type="hidden" name="pickup" value="'+Pt(t.pickup)+'">':""}
<small>内容を確認してください。注文は在庫に入りません。金額不明は空欄、費用なしは0円です。</small>
${o("kind","報告内容",t.pickup?["受取"]:["",...Fe])}${s("date","取引日","date",!0)}${s("product","商品名","text",!0)}
${o("category","分類",["",...Xe])}${s("quantity","数量","number",!0)}${o("condition","状態・シュリンク",Ye)}
${s("cardSet","カード型番")}${s("store","店舗・売却先")}${s("price","購入・売却の単価（円）","number")}${s("fee","売却費用の合計（円）","number")}
${t.pickup?"":`<small>同じ日・同じ店で同じ商品を同数、別に取引した時だけ入力してください。再送時は同じ番号を使います。</small>
${s("separate","別取引の識別番号")}`}<button name="action" value="submit">内容を確認して送信</button></form></html>`}var He=/(当選|ご当選|落選|残念|抽選結果)/,We=/(抽選申込完了|抽選申込み受付完了|申込受付完了|申込み受付完了|申し込み受付完了|抽選販売応募完了|応募完了|申込みが完了|申込完了|申込み完了|申込み受付が完了|お申込み受付が完了|抽選販売へのお申込み受付)/,
dn=/(?:抽選申込完了|申込受付完了|抽選販売応募完了|応募完了|申込完了|申込み完了|申込み受付が完了|お申込み受付が完了|抽選販売へのお申込み受付)/,
fn=/(ポケモン|ポケカ|ONE ?PIECE|ワンピース|ドラゴンボール|ウマ娘|遊戯王|YU[- ]?GI[- ]?OH|遊戯王OCG|UNION ?ARENA|ユニオンアリーナ)/i;function Ge({
subject:e="",text:t="",resultOnly:r=!1}={}){let n=String(e),s=String(t),o=(n+`
`+s).normalize("NFKC"),i=He.test(n),a=dn.test(n)||We.test(n)||We.test(n+`
`+s)&&!He.test(n);return fn.test(o)?r&&!i?{kind:"ignore",reason:"not-result"}:i?{kind:"result"}:a?{kind:"application"}:{kind:"ignore",reason:"not-lottery-mail"}:{kind:"ignore",reason:"\
not-card-related"}}var gn=e=>Z("sha256").update(e).digest("hex"),Qe=/トレカ|トレーディングカード|ポケモンカード|ポケカ|ONE ?PIECE.*カード|ワンピース.*カード|遊戯王|ユニオンアリーナ|UNION ?ARENA|ドラゴンボール.*カード|デュエル・?マスターズ|ヴァイスシュヴァルツ/i;
function yt(e,t){let r=new RegExp("^[・●■◆* ]*(?:"+t+")[ ]*:[ ]*(.*)$","i"),n=[...new Set(e.map(s=>s.match(r)?.[1]?.trim()).filter(Boolean))];if(n.length>1)throw Error("conf\
lict");return n[0]||""}function ae(e){if(!e)return[];let t=[...e.matchAll(/(?:(20\d\d)[年\/.\-])?(\d{1,2})[月\/.\-](\d{1,2})日?/g)];if(!t.length&&/未定|後日/.test(e))return[];
if(!t.length||!t[0][1]||t.length>2)throw Error("date");let r=t.map(([,n,s,o])=>[n||t[0][1],s.padStart(2,"0"),o.padStart(2,"0")].join("-"));if(r[0]>r[r.length-1]||r.some(n=>!Number.
isFinite(Date.parse(n))||new Date(n).toISOString().slice(0,10)!==n))throw Error("date");return r}function Ze({text:e,subject:t,domain:r,internalDate:n,authenticated:s}){let o=e.normalize(
"NFKC").replace(/\r/g,"");if(t=t.normalize("NFKC"),!Qe.test(t+`
`+o)||!/(抽選|当選|当落|落選|応募完了|申込完了|ご用意できません)/.test(t+`
`+o))return{ignore:!0};let i=o.split(`
`).map(g=>g.trim()),c=Ge({subject:t,text:o}).kind==="application"||/応募(?:を受け付けました|が完了しました)|申込(?:み)?受付完了/.test(o),l=/落選(?:となりました|しました|いたしました)|ご用意できませんでした/.
test(o),d=/当選(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(o);if(!c&&!d&&!l&&/抽選販売(?:開始|のお知らせ)|応募受付中|応募はこちら|キャンペーン開催/.
test(t))return{ignore:!0};if(!s)return{};try{let g=yt(i,"応募(?:受付)?(?:番号|ID)|お?申(?:し)?込(?:み)?(?:受付)?(?:番号|ID)|エントリー(?:番号|ID)|抽選受付番号"),
u=yt(i,"商品名|対象商品|抽選商品|応募商品|お申込み商品"),f=yt(i,"店舗名|応募店舗|販売店|ショップ名|ストア名|受取店舗|お受け取り店舗|受け取り店舗"),
h=yt(i,"抽選結果|当落|結果");if(!/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(g)||!Qe.test(u)||!f||u.length>200||f.length>120||h&&!["当選","落選"].includes(h)||!/^\d{12,14}$/.
test(String(n)))return{};let w=d||h==="当選",v=l||h==="落選";if(w&&v||!w&&!v&&!c||(w||v)&&c&&!h)return{};let b=new Date(Number(n)+324e5).toISOString().slice(0,10),y=ae(yt(i,"結果\
発表日?|抽選結果発表(?:予定)?日?|当選発表(?:予定)?日?|発表期間")),m=ae(yt(i,"受取期限日?|受け取り期限日?|受取期間|受け取り期間")),k=ae(
yt(i,"購入期限日?|購入期間|支払期限")),C={livePocketKey:"lottery:v1:"+gn(JSON.stringify(["retailer-v1",r,g])),title:u,store:f,...m.length?{receiveDeadline:m.at(-1)}:{},
...k.length?{purchaseDeadline:k.at(-1)}:{}};return w||v?Object.assign(C,{type:"lottery-result-exact",status:w?"当選":"落選",resultDate:b}):Object.assign(C,{type:"lottery",status:"\
応募済",applicationDate:b,resultDate:y[0]||"",resultDateEnd:y[1]||""}),{draft:{command:C},retailer:!0,announce:y}}catch{return{}}}var yn=new Set(["application","result","receipt"]),hn=120,mn=200;function tr(e){return typeof e=="string"?e.normalize("NFKC").trim():""}function er(e){return/[\u0000-\u001f\u007f]/.
test(e)}function rr(e={},t){let{kind:r,retailerKey:n,applicationId:s}=e;if(!yn.has(r))throw new TypeError("lottery event kind is invalid");let o=tr(n).toLocaleLowerCase("ja").replace(
/\s+/g," "),i=tr(s);if(!o||!i)return{status:"review",reasonCode:"lottery-identity-incomplete"};if(o.length>hn||i.length>mn||er(o)||er(i))return{status:"review",reasonCode:"lottery-\
identity-invalid"};let a=JSON.stringify(["toreca-vault-lottery-event",1,r,o,i]);return{status:"ready",businessEventKey:`lottery:v1:${t(a)}`}}function ce(e){return rr(e,t=>Z("sha256").update(t).digest("hex"))}var nr=/^20\d{2}-\d{2}-\d{2}$/,vn=/ポケカ|ポケモンカード|ワンピース|ONE ?PIECE|ドラゴンボール|ユニオンアリーナ|UNION ?ARENA|遊戯王/i,bn=/^\[LivePocket\](抽選申込完了|抽選結果)のお知らせ\s*\((\d{8,16})\)$/,
wn=/^noreply@livepocket\.jp$/i;function xt(e,t){let r=[...new Set([...e.matchAll(t)].map(n=>n[1].trim()))];return r.length===1?r[0]:""}function le(e){let t=[...e.matchAll(/(?:(20\d{2})[年/.-]\s*)?(\d{1,2})[月/.-]\s*(\d{1,2})(?:日|\b)/g)],
r=0,n=[];for(let[,s,o,i]of t){if(s&&(r=Number(s)),!r)return null;let a=`${r}-${o.padStart(2,"0")}-${i.padStart(2,"0")}`,c=new Date(a+"T00:00:00Z");if(!nr.test(a)||!Number.isFinite(
+c)||c.toISOString().slice(0,10)!==a)return null;n.push(a)}return n.length>2||n[1]<n[0]?null:n}function ir({from:e="",authenticated:t=!1,internalDate:r,subject:n="",text:s=""}={}){
if(t!==!0||!wn.test(e)||typeof n!="string"||typeof s!="string"||M.byteLength(s,"utf8")>512*1024)return null;let o=bn.exec(n.normalize("NFKC").trim());if(!o)return null;let i=s.normalize(
"NFKC").replace(/\r/g,""),a=xt(i,/^イベント名\s*:\s*([^\n]+)$/gm);if(!vn.test(a))return null;let c=o[1]==="抽選結果"?"result":"application",l={kind:c},d=xt(i,/^申込番号\s*:\s*(\d{8,16})\s*$/gm),
g=xt(i,/^会場\s*:\s*([^\n]+)$/gm).replace(/\s*\([^()]*[都道府県]\)\s*$/,"").trim(),u=g;if(/\(全国各地\)$/.test(g)){let I=new Set;for(let L of i.split(`
`)){let T=L.trim().match(/^(?:チケット名:\s*)?【([^【】]{1,90}店)】/)?.[1]||L.trim().match(/^(?:チケット名:\s*)?([^:【】]{1,90}店)\s*:\s*[¥￥]\s*\d/)?.[1];if(T)
I.add(T);else{let P=L.trim().match(/^チケット名:[ \t]*([^:【】店]{1,89}店)$/)?.[1]||L.trim().match(/^(?:チケット名:[ \t]*)?([^:【】店]{1,89}店)[ \t]+ポケモンカード[^店\n]*$/)?.[1];
P&&!/各店$|全店$|[、,\/・]|または|いずれか/.test(P)&&I.add(P)}}let A=g.split(/[ (]/)[0],[D]=I;I.size===1?u=D.startsWith(A)?D:A+" "+D:u=""}let f=a.replace(/^【[^】]+】\s*/,
"").replace(/^(?:ポケカ|ポケモンカード)?\s*抽選(?:販売)?\s*[(「](.*)[)」]$/,"$1").trim(),h={classification:l,identity:{status:"review",reasonCode:"livepocket-eviden\
ce-incomplete"}},w=/^\d{12,14}$/.test(String(r))?Number(r):NaN;if(!d||o[2]!==d||!f||f.length>200||!u||u.length>120||!Number.isSafeInteger(w))return h;let v=new Date(w+9*36e5).toISOString().
slice(0,10);if(!nr.test(v))return h;let b={retailerKey:"livepocket",applicationId:d},y={...ce({kind:c,...b}),businessEventIdentity:b},m=ce({kind:"application",...b}).businessEventKey,
k=le(xt(i,/^イベント開催日\s*:\s*([^\n]+)$/gm));if(!k)return h;let E=k.length?{saleStart:k[0],saleEnd:k.at(-1)}:{},C={};for(let[I,A]of[["receiveDeadline",/^(?:受取|受け取り|引換)期限[ \t]*:[ \t]*([^\n]+)$/gm],
["purchaseDeadline",/^購入期限[ \t]*:[ \t]*([^\n]+)$/gm]]){let D=le(xt(i,A));D?.length&&(C[I]=D.at(-1))}let N;if(c==="application"){let I=xt(i,/^当選発表予定日\s*:\s*([^\n]+)$/gm),
A=v.slice(0,4),D=/^\d{1,2}[月/.-]\s*\d{1,2}/.test(I),L=D&&E.saleStart?.startsWith(A+"-"),T=D&&!L?[]:le(L?A+"/"+I:I);L&&T&&(T[0]<v||T.at(-1)>E.saleStart)&&(T=[]);let P=/^(?:\d{1,2}月(?:上|中|下)旬|\d{1,2}[月/]\d{1,2}(?:日)?(?:[~〜]\d{1,2}[月/]\d{1,2}日?)?)$/.
test(I)?I:"";if(!T&&/20\d{2}[年/.-]/.test(I))return h;T??(T=[]),N={type:"lottery",title:f,store:u,status:"応募済",applicationDate:v,livePocketKey:m,...C,...E,...!T.length&&P?{announcementHint:P}:
{},...T.length?{resultDate:T[0],...T[1]?{resultDateEnd:T[1]}:/(?:[〜~～]|以降)/.test(I)?{resultDateOpenEnded:"yes"}:{}}:{}}}else{let I=/落選(?:となりました|しました|のお知らせ)/.
test(i),A=/(?:ご?当選)(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(i);if(I===A)return h;N={type:"lottery-result-ex\
act",title:f,store:u,status:I?"落選":"当選",resultDate:v,livePocketKey:m,...C,...E}}return{classification:l,identity:y,draft:{command:N,businessEventIdentity:b}}}var Sn=e=>Z("sha256").update(e).digest("hex"),xn='newer_than:30d {from:noreply@livepocket.jp subject:抽選 subject:応募完了 subject:当選 subject:落選 subject:申込完了 subject:当落 subject:ご用意できませんで\
した subject:抽選申込み} {ポケモンカード ポケカ トレカ 遊戯王 ワンピース ONEPIECE "ONE PIECE" ユニオンアリーナ ドラゴンボール デュエルマスターズ ヴァイスシュヴァルツ from:noreply@livepocket.jp}',
sr="hourlyLivePocket_",or=()=>ScriptApp.getProjectTriggers().filter(e=>e.getHandlerFunction()===sr);function ar(e,t=0){if(!e||t>8||e.filename||e.body?.attachmentId)return"";if(e.mimeType===
"text/plain"&&e.body?.data&&e.body.data.length<72e4){let r=e.body.data,n=typeof r=="string"?Utilities.base64DecodeWebSafe(r):Array.from(r);return Utilities.newBlob(n).getDataAsString(
"UTF-8")}return/^multipart\//.test(e.mimeType)?(e.parts||[]).slice(0,32).map(r=>ar(r,t+1)).filter(Boolean).join(`
`):""}function kn(e){let t=l=>String(e.payload?.headers?.find(d=>d.name.toLowerCase()===l)?.value||"").trim(),r=t("from").match(/^(?:[^<>]*<)?([^\s<>@]+@([a-z0-9.-]+))>?$/i),n=r?.[1]?.
toLowerCase(),s=r?.[2]?.toLowerCase(),o=t("authentication-results"),i=o.match(/(?:^|[;\s])dmarc=pass\b[^;]*\bheader\.from=([a-z0-9.-]+)(?=\s|;|$)/i)?.[1]?.toLowerCase(),c={authenticated:/^mx\.google\.com\s*;/i.
test(o)&&!!s&&i===s,from:n,domain:s,internalDate:e.internalDate,subject:t("subject"),text:ar(e.payload)};return n==="noreply@livepocket.jp"?/抽選申込完了|抽選結果/.test(c.
subject)?ir(c)||{}:{ignore:!0}:s==="livepocket.jp"?{}:Ze(c)}function cr(e,t=()=>{}){let r=e,n=new Map(e.automation.livePocketSeen||[]),s=e.automation.mailReviews||[],o=new Set(s.filter(
u=>u.domain==="livepocket.jp"&&n.get(u.key)==="review").map(u=>u.key)),i=Date.now(),a,c=!1,l=0,d=0,g=0;do{t("検索");let u=Gmail.Users.Messages.list("me",{q:xn,maxResults:100,...a?
{pageToken:a}:{}});for(let{id:f}of u.messages||[]){let h=Sn(f);if(n.has(h)&&!o.delete(h))continue;if(d>=40||Date.now()-i>35e3){c=!0;break}t("取得");let w=Gmail.Users.Messages.get(
"me",f,{format:"full",fields:"id,internalDate,payload"});if(w.id!==f)throw Error("message mismatch");d++;let v=()=>{n.set(h,"review-v2");let k=Number(w.internalDate),E=Number.isFinite(
k)?new Date(k+324e5).toISOString().slice(0,10):"",C=String(w.payload?.headers?.find(N=>N.name.toLowerCase()==="from")?.value||"").match(/@([a-z0-9.-]{3,90})>?$/i)?.[1]||"送信元未確認";
s.some(N=>N.key===h)||s.push({key:h,date:E,domain:C})};t("解析");let b=kn(w);if(b.ignore){n.set(h,"ignore");continue}let y=b.draft;if(!y){v();continue}let m={...y.command,requestId:"\
mail:"+h};try{t("照合");let k=St(r,m);if(!k.duplicate&&(r=k.state,l++,b.retailer)){let E=r.lotteries.find(C=>C.id===k.lotteryIds[0]);E.mailProvider="retailer",b.announce.length&&
!E.resultDate&&(E.resultDate=b.announce[0],E.resultDateEnd=b.announce[1]||"")}n.set(h,"ok")}catch(k){if(k instanceof TypeError||k.reasonCode||/ambiguous/.test(k.message))v();else throw k}}
a=u.nextPageToken}while(!c&&a&&++g<10);return a&&(c=!0),d&&(r.automation.livePocketSeen=[...n].slice(-1500),r.automation.mailReviews=s.filter(u=>!["ok","ignore"].includes(n.get(u.key))).
slice(-150)),{state:r,checked:d,added:l,remaining:c,review:r.automation.mailReviews?.length||0}}function lr(){return or().length||ScriptApp.newTrigger(sr).timeBased().everyHours(1).
create(),or().length}var Bt=e=>Z("sha256").update(e).digest("hex"),kt=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),jt="vault3:";function et(e,t=e.getProperty(jt+"head")){if(!t)return re();if(![
"a","b"].includes(t))throw Error("pointer");let r=jt+t,{n,sum:s}=JSON.parse(e.getProperty(r));if(!Number.isInteger(n)||n<1||n>28)throw Error("chunks");let o=e.getProperties(),i=Array.
from({length:n},(c,l)=>o[r+l]).join("");if(Bt(i)!==s)throw Error("checksum");let a=JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(i),"application/gzip")).getDataAsString(
"UTF-8"));return ft(a),a}function tt(e,t){ft(t);let r=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(t),"application/json")).getBytes()),n=r.match(/.{1,7900}/g);
if(n.length>28)throw Error("capacity");let s=e.getProperty(jt+"head")==="a"?"b":"a",o=jt+s;if(e.setProperties({[o]:JSON.stringify({n:n.length,sum:Bt(r)}),...Object.fromEntries(n.map(
(i,a)=>[o+a,i]))}),et(e,s).revision!==t.revision)throw Error("verify");return e.setProperty(jt+"head",s),et(e)}var pr=e=>String(e??"").normalize("NFKC").trim(),Q=e=>pr(e).replaceAll(
"&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function Dn(e){let t=e.automation.pending||[];return t.length?'<section class="panel"><h2>受取・確認待\
ち（'+t.length+"）</h2>"+t.map(({id:r,form:n})=>"<p>"+Q(n.date)+" · "+Q(n.kind)+"<br><strong>"+Q(n.product)+"</strong> "+Q(n.quantity)+(n.category==="カード"?"枚":Q(n.category))+
" · "+Q(n.store)+'</p><button class="btn" data-resume="'+r+'">'+(n.kind==="注文"?"受取を報告":"内容を確認")+'</button> <button class="btn" data-dismiss="'+r+'">一覧から外す<\
/button>').join("")+"</section>":""}function ur(e,t,r,n){var c;let s=r.kind==="注文",o=Bt((s?"order":"review")+n.requestId),i=(c=t.automation).pending??(c.pending=[]);if(i.some(l=>l.
id===o)||t.transactions.some(l=>l.pendingId===o))return z(t,{},"同じ報告は受付済みです。追加していません。");let a=["kind","date","product","store","quantity",
"category","price","fee","condition","separate","cardSet"];return i.push({id:o,form:Object.fromEntries(a.map(l=>[l,pr(r[l])]))}),z(tt(e,t),{},s?"注文だけでは在庫は増えません。受取待ちに保存しました。":
"在庫不足または対象が曖昧です。確認待ちに保存しました。")}var dr=e=>Bt(JSON.stringify(e.map(t=>t.key)));function z(e,t={},r=""){let n=PropertiesService.getUserProperties(),
s=JSON.parse(n.getProperty("mailStatus")||"{}"),o=s.error?"確認に失敗しました。再確認してください。":s.at?"最終確認 "+s.at+" · 要確認 "+(e.automation.mailReviews||
[]).length+"件"+(s.remaining?" · 続きあり":""):"未接続",i=n.getProperty("hourly")==="yes",a=e.automation.mailReviews||[],c=a.length?"<details><summary>メール要確認 "+
a.length+'件</summary><button class="btn" id="review-all" aria-expanded="false" aria-controls="review-confirm">すべて確認済みにする（'+a.length+'件）</button><div id="rev\
iew-confirm" hidden>この一覧から外します。Gmailの既読状態・予定・在庫は変わりません。<div><button class="btn" id="review-cancel">キャンセル</button> <button class="btn" data-batch="'+
dr(a)+'">'+a.length+"件を確認済みにする</button></div></div>予定には未反映です。Gmailでご確認ください。"+a.map(u=>"<p>"+Q(u.date)+" · "+Q(u.domain)+' <\
button class="btn" data-checked="'+Q(u.key)+'">確認済みにする</button></p>').join("")+"</details>":"",l='<div class="warning" id="mail">抽選メール · '+(i?"1時間ごと":
"自動確認オフ")+"<br>"+o+'<br><button id="sync" class="btn">'+(i?"今すぐ確認":"自動取込を開始")+"</button>"+c+"</div>",d=new Date;return{html:Be(e,e.revision,String(
t.month||""),d,String(t.type||"all"),"",{reporting:!0,selectedDate:String(t.date||"")}).replace('<div class="metrics">',u=>Le(e,Q,d)+u).replace("STAGING · ","").replace('<main id=\
"top">','<main id="top">'+l+Dn(e)).replace("Toreca Vault · ステージング","Toreca Vault").replace(/<div class="warning">.*?<\/div>/,'<div class="warning">本人限定 · この台帳の登録分のみ集計し\
ています。旧版のデータは含みません。</div>'),message:r,view:["inventory","calendar","history"].includes(t.view)?t.view:"top",focus:!!t.date}}function st(e={},t=""){
let r=Ve(kt(),e,t).replace(/<script[^>]*><\/script>/g,"").replace("端末内で読み取り","端末内で確認").replace("写真は送信されません。読み取った文字は送信前に編集できます。",
"写真は端末内だけで表示します。文字認識非対応の機種では商品・金額を入力してください。");return{html:e.pendingId?r.replace("<small>内容を確認",
'<input type="hidden" name="pendingId" value="'+Q(e.pendingId)+'"><small>内容を確認'):r,view:"report"}}function En(){return HtmlService.createHtmlOutput(`<!doctype html><html \
lang="ja" style="background:#0b1220;color-scheme:dark"><head><meta charset="utf-8"><style id="theme"></style></head><body style="background:#0b1220;color:#eef5fa"><div id="notice" \
role="status" style="padding:12px;text-align:center;color:#80e3c6">Toreca Vault を読み込み中…</div><div id="screen"></div><script>const $=s=>document.querySelector(s);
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
</script></body></html>`).setTitle("Toreca Vault").addMetaTag("viewport","width=device-width, initial-scale=1")}function On(e){let t="selfcheck",r=Utilities.getUuid();if(e.setProperty(
t,r),e.getProperty(t)!==r)throw Error("storage");e.deleteProperty(t);let n=re(),s={kind:"購入",product:"動作確認用BOX",store:"架空店",date:kt(),category:"BOX",quantity:"2",
condition:"あり",price:"1000"};for(let c of[s,{...s,kind:"売却",quantity:"1",price:"2300",fee:"100"}])for(let l=0;l<2;l++)n=St(n,Xt(c)).state;let o=PropertiesService.getUserProperties(),
i={getProperty:c=>o.getProperty("test:"+c),getProperties:()=>Object.fromEntries(Object.entries(o.getProperties()).filter(([c])=>c.startsWith("test:")).map(([c,l])=>[c.slice(5),l])),
setProperty:(c,l)=>o.setProperty("test:"+c,l),setProperties:c=>o.setProperties(Object.fromEntries(Object.entries(c).map(([l,d])=>["test:"+l,d])))};tt(i,n);let a=et(i);if(a.transactions.
length!==2||a.inventoryLots[0].quantity!==1||a.transactions[1].total!==2300||a.transactions[1].acquisitionCost!==1e3||a.transactions[1].fee!==100)throw Error("test");return"隔離テスト成功\
 · 購入1件・売却1件・残り1BOX・売上2,300円・利益1,200円。台帳への追加なし。"}function Nn(e){if(!e||JSON.stringify(e).length>8e3)throw Error("invalid");
let{action:t,form:r={},options:n={}}=e;if(t==="preview"){let o=Je(r.text,kt(),r.fromPhoto==="yes");return st(o,o.multiple?"商品を1つずつ入力してください。":"入力欄をご確認く\
ださい。まだ登録していません。")}if(t==="sync"){let o=PropertiesService.getUserProperties(),i=fr(!0);return z(et(o),{view:"calendar"},i)}let s=LockService.getUserLock();
s.waitLock(1e4);try{let o=PropertiesService.getUserProperties(),i=et(o);if(t==="opening"||t==="prices"){let u=t==="prices",f;try{f=u?Ae(i,r.prices):qe(i,r.boxes,kt())}catch{return z(
et(o),{},"未反映です。形式・状態・投稿日時・重複を確認してください。")}if(!f)return z(i,{},"追加・変更はありません。");let h=tt(o,i);if(JSON.
stringify(h.marketQuotes)!==JSON.stringify(i.marketQuotes)||JSON.stringify(h.inventoryLots)!==JSON.stringify(i.inventoryLots))throw Error("verify");return z(h,{},u?"買取価格 "+
f+"件を反映しました。":"現在庫 "+f+"点を登録しました。購入・売却履歴には加えていません。")}if(t==="checkedAll"){let u=i.automation.mailReviews||
[];return u.length?n.token!==dr(u)?z(i,{},"一覧が更新されたため変更していません。もう一度ご確認ください。"):(i.automation.mailReviews=[],z(tt(o,i),{},
u.length+"件を確認済みにしました。Gmail・予定・在庫は変更していません。")):z(i,{},"要確認のメールはありません。")}if(t==="checked")return i.
automation.mailReviews=(i.automation.mailReviews||[]).filter(u=>u.key!==n.id),z(tt(o,i),{},"確認済みにしました。在庫と予定は変更していません。");if(t==="ch\
eck")return z(i,{},On(o));let a=i.automation.pending||[],c=a.find(u=>u.id===(t==="submit"?r.pendingId:n.id));if(t==="resume"||t==="dismiss"||t==="submit"&&r.pendingId){if(!c)return z(
i,{},"すでに処理された報告です。履歴をご確認ください。");if(t==="dismiss")return i.automation.pending=a.filter(f=>f.id!==c.id),z(tt(o,i),{},"待ち一覧から外しました。取引履\
歴と在庫は変更していません。");let u=c.form.kind==="注文";if(t==="resume")return st({...c.form,pendingId:c.id,...u?{kind:"受取",date:kt()}:{}},u?"実際の受取日、数量、金額を確認し\
てください。":"対象の在庫と数量をご確認ください。");if(r.kind!==(u?"受取":c.form.kind))return z(i,{},"取引の種類をご確認ください。")}if(t==="\
report"){if(!n.pickup)return st();let u=i.lotteries.filter(f=>f.id===n.pickup&&f.source==="livepocket"&&f.status==="当選"&&f.receiptStatus==="未受取");return u.length!==1?z(i,
{view:"calendar"},"未受取の当選が見つかりません。"):st({kind:"受取",store:u[0].store,product:u[0].title,pickup:u[0].id},"実際に受け取った日に送信してください。")}
if(t!=="submit")return z(i,n);if(r.date>kt())return st(r,"未来の日付は登録できません。");let l,d;try{if(r.kind==="注文"){let v=Xt({...r,kind:"購入"});if(!/^20\d\d-\d\d-\d\d$/.
test(r.date)||!Number.isFinite(Date.parse(r.date))||new Date(r.date).toISOString().slice(0,10)!==r.date)throw new TypeError;return ur(o,i,r,v)}d=Xt(r);let u=d.requestId,f=Bt(JSON.stringify(
d)),h=i.transactions.find(v=>v.requestId===u);if(h)return z(i,{view:"history"},h.reportDigest===f?"反映済みです。重複登録していません。":"同じ取引番号で内容が異なるため、追加していません\
。別取引の場合のみ識別番号を指定してください。");if(l=St(i,d),l.duplicate)return z(i,{view:"history"},"処理済みです。");let w=l.state.transactions.find(
v=>v.requestId===u);w.reportDigest=f,c&&(w.pendingId=c.id,l.state.automation.pending=a.filter(v=>v.id!==c.id))}catch(u){if(u.message==="capacity")throw u;return!c&&d&&["sale","open\
-box","open-packs","remove-shrink"].includes(d.type)&&/insufficient|not found|ambiguous|absent/i.test(u.message)&&!u.reasonCode?ur(o,i,r,d):u.reasonCode==="report-match"?st(r,"同じ取引\
の候補があります。別件に限り識別番号を入力してください。"):u.reasonCode==="pickup-match"?st(r,"商品・店舗・受取日と当選内容をご確認ください。"):
st(r,u instanceof TypeError?"分類・数量・日付を確認してください。売却には売却先と単価が必要です。":"確認待ちです。在庫数、商品名、店舗、状態をご確認ください。未登録です。")}
let g=tt(o,l.state);if(g.transactions.filter(u=>u.requestId===d.requestId).length!==1)throw Error("receipt");return z(g,{view:"history"},"履歴への反映を1件確認しました。")}finally{
s.releaseLock()}}function fr(e=!1){let t=PropertiesService.getUserProperties(),r=LockService.getUserLock();if(!r.tryLock(8e3))return"処理中です。少し待って再確認してください。";
let n="読込";try{let s=et(t),{state:o,checked:i,added:a,remaining:c,review:l}=cr(s,u=>{n=u});n="保存";let d=i?tt(t,o):et(t);if(d.revision!==o.revision||d.transactions.length!==
s.transactions.length||d.inventoryLots.length!==s.inventoryLots.length)throw Error("verify");if(e){if(n="定期設定",lr()!==1)throw Error("trigger");t.setProperty("hourly","yes")}
let g={at:new Date(Date.now()+324e5).toISOString().slice(0,16).replace("T"," "),checked:i,added:a,review:l,remaining:c,count:d.lotteries.length};return t.setProperty("mailStatus",JSON.
stringify(g)),"メール確認 "+i+"件・反映 "+a+"件・確認待ち "+l+"件・予定 "+d.lotteries.length+"件"}catch(s){let o=String(s?.message||""),i=[[/has not been used|not enabled|disabled|accessNotConfigured/i,
"API未有効"],[/insufficient|permission|authorization|scope|access denied/i,"権限"],[/quota|rate limit|too many/i,"回数制限"],[/capacity|too large/i,"容量"],[/decode|byte|base64/i,
"本文形式"],[/not a function/i,"実行形式"],[/parameter|arguments|invalid/i,"引数"],[/not defined/i,"未定義"],[/trigger/i,"実行数"],[/verify|checksum/i,"保存照合"]].
find(([a])=>a.test(o))?.[1]||"未分類";return t.setProperty("mailStatus",JSON.stringify({error:!0,stage:n,code:i})),"メールの同期を完了できませんでした。"+n+" ·\
 "+i}finally{r.releaseLock()}}return Tr(In);})();

function doGet(){return Vault_.home()}
function vaultRequest(data){return Vault_.request(data)}
function hourlyLivePocket_(){Vault_.sync(false)}
