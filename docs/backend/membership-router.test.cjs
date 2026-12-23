const test=require('node:test'),assert=require('node:assert/strict');
const {routeMembership}=require('./membership-router.cjs');
test('disabled by default',async()=>{const r=await routeMembership(new Request('https://www.onlinelottopool.com/api/membership/join'),{});assert.equal(r.status,503);assert.equal(r.headers.get('Cache-Control'),'no-store');});
test('does not intercept existing calculator routes',async()=>{assert.equal(await routeMembership(new Request('https://www.onlinelottopool.com/calculator/'),{}),null);});

test('enabled organizer endpoint rejects anonymous caller',async()=>{const r=await routeMembership(new Request('https://www.onlinelottopool.com/api/membership/pools'),{enabled:true,verifyAccessToken:async()=>{throw Error('unexpected verifier')}});assert.equal(r.status,401);});
test('enabled organizer endpoint returns owner-scoped list',async()=>{const owner='12345678-1234-1234-1234-123456789abc';const r=await routeMembership(new Request('https://www.onlinelottopool.com/api/membership/pools',{headers:{Authorization:'Bearer example'}}),{enabled:true,verifyAccessToken:async()=>({id:owner,emailVerified:true}),listPools:async(o,b,i,l)=>{assert.equal(o,owner);assert.equal(l,20);return {pools:[]};}});assert.equal(r.status,200);assert.deepEqual(await r.json(),{pools:[]});});
test('public endpoint refuses missing trusted IP',async()=>{const r=await routeMembership(new Request('https://www.onlinelottopool.com/api/membership/lookup',{method:'POST'}),{enabled:true},{});assert.equal(r.status,503);});
test('unknown membership route returns not found',async()=>{const r=await routeMembership(new Request('https://www.onlinelottopool.com/api/membership/unknown'),{enabled:true});assert.equal(r.status,404);});
