const test=require('node:test'),assert=require('node:assert/strict');
const {routePublic}=require('./public-router.cjs');
const origin='https://www.onlinelottopool.com';
const post=(body,site=origin)=>new Request(origin+'/api/membership/confirm',{method:'POST',headers:{origin:site,'content-type':'application/json'},body:JSON.stringify(body)});
const deps={enabled:true,rateSecret:Buffer.alloc(32),takeSlot:async()=>false};
const ctx={trustedIp:'192.0.2.1'};
test('disabled without trusted runtime IP',async()=>assert.equal((await routePublic(post({}),deps,{})).status,503));
test('reject cross origin and extra fields',async()=>{assert.equal((await routePublic(post({},'https://other.example'),deps,ctx)).status,400);assert.equal((await routePublic(post({token:'x',captcha:'x',ip:'fake'}),deps,ctx)).status,400);});
test('bounded request and no cache',async()=>{const r=await routePublic(post({token:'x'.repeat(9000),captcha:'x'}),deps,ctx);assert.equal(r.status,413);assert.equal(r.headers.get('cache-control'),'no-store');});
test('valid confirmation reaches rate limit',async()=>{const r=await routePublic(post({token:Buffer.alloc(32).toString('base64url'),captcha:'x'}),deps,ctx);assert.equal(r.status,429);});

test('lookup returns only public fields',async()=>{const req=new Request(origin+'/api/membership/lookup',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({token:Buffer.alloc(32).toString('base64url')})});const r=await routePublic(req,{...deps,takeSlot:async(scope)=>scope==='lookup_ip',lookupInvitation:async()=>({name:'Example',game:'Powerball',drawing_date:'2026-12-26',deadline:'2026-12-26T20:00:00Z',contribution_cents:1000,email:'private@example.test'})},ctx);assert.equal(r.status,200);assert.equal(Object.keys(await r.json()).length,5);});
