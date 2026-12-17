var Vault_=(()=>{var _t=Object.defineProperty;var Je=Object.getOwnPropertyDescriptor;var He=Object.getOwnPropertyNames;var We=Object.prototype.hasOwnProperty;var Ze=(e,t)=>{for(var r in t)_t(e,r,{get:t[r],enumerable:!0})},Qe=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let l of He(t))!We.call(e,l)&&l!==r&&_t(e,l,{get:()=>t[l],
enumerable:!(n=Je(t,l))||n.enumerable});return e};var Ge=e=>Qe(_t({},"__esModule",{value:!0}),e);var zr={};Ze(zr,{home:()=>Pr,read:()=>dt,request:()=>jr,save:()=>wt,sync:()=>Br});var tr=new Set(["BOX","パック","カード"]),er=new Set(["あり","なし","シュリンクなし","対象外","未開封",""]);var rr=e=>Number(e?.quantity)||0;function Yt(){return{schemaVersion:2,revision:0,lastMutationId:"",transactions:[],inventoryLots:[],lotteries:[],marketQuotes:[],auditLog:[],automation:{health:{}}}}function ct(e){if(!e||e.schemaVersion!==2)throw new Error("schemaVersion=2 が必要です");(!e.automation||typeof e.automation!="object")&&(e.automation={health:{}});for(let n of[
"transactions","inventoryLots","lotteries","marketQuotes","auditLog"])if(!Array.isArray(e[n]))throw new Error(n+" が配列ではありません");let t=new Set,r=new Set;for(let n of e.
transactions){if(!n.id||t.has(n.id))throw new Error("transactionId が重複または未設定です");t.add(n.id)}for(let n of e.inventoryLots){if(!n.id||r.has(n.id))throw new Error(
"inventory lot id が重複または未設定です");if(r.add(n.id),rr(n)<=0)throw new Error("在庫数量は正数のみです");if(!tr.has(n.category))throw new Error("在庫カテゴリが不正\
です");if(n.category==="BOX"&&!er.has(String(n.condition||"")))throw new Error("BOX condition が不正です")}return!0}var nr=[{key:"mimi",test:/買取ミミ|mimi_kaitori/i,account:"mimi_kaitori"},{key:"allium",test:/カードショップアリウム|アリウム|cardshop_allium/i,account:"cardshop\
_allium"},{key:"kuro",test:/トレカショップKURO|カードショップKURO|kuro_tcg/i,account:"kuro_tcg"},{key:"cardrush",test:/カードラッシュ/i,domains:["cardrush-poke\
mon.jp","www.cardrush-pokemon.jp"]},{key:"toretoku",test:/トレトク/i,domains:["kaitori-toretoku.jp","www.kaitori-toretoku.jp"]},{key:"amtaf",test:/AMTAF/i,account:"AMTAF_SHOP"}],
ge=/希望小売価格|メーカー希望|公式定価|定価|参考小売|retail|msrp|販売価格/i,ir=new Set(["review","unavailable","expired","superseded","availability_unconf\
irmed","rejected"]),Hr=540*60*1e3,bt=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]+/g,"").trim();function fe(e){let t=bt(e).replace(/[-_・]/g,"");
return["あり","有","有り","シュリンク有","シュリンク有り","シュリンクあり","シュリンク付き","シュリンク付"].includes(t)?"shrink":["なし","無",
"無し","シュリンク無","シュリンク無し","シュリンクなし"].includes(t)?"no-shrink":["テープあり","テープ有り","テープ付き","テープ付","テープ有"].
includes(t)?"tape":["テープなし","テープ無し","テープ無"].includes(t)?"no-tape":t}function or(e){let t=bt(e);return t.includes("スタートデッキ100")?/白箱|詰め合わせ|カートン|assortment|whitebox/.
test(t)?"starter-deck-100-white-box":"starter-deck-100-retail-single":""}function lt(e){let t=e?.buybackYen??e?.price;return!Number.isSafeInteger(t)||t<=0||e?.buybackYen!=null&&e?.
price!=null&&e.buybackYen!==e.price?null:t}function Vt(e){let t=String(e.sourceStore||e.source||"");if(ge.test(t))return null;let r=nr.find(n=>n.test.test(t));return!r||e.category===
"カード"&&!["cardrush","toretoku"].includes(r.key)?null:r}function he(e,t){if(!e||!t||!Vt({...e,category:t.category})||[e.source,e.sourceStore,e.basis,e.priceBasis,e.priceKind,e.
quoteType].some(u=>ge.test(String(u||"")))||!e.category||String(e.category)!==String(t.category)||e.lotId&&String(e.lotId)!==String(t.id||""))return!1;let r=bt(e.productKey||e.product),
n=bt(t.productKey||t.product);if(!r||!n||r!==n)return!1;let l=or(t.productKey||t.product);if(l&&e.productIdentity!==l)return!1;let i=bt(e.unit||e.salesUnit),o={BOX:["box","box単品"],
パック:["pack","パック"],カード:["card","カード"],カートン:["case","carton","カートン"]}[t.category];if(!o||!o.includes(i))return!1;if(e.condition===void 0||e.condition===
null||String(e.condition).trim()===""){if(t.condition)return!1}else if(fe(e.condition)!==fe(t.condition))return!1;return lt(e)!==null}function Q(e){if(!e)return null;let t=String(e),
r=/^\d{4}-\d{2}-\d{2}$/.test(t)?Date.parse(t+"T00:00:00+09:00"):Date.parse(t);return Number.isFinite(r)?r:null}function St(e,t){let r=String(e.postUrl||e.sourceUrl||"");if(r.length>
2048||/[^\x21-\x7e]|[\\<>"`]|%(?![0-9a-fA-F]{2})/.test(r))return"";let n=/^https:\/\/([a-z0-9.-]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i.exec(r);if(!n)return"";let[,l,i,o="",u=""]=n,a=l.toLowerCase(),
c=i||"/";if(t.account){if(!["x.com","twitter.com","www.x.com","www.twitter.com"].includes(a))return"";let p=/^\/([A-Za-z0-9_]+)\/status\/([0-9]+)\/?$/.exec(c);return!p||p[1].toLowerCase()!==
t.account.toLowerCase()?"":"https://x.com/"+t.account.toLowerCase()+"/status/"+p[2]}return!t.domains?.includes(a)||/(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(c)?"":"https://"+a+c+o+u}
function sr(e,t,r){if(e.fresh===!1||ir.has(String(e.status||"").toLowerCase())||String(e.status||"").toLowerCase()!=="verified"||e.quoteType==="pickup_limited"&&e.availabilityConfirmed!==
!0||!St(e,t)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(String(e.postedAt||"")))return!1;let l=Q(e.postedAt);if(l===null||l>r+600*1e3)return!1;
let i=Q(e.validUntil);if(e.validUntil){if(i===null)return!1;let o=/^\d{4}-\d{2}-\d{2}$/.test(String(e.validUntil))?i+1440*60*1e3-1:i;if(r>o)return!1}else if(r-l>1440*60*1e3)return!1;
return!0}function Jt(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r));if(!Number.isFinite(n))return[];let l=new Map;for(let o of Array.isArray(e)?e:[]){if(!he(
o,t))continue;let u=Vt({...o,category:t.category});if(!u||!St(o,u)||!["verified","expired","superseded","unavailable"].includes(String(o.status||"").toLowerCase()))continue;let a=String(
o.postedAt||"");!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(a)||Q(a)===null||Q(a)>n+600*1e3||(l.has(u.key)||l.set(u.key,[]),l.get(u.key).push(
{quote:o,shop:u,postedAtMs:Q(a)}))}let i=[];for(let o of l.values()){o.sort((c,p)=>p.postedAtMs-c.postedAtMs);let u=o[0]?.postedAtMs,a=o.filter(c=>c.postedAtMs===u);a.some(c=>lt(c.
quote)!==lt(a[0].quote)||c.quote.status!==a[0].quote.status||St(c.quote,c.shop)!==St(a[0].quote,a[0].shop))||sr(a[0].quote,a[0].shop,n)&&i.push(a[0].quote)}return i.sort((o,u)=>lt(
u)-lt(o)||String(u.postedAt).localeCompare(String(o.postedAt)))}function ye(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r)),l=(Array.isArray(e)?e:[]).filter(
a=>he(a,t));if(!l.length||!Number.isFinite(n))return{status:"missing",quote:null,price:null};let i=Jt(l,t,r);if(i.length)return{status:"current",quote:i[0],price:lt(i[0])};let o=l.
filter(a=>["verified","superseded","expired"].includes(String(a.status||"").toLowerCase())&&!!Nt(a)&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(
String(a.postedAt||""))&&Q(a.postedAt)!==null);o.sort((a,c)=>(Q(c.postedAt||c.quotedAt||c.checkedAt)||0)-(Q(a.postedAt||a.quotedAt||a.checkedAt)||0));let u=o[0]||null;return{status:u?
"stale":"missing",quote:u,price:u?lt(u):null}}function Nt(e){let t=Vt(e||{});return t?St(e,t):""}function me(e){return String(e?.postedAt||e?.quotedAt||e?.checkedAt||"").slice(0,10)}var ar="owner-chat-researched-single-buyback-v1";function cr(e){if(!/^\d{4}-\d{2}-\d{2}$/.test(e))return NaN;let t=Date.parse(e+"T00:00:00+09:00");return Number.isFinite(t)&&new Date(
t+9*36e5).toISOString().slice(0,10)===e?t:NaN}function we(e,t,r=new Date){if(t?.category!=="カード"||!Array.isArray(e)||!(r instanceof Date)||Number.isNaN(r.getTime()))return[];
let n=e.filter(l=>{if(l.quoteBasis!==ar||l.status!=="review"||l.evidenceVerified!==!1||l.postUrl!==""||l.lotId!==t.id||l.category!=="カード"||String(l.condition||"")!==String(t.
condition||"")||String(l.productKey||"")!==String(t.productKey||t.product||"")||!Number.isSafeInteger(l.price)||l.price<=0)return!1;let i=cr(String(l.reportedDate||""));return Number.
isFinite(i)&&r.getTime()>=i&&r.getTime()-i<=7*864e5});return n.length?(n.sort((l,i)=>String(i.reportedDate).localeCompare(String(l.reportedDate))),n.filter(l=>l.reportedDate===n[0].
reportedDate)):[]}var ve=typeof Intl=="object"?new Intl.NumberFormat("ja-JP",{style:"currency",currency:"JPY",maximumFractionDigits:0}):null;function b(e){return String(e??"").replace(/[&<>"']/g,t=>({
"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function A(e){let t=Number(e);return Number.isFinite(t)?t:0}function J(e){return e!==""&&e!==null&&e!==void 0&&Number.
isFinite(Number(e))}function _(e){if(ve)return ve.format(A(e));let t=A(e);return(t<0?"-":"")+"￥"+String(Math.round(Math.abs(t))).replace(/\B(?=(\d{3})+(?!\d))/g,",")}function be(e){
let t=String(e||"").slice(0,10);return/^\d{4}-\d{2}-\d{2}$/.test(t)?t:""}function Ht(e){return["BOX","パック","カード"].includes(e.category)?e.category:"その他"}var Tt="結果\
発表",lr=/^20\d{2}-(0[1-9]|1[0-2])$/,Ct=new Set(["当選","落選","購入済"]);function H(e){let t=String(e||"");if(!/^20\d{2}-\d{2}-\d{2}$/.test(t))return"";let r=new Date(t+"\
T00:00:00Z");return Number.isFinite(+r)&&r.toISOString().slice(0,10)===t?t:""}function ur(e){let t=[];for(let r of e){if(!r||typeof r!="object")continue;let n=String(r.title||r.product||
"品名未登録"),l=String(r.store||"").trim(),i=String(r.status||"").trim(),o=H(r.resultDate),u=Array.isArray(r.resultDates)?r.resultDates.map(v=>H(typeof v=="string"?v:v?.date)):
[],a=o&&Ct.has(i)?[o]:[...new Set([o,...u].filter(Boolean))].sort(),c=H(r.deadline);c&&t.push({date:c,kind:"応募締切",label:n,store:l,status:i});let p=r.receiptStatus==="受取済み"&&
i!=="落選",h=p?H(r.receivedDate):"",d=i==="落選"||p?"":H(r.receiveDeadline),f=a[a.length-1];for(let v of a)t.push({date:v,kind:Tt,label:n,store:l,status:i,pickupDeadline:v===f?
d:"",received:p,receivedDate:h,...r.source==="livepocket"&&r.receiptStatus==="未受取"?{pickupId:r.id}:{},source:r.source,purchaseDeadline:i!=="落選"&&!p?H(r.purchaseDeadline):
"",announcementEnd:i==="応募済"||r.source==="livepocket"?H(r.resultDateEnd):"",announcementOpenEnded:(i==="応募済"||r.source==="livepocket")&&r.resultDateOpenEnded==="yes",saleStart:i!==
"落選"&&!p?H(r.saleStart):"",saleEnd:i!=="落選"&&!p?H(r.saleEnd):""});d&&r.source!=="livepocket"&&!a.length&&t.push({date:d,kind:"受取期限（発表日未登録）",label:n,
store:l,status:i})}return t.sort((r,n)=>r.date.localeCompare(n.date)||r.kind.localeCompare(n.kind))}var pr=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{12,200}\/(?:exec|dev)$/;
function dr(e){return typeof e=="string"&&pr.test(e)}function xt(e,t,r="",n="calendar"){return e+"?view=calendar&amp;month="+b(t)+(r?"&amp;date="+b(r):"")+"#"+n}function fr(e,t,r,n,l,i){
let u=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(e)?e:r.slice(0,7),[a,c]=u.split("-").map(Number),h=new Date(Date.UTC(a,c-1,1)).getUTCDay(),d=new Date(Date.UTC(a,c,0)).getUTCDate(),f=new Map;
for(let m of t)f.set(m.date,(f.get(m.date)||0)+1);let v=[];for(let m=0;m<Math.ceil((h+d)/7)*7;m++){let g=m-h+1;if(g<1||g>d){v.push('<span class="day muted"></span>');continue}let y=u+
"-"+String(g).padStart(2,"0"),I=f.get(y)||0,E=y.replace(/-/g,"/")+(I?" 予定"+I+"件":" 予定なし");v.push('<a class="day'+(r===y?" is-today":"")+(n===y?" is-selected":"")+'" h\
ref="'+xt(l,u,y,"event-list")+'"'+i+' aria-label="'+b(E)+'"'+(n===y?' aria-current="date"':"")+"><span>"+g+"</span>"+(I?"<small>"+(I>9?"9+":I)+"件</small>":"")+"</a>")}let x=new Date(
Date.UTC(a,c-2,1)).toISOString().slice(0,7),w=new Date(Date.UTC(a,c,1)).toISOString().slice(0,7);return'<div class="calendar-head"><a aria-label="前月" href="'+xt(l,x)+'"'+i+">‹<\
/a><strong>"+b(a)+"年"+b(c)+'月</strong><a aria-label="翌月" href="'+xt(l,w)+'"'+i+'>›</a></div><div class="calendar-grid">'+["日","月","火","水","木","金","土"].map((m,g)=>'\
<span class="weekday w'+g+'">'+m+"</span>").join("")+v.join("")+"</div>"}function gr(e,t,r=[],n=[]){let l=A(e.quantity),i=Ht(e),o=String(e.product||e.productKey||"商品名未設定"),
u=/スタートデッキ100/.test(o)&&!/白箱|詰め合わせ|カートン/i.test(o)?o+"（単品パッケージ）":o,a=t.status==="current",p=n.reduce((y,I)=>!y||I.price>y.price?
I:y,null)?.price??null,h=a?_(t.price)+"（出典確認済み）":p!==null?_(p)+"（参考価格）":"買取相場未取得",d=a&&t.quote?String(t.quote.sourceStore||t.quote.source||
""):"",f=a?me(t.quote):"",v=a?Nt(t.quote):"",x=a?"出典確認済みの買取価格":p!==null?"参考価格・出典未確認（買取保証なし）":"買取相場確認待ち",w=d?
" · "+b(d)+(f?" ("+b(f)+")":""):"",m=v?' <a class="quote-link" href="'+b(v)+'" target="_blank" rel="noopener noreferrer">元投稿</a>':"",g=r.length?'<div class="shop-offers" ari\
a-label="店舗別の有効な参考買取価格">'+r.slice(0,4).map(y=>{let I=Nt(y),E=b(y.sourceStore||y.source||"店舗"),q=b(_(y.buybackYen??y.price)),O=I?' <a href="'+b(I)+'" t\
arget="_blank" rel="noopener noreferrer">出典</a>':"";return'<span class="shop-offer">'+E+" "+q+O+"</span>"}).join("")+"</div>":"";return'<div class="stock-row"><div class="stock\
-main"><div class="stock-name">'+b(u)+'</div><div class="stock-meta"><span class="pill">'+b(i)+"</span>"+(e.condition?"<span>"+b(e.condition)+"</span>":"")+(e.set?"<span>"+b(e.set)+
"</span>":"")+(e.acquiredAt?"<span>"+b(be(e.acquiredAt))+"</span>":"")+"</div>"+g+'</div><div class="stock-money"><b>'+b(l)+"点</b><span>"+b(h)+" / 点</span><small>"+x+w+m+(J(e.unitCost)?
" · 原価 "+b(_(e.unitCost)):" · 原価未設定")+"</small></div></div>"}function Se(e,t,r="",n=new Date,l="all",i="",{reporting:o=!1,calendarOnly:u=!1,selectedDate:a="",webAppUrl:c=""}={}){
if(c&&!dr(c))throw new Error("invalid scratch web app URL");let p=c?b(c):"/app",h=c?' target="_top"':"",d=c?"非公開試作 · 模擬データのみ":"Toreca Vault staging";if(!e||
Number(e.schemaVersion)!==2)throw new Error("invalid snapshot");let f=Array.isArray(e.inventoryLots)?e.inventoryLots.filter(s=>A(s?.quantity)>0):[],v=Array.isArray(e.transactions)?
e.transactions:[],x=Array.isArray(e.lotteries)?e.lotteries:[],w=Array.isArray(e.marketQuotes)?e.marketQuotes:[],m=0,g=0,y=0,I=0,E=0,q=0,O=0,z=0,B=0,D=0,L=0,$=0,j=new Map,T={BOX:0,パック:0,
カード:0},Y=new Map,nt=new Map;for(let s of f){let k=A(s.quantity),N=Ht(s);T[N]=(T[N]||0)+k,J(s.unitCost)?m+=A(s.unitCost)*k:B+=k;let M=ye(w,s,n);Y.set(s,M),nt.set(s,Jt(w,s,n));
let F=we(w,s,n);j.set(s,F);let X=F.length?Math.max(...F.map(vt=>vt.price)):null;X!==null&&(L+=X*k,$+=k);let V=null;M.status==="current"?(V=M.price,g+=M.price*k,y+=M.price*k,I+=k):X!==
null?(V=X,g+=V*k):z+=k,V!==null&&(O+=k,J(s.unitCost)&&(E+=V*k,q+=A(s.unitCost)*k,D+=k))}let it=v.filter(s=>s.type==="sale"),U=s=>J(s.acquisitionCost)&&J(s.fee)&&J(s.price),Bt=it.filter(
U),Be=it.reduce((s,k)=>s+(J(k.total)?A(k.total):A(k.price)*A(k.quantity)),0),ze=Bt.reduce((s,k)=>s+A(k.price)*A(k.quantity)-A(k.fee)-A(k.acquisitionCost),0),zt=f.reduce((s,k)=>s+A(
k.quantity),0),Me=O<zt,ft=new Date(n.getTime()+9*36e5).toISOString().slice(0,10),Mt=H(a),ot=lr.test(r)?r:Mt.slice(0,7)||ft.slice(0,7),st=Mt.startsWith(ot+"-")?Mt:"",Rt=ur(x).filter(
s=>s.date.startsWith(ot+"-")),Gt=st?Rt.filter(s=>s.date===st):Rt,te=["all","purchase","sale","opening","inventory-count"],gt=te.includes(l)?l:"all",ee=[...v].sort((s,k)=>String(k.date||
"").localeCompare(String(s.date||""))||String(k.id||"").localeCompare(String(s.id||""))),Kt=gt==="all"?ee.slice(0,12):ee.filter(s=>s.type===gt),Ut=Object.fromEntries(te.map(s=>[s,s===
"all"?v.length:v.filter(k=>k.type===s).length])),Re='<nav class="history-filters" aria-label="取引履歴の絞り込み">'+[["all","すべて"],["purchase","購入"],["sale","売却"],
["opening","開封"],["inventory-count","棚卸"]].map(([s,k])=>'<a class="history-filter'+(gt===s?" selected":"")+'" href="'+p+"?month="+ot+(c?"&amp;type=":"&type=")+s+'#history"'+
h+(gt===s?' aria-current="page"':"")+">"+k+" "+Ut[s]+"</a>").join("")+"</nav>",Ke=gt==="all"?Ut.all+"件中 直近"+Kt.length+"件":Ut[gt]+"件すべて",at=(s,k,N)=>'<div class="m\
etric"><div>'+b(s)+"</div><strong>"+b(k)+"</strong><small>"+b(N)+"</small></div>",re=[...f].sort((s,k)=>String(k.acquiredAt||"").localeCompare(String(s.acquiredAt||""))),ne=[["BOX",
"BOX"],["パック","パック"],["カード","カード"]].map(([s,k])=>{let N=re.filter(F=>Ht(F)===s),M=N.reduce((F,X)=>F+A(X.quantity),0);return{key:s,label:k,items:N,amount:M}}),
Ue='<nav class="stock-filters" aria-label="在庫カテゴリー">'+ne.map(s=>'<a href="#stock-'+(s.key==="BOX"?"box":s.key==="パック"?"pack":"card")+'" class="stock-filter">'+b(
s.label)+" "+b(s.amount)+"点</a>").join("")+"</nav>",Fe=s=>{let k=new Map;for(let N of s){let M=String(N.product||N.productKey||"商品名未設定"),F=String(N.condition||"").replace(
/^シュリンク/,""),X=JSON.stringify([M.normalize("NFKC").toLowerCase().replace(/\s+/g,""),F,N.set||""]),V=k.get(X)||{product:M,condition:F,set:N.set,quantity:0};V.quantity+=A(N.
quantity),k.set(X,V)}return"<details><summary>世帯合計（商品・状態別）</summary>"+[...k.values()].map(N=>"<p>"+b([N.product,N.set,N.condition].filter(Boolean).join(" · "))+
"　<strong>"+b(N.quantity)+"点</strong></p>").join("")+"</details>"},Xe=ne.map(s=>'<section class="stock-category" id="stock-'+(s.key==="BOX"?"box":s.key==="パック"?"pack":"ca\
rd")+'"><h3>'+b(s.label)+"<small>"+b(s.amount)+"点 · "+b(s.items.length)+"ロット</small></h3>"+(s.items.length?Fe(s.items)+s.items.map(N=>gr(N,Y.get(N),nt.get(N),j.get(N))).join(
""):'<p class="empty">このカテゴリーの在庫はありません。</p>')+"</section>").join(""),ie=(s,k)=>o&&k==="当選"&&/^livepocket-[a-f0-9]{64}$/.test(s)?'<small><a hre\
f="/app/report?pickup='+s+'">受取を報告 · '+s.slice(-6)+"</a></small>":"",oe=s=>{let N=s.kind===Tt?s.received?"受取済み"+(s.receivedDate?" "+s.receivedDate.replace(/-/g,"\
/"):"（日付未確認）"):Ct.has(s.status)?s.status:s.status==="応募前"?"応募前":s.source==="livepocket"?"応募済・結果未確認":s.date>=ft?"発表予定":"結果未確認":
"";return'<div class="event"><time class="event-date" datetime="'+b(s.date)+'">'+b(s.date.slice(5).replace("-","/"))+'</time><span class="event-kind">'+b(s.kind)+'</span><span clas\
s="event-description">'+b(s.label)+"<small>"+b(s.store||"店舗未登録")+"</small>"+(N?'<small class="event-status">'+b(N)+"</small>":"")+(s.announcementEnd||s.announcementOpenEnded?
"<small>発表期間 "+b(s.date.slice(5).replace("-","/"))+"〜"+(s.announcementEnd?b(s.announcementEnd.slice(5).replace("-","/")):"（終了日未定）")+"</small>":"")+(s.saleStart&&
s.saleEnd?"<small>"+(s.status==="当選"?"販売期間 ":"当選時の販売期間 ")+b(s.saleStart.slice(5).replace("-","/"))+(s.saleStart!==s.saleEnd?"〜"+b(s.saleEnd.slice(5).replace(
"-","/")):"")+"</small>":"")+(s.purchaseDeadline?"<small>購入期限 "+b(s.purchaseDeadline)+"</small>":"")+(s.pickupDeadline?'<small class="event-pickup">'+(Ct.has(s.status)?"受取期\
限 ":"当選時の受取期限 ")+'<time datetime="'+b(s.pickupDeadline)+'">'+b(s.pickupDeadline.replace(/-/g,"/"))+"</time></small>":"")+ie(s.pickupId,s.status)+"</span></div>"},
Ft=Gt.filter(s=>s.kind===Tt),se=Gt.filter(s=>s.kind!==Tt),ae=s=>(s.date>=ft||s.announcementEnd>=ft||s.announcementOpenEnded)&&!Ct.has(s.status)&&s.status!=="応募前",ce=st?[]:x.filter(
s=>s.source==="livepocket"&&!H(s.resultDate)),_e=Ft.filter(ae),Ye=Ft.filter(s=>!ae(s)),le=(s,k)=>k.length?'<h4 class="event-group">'+b(s)+"</h4>"+k.map(oe).join(""):"",ue='<section\
 class="panel" id="calendar"><div class="panel-top"><h2>予定カレンダー</h2><span class="minor">発表日・受取期限</span></div>'+fr(ot,Rt,ft,st,p,h)+'<div id="event-lis\
t" class="event-list"><h2>'+b(st?st.replace(/-/g,"/"):ot)+" の予定</h2>"+(st?'<a class="minor calendar-all" href="'+xt(p,ot,"","event-list")+'"'+h+">月全体の予定を見る</a>":
"")+"<h3>抽選結果の発表日</h3>"+(Ft.length?le("これから発表",_e)+le("結果確認・過去の発表",Ye):'<p class="empty">発表日が登録された抽選はありません。</p>')+
(ce.length?'<h4 class="event-group">発表日未定</h4>'+ce.map(s=>'<p class="event-description">'+b(s.title)+"<small>"+b(s.store)+"</small><small>"+b(s.status)+(s.announcementHint?
" · "+b(s.announcementHint):"")+"</small>"+(s.receiptStatus==="受取済み"?"<small>受取済み "+b(s.receivedDate)+"</small>":s.source==="livepocket"&&s.receiptStatus==="未受取"?
ie(s.id,s.status):"")+(s.notifiedDate?"<small>結果通知 "+b(s.notifiedDate)+"</small>":"")+(s.status==="落選"||s.receiptStatus==="受取済み"?"":(s.saleStart?"<small>販売期間 "+
b(s.saleStart)+"〜"+b(s.saleEnd)+"</small>":"")+(s.purchaseDeadline?"<small>購入期限 "+b(s.purchaseDeadline)+"</small>":"")+(s.receiveDeadline?"<small>受取期限 "+b(s.receiveDeadline)+
"</small>":""))+"</p>").join(""):"")+'<h3 class="other-events">応募締切・発表日未登録の受取期限</h3>'+(se.length?se.map(oe).join(""):'<p class="empty">登録された締切・期限はあり\
ません。</p>')+"</div></section>",Ve=Kt.length?Kt.map(s=>{let k=Array.isArray(s.breakdown)?s.breakdown.slice(0,8).map(X=>{let V=String(X?.product||"").trim(),vt=Number(X?.amountYen);
return V&&Number.isSafeInteger(vt)&&vt>=0?V+" "+_(vt):""}).filter(Boolean).join(" · "):"",N=s.type==="condition-change"?"シュリンク除去（未開封）":s.type==="sale"?"売却":
s.type==="purchase"?"購入":s.type==="opening"?"開封":"棚卸",M=s.type==="inventory-count"||s.type==="condition-change"?null:s.type==="sale"?A(s.price)*A(s.quantity)-A(s.fee):J(
s.total)?A(s.total):J(s.price)?A(s.price)*A(s.quantity):null,F=s.type==="sale"&&U(s)?M-A(s.acquisitionCost):null;return'<div class="history-row"><div><b>'+b(s.product||s.productKey||
"取引")+"</b><small>"+b(be(s.date)||"日付未設定")+" · "+b(s.store||"")+"</small>"+(k?"<small>内訳: "+b(k)+"</small>":"")+'</div><div class="history-money"><span class="'+
(s.type==="sale"?"positive":"")+'">'+b(N)+(M===null?"":" · "+b(_(M)))+"</span>"+(F!==null?"<small>確定利益 "+b(_(F))+"</small>":s.type==="sale"?"<small>"+(J(s.acquisitionCost)?
"":"原価未確認 ")+(J(s.fee)?"":"費用未確認（売上額）")+"</small>":s.type==="purchase"&&M===null?"<small>原価未確認</small>":"")+"</div></div>"}).join(""):'<p cl\
ass="empty">この種別の取引記録はありません。</p>',pe=typeof i=="string"&&/^[A-Za-z0-9_-]{20,120}$/.test(i)?i:"",Xt=pe?"https://docs.google.com/document/d/"+pe:"",de=Xt?
'<section class="panel" id="handover"><div class="panel-top"><h2>引き継ぎ</h2><span class="minor">Chat / Work 共通</span></div><p class="meta">共通正本はGoogle Docsに保存されています。更新後は、リンクを開くかダウンロー\
ドするとその時点の内容を取得できます。</p><div class="handover-actions"><a class="btn" href="'+Xt+'/edit" target="_blank" rel="noopener noreferrer">最新版を開く</a><a \
class="btn" href="'+Xt+'/export?format=txt" target="_blank" rel="noopener noreferrer">引き継ぎをダウンロード (.txt)</a></div><p class="meta">Googleアカウントで文書の閲覧権限が必要です。ダウンロードしたファイルは機密情報として扱ってくだ\
さい。ここからは編集・自動登録しません。</p></section>':"";return`<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="widt\
h=device-width, initial-scale=1, viewport-fit=cover">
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
@media(max-width:380px){.day{padding:4px}.metric{padding:12px}.metric strong{font-size:18px}}
</style></head><body>
<header><div class="brand"><span class="brand-mark">TV</span><span>Toreca Vault</span></div><span class="tag">STAGING · ${o?'<a href="/app/report">取引を報告</a>':"閲覧専用"}\
</span></header>
<main id="top">${u?ue:`<section class="intro"><div class="kicker">ASSET DASHBOARD</div><h1>資産ダッシュボード</h1>
<p class="meta">更新 ${b(ft)} · V2 revision ${b(t)}</p></section>
<div class="metrics">
${at("在庫の参考評価額",O?_(g):"未算定",O+"/"+zt+"点の参考価格を合算（未確認の参考価格を含む）"+(Me?"・一部未取得":""))}
${at("在庫原価",_(m),B?"原価不明 "+B+"点":"既知の取得原価合計")}
${at("参考評価差額",D?_(E-q):"未算定","在庫の参考価格と原価を比較（原価不明・相場未取得分は除外）")}
${at("確定売却益",it.length&&!Bt.length?"未確定":_(ze),Bt.length+"/"+it.length+"件の原価・費用確認済み売却")}
${at("売上合計",_(Be),"費用控除前 · "+it.length+"件")}
${at("保有点数",zt+"点","BOX "+T.BOX+" / パック "+T.パック+" / カード "+T.カード)}
${at("相場未取得",z+"点","古い買取提示額も未取得に含む")}
</div>
<div class="warning">${c?"この試作には模擬データだけを表示しています。":"この画面は新アプリのステージング環境です。本番V2とは独立しており、表示値はステージングの保存データに基づきます。在庫の参考評価には、出典確認済み価格と未確認の参考価格が\
含まれます。いずれも売却保証額ではありません。定価・購入原価は買取価格に代用していません。価格のない商品がある場合は総資産額ではありません。"}\
</div>
<section class="panel" id="inventory"><div class="panel-top"><h2>在庫一覧</h2><span class="minor">${f.length}ロット</span></div>
${re.length?Ue+Xe:'<p class="empty">在庫がありません。</p>'}
</section>
${ue}
<section class="panel" id="history"><div class="panel-top"><h2>取引履歴</h2><span class="minor">${Ke}</span></div>${Re}${Ve}</section>
${de}`}
<footer>${o?'<a href="/app/report">購入・受取・開封・売却を報告</a>':"読み取り専用 · "+d+" · データの登録・修正はできません"}</footer>
</main>
<nav class="bottom" aria-label="ページ内メニュー"><a href="${u||c?p:""}#top"${h}><span>⌂</span>資産</a><a href="${u||c?p:""}#inventory"${h}><span>▤</span>在庫</a><a href=\
"${xt(p,ot)}"${h}><span>▦</span>予定</a><a href="${u||c?p:""}#history"${h}><span>↗</span>履歴</a>${de&&!u?'<a href="#handover"><span>☷</span>引継ぎ</a>':""}</nav></bod\
y></html>`}var hr=/^[A-Za-z0-9._:-]{1,120}$/;function xe(e){let t=e?.sourcePurchaseRequestId,r=e?.sourcePurchaseRequestIds;if(t==null&&r==null)return[];if(t!=null&&r!=null)throw new TypeError("pack opening must use one source\
 selector");let n=r??[t];if(!Array.isArray(n)||n.length<1||n.length>20||n.some(l=>typeof l!="string"||!hr.test(l)))throw new TypeError("pack opening source IDs are invalid");if(new Set(
n).size!==n.length)throw new TypeError("pack opening source IDs are duplicated");if(n.includes(e.requestId))throw new TypeError("pack opening cannot reference itself");return n}var qt=new Set(["BOX","パック","カード"]),yr=new Set(["応募前","応募済","当選","落選","購入済"]),C=e=>typeof structuredClone=="function"?structuredClone(e):JSON.
parse(JSON.stringify(e)),R=e=>Number(e?.quantity)||0,S=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]/g,""),tt=e=>{let t=String(e||"");if(!/^\d{4}-\d{2}-\d{2}$/.
test(t))return!1;let r=new Date(`${t}T00:00:00.000Z`);return!Number.isNaN(r.valueOf())&&r.toISOString().slice(0,10)===t};function mr(e){let t=String(e?.requestId||"").trim();if(!/^[A-Za-z0-9._:-]{1,120}$/.
test(t))throw new TypeError("requestId is missing or invalid");let r=String(e?.type||""),n=`chat:${r}:${t}`;return{requestId:t,type:r,mutationId:n}}function ut(e,t){return e.transactions.
some(r=>String(r.id||"")===t)}function K(e,t,r=[]){return e.revision=Number(e.revision||0)+1,e.lastMutationId=t,e.auditLog.push({mutationId:t,transactionIds:r,revision:e.revision}),
ct(e),e}function et(e,t){return e.lastMutationId===t||e.auditLog.some(r=>r.mutationId===t)}function wr(e){if(ct(C(e)),!Array.isArray(e.transactions)||!Array.isArray(e.inventoryLots)||
!Array.isArray(e.lotteries))throw new TypeError("V2 collections are not initialized")}function At(e,t,r){if(t.reduce((u,a)=>u+R(a),0)<r)throw new Error("insufficient inventory");t.
sort((u,a)=>String(u.acquiredAt||"").localeCompare(String(a.acquiredAt||""))||String(u.id||"").localeCompare(String(a.id||"")));let l=r,i=0,o=!1;for(let u of t){if(!l)break;let a=Math.
min(R(u),l),c=u.unitCost;c==null||c===""||!Number.isFinite(Number(c))?o=!0:i+=a*Number(c),u.quantity=R(u)-a,l-=a}return e.inventoryLots=e.inventoryLots.filter(u=>R(u)>0),o?null:i}function P(e,t="\
date"){let r=String(e[t]||"");if(!tt(r))throw new TypeError(`${t} must be a valid YYYY-MM-DD date`);return r}function Oe(e,t,r,n,l){let i=String(t.product||"").trim(),o=String(t.category||
"").trim(),u=String(t.condition||"").trim(),a=String(t.store||"").trim(),c=P(t),p=Number(t.quantity),h=t.unitCost??t.price,d=h==null||String(h).trim()===""?null:Number(h),f=String(
t.openingBoxProduct||"").trim(),v=String(t.cardSet||t.cardCode||"").trim();if(!i||!qt.has(o)||!Number.isSafeInteger(p)||p<=0)throw new TypeError("invalid purchase fields");if(d===null?
t.costUnknown!==!0:!Number.isFinite(d)||d<0)throw new TypeError("purchase unitCost must be explicit and non-negative");if(f&&(o!=="カード"||p!==1||!v))throw new TypeError("opene\
d-box card fields are incomplete");if(f&&d!==0)throw new TypeError("a single acquired from an opened box must have zero cost");let x=`chat-purchase-${r}`,w=`chat-opening-${r}`,m=`${x}\
-lot`,g=ut(e,x),y=ut(e,w),I=e.inventoryLots.some(j=>String(j.id||"")===m);if(g||I||f&&y){if(g&&I&&(f?y:!y)&&et(e,n))return{state:C(e),duplicate:!0,mutationId:n};throw new Error("pa\
rtial duplicate purchase detected; manual review required")}let E=C(e),q=[],O="chat",z="",B=d;if(f){let j=S(f),T=E.inventoryLots.filter(U=>U.category==="BOX"&&R(U)>0&&S(U.productKey||
U.product)===j),Y=String(t.openingBoxPurchaseRequestId||"").trim();Y&&(T=T.filter(U=>String(U.requestId||"")===Y));let nt=String(t.openingBoxCondition||"").trim();if(nt&&(T=T.filter(
U=>String(U.condition||"")===nt)),!T.length)throw new Error("opened box inventory was not found");if(!nt&&new Set(T.map(U=>String(U.condition||""))).size>1)throw new Error("box con\
dition is ambiguous");let it=At(E,T,1);E.transactions.push({id:w,type:"opening",product:f,productKey:f,category:"BOX",condition:nt||String(T[0]?.condition||""),quantity:1,price:0,total:0,
date:c,source:"chat",requestId:r,memo:`BOX開封｜${f}`,acquisitionCost:it}),q.push(w),O="opening",z=`開封獲得｜${f}`,B=0}let D=B===null?null:B*p,L={id:x,type:"purchase",product:i,
productKey:i,category:o,condition:u,set:o==="カード"?v:"",quantity:p,price:B,total:D,date:c,store:a,source:O,requestId:r,memo:z},$={id:m,product:i,productKey:i,category:o,condition:u,
set:o==="カード"?v:"",quantity:p,unitCost:B,acquiredAt:c,store:a,source:O,sourceTransactionId:x,requestId:r,memo:z};if(Object.hasOwn(t,"pickupId")){let j=E.lotteries.filter(Y=>Y.
id===t.pickupId),T=j[0];if(!/^mobile:[a-f0-9]{64}$/.test(r)||!/^livepocket-[a-f0-9]{64}$/.test(t.pickupId)||j.length!==1||T.source!=="livepocket"||T.status!=="当選"||T.receiptStatus!==
"未受取"||S(T.title)!==S(i)||S(T.store)!==S(a)||f||t.separateReport||T.notifiedDate&&c<T.notifiedDate||c>new Date(l+324e5).toISOString().slice(0,10))throw Object.assign(new TypeError(
"invalid pickup target"),{reasonCode:"pickup-match"});Object.assign(T,{status:"購入済",receiptStatus:"受取済み",receivedDate:c,updatedAt:new Date(l).toISOString()}),L.pickupId=
T.id}return E.transactions.push(L),E.inventoryLots.push($),q.push(x),K(E,n,q),{state:E,duplicate:!1,mutationId:n,transactionIds:q}}function ke(e,t){let r=t.map(n=>[S(n.productKey||
n.product),Number(n.quantity)]).sort((n,l)=>n[0].localeCompare(l[0],"ja"));return JSON.stringify([e,r])}function vr(e,t,r,n){let l=P(t);if(!Array.isArray(t.counts)||t.counts.length<
1||t.counts.length>100)throw new TypeError("inventory count must contain 1 to 100 products");let i=t.counts.map(d=>{let f=String(d?.product||"").trim(),v=String(d?.category||"パック").
trim(),x=Number(d?.quantity);if(!f||f.length>180||v!=="パック"||!Number.isSafeInteger(x)||x<0)throw new TypeError("inventory counts require a product, category パック, and a non-ne\
gative integer");return{product:f,productKey:S(f),category:v,quantity:x}});if(new Set(i.map(d=>d.productKey)).size!==i.length)throw new TypeError("inventory count contains duplicat\
e product names");let o=ke(l,i),u=e.transactions.find(d=>d.type==="inventory-count"&&String(d.date||"")===l&&Array.isArray(d.counts)&&ke(l,d.counts)===o);if(u)return{state:C(e),duplicate:!0,
mutationId:n,transactionIds:[u.id]};let a=`chat-inventory-count-${r}`;if(ut(e,a)||e.inventoryLots.some(d=>String(d.id||"").startsWith(`${a}-lot-`)))throw new Error("partial duplica\
te inventory count detected; manual review required");let c=C(e),p=[];i.forEach((d,f)=>{let v=c.inventoryLots.filter(m=>m.category==="パック"&&S(m.productKey||m.product)===d.productKey),
x=v.reduce((m,g)=>m+R(g),0),w=Math.abs(d.quantity-x);if(d.quantity<x){let m=[...v].sort((g,y)=>{let I=E=>E.unitCost!==null&&E.unitCost!==void 0&&E.unitCost!==""&&Number.isFinite(Number(
E.unitCost));return Number(I(g))-Number(I(y))||String(y.acquiredAt||"").localeCompare(String(g.acquiredAt||""))||String(y.id||"").localeCompare(String(g.id||""))});for(let g of m){
if(!w)break;let y=Math.min(R(g),w);g.quantity=R(g)-y,w-=y}c.inventoryLots=c.inventoryLots.filter(g=>R(g)>0)}else d.quantity>x&&c.inventoryLots.push({id:`${a}-lot-${f+1}`,product:d.
product,productKey:d.productKey,category:"パック",condition:"未開封",quantity:d.quantity-x,unitCost:null,acquiredAt:l,store:"現物棚卸",source:"owner-inventory-count",requestId:r,
memo:"オーナー報告の現物数で補正。取得原価は未確認。"});p.push({product:d.product,productKey:d.productKey,category:"パック",quantity:d.quantity,beforeQuantity:x,
delta:d.quantity-x})});let h=i.reduce((d,f)=>d+f.quantity,0);return c.transactions.push({id:a,type:"inventory-count",product:"現物棚卸",productKey:"現物棚卸",category:"パック",
condition:"未開封",quantity:h,price:null,total:null,date:l,store:"現物棚卸",source:"owner-report",requestId:r,counts:p,memo:String(t.memo||"オーナー報告を優先した現物数の確定。数量は報告数に合わせ、原価は推\
測しない。")}),K(c,n,[a]),{state:c,duplicate:!1,mutationId:n,transactionIds:[a]}}function br(e,t,r,n){let l=String(t.product||"").trim(),i=String(t.category||"").normalize("NF\
KC").trim(),o=i.toUpperCase()==="PACK"?"パック":i,u=String(t.condition||"").trim(),a=String(t.store||t.soldTo||"").trim(),c=P(t),p=Number(t.quantity),h=Number(t.unitPrice??t.price),
d=t.fee==null||String(t.fee).trim()===""?null:Number(t.fee);if(!l||!a||!qt.has(o)||!Number.isSafeInteger(p)||p<=0||!Number.isFinite(h)||h<=0||d!==null&&(!Number.isFinite(d)||d<0))throw new TypeError(
"invalid sale fields");let f=`chat-sale-${r}`;if(ut(e,f)){if(et(e,n))return{state:C(e),duplicate:!0,mutationId:n};throw new Error("sale ID exists without its mutation record; manua\
l review required")}let v=S(l),x=e.inventoryLots.filter(O=>R(O)>0&&O.category===o&&S(O.productKey||O.product)===v),w=O=>o==="BOX"?String(O||"").replace(/^シュリンク/,""):String(
O||""),m=x.filter(O=>(!u||w(O.condition)===w(u))&&(!t.cardSet||S(O.set)===S(t.cardSet)));if(o==="カード"&&new Set(m.map(O=>S(O.set))).size>1)throw new Error("ambiguous card set");
if(u&&!m.length)throw new Error("sale inventory was not found");if(!u&&new Set(m.map(O=>w(O.condition))).size>1)throw new Error("inventory condition is ambiguous");if(!m.length)throw new Error(
"sale inventory was not found");let g=C(e),y=new Set(m.map(O=>O.id)),I=g.inventoryLots.filter(O=>y.has(O.id)),E=At(g,I,p),q={id:f,type:"sale",product:l,productKey:l,category:o,condition:u||
String(I[0]?.condition||""),quantity:p,price:h,total:h*p,fee:d,date:c,store:a,soldTo:a,source:"chat",requestId:r,acquisitionCost:E};return g.transactions.push(q),K(g,n,[f]),{state:g,
duplicate:!1,mutationId:n,transactionIds:[f]}}function Sr(e,t,r,n){let l=P(t),i=String(t.product||"").trim(),o=Number(t.quantity);if(!i||!Number.isSafeInteger(o)||o<=0)throw new TypeError(
"invalid shrink removal");let u=C(e),a=u.inventoryLots.filter(h=>h.category==="BOX"&&h.condition==="あり"&&S(h.productKey||h.product)===S(i)&&(!t.store||S(h.store)===S(t.store)));
if(a.length!==1)throw new Error("ambiguous or absent shrink source");let c=a[0];if(R(c)<o)throw new Error("insufficient inventory");R(c)===o?c.condition="なし":(c.quantity-=o,u.inventoryLots.
push({...c,id:"unwrapped-"+r,quantity:o,condition:"なし"}));let p="condition-"+r;return u.transactions.push({id:p,type:"condition-change",product:i,category:"BOX",quantity:o,date:l,
condition:"なし",store:c.store||"",requestId:r,source:"chat"}),K(u,n,[p]),{state:u,duplicate:!1,mutationId:n,transactionIds:[p]}}function xr(e,t,r,n){let l=String(t.product||"").
trim(),i=P(t),o=Number(t.quantity),u=String(t.condition||"").trim(),a=String(t.store||"").trim();if(!l||!Number.isSafeInteger(o)||o<=0)throw new TypeError("invalid box opening fiel\
ds");let c=`chat-opening-${r}`;if(ut(e,c)){if(et(e,n))return{state:C(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation record; manual review req\
uired")}let p=e.inventoryLots.filter(g=>R(g)>0&&g.category==="BOX"&&S(g.productKey||g.product)===S(l));if(u&&(p=p.filter(g=>String(g.condition||"").replace(/^シュリンク/,"")===
u.replace(/^シュリンク/,""))),a&&(p=p.filter(g=>S(g.store)===S(a))),!p.length)throw new Error("box inventory was not found");let h=Object.hasOwn(t,"sourceLots"),d=null;if(h){if(d=
t.sourceLots,!Array.isArray(d)||d.length<1||d.length>20||d.length!==o||!Number.isSafeInteger(t.expectedRevision)||t.expectedRevision<0)throw new TypeError("exact box source asserti\
ons and expectedRevision are required");if(e.revision!==t.expectedRevision){let E=new Error("box opening canonical revision changed");throw E.name="RevisionConflict",E}let g=new Set,
y=new Set,I=[];for(let E of d){let q=String(E?.lotId||"").trim(),O=String(E?.purchaseRequestId||"").trim(),z=String(E?.store||"").trim(),B=String(E?.acquiredAt||""),D=E?.unitCost;if(!q||
!O||!z||!tt(B)||!Number.isSafeInteger(D)||D<0||E.quantity!==1||g.has(q)||y.has(O))throw new TypeError("invalid or duplicated box source assertion");g.add(q),y.add(O);let L=p.find(j=>String(
j.id)===q);if(!L||String(L.requestId||"")!==O||String(L.sourceTransactionId||"")!==`chat-purchase-${O}`||String(L.store||"")!==z||String(L.acquiredAt||"")!==B||Number(L.unitCost)!==
D||R(L)!==1||B>i)throw new Error("exact box source lot not found or differs from expected evidence");let $=e.transactions.find(j=>j.id===L.sourceTransactionId);if(!$||$.type!=="pur\
chase"||$.category!=="BOX"||S($.productKey||$.product)!==S(l)||String($.requestId||"")!==O||String($.store||"")!==z||String($.date||"")!==B||Number($.price)!==D||Number($.quantity)<
1)throw new Error("source lot and original purchase transaction do not match");I.push(L)}p=I}else if(p.length!==1)throw new Error("box source lots are ambiguous; explicit sourceLot\
s and expectedRevision required");let f=C(e),v=new Set(p.map(g=>g.id)),x=f.inventoryLots.filter(g=>v.has(g.id)),w=At(f,x,o),m={id:c,type:"opening",product:l,productKey:l,category:"\
BOX",condition:"開封済み",quantity:o,price:0,total:0,date:i,store:a,source:"chat",requestId:r,acquisitionCost:w,memo:String(t.memo||`BOX開封｜${l}`),...d?{sourceLotIds:d.map(
g=>g.lotId),sourcePurchaseRequestIds:d.map(g=>g.purchaseRequestId)}:{}};return f.transactions.push(m),K(f,n,[c]),{state:f,duplicate:!1,mutationId:n,transactionIds:[c]}}var Wt=class extends Error{};
function De(e){if(!Array.isArray(e)||e.length===0)return null;let t=[];for(let r of e){let n=S(r?.product),l=r?.amountYen;if(!n||!Number.isSafeInteger(l)||l<0)return null;t.push(JSON.
stringify([n,l]))}return JSON.stringify(t.sort())}function kr(e,t,r,n){let l=String(t.product||"").trim(),i=String(t.category||"").trim(),o=String(t.store||t.soldTo||"").trim(),u=P(
t),a=Number(t.quantity??1),c=t.totalPrice??t.saleTotal,p=t.unitPrice??t.price,h=p==null?Number(c)/a:Number(p),d=c==null?Math.round(h*a):Number(c),f=t.fee==null||String(t.fee).trim()===
""?null:Number(t.fee),v=Array.isArray(t.breakdown)?t.breakdown.map(y=>({product:String(y?.product||"").trim(),amountYen:Number(y?.amountYen),quantity:y?.quantity==null?null:Number(
y.quantity)})):[];if(!l||!o||!qt.has(i)||!Number.isSafeInteger(a)||a<=0||!Number.isSafeInteger(d)||d<=0||!Number.isFinite(h)||h<=0||f!==null&&(!Number.isFinite(f)||f<0)||Math.round(
h*a)!==d||v.some(y=>!y.product||!Number.isSafeInteger(y.amountYen)||y.amountYen<0||y.quantity!==null&&(!Number.isSafeInteger(y.quantity)||y.quantity<=0))||v.length&&v.reduce((y,I)=>y+
I.amountYen,0)!==d)throw new TypeError("invalid aggregate sale fields");let x=`chat-sale-${r}`;if(ut(e,x)){if(et(e,n))return{state:C(e),duplicate:!0,mutationId:n};throw new Error("\
sale ID exists without its mutation record; manual review required")}let w=De(v);if(w&&e.transactions.some(y=>y.type==="sale"&&y.saleMode==="aggregate"&&y.date===u&&S(y.store||y.soldTo)===
S(o)&&y.total===d&&De(y.breakdown)===w))throw new Wt("matching aggregate sale requires review");let m=C(e),g={id:x,type:"sale",saleMode:"aggregate",product:l,productKey:S(l),category:i,
condition:String(t.condition||""),quantity:a,price:h,total:d,fee:f,date:u,store:o,soldTo:o,source:"chat",requestId:r,breakdown:v,inventoryEffect:"none",acquisitionCost:null,memo:String(
t.memo||"開封済みカードのまとめ売却｜在庫は開封時に減算済み")};return m.transactions.push(g),K(m,n,[x]),{state:m,duplicate:!1,mutationId:n,transactionIds:[
x]}}function Dr(e,t,r,n){let l=String(t.product||"").trim(),i=P(t),o=Number(t.quantity),u=String(t.store||"").trim();if(!l||!Number.isSafeInteger(o)||o<=0)throw new TypeError("inva\
lid pack opening fields");let a=`chat-opening-${r}`;if(ut(e,a)){if(et(e,n))return{state:C(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation reco\
rd; manual review required")}let c=e.inventoryLots.filter(w=>R(w)>0&&w.category==="パック"&&S(w.productKey||w.product)===S(l)),p=new Set(xe(t));if(p.size&&(c=c.filter(w=>p.has(String(
w.requestId||"")))),u&&(c=c.filter(w=>S(w.store)===S(u))),!c.length)throw new Error("pack inventory was not found");if(c.length>1&&!p.size)throw new Error("pack source lot is ambig\
uous; provide sourcePurchaseRequestId");let h=C(e),d=new Set(c.map(w=>w.id)),f=h.inventoryLots.filter(w=>d.has(w.id)),v=At(h,f,o),x=u||String(f[0]?.store||"");return h.transactions.
push({id:a,type:"opening",product:l,productKey:l,category:"パック",condition:"開封済み",quantity:o,price:0,total:0,date:i,store:x,source:"chat",requestId:r,memo:String(t.memo||
"パック開封｜シングルは別途報告"),acquisitionCost:v,acquisitionCostBasis:"購入履歴のみ保持"}),K(h,n,[a]),{state:h,duplicate:!1,mutationId:n,transactionIds:[a]}}
function Er(e,t,r,n){let l=t.type==="lottery-result-exact",{livePocketKey:i,resultDate:o="",resultDateEnd:u="",resultDateOpenEnded:a="",saleStart:c="",saleEnd:p=""}=t,h=String(t.title||
"").trim(),d=String(t.store||"").trim(),f=l?"":P(t,"applicationDate");if(!/^lottery:v1:[a-f0-9]{64}$/.test(i)||!h||h.length>200||!d||d.length>120||!(l?["当選","落選"].includes(
t.status)&&tt(o):t.status==="応募済")||[o,u,c,p,t.receiveDeadline,t.purchaseDeadline].some(g=>g&&!tt(g))||!!c!=!!p||c>p||u&&(!o||u<o)||a&&(a!=="yes"||!o||u)||l&&(u||a))throw new TypeError(
"invalid LivePocket lottery evidence");let v=`livepocket-${i.slice(11)}`,x=C(e),w=x.lotteries.filter(g=>g.id===v);if(w.length>1)throw new Error("ambiguous LivePocket application");
let m=w[0];if(!m){if(x.lotteries.some(y=>!String(y.id||"").startsWith("livepocket-")&&S(y.store)===S(d)&&S(y.title||y.product)===S(h)&&(!y.resultDate||!o||l&&!y.applicationDate||String(
y.resultDate).slice(0,10)>=o&&String(y.resultDate).slice(0,10)<=(u||o))))throw Object.assign(new Error("possible preexisting LivePocket application"),{reasonCode:"ambiguous-target"});
m={id:v,title:h,store:d,source:"livepocket",status:"応募済",receiptStatus:"対象外",createdAt:new Date(n).toISOString()},x.lotteries.push(m)}if(m.source!=="livepocket"||S(m.title)!==
S(h)||S(m.store)!==S(d))throw Object.assign(new Error("conflicting LivePocket event details"),{reasonCode:"ambiguous-target"});if(l){if(["当選","落選"].includes(m.status)&&m.status!==
t.status||t.status==="落選"&&(m.status==="購入済"||m.receiptStatus==="受取済み"))throw Object.assign(new Error("conflicting LivePocket result"),{reasonCode:"invalid-transi\
tion"});m.status!=="購入済"&&m.receiptStatus!=="受取済み"&&(m.status=t.status,m.receiptStatus=t.status==="当選"?"未受取":"対象外"),m.notifiedDate=o,m.resultDate??(m.
resultDate="")}else m.applicationDate=f,Object.assign(m,{resultDate:o,resultDateEnd:u,resultDateOpenEnded:a}),t.announcementHint&&(m.announcementHint=t.announcementHint);for(let g of[
"saleStart","saleEnd","receiveDeadline","purchaseDeadline"])t[g]&&(l||!m[g])&&(m[g]=t[g]);return m.updatedAt=new Date(n).toISOString(),K(x,r,[]),{state:x,duplicate:!1,mutationId:r,
lotteryIds:[v]}}function Or(e,t,r,n,l){let i=String(t.title||t.product||"").trim(),o=String(t.store||"").trim(),u=String(t.status||"応募済").trim(),a=P(t,"applicationDate");if(!i||
!o||!yr.has(u)||!["応募前","応募済"].includes(u))throw new TypeError("invalid lottery application fields");for(let y of["deadline","resultDate","receiveDeadline"])if(t[y]&&!tt(
t[y]))throw new TypeError(`${y} must be a valid YYYY-MM-DD date`);let c=t.quantity==null||t.quantity===""?null:Number(t.quantity);if(c!==null&&(!Number.isSafeInteger(c)||c<=0))throw new TypeError(
"lottery quantity must be a positive integer");let p=t.unitPrice==null||t.unitPrice===""?null:Number(t.unitPrice),h=t.officialMsrpYen==null||t.officialMsrpYen===""?null:Number(t.officialMsrpYen);
if(p!==null&&(!Number.isSafeInteger(p)||p<0)||h!==null&&(!Number.isSafeInteger(h)||h<0))throw new TypeError("lottery reference prices must be non-negative integers");let d=t.expectedPurchaseTotal==
null||t.expectedPurchaseTotal===""?null:Number(t.expectedPurchaseTotal);if(d!==null&&(!Number.isSafeInteger(d)||d<0))throw new TypeError("lottery expectedPurchaseTotal must be a no\
n-negative integer");let f=String(t.officialProductUrl||"").trim();if(f&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(f)||f.length>1024))throw new TypeError("official product URL\
 must be HTTPS");let v=String(t.owner||"").trim();if(e.lotteries.some(y=>S(y.title)===S(i)&&S(y.store)===S(o)&&String(y.applicationDate||"")===a&&(!v||!String(y.owner||"").trim()||
S(y.owner)===S(v))&&(!String(t.deadline||"")||!String(y.deadline||"")||String(y.deadline)===String(t.deadline))))throw new Error("lottery application may already exist; manual revi\
ew required");let w=`chat-lottery-${r}`,m=e.lotteries.filter(y=>String(y.id||"")===w);if(m.length){if(m.length===1&&et(e,n))return{state:C(e),duplicate:!0,mutationId:n};throw new Error(
"lottery ID exists without its mutation record; manual review required")}let g=C(e);return g.lotteries.push({id:w,title:i,store:o,status:u,deadline:String(t.deadline||""),resultDate:String(
t.resultDate||""),receiveDeadline:String(t.receiveDeadline||""),receiptStatus:u==="当選"?"未受取":u==="購入済"?"受取済み":"対象外",receivedDate:"",memo:String(t.memo||
""),owner:String(t.owner||""),applicationDate:a,source:"chat",requestId:r,evidenceType:t.evidenceType==="screenshot"?"screenshot":"chat-report",product:String(t.product||i),productId:String(
t.productId||""),category:String(t.category||""),quantity:c,shrinkStatus:String(t.shrinkStatus||"未選択"),unitPrice:p,officialMsrpYen:h,officialProductUrl:f,officialMsrpCheckedAt:String(
t.officialMsrpCheckedAt||""),expectedPurchaseTotal:d,paymentStatus:String(t.paymentStatus||"未購入・未支出"),createdAt:new Date(l).toISOString(),updatedAt:new Date(l).toISOString()}),
K(g,n,[]),{state:g,duplicate:!1,mutationId:n,lotteryIds:[w]}}function ht(e){let t=S(e);return t.includes("ハドウシーカー")?"pokemon:hadou-seeker":t.includes("ストームエメラルダ")?
"pokemon:storm-emerald":t}function G(e){let t=S(e);return["本人","本人分"].includes(t)?"self":["嫁分","妻分","家族分","配偶者分"].includes(t)?"family":t}function Zt(e,t){
let r=ht(t.title||t.product),n=S(t.store),l=G(t.owner);return ht(e.title||e.product)===r&&S(e.store)===n&&(!l||!G(e.owner)||G(e.owner)===l)}function Ie(e,t,r){let n=e.lotteries.filter(
i=>Zt(i,t));if(!r)return n;let l=n.filter(i=>String(i.resultDate||"").slice(0,10)===r);return l.length?l:n.filter(i=>!String(i.resultDate||"").trim())}function mt(e,t,r,n){e.automation=
e.automation&&typeof e.automation=="object"?e.automation:{},e.automation[t]=Array.isArray(e.automation[t])?e.automation[t]:[],e.automation[t].push(r),e.automation[t]=e.automation[t].
slice(-n)}function Ir(e,t,r,n,l){let i=String(t.status||""),o=P(t,"resultDate");if(!["当選","落選"].includes(i))throw new TypeError("lottery result status must be 当選 or 落選");
let u=e.lotteries.filter(d=>Zt(d,t)),a=Ie(e,t,o);if(a.length>1)throw Object.assign(new Error("lottery result match is ambiguous"),{reasonCode:"ambiguous-target"});if(a.length===0){
if(u.length)throw Object.assign(new Error("lottery result date does not match an existing application"),{reasonCode:"date-mismatch"});let d=String(t.title||t.product||"").trim(),f=String(
t.product||d).trim(),v=String(t.store||"").trim(),x=String(t.owner||"").trim(),w=String(t.category||"").trim(),m=Number(t.quantity),g=String(t.evidenceType||"");if(i!=="当選"||t.
createConfirmedWinIfMissing!==!0||!["screenshot","chat-report"].includes(g)||!d||!f||!v||!x||!qt.has(w)||!Number.isSafeInteger(m)||m<=0)throw Object.assign(new Error("lottery resul\
t target was not found"),{reasonCode:"target-not-found"});let y=`chat-lottery-${r}`;if(e.lotteries.some(j=>String(j.id||"")===y))throw Object.assign(new Error("lottery result ID ex\
ists without its mutation record"),{reasonCode:"invalid-transition"});let I=(j,T)=>{if(j==null||j==="")return null;let Y=Number(j);if(!Number.isSafeInteger(Y)||Y<0)throw new TypeError(
`lottery ${T} must be a non-negative integer`);return Y},E=String(t.applicationDate||"");if(E&&!tt(E))throw new TypeError("applicationDate must be a valid YYYY-MM-DD date");let q=t.
deadline?P(t,"deadline"):"",O=t.receiveDeadline?P(t,"receiveDeadline"):"",z=I(t.unitPrice,"unitPrice"),B=I(t.officialMsrpYen,"officialMsrpYen"),D=I(t.expectedPurchaseTotal,"expecte\
dPurchaseTotal"),L=String(t.officialProductUrl||"").trim();if(L&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(L)||L.length>1024))throw new TypeError("official product URL must be\
 HTTPS");let $=C(e);return $.lotteries.push({id:y,title:d,store:v,status:"当選",deadline:q,resultDate:o,receiveDeadline:O,receiptStatus:"未受取",receivedDate:"",memo:String(t.
memo||""),owner:x,applicationDate:E,source:"chat",requestId:r,evidenceType:g,product:f,productId:String(t.productId||""),category:w,quantity:m,shrinkStatus:String(t.shrinkStatus||"\
未選択"),unitPrice:z,officialMsrpYen:B,officialProductUrl:L,officialMsrpCheckedAt:String(t.officialMsrpCheckedAt||""),expectedPurchaseTotal:D,paymentStatus:String(t.paymentStatus||
"未購入・未支出"),createdAt:new Date(l).toISOString(),updatedAt:new Date(l).toISOString()}),mt($,"chatLotteryResultIds",r,500),K($,n,[]),{state:$,duplicate:!1,mutationId:n,lotteryIds:[
y],createdFromConfirmedResult:!0}}let c=C(e),p=c.lotteries.find(d=>d.id===a[0].id);if(i==="落選"&&(p.status==="購入済"||p.receiptStatus==="受取済み"))throw new Error("cann\
ot mark a purchased or received lottery as lost");i==="当選"&&(p.status==="購入済"||p.receiptStatus==="受取済み")||(p.status=i),p.resultDate=o,i==="当選"&&t.receiveDeadline&&
(p.receiveDeadline=P(t,"receiveDeadline")),i==="落選"&&p.receiptStatus!=="受取済み"?(p.receiptStatus="対象外",p.receivedDate=""):i==="当選"&&!["未受取","受取済み"].
includes(String(p.receiptStatus||""))&&(p.receiptStatus="未受取");let h=String(t.memo||"").trim();return h&&!String(p.memo||"").includes(h)&&(p.memo=[String(p.memo||"").trim(),h].
filter(Boolean).join("｜")),p.updatedAt=new Date(l).toISOString(),mt(c,"chatLotteryResultIds",r,500),K(c,n,[]),{state:c,duplicate:!1,mutationId:n,lotteryIds:[p.id]}}var yt=class extends Error{};
function Nr(e,t,r,n,l){let i=t.verifiedBoxPurchase;if(!i||typeof i!="object"||Array.isArray(i))throw new TypeError("verified box purchase is required");let{lotteryId:o,orderId:u,condition:a,
quantity:c,unitCost:p}=i,h=P(t,"receivedDate"),d=P(t,"resultDate"),f=P(i,"purchaseDate"),v=G(t.owner),x=String(t.product||t.title||"").trim(),w=String(t.store||"").trim();if(!v||!x||
!w||!String(o||"").trim()||typeof u!="string"||!/^[A-Za-z0-9._:-]{1,120}$/.test(u)||!["シュリンクあり","シュリンクなし"].includes(a)||!Number.isSafeInteger(c)||c<=0||
!Number.isSafeInteger(p)||p<=0||!Number.isSafeInteger(p*c)||f>h||d>h)throw new TypeError("verified box purchase fields are incomplete");let m=e.lotteries.filter(D=>D.id===o),g=m[0];
if(m.length!==1||!Zt(g,t)||G(g.owner)!==v||String(g.resultDate||"").slice(0,10)!==d||ht(x)!==ht(g.title||g.product)||![g.orderNumber,g.receiptOrderId].some(D=>D===u)||g.orderNumber&&
g.orderNumber!==u||g.receiptOrderId&&g.receiptOrderId!==u||g.category&&g.category!=="BOX"||g.quantity!=null&&Number(g.quantity)!==c||!["当選","購入済"].includes(g.status)||g.receiptReportedDate&&
h>g.receiptReportedDate||g.receivedDate&&g.receivedDate!==h)throw new yt("verified order does not match one winning application");if(e.lotteries.some(D=>D!==g&&S(D.store)===S(w)&&[
D.orderNumber,D.receiptOrderId].includes(u)))throw new yt("order is linked to multiple lottery records");let y=D=>[D.productKey,D.product].some(L=>L&&ht(L)===ht(x)),I=D=>D.sourceLotteryId===
o||D.orderNumber===u&&S(D.store)===S(w)||!D.sourceLotteryId&&(!D.orderNumber||!D.store)&&y(D)&&(!D.store||S(D.store)===S(w));if(e.transactions.some(D=>D.type==="purchase"&&I(D))||e.
inventoryLots.some(I))throw new yt("existing purchase or stock requires reconciliation");let E=Oe(e,{product:x,category:"BOX",condition:a==="シュリンクあり"?"あり":a,quantity:c,
unitCost:p,date:f,store:w},r,n),q=E.state,O=q.lotteries.find(D=>D.id===o),z=q.transactions.find(D=>D.id===E.transactionIds[0]),B=q.inventoryLots.find(D=>D.sourceTransactionId===z.id);
return Object.assign(z,{sourceLotteryId:o,orderNumber:u}),Object.assign(B,{sourceLotteryId:o,acquiredAt:h}),Object.assign(O,{status:"購入済",receiptStatus:"受取済み",receivedDate:h,
updatedAt:new Date(l).toISOString()}),mt(q,"chatLotteryReceiptIds",r,500),ct(q),{...E,lotteryIds:[o]}}var kt=class extends Error{};function Ee(e){return S(e).replace(/^ポケモンカードゲームmega拡張パック/,
"").replace(/box$/,"").replace(/^[「『]+|[」』]+$/g,"")}function Tr(e,t,r,n,l){let i=G(t.owner),o=Ee(t.title||t.product),u=S(t.store),a=P(t,"reportedDate"),c=t.receivedDate?P(t,
"receivedDate"):"",p=t.resultDate?P(t,"resultDate"):"",h=c||a;if(t.receiptStatusOnly!==!0||!["self","family"].includes(i)||!o||!u||c&&c>a||p&&p>h||Object.hasOwn(t,"verifiedBoxPurch\
ase"))throw new TypeError("invalid delivery status report");let d=e.lotteries.filter(g=>{let y=G(g.owner),I=String(g.resultDate||"").slice(0,10);return Ee(g.title||g.product)===o&&
S(g.store)===u&&(!y||y===i)&&(!I||I<=h)&&(!p||I===p)&&["当選","購入済"].includes(g.status)}),f=d[0];if(d.length!==1||!f?.id||e.lotteries.filter(g=>g.id===f.id).length!==1||G(f.
owner)!==i||f.category&&f.category!=="BOX"||f.quantity!=null&&Number(f.quantity)!==1)throw new kt("delivery does not match exactly one confirmed household BOX win");let v=String(f.
receivedDate||""),x=String(f.receiptReportedDate||"");if(v&&c&&v!==c||x&&c&&c>x)throw new kt("delivery date conflicts with previous evidence");if(f.receiptStatus==="受取済み"&&
(v||!c))return{state:C(e),duplicate:!0,mutationId:n,lotteryIds:[f.id]};let w=C(e),m=w.lotteries.find(g=>g.id===f.id);return m.receiptStatus="受取済み",m.receivedDate=c||v,m.receiptReportedDate=
x||a,m.updatedAt=new Date(l).toISOString(),mt(w,"chatLotteryReceiptIds",r,500),K(w,n,[]),{state:w,duplicate:!1,mutationId:n,lotteryIds:[m.id]}}function Cr(e,t,r,n,l){let i=String(t.
receivedDate||t.date||"");if(!tt(i))throw new TypeError("receivedDate must be a valid YYYY-MM-DD date");let o=t.resultDate?P(t,"resultDate"):"",u=Ie(e,t,o);if(u.length!==1)throw new Error(
u.length?"lottery receipt match is ambiguous":"lottery receipt target was not found");let a=u[0];if(!["当選","購入済"].includes(String(a.status||""))&&a.receiptStatus!=="受取済み")
throw new Error("only a winning lottery can be received");if(a.receiptStatus==="受取済み"){if(String(a.receivedDate||"")!==i)throw new Error("lottery receipt date conflicts wit\
h the recorded receipt");return{state:C(e),duplicate:!0,mutationId:n,lotteryIds:[a.id]}}let c=C(e),p=c.lotteries.find(h=>h.id===a.id);return p.status="購入済",p.receiptStatus="受\
取済み",p.receivedDate=i,p.updatedAt=new Date(l).toISOString(),mt(c,"chatLotteryReceiptIds",r,500),K(c,n,[]),{state:c,duplicate:!1,mutationId:n,lotteryIds:[p.id]}}function qr(e,t,r,n,l){
let i=Array.isArray(t.resultDates)?[...new Set(t.resultDates.map(String))]:[],o=String(t.status||"");if(!i.length||i.some(p=>!tt(p))||!["当選","落選"].includes(o))throw new TypeError(
"invalid lottery bulk fields");let u=e.lotteries.filter(p=>i.includes(String(p.resultDate||"").slice(0,10)));if(!u.length)throw new Error("lottery bulk targets were not found");if(u.
some(p=>p.status==="購入済"||p.receiptStatus==="受取済み"))throw new Error("bulk result includes a purchased or received lottery");let a=C(e),c=0;for(let p of a.lotteries.filter(
h=>u.some(d=>d.id===h.id))){let h=JSON.stringify(p);p.status=o,o==="落選"?(p.receiptStatus="対象外",p.receivedDate=""):p.receiptStatus!=="受取済み"&&(p.receiptStatus="未受取"),
p.updatedAt=new Date(l).toISOString(),JSON.stringify(p)!==h&&c++}return mt(a,"chatLotteryBulkIds",r,200),K(a,n,[]),{state:a,duplicate:!1,mutationId:n,updated:c,matched:u.length}}function Lt(e,t,{
now:r=Date.now(),allowStockReceipt:n=!1,allowStatusReceipt:l=!1}={}){if(wr(e),!Number.isFinite(r)||r<0)throw new TypeError("now must be a non-negative timestamp");if(!t||typeof t!=
"object"||Array.isArray(t))throw new TypeError("command must be an object");let{requestId:i,type:o,mutationId:u}=mr(t);if(o==="lottery-receipt"&&Object.hasOwn(t,"verifiedBoxPurchas\
e")&&!n)throw new yt("verified stock receipt is not enabled on this host");if(o==="lottery-receipt"&&Object.hasOwn(t,"receiptStatusOnly")){if(!l)throw new kt("delivery status repor\
t requires the configured intake");return et(e,u)?{state:C(e),duplicate:!0,mutationId:u}:Tr(e,t,i,u,r)}if(et(e,u))return{state:C(e),duplicate:!0,mutationId:u};if(["lottery","lotter\
y-result-exact"].includes(o)&&Object.hasOwn(t,"livePocketKey"))return Er(e,t,u,r);if(["purchase","sale","open-box","open-packs","remove-shrink"].includes(o)){let a=i.startsWith("mo\
bile:"),c=o.startsWith("open-")?"opening":o==="remove-shrink"?"condition-change":o,p=o==="open-packs"||t.category==="PACK"?"パック":o==="open-box"||o==="remove-shrink"?"BOX":t.category,
h=S(t.store||t.soldTo);if(e.transactions.some(f=>(a||String(f.requestId||"").startsWith("mobile:"))&&!(o==="purchase"&&t.pickupId&&f.pickupId&&f.pickupId!==t.pickupId)&&f.type===c&&
f.date===t.date&&f.category===p&&S(f.product||f.productKey)===S(t.product)&&Number(f.quantity)===Number(t.quantity)&&(!h||!S(f.store||f.soldTo)||S(f.store||f.soldTo)===h))&&!(a&&t.
separateReport===!0))throw Object.assign(new TypeError("ambiguous matching report"),{reasonCode:"report-match"})}switch(o){case"purchase":return Oe(e,t,i,u,r);case"inventory-count":
return vr(e,t,i,u);case"sale":return br(e,t,i,u);case"remove-shrink":return Sr(e,t,i,u);case"open-box":return xr(e,t,i,u);case"sale-aggregate":return kr(e,t,i,u);case"open-packs":return Dr(
e,t,i,u);case"lottery":return Or(e,t,i,u,r);case"lottery-result-exact":return Ir(e,t,i,u,r);case"lottery-receipt":return Object.hasOwn(t,"verifiedBoxPurchase")?Nr(e,t,i,u,r):Cr(e,t,
i,u,r);case"lottery-bulk":return qr(e,t,i,u,r);default:throw new Error(`command type ${o||"(empty)"} is not implemented; manual review required`)}}function Pt(e){if(e!=="sha256")throw Error();return{update:t=>({digest:()=>Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,t,Utilities.Charset.UTF_8).map(r=>(r&255).toString(
16).padStart(2,"0")).join("")})}}var Ar=e=>Pt("sha256").update(JSON.stringify(e)).digest("hex"),Et=e=>String(e??"").normalize("NFKC").trim(),Qt=e=>Et(e).toLowerCase().replace(/\s+/g,""),Ne=["購入","受取","注文",
"売却","開封","シュリンク除去"],Te=["BOX","パック","カード"],Ce=["","あり","なし","未開封","対象外","良品"],Dt=e=>String(e??"").replaceAll("&","&amp;").
replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function qe(e,t,r=!1){let n=Et(e).replace(/B\s*O\s*X/gi,"BOX").replace(/(\d)\s+円/g,"$1円").replace(/\r/g,"").
replace(/(\d),(?=\d{3})/g,"$1"),l=n.split(`
`).map(Et),i=f=>l.find(v=>v.startsWith(f+":"))?.slice(f.length+1).trim(),o=l.map(f=>f.replace(/^20\d\d[年/-]\d{1,2}[月/-]\d{1,2}日?\s*/,"").match(/^(.+?)\s*(\d+)\s*(BOX|パック|枚|シングル)(?:\s|$|購入|受取|開封|売却)/i)).
filter(Boolean),u=o.length===1?o[0]:null,a=u?.[1].replace(/^(購入|売却|受取|開封)\s+/,"").replace(/シュリンク(あり|なし)/,"").trim()||"",c=a.split(/で(?=.+)/),p=/シュリンク(?:除去|を?外した|を?剥がした)/.
test(n)?"シュリンク除去":/受取予定|受取前|未受取|発送済/.test(n)?"注文":/受取|受け取り|受け取った|届いた/.test(n)?"受取":/注文|予約|発送|通販.*購入/.
test(n)?"注文":/売却|売った/.test(n)?"売却":/(?<!未)開封(?!用)/.test(n)?"開封":/購入|買った/.test(n)?"購入":"",h=n.match(/(20\d\d)[年/-](\d{1,2})[月/-](\d{1,2})/),
d=i("単価")||n.match(/(?:単価|各|@)\s*([0-9]+)(?=円|\s|$)/)?.[1]||(u?.[2]==="1"&&n.match(/\d+円/g)?.length===1&&!/[\d.,][.,]\d/.test(n)?n.match(/(\d+)円/)[1]:"");return{kind:p,
date:h?[h[1],h[2].padStart(2,"0"),h[3].padStart(2,"0")].join("-"):r?"":t,product:i("商品名")||(c.length===2?c[1].trim():a),store:i("店舗")||(c.length===2?c[0].trim():""),quantity:i(
"数量")||u?.[2]||"",category:i("分類")||(u?/枚|シングル/.test(u[3])?"カード":u[3].toUpperCase():""),condition:n.match(/シュリンク(あり|なし)/)?.[1]||"",price:r&&
/\d[.,]+\d/.test(n)?"":d.replace(/円$/,""),fee:i("費用")?.replace(/円$/,"")||"",cardSet:i("型番")||"",multiple:o.length>1}}function $t(e){let{kind:t,date:r,product:n,store:l,
category:i,condition:o,quantity:u,price:a,fee:c,cardSet:p,separate:h}=Object.fromEntries(Object.entries({store:"",cardSet:"",condition:"",price:"",fee:"",separate:"",...e}).map(([w,
m])=>[w,Et(m)]));if(!Ne.includes(t)||t==="注文"||!Te.includes(i)||!Ce.includes(o)||!n||n.length>(e.pickup?200:160)||l.length>(e.pickup?120:100)||p.length>80||h.length>80||!/^[1-9]\d{0,3}$/.
test(u)||!/^20\d\d-\d\d-\d\d$/.test(r)||![c,a].every(w=>/^\d{0,9}$/.test(w))||i==="BOX"&&o==="良品")throw new TypeError("invalid input");let d=t==="売却"?"sale":t==="開封"?i===
"BOX"?"open-box":"open-packs":t==="シュリンク除去"?"remove-shrink":"purchase";if(d==="sale"&&(!l||!Number(a))||t==="開封"&&i==="カード"||d==="remove-shrink"&&i!=="BOX")
throw new TypeError("invalid input");let f=Et(e.pickup);if(f&&(t!=="受取"||!/^livepocket-[a-f0-9]{64}$/.test(f)||h))throw new TypeError("invalid pickup");let x={requestId:"mobile\
:"+Ar(f?["pickup",f]:[d,r,Qt(l),Qt(n),i,Number(u),Qt(h)]),type:d,date:r,product:n,store:l,category:i,condition:o,quantity:Number(u)};return f&&(x.pickupId=f),h&&(x.separateReport=!0),
i==="カード"&&p&&(x.cardSet=p),d==="purchase"&&Object.assign(x,a?{unitCost:Number(a)}:{costUnknown:!0}),d==="sale"&&Object.assign(x,{unitPrice:Number(a),fee:c?Number(c):null}),x}function Ae(e,t={},r="",n=""){let l=(o,u,a="text",c=!1)=>"<label>"+u+'<input name="'+o+'" type="'+a+'" value="'+Dt(t[o]??(o==="date"?e:""))+'" '+(c?"required ":"")+(a==="number"?'i\
nputmode="numeric" min="0"':"")+"></label>",i=(o,u,a)=>"<label>"+u+'<select name="'+o+'">'+a.map(c=>'<option value="'+c+'"'+(t[o]===c?" selected":"")+">"+(c||"指定なし")+"</opt\
ion>").join("")+"</select></label>";return`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>取引の報告 · Toreca Vault</title><style>
body{margin:auto;padding:20px;max-width:480px;background:#0b1220;color:#eef5fa;font:16px/1.6 sans-serif}
a,strong{color:#7be0c3}form{background:#142238;padding:16px;border-radius:18px;margin:16px 0}
input,select,textarea,button{display:block;width:100%;box-sizing:border-box;background:#0b1220;color:white;border:1px solid #42566c;border-radius:9px;padding:12px;font-size:16px;ma\
rgin:4px 0 14px}
button{background:#80e3c6;color:#0b1220;font-weight:bold;margin:16px 0 0}small{color:#bfd0dc}
</style><a href="/app">← 資産</a>　<a href="/app#history">取引履歴</a><h2>取引の報告</h2>
<strong role="status">${Dt(r)}</strong>
${n?'<form method="post" action="/app/report"><input type="hidden" name="receipt" value="'+Dt(n)+'"><button name="action" value="status">反映状況を確認</button></form>':""}
${t.pickup?"<p>LivePocket 受取 · "+Dt(t.pickup.slice(-6))+'　<a href="/app/report">通常の報告に戻る</a></p>':`
<label>レシート写真（端末内で読み取り）<input id="receipt-photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
<small id="receipt-status" aria-live="polite">写真は送信されません。読み取った文字は送信前に編集できます。</small>
<script defer src="/app/receipt/tesseract.min.js"></script><script defer src="/app/receipt/reader.js"></script>
<form method="post" action="/app/report"><input type="hidden" id="from-photo" name="fromPhoto" value=""><label>短文・レシートの文字（1商品ずつ）<textarea rows="3" name="text" maxlength="2000" requ\
ired placeholder="購入 商品A 2BOX 各5500円"></textarea></label>
<button name="action" value="preview">入力欄に反映</button></form>`}
<form method="post" action="/app/report">
${t.pickup?'<input type="hidden" name="pickup" value="'+Dt(t.pickup)+'">':""}
<small>内容を確認してください。注文は在庫に入りません。金額不明は空欄、費用なしは0円です。</small>
${i("kind","報告内容",t.pickup?["受取"]:["",...Ne])}${l("date","取引日","date",!0)}${l("product","商品名","text",!0)}
${i("category","分類",["",...Te])}${l("quantity","数量","number",!0)}${i("condition","状態・シュリンク",Ce)}
${l("cardSet","カード型番")}${l("store","店舗・売却先")}${l("price","購入・売却の単価（円）","number")}${l("fee","売却費用の合計（円）","number")}
${t.pickup?"":`<small>同じ日・同じ店で同じ商品を同数、別に取引した時だけ入力してください。再送時は同じ番号を使います。</small>
${l("separate","別取引の識別番号")}`}<button name="action" value="submit">内容を確認して送信</button></form></html>`}function Le(){throw Error("disabled")}function Pe(){throw Error("disabled")}var jt=e=>Pt("sha256").update(e).digest("hex"),Ot=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),It="vault3:";function dt(e,t=e.getProperty(It+"head")){if(!t)return Yt();
if(!["a","b"].includes(t))throw Error("pointer");let r=It+t,{n,sum:l}=JSON.parse(e.getProperty(r));if(!Number.isInteger(n)||n<1||n>28)throw Error("chunks");let i=e.getProperties(),
o=Array.from({length:n},(a,c)=>i[r+c]).join("");if(jt(o)!==l)throw Error("checksum");let u=JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(o),"application/gzip")).
getDataAsString("UTF-8"));return ct(u),u}function wt(e,t){ct(t);let r=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(t),"application/json")).getBytes()),n=r.
match(/.{1,7900}/g);if(n.length>28)throw Error("capacity");let l=e.getProperty(It+"head")==="a"?"b":"a",i=It+l;if(e.setProperties({[i]:JSON.stringify({n:n.length,sum:jt(r)}),...Object.
fromEntries(n.map((o,u)=>[i+u,o]))}),dt(e,l).revision!==t.revision)throw Error("verify");return e.setProperty(It+"head",l),dt(e)}var je=e=>String(e??"").normalize("NFKC").trim(),pt=e=>je(
e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function Lr(e){let t=e.automation.pending||[];return t.length?'<section class="pan\
el"><h2>受取・確認待ち（'+t.length+"）</h2>"+t.map(({id:r,form:n})=>"<p>"+pt(n.date)+" · "+pt(n.kind)+"<br><strong>"+pt(n.product)+"</strong> "+pt(n.quantity)+(n.category===
"カード"?"枚":pt(n.category))+" · "+pt(n.store)+'</p><button class="btn" data-resume="'+r+'">'+(n.kind==="注文"?"受取を報告":"内容を確認")+'</button> <button class\
="btn" data-dismiss="'+r+'">一覧から外す</button>').join("")+"</section>":""}function $e(e,t,r,n){var a;let l=r.kind==="注文",i=jt((l?"order":"review")+n.requestId),o=(a=t.
automation).pending??(a.pending=[]);if(o.some(c=>c.id===i)||t.transactions.some(c=>c.pendingId===i))return W(t,{},"同じ報告は受付済みです。追加していません。");
let u=["kind","date","product","store","quantity","category","price","fee","condition","separate","cardSet"];return o.push({id:i,form:Object.fromEntries(u.map(c=>[c,je(r[c])]))}),W(
wt(e,t),{},l?"注文だけでは在庫は増えません。受取待ちに保存しました。":"在庫不足または対象が曖昧です。確認待ちに保存しました。")}
function W(e,t={},r=""){let n=PropertiesService.getUserProperties(),l=JSON.parse(n.getProperty("mailStatus")||"{}"),i=l.error?"確認に失敗しました。再確認してください。":
l.at?"最終確認 "+l.at+" · 要確認 "+l.review+"件"+(l.remaining?" · 続きあり":""):"未接続",o=n.getProperty("hourly")==="yes",u='<div class="warning" id="mail">LivePo\
cket · '+(o?"1時間ごと":"自動確認オフ")+"<br>"+i+'<br><button id="sync" class="btn">'+(o?"今すぐ確認":"自動取込を開始")+"</button></div>";return{html:Se(e,e.
revision,String(t.month||""),new Date,String(t.type||"all"),"",{reporting:!0,selectedDate:String(t.date||"")}).replace("STAGING · ","").replace('<main id="top">','<main id="top">'+
Lr(e)).replace("Toreca Vault · ステージング","Toreca Vault").replace(/<div class="warning">.*?<\/div>/,'<div class="warning">本人限定 · この台帳の登録分のみ集計しています。旧版のデータは含みません。</div>'),
message:r,view:["inventory","calendar","history"].includes(t.view)?t.view:"top",focus:!!t.date}}function rt(e={},t=""){let r=Ae(Ot(),e,t).replace(/<script[^>]*><\/script>/g,"").replace(
"端末内で読み取り","端末内で確認").replace("写真は送信されません。読み取った文字は送信前に編集できます。","写真は端末内だけで表示します。文字認識非対応の機種では商品\
・金額を入力してください。");return{html:e.pendingId?r.replace("<small>内容を確認",'<input type="hidden" name="pendingId" value="'+pt(e.pendingId)+'"><small>内容を確認'):
r,view:"report"}}function Pr(){return HtmlService.createHtmlOutput(`<!doctype html><html lang="ja"><head><meta charset="utf-8"><style id="theme"></style></head><body style="backgro\
und:#0b1220;color:#eef5fa"><div id="notice" role="status" style="padding:12px;text-align:center;color:#80e3c6">Toreca Vault を読み込み中…</div><div id="screen"></div><script>const $=s=>d\
ocument.querySelector(s);
const host=$('#screen'), note=$('#notice');
let busy=false, retry=0;
function send(action,options={},form={}){
  if(busy)return;
  busy=true;
  note.textContent=action==='submit'?'保存を確認中…':'読み込み中…';
  window.scrollTo(0,0);
  google.script.run.withFailureHandler(()=>{
    busy=false;
    if(action==='view' && retry++<1){setTimeout(()=>send(action,options),1500);return}
    note.textContent='処理結果を確認できません。再読み込みして履歴をご確認ください。';
  }).withSuccessHandler(show).vaultRequest({action,options,form});
}
function show(result){
  busy=false;retry=0;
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
</script></body></html>`).setTitle("Toreca Vault").addMetaTag("viewport","width=device-width, initial-scale=1")}function $r(e){let t="selfcheck",r=Utilities.getUuid();if(e.setProperty(
t,r),e.getProperty(t)!==r)throw Error("storage");e.deleteProperty(t);let n=Yt(),l={kind:"購入",product:"動作確認用BOX",store:"架空店",date:Ot(),category:"BOX",quantity:"2",
condition:"あり",price:"1000"};for(let a of[l,{...l,kind:"売却",quantity:"1",price:"2300",fee:"100"}])for(let c=0;c<2;c++)n=Lt(n,$t(a)).state;let i=PropertiesService.getUserProperties(),
o={getProperty:a=>i.getProperty("test:"+a),getProperties:()=>Object.fromEntries(Object.entries(i.getProperties()).filter(([a])=>a.startsWith("test:")).map(([a,c])=>[a.slice(5),c])),
setProperty:(a,c)=>i.setProperty("test:"+a,c),setProperties:a=>i.setProperties(Object.fromEntries(Object.entries(a).map(([c,p])=>["test:"+c,p])))};wt(o,n);let u=dt(o);if(u.transactions.
length!==2||u.inventoryLots[0].quantity!==1||u.transactions[1].total!==2300||u.transactions[1].acquisitionCost!==1e3||u.transactions[1].fee!==100)throw Error("test");return"隔離テスト成功\
 · 購入1件・売却1件・残り1BOX・売上2,300円・利益1,200円。台帳への追加なし。"}function jr(e){if(!e||JSON.stringify(e).length>8e3)throw Error("invalid");
let{action:t,form:r={},options:n={}}=e;if(t==="preview"){let i=qe(r.text,Ot(),r.fromPhoto==="yes");return rt(i,i.multiple?"商品を1つずつ入力してください。":"入力欄をご確認く\
ださい。まだ登録していません。")}let l=LockService.getUserLock();l.waitLock(1e4);try{let i=PropertiesService.getUserProperties(),o=dt(i);if(t==="check")return W(o,{},
$r(i));let u=o.automation.pending||[],a=u.find(d=>d.id===(t==="submit"?r.pendingId:n.id));if(t==="resume"||t==="dismiss"||t==="submit"&&r.pendingId){if(!a)return W(o,{},"すでに処理された報告\
です。履歴をご確認ください。");if(t==="dismiss")return o.automation.pending=u.filter(f=>f.id!==a.id),W(wt(i,o),{},"待ち一覧から外しました。取引履歴と在庫は変更していません。");
let d=a.form.kind==="注文";if(t==="resume")return rt({...a.form,pendingId:a.id,...d?{kind:"受取",date:Ot()}:{}},d?"実際の受取日、数量、金額を確認してください。":
"対象の在庫と数量をご確認ください。");if(r.kind!==(d?"受取":a.form.kind))return W(o,{},"取引の種類をご確認ください。")}if(t==="report"){if(!n.pickup)
return rt();let d=o.lotteries.filter(f=>f.id===n.pickup&&f.source==="livepocket"&&f.status==="当選"&&f.receiptStatus==="未受取");return d.length!==1?W(o,{view:"calendar"},"未受取\
の当選が見つかりません。"):rt({kind:"受取",store:d[0].store,product:d[0].title,pickup:d[0].id},"実際に受け取った日に送信してください。")}if(t!=="su\
bmit")return W(o,n);if(r.date>Ot())return rt(r,"未来の日付は登録できません。");let c,p;try{if(r.kind==="注文"){let w=$t({...r,kind:"購入"});if(!/^20\d\d-\d\d-\d\d$/.
test(r.date)||!Number.isFinite(Date.parse(r.date))||new Date(r.date).toISOString().slice(0,10)!==r.date)throw new TypeError;return $e(i,o,r,w)}p=$t(r);let d=p.requestId,f=jt(JSON.stringify(
p)),v=o.transactions.find(w=>w.requestId===d);if(v)return W(o,{view:"history"},v.reportDigest===f?"反映済みです。重複登録していません。":"同じ取引番号で内容が異なるため、追加していません\
。別取引の場合のみ識別番号を指定してください。");if(c=Lt(o,p),c.duplicate)return W(o,{view:"history"},"処理済みです。");let x=c.state.transactions.find(
w=>w.requestId===d);x.reportDigest=f,a&&(x.pendingId=a.id,c.state.automation.pending=u.filter(w=>w.id!==a.id))}catch(d){if(d.message==="capacity")throw d;return!a&&p&&["sale","open\
-box","open-packs","remove-shrink"].includes(p.type)&&/insufficient|not found|ambiguous|absent/i.test(d.message)&&!d.reasonCode?$e(i,o,r,p):d.reasonCode==="report-match"?rt(r,"同じ取引\
の候補があります。別件に限り識別番号を入力してください。"):d.reasonCode==="pickup-match"?rt(r,"商品・店舗・受取日と当選内容をご確認ください。"):
rt(r,d instanceof TypeError?"分類・数量・日付を確認してください。売却には売却先と単価が必要です。":"確認待ちです。在庫数、商品名、店舗、状態をご確認ください。未登録です。")}
let h=wt(i,c.state);if(h.transactions.filter(d=>d.requestId===p.requestId).length!==1)throw Error("receipt");return W(h,{view:"history"},"履歴への反映を1件確認しました。")}finally{
l.releaseLock()}}function Br(e=!1){}return Ge(zr);})();

function doGet(){return Vault_.home()}
function vaultRequest(data){return Vault_.request(data)}
