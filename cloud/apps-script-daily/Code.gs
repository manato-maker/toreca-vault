var Vault_=(()=>{var Vt=Object.defineProperty;var hr=Object.getOwnPropertyDescriptor;var yr=Object.getOwnPropertyNames;var mr=Object.prototype.hasOwnProperty;var vr=(e,t)=>{for(var r in t)Vt(e,r,{get:t[r],enumerable:!0})},wr=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of yr(t))!mr.call(e,s)&&s!==r&&Vt(e,s,{get:()=>t[s],
enumerable:!(n=hr(t,s))||n.enumerable});return e};var br=e=>wr(Vt({},"__esModule",{value:!0}),e);var mn={};vr(mn,{home:()=>gn,read:()=>st,request:()=>yn,save:()=>ot,sync:()=>nr});function ve(e){let t=0;for(let r of e){let n=r.codePointAt(0);t+=n<=127?1:n<=2047?2:n<=65535?3:4}return t}var R={byteLength:ve};var Sr=new Set(["BOX","パック","カード"]),xr=new Set(["あり","なし","シュリンクなし","対象外","未開封",""]);var kr=e=>Number(e?.quantity)||0;function Ht(){return{schemaVersion:2,revision:0,lastMutationId:"",transactions:[],inventoryLots:[],lotteries:[],marketQuotes:[],auditLog:[],automation:{health:{}}}}function dt(e){if(!e||e.schemaVersion!==2)throw new Error("schemaVersion=2 が必要です");(!e.automation||typeof e.automation!="object")&&(e.automation={health:{}});for(let n of[
"transactions","inventoryLots","lotteries","marketQuotes","auditLog"])if(!Array.isArray(e[n]))throw new Error(n+" が配列ではありません");let t=new Set,r=new Set;for(let n of e.
transactions){if(!n.id||t.has(n.id))throw new Error("transactionId が重複または未設定です");t.add(n.id)}for(let n of e.inventoryLots){if(!n.id||r.has(n.id))throw new Error(
"inventory lot id が重複または未設定です");if(r.add(n.id),kr(n)<=0)throw new Error("在庫数量は正数のみです");if(!Sr.has(n.category))throw new Error("在庫カテゴリが不正\
です");if(n.category==="BOX"&&!xr.has(String(n.condition||"")))throw new Error("BOX condition が不正です")}return!0}var Dr=[{key:"mimi",test:/買取ミミ|mimi_kaitori/i,account:"mimi_kaitori"},{key:"allium",test:/カードショップアリウム|アリウム|cardshop_allium/i,account:"cardshop\
_allium"},{key:"kuro",test:/トレカショップKURO|カードショップKURO|kuro_tcg/i,account:"kuro_tcg"},{key:"cardrush",test:/カードラッシュ/i,domains:["cardrush-poke\
mon.jp","www.cardrush-pokemon.jp"]},{key:"toretoku",test:/トレトク/i,domains:["kaitori-toretoku.jp","www.kaitori-toretoku.jp"]},{key:"amtaf",test:/AMTAF/i,account:"AMTAF_SHOP"}],
be=/希望小売価格|メーカー希望|公式定価|定価|参考小売|retail|msrp|販売価格/i,Er=new Set(["review","unavailable","expired","superseded","availability_unconf\
irmed","rejected"]),In=540*60*1e3,Dt=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]+/g,"").trim();function we(e){let t=Dt(e).replace(/[-_・]/g,"");
return["あり","有","有り","シュリンク有","シュリンク有り","シュリンクあり","シュリンク付き","シュリンク付"].includes(t)?"shrink":["なし","無",
"無し","シュリンク無","シュリンク無し","シュリンクなし"].includes(t)?"no-shrink":["テープあり","テープ有り","テープ付き","テープ付","テープ有"].
includes(t)?"tape":["テープなし","テープ無し","テープ無"].includes(t)?"no-tape":t}function Nr(e){let t=Dt(e);return t.includes("スタートデッキ100")?/白箱|詰め合わせ|カートン|assortment|whitebox/.
test(t)?"starter-deck-100-white-box":"starter-deck-100-retail-single":""}function ft(e){let t=e?.buybackYen??e?.price;return!Number.isSafeInteger(t)||t<=0||e?.buybackYen!=null&&e?.
price!=null&&e.buybackYen!==e.price?null:t}function Jt(e){let t=String(e.sourceStore||e.source||"");if(be.test(t))return null;let r=Dr.find(n=>n.test.test(t));return!r||e.category===
"カード"&&!["cardrush","toretoku"].includes(r.key)?null:r}function Se(e,t){if(!e||!t||!Jt({...e,category:t.category})||[e.source,e.sourceStore,e.basis,e.priceBasis,e.priceKind,e.
quoteType].some(a=>be.test(String(a||"")))||!e.category||String(e.category)!==String(t.category)||e.lotId&&String(e.lotId)!==String(t.id||""))return!1;let r=Dt(e.productKey||e.product),
n=Dt(t.productKey||t.product);if(!r||!n||r!==n)return!1;let s=Nr(t.productKey||t.product);if(s&&e.productIdentity!==s)return!1;let o=Dt(e.unit||e.salesUnit),i={BOX:["box","box単品"],
パック:["pack","パック"],カード:["card","カード"],カートン:["case","carton","カートン"]}[t.category];if(!i||!i.includes(o))return!1;if(e.condition===void 0||e.condition===
null||String(e.condition).trim()===""){if(t.condition)return!1}else if(we(e.condition)!==we(t.condition))return!1;return ft(e)!==null}function tt(e){if(!e)return null;let t=String(
e),r=/^\d{4}-\d{2}-\d{2}$/.test(t)?Date.parse(t+"T00:00:00+09:00"):Date.parse(t);return Number.isFinite(r)?r:null}function Et(e,t){let r=String(e.postUrl||e.sourceUrl||"");if(r.length>
2048||/[^\x21-\x7e]|[\\<>"`]|%(?![0-9a-fA-F]{2})/.test(r))return"";let n=/^https:\/\/([a-z0-9.-]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i.exec(r);if(!n)return"";let[,s,o,i="",a=""]=n,c=s.toLowerCase(),
l=o||"/";if(t.account){if(!["x.com","twitter.com","www.x.com","www.twitter.com"].includes(c))return"";let p=/^\/([A-Za-z0-9_]+)\/status\/([0-9]+)\/?$/.exec(l);return!p||p[1].toLowerCase()!==
t.account.toLowerCase()?"":"https://x.com/"+t.account.toLowerCase()+"/status/"+p[2]}return!t.domains?.includes(c)||/(?:^|\/)(?:\.|%2e){1,2}(?:\/|$)/i.test(l)?"":"https://"+c+l+i+a}
function Ir(e,t,r){if(e.fresh===!1||Er.has(String(e.status||"").toLowerCase())||String(e.status||"").toLowerCase()!=="verified"||e.quoteType==="pickup_limited"&&e.availabilityConfirmed!==
!0||!Et(e,t)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(String(e.postedAt||"")))return!1;let s=tt(e.postedAt);if(s===null||s>r+600*1e3)return!1;
let o=tt(e.validUntil);if(e.validUntil){if(o===null)return!1;let i=/^\d{4}-\d{2}-\d{2}$/.test(String(e.validUntil))?o+1440*60*1e3-1:o;if(r>i)return!1}else if(r-s>1440*60*1e3)return!1;
return!0}function Wt(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r));if(!Number.isFinite(n))return[];let s=new Map;for(let i of Array.isArray(e)?e:[]){if(!Se(
i,t))continue;let a=Jt({...i,category:t.category});if(!a||!Et(i,a)||!["verified","expired","superseded","unavailable"].includes(String(i.status||"").toLowerCase()))continue;let c=String(
i.postedAt||"");!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(c)||tt(c)===null||tt(c)>n+600*1e3||(s.has(a.key)||s.set(a.key,[]),s.get(a.key).push(
{quote:i,shop:a,postedAtMs:tt(c)}))}let o=[];for(let i of s.values()){i.sort((l,p)=>p.postedAtMs-l.postedAtMs);let a=i[0]?.postedAtMs,c=i.filter(l=>l.postedAtMs===a);c.some(l=>ft(l.
quote)!==ft(c[0].quote)||l.quote.status!==c[0].quote.status||Et(l.quote,l.shop)!==Et(c[0].quote,c[0].shop))||Ir(c[0].quote,c[0].shop,n)&&o.push(c[0].quote)}return o.sort((i,a)=>ft(
a)-ft(i)||String(a.postedAt).localeCompare(String(i.postedAt)))}function xe(e,t,r=new Date){let n=r instanceof Date?r.getTime():Date.parse(String(r)),s=(Array.isArray(e)?e:[]).filter(
c=>Se(c,t));if(!s.length||!Number.isFinite(n))return{status:"missing",quote:null,price:null};let o=Wt(s,t,r);if(o.length)return{status:"current",quote:o[0],price:ft(o[0])};let i=s.
filter(c=>["verified","superseded","expired"].includes(String(c.status||"").toLowerCase())&&!!Pt(c)&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(
String(c.postedAt||""))&&tt(c.postedAt)!==null);i.sort((c,l)=>(tt(l.postedAt||l.quotedAt||l.checkedAt)||0)-(tt(c.postedAt||c.quotedAt||c.checkedAt)||0));let a=i[0]||null;return{status:a?
"stale":"missing",quote:a,price:a?ft(a):null}}function Pt(e){let t=Jt(e||{});return t?Et(e,t):""}function ke(e){return String(e?.postedAt||e?.quotedAt||e?.checkedAt||"").slice(0,10)}var Or="owner-chat-researched-single-buyback-v1";function Tr(e){if(!/^\d{4}-\d{2}-\d{2}$/.test(e))return NaN;let t=Date.parse(e+"T00:00:00+09:00");return Number.isFinite(t)&&new Date(
t+9*36e5).toISOString().slice(0,10)===e?t:NaN}function De(e,t,r=new Date){if(t?.category!=="カード"||!Array.isArray(e)||!(r instanceof Date)||Number.isNaN(r.getTime()))return[];
let n=e.filter(s=>{if(s.quoteBasis!==Or||s.status!=="review"||s.evidenceVerified!==!1||s.postUrl!==""||s.lotId!==t.id||s.category!=="カード"||String(s.condition||"")!==String(t.
condition||"")||String(s.productKey||"")!==String(t.productKey||t.product||"")||!Number.isSafeInteger(s.price)||s.price<=0)return!1;let o=Tr(String(s.reportedDate||""));return Number.
isFinite(o)&&r.getTime()>=o&&r.getTime()-o<=7*864e5});return n.length?(n.sort((s,o)=>String(o.reportedDate).localeCompare(String(s.reportedDate))),n.filter(s=>s.reportedDate===n[0].
reportedDate)):[]}var Ee=typeof Intl=="object"?new Intl.NumberFormat("ja-JP",{style:"currency",currency:"JPY",maximumFractionDigits:0}):null;function S(e){return String(e??"").replace(/[&<>"']/g,t=>({
"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}function B(e){let t=Number(e);return Number.isFinite(t)?t:0}function W(e){return e!==""&&e!==null&&e!==void 0&&Number.
isFinite(Number(e))}function V(e){if(Ee)return Ee.format(B(e));let t=B(e);return(t<0?"-":"")+"￥"+String(Math.round(Math.abs(t))).replace(/\B(?=(\d{3})+(?!\d))/g,",")}function Ne(e){
let t=String(e||"").slice(0,10);return/^\d{4}-\d{2}-\d{2}$/.test(t)?t:""}function Gt(e){return["BOX","パック","カード"].includes(e.category)?e.category:"その他"}var Nt="結果\
発表",Cr=/^20\d{2}-(0[1-9]|1[0-2])$/,$t=new Set(["当選","落選","購入済"]);function G(e){let t=String(e||"");if(!/^20\d{2}-\d{2}-\d{2}$/.test(t))return"";let r=new Date(t+"\
T00:00:00Z");return Number.isFinite(+r)&&r.toISOString().slice(0,10)===t?t:""}function Ar(e){let t=[];for(let r of e){if(!r||typeof r!="object")continue;let n=String(r.title||r.product||
"品名未登録"),s=String(r.store||"").trim(),o=String(r.status||"").trim(),i=G(r.resultDate),a=Array.isArray(r.resultDates)?r.resultDates.map(v=>G(typeof v=="string"?v:v?.date)):
[],c=i&&$t.has(o)?[i]:[...new Set([i,...a].filter(Boolean))].sort(),l=G(r.deadline);l&&t.push({date:l,kind:"応募締切",label:n,store:s,status:o});let p=r.receiptStatus==="受取済み"&&
o!=="落選",h=p?G(r.receivedDate):"",d=o==="落選"||p?"":G(r.receiveDeadline),f=c[c.length-1];for(let v of c)t.push({date:v,kind:Nt,label:n,store:s,status:o,pickupDeadline:v===f?
d:"",received:p,receivedDate:h,...r.source==="livepocket"&&r.receiptStatus==="未受取"?{pickupId:r.id}:{},source:r.source,purchaseDeadline:o!=="落選"&&!p?G(r.purchaseDeadline):
"",announcementEnd:o==="応募済"||r.source==="livepocket"?G(r.resultDateEnd):"",announcementOpenEnded:(o==="応募済"||r.source==="livepocket")&&r.resultDateOpenEnded==="yes",saleStart:o!==
"落選"&&!p?G(r.saleStart):"",saleEnd:o!=="落選"&&!p?G(r.saleEnd):""});d&&r.source!=="livepocket"&&!c.length&&t.push({date:d,kind:"受取期限（発表日未登録）",label:n,
store:s,status:o})}return t.sort((r,n)=>r.date.localeCompare(n.date)||r.kind.localeCompare(n.kind))}var Lr=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{12,200}\/(?:exec|dev)$/;
function qr(e){return typeof e=="string"&&Lr.test(e)}function It(e,t,r="",n="calendar"){return e+"?view=calendar&amp;month="+S(t)+(r?"&amp;date="+S(r):"")+"#"+n}function Pr(e,t,r,n,s,o){
let a=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(e)?e:r.slice(0,7),[c,l]=a.split("-").map(Number),h=new Date(Date.UTC(c,l-1,1)).getUTCDay(),d=new Date(Date.UTC(c,l,0)).getUTCDate(),f=new Map;
for(let m of t)f.set(m.date,(f.get(m.date)||0)+1);let v=[];for(let m=0;m<Math.ceil((h+d)/7)*7;m++){let g=m-h+1;if(g<1||g>d){v.push('<span class="day muted"></span>');continue}let y=a+
"-"+String(g).padStart(2,"0"),k=f.get(y)||0,E=t.filter(O=>O.date===y&&O.kind===Nt),T=["当選","落選"].map(O=>{let A=E.filter(D=>D.status===O).length;return A?'<b class="day-resu\
lt" data-result="'+O+'">'+(k===1?O:O[0]+A)+"</b>":""}).join(""),I=y.replace(/-/g,"/")+(k?" 予定"+k+"件":" 予定なし");v.push('<a class="day'+(r===y?" is-today":"")+(n===y?" i\
s-selected":"")+'" href="'+It(s,a,y,"event-list")+'"'+o+' aria-label="'+S(I)+'"'+(n===y?' aria-current="date"':"")+"><span>"+g+"</span>"+(k?"<small>"+(k>9?"9+":k)+"件</small>":"")+
T+"</a>")}let b=new Date(Date.UTC(c,l-2,1)).toISOString().slice(0,7),w=new Date(Date.UTC(c,l,1)).toISOString().slice(0,7);return'<div class="calendar-head"><a aria-label="前月" href=\
"'+It(s,b)+'"'+o+">‹</a><strong>"+S(c)+"年"+S(l)+'月</strong><a aria-label="翌月" href="'+It(s,w)+'"'+o+'>›</a></div><div class="calendar-grid">'+["日","月","火","水","\
木","金","土"].map((m,g)=>'<span class="weekday w'+g+'">'+m+"</span>").join("")+v.join("")+"</div>"}function $r(e,t,r=[],n=[]){let s=B(e.quantity),o=Gt(e),i=String(e.product||e.
productKey||"商品名未設定"),a=/スタートデッキ100/.test(i)&&!/白箱|詰め合わせ|カートン/i.test(i)?i+"（単品パッケージ）":i,c=t.status==="current",p=n.
reduce((y,k)=>!y||k.price>y.price?k:y,null)?.price??null,h=c?V(t.price)+"（出典確認済み）":p!==null?V(p)+"（参考価格）":"買取相場未取得",d=c&&t.quote?String(t.
quote.sourceStore||t.quote.source||""):"",f=c?ke(t.quote):"",v=c?Pt(t.quote):"",b=c?"出典確認済みの買取価格":p!==null?"参考価格・出典未確認（買取保証なし）":
"買取相場確認待ち",w=d?" · "+S(d)+(f?" ("+S(f)+")":""):"",m=v?' <a class="quote-link" href="'+S(v)+'" target="_blank" rel="noopener noreferrer">元投稿</a>':"",g=r.length?
'<div class="shop-offers" aria-label="店舗別の有効な参考買取価格">'+r.slice(0,4).map(y=>{let k=Pt(y),E=S(y.sourceStore||y.source||"店舗"),T=S(V(y.buybackYen??y.price)),
I=k?' <a href="'+S(k)+'" target="_blank" rel="noopener noreferrer">出典</a>':"";return'<span class="shop-offer">'+E+" "+T+I+"</span>"}).join("")+"</div>":"";return'<div class="st\
ock-row"><div class="stock-main"><div class="stock-name">'+S(a)+'</div><div class="stock-meta"><span class="pill">'+S(o)+"</span>"+(e.condition?"<span>"+S(e.condition)+"</span>":"")+
(e.set?"<span>"+S(e.set)+"</span>":"")+(e.acquiredAt?"<span>"+S(Ne(e.acquiredAt))+"</span>":"")+"</div>"+g+'</div><div class="stock-money"><b>'+S(s)+"点</b><span>"+S(h)+" / 点</spa\
n><small>"+b+w+m+(W(e.unitCost)?" · 原価 "+S(V(e.unitCost)):" · 原価未設定")+"</small></div></div>"}function Ie(e,t,r="",n=new Date,s="all",o="",{reporting:i=!1,calendarOnly:a=!1,
selectedDate:c="",webAppUrl:l=""}={}){if(l&&!qr(l))throw new Error("invalid scratch web app URL");let p=l?S(l):"/app",h=l?' target="_top"':"",d=l?"非公開試作 · 模擬データのみ":
"Toreca Vault staging";if(!e||Number(e.schemaVersion)!==2)throw new Error("invalid snapshot");let f=Array.isArray(e.inventoryLots)?e.inventoryLots.filter(u=>B(u?.quantity)>0):[],v=Array.
isArray(e.transactions)?e.transactions:[],b=Array.isArray(e.lotteries)?e.lotteries:[],w=Array.isArray(e.marketQuotes)?e.marketQuotes:[],m=0,g=0,y=0,k=0,E=0,T=0,I=0,O=0,A=0,D=0,L=0,
C=0,P=new Map,$={BOX:0,パック:0,カード:0},H=new Map,at=new Map;for(let u of f){let N=B(u.quantity),q=Gt(u);$[q]=($[q]||0)+N,W(u.unitCost)?m+=B(u.unitCost)*N:A+=N;let K=xe(w,u,
n);H.set(u,K),at.set(u,Wt(w,u,n));let X=De(w,u,n);P.set(u,X);let Y=X.length?Math.max(...X.map(kt=>kt.price)):null;Y!==null&&(L+=Y*N,C+=N);let J=null;K.status==="current"?(J=K.price,
g+=K.price*N,y+=K.price*N,k+=N):Y!==null?(J=Y,g+=J*N):O+=N,J!==null&&(I+=N,W(u.unitCost)&&(E+=J*N,T+=B(u.unitCost)*N,D+=N))}let ct=v.filter(u=>u.type==="sale"),F=u=>W(u.acquisitionCost)&&
W(u.fee)&&W(u.price),Rt=ct.filter(F),ir=ct.reduce((u,N)=>u+(W(N.total)?B(N.total):B(N.price)*B(N.quantity)),0),or=Rt.reduce((u,N)=>u+B(N.price)*B(N.quantity)-B(N.fee)-B(N.acquisitionCost),
0),Mt=f.reduce((u,N)=>u+B(N.quantity),0),sr=I<Mt,yt=new Date(n.getTime()+9*36e5).toISOString().slice(0,10),Kt=G(c),lt=Cr.test(r)?r:Kt.slice(0,7)||yt.slice(0,7),ut=Kt.startsWith(lt+
"-")?Kt:"",Ut=Ar(b).filter(u=>u.date.startsWith(lt+"-")),ie=ut?Ut.filter(u=>u.date===ut):Ut,oe=["all","purchase","sale","opening","inventory-count"],mt=oe.includes(s)?s:"all",se=[...v].
sort((u,N)=>String(N.date||"").localeCompare(String(u.date||""))||String(N.id||"").localeCompare(String(u.id||""))),_t=mt==="all"?se.slice(0,12):se.filter(u=>u.type===mt),Ft=Object.
fromEntries(oe.map(u=>[u,u==="all"?v.length:v.filter(N=>N.type===u).length])),ar='<nav class="history-filters" aria-label="取引履歴の絞り込み">'+[["all","すべて"],["pur\
chase","購入"],["sale","売却"],["opening","開封"],["inventory-count","棚卸"]].map(([u,N])=>'<a class="history-filter'+(mt===u?" selected":"")+'" href="'+p+"?month="+lt+(l?"\
&amp;type=":"&type=")+u+'#history"'+h+(mt===u?' aria-current="page"':"")+">"+N+" "+Ft[u]+"</a>").join("")+"</nav>",cr=mt==="all"?Ft.all+"件中 直近"+_t.length+"件":Ft[mt]+"件すべて",
pt=(u,N,q)=>'<div class="metric"><div>'+S(u)+"</div><strong>"+S(N)+"</strong><small>"+S(q)+"</small></div>",ae=[...f].sort((u,N)=>String(N.acquiredAt||"").localeCompare(String(u.acquiredAt||
""))),ce=[["BOX","BOX"],["パック","パック"],["カード","カード"]].map(([u,N])=>{let q=ae.filter(X=>Gt(X)===u),K=q.reduce((X,Y)=>X+B(Y.quantity),0);return{key:u,label:N,items:q,
amount:K}}),lr='<nav class="stock-filters" aria-label="在庫カテゴリー">'+ce.map(u=>'<a href="#stock-'+(u.key==="BOX"?"box":u.key==="パック"?"pack":"card")+'" class="stock\
-filter">'+S(u.label)+" "+S(u.amount)+"点</a>").join("")+"</nav>",ur=u=>{let N=new Map;for(let q of u){let K=String(q.product||q.productKey||"商品名未設定"),X=String(q.condition||
"").replace(/^シュリンク/,""),Y=JSON.stringify([K.normalize("NFKC").toLowerCase().replace(/\s+/g,""),X,q.set||""]),J=N.get(Y)||{product:K,condition:X,set:q.set,quantity:0};J.quantity+=
B(q.quantity),N.set(Y,J)}return"<details><summary>世帯合計（商品・状態別）</summary>"+[...N.values()].map(q=>"<p>"+S([q.product,q.set,q.condition].filter(Boolean).join(
" · "))+"　<strong>"+S(q.quantity)+"点</strong></p>").join("")+"</details>"},pr=ce.map(u=>'<section class="stock-category" id="stock-'+(u.key==="BOX"?"box":u.key==="パック"?"\
pack":"card")+'"><h3>'+S(u.label)+"<small>"+S(u.amount)+"点 · "+S(u.items.length)+"ロット</small></h3>"+(u.items.length?ur(u.items)+u.items.map(q=>$r(q,H.get(q),at.get(q),P.get(
q))).join(""):'<p class="empty">このカテゴリーの在庫はありません。</p>')+"</section>").join(""),le=(u,N)=>i&&N==="当選"&&/^livepocket-[a-f0-9]{64}$/.test(u)?'<sm\
all><a href="/app/report?pickup='+u+'">受取を報告 · '+u.slice(-6)+"</a></small>":"",ue=u=>{let q=u.kind===Nt?u.received?"受取済み"+(u.receivedDate?" "+u.receivedDate.replace(
/-/g,"/"):"（日付未確認）"):$t.has(u.status)?u.status:u.status==="応募前"?"応募前":u.source==="livepocket"?"応募済・結果未確認":u.date>=yt?"発表予定":"結果未\
確認":"";return'<div class="event"><time class="event-date" datetime="'+S(u.date)+'">'+S(u.date.slice(5).replace("-","/"))+'</time><span class="event-kind">'+S(u.kind)+'</span><s\
pan class="event-description">'+S(u.label)+"<small>"+S(u.store||"店舗未登録")+"</small>"+(q?'<small data-result="'+S(u.status)+'" class="event-status">'+(u.received&&u.status===
"当選"?"当選 · ":"")+S(q)+"</small>":"")+(u.announcementEnd||u.announcementOpenEnded?"<small>発表期間 "+S(u.date.slice(5).replace("-","/"))+"〜"+(u.announcementEnd?S(u.announcementEnd.
slice(5).replace("-","/")):"（終了日未定）")+"</small>":"")+(u.saleStart&&u.saleEnd?"<small>"+(u.status==="当選"?"販売期間 ":"当選時の販売期間 ")+S(u.saleStart.
slice(5).replace("-","/"))+(u.saleStart!==u.saleEnd?"〜"+S(u.saleEnd.slice(5).replace("-","/")):"")+"</small>":"")+(u.purchaseDeadline?"<small>購入期限 "+S(u.purchaseDeadline)+
"</small>":"")+(u.pickupDeadline?'<small class="event-pickup">'+($t.has(u.status)?"受取期限 ":"当選時の受取期限 ")+'<time datetime="'+S(u.pickupDeadline)+'">'+S(u.pickupDeadline.
replace(/-/g,"/"))+"</time></small>":"")+le(u.pickupId,u.status)+"</span></div>"},Xt=ie.filter(u=>u.kind===Nt),pe=ie.filter(u=>u.kind!==Nt),de=u=>(u.date>=yt||u.announcementEnd>=yt||
u.announcementOpenEnded)&&!$t.has(u.status)&&u.status!=="応募前",fe=ut?[]:b.filter(u=>u.source==="livepocket"&&!G(u.resultDate)),dr=Xt.filter(de),fr=Xt.filter(u=>!de(u)),ge=(u,N)=>N.
length?'<h4 class="event-group">'+S(u)+"</h4>"+N.map(ue).join(""):"",he='<section class="panel" id="calendar"><div class="panel-top"><h2>予定カレンダー</h2><span class="minor">発表日・受取期限</s\
pan></div>'+Pr(lt,Ut,yt,ut,p,h)+'<div id="event-list" class="event-list"><h2>'+S(ut?ut.replace(/-/g,"/"):lt)+" の予定</h2>"+(ut?'<a class="minor calendar-all" href="'+It(p,lt,"",
"event-list")+'"'+h+">月全体の予定を見る</a>":"")+"<h3>抽選結果の発表日</h3>"+(Xt.length?ge("これから発表",dr)+ge("結果確認・過去の発表",fr):'<p cl\
ass="empty">発表日が登録された抽選はありません。</p>')+(fe.length?'<h4 class="event-group">発表日未定</h4>'+fe.map(u=>'<p class="event-description">'+S(u.title)+
"<small>"+S(u.store)+'</small><small data-result="'+S(u.status)+'" class="event-status">'+S(u.status)+(u.announcementHint?" · "+S(u.announcementHint):"")+"</small>"+(u.receiptStatus===
"受取済み"?"<small>受取済み "+S(u.receivedDate)+"</small>":u.source==="livepocket"&&u.receiptStatus==="未受取"?le(u.id,u.status):"")+(u.notifiedDate?"<small>結果通知 "+
S(u.notifiedDate)+"</small>":"")+(u.status==="落選"||u.receiptStatus==="受取済み"?"":(u.saleStart?"<small>販売期間 "+S(u.saleStart)+"〜"+S(u.saleEnd)+"</small>":"")+(u.purchaseDeadline?
"<small>購入期限 "+S(u.purchaseDeadline)+"</small>":"")+(u.receiveDeadline?"<small>受取期限 "+S(u.receiveDeadline)+"</small>":""))+"</p>").join(""):"")+'<h3 class="other-ev\
ents">応募締切・発表日未登録の受取期限</h3>'+(pe.length?pe.map(ue).join(""):'<p class="empty">登録された締切・期限はありません。</p>')+"</div></sec\
tion>",gr=_t.length?_t.map(u=>{let N=Array.isArray(u.breakdown)?u.breakdown.slice(0,8).map(Y=>{let J=String(Y?.product||"").trim(),kt=Number(Y?.amountYen);return J&&Number.isSafeInteger(
kt)&&kt>=0?J+" "+V(kt):""}).filter(Boolean).join(" · "):"",q=u.type==="condition-change"?"シュリンク除去（未開封）":u.type==="sale"?"売却":u.type==="purchase"?"購入":
u.type==="opening"?"開封":"棚卸",K=u.type==="inventory-count"||u.type==="condition-change"?null:u.type==="sale"?B(u.price)*B(u.quantity)-B(u.fee):W(u.total)?B(u.total):W(u.price)?
B(u.price)*B(u.quantity):null,X=u.type==="sale"&&F(u)?K-B(u.acquisitionCost):null;return'<div class="history-row"><div><b>'+S(u.product||u.productKey||"取引")+"</b><small>"+S(Ne(
u.date)||"日付未設定")+" · "+S(u.store||"")+"</small>"+(N?"<small>内訳: "+S(N)+"</small>":"")+'</div><div class="history-money"><span class="'+(u.type==="sale"?"positive":"")+
'">'+S(q)+(K===null?"":" · "+S(V(K)))+"</span>"+(X!==null?"<small>確定利益 "+S(V(X))+"</small>":u.type==="sale"?"<small>"+(W(u.acquisitionCost)?"":"原価未確認 ")+(W(u.fee)?
"":"費用未確認（売上額）")+"</small>":u.type==="purchase"&&K===null?"<small>原価未確認</small>":"")+"</div></div>"}).join(""):'<p class="empty">この種別の取引記録はありません。</p>',
ye=typeof o=="string"&&/^[A-Za-z0-9_-]{20,120}$/.test(o)?o:"",Yt=ye?"https://docs.google.com/document/d/"+ye:"",me=Yt?'<section class="panel" id="handover"><div class="panel-top"><\
h2>引き継ぎ</h2><span class="minor">Chat / Work 共通</span></div><p class="meta">共通正本はGoogle Docsに保存されています。更新後は、リンクを開くかダウンロードするとその時点の内容を取得できます。</p><div class="handover-actions"><a class=\
"btn" href="'+Yt+'/edit" target="_blank" rel="noopener noreferrer">最新版を開く</a><a class="btn" href="'+Yt+'/export?format=txt" target="_blank" rel="noopener noreferrer">引き\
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
<main id="top">${a?he:`<section class="intro"><div class="kicker">ASSET DASHBOARD</div><h1>資産ダッシュボード</h1>
<p class="meta">更新 ${S(yt)} · V2 revision ${S(t)}</p></section>
<div class="metrics">
${pt("在庫の参考評価額",I?V(g):"未算定",I+"/"+Mt+"点の参考価格を合算（未確認の参考価格を含む）"+(sr?"・一部未取得":""))}
${pt("在庫原価",V(m),A?"原価不明 "+A+"点":"既知の取得原価合計")}
${pt("参考評価差額",D?V(E-T):"未算定","在庫の参考価格と原価を比較（原価不明・相場未取得分は除外）")}
${pt("確定売却益",ct.length&&!Rt.length?"未確定":V(or),Rt.length+"/"+ct.length+"件の原価・費用確認済み売却")}
${pt("売上合計",V(ir),"費用控除前 · "+ct.length+"件")}
${pt("保有点数",Mt+"点","BOX "+$.BOX+" / パック "+$.パック+" / カード "+$.カード)}
${pt("相場未取得",O+"点","古い買取提示額も未取得に含む")}
</div>
<div class="warning">${l?"この試作には模擬データだけを表示しています。":"この画面は新アプリのステージング環境です。本番V2とは独立しており、表示値はステージングの保存データに基づきます。在庫の参考評価には、出典確認済み価格と未確認の参考価格が\
含まれます。いずれも売却保証額ではありません。定価・購入原価は買取価格に代用していません。価格のない商品がある場合は総資産額ではありません。"}\
</div>
<section class="panel" id="inventory"><div class="panel-top"><h2>在庫一覧</h2><span class="minor">${f.length}ロット</span></div>
${ae.length?lr+pr:'<p class="empty">在庫がありません。</p>'}
</section>
${he}
<section class="panel" id="history"><div class="panel-top"><h2>取引履歴</h2><span class="minor">${cr}</span></div>${ar}${gr}</section>
${me}`}
<footer>${i?'<a href="/app/report">購入・受取・開封・売却を報告</a>':"読み取り専用 · "+d+" · データの登録・修正はできません"}</footer>
</main>
<nav class="bottom" aria-label="ページ内メニュー"><a href="${a||l?p:""}#top"${h}><span>⌂</span>資産</a><a href="${a||l?p:""}#inventory"${h}><span>▤</span>在庫</a><a href=\
"${It(p,lt)}"${h}><span>▦</span>予定</a><a href="${a||l?p:""}#history"${h}><span>↗</span>履歴</a>${me&&!a?'<a href="#handover"><span>☷</span>引継ぎ</a>':""}</nav></bod\
y></html>`}var jr=/^[A-Za-z0-9._:-]{1,120}$/;function Oe(e){let t=e?.sourcePurchaseRequestId,r=e?.sourcePurchaseRequestIds;if(t==null&&r==null)return[];if(t!=null&&r!=null)throw new TypeError("pack opening must use one source\
 selector");let n=r??[t];if(!Array.isArray(n)||n.length<1||n.length>20||n.some(s=>typeof s!="string"||!jr.test(s)))throw new TypeError("pack opening source IDs are invalid");if(new Set(
n).size!==n.length)throw new TypeError("pack opening source IDs are duplicated");if(n.includes(e.requestId))throw new TypeError("pack opening cannot reference itself");return n}var jt=new Set(["BOX","パック","カード"]),Br=new Set(["応募前","応募済","当選","落選","購入済"]),j=e=>typeof structuredClone=="function"?structuredClone(e):JSON.
parse(JSON.stringify(e)),U=e=>Number(e?.quantity)||0,x=e=>String(e||"").normalize("NFKC").toLocaleLowerCase("ja").replace(/[\s\u3000]/g,""),rt=e=>{let t=String(e||"");if(!/^\d{4}-\d{2}-\d{2}$/.
test(t))return!1;let r=new Date(`${t}T00:00:00.000Z`);return!Number.isNaN(r.valueOf())&&r.toISOString().slice(0,10)===t};function zr(e){let t=String(e?.requestId||"").trim();if(!/^[A-Za-z0-9._:-]{1,120}$/.
test(t))throw new TypeError("requestId is missing or invalid");let r=String(e?.type||""),n=`chat:${r}:${t}`;return{requestId:t,type:r,mutationId:n}}function gt(e,t){return e.transactions.
some(r=>String(r.id||"")===t)}function _(e,t,r=[]){return e.revision=Number(e.revision||0)+1,e.lastMutationId=t,e.auditLog.push({mutationId:t,transactionIds:r,revision:e.revision}),
dt(e),e}function nt(e,t){return e.lastMutationId===t||e.auditLog.some(r=>r.mutationId===t)}function Rr(e){if(dt(j(e)),!Array.isArray(e.transactions)||!Array.isArray(e.inventoryLots)||
!Array.isArray(e.lotteries))throw new TypeError("V2 collections are not initialized")}function Bt(e,t,r){if(t.reduce((a,c)=>a+U(c),0)<r)throw new Error("insufficient inventory");t.
sort((a,c)=>String(a.acquiredAt||"").localeCompare(String(c.acquiredAt||""))||String(a.id||"").localeCompare(String(c.id||"")));let s=r,o=0,i=!1;for(let a of t){if(!s)break;let c=Math.
min(U(a),s),l=a.unitCost;l==null||l===""||!Number.isFinite(Number(l))?i=!0:o+=c*Number(l),a.quantity=U(a)-c,s-=c}return e.inventoryLots=e.inventoryLots.filter(a=>U(a)>0),i?null:o}function z(e,t="\
date"){let r=String(e[t]||"");if(!rt(r))throw new TypeError(`${t} must be a valid YYYY-MM-DD date`);return r}function Le(e,t,r,n,s){let o=String(t.product||"").trim(),i=String(t.category||
"").trim(),a=String(t.condition||"").trim(),c=String(t.store||"").trim(),l=z(t),p=Number(t.quantity),h=t.unitCost??t.price,d=h==null||String(h).trim()===""?null:Number(h),f=String(
t.openingBoxProduct||"").trim(),v=String(t.cardSet||t.cardCode||"").trim();if(!o||!jt.has(i)||!Number.isSafeInteger(p)||p<=0)throw new TypeError("invalid purchase fields");if(d===null?
t.costUnknown!==!0:!Number.isFinite(d)||d<0)throw new TypeError("purchase unitCost must be explicit and non-negative");if(f&&(i!=="カード"||p!==1||!v))throw new TypeError("opene\
d-box card fields are incomplete");if(f&&d!==0)throw new TypeError("a single acquired from an opened box must have zero cost");let b=`chat-purchase-${r}`,w=`chat-opening-${r}`,m=`${b}\
-lot`,g=gt(e,b),y=gt(e,w),k=e.inventoryLots.some(P=>String(P.id||"")===m);if(g||k||f&&y){if(g&&k&&(f?y:!y)&&nt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("pa\
rtial duplicate purchase detected; manual review required")}let E=j(e),T=[],I="chat",O="",A=d;if(f){let P=x(f),$=E.inventoryLots.filter(F=>F.category==="BOX"&&U(F)>0&&x(F.productKey||
F.product)===P),H=String(t.openingBoxPurchaseRequestId||"").trim();H&&($=$.filter(F=>String(F.requestId||"")===H));let at=String(t.openingBoxCondition||"").trim();if(at&&($=$.filter(
F=>String(F.condition||"")===at)),!$.length)throw new Error("opened box inventory was not found");if(!at&&new Set($.map(F=>String(F.condition||""))).size>1)throw new Error("box con\
dition is ambiguous");let ct=Bt(E,$,1);E.transactions.push({id:w,type:"opening",product:f,productKey:f,category:"BOX",condition:at||String($[0]?.condition||""),quantity:1,price:0,total:0,
date:l,source:"chat",requestId:r,memo:`BOX開封｜${f}`,acquisitionCost:ct}),T.push(w),I="opening",O=`開封獲得｜${f}`,A=0}let D=A===null?null:A*p,L={id:b,type:"purchase",product:o,
productKey:o,category:i,condition:a,set:i==="カード"?v:"",quantity:p,price:A,total:D,date:l,store:c,source:I,requestId:r,memo:O},C={id:m,product:o,productKey:o,category:i,condition:a,
set:i==="カード"?v:"",quantity:p,unitCost:A,acquiredAt:l,store:c,source:I,sourceTransactionId:b,requestId:r,memo:O};if(Object.hasOwn(t,"pickupId")){let P=E.lotteries.filter(H=>H.
id===t.pickupId),$=P[0];if(!/^mobile:[a-f0-9]{64}$/.test(r)||!/^livepocket-[a-f0-9]{64}$/.test(t.pickupId)||P.length!==1||$.source!=="livepocket"||$.status!=="当選"||$.receiptStatus!==
"未受取"||x($.title)!==x(o)||x($.store)!==x(c)||f||t.separateReport||$.notifiedDate&&l<$.notifiedDate||l>new Date(s+324e5).toISOString().slice(0,10))throw Object.assign(new TypeError(
"invalid pickup target"),{reasonCode:"pickup-match"});Object.assign($,{status:"購入済",receiptStatus:"受取済み",receivedDate:l,updatedAt:new Date(s).toISOString()}),L.pickupId=
$.id}return E.transactions.push(L),E.inventoryLots.push(C),T.push(b),_(E,n,T),{state:E,duplicate:!1,mutationId:n,transactionIds:T}}function Te(e,t){let r=t.map(n=>[x(n.productKey||
n.product),Number(n.quantity)]).sort((n,s)=>n[0].localeCompare(s[0],"ja"));return JSON.stringify([e,r])}function Mr(e,t,r,n){let s=z(t);if(!Array.isArray(t.counts)||t.counts.length<
1||t.counts.length>100)throw new TypeError("inventory count must contain 1 to 100 products");let o=t.counts.map(d=>{let f=String(d?.product||"").trim(),v=String(d?.category||"パック").
trim(),b=Number(d?.quantity);if(!f||f.length>180||v!=="パック"||!Number.isSafeInteger(b)||b<0)throw new TypeError("inventory counts require a product, category パック, and a non-ne\
gative integer");return{product:f,productKey:x(f),category:v,quantity:b}});if(new Set(o.map(d=>d.productKey)).size!==o.length)throw new TypeError("inventory count contains duplicat\
e product names");let i=Te(s,o),a=e.transactions.find(d=>d.type==="inventory-count"&&String(d.date||"")===s&&Array.isArray(d.counts)&&Te(s,d.counts)===i);if(a)return{state:j(e),duplicate:!0,
mutationId:n,transactionIds:[a.id]};let c=`chat-inventory-count-${r}`;if(gt(e,c)||e.inventoryLots.some(d=>String(d.id||"").startsWith(`${c}-lot-`)))throw new Error("partial duplica\
te inventory count detected; manual review required");let l=j(e),p=[];o.forEach((d,f)=>{let v=l.inventoryLots.filter(m=>m.category==="パック"&&x(m.productKey||m.product)===d.productKey),
b=v.reduce((m,g)=>m+U(g),0),w=Math.abs(d.quantity-b);if(d.quantity<b){let m=[...v].sort((g,y)=>{let k=E=>E.unitCost!==null&&E.unitCost!==void 0&&E.unitCost!==""&&Number.isFinite(Number(
E.unitCost));return Number(k(g))-Number(k(y))||String(y.acquiredAt||"").localeCompare(String(g.acquiredAt||""))||String(y.id||"").localeCompare(String(g.id||""))});for(let g of m){
if(!w)break;let y=Math.min(U(g),w);g.quantity=U(g)-y,w-=y}l.inventoryLots=l.inventoryLots.filter(g=>U(g)>0)}else d.quantity>b&&l.inventoryLots.push({id:`${c}-lot-${f+1}`,product:d.
product,productKey:d.productKey,category:"パック",condition:"未開封",quantity:d.quantity-b,unitCost:null,acquiredAt:s,store:"現物棚卸",source:"owner-inventory-count",requestId:r,
memo:"オーナー報告の現物数で補正。取得原価は未確認。"});p.push({product:d.product,productKey:d.productKey,category:"パック",quantity:d.quantity,beforeQuantity:b,
delta:d.quantity-b})});let h=o.reduce((d,f)=>d+f.quantity,0);return l.transactions.push({id:c,type:"inventory-count",product:"現物棚卸",productKey:"現物棚卸",category:"パック",
condition:"未開封",quantity:h,price:null,total:null,date:s,store:"現物棚卸",source:"owner-report",requestId:r,counts:p,memo:String(t.memo||"オーナー報告を優先した現物数の確定。数量は報告数に合わせ、原価は推\
測しない。")}),_(l,n,[c]),{state:l,duplicate:!1,mutationId:n,transactionIds:[c]}}function Kr(e,t,r,n){let s=String(t.product||"").trim(),o=String(t.category||"").normalize("NF\
KC").trim(),i=o.toUpperCase()==="PACK"?"パック":o,a=String(t.condition||"").trim(),c=String(t.store||t.soldTo||"").trim(),l=z(t),p=Number(t.quantity),h=Number(t.unitPrice??t.price),
d=t.fee==null||String(t.fee).trim()===""?null:Number(t.fee);if(!s||!c||!jt.has(i)||!Number.isSafeInteger(p)||p<=0||!Number.isFinite(h)||h<=0||d!==null&&(!Number.isFinite(d)||d<0))throw new TypeError(
"invalid sale fields");let f=`chat-sale-${r}`;if(gt(e,f)){if(nt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("sale ID exists without its mutation record; manua\
l review required")}let v=x(s),b=e.inventoryLots.filter(I=>U(I)>0&&I.category===i&&x(I.productKey||I.product)===v),w=I=>i==="BOX"?String(I||"").replace(/^シュリンク/,""):String(
I||""),m=b.filter(I=>(!a||w(I.condition)===w(a))&&(!t.cardSet||x(I.set)===x(t.cardSet)));if(i==="カード"&&new Set(m.map(I=>x(I.set))).size>1)throw new Error("ambiguous card set");
if(a&&!m.length)throw new Error("sale inventory was not found");if(!a&&new Set(m.map(I=>w(I.condition))).size>1)throw new Error("inventory condition is ambiguous");if(!m.length)throw new Error(
"sale inventory was not found");let g=j(e),y=new Set(m.map(I=>I.id)),k=g.inventoryLots.filter(I=>y.has(I.id)),E=Bt(g,k,p),T={id:f,type:"sale",product:s,productKey:s,category:i,condition:a||
String(k[0]?.condition||""),quantity:p,price:h,total:h*p,fee:d,date:l,store:c,soldTo:c,source:"chat",requestId:r,acquisitionCost:E};return g.transactions.push(T),_(g,n,[f]),{state:g,
duplicate:!1,mutationId:n,transactionIds:[f]}}function Ur(e,t,r,n){let s=z(t),o=String(t.product||"").trim(),i=Number(t.quantity);if(!o||!Number.isSafeInteger(i)||i<=0)throw new TypeError(
"invalid shrink removal");let a=j(e),c=a.inventoryLots.filter(h=>h.category==="BOX"&&h.condition==="あり"&&x(h.productKey||h.product)===x(o)&&(!t.store||x(h.store)===x(t.store)));
if(c.length!==1)throw new Error("ambiguous or absent shrink source");let l=c[0];if(U(l)<i)throw new Error("insufficient inventory");U(l)===i?l.condition="なし":(l.quantity-=i,a.inventoryLots.
push({...l,id:"unwrapped-"+r,quantity:i,condition:"なし"}));let p="condition-"+r;return a.transactions.push({id:p,type:"condition-change",product:o,category:"BOX",quantity:i,date:s,
condition:"なし",store:l.store||"",requestId:r,source:"chat"}),_(a,n,[p]),{state:a,duplicate:!1,mutationId:n,transactionIds:[p]}}function _r(e,t,r,n){let s=String(t.product||"").
trim(),o=z(t),i=Number(t.quantity),a=String(t.condition||"").trim(),c=String(t.store||"").trim();if(!s||!Number.isSafeInteger(i)||i<=0)throw new TypeError("invalid box opening fiel\
ds");let l=`chat-opening-${r}`;if(gt(e,l)){if(nt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation record; manual review req\
uired")}let p=e.inventoryLots.filter(g=>U(g)>0&&g.category==="BOX"&&x(g.productKey||g.product)===x(s));if(a&&(p=p.filter(g=>String(g.condition||"").replace(/^シュリンク/,"")===
a.replace(/^シュリンク/,""))),c&&(p=p.filter(g=>x(g.store)===x(c))),!p.length)throw new Error("box inventory was not found");let h=Object.hasOwn(t,"sourceLots"),d=null;if(h){if(d=
t.sourceLots,!Array.isArray(d)||d.length<1||d.length>20||d.length!==i||!Number.isSafeInteger(t.expectedRevision)||t.expectedRevision<0)throw new TypeError("exact box source asserti\
ons and expectedRevision are required");if(e.revision!==t.expectedRevision){let E=new Error("box opening canonical revision changed");throw E.name="RevisionConflict",E}let g=new Set,
y=new Set,k=[];for(let E of d){let T=String(E?.lotId||"").trim(),I=String(E?.purchaseRequestId||"").trim(),O=String(E?.store||"").trim(),A=String(E?.acquiredAt||""),D=E?.unitCost;if(!T||
!I||!O||!rt(A)||!Number.isSafeInteger(D)||D<0||E.quantity!==1||g.has(T)||y.has(I))throw new TypeError("invalid or duplicated box source assertion");g.add(T),y.add(I);let L=p.find(P=>String(
P.id)===T);if(!L||String(L.requestId||"")!==I||String(L.sourceTransactionId||"")!==`chat-purchase-${I}`||String(L.store||"")!==O||String(L.acquiredAt||"")!==A||Number(L.unitCost)!==
D||U(L)!==1||A>o)throw new Error("exact box source lot not found or differs from expected evidence");let C=e.transactions.find(P=>P.id===L.sourceTransactionId);if(!C||C.type!=="pur\
chase"||C.category!=="BOX"||x(C.productKey||C.product)!==x(s)||String(C.requestId||"")!==I||String(C.store||"")!==O||String(C.date||"")!==A||Number(C.price)!==D||Number(C.quantity)<
1)throw new Error("source lot and original purchase transaction do not match");k.push(L)}p=k}else if(p.length!==1)throw new Error("box source lots are ambiguous; explicit sourceLot\
s and expectedRevision required");let f=j(e),v=new Set(p.map(g=>g.id)),b=f.inventoryLots.filter(g=>v.has(g.id)),w=Bt(f,b,i),m={id:l,type:"opening",product:s,productKey:s,category:"\
BOX",condition:"開封済み",quantity:i,price:0,total:0,date:o,store:c,source:"chat",requestId:r,acquisitionCost:w,memo:String(t.memo||`BOX開封｜${s}`),...d?{sourceLotIds:d.map(
g=>g.lotId),sourcePurchaseRequestIds:d.map(g=>g.purchaseRequestId)}:{}};return f.transactions.push(m),_(f,n,[l]),{state:f,duplicate:!1,mutationId:n,transactionIds:[l]}}var Zt=class extends Error{};
function Ce(e){if(!Array.isArray(e)||e.length===0)return null;let t=[];for(let r of e){let n=x(r?.product),s=r?.amountYen;if(!n||!Number.isSafeInteger(s)||s<0)return null;t.push(JSON.
stringify([n,s]))}return JSON.stringify(t.sort())}function Fr(e,t,r,n){let s=String(t.product||"").trim(),o=String(t.category||"").trim(),i=String(t.store||t.soldTo||"").trim(),a=z(
t),c=Number(t.quantity??1),l=t.totalPrice??t.saleTotal,p=t.unitPrice??t.price,h=p==null?Number(l)/c:Number(p),d=l==null?Math.round(h*c):Number(l),f=t.fee==null||String(t.fee).trim()===
""?null:Number(t.fee),v=Array.isArray(t.breakdown)?t.breakdown.map(y=>({product:String(y?.product||"").trim(),amountYen:Number(y?.amountYen),quantity:y?.quantity==null?null:Number(
y.quantity)})):[];if(!s||!i||!jt.has(o)||!Number.isSafeInteger(c)||c<=0||!Number.isSafeInteger(d)||d<=0||!Number.isFinite(h)||h<=0||f!==null&&(!Number.isFinite(f)||f<0)||Math.round(
h*c)!==d||v.some(y=>!y.product||!Number.isSafeInteger(y.amountYen)||y.amountYen<0||y.quantity!==null&&(!Number.isSafeInteger(y.quantity)||y.quantity<=0))||v.length&&v.reduce((y,k)=>y+
k.amountYen,0)!==d)throw new TypeError("invalid aggregate sale fields");let b=`chat-sale-${r}`;if(gt(e,b)){if(nt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("\
sale ID exists without its mutation record; manual review required")}let w=Ce(v);if(w&&e.transactions.some(y=>y.type==="sale"&&y.saleMode==="aggregate"&&y.date===a&&x(y.store||y.soldTo)===
x(i)&&y.total===d&&Ce(y.breakdown)===w))throw new Zt("matching aggregate sale requires review");let m=j(e),g={id:b,type:"sale",saleMode:"aggregate",product:s,productKey:x(s),category:o,
condition:String(t.condition||""),quantity:c,price:h,total:d,fee:f,date:a,store:i,soldTo:i,source:"chat",requestId:r,breakdown:v,inventoryEffect:"none",acquisitionCost:null,memo:String(
t.memo||"開封済みカードのまとめ売却｜在庫は開封時に減算済み")};return m.transactions.push(g),_(m,n,[b]),{state:m,duplicate:!1,mutationId:n,transactionIds:[
b]}}function Xr(e,t,r,n){let s=String(t.product||"").trim(),o=z(t),i=Number(t.quantity),a=String(t.store||"").trim();if(!s||!Number.isSafeInteger(i)||i<=0)throw new TypeError("inva\
lid pack opening fields");let c=`chat-opening-${r}`;if(gt(e,c)){if(nt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error("opening ID exists without its mutation reco\
rd; manual review required")}let l=e.inventoryLots.filter(w=>U(w)>0&&w.category==="パック"&&x(w.productKey||w.product)===x(s)),p=new Set(Oe(t));if(p.size&&(l=l.filter(w=>p.has(String(
w.requestId||"")))),a&&(l=l.filter(w=>x(w.store)===x(a))),!l.length)throw new Error("pack inventory was not found");if(l.length>1&&!p.size)throw new Error("pack source lot is ambig\
uous; provide sourcePurchaseRequestId");let h=j(e),d=new Set(l.map(w=>w.id)),f=h.inventoryLots.filter(w=>d.has(w.id)),v=Bt(h,f,i),b=a||String(f[0]?.store||"");return h.transactions.
push({id:c,type:"opening",product:s,productKey:s,category:"パック",condition:"開封済み",quantity:i,price:0,total:0,date:o,store:b,source:"chat",requestId:r,memo:String(t.memo||
"パック開封｜シングルは別途報告"),acquisitionCost:v,acquisitionCostBasis:"購入履歴のみ保持"}),_(h,n,[c]),{state:h,duplicate:!1,mutationId:n,transactionIds:[c]}}
function Yr(e,t,r,n){let s=t.type==="lottery-result-exact",{livePocketKey:o,resultDate:i="",resultDateEnd:a="",resultDateOpenEnded:c="",saleStart:l="",saleEnd:p=""}=t,h=String(t.title||
"").trim(),d=String(t.store||"").trim(),f=s?"":z(t,"applicationDate");if(!/^lottery:v1:[a-f0-9]{64}$/.test(o)||!h||h.length>200||!d||d.length>120||!(s?["当選","落選"].includes(
t.status)&&rt(i):t.status==="応募済")||[i,a,l,p,t.receiveDeadline,t.purchaseDeadline].some(g=>g&&!rt(g))||!!l!=!!p||l>p||a&&(!i||a<i)||c&&(c!=="yes"||!i||a)||s&&(a||c))throw new TypeError(
"invalid LivePocket lottery evidence");let v=`livepocket-${o.slice(11)}`,b=j(e),w=b.lotteries.filter(g=>g.id===v);if(w.length>1)throw new Error("ambiguous LivePocket application");
let m=w[0];if(!m){if(b.lotteries.some(y=>!String(y.id||"").startsWith("livepocket-")&&x(y.store)===x(d)&&x(y.title||y.product)===x(h)&&(!y.resultDate||!i||s&&!y.applicationDate||String(
y.resultDate).slice(0,10)>=i&&String(y.resultDate).slice(0,10)<=(a||i))))throw Object.assign(new Error("possible preexisting LivePocket application"),{reasonCode:"ambiguous-target"});
m={id:v,title:h,store:d,source:"livepocket",status:"応募済",receiptStatus:"対象外",createdAt:new Date(n).toISOString()},b.lotteries.push(m)}if(m.source!=="livepocket"||x(m.title)!==
x(h)||x(m.store)!==x(d))throw Object.assign(new Error("conflicting LivePocket event details"),{reasonCode:"ambiguous-target"});if(s){if(["当選","落選"].includes(m.status)&&m.status!==
t.status||t.status==="落選"&&(m.status==="購入済"||m.receiptStatus==="受取済み"))throw Object.assign(new Error("conflicting LivePocket result"),{reasonCode:"invalid-transi\
tion"});m.status!=="購入済"&&m.receiptStatus!=="受取済み"&&(m.status=t.status,m.receiptStatus=t.status==="当選"?"未受取":"対象外"),m.notifiedDate=i,m.resultDate??(m.
resultDate="")}else m.applicationDate=f,Object.assign(m,{resultDate:i,resultDateEnd:a,resultDateOpenEnded:c}),t.announcementHint&&(m.announcementHint=t.announcementHint);for(let g of[
"saleStart","saleEnd","receiveDeadline","purchaseDeadline"])t[g]&&(s||!m[g])&&(m[g]=t[g]);return m.updatedAt=new Date(n).toISOString(),_(b,r,[]),{state:b,duplicate:!1,mutationId:r,
lotteryIds:[v]}}function Vr(e,t,r,n,s){let o=String(t.title||t.product||"").trim(),i=String(t.store||"").trim(),a=String(t.status||"応募済").trim(),c=z(t,"applicationDate");if(!o||
!i||!Br.has(a)||!["応募前","応募済"].includes(a))throw new TypeError("invalid lottery application fields");for(let y of["deadline","resultDate","receiveDeadline"])if(t[y]&&!rt(
t[y]))throw new TypeError(`${y} must be a valid YYYY-MM-DD date`);let l=t.quantity==null||t.quantity===""?null:Number(t.quantity);if(l!==null&&(!Number.isSafeInteger(l)||l<=0))throw new TypeError(
"lottery quantity must be a positive integer");let p=t.unitPrice==null||t.unitPrice===""?null:Number(t.unitPrice),h=t.officialMsrpYen==null||t.officialMsrpYen===""?null:Number(t.officialMsrpYen);
if(p!==null&&(!Number.isSafeInteger(p)||p<0)||h!==null&&(!Number.isSafeInteger(h)||h<0))throw new TypeError("lottery reference prices must be non-negative integers");let d=t.expectedPurchaseTotal==
null||t.expectedPurchaseTotal===""?null:Number(t.expectedPurchaseTotal);if(d!==null&&(!Number.isSafeInteger(d)||d<0))throw new TypeError("lottery expectedPurchaseTotal must be a no\
n-negative integer");let f=String(t.officialProductUrl||"").trim();if(f&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(f)||f.length>1024))throw new TypeError("official product URL\
 must be HTTPS");let v=String(t.owner||"").trim();if(e.lotteries.some(y=>x(y.title)===x(o)&&x(y.store)===x(i)&&String(y.applicationDate||"")===c&&(!v||!String(y.owner||"").trim()||
x(y.owner)===x(v))&&(!String(t.deadline||"")||!String(y.deadline||"")||String(y.deadline)===String(t.deadline))))throw new Error("lottery application may already exist; manual revi\
ew required");let w=`chat-lottery-${r}`,m=e.lotteries.filter(y=>String(y.id||"")===w);if(m.length){if(m.length===1&&nt(e,n))return{state:j(e),duplicate:!0,mutationId:n};throw new Error(
"lottery ID exists without its mutation record; manual review required")}let g=j(e);return g.lotteries.push({id:w,title:o,store:i,status:a,deadline:String(t.deadline||""),resultDate:String(
t.resultDate||""),receiveDeadline:String(t.receiveDeadline||""),receiptStatus:a==="当選"?"未受取":a==="購入済"?"受取済み":"対象外",receivedDate:"",memo:String(t.memo||
""),owner:String(t.owner||""),applicationDate:c,source:"chat",requestId:r,evidenceType:t.evidenceType==="screenshot"?"screenshot":"chat-report",product:String(t.product||o),productId:String(
t.productId||""),category:String(t.category||""),quantity:l,shrinkStatus:String(t.shrinkStatus||"未選択"),unitPrice:p,officialMsrpYen:h,officialProductUrl:f,officialMsrpCheckedAt:String(
t.officialMsrpCheckedAt||""),expectedPurchaseTotal:d,paymentStatus:String(t.paymentStatus||"未購入・未支出"),createdAt:new Date(s).toISOString(),updatedAt:new Date(s).toISOString()}),
_(g,n,[]),{state:g,duplicate:!1,mutationId:n,lotteryIds:[w]}}function vt(e){let t=x(e);return t.includes("ハドウシーカー")?"pokemon:hadou-seeker":t.includes("ストームエメラルダ")?
"pokemon:storm-emerald":t}function et(e){let t=x(e);return["本人","本人分"].includes(t)?"self":["嫁分","妻分","家族分","配偶者分"].includes(t)?"family":t}function Qt(e,t){
let r=vt(t.title||t.product),n=x(t.store),s=et(t.owner);return vt(e.title||e.product)===r&&x(e.store)===n&&(!s||!et(e.owner)||et(e.owner)===s)}function qe(e,t,r){let n=e.lotteries.
filter(o=>Qt(o,t));if(!r)return n;let s=n.filter(o=>String(o.resultDate||"").slice(0,10)===r);return s.length?s:n.filter(o=>!String(o.resultDate||"").trim())}function bt(e,t,r,n){e.
automation=e.automation&&typeof e.automation=="object"?e.automation:{},e.automation[t]=Array.isArray(e.automation[t])?e.automation[t]:[],e.automation[t].push(r),e.automation[t]=e.automation[t].
slice(-n)}function Hr(e,t,r,n,s){let o=String(t.status||""),i=z(t,"resultDate");if(!["当選","落選"].includes(o))throw new TypeError("lottery result status must be 当選 or 落選");
let a=e.lotteries.filter(d=>Qt(d,t)),c=qe(e,t,i);if(c.length>1)throw Object.assign(new Error("lottery result match is ambiguous"),{reasonCode:"ambiguous-target"});if(c.length===0){
if(a.length)throw Object.assign(new Error("lottery result date does not match an existing application"),{reasonCode:"date-mismatch"});let d=String(t.title||t.product||"").trim(),f=String(
t.product||d).trim(),v=String(t.store||"").trim(),b=String(t.owner||"").trim(),w=String(t.category||"").trim(),m=Number(t.quantity),g=String(t.evidenceType||"");if(o!=="当選"||t.
createConfirmedWinIfMissing!==!0||!["screenshot","chat-report"].includes(g)||!d||!f||!v||!b||!jt.has(w)||!Number.isSafeInteger(m)||m<=0)throw Object.assign(new Error("lottery resul\
t target was not found"),{reasonCode:"target-not-found"});let y=`chat-lottery-${r}`;if(e.lotteries.some(P=>String(P.id||"")===y))throw Object.assign(new Error("lottery result ID ex\
ists without its mutation record"),{reasonCode:"invalid-transition"});let k=(P,$)=>{if(P==null||P==="")return null;let H=Number(P);if(!Number.isSafeInteger(H)||H<0)throw new TypeError(
`lottery ${$} must be a non-negative integer`);return H},E=String(t.applicationDate||"");if(E&&!rt(E))throw new TypeError("applicationDate must be a valid YYYY-MM-DD date");let T=t.
deadline?z(t,"deadline"):"",I=t.receiveDeadline?z(t,"receiveDeadline"):"",O=k(t.unitPrice,"unitPrice"),A=k(t.officialMsrpYen,"officialMsrpYen"),D=k(t.expectedPurchaseTotal,"expecte\
dPurchaseTotal"),L=String(t.officialProductUrl||"").trim();if(L&&(!/^https:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/.test(L)||L.length>1024))throw new TypeError("official product URL must be\
 HTTPS");let C=j(e);return C.lotteries.push({id:y,title:d,store:v,status:"当選",deadline:T,resultDate:i,receiveDeadline:I,receiptStatus:"未受取",receivedDate:"",memo:String(t.
memo||""),owner:b,applicationDate:E,source:"chat",requestId:r,evidenceType:g,product:f,productId:String(t.productId||""),category:w,quantity:m,shrinkStatus:String(t.shrinkStatus||"\
未選択"),unitPrice:O,officialMsrpYen:A,officialProductUrl:L,officialMsrpCheckedAt:String(t.officialMsrpCheckedAt||""),expectedPurchaseTotal:D,paymentStatus:String(t.paymentStatus||
"未購入・未支出"),createdAt:new Date(s).toISOString(),updatedAt:new Date(s).toISOString()}),bt(C,"chatLotteryResultIds",r,500),_(C,n,[]),{state:C,duplicate:!1,mutationId:n,lotteryIds:[
y],createdFromConfirmedResult:!0}}let l=j(e),p=l.lotteries.find(d=>d.id===c[0].id);if(o==="落選"&&(p.status==="購入済"||p.receiptStatus==="受取済み"))throw new Error("cann\
ot mark a purchased or received lottery as lost");o==="当選"&&(p.status==="購入済"||p.receiptStatus==="受取済み")||(p.status=o),p.resultDate=i,o==="当選"&&t.receiveDeadline&&
(p.receiveDeadline=z(t,"receiveDeadline")),o==="落選"&&p.receiptStatus!=="受取済み"?(p.receiptStatus="対象外",p.receivedDate=""):o==="当選"&&!["未受取","受取済み"].
includes(String(p.receiptStatus||""))&&(p.receiptStatus="未受取");let h=String(t.memo||"").trim();return h&&!String(p.memo||"").includes(h)&&(p.memo=[String(p.memo||"").trim(),h].
filter(Boolean).join("｜")),p.updatedAt=new Date(s).toISOString(),bt(l,"chatLotteryResultIds",r,500),_(l,n,[]),{state:l,duplicate:!1,mutationId:n,lotteryIds:[p.id]}}var wt=class extends Error{};
function Jr(e,t,r,n,s){let o=t.verifiedBoxPurchase;if(!o||typeof o!="object"||Array.isArray(o))throw new TypeError("verified box purchase is required");let{lotteryId:i,orderId:a,condition:c,
quantity:l,unitCost:p}=o,h=z(t,"receivedDate"),d=z(t,"resultDate"),f=z(o,"purchaseDate"),v=et(t.owner),b=String(t.product||t.title||"").trim(),w=String(t.store||"").trim();if(!v||!b||
!w||!String(i||"").trim()||typeof a!="string"||!/^[A-Za-z0-9._:-]{1,120}$/.test(a)||!["シュリンクあり","シュリンクなし"].includes(c)||!Number.isSafeInteger(l)||l<=0||
!Number.isSafeInteger(p)||p<=0||!Number.isSafeInteger(p*l)||f>h||d>h)throw new TypeError("verified box purchase fields are incomplete");let m=e.lotteries.filter(D=>D.id===i),g=m[0];
if(m.length!==1||!Qt(g,t)||et(g.owner)!==v||String(g.resultDate||"").slice(0,10)!==d||vt(b)!==vt(g.title||g.product)||![g.orderNumber,g.receiptOrderId].some(D=>D===a)||g.orderNumber&&
g.orderNumber!==a||g.receiptOrderId&&g.receiptOrderId!==a||g.category&&g.category!=="BOX"||g.quantity!=null&&Number(g.quantity)!==l||!["当選","購入済"].includes(g.status)||g.receiptReportedDate&&
h>g.receiptReportedDate||g.receivedDate&&g.receivedDate!==h)throw new wt("verified order does not match one winning application");if(e.lotteries.some(D=>D!==g&&x(D.store)===x(w)&&[
D.orderNumber,D.receiptOrderId].includes(a)))throw new wt("order is linked to multiple lottery records");let y=D=>[D.productKey,D.product].some(L=>L&&vt(L)===vt(b)),k=D=>D.sourceLotteryId===
i||D.orderNumber===a&&x(D.store)===x(w)||!D.sourceLotteryId&&(!D.orderNumber||!D.store)&&y(D)&&(!D.store||x(D.store)===x(w));if(e.transactions.some(D=>D.type==="purchase"&&k(D))||e.
inventoryLots.some(k))throw new wt("existing purchase or stock requires reconciliation");let E=Le(e,{product:b,category:"BOX",condition:c==="シュリンクあり"?"あり":c,quantity:l,
unitCost:p,date:f,store:w},r,n),T=E.state,I=T.lotteries.find(D=>D.id===i),O=T.transactions.find(D=>D.id===E.transactionIds[0]),A=T.inventoryLots.find(D=>D.sourceTransactionId===O.id);
return Object.assign(O,{sourceLotteryId:i,orderNumber:a}),Object.assign(A,{sourceLotteryId:i,acquiredAt:h}),Object.assign(I,{status:"購入済",receiptStatus:"受取済み",receivedDate:h,
updatedAt:new Date(s).toISOString()}),bt(T,"chatLotteryReceiptIds",r,500),dt(T),{...E,lotteryIds:[i]}}var Ot=class extends Error{};function Ae(e){return x(e).replace(/^ポケモンカードゲームmega拡張パック/,
"").replace(/box$/,"").replace(/^[「『]+|[」』]+$/g,"")}function Wr(e,t,r,n,s){let o=et(t.owner),i=Ae(t.title||t.product),a=x(t.store),c=z(t,"reportedDate"),l=t.receivedDate?z(
t,"receivedDate"):"",p=t.resultDate?z(t,"resultDate"):"",h=l||c;if(t.receiptStatusOnly!==!0||!["self","family"].includes(o)||!i||!a||l&&l>c||p&&p>h||Object.hasOwn(t,"verifiedBoxPur\
chase"))throw new TypeError("invalid delivery status report");let d=e.lotteries.filter(g=>{let y=et(g.owner),k=String(g.resultDate||"").slice(0,10);return Ae(g.title||g.product)===
i&&x(g.store)===a&&(!y||y===o)&&(!k||k<=h)&&(!p||k===p)&&["当選","購入済"].includes(g.status)}),f=d[0];if(d.length!==1||!f?.id||e.lotteries.filter(g=>g.id===f.id).length!==1||
et(f.owner)!==o||f.category&&f.category!=="BOX"||f.quantity!=null&&Number(f.quantity)!==1)throw new Ot("delivery does not match exactly one confirmed household BOX win");let v=String(
f.receivedDate||""),b=String(f.receiptReportedDate||"");if(v&&l&&v!==l||b&&l&&l>b)throw new Ot("delivery date conflicts with previous evidence");if(f.receiptStatus==="受取済み"&&
(v||!l))return{state:j(e),duplicate:!0,mutationId:n,lotteryIds:[f.id]};let w=j(e),m=w.lotteries.find(g=>g.id===f.id);return m.receiptStatus="受取済み",m.receivedDate=l||v,m.receiptReportedDate=
b||c,m.updatedAt=new Date(s).toISOString(),bt(w,"chatLotteryReceiptIds",r,500),_(w,n,[]),{state:w,duplicate:!1,mutationId:n,lotteryIds:[m.id]}}function Gr(e,t,r,n,s){let o=String(t.
receivedDate||t.date||"");if(!rt(o))throw new TypeError("receivedDate must be a valid YYYY-MM-DD date");let i=t.resultDate?z(t,"resultDate"):"",a=qe(e,t,i);if(a.length!==1)throw new Error(
a.length?"lottery receipt match is ambiguous":"lottery receipt target was not found");let c=a[0];if(!["当選","購入済"].includes(String(c.status||""))&&c.receiptStatus!=="受取済み")
throw new Error("only a winning lottery can be received");if(c.receiptStatus==="受取済み"){if(String(c.receivedDate||"")!==o)throw new Error("lottery receipt date conflicts wit\
h the recorded receipt");return{state:j(e),duplicate:!0,mutationId:n,lotteryIds:[c.id]}}let l=j(e),p=l.lotteries.find(h=>h.id===c.id);return p.status="購入済",p.receiptStatus="受\
取済み",p.receivedDate=o,p.updatedAt=new Date(s).toISOString(),bt(l,"chatLotteryReceiptIds",r,500),_(l,n,[]),{state:l,duplicate:!1,mutationId:n,lotteryIds:[p.id]}}function Zr(e,t,r,n,s){
let o=Array.isArray(t.resultDates)?[...new Set(t.resultDates.map(String))]:[],i=String(t.status||"");if(!o.length||o.some(p=>!rt(p))||!["当選","落選"].includes(i))throw new TypeError(
"invalid lottery bulk fields");let a=e.lotteries.filter(p=>o.includes(String(p.resultDate||"").slice(0,10)));if(!a.length)throw new Error("lottery bulk targets were not found");if(a.
some(p=>p.status==="購入済"||p.receiptStatus==="受取済み"))throw new Error("bulk result includes a purchased or received lottery");let c=j(e),l=0;for(let p of c.lotteries.filter(
h=>a.some(d=>d.id===h.id))){let h=JSON.stringify(p);p.status=i,i==="落選"?(p.receiptStatus="対象外",p.receivedDate=""):p.receiptStatus!=="受取済み"&&(p.receiptStatus="未受取"),
p.updatedAt=new Date(s).toISOString(),JSON.stringify(p)!==h&&l++}return bt(c,"chatLotteryBulkIds",r,200),_(c,n,[]),{state:c,duplicate:!1,mutationId:n,updated:l,matched:a.length}}function St(e,t,{
now:r=Date.now(),allowStockReceipt:n=!1,allowStatusReceipt:s=!1}={}){if(Rr(e),!Number.isFinite(r)||r<0)throw new TypeError("now must be a non-negative timestamp");if(!t||typeof t!=
"object"||Array.isArray(t))throw new TypeError("command must be an object");let{requestId:o,type:i,mutationId:a}=zr(t);if(i==="lottery-receipt"&&Object.hasOwn(t,"verifiedBoxPurchas\
e")&&!n)throw new wt("verified stock receipt is not enabled on this host");if(i==="lottery-receipt"&&Object.hasOwn(t,"receiptStatusOnly")){if(!s)throw new Ot("delivery status repor\
t requires the configured intake");return nt(e,a)?{state:j(e),duplicate:!0,mutationId:a}:Wr(e,t,o,a,r)}if(nt(e,a))return{state:j(e),duplicate:!0,mutationId:a};if(["lottery","lotter\
y-result-exact"].includes(i)&&Object.hasOwn(t,"livePocketKey"))return Yr(e,t,a,r);if(["purchase","sale","open-box","open-packs","remove-shrink"].includes(i)){let c=o.startsWith("mo\
bile:"),l=i.startsWith("open-")?"opening":i==="remove-shrink"?"condition-change":i,p=i==="open-packs"||t.category==="PACK"?"パック":i==="open-box"||i==="remove-shrink"?"BOX":t.category,
h=x(t.store||t.soldTo);if(e.transactions.some(f=>(c||String(f.requestId||"").startsWith("mobile:"))&&!(i==="purchase"&&t.pickupId&&f.pickupId&&f.pickupId!==t.pickupId)&&f.type===l&&
f.date===t.date&&f.category===p&&x(f.product||f.productKey)===x(t.product)&&Number(f.quantity)===Number(t.quantity)&&(!h||!x(f.store||f.soldTo)||x(f.store||f.soldTo)===h))&&!(c&&t.
separateReport===!0))throw Object.assign(new TypeError("ambiguous matching report"),{reasonCode:"report-match"})}switch(i){case"purchase":return Le(e,t,o,a,r);case"inventory-count":
return Mr(e,t,o,a);case"sale":return Kr(e,t,o,a);case"remove-shrink":return Ur(e,t,o,a);case"open-box":return _r(e,t,o,a);case"sale-aggregate":return Fr(e,t,o,a);case"open-packs":return Xr(
e,t,o,a);case"lottery":return Vr(e,t,o,a,r);case"lottery-result-exact":return Hr(e,t,o,a,r);case"lottery-receipt":return Object.hasOwn(t,"verifiedBoxPurchase")?Jr(e,t,o,a,r):Gr(e,t,
o,a,r);case"lottery-bulk":return Zr(e,t,o,a,r);default:throw new Error(`command type ${i||"(empty)"} is not implemented; manual review required`)}}function Z(e){if(e!=="sha256")throw Error();return{update:t=>({digest:()=>Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,t,Utilities.Charset.UTF_8).map(r=>(r&255).toString(
16).padStart(2,"0")).join("")})}}var Qr=e=>Z("sha256").update(JSON.stringify(e)).digest("hex"),Ct=e=>String(e??"").normalize("NFKC").trim(),te=e=>Ct(e).toLowerCase().replace(/\s+/g,""),Pe=["購入","受取","注文",
"売却","開封","シュリンク除去"],$e=["BOX","パック","カード"],je=["","あり","なし","未開封","対象外","良品"],Tt=e=>String(e??"").replaceAll("&","&amp;").
replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function Be(e,t,r=!1){let n=Ct(e).replace(/B\s*O\s*X/gi,"BOX").replace(/(\d)\s+円/g,"$1円").replace(/\r/g,"").
replace(/(\d),(?=\d{3})/g,"$1"),s=n.split(`
`).map(Ct),o=f=>s.find(v=>v.startsWith(f+":"))?.slice(f.length+1).trim(),i=s.map(f=>f.replace(/^20\d\d[年/-]\d{1,2}[月/-]\d{1,2}日?\s*/,"").match(/^(.+?)\s*(\d+)\s*(BOX|パック|枚|シングル)(?:\s|$|購入|受取|開封|売却)/i)).
filter(Boolean),a=i.length===1?i[0]:null,c=a?.[1].replace(/^(購入|売却|受取|開封)\s+/,"").replace(/シュリンク(あり|なし)/,"").trim()||"",l=c.split(/で(?=.+)/),p=/シュリンク(?:除去|を?外した|を?剥がした)/.
test(n)?"シュリンク除去":/受取予定|受取前|未受取|発送済/.test(n)?"注文":/受取|受け取り|受け取った|届いた/.test(n)?"受取":/注文|予約|発送|通販.*購入/.
test(n)?"注文":/売却|売った/.test(n)?"売却":/(?<!未)開封(?!用)/.test(n)?"開封":/購入|買った/.test(n)?"購入":"",h=n.match(/(20\d\d)[年/-](\d{1,2})[月/-](\d{1,2})/),
d=o("単価")||n.match(/(?:単価|各|@)\s*([0-9]+)(?=円|\s|$)/)?.[1]||(a?.[2]==="1"&&n.match(/\d+円/g)?.length===1&&!/[\d.,][.,]\d/.test(n)?n.match(/(\d+)円/)[1]:"");return{kind:p,
date:h?[h[1],h[2].padStart(2,"0"),h[3].padStart(2,"0")].join("-"):r?"":t,product:o("商品名")||(l.length===2?l[1].trim():c),store:o("店舗")||(l.length===2?l[0].trim():""),quantity:o(
"数量")||a?.[2]||"",category:o("分類")||(a?/枚|シングル/.test(a[3])?"カード":a[3].toUpperCase():""),condition:n.match(/シュリンク(あり|なし)/)?.[1]||"",price:r&&
/\d[.,]+\d/.test(n)?"":d.replace(/円$/,""),fee:o("費用")?.replace(/円$/,"")||"",cardSet:o("型番")||"",multiple:i.length>1}}function zt(e){let{kind:t,date:r,product:n,store:s,
category:o,condition:i,quantity:a,price:c,fee:l,cardSet:p,separate:h}=Object.fromEntries(Object.entries({store:"",cardSet:"",condition:"",price:"",fee:"",separate:"",...e}).map(([w,
m])=>[w,Ct(m)]));if(!Pe.includes(t)||t==="注文"||!$e.includes(o)||!je.includes(i)||!n||n.length>(e.pickup?200:160)||s.length>(e.pickup?120:100)||p.length>80||h.length>80||!/^[1-9]\d{0,3}$/.
test(a)||!/^20\d\d-\d\d-\d\d$/.test(r)||![l,c].every(w=>/^\d{0,9}$/.test(w))||o==="BOX"&&i==="良品")throw new TypeError("invalid input");let d=t==="売却"?"sale":t==="開封"?o===
"BOX"?"open-box":"open-packs":t==="シュリンク除去"?"remove-shrink":"purchase";if(d==="sale"&&(!s||!Number(c))||t==="開封"&&o==="カード"||d==="remove-shrink"&&o!=="BOX")
throw new TypeError("invalid input");let f=Ct(e.pickup);if(f&&(t!=="受取"||!/^livepocket-[a-f0-9]{64}$/.test(f)||h))throw new TypeError("invalid pickup");let b={requestId:"mobile\
:"+Qr(f?["pickup",f]:[d,r,te(s),te(n),o,Number(a),te(h)]),type:d,date:r,product:n,store:s,category:o,condition:i,quantity:Number(a)};return f&&(b.pickupId=f),h&&(b.separateReport=!0),
o==="カード"&&p&&(b.cardSet=p),d==="purchase"&&Object.assign(b,c?{unitCost:Number(c)}:{costUnknown:!0}),d==="sale"&&Object.assign(b,{unitPrice:Number(c),fee:l?Number(l):null}),b}function ze(e,t={},r="",n=""){let s=(i,a,c="text",l=!1)=>"<label>"+a+'<input name="'+i+'" type="'+c+'" value="'+Tt(t[i]??(i==="date"?e:""))+'" '+(l?"required ":"")+(c==="number"?'i\
nputmode="numeric" min="0"':"")+"></label>",o=(i,a,c)=>"<label>"+a+'<select name="'+i+'">'+c.map(l=>'<option value="'+l+'"'+(t[i]===l?" selected":"")+">"+(l||"指定なし")+"</opt\
ion>").join("")+"</select></label>";return`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>取引の報告 · Toreca Vault</title><style>
body{margin:auto;padding:20px;max-width:480px;background:#0b1220;color:#eef5fa;font:16px/1.6 sans-serif}
a,strong{color:#7be0c3}form{background:#142238;padding:16px;border-radius:18px;margin:16px 0}
input,select,textarea,button{display:block;width:100%;box-sizing:border-box;background:#0b1220;color:white;border:1px solid #42566c;border-radius:9px;padding:12px;font-size:16px;ma\
rgin:4px 0 14px}
button{background:#80e3c6;color:#0b1220;font-weight:bold;margin:16px 0 0}small{color:#bfd0dc}
</style><a href="/app">← 資産</a>　<a href="/app#history">取引履歴</a><h2>取引の報告</h2>
<strong role="status">${Tt(r)}</strong>
${n?'<form method="post" action="/app/report"><input type="hidden" name="receipt" value="'+Tt(n)+'"><button name="action" value="status">反映状況を確認</button></form>':""}
${t.pickup?"<p>LivePocket 受取 · "+Tt(t.pickup.slice(-6))+'　<a href="/app/report">通常の報告に戻る</a></p>':`
<label>レシート写真（端末内で読み取り）<input id="receipt-photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
<small id="receipt-status" aria-live="polite">写真は送信されません。読み取った文字は送信前に編集できます。</small>
<script defer src="/app/receipt/tesseract.min.js"></script><script defer src="/app/receipt/reader.js"></script>
<form method="post" action="/app/report"><input type="hidden" id="from-photo" name="fromPhoto" value=""><label>短文・レシートの文字（1商品ずつ）<textarea rows="3" name="text" maxlength="2000" requ\
ired placeholder="購入 商品A 2BOX 各5500円"></textarea></label>
<button name="action" value="preview">入力欄に反映</button></form>`}
<form method="post" action="/app/report">
${t.pickup?'<input type="hidden" name="pickup" value="'+Tt(t.pickup)+'">':""}
<small>内容を確認してください。注文は在庫に入りません。金額不明は空欄、費用なしは0円です。</small>
${o("kind","報告内容",t.pickup?["受取"]:["",...Pe])}${s("date","取引日","date",!0)}${s("product","商品名","text",!0)}
${o("category","分類",["",...$e])}${s("quantity","数量","number",!0)}${o("condition","状態・シュリンク",je)}
${s("cardSet","カード型番")}${s("store","店舗・売却先")}${s("price","購入・売却の単価（円）","number")}${s("fee","売却費用の合計（円）","number")}
${t.pickup?"":`<small>同じ日・同じ店で同じ商品を同数、別に取引した時だけ入力してください。再送時は同じ番号を使います。</small>
${s("separate","別取引の識別番号")}`}<button name="action" value="submit">内容を確認して送信</button></form></html>`}var Re=/(当選|ご当選|落選|残念|抽選結果)/,Me=/(抽選申込完了|抽選申込み受付完了|申込受付完了|申込み受付完了|申し込み受付完了|抽選販売応募完了|応募完了|申込みが完了|申込完了|申込み完了|申込み受付が完了|お申込み受付が完了|抽選販売へのお申込み受付)/,
tn=/(?:抽選申込完了|申込受付完了|抽選販売応募完了|応募完了|申込完了|申込み完了|申込み受付が完了|お申込み受付が完了|抽選販売へのお申込み受付)/,
en=/(ポケモン|ポケカ|ONE ?PIECE|ワンピース|ドラゴンボール|ウマ娘|遊戯王|YU[- ]?GI[- ]?OH|遊戯王OCG|UNION ?ARENA|ユニオンアリーナ)/i;function Ke({
subject:e="",text:t="",resultOnly:r=!1}={}){let n=String(e),s=String(t),o=(n+`
`+s).normalize("NFKC"),i=Re.test(n),a=tn.test(n)||Me.test(n)||Me.test(n+`
`+s)&&!Re.test(n);return en.test(o)?r&&!i?{kind:"ignore",reason:"not-result"}:i?{kind:"result"}:a?{kind:"application"}:{kind:"ignore",reason:"not-lottery-mail"}:{kind:"ignore",reason:"\
not-card-related"}}var rn=e=>Z("sha256").update(e).digest("hex"),Ue=/トレカ|トレーディングカード|ポケモンカード|ポケカ|ONE ?PIECE.*カード|ワンピース.*カード|遊戯王|ユニオンアリーナ|UNION ?ARENA|ドラゴンボール.*カード|デュエル・?マスターズ|ヴァイスシュヴァルツ/i;
function ht(e,t){let r=new RegExp("^[・●■◆* ]*(?:"+t+")[ ]*:[ ]*(.*)$","i"),n=[...new Set(e.map(s=>s.match(r)?.[1]?.trim()).filter(Boolean))];if(n.length>1)throw Error("conf\
lict");return n[0]||""}function ee(e){if(!e)return[];let t=[...e.matchAll(/(?:(20\d\d)[年\/.\-])?(\d{1,2})[月\/.\-](\d{1,2})日?/g)];if(!t.length&&/未定|後日/.test(e))return[];
if(!t.length||!t[0][1]||t.length>2)throw Error("date");let r=t.map(([,n,s,o])=>[n||t[0][1],s.padStart(2,"0"),o.padStart(2,"0")].join("-"));if(r[0]>r[r.length-1]||r.some(n=>!Number.
isFinite(Date.parse(n))||new Date(n).toISOString().slice(0,10)!==n))throw Error("date");return r}function _e({text:e,subject:t,domain:r,internalDate:n,authenticated:s}){let o=e.normalize(
"NFKC").replace(/\r/g,"");if(t=t.normalize("NFKC"),!Ue.test(t+`
`+o)||!/(抽選|当選|当落|落選|応募完了|申込完了|ご用意できません)/.test(t+`
`+o))return{ignore:!0};let i=o.split(`
`).map(h=>h.trim()),c=Ke({subject:t,text:o}).kind==="application"||/応募(?:を受け付けました|が完了しました)|申込(?:み)?受付完了/.test(o),l=/落選(?:となりました|しました|いたしました)|ご用意できませんでした/.
test(o),p=/当選(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(o);if(!c&&!p&&!l&&/抽選販売(?:開始|のお知らせ)|応募受付中|応募はこちら|キャンペーン開催/.
test(t))return{ignore:!0};if(!s)return{};try{let h=ht(i,"応募(?:受付)?(?:番号|ID)|お?申(?:し)?込(?:み)?(?:受付)?(?:番号|ID)|エントリー(?:番号|ID)|抽選受付番号"),
d=ht(i,"商品名|対象商品|抽選商品|応募商品|お申込み商品"),f=ht(i,"店舗名|応募店舗|販売店|ショップ名|ストア名|受取店舗|お受け取り店舗|受け取り店舗"),
v=ht(i,"抽選結果|当落|結果");if(!/^[A-Za-z0-9][A-Za-z0-9._-]{2,79}$/.test(h)||!Ue.test(d)||!f||d.length>200||f.length>120||v&&!["当選","落選"].includes(v)||!/^\d{12,14}$/.
test(String(n)))return{};let b=p||v==="当選",w=l||v==="落選";if(b&&w||!b&&!w&&!c||(b||w)&&c&&!v)return{};let m=new Date(Number(n)+324e5).toISOString().slice(0,10),g=ee(ht(i,"結果\
発表日?|抽選結果発表(?:予定)?日?|当選発表(?:予定)?日?|発表期間")),y=ee(ht(i,"受取期限日?|受け取り期限日?|受取期間|受け取り期間")),k=ee(
ht(i,"購入期限日?|購入期間|支払期限")),T={livePocketKey:"lottery:v1:"+rn(JSON.stringify(["retailer-v1",r,h])),title:d,store:f,...y.length?{receiveDeadline:y.at(-1)}:{},
...k.length?{purchaseDeadline:k.at(-1)}:{}};return b||w?Object.assign(T,{type:"lottery-result-exact",status:b?"当選":"落選",resultDate:m}):Object.assign(T,{type:"lottery",status:"\
応募済",applicationDate:m,resultDate:g[0]||"",resultDateEnd:g[1]||""}),{draft:{command:T},retailer:!0,announce:g}}catch{return{}}}var nn=new Set(["application","result","receipt"]),on=120,sn=200;function Fe(e){return typeof e=="string"?e.normalize("NFKC").trim():""}function Xe(e){return/[\u0000-\u001f\u007f]/.
test(e)}function Ye(e={},t){let{kind:r,retailerKey:n,applicationId:s}=e;if(!nn.has(r))throw new TypeError("lottery event kind is invalid");let o=Fe(n).toLocaleLowerCase("ja").replace(
/\s+/g," "),i=Fe(s);if(!o||!i)return{status:"review",reasonCode:"lottery-identity-incomplete"};if(o.length>on||i.length>sn||Xe(o)||Xe(i))return{status:"review",reasonCode:"lottery-\
identity-invalid"};let a=JSON.stringify(["toreca-vault-lottery-event",1,r,o,i]);return{status:"ready",businessEventKey:`lottery:v1:${t(a)}`}}function re(e){return Ye(e,t=>Z("sha256").update(t).digest("hex"))}var Ve=/^20\d{2}-\d{2}-\d{2}$/,an=/ポケカ|ポケモンカード|ワンピース|ONE ?PIECE|ドラゴンボール|ユニオンアリーナ|UNION ?ARENA|遊戯王/i,cn=/^\[LivePocket\](抽選申込完了|抽選結果)のお知らせ\s*\((\d{8,16})\)$/,
ln=/^noreply@livepocket\.jp$/i;function xt(e,t){let r=[...new Set([...e.matchAll(t)].map(n=>n[1].trim()))];return r.length===1?r[0]:""}function ne(e){let t=[...e.matchAll(/(?:(20\d{2})[年/.-]\s*)?(\d{1,2})[月/.-]\s*(\d{1,2})(?:日|\b)/g)],
r=0,n=[];for(let[,s,o,i]of t){if(s&&(r=Number(s)),!r)return null;let a=`${r}-${o.padStart(2,"0")}-${i.padStart(2,"0")}`,c=new Date(a+"T00:00:00Z");if(!Ve.test(a)||!Number.isFinite(
+c)||c.toISOString().slice(0,10)!==a)return null;n.push(a)}return n.length>2||n[1]<n[0]?null:n}function He({from:e="",authenticated:t=!1,internalDate:r,subject:n="",text:s=""}={}){
if(t!==!0||!ln.test(e)||typeof n!="string"||typeof s!="string"||R.byteLength(s,"utf8")>512*1024)return null;let o=cn.exec(n.normalize("NFKC").trim());if(!o)return null;let i=s.normalize(
"NFKC").replace(/\r/g,""),a=xt(i,/^イベント名\s*:\s*([^\n]+)$/gm);if(!an.test(a))return null;let c=o[1]==="抽選結果"?"result":"application",l={kind:c},p=xt(i,/^申込番号\s*:\s*(\d{8,16})\s*$/gm),
h=xt(i,/^会場\s*:\s*([^\n]+)$/gm).replace(/\s*\([^()]*[都道府県]\)\s*$/,"").trim(),d=h;if(/\(全国各地\)$/.test(h)){let O=new Set;for(let L of i.split(`
`)){let C=L.trim().match(/^(?:チケット名:\s*)?【([^【】]{1,90}店)】/)?.[1]||L.trim().match(/^(?:チケット名:\s*)?([^:【】]{1,90}店)\s*:\s*[¥￥]\s*\d/)?.[1];if(C)
O.add(C);else{let P=L.trim().match(/^チケット名:[ \t]*([^:【】店]{1,89}店)$/)?.[1]||L.trim().match(/^(?:チケット名:[ \t]*)?([^:【】店]{1,89}店)[ \t]+ポケモンカード[^店\n]*$/)?.[1];
P&&!/各店$|全店$|[、,\/・]|または|いずれか/.test(P)&&O.add(P)}}let A=h.split(/[ (]/)[0],[D]=O;O.size===1?d=D.startsWith(A)?D:A+" "+D:d=""}let f=a.replace(/^【[^】]+】\s*/,
"").replace(/^(?:ポケカ|ポケモンカード)?\s*抽選(?:販売)?\s*[(「](.*)[)」]$/,"$1").trim(),v={classification:l,identity:{status:"review",reasonCode:"livepocket-eviden\
ce-incomplete"}},b=/^\d{12,14}$/.test(String(r))?Number(r):NaN;if(!p||o[2]!==p||!f||f.length>200||!d||d.length>120||!Number.isSafeInteger(b))return v;let w=new Date(b+9*36e5).toISOString().
slice(0,10);if(!Ve.test(w))return v;let m={retailerKey:"livepocket",applicationId:p},g={...re({kind:c,...m}),businessEventIdentity:m},y=re({kind:"application",...m}).businessEventKey,
k=ne(xt(i,/^イベント開催日\s*:\s*([^\n]+)$/gm));if(!k)return v;let E=k.length?{saleStart:k[0],saleEnd:k.at(-1)}:{},T={};for(let[O,A]of[["receiveDeadline",/^(?:受取|受け取り|引換)期限[ \t]*:[ \t]*([^\n]+)$/gm],
["purchaseDeadline",/^購入期限[ \t]*:[ \t]*([^\n]+)$/gm]]){let D=ne(xt(i,A));D?.length&&(T[O]=D.at(-1))}let I;if(c==="application"){let O=xt(i,/^当選発表予定日\s*:\s*([^\n]+)$/gm),
A=w.slice(0,4),D=/^\d{1,2}[月/.-]\s*\d{1,2}/.test(O),L=D&&E.saleStart?.startsWith(A+"-"),C=D&&!L?[]:ne(L?A+"/"+O:O);L&&C&&(C[0]<w||C.at(-1)>E.saleStart)&&(C=[]);let P=/^(?:\d{1,2}月(?:上|中|下)旬|\d{1,2}[月/]\d{1,2}(?:日)?(?:[~〜]\d{1,2}[月/]\d{1,2}日?)?)$/.
test(O)?O:"";if(!C&&/20\d{2}[年/.-]/.test(O))return v;C??(C=[]),I={type:"lottery",title:f,store:d,status:"応募済",applicationDate:w,livePocketKey:y,...T,...E,...!C.length&&P?{announcementHint:P}:
{},...C.length?{resultDate:C[0],...C[1]?{resultDateEnd:C[1]}:/(?:[〜~～]|以降)/.test(O)?{resultDateOpenEnded:"yes"}:{}}:{}}}else{let O=/落選(?:となりました|しました|のお知らせ)/.
test(i),A=/(?:ご?当選)(?:となりました|されました|しました|いたしました|おめでとうございます)/.test(i);if(O===A)return v;I={type:"lottery-result-ex\
act",title:f,store:d,status:O?"落選":"当選",resultDate:w,livePocketKey:y,...T,...E}}return{classification:l,identity:g,draft:{command:I,businessEventIdentity:m}}}var un=e=>Z("sha256").update(e).digest("hex"),pn='newer_than:30d {from:noreply@livepocket.jp subject:抽選 subject:応募完了 subject:当選 subject:落選 subject:申込完了 subject:当落 subject:ご用意できませんで\
した subject:抽選申込み} {ポケモンカード ポケカ トレカ 遊戯王 ワンピース ONEPIECE "ONE PIECE" ユニオンアリーナ ドラゴンボール デュエルマスターズ ヴァイスシュヴァルツ from:noreply@livepocket.jp}',
We="hourlyLivePocket_",Je=()=>ScriptApp.getProjectTriggers().filter(e=>e.getHandlerFunction()===We);function Ge(e,t=0){if(!e||t>8||e.filename||e.body?.attachmentId)return"";if(e.mimeType===
"text/plain"&&e.body?.data&&e.body.data.length<72e4){let r=e.body.data,n=typeof r=="string"?Utilities.base64DecodeWebSafe(r):Array.from(r);return Utilities.newBlob(n).getDataAsString(
"UTF-8")}return/^multipart\//.test(e.mimeType)?(e.parts||[]).slice(0,32).map(r=>Ge(r,t+1)).filter(Boolean).join(`
`):""}function dn(e){let t=l=>String(e.payload?.headers?.find(p=>p.name.toLowerCase()===l)?.value||"").trim(),r=t("from").match(/^(?:[^<>]*<)?([^\s<>@]+@([a-z0-9.-]+))>?$/i),n=r?.[1]?.
toLowerCase(),s=r?.[2]?.toLowerCase(),o=t("authentication-results"),i=o.match(/(?:^|[;\s])dmarc=pass\b[^;]*\bheader\.from=([a-z0-9.-]+)(?=\s|;|$)/i)?.[1]?.toLowerCase(),c={authenticated:/^mx\.google\.com\s*;/i.
test(o)&&!!s&&i===s,from:n,domain:s,internalDate:e.internalDate,subject:t("subject"),text:Ge(e.payload)};return n==="noreply@livepocket.jp"?/抽選申込完了|抽選結果/.test(c.
subject)?He(c)||{}:{ignore:!0}:s==="livepocket.jp"?{}:_e(c)}function Ze(e,t=()=>{}){let r=e,n=new Map(e.automation.livePocketSeen||[]),s=e.automation.mailReviews||[],o=new Set(s.filter(
d=>d.domain==="livepocket.jp"&&n.get(d.key)==="review").map(d=>d.key)),i=Date.now(),a,c=!1,l=0,p=0,h=0;do{t("検索");let d=Gmail.Users.Messages.list("me",{q:pn,maxResults:100,...a?
{pageToken:a}:{}});for(let{id:f}of d.messages||[]){let v=un(f);if(n.has(v)&&!o.delete(v))continue;if(p>=40||Date.now()-i>35e3){c=!0;break}t("取得");let b=Gmail.Users.Messages.get(
"me",f,{format:"full",fields:"id,internalDate,payload"});if(b.id!==f)throw Error("message mismatch");p++;let w=()=>{n.set(v,"review-v2");let k=Number(b.internalDate),E=Number.isFinite(
k)?new Date(k+324e5).toISOString().slice(0,10):"",T=String(b.payload?.headers?.find(I=>I.name.toLowerCase()==="from")?.value||"").match(/@([a-z0-9.-]{3,90})>?$/i)?.[1]||"送信元未確認";
s.some(I=>I.key===v)||s.push({key:v,date:E,domain:T})};t("解析");let m=dn(b);if(m.ignore){n.set(v,"ignore");continue}let g=m.draft;if(!g){w();continue}let y={...g.command,requestId:"\
mail:"+v};try{t("照合");let k=St(r,y);if(!k.duplicate&&(r=k.state,l++,m.retailer)){let E=r.lotteries.find(T=>T.id===k.lotteryIds[0]);E.mailProvider="retailer",m.announce.length&&
!E.resultDate&&(E.resultDate=m.announce[0],E.resultDateEnd=m.announce[1]||"")}n.set(v,"ok")}catch(k){if(k instanceof TypeError||k.reasonCode||/ambiguous/.test(k.message))w();else throw k}}
a=d.nextPageToken}while(!c&&a&&++h<10);return a&&(c=!0),p&&(r.automation.livePocketSeen=[...n].slice(-1500),r.automation.mailReviews=s.filter(d=>!["ok","ignore"].includes(n.get(d.key))).
slice(-150)),{state:r,checked:p,added:l,remaining:c,review:r.automation.mailReviews?.length||0}}function Qe(){return Je().length||ScriptApp.newTrigger(We).timeBased().everyHours(1).
create(),Je().length}var qt=e=>Z("sha256").update(e).digest("hex"),At=()=>new Date(Date.now()+324e5).toISOString().slice(0,10),Lt="vault3:";function st(e,t=e.getProperty(Lt+"head")){if(!t)return Ht();if(![
"a","b"].includes(t))throw Error("pointer");let r=Lt+t,{n,sum:s}=JSON.parse(e.getProperty(r));if(!Number.isInteger(n)||n<1||n>28)throw Error("chunks");let o=e.getProperties(),i=Array.
from({length:n},(c,l)=>o[r+l]).join("");if(qt(i)!==s)throw Error("checksum");let a=JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(i),"application/gzip")).getDataAsString(
"UTF-8"));return dt(a),a}function ot(e,t){dt(t);let r=Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(t),"application/json")).getBytes()),n=r.match(/.{1,7900}/g);
if(n.length>28)throw Error("capacity");let s=e.getProperty(Lt+"head")==="a"?"b":"a",o=Lt+s;if(e.setProperties({[o]:JSON.stringify({n:n.length,sum:qt(r)}),...Object.fromEntries(n.map(
(i,a)=>[o+a,i]))}),st(e,s).revision!==t.revision)throw Error("verify");return e.setProperty(Lt+"head",s),st(e)}var er=e=>String(e??"").normalize("NFKC").trim(),Q=e=>er(e).replaceAll(
"&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");function fn(e){let t=e.automation.pending||[];return t.length?'<section class="panel"><h2>受取・確認待\
ち（'+t.length+"）</h2>"+t.map(({id:r,form:n})=>"<p>"+Q(n.date)+" · "+Q(n.kind)+"<br><strong>"+Q(n.product)+"</strong> "+Q(n.quantity)+(n.category==="カード"?"枚":Q(n.category))+
" · "+Q(n.store)+'</p><button class="btn" data-resume="'+r+'">'+(n.kind==="注文"?"受取を報告":"内容を確認")+'</button> <button class="btn" data-dismiss="'+r+'">一覧から外す<\
/button>').join("")+"</section>":""}function tr(e,t,r,n){var c;let s=r.kind==="注文",o=qt((s?"order":"review")+n.requestId),i=(c=t.automation).pending??(c.pending=[]);if(i.some(l=>l.
id===o)||t.transactions.some(l=>l.pendingId===o))return M(t,{},"同じ報告は受付済みです。追加していません。");let a=["kind","date","product","store","quantity",
"category","price","fee","condition","separate","cardSet"];return i.push({id:o,form:Object.fromEntries(a.map(l=>[l,er(r[l])]))}),M(ot(e,t),{},s?"注文だけでは在庫は増えません。受取待ちに保存しました。":
"在庫不足または対象が曖昧です。確認待ちに保存しました。")}var rr=e=>qt(JSON.stringify(e.map(t=>t.key)));function M(e,t={},r=""){let n=PropertiesService.getUserProperties(),
s=JSON.parse(n.getProperty("mailStatus")||"{}"),o=s.error?"確認に失敗しました。再確認してください。":s.at?"最終確認 "+s.at+" · 要確認 "+(e.automation.mailReviews||
[]).length+"件"+(s.remaining?" · 続きあり":""):"未接続",i=n.getProperty("hourly")==="yes",a=e.automation.mailReviews||[],c=a.length?"<details><summary>メール要確認 "+
a.length+'件</summary><button class="btn" id="review-all" aria-expanded="false" aria-controls="review-confirm">すべて確認済みにする（'+a.length+'件）</button><div id="rev\
iew-confirm" hidden>この一覧から外します。Gmailの既読状態・予定・在庫は変わりません。<div><button class="btn" id="review-cancel">キャンセル</button> <button class="btn" data-batch="'+
rr(a)+'">'+a.length+"件を確認済みにする</button></div></div>予定には未反映です。Gmailでご確認ください。"+a.map(h=>"<p>"+Q(h.date)+" · "+Q(h.domain)+' <\
button class="btn" data-checked="'+Q(h.key)+'">確認済みにする</button></p>').join("")+"</details>":"",l='<div class="warning" id="mail">抽選メール · '+(i?"1時間ごと":
"自動確認オフ")+"<br>"+o+'<br><button id="sync" class="btn">'+(i?"今すぐ確認":"自動取込を開始")+"</button>"+c+"</div>";return{html:Ie(e,e.revision,String(t.month||
""),new Date,String(t.type||"all"),"",{reporting:!0,selectedDate:String(t.date||"")}).replace("STAGING · ","").replace('<main id="top">','<main id="top">'+l+fn(e)).replace("Toreca\
 Vault · ステージング","Toreca Vault").replace(/<div class="warning">.*?<\/div>/,'<div class="warning">本人限定 · この台帳の登録分のみ集計しています。旧版のデータは含みません。</div>'),
message:r,view:["inventory","calendar","history"].includes(t.view)?t.view:"top",focus:!!t.date}}function it(e={},t=""){let r=ze(At(),e,t).replace(/<script[^>]*><\/script>/g,"").replace(
"端末内で読み取り","端末内で確認").replace("写真は送信されません。読み取った文字は送信前に編集できます。","写真は端末内だけで表示します。文字認識非対応の機種では商品\
・金額を入力してください。");return{html:e.pendingId?r.replace("<small>内容を確認",'<input type="hidden" name="pendingId" value="'+Q(e.pendingId)+'"><small>内容を確認'):
r,view:"report"}}function gn(){return HtmlService.createHtmlOutput(`<!doctype html><html lang="ja" style="background:#0b1220;color-scheme:dark"><head><meta charset="utf-8"><style i\
d="theme"></style></head><body style="background:#0b1220;color:#eef5fa"><div id="notice" role="status" style="padding:12px;text-align:center;color:#80e3c6">Toreca Vault を読み込み中…</di\
v><div id="screen"></div><script>const $=s=>document.querySelector(s);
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
</script></body></html>`).setTitle("Toreca Vault").addMetaTag("viewport","width=device-width, initial-scale=1")}function hn(e){let t="selfcheck",r=Utilities.getUuid();if(e.setProperty(
t,r),e.getProperty(t)!==r)throw Error("storage");e.deleteProperty(t);let n=Ht(),s={kind:"購入",product:"動作確認用BOX",store:"架空店",date:At(),category:"BOX",quantity:"2",
condition:"あり",price:"1000"};for(let c of[s,{...s,kind:"売却",quantity:"1",price:"2300",fee:"100"}])for(let l=0;l<2;l++)n=St(n,zt(c)).state;let o=PropertiesService.getUserProperties(),
i={getProperty:c=>o.getProperty("test:"+c),getProperties:()=>Object.fromEntries(Object.entries(o.getProperties()).filter(([c])=>c.startsWith("test:")).map(([c,l])=>[c.slice(5),l])),
setProperty:(c,l)=>o.setProperty("test:"+c,l),setProperties:c=>o.setProperties(Object.fromEntries(Object.entries(c).map(([l,p])=>["test:"+l,p])))};ot(i,n);let a=st(i);if(a.transactions.
length!==2||a.inventoryLots[0].quantity!==1||a.transactions[1].total!==2300||a.transactions[1].acquisitionCost!==1e3||a.transactions[1].fee!==100)throw Error("test");return"隔離テスト成功\
 · 購入1件・売却1件・残り1BOX・売上2,300円・利益1,200円。台帳への追加なし。"}function yn(e){if(!e||JSON.stringify(e).length>8e3)throw Error("invalid");
let{action:t,form:r={},options:n={}}=e;if(t==="preview"){let o=Be(r.text,At(),r.fromPhoto==="yes");return it(o,o.multiple?"商品を1つずつ入力してください。":"入力欄をご確認く\
ださい。まだ登録していません。")}if(t==="sync"){let o=PropertiesService.getUserProperties(),i=nr(!0);return M(st(o),{view:"calendar"},i)}let s=LockService.getUserLock();
s.waitLock(1e4);try{let o=PropertiesService.getUserProperties(),i=st(o);if(t==="checkedAll"){let d=i.automation.mailReviews||[];return d.length?n.token!==rr(d)?M(i,{},"一覧が更新されたため変更\
していません。もう一度ご確認ください。"):(i.automation.mailReviews=[],M(ot(o,i),{},d.length+"件を確認済みにしました。Gmail・予定・在庫は変更していません。")):
M(i,{},"要確認のメールはありません。")}if(t==="checked")return i.automation.mailReviews=(i.automation.mailReviews||[]).filter(d=>d.key!==n.id),M(ot(o,i),{},"確認済みにしました\
。在庫と予定は変更していません。");if(t==="check")return M(i,{},hn(o));let a=i.automation.pending||[],c=a.find(d=>d.id===(t==="submit"?r.pendingId:n.id));if(t==="re\
sume"||t==="dismiss"||t==="submit"&&r.pendingId){if(!c)return M(i,{},"すでに処理された報告です。履歴をご確認ください。");if(t==="dismiss")return i.automation.
pending=a.filter(f=>f.id!==c.id),M(ot(o,i),{},"待ち一覧から外しました。取引履歴と在庫は変更していません。");let d=c.form.kind==="注文";if(t==="resume")
return it({...c.form,pendingId:c.id,...d?{kind:"受取",date:At()}:{}},d?"実際の受取日、数量、金額を確認してください。":"対象の在庫と数量をご確認ください。");
if(r.kind!==(d?"受取":c.form.kind))return M(i,{},"取引の種類をご確認ください。")}if(t==="report"){if(!n.pickup)return it();let d=i.lotteries.filter(f=>f.id===n.pickup&&
f.source==="livepocket"&&f.status==="当選"&&f.receiptStatus==="未受取");return d.length!==1?M(i,{view:"calendar"},"未受取の当選が見つかりません。"):it({kind:"受取",
store:d[0].store,product:d[0].title,pickup:d[0].id},"実際に受け取った日に送信してください。")}if(t!=="submit")return M(i,n);if(r.date>At())return it(r,"未来の日付は登録で\
きません。");let l,p;try{if(r.kind==="注文"){let w=zt({...r,kind:"購入"});if(!/^20\d\d-\d\d-\d\d$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||new Date(r.date).toISOString().
slice(0,10)!==r.date)throw new TypeError;return tr(o,i,r,w)}p=zt(r);let d=p.requestId,f=qt(JSON.stringify(p)),v=i.transactions.find(w=>w.requestId===d);if(v)return M(i,{view:"histo\
ry"},v.reportDigest===f?"反映済みです。重複登録していません。":"同じ取引番号で内容が異なるため、追加していません。別取引の場合のみ識別番号を指定してください。");
if(l=St(i,p),l.duplicate)return M(i,{view:"history"},"処理済みです。");let b=l.state.transactions.find(w=>w.requestId===d);b.reportDigest=f,c&&(b.pendingId=c.id,l.state.automation.
pending=a.filter(w=>w.id!==c.id))}catch(d){if(d.message==="capacity")throw d;return!c&&p&&["sale","open-box","open-packs","remove-shrink"].includes(p.type)&&/insufficient|not found|ambiguous|absent/i.
test(d.message)&&!d.reasonCode?tr(o,i,r,p):d.reasonCode==="report-match"?it(r,"同じ取引の候補があります。別件に限り識別番号を入力してください。"):d.
reasonCode==="pickup-match"?it(r,"商品・店舗・受取日と当選内容をご確認ください。"):it(r,d instanceof TypeError?"分類・数量・日付を確認してください。売却には売却先と単価が必要です。":
"確認待ちです。在庫数、商品名、店舗、状態をご確認ください。未登録です。")}let h=ot(o,l.state);if(h.transactions.filter(d=>d.requestId===p.requestId).
length!==1)throw Error("receipt");return M(h,{view:"history"},"履歴への反映を1件確認しました。")}finally{s.releaseLock()}}function nr(e=!1){let t=PropertiesService.getUserProperties(),
r=LockService.getUserLock();if(!r.tryLock(8e3))return"処理中です。少し待って再確認してください。";let n="読込";try{let s=st(t),{state:o,checked:i,added:a,remaining:c,
review:l}=Ze(s,d=>{n=d});n="保存";let p=i?ot(t,o):st(t);if(p.revision!==o.revision||p.transactions.length!==s.transactions.length||p.inventoryLots.length!==s.inventoryLots.length)
throw Error("verify");if(e){if(n="定期設定",Qe()!==1)throw Error("trigger");t.setProperty("hourly","yes")}let h={at:new Date(Date.now()+324e5).toISOString().slice(0,16).replace(
"T"," "),checked:i,added:a,review:l,remaining:c,count:p.lotteries.length};return t.setProperty("mailStatus",JSON.stringify(h)),"メール確認 "+i+"件・反映 "+a+"件・確認待ち "+
l+"件・予定 "+p.lotteries.length+"件"}catch(s){let o=String(s?.message||""),i=[[/has not been used|not enabled|disabled|accessNotConfigured/i,"API未有効"],[/insufficient|permission|authorization|scope|access denied/i,
"権限"],[/quota|rate limit|too many/i,"回数制限"],[/capacity|too large/i,"容量"],[/decode|byte|base64/i,"本文形式"],[/not a function/i,"実行形式"],[/parameter|arguments|invalid/i,
"引数"],[/not defined/i,"未定義"],[/trigger/i,"実行数"],[/verify|checksum/i,"保存照合"]].find(([a])=>a.test(o))?.[1]||"未分類";return t.setProperty("mailStatus",JSON.
stringify({error:!0,stage:n,code:i})),"メールの同期を完了できませんでした。"+n+" · "+i}finally{r.releaseLock()}}return br(mn);})();

function doGet(){return Vault_.home()}
function vaultRequest(data){return Vault_.request(data)}
function hourlyLivePocket_(){Vault_.sync(false)}
