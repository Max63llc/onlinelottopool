const test=require('node:test'),assert=require('node:assert/strict');
const {verifyTurnstile}=require('./turnstile.cjs');
const base={token:'test-token',secret:'test-secret',action:'join_pool'};
const valid={success:true,hostname:'www.onlinelottopool.com',action:'join_pool'};
const fake=data=>async()=>({ok:true,json:async()=>data});
test('accepts matching successful response',async()=>assert.equal(await verifyTurnstile({...base,fetcher:fake(valid)}),true));
test('rejects wrong host, action and unsuccessful responses',async()=>{for(const data of [{...valid,hostname:'evil.test'},{...valid,action:'resend_email'},{...valid,success:false},null])assert.equal(await verifyTurnstile({...base,fetcher:fake(data)}),false);});
test('fails closed on missing secret and network errors',async()=>{assert.equal(await verifyTurnstile({...base,secret:'',fetcher:fake(valid)}),false);assert.equal(await verifyTurnstile({...base,fetcher:async()=>{throw Error('offline')}}),false);});
