const $=s=>document.querySelector(s);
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
  `
  [hidden]{display:none!important}
  html{background:#0b1220;color-scheme:dark;scroll-behavior:auto}
  #notice.loading{position:fixed;top:0;left:0;right:0;z-index:10;background:#142238;pointer-events:none}
  header{padding:16px 16px 4px;gap:8px;flex-wrap:wrap}
  .brand{font-size:clamp(15px,4.6vw,20px);gap:8px;white-space:nowrap;letter-spacing:-.03em}
  .brand-mark{padding:0;display:grid;place-items:center;width:40px;height:40px;border-radius:12px}
  header .tag{flex:none;margin-left:auto;padding:0;border:0;letter-spacing:normal}
  .tag a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 13px;font-size:14px;white-space:nowrap;color:#0b1220;background:#80e3c6;border-radius:12px;font-weight:bold}
  @media(max-width:340px){header{padding-inline:12px}.brand{gap:6px}.brand-mark{width:34px;height:34px}.tag a{font-size:13px;padding-inline:10px}}
  .finance summary{padding:13px 0;cursor:pointer;color:#80e3c6}
  .finance article{padding:12px 0;border-top:1px solid #345866;overflow-wrap:anywhere}
  .finance small,.finance label{display:block;color:#b6c7db}
  .finance select,.finance textarea,.finance input{max-width:100%;box-sizing:border-box;display:block;width:100%;font-size:16px;background:#101e30;color:white;border:1px solid #537085;padding:9px;border-radius:9px;margin:6px 0}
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
  .bottom a[aria-current]{color:#80e3c6} #screen img{width:100%} #notice:empty{display:none} .btn{border:none;cursor:pointer}`;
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
    a.href=URL.createObjectURL(new Blob(['\uFEFF',e.target.nextElementSibling.value.replace(/\r?\n/g,'\r\n')],{type:'text/csv;charset=utf-8'}));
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
    $('textarea').value=hits.map(h=>h.rawValue).join('\n');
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
      detail.innerHTML='<b>'+dates[i]+(!b&&a?' · '+a[5]+'/'+a[6]+'点':'')+'</b><br>'+names.map((n,j)=>'<span style="color:'+colors[j]+'">● </span>'+n+'　'+money(rows[i][j])).join('<br>');
    };
    if(b){
      const i=rows.map(r=>r.slice(0,3).some(Number.isFinite)).lastIndexOf(true);
      if(i>=0)slider.value=i;
    }
    slider.oninput();
    const values=rows.flatMap(r=>b?r.slice(0,3):[r[5]]).filter(Number.isFinite);
    const best=r=>b?Math.max(...(r||[]).slice(0,3))||null:r?.[5];
    const last=best(rows.at(-1)),peak=Math.max(...values);
    const diff=i=>{const a=info.days[new Date(Date.parse(info.date)-day*i).toISOString().slice(0,10)],v=a?.[0],p=b?Math.max(...(a?.[1][b.k]||[]))||null:v&&v[5]?(v[0]||0)+(v[1]||0):null;return last==null||!Number.isFinite(p)?'—':money(last-p)};
    chart.querySelector('p').textContent=(values.length?'期間最高 '+money(peak)+' · 最安 '+money(Math.min(...values))+' · 最高から '+(last!=null&&peak?((last/peak-1)*100).toFixed(1)+'%':'—'):'この期間の価格記録なし')+
      ' ／ 前日比 '+diff(1)+' · 前週比 '+diff(7)+(b?' ／ 現在の含み益 '+money(b.best&&cost!=null?b.best*b.n-b.cost:null):'');
    form.hidden=!b;
    if(b){form.elements.namedItem('key').value=b.k;form.elements.namedItem('value').value=info.targets[b.k]||''}
  }
  item.onchange=range.onchange=draw;draw();
  for(const input of document.querySelectorAll('[data-sum]'))input.oninput=()=>{
    input.parentElement.nextElementSibling.textContent=input.validity.valid?'差引 '+money(+input.dataset.sum-Number(input.value)):'0以上の整数で入力してください';
  };
}
