import { createFirestoreCommandQueue } from './firestore-command-queue.js';
import { parseReport, reportPage, reportStatus, submitReport } from './mobile-report.js';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { createFirestoreStore } from './firestore-store.js';
import { createIapVerifier } from './dashboard-auth.js';
import { renderDashboard } from './dashboard-view.js';

const securityHeaders = {
  'cache-control': 'private, no-store, max-age=0',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'x-frame-options': 'DENY',
  'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'",
  'permissions-policy': 'camera=(), microphone=(), geolocation=()'
};

function reply(response, status, content, contentType = 'text/plain; charset=utf-8') {
  response.writeHead(status, { ...securityHeaders, 'content-type': contentType });
  response.end(content);
}

const receiptFiles = new Map([
  ['reader.js','./receipt-reader.js'],
  ['tesseract.min.js','../node_modules/tesseract.js/dist/tesseract.min.js'],
  ['worker.min.js','../node_modules/tesseract.js/dist/worker.min.js'],
  ['core.js','../node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js'],
  ['jpn.traineddata.gz','../node_modules/@tesseract.js-data/jpn/4.0.0_best_int/jpn.traineddata.gz']
]);
async function receiptFile(response,name) {
  const bytes = await readFile(new URL(receiptFiles.get(name),import.meta.url));
  response.writeHead(200, { ...securityHeaders, 'content-type':name.endsWith('.js') ? 'text/javascript' : 'application/octet-stream',
    'content-security-policy':"default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'",
    'cache-control':'private, max-age=86400' });
  response.end(bytes);
}

function reportResponse(response, html) {
  response.writeHead(200, { ...securityHeaders, 'referrer-policy':'same-origin', 'content-type':'text/html; charset=utf-8',
    'content-security-policy':securityHeaders['content-security-policy'].replace("form-action 'none'", "form-action 'self'; script-src 'self'; worker-src 'self'") });
  response.end(html);
}

async function handleReport(request, response, store, reportQueue, reportOrigin, now) {
  const today = new Date(now().getTime() + 9 * 3600_000).toISOString().slice(0,10);
  if (request.method === 'GET') {
    const pickup = new URL(request.url,'https://localhost').searchParams.get('pickup');
    if (!pickup) return reportResponse(response,reportPage(today));
    if (!/^livepocket-[a-f0-9]{64}$/.test(pickup)) return reply(response,400,'Invalid pickup');
    const snapshot = await store.read();
    const rows = snapshot?.payload?.lotteries?.filter(row => row.id === pickup && row.source === 'livepocket'
      && row.status === '当選' && row.receiptStatus === '未受取');
    if (rows?.length !== 1) return reportResponse(response,reportPage(today,{},'未受取の当選が見つかりません。予定と履歴をご確認ください。'));
    return reportResponse(response,reportPage(today,{kind:'受取',product:rows[0].title,store:rows[0].store,pickup},
      '分類と数量を指定し、実際に受け取った後に送信してください。'));
  }
  if (request.headers.origin !== reportOrigin || request.headers.host !== new URL(reportOrigin).host ||
    request.headers['content-type']?.split(';')[0] !== 'application/x-www-form-urlencoded') return reply(response,403,'Forbidden');
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 24000) return reply(response,413,'Too large');
    chunks.push(chunk);
  }
  const form = Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString()));
  if (form.action === 'preview') {
    const fields = parseReport(form.text,today,form.fromPhoto === 'yes');
    return reportResponse(response,reportPage(today,fields,fields.multiple ? '商品を1つずつ入力してください。' : 'まだ登録していません。'));
  }
  if (form.action === 'status') {
    if (!/^mobile:[a-f0-9]{64}$/.test(form.receipt)) return reply(response,400,'Invalid receipt');
    const row = await reportQueue.inspect(form.receipt);
    if (row?.requestId !== form.receipt) return reply(response,404,'Not found');
    const snapshot = await store.read();
    if (!snapshot?.payload) return reply(response,503,'Staging data is not initialized');
    return reportResponse(response,reportPage(today,{},reportStatus(row,snapshot.payload),form.receipt));
  }
  if (form.action !== 'submit') return reply(response,400,'Invalid request');
  const snapshot = await store.read();
  if (!snapshot?.payload) return reply(response,503,'Staging data is not initialized');
  try {
    const receipt = {};
    const result = await submitReport(reportQueue,snapshot.payload,form,receipt);
    return reportResponse(response,reportPage(today,form,result,receipt.id));
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    return reportResponse(response,reportPage(today,form,'入力内容を確認してください。売却は売却先と単価が必要です。'));
  }
}

