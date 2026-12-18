import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createContext, runInContext } from 'node:vm';
import { resolve } from 'node:path';
import { emptyV2 } from '../../v2/core.js';
import { privateSheetsScratchSeed } from '../src/private-sheets-workbook.js';
import { parseGoogleSheetsIntakeRow } from '../src/google-sheets-intake.js';

const artifact = process.argv[2];
if (!artifact) throw new Error('pass the locally built artifact directory');
const getArtifact = file => readFileSync(resolve(artifact,file),'utf8');
const manifest = JSON.parse(getArtifact('appsscript.json'));
assert.deepEqual(manifest.webapp,{access:'MYSELF',executeAs:'USER_ACCESSING'});
assert.equal(manifest.executionApi,undefined);
const sha256 = x => createHash('sha256').update(x).digest('hex');
const seed = privateSheetsScratchSeed(emptyV2(),sha256);
const sheetId = 'synthetic-workbook-id-not-live';
const properties = {
  TV_SCRATCH_OWNER_EMAIL:'owner@example.invalid',
  TV_SCRATCH_SPREADSHEET_ID:sheetId,
  TV_SCRATCH_ROW:'2'
};
const owner = properties.TV_SCRATCH_OWNER_EMAIL;
let active = '', effective = owner, locked = false, reads = 0, writes = 0;
let expectedBusinessKey, failAfterWrite = false;
const url = 'https://script.google.com/macros/s/syntheticDeploymentId123456789/exec';
let serviceUrl = url;
const scratch = { 1:seed[0], 2:seed[1] }, intake = {}, ledger = {};
const books = {'TV Scratch':scratch,'TV Intake':intake,'TV Ledger':ledger};
function span(range) {
  const m = /^'([^']+)'!([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?$/.exec(range);
  if (!m) throw new Error('unexpected range');
  const col = str => [...str].reduce((n,c) => n*26+c.charCodeAt(0)-64,0)-1;
  return { book:books[m[1]], start:col(m[2]), first:+m[3], end:col(m[4]||m[2]), last:+(m[5]||m[3]) };
}
const values = {
  get(id,range) {
    assert.equal(id,sheetId);
    reads++;
    const {book,start,first,last,end} = span(range);
    const result = Array.from({length:last-first+1},(_,i) => (book[first+i]||[]).slice(start,end+1));
    while (result.length && !result.at(-1).length) result.pop();
    return {values:result};
  },
  batchUpdate(batch,id) {
    assert.equal(id,sheetId);
    assert.ok(locked);
    assert.equal(batch.valueInputOption,'RAW');
    assert.equal(batch.data.length,3);
    for (const edit of batch.data) {
      const loc = span(edit.range);
      const existing = loc.book[loc.first] || [];
      edit.values[0].forEach((value,index) => { existing[loc.start+index] = value; });
      loc.book[loc.first] = existing;
    }
    writes++;
    if (failAfterWrite) { failAfterWrite=false; throw new Error('simulated lost Sheets response'); }
  }
};
const ctx = createContext({
  Intl:undefined, URL:undefined, URLSearchParams:undefined,
  PropertiesService:{getScriptProperties:() => ({getProperty:key => properties[key]})},
  Session:{getActiveUser:() => ({getEmail:() => active}),getEffectiveUser:() => ({getEmail:() => effective})},
  ScriptApp:{getService:() => ({getUrl:() => serviceUrl})},
  Sheets:{Spreadsheets:{Values:values}},
  Utilities:{
    DigestAlgorithm:{SHA_256:'SHA-256'},Charset:{UTF_8:'UTF-8'},
    computeDigest(alg,input,charset) {
      assert.equal(alg,'SHA-256'); assert.equal(charset,'UTF-8');
      return [...createHash('sha256').update(input).digest()].map(n => n>127?n-256:n);
    }
  },
  LockService:{getScriptLock:() => ({
    tryLock() { if (locked) return false; locked=true;return true; },
    releaseLock() { assert.ok(locked); locked=false; }
  })},
  HtmlService:{createHtmlOutput: html => ({html,setTitle(){return this;},addMetaTag(){return this;}})}
});
ctx.Date = class FixedDate extends Date { constructor(...args) { super(...(args.length ? args : ['2026-12-11T00:00:00Z'])); }};
runInContext(getArtifact('Code.gs'),ctx);
assert.equal(typeof ctx.doPost,'undefined');
assert.equal(reads,0);
const view = parameter => ctx.doGet({parameter}).html;
assert.match(view({}),/表示できません/);
assert.equal(reads,0);
active = owner;
effective = 'different@example.invalid';
assert.match(view({}),/表示できません/);
assert.equal(reads,0);
effective = owner;
serviceUrl = 'https://example.invalid/';
assert.match(view({}),/表示できません/);
assert.equal(reads,0);
serviceUrl = url;
assert.equal(ctx.runTorecaScratchReport_(),'disabled');
assert.equal(ctx.runTorecaScratchWindow_().status,'disabled');
assert.equal(reads,0);
properties.TV_SCRATCH_WRITE_ENABLED = 'synthetic-one-row';
function insert(row, command) { intake[row]=[command.requestId,JSON.stringify(command),'','new']; }
insert(2,{requestId:'ordinary-real-styled-id',type:'purchase',product:'Do not touch'});
assert.equal(ctx.runTorecaScratchReport_(),'skipped');
assert.equal(writes,0);
insert(2,{
  requestId:'normalchat:synthetic-purchase',type:'purchase',product:'模擬商品🃏',
  store:'架空店',category:'BOX',condition:'あり',unitCost:100,quantity:2,date:'2026-12-11'
});
assert.equal(ctx.runTorecaScratchReport_(),'v2-applied');
assert.equal(ctx.runTorecaScratchReport_(),'skipped');
assert.equal(writes,1);
const stock = view({});
assert.match(stock,/模擬商品/);
assert.match(stock,/非公開試作/);
assert.match(stock,/￥200/);
insert(3,{
  requestId:'normalchat:synthetic-lottery',type:'lottery',title:'模擬抽選',store:'架空抽選店',
  owner:'fixture',status:'応募済',applicationDate:'2026-12-11',resultDate:'2026-12-15',receiveDeadline:'2026-12-19'
});
expectedBusinessKey = parseGoogleSheetsIntakeRow({values:intake[3]}).businessEventKey;
properties.TV_SCRATCH_ROW = '3';
assert.equal(ctx.runTorecaScratchReport_(),'v2-applied');
assert.equal(ledger[3][2],expectedBusinessKey);
const day = view({view:'calendar',month:'2026-12',date:'2026-12-15'});
assert.match(day,/模擬抽選.*架空抽選店.*当選時の受取期限 <time datetime="2026-12-19"/);
const pickupDay = view({view:'calendar',month:'2026-12',date:'2026-12-19'});
assert.doesNotMatch(pickupDay,/模擬抽選/);
assert.doesNotMatch(day,/<section[^>]+id="history"/);
assert.ok(day.includes(url + '?view=calendar&amp;month=2026-12&amp;date=2026-12-15#event-list" target="_top"'));
assert.equal(writes,2);
// Render a stored quote without the unavailable WHATWG URL globals.
// This only changes the in-memory fixture, not a hosted workbook.
const stored = JSON.parse(scratch[2][3]);
stored.marketQuotes.push({
  productKey:'模擬商品🃏', category:'BOX', condition:'あり', unit:'box',
  price:800, sourceStore:'AMTAF', status:'verified', postedAt:'2026-12-10T23:00:00Z',
  postUrl:'https://x.com/AMTAF_SHOP/status/1234567890123456789'
});
const raw = JSON.stringify(stored);
scratch[2] = [stored.revision,1,sha256(raw),raw];
const priced = view({});
assert.match(priced,/出典確認済みの買取価格/);
assert.match(priced,/￥1,600/);
assert.match(priced,/https:\/\/x\.com\/amtaf_shop\/status\/1234567890123456789/);

