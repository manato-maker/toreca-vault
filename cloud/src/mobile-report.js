import { createHash } from 'node:crypto';
import { applyChatCommand } from './v2-command.js';

const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const clean = value => String(value ?? '').normalize('NFKC').trim();
const key = value => clean(value).toLowerCase().replace(/\s+/g,'');
const kinds = ['購入','受取','注文','売却','開封','シュリンク除去'];
const categories = ['BOX','パック','カード'];
const conditions = ['', 'あり','なし','テープ付き','テープなし','未開封','対象外','良品','美品','傷あり'];
const escape = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');

// Only extract one line item. The owner checks the editable fields before submission.
export function parseReport(input, today, fromPhoto = false) {
  const text = clean(input).replace(/B\s*O\s*X/gi,'BOX').replace(/(\d)\s+円/g,'$1円').replace(/\r/g,'').replace(/(\d),(?=\d{3})/g,'$1');
  const lines = text.split('\n').map(clean);
  const field = label => lines.find(line => line.startsWith(label + ':'))?.slice(label.length + 1).trim();
  const items = lines.map(line => line.replace(/^20\d\d[年/-]\d{1,2}[月/-]\d{1,2}日?\s*/,'').match(/^(.+?)\s*(\d+)\s*(BOX|パック|枚|シングル)(?:\s|$|購入|受取|開封|売却)/i)).filter(Boolean);
  const item = items.length === 1 ? items[0] : null;
  const isCard=field('分類')==='カード'||/枚|シングル/.test(item?.[3]||'');
  const grade=isCard?(/(?:傷|キズ|きず)(?:あり|有り?|アリ)/.test(text)?'傷あり':/美品/.test(text)?'美品':''):'';
  const raw = item?.[1].replace(/^(購入|売却|受取|開封)\s+/, '').replace(/シュリンク(あり|なし)|テープ(付き|なし)/,'').replace(isCard?/(?:傷|キズ|きず)(?:あり|有り?|アリ)(?:査定)?|美品/:/$^/,'').trim() || '';
  const parts = raw.split(/で(?=.+)/);
  const kind = /シュリンク(?:除去|を?外した|を?剥がした)/.test(text) ? 'シュリンク除去'
    : /受取予定|受取前|未受取|発送済/.test(text) ? '注文'
    : /受取|受け取り|受け取った|届いた/.test(text) ? '受取'
    : /注文|予約|発送|通販.*購入/.test(text) ? '注文'
    : /売却|売った/.test(text) ? '売却' : /(?<!未)開封(?!用)/.test(text) ? '開封'
    : /購入|買った/.test(text) ? '購入' : '';
  const date = text.match(/(20\d\d)[年/-](\d{1,2})[月/-](\d{1,2})/);
  const price = field('単価') || text.match(/(?:単価|各|@)\s*([0-9]+)(?=円|\s|$)/)?.[1]
    || (item?.[2] === '1' && text.match(/\d+円/g)?.length === 1 && !/[\d.,][.,]\d/.test(text) ? text.match(/(\d+)円/)[1] : '');
  return { kind, date:date ? [date[1],date[2].padStart(2,'0'),date[3].padStart(2,'0')].join('-') : fromPhoto ? '' : today,
    product:field('商品名') || (parts.length === 2 ? parts[1].trim() : raw),
    store:field('店舗') || (parts.length === 2 ? parts[0].trim() : ''), quantity:field('数量') || item?.[2] || '',
    category:field('分類') || (item ? (/枚|シングル/.test(item[3]) ? 'カード' : item[3].toUpperCase()) : ''),
    condition:grade || text.match(/テープ(?:付き|なし)/)?.[0] || text.match(/シュリンク(あり|なし)/)?.[1] || '', price:fromPhoto && /\d[.,]+\d/.test(text) ? '' : price.replace(/円$/,''),
    fee:field('費用')?.replace(/円$/,'') || '', cardSet:field('型番') || '', multiple:items.length > 1 };
}

