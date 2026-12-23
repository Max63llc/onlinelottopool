const test=require('node:test'),assert=require('node:assert/strict');
const {joinPool}=require('./join-service.cjs');
const {createToken,hashToken}=require('./invitation-token.cjs');
function fixture(){
 const calls=[], input={body:{token:createToken().token,name:' Alex ',email:'A@example.test'},captcha:'test',ip:'192.0.2.1'};
 const deps={rateSecret:Buffer.alloc(32,1),captchaSecret:'test',fetcher:async()=>({ok:true,json:async()=>({success:true,hostname:'www.onlinelottopool.com',action:'join_pool'})}),takeSlot:async(s)=>{calls.push(s);return true;},createRequest:async(...args)=>{calls.push(args);return {poolName:'Test pool'};},sendEmail:async(...args)=>calls.push(args)};
 return {calls,input,deps};
}
test('join validates, limits, creates challenge and sends matching token',async()=>{const {calls,input,deps}=fixture();assert.equal((await joinPool(input,deps)).status,202);assert.deepEqual(calls.slice(0,2),['join_ip','join_email']);assert.equal(calls[2][2],'a@example.test');assert.deepEqual(hashToken(calls[3][1].text.match(/verify\/#([\w-]+)/)[1]),calls[2][3]);});
test('duplicate and delivery failure return same generic response',async()=>{const {input,deps}=fixture();deps.createRequest=async()=>null;const a=await joinPool(input,deps);deps.createRequest=async()=>({poolName:'Test'});deps.sendEmail=async()=>{throw Error('offline')};assert.deepEqual(await joinPool(input,deps),a);});
test('failed CAPTCHA and IP limits prevent creation',async()=>{const {calls,input,deps}=fixture();deps.fetcher=async()=>({ok:false});assert.equal((await joinPool(input,deps)).status,400);assert.deepEqual(calls,['join_ip']);deps.takeSlot=async()=>false;assert.equal((await joinPool(input,deps)).status,429);});