const pack = {
  requestId:'normalchat:synthetic-pack',type:'purchase',product:'架空パック',
  store:'架空店',category:'パック',condition:'対象外',quantity:2,unitCost:100,date:'2026-12-11'
};
insert(4,{...pack,requestId:'normalchat:synthetic-open',type:'open-packs',quantity:1,sourcePurchaseRequestId:pack.requestId});
insert(5,pack);
insert(6,{...pack,requestId:'non-synthetic-must-not-change'});
insert(7,{...pack,requestId:'normalchat:synthetic-outside-window'});
properties.TV_SCRATCH_WRITE_ENABLED = 'synthetic-three-row-window';
properties.TV_SCRATCH_ROW = '4';
assert.equal(ctx.runTorecaScratchReport_(),'disabled');
const plain = value => JSON.parse(JSON.stringify(value));
const count = (applied,skipped,waiting) => ({applied,duplicate:0,review:0,skipped,waiting});
assert.deepEqual(plain(ctx.runTorecaScratchWindow_()),{status:'window-checked',counts:count(1,1,1)});
assert.equal(intake[4][3],'new');
assert.deepEqual(plain(ctx.runTorecaScratchWindow_()),{status:'window-checked',counts:count(1,2,0)});
assert.equal(intake[4][3],'v2-applied');
assert.equal(JSON.parse(scratch[2][3]).inventoryLots.find(x=>x.product===pack.product).quantity,1);
assert.equal(intake[6][3],'new');
assert.equal(intake[7][3],'new');
assert.deepEqual(plain(ctx.runTorecaScratchWindow_()),{status:'window-checked',counts:count(0,3,0)});
insert(8,{...pack,requestId:'normalchat:synthetic-response-lost',product:'架空品A'});
insert(9,{...pack,requestId:'normalchat:synthetic-after-retry',product:'架空品B'});
properties.TV_SCRATCH_ROW = '8';
failAfterWrite = true;
const before = writes;
assert.deepEqual(plain(ctx.runTorecaScratchWindow_()),{status:'stopped-unverified',counts:count(0,0,0)});
assert.equal(writes,before+1);
assert.equal(intake[8][3],'v2-applied');
assert.equal(intake[9][3],'new');
assert.deepEqual(plain(ctx.runTorecaScratchWindow_()),{status:'window-checked',counts:count(1,2,0)});
assert.equal(writes,before+2);
assert.equal(intake[9][3],'v2-applied');
// One paid synthetic receipt, using the actual emitted bundle and host adapter.
const paid = JSON.parse(scratch[2][3]);
paid.lotteries.push({id:'fixture-paid-win',title:'架空受取箱',store:'受取店',owner:'家族分',status:'当選',
  resultDate:'2026-12-09',orderNumber:'FIXTURE-ORDER',quantity:1,category:'BOX'});
