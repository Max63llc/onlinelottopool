const test=require('node:test'),assert=require('node:assert/strict');
const {organizerRead}=require('./organizer-read-api.cjs');
const id='12345678-1234-4321-8123-123456789abc',pool='22345678-1234-4321-8123-123456789abc';
const req={authorization:'Bearer token',method:'GET',action:'dashboard',query:{pool}};
const deps={verifyAccessToken:async()=>({id,emailVerified:true}),dashboard:async(o,p)=>{assert.equal(o,id);assert.equal(p,pool);return {pool:p};},listPools:async(o,b,i,l)=>{assert.equal(o,id);assert.equal(l,20);return [];}};
test('dashboard derives owner and disables caching',async()=>{const r=await organizerRead(req,deps);assert.equal(r.status,200);assert.equal(r.headers['Cache-Control'],'no-store');});
test('reject owner override and missing authentication',async()=>{assert.equal((await organizerRead({...req,query:{pool,owner:'other'}},deps)).status,400);assert.equal((await organizerRead({...req,authorization:null},deps)).status,401);});
test('history and invalid pagination',async()=>{assert.equal((await organizerRead({...req,action:'pools',query:{}},deps)).status,200);assert.equal((await organizerRead({...req,action:'pools',query:{limit:'99'}},deps)).status,400);});
test('not found and infrastructure failure',async()=>{assert.equal((await organizerRead(req,{...deps,dashboard:async()=>null})).status,404);assert.equal((await organizerRead(req,{...deps,dashboard:async()=>{throw Error('private');}})).status,503);});
