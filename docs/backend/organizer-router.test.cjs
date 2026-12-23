const test=require('node:test'),assert=require('node:assert/strict');
const {routeOrganizer}=require('./organizer-router.cjs');
const origin='https://www.onlinelottopool.com',id='12345678-1234-4321-8123-123456789abc';
const deps={enabled:true,verifyAccessToken:async()=>({id,emailVerified:true}),listPools:async()=>[],closePool:async()=>true};
test('disabled by default and private reads',async()=>{const req=new Request(origin+'/api/membership/pools',{headers:{authorization:'Bearer token'}});assert.equal((await routeOrganizer(req,{})).status,503);const r=await routeOrganizer(req,deps);assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');});
test('duplicate query rejected',async()=>assert.equal((await routeOrganizer(new Request(origin+'/api/membership/pools?limit=1&limit=2'),deps)).status,400));
const post=(body,site=origin)=>new Request(origin+'/api/membership/close',{method:'POST',headers:{origin:site,'content-type':'application/json',authorization:'Bearer token'},body});
test('same origin and bounded JSON',async()=>{assert.equal((await routeOrganizer(post(JSON.stringify({pool:id})),deps)).status,200);assert.equal((await routeOrganizer(post('{}','https://other.example'),deps)).status,400);assert.equal((await routeOrganizer(post('x'.repeat(9000)),deps)).status,413);});