export function reportCommand(form) {
  const { kind, date, product, store, category, condition, quantity, price, fee, cardSet, separate } =
    Object.fromEntries(Object.entries({ store:'', cardSet:'', condition:'', price:'', fee:'', separate:'', ...form }).map(([k,v]) => [k,clean(v)]));
  if (!kinds.includes(kind) || kind === '注文' || !categories.includes(category) || !conditions.includes(condition)
    || !product || product.length > (form.pickup ? 200 : 160) || store.length > (form.pickup ? 120 : 100) || cardSet.length > 80 || separate.length > 80
    || !/^[1-9]\d{0,3}$/.test(quantity) || !/^20\d\d-\d\d-\d\d$/.test(date)
    || ![fee,price].every(v => /^\d{0,9}$/.test(v))
    || (category !== 'カード' && ['良品','美品','傷あり'].includes(condition))) throw new TypeError('invalid input');
  const type = kind === '売却' ? 'sale' : kind === '開封' ? (category === 'BOX' ? 'open-box' : 'open-packs')
    : kind === 'シュリンク除去' ? 'remove-shrink' : 'purchase';
  if ((type === 'sale' && (!store || !Number(price))) || (kind === '開封' && category === 'カード')
    || (type === 'remove-shrink' && category !== 'BOX')) throw new TypeError('invalid input');
  const pickup = clean(form.pickup);
  if (pickup && (kind !== '受取' || !/^livepocket-[a-f0-9]{64}$/.test(pickup) || separate)) throw new TypeError('invalid pickup');
  const requestId = 'mobile:' + digest(pickup ? ['pickup',pickup] : [type,date,key(store),key(product),category,Number(quantity),key(separate)]);
  const cmd = { requestId,type,date,product,store,category,condition,quantity:Number(quantity) };
  if (pickup) cmd.pickupId = pickup;
  if (separate) cmd.separateReport = true;
  if (category === 'カード' && cardSet) cmd.cardSet = cardSet;
  if (type === 'purchase') Object.assign(cmd, price ? { unitCost:Number(price) } : { costUnknown:true });
  if (type === 'sale') Object.assign(cmd,{ unitPrice:Number(price),fee:fee ? Number(fee) : null });
  return cmd;
}

export function reportStatus(row, state) {
  if (!row || row.requestId !== row.command?.requestId) return '受付を確認できません。';
  const {requestId,command} = row;
  const matches = state.transactions.filter(t => t.requestId === requestId);
  const records = state.auditLog.filter(a => a.mutationId === 'chat:' + command.type + ':' + requestId);
  if (records.length === 1 && matches.length === 1 && records[0].transactionIds?.length === 1
    && records[0].transactionIds[0] === matches[0].id) return '履歴への反映を1件確認しました。';
  if (matches.length || records.length || row.status === 'done') return '履歴と処理記録を照合できません。再登録せず履歴をご確認ください。';
  if (row.status === 'review') return '確認待ちです。履歴への反映は確認できません。';
  return '処理待ちです。再送は不要です。';
}

export async function submitReport(queue, state, form, receipt = {}) {
  if (form.kind === '注文') return '注文だけでは登録しません。届いた時に「受取」で報告してください。';
  const command = reportCommand(form);
  const { requestId } = command;
  const old = await queue.inspect(requestId);
  if (old) {
    if (digest(Object.entries(old.command).sort()) !== digest(Object.entries(command).sort())) return '同じ報告と内容が異なります。再登録せず履歴をご確認ください。';
    receipt.id = requestId;
    return '受付済みです。' + reportStatus(old,state);
  }

  try {
    if (applyChatCommand(state, command).duplicate) return '反映済みです。';
  } catch (error) {
    if (error.reasonCode === 'pickup-match') return '当選内容と一致しないか、すでに受取済みです。予定と履歴をご確認ください。';
    if (error.reasonCode === 'report-match' && form.pickup) return '同じ購入の候補が履歴にあります。二重登録を防ぐため登録していません。';
    if (error.reasonCode === 'report-match') return '履歴に同じ取引の候補があります。別件のみ識別番号を指定してください。';
    if (error instanceof TypeError) throw error;
    return '確認待ちです。在庫数・商品名・状態・仕入先を確認してください。登録していません。';
  }
  const result = await queue.enqueue({ requestId, command });
  if (result.accepted || result.duplicate) receipt.id = requestId;
  return result.accepted ? '受付しました。処理後に在庫と履歴を確認できます。'
    : result.duplicate ? '受付済みです。' : '報告が重複する可能性があるため登録していません。';
}

