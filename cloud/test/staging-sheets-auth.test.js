import test from 'node:test';
import assert from 'node:assert/strict';
import { stagingSheetsProvider } from '../scripts/staging-sheets-auth.js';
const callerToken = 'fake-caller-token-123';
const account = 'staging-intake@test-stage.iam.gserviceaccount.com';
const projectId = 'test-stage';
const projectNumber = '1234';
const denied = () => Promise.reject(Object.assign(new Error('do not echo'), { status: 403 }));
const opts = {callerToken,account,projectId,projectNumber};
const unexpected = () => assert.fail('unexpected credential request');
test('normal owner credentials need no fallback',async()=>{
  const provider={probeRead:async()=>true};
  assert.equal(await stagingSheetsProvider({...opts,makeProvider:()=>provider,fetcher:unexpected}),provider);
});
test('permission denial uses only verified staging identity and one short-lived scope',async()=>{
  for(const writable of [false,true]){
    const provider={probeRead:async()=>true};
    const result=await stagingSheetsProvider({...opts,writable,
      makeProvider:t=>t===callerToken?{probeRead:denied}:provider,
      fetcher:async (url,init)=>{
        assert.equal(new URL(url).hostname,'iamcredentials.googleapis.com');
        assert.equal(url.endsWith(encodeURIComponent(account)+':generateAccessToken'),true);
        assert.equal(init.redirect,'error');
        assert.deepEqual(JSON.parse(init.body),{scope:['https://www.googleapis.com/auth/spreadsheets'+(writable?'':'.readonly')],lifetime:'600s'});
        return {ok:true,json:async()=>({accessToken:'fake-scoped-token-456'})};
      }});
    assert.equal(result,provider);
  }
});
test('wrong identity, failed IAM, or malformed metadata fail without broadening access',async()=>{
  await assert.rejects(stagingSheetsProvider({...opts,account:'other@external.iam.gserviceaccount.com',
    makeProvider:()=>({probeRead:denied}),fetcher:unexpected}),/verified staging Sheets identity unavailable/);
  await assert.rejects(stagingSheetsProvider({...opts,makeProvider:()=>({probeRead:denied}),
    fetcher:async()=>({ok:false,status:403})}),/existing staging Sheets authorization unavailable/);
  await assert.rejects(stagingSheetsProvider({...opts,
    makeProvider:()=>({probeRead:async()=>{throw new Error('schema mismatch')}}),fetcher:unexpected}),/probe failed before writes/);
});