const paidRaw = JSON.stringify(paid);
scratch[2] = [paid.revision,1,sha256(paidRaw),paidRaw];
insert(11,{requestId:'normalchat:synthetic-paid-receipt',type:'lottery-receipt',title:'架空受取箱',store:'受取店',
  owner:'家族分',receivedDate:'2026-12-11',resultDate:'2026-12-09',verifiedBoxPurchase:{lotteryId:'fixture-paid-win',orderId:'FIXTURE-ORDER',
    purchaseDate:'2026-12-10',condition:'シュリンクあり',quantity:1,unitCost:700}});
properties.TV_SCRATCH_WRITE_ENABLED = 'synthetic-one-row';
properties.TV_SCRATCH_ROW = '11';
assert.equal(ctx.runTorecaScratchReport_(),'v2-applied');
assert.equal(ctx.runTorecaScratchReport_(),'skipped');
const saved = JSON.parse(scratch[2][3]);
assert.equal(saved.inventoryLots.filter(x => x.sourceLotteryId === 'fixture-paid-win').length,1);
assert.equal(saved.transactions.filter(x => x.sourceLotteryId === 'fixture-paid-win').length,1);
assert.match(view({}),/架空受取箱/);
assert.match(view({view:'history',type:'purchase'}),/架空受取箱/);
console.log('Apps Script bundle smoke passed: owner guard, dedup, stock, calendar, and bounded window recovery (mock Google APIs).');
