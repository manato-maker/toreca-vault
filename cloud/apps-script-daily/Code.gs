var Vault_=(()=>{var Kt=Object.defineProperty;var Ye=Object.getOwnPropertyDescriptor;var _e=Object.getOwnPropertyNames;var Ve=Object.prototype.hasOwnProperty;var Je=(e,t)=>{for(var r in t)Kt(e,r,{get:t[r],enumerable:true})};var He=(e,t,r,n)=>{if(t&&typeof t==="object"||typeof t==="function"){for(let l of _e(t))if(!Ve.call(e,l)&&l!==r)Kt(
e,l,{get:()=>t[l],enumerable:!(n=Ye(t,l))||n.enumerable})}return e};var We=e=>He(Kt({},"__esModule",{value:true}),e);var $r={};Je($r,{home:()=>qr,read:()=>Dt,request:()=>Lr,save:()=>Zt});var Ze=new Set(["BOX","パック","カード"]);var Qe=new Set(["あり","なし","シュリンクなし","対象外","未開封",""]);var Ge=e=>Number(e?.quantity)||0;function Ut(){return{schemaVersion:2,revision:0,lastMutationId:"",transactions:[],inventoryLots:[],lotteries:[],marketQuotes:[],auditLog:[],automation:{health:{}}}}function at(e){if(!e||e.schemaVersion!==2)throw new Error("schemaVersion=2 が必要です");if(!e.automation||typeof e.automation!=="object")e.automation={health:{}};for(const n of[
"transactions","inventoryLots","lotteries","marketQuotes","auditLog"])if(!Array.isArray(e[n]))throw new Error(n+" が配列ではありません");const t=new Set,r=new Set;for(const n of e.
transactions){if(!n.id||t.has(n.id))throw new Error("transactionId が重複または未設定です");t.add(n.id)}for(const n of e.inventoryLots){if(!n.id||r.has(n.id))throw new Error(
"inventory lot id が重複または未設定です");r.add(n.id);if(Ge(n)<=0)throw new Error("在庫数量は正数のみです");if(!Ze.has(n.category))throw new Error("在庫カテゴリが不正\
です");if(n.category==="BOX"&&!Qe.has(String(n.condition||"")))throw new Error("BOX condition が不正です")}return true}var tr=[{key:"mimi",test:/買取ミミ|mimi_kaitori/i,account:"mimi_kaitori"},{key:"allium",test:/カードショップアリウム|アリウム|cardshop_allium/i,account:"cardshop\
_allium"},{key:"kuro",test:/トレカショップKURO|カードショップKURO|kuro_tcg/i,account:"kuro_tcg"},{key:"cardrush",test:/カードラッシュ/i,domains:["cardrush-poke\
mon.jp","www.cardrush-pokemon.jp"]},{key:"toretoku",test:/トレトク/i,domains:["kaitori-toretoku.jp","www.kaitori-toretoku.jp"]},{key:"amtaf",test:/AMTAF/i,account:"AMTAF_SHOP"}];
var fe=/希望小売価格|メーカー希望|公式定価|定価|参考小売|retail|msrp|販売価格/i;var er=new Set(["review","unavailable","expired","superseded","availabilit\
y_unconfirmed","rejected"]);var Fr=9*60*60*1e3;var mt=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]+/g,"").trim();function de(e){const t=mt(e).replace(
/[-_・]/g,"");if(["あり","有","有り","シュリンク有","シュリンク有り","シュリンクあり","シュリンク付き","シュリンク付"].includes(t))return"shr\
ink";if(["なし","無","無し","シュリンク無","シュリンク無し","シュリンクなし"].includes(t))return"no-shrink";if(["テープあり","テープ有り","テープ付き",
"テープ付","テープ有"].includes(t))return"tape";if(["テープなし","テープ無し","テープ無"].includes(t))return"no-tape";return t}function rr(e){const t=mt(e);if(!t.
includes("スタートデッキ100"))return"";return/白箱|詰め合わせ|カートン|assortment|whitebox/.test(t)?"starter-deck-100-white-box":"starter-deck-100-retail-single"}
function ct(e){const t=e?.buybackYen??e?.price;if(!Number.isSafeInteger(t)||t<=0)return null;if(e?.buybackYen!=null&&e?.price!=null&&e.buybackYen!==e.price)return null;return t}function Ft(e){
const t=String(e.sourceStore||e.source||"");if(fe.test(t))return null;const r=tr.find(n=>n.test.test(t));if(!r)return null;if(e.category==="カード"&&!["cardrush","toretoku"].includes(
r.key))return null;return r}function ge(e,t){if(!e||!t||!Ft({...e,category:t.category}))return false;if([e.source,e.sourceStore,e.basis,e.priceBasis,e.priceKind,e.quoteType].some(a=>fe.
test(String(a||""))))return false;if(!e.category||String(e.category)!==String(t.category))return false;if(e.lotId&&String(e.lotId)!==String(t.id||""))return false;const r=mt(e.productKey||
e.product);const n=mt(t.productKey||t.product);if(!r||!n||r!==n)return false;const l=rr(t.productKey||t.product);if(l&&e.productIdentity!==l)return false;const o=mt(e.unit||e.salesUnit);
const s={BOX:["box","box単品"],"パック":["pack","パック"],"カード":["card","カード"],"カートン":["case","carton","カートン"]}[t.category];if(!s||!s.includes(o))
return false;if(e.condition===void 0||e.condition===null||String(e.condition).trim()===""){if(t.condition)return false}else if(de(e.condition)!==de(t.condition))return false;return ct(
e)!==null}function Z(e){if(!e)return null;const t=String(e);const r=/^\d{4}-\d{2}-\d{2}$/.test(t)?Date.parse(t+"T00:00:00+09:00"):Date.parse(t);return Number.isFinite(r)?r:null}function wt(e,t){
const r=String(e.postUrl||e.sourceUrl||"");if(r.length>2048||/[^\x21-\x7e]|[\\<>"`]|%(?![0-9a-fA-F]{2})/.test(r))return"";const n=/^https:\/\/([a-z0-9.-]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i.
exec(r);if(!n)return"";const[,l,o,s="",a=""]=n;const c=l.toLowerCase(),u=o||"/";if(t.account){if(!["x.com","twitter.com","www.x.com","www.twitter.com"].includes(c))return"";const p=/^\/([A-Za-z0-9_]+)\/status\/([0-9]+)\/?$/.
exec(u);if(!p||p[1].toLowerCase()!==t.account.toLowerCase())return"";return"https://x.com/"+t.account.toLowerCase()+"/status/"+p[2]}if(!t.domains?.includes(c)||/(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.
test(u))return"";return"https://"+c+u+s+a}function nr(e,t,r){if(e.fresh===false||er.has(String(e.status||"").toLowerCase()))return false;if(String(e.status||"").toLowerCase()!=="ve\
rified")return false;if(e.quoteType==="pickup_limited"&&e.availabilityConfirmed!==true)return false;const n=wt(e,t);if(!n)return false;if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.
test(String(e.postedAt||"")))return false;const l=Z(e.postedAt);if(l===null||l>r+10*60*1e3)return false;const o=Z(e.validUntil);if(e.validUntil){if(o===null)return false;const s=/^\d{4}-\d{2}-\d{2}$/.
test(String(e.validUntil))?o+24*60*60*1e3-1:o;if(r>s)return false}else{if(r-l>24*60*60*1e3)return false}return true}function Xt(e,t,r=new Date){const n=r instanceof Date?r.getTime():
Date.parse(String(r));if(!Number.isFinite(n))return[];const l=new Map;for(const s of Array.isArray(e)?e:[]){if(!ge(s,t))continue;const a=Ft({...s,category:t.category});if(!a||!wt(s,
a)||!["verified","expired","superseded","unavailable"].includes(String(s.status||"").toLowerCase()))continue;const c=String(s.postedAt||"");if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.
test(c)||Z(c)===null||Z(c)>n+10*60*1e3)continue;if(!l.has(a.key))l.set(a.key,[]);l.get(a.key).push({quote:s,shop:a,postedAtMs:Z(c)})}const o=[];for(const s of l.values()){s.sort((u,p)=>p.
postedAtMs-u.postedAtMs);const a=s[0]?.postedAtMs;const c=s.filter(u=>u.postedAtMs===a);if(c.some(u=>ct(u.quote)!==ct(c[0].quote)||u.quote.status!==c[0].quote.status||wt(u.quote,u.
shop)!==wt(c[0].quote,c[0].shop)))continue;if(!nr(c[0].quote,c[0].shop,n))continue;o.push(c[0].quote)}return o.sort((s,a)=>ct(a)-ct(s)||String(a.postedAt).localeCompare(String(s.postedAt)))}
function he(e,t,r=new Date){const n=r instanceof Date?r.getTime():Date.parse(String(r));const l=(Array.isArray(e)?e:[]).filter(c=>ge(c,t));if(!l.length||!Number.isFinite(n))return{
status:"missing",quote:null,price:null};const o=Xt(l,t,r);if(o.length){return{status:"current",quote:o[0],price:ct(o[0])}}const s=l.filter(c=>["verified","superseded","expired"].includes(
String(c.status||"").toLowerCase())&&!!Et(c)&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(String(c.postedAt||""))&&Z(c.postedAt)!==null);s.sort(
(c,u)=>(Z(u.postedAt||u.quotedAt||u.checkedAt)||0)-(Z(c.postedAt||c.quotedAt||c.checkedAt)||0));const a=s[0]||null;return{status:a?"stale":"missing",quote:a,price:a?ct(a):null}}function Et(e){
const t=Ft(e||{});return t?wt(e,t):""}function ye(e){return String(e?.postedAt||e?.quotedAt||e?.checkedAt||"").slice(0,10)}var ir="owner-chat-researched-single-buyback-v1";function or(e){if(!/^\d{4}-\d{2}-\d{2}$/.test(e))return NaN;const t=Date.parse(e+"T00:00:00+09:00");return Number.isFinite(t)&&new Date(
t+9*36e5).toISOString().slice(0,10)===e?t:NaN}function me(e,t,r=new Date){if(t?.category!=="カード"||!Array.isArray(e)||!(r instanceof Date)||Number.isNaN(r.getTime()))return[];
const n=e.filter(l=>{if(l.quoteBasis!==ir||l.status!=="review"||l.evidenceVerified!==false||l.postUrl!==""||l.lotId!==t.id||l.category!=="カード"||String(l.condition||"")!==String(
t.condition||"")||String(l.productKey||"")!==String(t.productKey||t.product||"")||!Number.isSafeInteger(l.price)||l.price<=0)return false;const o=or(String(l.reportedDate||""));return Number.
isFinite(o)&&r.getTime()>=o&&r.getTime()-o<=7*864e5});if(!n.length)return[];n.sort((l,o)=>String(o.reportedDate).localeCompare(String(l.reportedDate)));return n.filter(l=>l.reportedDate===
n[0].reportedDate)}var we=typeof Intl==="object"?new Intl.NumberFormat("ja-JP",{style:"currency",currency:"JPY",maximumFractionDigits:0}):null;function w(e){return String(e??"").replace(/[&<>"']/g,t=>({
"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function A(e){const t=Number(e);return Number.isFinite(t)?t:0}function J(e){return e!==""&&e!==null&&e!==void 0&&Number.
isFinite(Number(e))}function Y(e){if(we)return we.format(A(e));const t=A(e);return(t<0?"-":"")+"￥"+String(Math.round(Math.abs(t))).replace(/\B(?=(\d{3})+(?!\d))/g,",")}function ve(e){
const t=String(e||"").slice(0,10);return/^\d{4}-\d{2}-\d{2}$/.test(t)?t:""}function Yt(e){return["BOX","パック","カード"].includes(e.category)?e.category:"その他"}var Ot="\
結果発表";var sr=/^20\d{2}-(0[1-9]|1[0-2])$/;var Ct=new Set(["当選","落選","購入済"]);function H(e){const t=String(e||"");if(!/^20\d{2}-\d{2}-\d{2}$/.test(t))return"";const r=new Date(
t+"T00:00:00Z");return Number.isFinite(+r)&&r.toISOString().slice(0,10)===t?t:""}function ar(e){const t=[];for(const r of e){if(!r||typeof r!=="object")continue;const n=String(r.title||
r.product||"品名未登録");const l=String(r.store||"").trim();const o=String(r.status||"").trim();const s=H(r.resultDate);const a=Array.isArray(r.resultDates)?r.resultDates.map(
b=>H(typeof b==="string"?b:b?.date)):[];const c=s&&Ct.has(o)?[s]:[...new Set([s,...a].filter(Boolean))].sort();const u=H(r.deadline);if(u)t.push({date:u,kind:"応募締切",label:n,
store:l,status:o});const p=r.receiptStatus==="受取済み"&&o!=="落選";const h=p?H(r.receivedDate):"";const d=o==="落選"||p?"":H(r.receiveDeadline);const f=c[c.length-1];for(const b of c){
t.push({date:b,kind:Ot,label:n,store:l,status:o,pickupDeadline:b===f?d:"",received:p,receivedDate:h,...r.source==="livepocket"&&r.receiptStatus==="未受取"?{pickupId:r.id}:{},source:r.
source,purchaseDeadline:o!=="落選"&&!p?H(r.purchaseDeadline):"",announcementEnd:o==="応募済"||r.source==="livepocket"?H(r.resultDateEnd):"",announcementOpenEnded:(o==="応募済"||
r.source==="livepocket")&&r.resultDateOpenEnded==="yes",saleStart:o!=="落選"&&!p?H(r.saleStart):"",saleEnd:o!=="落選"&&!p?H(r.saleEnd):""})}if(d&&r.source!=="livepocket"&&!c.length)
t.push({date:d,kind:"受取期限（発表日未登録）",label:n,store:l,status:o})}return t.sort((r,n)=>r.date.localeCompare(n.date)||r.kind.localeCompare(n.kind))}var cr=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{12,200}\/(?:exec|dev)$/;
function lr(e){return typeof e==="string"&&cr.test(e)}function vt(e,t,r="",n="calendar"){return e+"?view=calendar&amp;month="+w(t)+(r?"&amp;date="+w(r):"")+"#"+n}function ur(e,t,r,n,l,o){
const s=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(e);const a=s?e:r.slice(0,7);const[c,u]=a.split("-").map(Number);const p=new Date(Date.UTC(c,u-1,1));const h=p.getUTCDay();const d=new Date(
Date.UTC(c,u,0)).getUTCDate();const f=new Map;for(const m of t)f.set(m.date,(f.get(m.date)||0)+1);const b=[];for(let m=0;m<Math.ceil((h+d)/7)*7;m++){const g=m-h+1;if(g<1||g>d){b.push(
'<span class="day muted"></span>');continue}const y=a+"-"+String(g).padStart(2,"0");const C=f.get(y)||0;const E=y.replace(/-/g,"/")+(C?" 予定"+C+"件":" 予定なし");b.push('<a\
 class="day'+(r===y?" is-today":"")+(n===y?" is-selected":"")+'" href="'+vt(l,a,y,"event-list")+'"'+o+' aria-label="'+w(E)+'"'+(n===y?' aria-current="date"':"")+"><span>"+g+"</span\
>"+(C?"<small>"+(C>9?"9+":C)+"件</small>":"")+"</a>")}const x=new Date(Date.UTC(c,u-2,1)).toISOString().slice(0,7);const S=new Date(Date.UTC(c,u,1)).toISOString().slice(0,7);return'\
<div class="calendar-head"><a aria-label="前月" href="'+vt(l,x)+'"'+o+">‹</a><strong>"+w(c)+"年"+w(u)+'月</strong><a aria-label="翌月" href="'+vt(l,S)+'"'+o+'>›</a></div><d\
iv class="calendar-grid">'+["日","月","火","水","木","金","土"].map((m,g)=>'<span class="weekday w'+g+'">'+m+"</span>").join("")+b.join("")+"</div>"}function pr(e,t,r=[],n=[]){
const l=A(e.quantity);const o=Yt(e);const s=String(e.product||e.productKey||"商品名未設定");const a=/スタートデッキ100/.test(s)&&!/白箱|詰め合わせ|カートン/i.
test(s)?s+"（単品パッケージ）":s;const c=t.status==="current";const u=n.reduce((y,C)=>!y||C.price>y.price?C:y,null);const p=u?.price??null;const h=c?Y(t.price)+"（出典確認済み）":
p!==null?Y(p)+"（参考価格）":"買取相場未取得";const d=c&&t.quote?String(t.quote.sourceStore||t.quote.source||""):"";const f=c?ye(t.quote):"";const b=c?Et(t.quote):"";const x=c?
"出典確認済みの買取価格":p!==null?"参考価格・出典未確認（買取保証なし）":"買取相場確認待ち";const S=d?" · "+w(d)+(f?" ("+w(f)+")":""):"";const m=b?
' <a class="quote-link" href="'+w(b)+'" target="_blank" rel="noopener noreferrer">元投稿</a>':"";const g=r.length?'<div class="shop-offers" aria-label="店舗別の有効な参考買取価格">'+
r.slice(0,4).map(y=>{const C=Et(y);const E=w(y.sourceStore||y.source||"店舗");const q=w(Y(y.buybackYen??y.price));const O=C?' <a href="'+w(C)+'" target="_blank" rel="noopener nor\
eferrer">出典</a>':"";return'<span class="shop-offer">'+E+" "+q+O+"</span>"}).join("")+"</div>":"";return'<div class="stock-row"><div class="stock-main"><div class="stock-name">'+
w(a)+'</div><div class="stock-meta"><span class="pill">'+w(o)+"</span>"+(e.condition?"<span>"+w(e.condition)+"</span>":"")+(e.set?"<span>"+w(e.set)+"</span>":"")+(e.acquiredAt?"<sp\
an>"+w(ve(e.acquiredAt))+"</span>":"")+"</div>"+g+'</div><div class="stock-money"><b>'+w(l)+"点</b><span>"+w(h)+" / 点</span><small>"+x+S+m+(J(e.unitCost)?" · 原価 "+w(Y(e.unitCost)):
" · 原価未設定")+"</small></div></div>"}function be(e,t,r="",n=new Date,l="all",o="",{reporting:s=false,calendarOnly:a=false,selectedDate:c="",webAppUrl:u=""}={}){if(u&&!lr(u))
throw new Error("invalid scratch web app URL");const p=u?w(u):"/app";const h=u?' target="_top"':"";const d=u?"非公開試作 · 模擬データのみ":"Toreca Vault staging";if(!e||
Number(e.schemaVersion)!==2)throw new Error("invalid snapshot");const f=Array.isArray(e.inventoryLots)?e.inventoryLots.filter(i=>A(i?.quantity)>0):[];const b=Array.isArray(e.transactions)?
e.transactions:[];const x=Array.isArray(e.lotteries)?e.lotteries:[];const S=Array.isArray(e.marketQuotes)?e.marketQuotes:[];let m=0,g=0,y=0,C=0,E=0,q=0,O=0;let z=0,B=0,D=0;let L=0,
P=0;const j=new Map;const T={"BOX":0,"パック":0,"カード":0};const _=new Map;const rt=new Map;for(const i of f){const k=A(i.quantity),N=Yt(i);T[N]=(T[N]||0)+k;if(J(i.unitCost))
m+=A(i.unitCost)*k;else B+=k;const M=he(S,i,n);_.set(i,M);rt.set(i,Xt(S,i,n));const F=me(S,i,n);j.set(i,F);const X=F.length?Math.max(...F.map(yt=>yt.price)):null;if(X!==null){L+=X*
k;P+=k}let V=null;if(M.status==="current"){V=M.price;g+=M.price*k;y+=M.price*k;C+=k}else if(X!==null){V=X;g+=V*k}else z+=k;if(V!==null){O+=k;if(J(i.unitCost)){E+=V*k;q+=A(i.unitCost)*
k;D+=k}}}const nt=b.filter(i=>i.type==="sale");const U=i=>J(i.acquisitionCost)&&J(i.fee)&&J(i.price);const Lt=nt.filter(U);const Ae=nt.reduce((i,k)=>i+(J(k.total)?A(k.total):A(k.price)*
A(k.quantity)),0);const Le=Lt.reduce((i,k)=>i+A(k.price)*A(k.quantity)-A(k.fee)-A(k.acquisitionCost),0);const $t=f.reduce((i,k)=>i+A(k.quantity),0);const $e=O<$t;const ut=new Date(
n.getTime()+9*36e5).toISOString().slice(0,10);const Pt=H(c);const it=sr.test(r)?r:Pt.slice(0,7)||ut.slice(0,7);const ot=Pt.startsWith(it+"-")?Pt:"";const Pe=ar(x);const jt=Pe.filter(
i=>i.date.startsWith(it+"-"));const Qt=ot?jt.filter(i=>i.date===ot):jt;const Gt=["all","purchase","sale","opening","inventory-count"];const pt=Gt.includes(l)?l:"all";const te=[...b].
sort((i,k)=>String(k.date||"").localeCompare(String(i.date||""))||String(k.id||"").localeCompare(String(i.id||"")));const Bt=pt==="all"?te.slice(0,12):te.filter(i=>i.type===pt);const zt=Object.
fromEntries(Gt.map(i=>[i,i==="all"?b.length:b.filter(k=>k.type===i).length]));const je='<nav class="history-filters" aria-label="取引履歴の絞り込み">'+[["all","すべて"],
["purchase","購入"],["sale","売却"],["opening","開封"],["inventory-count","棚卸"]].map(([i,k])=>'<a class="history-filter'+(pt===i?" selected":"")+'" href="'+p+"?month="+it+
(u?"&amp;type=":"&type=")+i+'#history"'+h+(pt===i?' aria-current="page"':"")+">"+k+" "+zt[i]+"</a>").join("")+"</nav>";const Be=pt==="all"?zt.all+"件中 直近"+Bt.length+"件":zt[pt]+
"件すべて";const st=(i,k,N)=>'<div class="metric"><div>'+w(i)+"</div><strong>"+w(k)+"</strong><small>"+w(N)+"</small></div>";const ee=[...f].sort((i,k)=>String(k.acquiredAt||"").
localeCompare(String(i.acquiredAt||"")));const re=[["BOX","BOX"],["パック","パック"],["カード","カード"]].map(([i,k])=>{const N=ee.filter(F=>Yt(F)===i);const M=N.reduce(
(F,X)=>F+A(X.quantity),0);return{key:i,label:k,items:N,amount:M}});const ze='<nav class="stock-filters" aria-label="在庫カテゴリー">'+re.map(i=>'<a href="#stock-'+(i.key==="\
BOX"?"box":i.key==="パック"?"pack":"card")+'" class="stock-filter">'+w(i.label)+" "+w(i.amount)+"点</a>").join("")+"</nav>";const Me=i=>{const k=new Map;for(const N of i){const M=String(
N.product||N.productKey||"商品名未設定");const F=String(N.condition||"").replace(/^シュリンク/,"");const X=JSON.stringify([M.normalize("NFKC").toLowerCase().replace(/\s+/g,
""),F,N.set||""]);const V=k.get(X)||{product:M,condition:F,set:N.set,quantity:0};V.quantity+=A(N.quantity);k.set(X,V)}return"<details><summary>世帯合計（商品・状態別）</summary>"+
[...k.values()].map(N=>"<p>"+w([N.product,N.set,N.condition].filter(Boolean).join(" · "))+"　<strong>"+w(N.quantity)+"点</strong></p>").join("")+"</details>"};const Re=re.map(i=>{
const k=i.key==="BOX"?"box":i.key==="パック"?"pack":"card";return'<section class="stock-category" id="stock-'+k+'"><h3>'+w(i.label)+"<small>"+w(i.amount)+"点 · "+w(i.items.length)+
"ロット</small></h3>"+(i.items.length?Me(i.items)+i.items.map(N=>pr(N,_.get(N),rt.get(N),j.get(N))).join(""):'<p class="empty">このカテゴリーの在庫はありません。</p>')+
"</section>"}).join("");const ne=(i,k)=>s&&k==="当選"&&/^livepocket-[a-f0-9]{64}$/.test(i)?'<small><a href="/app/report?pickup='+i+'">受取を報告 · '+i.slice(-6)+"</a></smal\
l>":"";const ie=i=>{const k=i.kind===Ot;const N=!k?"":i.received?"受取済み"+(i.receivedDate?" "+i.receivedDate.replace(/-/g,"/"):"（日付未確認）"):Ct.has(i.status)?i.status:
i.status==="応募前"?"応募前":i.source==="livepocket"?"応募済・結果未確認":i.date>=ut?"発表予定":"結果未確認";return'<div class="event"><time class="event-da\
te" datetime="'+w(i.date)+'">'+w(i.date.slice(5).replace("-","/"))+'</time><span class="event-kind">'+w(i.kind)+'</span><span class="event-description">'+w(i.label)+"<small>"+w(i.store||
"店舗未登録")+"</small>"+(N?'<small class="event-status">'+w(N)+"</small>":"")+(i.announcementEnd||i.announcementOpenEnded?"<small>発表期間 "+w(i.date.slice(5).replace("-",
"/"))+"〜"+(i.announcementEnd?w(i.announcementEnd.slice(5).replace("-","/")):"（終了日未定）")+"</small>":"")+(i.saleStart&&i.saleEnd?"<small>"+(i.status==="当選"?"販売期間 ":
"当選時の販売期間 ")+w(i.saleStart.slice(5).replace("-","/"))+(i.saleStart!==i.saleEnd?"〜"+w(i.saleEnd.slice(5).replace("-","/")):"")+"</small>":"")+(i.purchaseDeadline?"\
<small>購入期限 "+w(i.purchaseDeadline)+"</small>":"")+(i.pickupDeadline?'<small class="event-pickup">'+(Ct.has(i.status)?"受取期限 ":"当選時の受取期限 ")+'<time da\
tetime="'+w(i.pickupDeadline)+'">'+w(i.pickupDeadline.replace(/-/g,"/"))+"</time></small>":"")+ne(i.pickupId,i.status)+"</span></div>"};const Mt=Qt.filter(i=>i.kind===Ot);const oe=Qt.
filter(i=>i.kind!==Ot);const se=i=>(i.date>=ut||i.announcementEnd>=ut||i.announcementOpenEnded)&&!Ct.has(i.status)&&i.status!=="応募前";const ae=ot?[]:x.filter(i=>i.source==="li\
vepocket"&&!H(i.resultDate));const Ke=Mt.filter(se);const Ue=Mt.filter(i=>!se(i));const ce=(i,k)=>k.length?'<h4 class="event-group">'+w(i)+"</h4>"+k.map(ie).join(""):"";const le='<\
section class="panel" id="calendar"><div class="panel-top"><h2>予定カレンダー</h2><span class="minor">発表日・受取期限</span></div>'+ur(it,jt,ut,ot,p,h)+'<div id="ev\
ent-list" class="event-list"><h2>'+w(ot?ot.replace(/-/g,"/"):it)+" の予定</h2>"+(ot?'<a class="minor calendar-all" href="'+vt(p,it,"","event-list")+'"'+h+">月全体の予定を見る</a>":
"")+"<h3>抽選結果の発表日</h3>"+(Mt.length?ce("これから発表",Ke)+ce("結果確認・過去の発表",Ue):'<p class="empty">発表日が登録された抽選はありません。</p>')+
(ae.length?'<h4 class="event-group">発表日未定</h4>'+ae.map(i=>'<p class="event-description">'+w(i.title)+"<small>"+w(i.store)+"</small><small>"+w(i.status)+(i.announcementHint?
" · "+w(i.announcementHint):"")+"</small>"+(i.receiptStatus==="受取済み"?"<small>受取済み "+w(i.receivedDate)+"</small>":i.source==="livepocket"&&i.receiptStatus==="未受取"?
ne(i.id,i.status):"")+(i.notifiedDate?"<small>結果通知 "+w(i.notifiedDate)+"</small>":"")+(i.status==="落選"||i.receiptStatus==="受取済み"?"":(i.saleStart?"<small>販売期間 "+
w(i.saleStart)+"〜"+w(i.saleEnd)+"</small>":"")+(i.purchaseDeadline?"<small>購入期限 "+w(i.purchaseDeadline)+"</small>":"")+(i.receiveDeadline?"<small>受取期限 "+w(i.receiveDeadline)+
"</small>":""))+"</p>").join(""):"")+'<h3 class="other-events">応募締切・発表日未登録の受取期限</h3>'+(oe.length?oe.map(ie).join(""):'<p class="empty">登録された締切・期限はあり\
ません。</p>')+"</div></section>";const Fe=Bt.length?Bt.map(i=>{const k=Array.isArray(i.breakdown)?i.breakdown.slice(0,8).map(X=>{const V=String(X?.product||"").trim();const yt=Number(
X?.amountYen);return V&&Number.isSafeInteger(yt)&&yt>=0?V+" "+Y(yt):""}).filter(Boolean).join(" · "):"";const N=i.type==="condition-change"?"シュリンク除去（未開封）":
i.type==="sale"?"売却":i.type==="purchase"?"購入":i.type==="opening"?"開封":"棚卸";const M=i.type==="inventory-count"||i.type==="condition-change"?null:i.type==="sale"?A(i.
price)*A(i.quantity)-A(i.fee):J(i.total)?A(i.total):J(i.price)?A(i.price)*A(i.quantity):null;const F=i.type==="sale"&&U(i)?M-A(i.acquisitionCost):null;return'<div class="history-ro\
w"><div><b>'+w(i.product||i.productKey||"取引")+"</b><small>"+w(ve(i.date)||"日付未設定")+" · "+w(i.store||"")+"</small>"+(k?"<small>内訳: "+w(k)+"</small>":"")+'</div><d\
iv class="history-money"><span class="'+(i.type==="sale"?"positive":"")+'">'+w(N)+(M===null?"":" · "+w(Y(M)))+"</span>"+(F!==null?"<small>確定利益 "+w(Y(F))+"</small>":i.type===
"sale"?"<small>"+(!J(i.acquisitionCost)?"原価未確認 ":"")+(!J(i.fee)?"費用未確認（売上額）":"")+"</small>":i.type==="purchase"&&M===null?"<small>原価未確認</small>":
"")+"</div></div>"}).join(""):'<p class="empty">この種別の取引記録はありません。</p>';const ue=typeof o==="string"&&/^[A-Za-z0-9_-]{20,120}$/.test(o)?o:"";const Rt=ue?
"https://docs.google.com/document/d/"+ue:"";const pe=Rt?'<section class="panel" id="handover"><div class="panel-top"><h2>引き継ぎ</h2><span class="minor">Chat / Work 共通</span></div><p \
class="meta">共通正本はGoogle Docsに保存されています。更新後は、リンクを開くかダウンロードするとその時点の内容を取得できます。</p><div class="handover-actions"><a class="btn" href="'+
Rt+'/edit" target="_blank" rel="noopener noreferrer">最新版を開く</a><a class="btn" href="'+Rt+'/export?format=txt" target="_blank" rel="noopener noreferrer">引き継ぎをダウンロード (.tx\
t)</a></div><p class="meta">Googleアカウントで文書の閲覧権限が必要です。ダウンロードしたファイルは機密情報として扱ってください。ここからは編集・自動登録しません。</p></section>':
"";const Xe=`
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
@media(max-width:380px){.day{padding:4px}.metric{padding:12px}.metric strong{font-size:18px}}
`;return`<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0b1220"><title>Toreca Vault · ステージング</title><style>${Xe}</style></head><body>
<header><div class="brand"><span class="brand-mark">TV</span><span>Toreca Vault</span></div><span class="tag">STAGING · ${s?'<a href="/app/report">取引を報告</a>':"閲覧専用"}\
</span></header>
<main id="top">${a?le:`<section class="intro"><div class="kicker">ASSET DASHBOARD</div><h1>資産ダッシュボード</h1>
<p class="meta">更新 ${w(ut)} · V2 revision ${w(t)}</p></section>
<div class="metrics">
${st("在庫の参考評価額",O?Y(g):"未算定",O+"/"+$t+"点の参考価格を合算（未確認の参考価格を含む）"+($e?"・一部未取得":""))}
${st("在庫原価",Y(m),B?"原価不明 "+B+"点":"既知の取得原価合計")}
${st("参考評価差額",D?Y(E-q):"未算定","在庫の参考価格と原価を比較（原価不明・相場未取得分は除外）")}
${st("確定売却益",nt.length&&!Lt.length?"未確定":Y(Le),Lt.length+"/"+nt.length+"件の原価・費用確認済み売却")}
${st("売上合計",Y(Ae),"費用控除前 · "+nt.length+"件")}
${st("保有点数",$t+"点","BOX "+T.BOX+" / パック "+T["パック"]+" / カード "+T["カード"])}
${st("相場未取得",z+"点","古い買取提示額も未取得に含む")}
</div>
<div class="warning">${u?"この試作には模擬データだけを表示しています。":"この画面は新アプリのステージング環境です。本番V2とは独立しており、表示値はステージングの保存データに基づきます。在庫の参考評価には、出典確認済み価格と未確認の参考価格が\
含まれます。いずれも売却保証額ではありません。定価・購入原価は買取価格に代用していません。価格のない商品がある場合は総資産額ではありません。"}\
</div>
<section class="panel" id="inventory"><div class="panel-top"><h2>在庫一覧</h2><span class="minor">${f.length}ロット</span></div>
${ee.length?ze+Re:'<p class="empty">在庫がありません。</p>'}
</section>
${le}
<section class="panel" id="history"><div class="panel-top"><h2>取引履歴</h2><span class="minor">${Be}</span></div>${je}${Fe}</section>
${pe}`}
<footer>${s?'<a href="/app/report">購入・受取・開封・売却を報告</a>':"読み取り専用 · "+d+" · データの登録・修正はできません"}</footer>
</main>
<nav class="bottom" aria-label="ページ内メニュー"><a href="${a||u?p:""}#top"${h}><span>⌂</span>資産</a><a href="${a||u?p:""}#inventory"${h}><span>▤</span>在庫</a><a href=\
"${vt(p,it)}"${h}><span>▦</span>予定</a><a href="${a||u?p:""}#history"${h}><span>↗</span>履歴</a>${pe&&!a?'<a href="#handover"><span>☷</span>引継ぎ</a>':""}</nav></bod\
y></html>`}var dr=/^[A-Za-z0-9._:-]{1,120}$/;var fr=20;function Se(e){const t=e?.sourcePurchaseRequestId;const r=e?.sourcePurchaseRequestIds;if(t==null&&r==null)return[];if(t!=null&&r!=null)throw new TypeError(
"pack opening must use one source selector");const n=r??[t];if(!Array.isArray(n)||n.length<1||n.length>fr||n.some(l=>typeof l!=="string"||!dr.test(l))){throw new TypeError("pack op\
ening source IDs are invalid")}if(new Set(n).size!==n.length)throw new TypeError("pack opening source IDs are duplicated");if(n.includes(e.requestId))throw new TypeError("pack open\
ing cannot reference itself");return n}var Nt=new Set(["BOX","パック","カード"]);var gr=new Set(["応募前","応募済","当選","落選","購入済"]);var I=e=>typeof structuredClone==="function"?structuredClone(
e):JSON.parse(JSON.stringify(e));var R=e=>Number(e?.quantity)||0;var v=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]/g,"");var G=e=>{const t=String(
e||"");if(!/^\d{4}-\d{2}-\d{2}$/.test(t))return false;const r=new Date(`${t}T00:00:00.000Z`);return!Number.isNaN(r.valueOf())&&r.toISOString().slice(0,10)===t};function hr(e){const t=String(
e?.requestId||"").trim();if(!/^[A-Za-z0-9._:-]{1,120}$/.test(t))throw new TypeError("requestId is missing or invalid");const r=String(e?.type||"");const n=`chat:${r}:${t}`;return{requestId:t,
type:r,mutationId:n}}function lt(e,t){return e.transactions.some(r=>String(r.id||"")===t)}function K(e,t,r=[]){e.revision=Number(e.revision||0)+1;e.lastMutationId=t;e.auditLog.push(
{mutationId:t,transactionIds:r,revision:e.revision});at(e);return e}function tt(e,t){return e.lastMutationId===t||e.auditLog.some(r=>r.mutationId===t)}function yr(e){at(I(e));if(!Array.
isArray(e.transactions)||!Array.isArray(e.inventoryLots)||!Array.isArray(e.lotteries)){throw new TypeError("V2 collections are not initialized")}}function Tt(e,t,r){const n=t.reduce(
(a,c)=>a+R(c),0);if(n<r)throw new Error("insufficient inventory");t.sort((a,c)=>String(a.acquiredAt||"").localeCompare(String(c.acquiredAt||""))||String(a.id||"").localeCompare(String(
c.id||"")));let l=r;let o=0;let s=false;for(const a of t){if(!l)break;const c=Math.min(R(a),l);const u=a.unitCost;if(u===null||u===void 0||u===""||!Number.isFinite(Number(u)))s=true;else
o+=c*Number(u);a.quantity=R(a)-c;l-=c}e.inventoryLots=e.inventoryLots.filter(a=>R(a)>0);return s?null:o}function $(e,t="date"){const r=String(e[t]||"");if(!G(r))throw new TypeError(
`${t} must be a valid YYYY-MM-DD date`);return r}function Ee(e,t,r,n,l){const o=String(t.product||"").trim();const s=String(t.category||"").trim();const a=String(t.condition||"").trim();
const c=String(t.store||"").trim();const u=$(t);const p=Number(t.quantity);const h=t.unitCost??t.price;const d=h==null||String(h).trim()===""?null:Number(h);const f=String(t.openingBoxProduct||
"").trim();const b=String(t.cardSet||t.cardCode||"").trim();if(!o||!Nt.has(s)||!Number.isSafeInteger(p)||p<=0)throw new TypeError("invalid purchase fields");if(d===null?t.costUnknown!==
true:!Number.isFinite(d)||d<0)throw new TypeError("purchase unitCost must be explicit and non-negative");if(f&&(s!=="カード"||p!==1||!b))throw new TypeError("opened-box card fie\
lds are incomplete");if(f&&d!==0)throw new TypeError("a single acquired from an opened box must have zero cost");const x=`chat-purchase-${r}`;const S=`chat-opening-${r}`;const m=`${x}\
-lot`;const g=lt(e,x);const y=lt(e,S);const C=e.inventoryLots.some(j=>String(j.id||"")===m);if(g||C||f&&y){if(g&&C&&(f?y:!y)&&tt(e,n))return{state:I(e),duplicate:true,mutationId:n};
throw new Error("partial duplicate purchase detected; manual review required")}const E=I(e);const q=[];let O="chat";let z="";let B=d;if(f){const j=v(f);let T=E.inventoryLots.filter(
U=>U.category==="BOX"&&R(U)>0&&v(U.productKey||U.product)===j);const _=String(t.openingBoxPurchaseRequestId||"").trim();if(_)T=T.filter(U=>String(U.requestId||"")===_);const rt=String(
t.openingBoxCondition||"").trim();if(rt)T=T.filter(U=>String(U.condition||"")===rt);if(!T.length)throw new Error("opened box inventory was not found");if(!rt&&new Set(T.map(U=>String(
U.condition||""))).size>1)throw new Error("box condition is ambiguous");const nt=Tt(E,T,1);E.transactions.push({id:S,type:"opening",product:f,productKey:f,category:"BOX",condition:rt||
String(T[0]?.condition||""),quantity:1,price:0,total:0,date:u,source:"chat",requestId:r,memo:`BOX開封｜${f}`,acquisitionCost:nt});q.push(S);O="opening";z=`開封獲得｜${f}`;B=
0}const D=B===null?null:B*p;const L={id:x,type:"purchase",product:o,productKey:o,category:s,condition:a,set:s==="カード"?b:"",quantity:p,price:B,total:D,date:u,store:c,source:O,
requestId:r,memo:z};const P={id:m,product:o,productKey:o,category:s,condition:a,set:s==="カード"?b:"",quantity:p,unitCost:B,acquiredAt:u,store:c,source:O,sourceTransactionId:x,requestId:r,
memo:z};if(Object.hasOwn(t,"pickupId")){const j=E.lotteries.filter(_=>_.id===t.pickupId);const T=j[0];if(!/^mobile:[a-f0-9]{64}$/.test(r)||!/^livepocket-[a-f0-9]{64}$/.test(t.pickupId)||
j.length!==1||T.source!=="livepocket"||T.status!=="当選"||T.receiptStatus!=="未受取"||v(T.title)!==v(o)||v(T.store)!==v(c)||f||t.separateReport||T.notifiedDate&&u<T.notifiedDate||
u>new Date(l+324e5).toISOString().slice(0,10)){throw Object.assign(new TypeError("invalid pickup target"),{reasonCode:"pickup-match"})}Object.assign(T,{status:"購入済",receiptStatus:"\
受取済み",receivedDate:u,updatedAt:new Date(l).toISOString()});L.pickupId=T.id}E.transactions.push(L);E.inventoryLots.push(P);q.push(x);K(E,n,q);return{state:E,duplicate:false,
mutationId:n,transactionIds:q}}function xe(e,t){const r=t.map(n=>[v(n.productKey||n.product),Number(n.quantity)]).sort((n,l)=>n[0].localeCompare(l[0],"ja"));return JSON.stringify([
e,r])}function mr(e,t,r,n){const l=$(t);if(!Array.isArray(t.counts)||t.counts.length<1||t.counts.length>100){throw new TypeError("inventory count must contain 1 to 100 products")}const o=t.
counts.map(d=>{const f=String(d?.product||"").trim();const b=String(d?.category||"パック").trim();const x=Number(d?.quantity);if(!f||f.length>180||b!=="パック"||!Number.isSafeInteger(
x)||x<0){throw new TypeError("inventory counts require a product, category パック, and a non-negative integer")}return{product:f,productKey:v(f),category:b,quantity:x}});if(new Set(
o.map(d=>d.productKey)).size!==o.length){throw new TypeError("inventory count contains duplicate product names")}const s=xe(l,o);const a=e.transactions.find(d=>d.type==="inventory-\
count"&&String(d.date||"")===l&&Array.isArray(d.counts)&&xe(l,d.counts)===s);if(a)return{state:I(e),duplicate:true,mutationId:n,transactionIds:[a.id]};const c=`chat-inventory-count\
-${r}`;if(lt(e,c)||e.inventoryLots.some(d=>String(d.id||"").startsWith(`${c}-lot-`))){throw new Error("partial duplicate inventory count detected; manual review required")}const u=I(
e);const p=[];o.forEach((d,f)=>{const b=u.inventoryLots.filter(m=>m.category==="パック"&&v(m.productKey||m.product)===d.productKey);const x=b.reduce((m,g)=>m+R(g),0);let S=Math.
abs(d.quantity-x);if(d.quantity<x){const m=[...b].sort((g,y)=>{const C=E=>E.unitCost!==null&&E.unitCost!==void 0&&E.unitCost!==""&&Number.isFinite(Number(E.unitCost));return Number(
C(g))-Number(C(y))||String(y.acquiredAt||"").localeCompare(String(g.acquiredAt||""))||String(y.id||"").localeCompare(String(g.id||""))});for(const g of m){if(!S)break;const y=Math.
min(R(g),S);g.quantity=R(g)-y;S-=y}u.inventoryLots=u.inventoryLots.filter(g=>R(g)>0)}else if(d.quantity>x){u.inventoryLots.push({id:`${c}-lot-${f+1}`,product:d.product,productKey:d.
productKey,category:"パック",condition:"未開封",quantity:d.quantity-x,unitCost:null,acquiredAt:l,store:"現物棚卸",source:"owner-inventory-count",requestId:r,memo:"オーナー報告の\
現物数で補正。取得原価は未確認。"})}p.push({product:d.product,productKey:d.productKey,category:"パック",quantity:d.quantity,beforeQuantity:x,delta:d.quantity-x})});
const h=o.reduce((d,f)=>d+f.quantity,0);u.transactions.push({id:c,type:"inventory-count",product:"現物棚卸",productKey:"現物棚卸",category:"パック",condition:"未開封",
quantity:h,price:null,total:null,date:l,store:"現物棚卸",source:"owner-report",requestId:r,counts:p,memo:String(t.memo||"オーナー報告を優先した現物数の確定。数量は報告数に合わせ、原価は推測しない。")});
K(u,n,[c]);return{state:u,duplicate:false,mutationId:n,transactionIds:[c]}}function wr(e,t,r,n){const l=String(t.product||"").trim();const o=String(t.category||"").normalize("NFKC").
trim();const s=o.toUpperCase()==="PACK"?"パック":o;const a=String(t.condition||"").trim();const c=String(t.store||t.soldTo||"").trim();const u=$(t);const p=Number(t.quantity);const h=Number(
t.unitPrice??t.price);const d=t.fee==null||String(t.fee).trim()===""?null:Number(t.fee);if(!l||!c||!Nt.has(s)||!Number.isSafeInteger(p)||p<=0||!Number.isFinite(h)||h<=0||d!==null&&
(!Number.isFinite(d)||d<0)){throw new TypeError("invalid sale fields")}const f=`chat-sale-${r}`;if(lt(e,f)){if(tt(e,n))return{state:I(e),duplicate:true,mutationId:n};throw new Error(
"sale ID exists without its mutation record; manual review required")}const b=v(l);const x=e.inventoryLots.filter(O=>R(O)>0&&O.category===s&&v(O.productKey||O.product)===b);const S=O=>s===
"BOX"?String(O||"").replace(/^シュリンク/,""):String(O||"");const m=x.filter(O=>(!a||S(O.condition)===S(a))&&(!t.cardSet||v(O.set)===v(t.cardSet)));if(s==="カード"&&new Set(
m.map(O=>v(O.set))).size>1)throw new Error("ambiguous card set");if(a&&!m.length)throw new Error("sale inventory was not found");if(!a&&new Set(m.map(O=>S(O.condition))).size>1)throw new Error(
"inventory condition is ambiguous");if(!m.length)throw new Error("sale inventory was not found");const g=I(e);const y=new Set(m.map(O=>O.id));const C=g.inventoryLots.filter(O=>y.has(
O.id));const E=Tt(g,C,p);const q={id:f,type:"sale",product:l,productKey:l,category:s,condition:a||String(C[0]?.condition||""),quantity:p,price:h,total:h*p,fee:d,date:u,store:c,soldTo:c,
source:"chat",requestId:r,acquisitionCost:E};g.transactions.push(q);K(g,n,[f]);return{state:g,duplicate:false,mutationId:n,transactionIds:[f]}}function vr(e,t,r,n){const l=$(t);const o=String(
t.product||"").trim();const s=Number(t.quantity);if(!o||!Number.isSafeInteger(s)||s<=0)throw new TypeError("invalid shrink removal");const a=I(e);const c=a.inventoryLots.filter(h=>h.
category==="BOX"&&h.condition==="あり"&&v(h.productKey||h.product)===v(o)&&(!t.store||v(h.store)===v(t.store)));if(c.length!==1)throw new Error("ambiguous or absent shrink source");
const u=c[0];if(R(u)<s)throw new Error("insufficient inventory");if(R(u)===s)u.condition="なし";else{u.quantity-=s;a.inventoryLots.push({...u,id:"unwrapped-"+r,quantity:s,condition:"\
なし"})}const p="condition-"+r;a.transactions.push({id:p,type:"condition-change",product:o,category:"BOX",quantity:s,date:l,condition:"なし",store:u.store||"",requestId:r,source:"\
chat"});K(a,n,[p]);return{state:a,duplicate:false,mutationId:n,transactionIds:[p]}}function br(e,t,r,n){const l=String(t.product||"").trim();const o=$(t);const s=Number(t.quantity);
const a=String(t.condition||"").trim();const c=String(t.store||"").trim();if(!l||!Number.isSafeInteger(s)||s<=0){throw new TypeError("invalid box opening fields")}const u=`chat-ope\
ning-${r}`;if(lt(e,u)){if(tt(e,n))return{state:I(e),duplicate:true,mutationId:n};throw new Error("opening ID exists without its mutation record; manual review required")}let p=e.inventoryLots.
filter(g=>R(g)>0&&g.category==="BOX"&&v(g.productKey||g.product)===v(l));if(a)p=p.filter(g=>String(g.condition||"").replace(/^シュリンク/,"")===a.replace(/^シュリンク/,""));
if(c)p=p.filter(g=>v(g.store)===v(c));if(!p.length)throw new Error("box inventory was not found");const h=Object.hasOwn(t,"sourceLots");let d=null;if(h){d=t.sourceLots;if(!Array.isArray(
d)||d.length<1||d.length>20||d.length!==s||!Number.isSafeInteger(t.expectedRevision)||t.expectedRevision<0){throw new TypeError("exact box source assertions and expectedRevision ar\
e required")}if(e.revision!==t.expectedRevision){const E=new Error("box opening canonical revision changed");E.name="RevisionConflict";throw E}const g=new Set;const y=new Set;const C=[];
for(const E of d){const q=String(E?.lotId||"").trim();const O=String(E?.purchaseRequestId||"").trim();const z=String(E?.store||"").trim();const B=String(E?.acquiredAt||"");const D=E?.
unitCost;if(!q||!O||!z||!G(B)||!Number.isSafeInteger(D)||D<0||E.quantity!==1||g.has(q)||y.has(O)){throw new TypeError("invalid or duplicated box source assertion")}g.add(q);y.add(O);
const L=p.find(j=>String(j.id)===q);if(!L||String(L.requestId||"")!==O||String(L.sourceTransactionId||"")!==`chat-purchase-${O}`||String(L.store||"")!==z||String(L.acquiredAt||"")!==
B||Number(L.unitCost)!==D||R(L)!==1||B>o){throw new Error("exact box source lot not found or differs from expected evidence")}const P=e.transactions.find(j=>j.id===L.sourceTransactionId);
if(!P||P.type!=="purchase"||P.category!=="BOX"||v(P.productKey||P.product)!==v(l)||String(P.requestId||"")!==O||String(P.store||"")!==z||String(P.date||"")!==B||Number(P.price)!==D||
Number(P.quantity)<1){throw new Error("source lot and original purchase transaction do not match")}C.push(L)}p=C}else if(p.length!==1){throw new Error("box source lots are ambiguou\
s; explicit sourceLots and expectedRevision required")}const f=I(e);const b=new Set(p.map(g=>g.id));const x=f.inventoryLots.filter(g=>b.has(g.id));const S=Tt(f,x,s);const m={id:u,type:"\
opening",product:l,productKey:l,category:"BOX",condition:"開封済み",quantity:s,price:0,total:0,date:o,store:c,source:"chat",requestId:r,acquisitionCost:S,memo:String(t.memo||`B\
OX開封｜${l}`),...d?{sourceLotIds:d.map(g=>g.lotId),sourcePurchaseRequestIds:d.map(g=>g.purchaseRequestId)}:{}};f.transactions.push(m);K(f,n,[u]);return{state:f,duplicate:false,
mutationId:n,transactionIds:[u]}}var _t=class extends Error{};function ke(e){if(!Array.isArray(e)||e.length===0)return null;const t=[];for(const r of e){const n=v(r?.product);const l=r?.
amountYen;if(!n||!Number.isSafeInteger(l)||l<0)return null;t.push(JSON.stringify([n,l]))}return JSON.stringify(t.sort())}function Sr(e,t,r,n){const l=String(t.product||"").trim();const o=String(
t.category||"").trim();const s=String(t.store||t.soldTo||"").trim();const a=$(t);const c=Number(t.quantity??1);const u=t.totalPrice??t.saleTotal;const p=t.unitPrice??t.price;const h=p==
null?Number(u)/c:Number(p);const d=u==null?Math.round(h*c):Number(u);const f=t.fee==null||String(t.fee).trim()===""?null:Number(t.fee);const b=Array.isArray(t.breakdown)?t.breakdown.
map(y=>({product:String(y?.product||"").trim(),amountYen:Number(y?.amountYen),quantity:y?.quantity==null?null:Number(y.quantity)})):[];if(!l||!s||!Nt.has(o)||!Number.isSafeInteger(
c)||c<=0||!Number.isSafeInteger(d)||d<=0||!Number.isFinite(h)||h<=0||f!==null&&(!Number.isFinite(f)||f<0)||Math.round(h*c)!==d||b.some(y=>!y.product||!Number.isSafeInteger(y.amountYen)||
y.amountYen<0||y.quantity!==null&&(!Number.isSafeInteger(y.quantity)||y.quantity<=0))||b.length&&b.reduce((y,C)=>y+C.amountYen,0)!==d){throw new TypeError("invalid aggregate sale f\
ields")}const x=`chat-sale-${r}`;if(lt(e,x)){if(tt(e,n))return{state:I(e),duplicate:true,mutationId:n};throw new Error("sale ID exists without its mutation record; manual review re\
quired")}const S=ke(b);if(S&&e.transactions.some(y=>y.type==="sale"&&y.saleMode==="aggregate"&&y.date===a&&v(y.store||y.soldTo)===v(s)&&y.total===d&&ke(y.breakdown)===S)){throw new _t(
"matching aggregate sale requires review")}const m=I(e);const g={id:x,type:"sale",saleMode:"aggregate",product:l,productKey:v(l),category:o,condition:String(t.condition||""),quantity:c,
price:h,total:d,fee:f,date:a,store:s,soldTo:s,source:"chat",requestId:r,breakdown:b,inventoryEffect:"none",acquisitionCost:null,memo:String(t.memo||"開封済みカードのまとめ売却｜在庫は開封時に減算済み")};
m.transactions.push(g);K(m,n,[x]);return{state:m,duplicate:false,mutationId:n,transactionIds:[x]}}function xr(e,t,r,n){const l=String(t.product||"").trim();const o=$(t);const s=Number(
t.quantity);const a=String(t.store||"").trim();if(!l||!Number.isSafeInteger(s)||s<=0)throw new TypeError("invalid pack opening fields");const c=`chat-opening-${r}`;if(lt(e,c)){if(tt(
e,n))return{state:I(e),duplicate:true,mutationId:n};throw new Error("opening ID exists without its mutation record; manual review required")}let u=e.inventoryLots.filter(S=>R(S)>0&&
S.category==="パック"&&v(S.productKey||S.product)===v(l));const p=new Set(Se(t));if(p.size)u=u.filter(S=>p.has(String(S.requestId||"")));if(a)u=u.filter(S=>v(S.store)===v(a));if(!u.
length)throw new Error("pack inventory was not found");if(u.length>1&&!p.size)throw new Error("pack source lot is ambiguous; provide sourcePurchaseRequestId");const h=I(e);const d=new Set(
u.map(S=>S.id));const f=h.inventoryLots.filter(S=>d.has(S.id));const b=Tt(h,f,s);const x=a||String(f[0]?.store||"");h.transactions.push({id:c,type:"opening",product:l,productKey:l,
category:"パック",condition:"開封済み",quantity:s,price:0,total:0,date:o,store:x,source:"chat",requestId:r,memo:String(t.memo||"パック開封｜シングルは別途報告"),
acquisitionCost:b,acquisitionCostBasis:"購入履歴のみ保持"});K(h,n,[c]);return{state:h,duplicate:false,mutationId:n,transactionIds:[c]}}function kr(e,t,r,n){const l=t.type===
"lottery-result-exact";const{livePocketKey:o,resultDate:s="",resultDateEnd:a="",resultDateOpenEnded:c="",saleStart:u="",saleEnd:p=""}=t;const h=String(t.title||"").trim();const d=String(
t.store||"").trim();const f=l?"":$(t,"applicationDate");if(!/^lottery:v1:[a-f0-9]{64}$/.test(o)||!h||h.length>200||!d||d.length>120||!(l?["当選","落選"].includes(t.status)&&G(s):
t.status==="応募済")||[s,a,u,p,t.receiveDeadline,t.purchaseDeadline].some(g=>g&&!G(g))||Boolean(u)!==Boolean(p)||u>p||a&&(!s||a<s)||c&&(c!=="yes"||!s||a)||l&&(a||c))throw new TypeError(
"invalid LivePocket lottery evidence");const b=`livepocket-${o.slice("lottery:v1:".length)}`;const x=I(e);const S=x.lotteries.filter(g=>g.id===b);if(S.length>1)throw new Error("amb\
iguous LivePocket application");let m=S[0];if(!m){const g=x.lotteries.some(y=>!String(y.id||"").startsWith("livepocket-")&&v(y.store)===v(d)&&v(y.title||y.product)===v(h)&&(!y.resultDate||
!s||l&&!y.applicationDate||String(y.resultDate).slice(0,10)>=s&&String(y.resultDate).slice(0,10)<=(a||s)));if(g)throw Object.assign(new Error("possible preexisting LivePocket appli\
cation"),{reasonCode:"ambiguous-target"});m={id:b,title:h,store:d,source:"livepocket",status:"応募済",receiptStatus:"対象外",createdAt:new Date(n).toISOString()};x.lotteries.
push(m)}if(m.source!=="livepocket"||v(m.title)!==v(h)||v(m.store)!==v(d)){throw Object.assign(new Error("conflicting LivePocket event details"),{reasonCode:"ambiguous-target"})}if(l){
if(["当選","落選"].includes(m.status)&&m.status!==t.status||t.status==="落選"&&(m.status==="購入済"||m.receiptStatus==="受取済み")){throw Object.assign(new Error("conf\
licting LivePocket result"),{reasonCode:"invalid-transition"})}if(m.status!=="購入済"&&m.receiptStatus!=="受取済み"){m.status=t.status;m.receiptStatus=t.status==="当選"?"未\
受取":"対象外"}m.notifiedDate=s;m.resultDate??(m.resultDate="")}else{m.applicationDate=f;Object.assign(m,{resultDate:s,resultDateEnd:a,resultDateOpenEnded:c});if(t.announcementHint)
m.announcementHint=t.announcementHint}for(const g of["saleStart","saleEnd","receiveDeadline","purchaseDeadline"]){if(t[g]&&(l||!m[g]))m[g]=t[g]}m.updatedAt=new Date(n).toISOString();
K(x,r,[]);return{state:x,duplicate:false,mutationId:r,lotteryIds:[b]}}function Dr(e,t,r,n,l){const o=String(t.title||t.product||"").trim();const s=String(t.store||"").trim();const a=String(
t.status||"応募済").trim();const c=$(t,"applicationDate");if(!o||!s||!gr.has(a)||!["応募前","応募済"].includes(a))throw new TypeError("invalid lottery application fields");
for(const y of["deadline","resultDate","receiveDeadline"]){if(t[y]&&!G(t[y]))throw new TypeError(`${y} must be a valid YYYY-MM-DD date`)}const u=t.quantity==null||t.quantity===""?null:
Number(t.quantity);if(u!==null&&(!Number.isSafeInteger(u)||u<=0)){throw new TypeError("lottery quantity must be a positive integer")}const p=t.unitPrice==null||t.unitPrice===""?null:
Number(t.unitPrice);const h=t.officialMsrpYen==null||t.officialMsrpYen===""?null:Number(t.officialMsrpYen);if(p!==null&&(!Number.isSafeInteger(p)||p<0)||h!==null&&(!Number.isSafeInteger(
h)||h<0)){throw new TypeError("lottery reference prices must be non-negative integers")}const d=t.expectedPurchaseTotal==null||t.expectedPurchaseTotal===""?null:Number(t.expectedPurchaseTotal);
if(d!==null&&(!Number.isSafeInteger(d)||d<0)){throw new TypeError("lottery expectedPurchaseTotal must be a non-negative integer")}const f=String(t.officialProductUrl||"").trim();if(f&&
(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(f)||f.length>1024)){throw new TypeError("official product URL must be HTTPS")}const b=String(t.owner||"").trim();const x=e.lotteries.
some(y=>v(y.title)===v(o)&&v(y.store)===v(s)&&String(y.applicationDate||"")===c&&(!b||!String(y.owner||"").trim()||v(y.owner)===v(b))&&(!String(t.deadline||"")||!String(y.deadline||
"")||String(y.deadline)===String(t.deadline)));if(x)throw new Error("lottery application may already exist; manual review required");const S=`chat-lottery-${r}`;const m=e.lotteries.
filter(y=>String(y.id||"")===S);if(m.length){if(m.length===1&&tt(e,n))return{state:I(e),duplicate:true,mutationId:n};throw new Error("lottery ID exists without its mutation record;\
 manual review required")}const g=I(e);g.lotteries.push({id:S,title:o,store:s,status:a,deadline:String(t.deadline||""),resultDate:String(t.resultDate||""),receiveDeadline:String(t.
receiveDeadline||""),receiptStatus:a==="当選"?"未受取":a==="購入済"?"受取済み":"対象外",receivedDate:"",memo:String(t.memo||""),owner:String(t.owner||""),applicationDate:c,
source:"chat",requestId:r,evidenceType:t.evidenceType==="screenshot"?"screenshot":"chat-report",product:String(t.product||o),productId:String(t.productId||""),category:String(t.category||
""),quantity:u,shrinkStatus:String(t.shrinkStatus||"未選択"),unitPrice:p,officialMsrpYen:h,officialProductUrl:f,officialMsrpCheckedAt:String(t.officialMsrpCheckedAt||""),expectedPurchaseTotal:d,
paymentStatus:String(t.paymentStatus||"未購入・未支出"),createdAt:new Date(l).toISOString(),updatedAt:new Date(l).toISOString()});K(g,n,[]);return{state:g,duplicate:false,mutationId:n,
lotteryIds:[S]}}function dt(e){const t=v(e);if(t.includes("ハドウシーカー"))return"pokemon:hadou-seeker";if(t.includes("ストームエメラルダ"))return"pokemon:storm-em\
erald";return t}function Q(e){const t=v(e);if(["本人","本人分"].includes(t))return"self";if(["嫁分","妻分","家族分","配偶者分"].includes(t))return"family";return t}
function Vt(e,t){const r=dt(t.title||t.product);const n=v(t.store);const l=Q(t.owner);return dt(e.title||e.product)===r&&v(e.store)===n&&(!l||!Q(e.owner)||Q(e.owner)===l)}function Oe(e,t,r){
const n=e.lotteries.filter(o=>Vt(o,t));if(!r)return n;const l=n.filter(o=>String(o.resultDate||"").slice(0,10)===r);if(l.length)return l;return n.filter(o=>!String(o.resultDate||"").
trim())}function gt(e,t,r,n){e.automation=e.automation&&typeof e.automation==="object"?e.automation:{};e.automation[t]=Array.isArray(e.automation[t])?e.automation[t]:[];e.automation[t].
push(r);e.automation[t]=e.automation[t].slice(-n)}function Er(e,t,r,n,l){const o=String(t.status||"");const s=$(t,"resultDate");if(!["当選","落選"].includes(o))throw new TypeError(
"lottery result status must be 当選 or 落選");const a=e.lotteries.filter(d=>Vt(d,t));const c=Oe(e,t,s);if(c.length>1)throw Object.assign(new Error("lottery result match is ambi\
guous"),{reasonCode:"ambiguous-target"});if(c.length===0){if(a.length){throw Object.assign(new Error("lottery result date does not match an existing application"),{reasonCode:"date\
-mismatch"})}const d=String(t.title||t.product||"").trim();const f=String(t.product||d).trim();const b=String(t.store||"").trim();const x=String(t.owner||"").trim();const S=String(
t.category||"").trim();const m=Number(t.quantity);const g=String(t.evidenceType||"");if(o!=="当選"||t.createConfirmedWinIfMissing!==true||!["screenshot","chat-report"].includes(g)||
!d||!f||!b||!x||!Nt.has(S)||!Number.isSafeInteger(m)||m<=0){throw Object.assign(new Error("lottery result target was not found"),{reasonCode:"target-not-found"})}const y=`chat-lott\
ery-${r}`;if(e.lotteries.some(j=>String(j.id||"")===y)){throw Object.assign(new Error("lottery result ID exists without its mutation record"),{reasonCode:"invalid-transition"})}const C=(j,T)=>{
if(j==null||j==="")return null;const _=Number(j);if(!Number.isSafeInteger(_)||_<0)throw new TypeError(`lottery ${T} must be a non-negative integer`);return _};const E=String(t.applicationDate||
"");if(E&&!G(E))throw new TypeError("applicationDate must be a valid YYYY-MM-DD date");const q=t.deadline?$(t,"deadline"):"";const O=t.receiveDeadline?$(t,"receiveDeadline"):"";const z=C(
t.unitPrice,"unitPrice");const B=C(t.officialMsrpYen,"officialMsrpYen");const D=C(t.expectedPurchaseTotal,"expectedPurchaseTotal");const L=String(t.officialProductUrl||"").trim();if(L&&
(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(L)||L.length>1024)){throw new TypeError("official product URL must be HTTPS")}const P=I(e);P.lotteries.push({id:y,title:d,store:b,status:"\
当選",deadline:q,resultDate:s,receiveDeadline:O,receiptStatus:"未受取",receivedDate:"",memo:String(t.memo||""),owner:x,applicationDate:E,source:"chat",requestId:r,evidenceType:g,
product:f,productId:String(t.productId||""),category:S,quantity:m,shrinkStatus:String(t.shrinkStatus||"未選択"),unitPrice:z,officialMsrpYen:B,officialProductUrl:L,officialMsrpCheckedAt:String(
t.officialMsrpCheckedAt||""),expectedPurchaseTotal:D,paymentStatus:String(t.paymentStatus||"未購入・未支出"),createdAt:new Date(l).toISOString(),updatedAt:new Date(l).toISOString()});
gt(P,"chatLotteryResultIds",r,500);K(P,n,[]);return{state:P,duplicate:false,mutationId:n,lotteryIds:[y],createdFromConfirmedResult:true}}const u=I(e);const p=u.lotteries.find(d=>d.
id===c[0].id);if(o==="落選"&&(p.status==="購入済"||p.receiptStatus==="受取済み"))throw new Error("cannot mark a purchased or received lottery as lost");if(!(o==="当選"&&
(p.status==="購入済"||p.receiptStatus==="受取済み")))p.status=o;p.resultDate=s;if(o==="当選"&&t.receiveDeadline)p.receiveDeadline=$(t,"receiveDeadline");if(o==="落選"&&p.
receiptStatus!=="受取済み"){p.receiptStatus="対象外";p.receivedDate=""}else if(o==="当選"&&!["未受取","受取済み"].includes(String(p.receiptStatus||""))){p.receiptStatus=
"未受取"}const h=String(t.memo||"").trim();if(h&&!String(p.memo||"").includes(h))p.memo=[String(p.memo||"").trim(),h].filter(Boolean).join("｜");p.updatedAt=new Date(l).toISOString();
gt(u,"chatLotteryResultIds",r,500);K(u,n,[]);return{state:u,duplicate:false,mutationId:n,lotteryIds:[p.id]}}var ft=class extends Error{};function Or(e,t,r,n,l){const o=t.verifiedBoxPurchase;
if(!o||typeof o!=="object"||Array.isArray(o))throw new TypeError("verified box purchase is required");const{lotteryId:s,orderId:a,condition:c,quantity:u,unitCost:p}=o;const h=$(t,"\
receivedDate");const d=$(t,"resultDate");const f=$(o,"purchaseDate");const b=Q(t.owner);const x=String(t.product||t.title||"").trim();const S=String(t.store||"").trim();if(!b||!x||
!S||!String(s||"").trim()||typeof a!=="string"||!/^[A-Za-z0-9._:-]{1,120}$/.test(a)||!["シュリンクあり","シュリンクなし"].includes(c)||!Number.isSafeInteger(u)||u<=0||
!Number.isSafeInteger(p)||p<=0||!Number.isSafeInteger(p*u)||f>h||d>h){throw new TypeError("verified box purchase fields are incomplete")}const m=e.lotteries.filter(D=>D.id===s);const g=m[0];
if(m.length!==1||!Vt(g,t)||Q(g.owner)!==b||String(g.resultDate||"").slice(0,10)!==d||dt(x)!==dt(g.title||g.product)||![g.orderNumber,g.receiptOrderId].some(D=>D===a)||g.orderNumber&&
g.orderNumber!==a||g.receiptOrderId&&g.receiptOrderId!==a||g.category&&g.category!=="BOX"||g.quantity!=null&&Number(g.quantity)!==u||!["当選","購入済"].includes(g.status)||g.receiptReportedDate&&
h>g.receiptReportedDate||g.receivedDate&&g.receivedDate!==h){throw new ft("verified order does not match one winning application")}if(e.lotteries.some(D=>D!==g&&v(D.store)===v(S)&&
[D.orderNumber,D.receiptOrderId].includes(a))){throw new ft("order is linked to multiple lottery records")}const y=D=>[D.productKey,D.product].some(L=>L&&dt(L)===dt(x));const C=D=>D.
sourceLotteryId===s||D.orderNumber===a&&v(D.store)===v(S)||!D.sourceLotteryId&&(!D.orderNumber||!D.store)&&y(D)&&(!D.store||v(D.store)===v(S));if(e.transactions.some(D=>D.type==="p\
urchase"&&C(D))||e.inventoryLots.some(C))throw new ft("existing purchase or stock requires reconciliation");const E=Ee(e,{product:x,category:"BOX",condition:c==="シュリンクあり"?
"あり":c,quantity:u,unitCost:p,date:f,store:S},r,n);const q=E.state;const O=q.lotteries.find(D=>D.id===s);const z=q.transactions.find(D=>D.id===E.transactionIds[0]);const B=q.inventoryLots.
find(D=>D.sourceTransactionId===z.id);Object.assign(z,{sourceLotteryId:s,orderNumber:a});Object.assign(B,{sourceLotteryId:s,acquiredAt:h});Object.assign(O,{status:"購入済",receiptStatus:"\
受取済み",receivedDate:h,updatedAt:new Date(l).toISOString()});gt(q,"chatLotteryReceiptIds",r,500);at(q);return{...E,lotteryIds:[s]}}var bt=class extends Error{};function De(e){
return v(e).replace(/^ポケモンカードゲームmega拡張パック/,"").replace(/box$/,"").replace(/^[「『]+|[」』]+$/g,"")}function Cr(e,t,r,n,l){const o=Q(t.owner);const s=De(
t.title||t.product);const a=v(t.store);const c=$(t,"reportedDate");const u=t.receivedDate?$(t,"receivedDate"):"";const p=t.resultDate?$(t,"resultDate"):"";const h=u||c;if(t.receiptStatusOnly!==
true||!["self","family"].includes(o)||!s||!a||u&&u>c||p&&p>h||Object.hasOwn(t,"verifiedBoxPurchase"))throw new TypeError("invalid delivery status report");const d=e.lotteries.filter(
g=>{const y=Q(g.owner);const C=String(g.resultDate||"").slice(0,10);return De(g.title||g.product)===s&&v(g.store)===a&&(!y||y===o)&&(!C||C<=h)&&(!p||C===p)&&["当選","購入済"].
includes(g.status)});const f=d[0];if(d.length!==1||!f?.id||e.lotteries.filter(g=>g.id===f.id).length!==1||Q(f.owner)!==o||f.category&&f.category!=="BOX"||f.quantity!=null&&Number(f.
quantity)!==1){throw new bt("delivery does not match exactly one confirmed household BOX win")}const b=String(f.receivedDate||"");const x=String(f.receiptReportedDate||"");if(b&&u&&
b!==u||x&&u&&u>x){throw new bt("delivery date conflicts with previous evidence")}if(f.receiptStatus==="受取済み"&&(b||!u)){return{state:I(e),duplicate:true,mutationId:n,lotteryIds:[
f.id]}}const S=I(e);const m=S.lotteries.find(g=>g.id===f.id);m.receiptStatus="受取済み";m.receivedDate=u||b;m.receiptReportedDate=x||c;m.updatedAt=new Date(l).toISOString();gt(
S,"chatLotteryReceiptIds",r,500);K(S,n,[]);return{state:S,duplicate:false,mutationId:n,lotteryIds:[m.id]}}function Nr(e,t,r,n,l){const o=String(t.receivedDate||t.date||"");if(!G(o))
throw new TypeError("receivedDate must be a valid YYYY-MM-DD date");const s=t.resultDate?$(t,"resultDate"):"";const a=Oe(e,t,s);if(a.length!==1)throw new Error(a.length?"lottery re\
ceipt match is ambiguous":"lottery receipt target was not found");const c=a[0];if(!["当選","購入済"].includes(String(c.status||""))&&c.receiptStatus!=="受取済み")throw new Error(
"only a winning lottery can be received");if(c.receiptStatus==="受取済み"){if(String(c.receivedDate||"")!==o)throw new Error("lottery receipt date conflicts with the recorded r\
eceipt");return{state:I(e),duplicate:true,mutationId:n,lotteryIds:[c.id]}}const u=I(e);const p=u.lotteries.find(h=>h.id===c.id);p.status="購入済";p.receiptStatus="受取済み";
p.receivedDate=o;p.updatedAt=new Date(l).toISOString();gt(u,"chatLotteryReceiptIds",r,500);K(u,n,[]);return{state:u,duplicate:false,mutationId:n,lotteryIds:[p.id]}}function Tr(e,t,r,n,l){
const o=Array.isArray(t.resultDates)?[...new Set(t.resultDates.map(String))]:[];const s=String(t.status||"");if(!o.length||o.some(p=>!G(p))||!["当選","落選"].includes(s))throw new TypeError(
"invalid lottery bulk fields");const a=e.lotteries.filter(p=>o.includes(String(p.resultDate||"").slice(0,10)));if(!a.length)throw new Error("lottery bulk targets were not found");if(a.
some(p=>p.status==="購入済"||p.receiptStatus==="受取済み"))throw new Error("bulk result includes a purchased or received lottery");const c=I(e);let u=0;for(const p of c.lotteries.
filter(h=>a.some(d=>d.id===h.id))){const h=JSON.stringify(p);p.status=s;if(s==="落選"){p.receiptStatus="対象外";p.receivedDate=""}else if(p.receiptStatus!=="受取済み")p.receiptStatus=
"未受取";p.updatedAt=new Date(l).toISOString();if(JSON.stringify(p)!==h)u++}gt(c,"chatLotteryBulkIds",r,200);K(c,n,[]);return{state:c,duplicate:false,mutationId:n,updated:u,matched:a.
length}}function It(e,t,{now:r=Date.now(),allowStockReceipt:n=false,allowStatusReceipt:l=false}={}){yr(e);if(!Number.isFinite(r)||r<0)throw new TypeError("now must be a non-negativ\
e timestamp");if(!t||typeof t!=="object"||Array.isArray(t))throw new TypeError("command must be an object");const{requestId:o,type:s,mutationId:a}=hr(t);if(s==="lottery-receipt"&&Object.
hasOwn(t,"verifiedBoxPurchase")&&!n){throw new ft("verified stock receipt is not enabled on this host")}if(s==="lottery-receipt"&&Object.hasOwn(t,"receiptStatusOnly")){if(!l)throw new bt(
"delivery status report requires the configured intake");if(tt(e,a))return{state:I(e),duplicate:true,mutationId:a};return Cr(e,t,o,a,r)}if(tt(e,a))return{state:I(e),duplicate:true,
mutationId:a};if(["lottery","lottery-result-exact"].includes(s)&&Object.hasOwn(t,"livePocketKey")){return kr(e,t,a,r)}if(["purchase","sale","open-box","open-packs","remove-shrink"].
includes(s)){const c=o.startsWith("mobile:");const u=s.startsWith("open-")?"opening":s==="remove-shrink"?"condition-change":s;const p=s==="open-packs"||t.category==="PACK"?"パック":
s==="open-box"||s==="remove-shrink"?"BOX":t.category;const h=v(t.store||t.soldTo);const d=e.transactions.some(f=>(c||String(f.requestId||"").startsWith("mobile:"))&&!(s==="purchase"&&
t.pickupId&&f.pickupId&&f.pickupId!==t.pickupId)&&f.type===u&&f.date===t.date&&f.category===p&&v(f.product||f.productKey)===v(t.product)&&Number(f.quantity)===Number(t.quantity)&&(!h||
!v(f.store||f.soldTo)||v(f.store||f.soldTo)===h));if(d&&!(c&&t.separateReport===true)){throw Object.assign(new TypeError("ambiguous matching report"),{reasonCode:"report-match"})}}
switch(s){case"purchase":return Ee(e,t,o,a,r);case"inventory-count":return mr(e,t,o,a);case"sale":return wr(e,t,o,a);case"remove-shrink":return vr(e,t,o,a);case"open-box":return br(
e,t,o,a);case"sale-aggregate":return Sr(e,t,o,a);case"open-packs":return xr(e,t,o,a);case"lottery":return Dr(e,t,o,a,r);case"lottery-result-exact":return Er(e,t,o,a,r);case"lottery\
-receipt":return Object.hasOwn(t,"verifiedBoxPurchase")?Or(e,t,o,a,r):Nr(e,t,o,a,r);case"lottery-bulk":return Tr(e,t,o,a,r);default:throw new Error(`command type ${s||"(empty)"} is\
 not implemented; manual review required`)}}function qt(e){if(e!=="sha256")throw Error();return{update:t=>({digest:()=>Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,t,Utilities.Charset.UTF_8).map(r=>(r&255).toString(
16).padStart(2,"0")).join("")})}}var Ir=e=>qt("sha256").update(JSON.stringify(e)).digest("hex");var xt=e=>String(e??"").normalize("NFKC").trim();var Jt=e=>xt(e).toLowerCase().replace(/\s+/g,"");var Ce=["購入","受\
取","注文","売却","開封","シュリンク除去"];var Ne=["BOX","パック","カード"];var Te=["","あり","なし","未開封","対象外","良品"];var St=e=>String(e??"").
replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function Ie(e,t,r=false){const n=xt(e).replace(/B\s*O\s*X/gi,"BOX").replace(/(\d)\s+円/g,
"$1円").replace(/\r/g,"").replace(/(\d),(?=\d{3})/g,"$1");const l=n.split("\n").map(xt);const o=f=>l.find(b=>b.startsWith(f+":"))?.slice(f.length+1).trim();const s=l.map(f=>f.replace(
/^20\d\d[年/-]\d{1,2}[月/-]\d{1,2}日?\s*/,"").match(/^(.+?)\s*(\d+)\s*(BOX|パック|枚|シングル)(?:\s|$|購入|受取|開封|売却)/i)).filter(Boolean);const a=s.length===
1?s[0]:null;const c=a?.[1].replace(/^(購入|売却|受取|開封)\s+/,"").replace(/シュリンク(あり|なし)/,"").trim()||"";const u=c.split(/で(?=.+)/);const p=/シュリンク(?:除去|を?外した|を?剥がした)/.
test(n)?"シュリンク除去":/受取予定|受取前|未受取|発送済/.test(n)?"注文":/受取|受け取り|受け取った|届いた/.test(n)?"受取":/注文|予約|発送|通販.*購入/.
test(n)?"注文":/売却|売った/.test(n)?"売却":/(?<!未)開封(?!用)/.test(n)?"開封":/購入|買った/.test(n)?"購入":"";const h=n.match(/(20\d\d)[年/-](\d{1,2})[月/-](\d{1,2})/);
const d=o("単価")||n.match(/(?:単価|各|@)\s*([0-9]+)(?=円|\s|$)/)?.[1]||(a?.[2]==="1"&&n.match(/\d+円/g)?.length===1&&!/[\d.,][.,]\d/.test(n)?n.match(/(\d+)円/)[1]:"");return{
kind:p,date:h?[h[1],h[2].padStart(2,"0"),h[3].padStart(2,"0")].join("-"):r?"":t,product:o("商品名")||(u.length===2?u[1].trim():c),store:o("店舗")||(u.length===2?u[0].trim():""),
quantity:o("数量")||a?.[2]||"",category:o("分類")||(a?/枚|シングル/.test(a[3])?"カード":a[3].toUpperCase():""),condition:n.match(/シュリンク(あり|なし)/)?.[1]||
"",price:r&&/\d[.,]+\d/.test(n)?"":d.replace(/円$/,""),fee:o("費用")?.replace(/円$/,"")||"",cardSet:o("型番")||"",multiple:s.length>1}}function Ht(e){const{kind:t,date:r,product:n,
store:l,category:o,condition:s,quantity:a,price:c,fee:u,cardSet:p,separate:h}=Object.fromEntries(Object.entries({store:"",cardSet:"",condition:"",price:"",fee:"",separate:"",...e}).
map(([S,m])=>[S,xt(m)]));if(!Ce.includes(t)||t==="注文"||!Ne.includes(o)||!Te.includes(s)||!n||n.length>(e.pickup?200:160)||l.length>(e.pickup?120:100)||p.length>80||h.length>80||
!/^[1-9]\d{0,3}$/.test(a)||!/^20\d\d-\d\d-\d\d$/.test(r)||![u,c].every(S=>/^\d{0,9}$/.test(S))||o==="BOX"&&s==="良品")throw new TypeError("invalid input");const d=t==="売却"?"s\
ale":t==="開封"?o==="BOX"?"open-box":"open-packs":t==="シュリンク除去"?"remove-shrink":"purchase";if(d==="sale"&&(!l||!Number(c))||t==="開封"&&o==="カード"||d==="remo\
ve-shrink"&&o!=="BOX")throw new TypeError("invalid input");const f=xt(e.pickup);if(f&&(t!=="受取"||!/^livepocket-[a-f0-9]{64}$/.test(f)||h))throw new TypeError("invalid pickup");
const b="mobile:"+Ir(f?["pickup",f]:[d,r,Jt(l),Jt(n),o,Number(a),Jt(h)]);const x={requestId:b,type:d,date:r,product:n,store:l,category:o,condition:s,quantity:Number(a)};if(f)x.pickupId=
f;if(h)x.separateReport=true;if(o==="カード"&&p)x.cardSet=p;if(d==="purchase")Object.assign(x,c?{unitCost:Number(c)}:{costUnknown:true});if(d==="sale")Object.assign(x,{unitPrice:Number(
c),fee:u?Number(u):null});return x}function qe(e,t={},r="",n=""){const l=(s,a,c="text",u=false)=>"<label>"+a+'<input name="'+s+'" type="'+c+'" value="'+St(t[s]??(s==="date"?e:""))+'" '+(u?"required ":"")+(c==="numbe\
r"?'inputmode="numeric" min="0"':"")+"></label>";const o=(s,a,c)=>"<label>"+a+'<select name="'+s+'">'+c.map(u=>'<option value="'+u+'"'+(t[s]===u?" selected":"")+">"+(u||"指定なし")+
"</option>").join("")+"</select></label>";return`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>取引の報告 · Toreca Vault</title><style>
body{margin:auto;padding:20px;max-width:480px;background:#0b1220;color:#eef5fa;font:16px/1.6 sans-serif}
a,strong{color:#7be0c3}form{background:#142238;padding:16px;border-radius:18px;margin:16px 0}
input,select,textarea,button{display:block;width:100%;box-sizing:border-box;background:#0b1220;color:white;border:1px solid #42566c;border-radius:9px;padding:12px;font-size:16px;ma\
rgin:4px 0 14px}
button{background:#80e3c6;color:#0b1220;font-weight:bold;margin:16px 0 0}small{color:#bfd0dc}
</style><a href="/app">← 資産</a>　<a href="/app#history">取引履歴</a><h2>取引の報告</h2>
<strong role="status">${St(r)}</strong>
${n?'<form method="post" action="/app/report"><input type="hidden" name="receipt" value="'+St(n)+'"><button name="action" value="status">反映状況を確認</button></form>':""}
${t.pickup?"<p>LivePocket 受取 · "+St(t.pickup.slice(-6))+'　<a href="/app/report">通常の報告に戻る</a></p>':`
<label>レシート写真（端末内で読み取り）<input id="receipt-photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
<small id="receipt-status" aria-live="polite">写真は送信されません。読み取った文字は送信前に編集できます。</small>
<script defer src="/app/receipt/tesseract.min.js"></script><script defer src="/app/receipt/reader.js"></script>
<form method="post" action="/app/report"><input type="hidden" id="from-photo" name="fromPhoto" value=""><label>短文・レシートの文字（1商品ずつ）<textarea rows="3" name="text" maxlength="2000" requ\
ired placeholder="購入 商品A 2BOX 各5500円"></textarea></label>
<button name="action" value="preview">入力欄に反映</button></form>`}
<form method="post" action="/app/report">
${t.pickup?'<input type="hidden" name="pickup" value="'+St(t.pickup)+'">':""}
<small>内容を確認してください。注文は在庫に入りません。金額不明は空欄、費用なしは0円です。</small>
${o("kind","報告内容",t.pickup?["受取"]:["",...Ce])}${l("date","取引日","date",true)}${l("product","商品名","text",true)}
${o("category","分類",["",...Ne])}${l("quantity","数量","number",true)}${o("condition","状態・シュリンク",Te)}
${l("cardSet","カード型番")}${l("store","店舗・売却先")}${l("price","購入・売却の単価（円）","number")}${l("fee","売却費用の合計（円）","number")}
${t.pickup?"":`<small>同じ日・同じ店で同じ商品を同数、別に取引した時だけ入力してください。再送時は同じ番号を使います。</small>
${l("separate","別取引の識別番号")}`}<button name="action" value="submit">内容を確認して送信</button></form></html>`}var Wt=e=>qt("sha256").update(e).digest("hex");var At=()=>new Date(Date.now()+324e5).toISOString().slice(0,10);var kt="vault3:";function Dt(e,t=e.getProperty(kt+"head")){if(!t)return Ut();
if(!["a","b"].includes(t))throw Error("pointer");const r=kt+t;const{n,sum:l}=JSON.parse(e.getProperty(r));if(!Number.isInteger(n)||n<1||n>28)throw Error("chunks");const o=e.getProperties();
const s=Array.from({length:n},(c,u)=>o[r+u]).join("");if(Wt(s)!==l)throw Error("checksum");const a=JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(s),"applicat\
ion/gzip")).getDataAsString("UTF-8"));at(a);return a}function Zt(e,t){at(t);const r=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(t),"application/json")).getBytes());
const n=r.match(/.{1,7900}/g);if(n.length>28)throw Error("capacity");const l=e.getProperty(kt+"head")==="a"?"b":"a";const o=kt+l;e.setProperties({[o]:JSON.stringify({n:n.length,sum:Wt(
r)}),...Object.fromEntries(n.map((s,a)=>[o+a,s]))});if(Dt(e,l).revision!==t.revision)throw Error("verify");e.setProperty(kt+"head",l);return Dt(e)}function ht(e,t={},r=""){const n=be(
e,e.revision,String(t.month||""),new Date,String(t.type||"all"),"",{reporting:true,selectedDate:String(t.date||"")}).replace("STAGING · ","").replace("Toreca Vault · ステージング",
"Toreca Vault").replace(/<div class="warning">.*?<\/div>/,'<div class="warning">本人限定 · この台帳の登録分のみ集計しています。旧版のデータは含みません。</div>');
return{html:n,message:r,view:["inventory","calendar","history"].includes(t.view)?t.view:"top",focus:!!t.date}}function et(e={},t=""){const r=qe(At(),e,t).replace(/<script[^>]*><\/script>/g,
"").replace("端末内で読み取り","端末内で確認").replace("写真は送信されません。読み取った文字は送信前に編集できます。","写真は端末内だけで表示します。文字\
認識非対応の機種では商品・金額を入力してください。");return{html:r,view:"report"}}function qr(){return HtmlService.createHtmlOutput(`<!doctype html><html l\
ang="ja"><head><meta charset="utf-8"><style id="theme"></style></head><body style="background:#0b1220;color:#eef5fa"><div id="notice" role="status" style="padding:12px;text-align:c\
enter;color:#80e3c6">Toreca Vault を読み込み中…</div><div id="screen"></div><script>const $=s=>document.querySelector(s);
const host=$('#screen'), note=$('#notice');
let busy=false;
function send(action,options={},form={}){
  if(busy)return;
  busy=true;
  note.textContent=action==='submit'?'保存を確認中…':'読み込み中…';
  window.scrollTo(0,0);
  google.script.run.withFailureHandler(()=>{
    busy=false;
    note.textContent='処理結果を確認できません。再読み込みして履歴をご確認ください。';
  }).withSuccessHandler(show).vaultRequest({action,options,form});
}
function show(result){
  busy=false;
  const doc=new DOMParser().parseFromString(result.html,'text/html');
  $('#theme').textContent=doc.querySelector('style').textContent+
  ' [hidden]{display:none!important} .tag a{color:#0b1220;background:#80e3c6;border-radius:10px;padding:10px 15px;font-weight:bold} .bottom a[aria-current]{color:#80e3c6} #screen i\
mg{width:100%} #notice:empty{display:none} .btn{border:none;cursor:pointer}';
  host.replaceChildren(...doc.body.childNodes);
  note.textContent=result.message||'';
  if(result.view==='report'){
    const photo=$('#receipt-photo');
    if(photo)photo.onchange=readPhoto;
  }else{
    for(const el of document.querySelectorAll('main > *')){
      el.hidden=(['calendar','inventory','history'].includes(el.id)?el.id:'top')!==result.view;
    }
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
</script></body></html>`).setTitle("Toreca Vault").addMetaTag("viewport","width=device-width, initial-scale=1")}function Ar(e){const t="selfcheck";const r=Utilities.getUuid();e.setProperty(
t,r);if(e.getProperty(t)!==r)throw Error("storage");e.deleteProperty(t);let n=Ut();const l={kind:"購入",product:"動作確認用BOX",store:"架空店",date:At(),category:"BOX",quantity:"\
2",condition:"あり",price:"1000"};for(const c of[l,{...l,kind:"売却",quantity:"1",price:"2300",fee:"100"}]){for(let u=0;u<2;u++)n=It(n,Ht(c)).state}const o=PropertiesService.getUserProperties();
const s={getProperty:c=>o.getProperty("test:"+c),getProperties:()=>Object.fromEntries(Object.entries(o.getProperties()).filter(([c])=>c.startsWith("test:")).map(([c,u])=>[c.slice(5),
u])),setProperty:(c,u)=>o.setProperty("test:"+c,u),setProperties:c=>o.setProperties(Object.fromEntries(Object.entries(c).map(([u,p])=>["test:"+u,p])))};Zt(s,n);const a=Dt(s);if(a.transactions.
length!==2||a.inventoryLots[0].quantity!==1||a.transactions[1].total!==2300||a.transactions[1].acquisitionCost!==1e3||a.transactions[1].fee!==100)throw Error("test");return"隔離テスト成功\
 · 購入1件・売却1件・残り1BOX・売上2,300円・利益1,200円。台帳への追加なし。"}function Lr(e){if(!e||JSON.stringify(e).length>8e3)throw Error("invalid");
const{action:t,form:r={},options:n={}}=e;if(t==="preview"){const o=Ie(r.text,At(),r.fromPhoto==="yes");return et(o,o.multiple?"商品を1つずつ入力してください。":"入力欄を\
ご確認ください。まだ登録していません。")}const l=LockService.getUserLock();l.waitLock(1e4);try{const o=PropertiesService.getUserProperties();const s=Dt(o);if(t===
"check")return ht(s,{},Ar(o));if(t==="report"){if(!n.pickup)return et();const p=s.lotteries.filter(h=>h.id===n.pickup&&h.source==="livepocket"&&h.status==="当選"&&h.receiptStatus===
"未受取");if(p.length!==1)return ht(s,{view:"calendar"},"未受取の当選が見つかりません。");return et({kind:"受取",store:p[0].store,product:p[0].title,pickup:p[0].
id},"実際に受け取った日に送信してください。")}if(t!=="submit")return ht(s,n);if(r.kind==="注文")return et(r,"注文だけでは在庫に入りません。届いた時に受取を報告してください。");
if(r.date>At())return et(r,"未来の日付は登録できません。");let a,c;try{c=Ht(r);const p=c.requestId;const h=Wt(JSON.stringify(c));const d=s.transactions.find(f=>f.requestId===
p);if(d)return ht(s,{view:"history"},d.reportDigest===h?"反映済みです。重複登録していません。":"同じ取引番号で内容が異なるため、追加していません。別取引の場合のみ識別番号を指定してください。");
a=It(s,c);if(a.duplicate)return ht(s,{view:"history"},"処理済みです。");a.state.transactions.find(f=>f.requestId===p).reportDigest=h}catch(p){if(p.reasonCode==="report-match")
return et(r,"同じ取引の候補があります。別件に限り識別番号を入力してください。");if(p.reasonCode==="pickup-match")return et(r,"商品・店舗・受取日と当選内容をご確認ください\
。");return et(r,p instanceof TypeError?"分類・数量・日付を確認してください。売却には売却先と単価が必要です。":"確認待ちです。在庫数、商品名、店舗、状態をご確認ください。未登録で\
す。")}const u=Zt(o,a.state);if(u.transactions.filter(p=>p.requestId===c.requestId).length!==1)throw Error("receipt");return ht(u,{view:"history"},"履歴への反映を1件確認しました。")}finally{
l.releaseLock()}}return We($r);})();

function doGet(){return Vault_.home()}
function vaultRequest(data){return Vault_.request(data)}