export function createDashboardServer({ store, reportQueue = null, reportOrigin = '', verifyIap, now = () => new Date(), handoverDocId = '' }) {
  if (typeof store?.read !== 'function') throw new TypeError('read-only store is required');
  if (typeof verifyIap !== 'function') throw new TypeError('signed IAP verifier is required');

  return http.createServer(async (request, response) => {
    let url;
    try { url = new URL(request.url || '/', 'http://localhost'); }
    catch { return reply(response, 400, 'Invalid URL'); }
    const reporting = Boolean(reportQueue && reportOrigin);
    const report = reporting && url.pathname === '/app/report';
    const asset = reporting && request.method === 'GET' && url.pathname.startsWith('/app/receipt/')
      ? url.pathname.slice('/app/receipt/'.length) : '';
    if (!receiptFiles.has(asset) && !report && url.pathname !== '/' && url.pathname !== '/app') return reply(response, 404, 'Not found');
    if (request.method !== 'GET' && (report ? request.method !== 'POST' : request.method !== 'HEAD')) return reply(response, 405, 'Method not allowed');
    if (!request.headers['x-goog-iap-jwt-assertion']) return reply(response, 401, 'Google login required');
    let allowed = false;
    try { allowed = await verifyIap(request); }
    catch { allowed = false; }
    if (!allowed) return reply(response, 403, 'Access denied');
    try {
      if (receiptFiles.has(asset)) return await receiptFile(response,asset);
      if (report) return await handleReport(request,response,store,reportQueue,reportOrigin,now);
      const snapshot = await store.read();
      if (!snapshot?.payload) return reply(response, 503, 'Staging data is not initialized');
      const html = renderDashboard(snapshot.payload, snapshot.revision, url.searchParams.get('month') || '', now(), url.searchParams.get('type') || 'all', handoverDocId, {
        reporting, calendarOnly: url.searchParams.get('view') === 'calendar', selectedDate: url.searchParams.get('date') || ''
      });
      if (request.method === 'HEAD') {
        response.writeHead(200, { ...securityHeaders, 'content-type': 'text/html; charset=utf-8' });
        return response.end();
      }
      return reply(response, 200, html, 'text/html; charset=utf-8');
    } catch {
      return reply(response, 503, 'Unable to read staging data');
    }
  });
}

class DashboardStartupError extends Error {
  constructor(code) {
    super(code);
    this.name = 'DashboardStartupError';
  }
}

export async function startDashboard() {
  // This service is deliberately distinct from the API/worker Cloud Run
  // service, so enabling IAP won't interrupt Scheduler OIDC invocations.
  const projectId = process.env.GOOGLE_CLOUD_PROJECT || '';
  const documentPath = process.env.TV2_FIRESTORE_DOCUMENT || '';
  if (!projectId || !process.env.TV2_STAGING_PROJECT_ID || projectId !== process.env.TV2_STAGING_PROJECT_ID
    || documentPath !== 'torecaVaultStaging/canonical') {
    throw new DashboardStartupError('staging-binding');
  }
  let verifyIap;
  try {
    verifyIap = createIapVerifier({
      audience: process.env.TV2_DASHBOARD_IAP_AUDIENCE,
      allowedEmails: process.env.TV2_DASHBOARD_ALLOWED_EMAILS
    });
  } catch {
    throw new DashboardStartupError('iap-configuration');
  }

  let store, reportQueue;
  const binding = /^\/projects\/(\d+)\/locations\/asia-northeast1\/services\/toreca-vault-ui-staging$/.exec(process.env.TV2_DASHBOARD_IAP_AUDIENCE);
  const reportOrigin = binding ? 'https://toreca-vault-ui-staging-' + binding[1] + '.asia-northeast1.run.app' : '';
  try {
    const { Firestore } = await import('@google-cloud/firestore');
    const db = new Firestore({ projectId });
    store = createFirestoreStore(db, documentPath);
    if (process.env.TV2_ENABLE_MOBILE_REPORTS === 'true') {
      if (!reportOrigin || process.env.K_SERVICE !== 'toreca-vault-ui-staging') throw new Error('unexpected service');
      reportQueue = createFirestoreCommandQueue(db);
    }
  } catch {
    throw new DashboardStartupError('firestore-initialization');
  }
  const port = Number(process.env.PORT || 8080);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw new DashboardStartupError('invalid-port');
  }
  const server = createDashboardServer({ store, reportQueue, reportOrigin, verifyIap, handoverDocId: process.env.TV2_HANDOVER_DOC_ID || '' });
  await new Promise((resolve, reject) => {
    const onError = () => reject(new DashboardStartupError('port-listen'));
    server.once('error', onError);
    server.listen(port, '0.0.0.0', () => {
      server.off('error', onError);
      resolve();
    });
  });
  console.log('Toreca Vault staging dashboard listening');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startDashboard().catch(error => {
    const code = error instanceof DashboardStartupError ? error.message : 'unknown';
    console.error('Dashboard startup failed: ' + code);
    process.exitCode = 1;
  });
}
