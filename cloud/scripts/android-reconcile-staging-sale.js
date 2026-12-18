import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { createFirestoreStore } from '../src/firestore-store.js';
import { createFirestoreCommandQueue } from '../src/firestore-command-queue.js';
import { reconcileStagingSale } from './reconcile-staging-sale-core.js';

const PROJECT = 'project-8ff0bbc4-675d-4596-a8a';
const NUMBER = '235108293761';
const STAGING_REVISION = 'toreca-vault-staging-git-fd99c8459399';
const SERVICE = 'toreca-vault-staging';
const REGION = 'asia-northeast1';
const CANONICAL = 'torecaVaultStaging/canonical';
const SHEET_HASH = 'a191bc306fcfb2898af83fd66f72808f9f1a4b553805319cbf62e80fb29565ad';
const MAX_INPUT = 16384;
const sha = x => createHash('sha256').update(x).digest('hex');
const assert = (condition, message) => { if (!condition) throw new Error(message); };

export function verifyApprovedInput(input, checksum) {
  assert(typeof input === 'string' && input.length <= MAX_INPUT
    && /^[a-f0-9]{64}$/.test(checksum) && sha(input) === checksum, 'private input did not match');
  const capsule = JSON.parse(input);
  assert(capsule && /^[a-f0-9]{64}$/.test(capsule.requestHash)
    && /^[a-f0-9]{64}$/.test(capsule.sourceHash), 'private input did not match');
  return capsule;
}

function gcloud(...args) {
  return execFileSync('gcloud', args, {
    timeout: 20000, encoding: 'utf8', stdio: ['ignore','pipe','pipe']
  }).trim();
}

async function checkPermissions(token, apply) {
  const permissions = ['datastore.entities.get'];
  if (apply) permissions.push('datastore.entities.create','datastore.entities.update','datastore.entities.delete');
  const response = await fetch('https://cloudresourcemanager.googleapis.com/v3/projects/' + PROJECT + ':testIamPermissions', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
    headers: { Authorization: 'Bearer ' + token, 'Content-Type':'application/json' },
    body: JSON.stringify({ permissions })
  });
  assert(response.ok, 'existing Firestore access not verified');
  const result = await response.json();
  assert(Array.isArray(result.permissions) && permissions.every(permission => result.permissions.includes(permission)),
    'existing Firestore access not verified');
}

async function main(args) {
  const [mode, checksum] = args;
  assert(args.length === 2 && ['--check','--apply-approved-one'].includes(mode), 'exact one-sale mode required');
  let input = '';
  process.stdin.setEncoding('utf8');
  for await (const piece of process.stdin) {
    input += piece;
    assert(input.length <= MAX_INPUT, 'private input did not match');
  }
  const { snapshot, requestHash, sourceHash } = verifyApprovedInput(input, checksum);
  assert(!process.env.FIRESTORE_EMULATOR_HOST && !process.env.FIRESTORE_HOST, 'unexpected Firestore environment');
  assert(gcloud('projects','describe',PROJECT,'--format=value(projectNumber)') === NUMBER, 'wrong staging project');
  const scope = ['--project='+PROJECT, '--region='+REGION, '--format=json'];
  const service = JSON.parse(gcloud('run','services','describe',SERVICE,...scope));
  const traffic = service.status?.traffic ?? [];
  assert(traffic.filter(x=>x.tag==='chat-candidate' && x.revisionName===STAGING_REVISION).length===1
    && !traffic.some(x=>x.revisionName===STAGING_REVISION&&(x.percent??0)!==0),
  'verified zero-traffic revision absent');
  const revision = JSON.parse(gcloud('run','revisions','describe',STAGING_REVISION,...scope));
  const env = new Map((revision.spec?.containers?.[0]?.env??[]).map(x=>[x.name,x.value]));
  const sheet = env.get('TV2_NEW_APP_INTAKE_SPREADSHEET_ID');
  assert(typeof sheet==='string' && sha(sheet)===SHEET_HASH && env.get('TV2_FIRESTORE_DOCUMENT')===CANONICAL
    && (!env.has('GOOGLE_CLOUD_PROJECT') || env.get('GOOGLE_CLOUD_PROJECT')===PROJECT), 'staging bindings do not match');
  const token = gcloud('auth','print-access-token','--quiet');
  assert(/^[A-Za-z0-9._~-]+$/.test(token), 'Cloud Shell sign-in unavailable');
  const apply = mode === '--apply-approved-one';
  await checkPermissions(token, apply);
  const { Firestore } = await import('@google-cloud/firestore');
  const { GoogleAuth, OAuth2Client } = await import('google-auth-library');
  const caller = new OAuth2Client();
  caller.setCredentials({ access_token:token });
  const auth = new GoogleAuth({ authClient:caller, projectId:PROJECT });
  const db = new Firestore({ projectId:PROJECT, databaseId:'(default)', auth, preferRest:true });
  try {
    const r = await reconcileStagingSale({ snapshot, requestHash, sourceHash, sheetHash:SHEET_HASH,
      queue:createFirestoreCommandQueue(db), store:createFirestoreStore(db,CANONICAL), apply });
    console.log('TV-SPLIT ' + r.status.toUpperCase()
      + (r.code ? ' code=' + r.code + ' processed=' + r.processedAtMs : ''));
  } finally { await db.terminate(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const safe = new Set(['exact one-sale mode required','private input did not match','private source snapshot expired',
    'unexpected Firestore environment','wrong staging project','verified zero-traffic revision absent',
    'staging bindings do not match','Cloud Shell sign-in unavailable','existing Firestore access not verified',
    'a matching or possibly matching sale already exists','existing queue needs review or is busy',
    'single sale was not verified; no automatic retry','queue and canonical readback disagree']);
  main(process.argv.slice(2)).catch(error => {
    console.error('TV-SPLIT BLOCKED: '+(safe.has(error?.message)?error.message:'check existing status before any retry'));
    process.exitCode=2;
  });
}
