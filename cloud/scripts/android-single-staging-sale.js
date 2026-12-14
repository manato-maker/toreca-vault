import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { Firestore } from '@google-cloud/firestore';
import { GoogleAuth, OAuth2Client } from 'google-auth-library';
import { createFirestoreStore } from '../src/firestore-store.js';
import { createFirestoreCommandQueue } from '../src/firestore-command-queue.js';
import { createGoogleSheetsIntakeProvider } from '../src/google-sheets-intake-provider.js';
import { stagingSheetsProvider } from './staging-sheets-auth.js';
import { runSingleStagingSale } from './single-staging-sale.js';

const PROJECT = 'project-8ff0bbc4-675d-4596-a8a';
const REGION = 'asia-northeast1';
const SERVICE = 'toreca-vault-staging';
const CANONICAL = 'torecaVaultStaging/canonical';
const SHEET_SHA = 'a191bc306fcfb2898af83fd66f72808f9f1a4b553805319cbf62e80fb29565ad';
const stageRevision = SERVICE + '-git-fd99c8459399';
const digest = x => createHash('sha256').update(x).digest('hex');
const gcloud = (...args) => execFileSync('gcloud', args, {
  timeout: 25000, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']
}).trim();
const stop = label => { throw new Error(label); };

async function main() {
  const [mode, row, requestHash, commandHash] = process.argv.slice(2);
  if (process.argv.length !== 6 || !['--check','--apply-approved-one'].includes(mode)
      || !/^[0-9]{1,6}$/.test(row) || ![requestHash,commandHash].every(x=>/^[a-f0-9]{64}$/.test(x))) {
    stop('invalid exact-row approval');
  }
  if (process.env.FIRESTORE_EMULATOR_HOST || process.env.FIRESTORE_HOST) stop('unexpected Firestore environment');
  if (gcloud('projects','describe',PROJECT,'--format=value(projectNumber)') !== '235108293761') stop('wrong staging project');
  const regionArgs = ['--project='+PROJECT,'--region='+REGION,'--format=json'];
  const service = JSON.parse(gcloud('run','services','describe',SERVICE,...regionArgs));
  const traffic = service.status?.traffic ?? [];
  if (traffic.filter(x=>x.tag==='chat-candidate'&&x.revisionName===stageRevision).length !== 1
    || traffic.some(x=>x.revisionName===stageRevision&&(x.percent??0)!==0)) stop('verified zero-traffic revision absent');
  const revision = JSON.parse(gcloud('run','revisions','describe',stageRevision,...regionArgs));
  const env = new Map((revision.spec?.containers?.[0]?.env??[]).map(x=>[x.name,x.value]));
  const sheet = env.get('TV2_NEW_APP_INTAKE_SPREADSHEET_ID');
  if (typeof sheet !== 'string' || digest(sheet)!==SHEET_SHA
      || env.get('TV2_FIRESTORE_DOCUMENT')!==CANONICAL
      || (env.has('GOOGLE_CLOUD_PROJECT') && env.get('GOOGLE_CLOUD_PROJECT')!==PROJECT)) stop('staging bindings do not match');
  const token = gcloud('auth','print-access-token','--quiet');
  if (!/^[A-Za-z0-9._~-]+$/.test(token)) stop('Cloud Shell sign-in unavailable');
  const scopedFetch = (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(20000), redirect: 'error' });
  const provider = await stagingSheetsProvider({
    callerToken:token, account:revision.spec?.serviceAccountName,
    projectId:PROJECT, projectNumber:'235108293761', writable:mode==='--apply-approved-one',
    makeProvider:accessToken=>createGoogleSheetsIntakeProvider({
      spreadsheetId:sheet, getAccessToken:async()=>accessToken, fetchImpl:scopedFetch
    })
  });
  const oauth = new OAuth2Client();
  oauth.setCredentials({access_token:token});
  const auth = new GoogleAuth({authClient:oauth,projectId:PROJECT});
  const db = new Firestore({projectId:PROJECT,databaseId:'(default)',auth,preferRest:true});
  try {
    const result = await runSingleStagingSale({ provider, queue:createFirestoreCommandQueue(db),
      store:createFirestoreStore(db,CANONICAL), spreadsheetId:sheet,sheetHash:SHEET_SHA,
      rowNumber:Number(row),requestHash,commandHash,apply:mode==='--apply-approved-one' });
    console.log('TV-ONE ' + result.status.toUpperCase());
  } finally { await db.terminate(); }
}

const safe = ['invalid exact-row approval','unexpected Firestore environment','wrong staging project',
  'verified zero-traffic revision absent','staging bindings do not match','Cloud Shell sign-in unavailable',
  'Sheets probe failed before writes','verified staging Sheets identity unavailable',
  'existing staging Sheets authorization unavailable','staging runtime could not read the intake sheet','source changed','a matching or possibly matching sale already exists',
  'receipt exists without matching queue entry','queue is busy or requires review','final receipt and canonical data disagree',
  'single command not complete; no automatic retry','canonical readback did not verify the sale'];
main().catch(error=>{
  console.error('TV-ONE BLOCKED: '+(safe.includes(error?.message)?error.message:'operation did not verify; check existing receipt before any retry'));
  process.exitCode=2;
});