export function reportPage(today, values = {}, message = '', receiptId = '') {
  const input = (name,label,type = 'text',required = false) =>
    '<label>' + label + '<input name="' + name + '" type="' + type + '" value="' +
    escape(values[name] ?? (name === 'date' ? today : '')) + '" ' + (required ? 'required ' : '') +
    (type === 'number' ? 'inputmode="numeric" min="0"' : '') + '></label>';
  const select = (name,label,options) => '<label>' + label + '<select name="' + name + '">' +
    options.map(o => '<option value="' + o + '"' + (values[name] === o ? ' selected' : '') + '>' +
      (o || '指定なし') + '</option>').join('') + '</select></label>';
  return `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>取引の報告 · Toreca Vault</title><style>
body{margin:auto;padding:20px;max-width:480px;background:#0b1220;color:#eef5fa;font:16px/1.6 sans-serif}
a,strong{color:#7be0c3}form{background:#142238;padding:16px;border-radius:18px;margin:16px 0}
input,select,textarea,button{display:block;width:100%;box-sizing:border-box;background:#0b1220;color:white;border:1px solid #42566c;border-radius:9px;padding:12px;font-size:16px;margin:4px 0 14px}
button{background:#80e3c6;color:#0b1220;font-weight:bold;margin:16px 0 0}small{color:#bfd0dc}
</style><a href="/app">← 資産</a>　<a href="/app#history">取引履歴</a><h2>取引の報告</h2>
<strong role="status">${escape(message)}</strong>
${receiptId ? '<form method="post" action="/app/report"><input type="hidden" name="receipt" value="' + escape(receiptId) + '"><button name="action" value="status">反映状況を確認</button></form>' : ''}
${values.pickup ? '<p>LivePocket 受取 · ' + escape(values.pickup.slice(-6)) + '　<a href="/app/report">通常の報告に戻る</a></p>' : `
<label>レシート写真（端末内で読み取り）<input id="receipt-photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
<small id="receipt-status" aria-live="polite">写真は送信されません。読み取った文字は送信前に編集できます。</small>
<script defer src="/app/receipt/tesseract.min.js"></script><script defer src="/app/receipt/reader.js"></script>
<form method="post" action="/app/report"><input type="hidden" id="from-photo" name="fromPhoto" value=""><label>短文・レシートの文字（1商品ずつ）<textarea rows="3" name="text" maxlength="2000" required placeholder="購入 商品A 2BOX 各5500円"></textarea></label>
<button name="action" value="preview">入力欄に反映</button></form>`}
<form method="post" action="/app/report">
${values.pickup ? '<input type="hidden" name="pickup" value="' + escape(values.pickup) + '">' : ''}
<small>内容を確認してください。注文は在庫に入りません。金額不明は空欄、費用なしは0円です。</small>
${select('kind','報告内容',values.pickup ? ['受取'] : ['',...kinds])}${input('date','取引日','date',true)}${input('product','商品名','text',true)}
${select('category','分類',['',...categories])}${input('quantity','数量','number',true)}${select('condition','状態・シュリンク',conditions)}
${input('cardSet','カード型番')}${input('store','店舗・売却先')}${input('price','購入・売却の単価（円）','number')}${input('fee','売却費用の合計（円）','number')}
${values.pickup ? '' : `<small>同じ日・同じ店で同じ商品を同数、別に取引した時だけ入力してください。再送時は同じ番号を使います。</small>
${input('separate','別取引の識別番号')}`}<button name="action" value="submit">内容を確認して送信</button></form></html>`;
}
