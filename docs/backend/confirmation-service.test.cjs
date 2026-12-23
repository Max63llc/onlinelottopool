const test=require('node:test'),assert=require('node:assert/strict');
const {confirmMembership}=require('./confirmation-service.cjs');
const {createToken}=require('./invitation-token.cjs');
function fixture(){const t=createToken(),calls=[];return {t,calls,input:{token:t.token,captcha:'test',ip:'192.0.2.1'},deps:{rateSecret:Buffer.alloc(32,1),captchaSecret:'test',fetcher:async()=>({ok:true,json:async()=>({success:true,hostname:'www.onlinelottopool.com',action:'confirm_email'})}),takeSlot:async(s)=>{calls.push(s);return true;},confirmEmail:async(h)=>{calls.push(h);return true;}}};}
test('confirmation uses hash and correct rate scope',async()=>{const {t,calls,input,deps}=fixture();assert.equal((await confirmMembership(input,deps)).body.confirmed,true);assert.deepEqual(calls,['confirm_ip',t.hash]);});
test('invalid or expired challenge',async()=>{const {input,deps}=fixture();deps.confirmEmail=async()=>false;assert.equal((await confirmMembership(input,deps)).body.confirmed,false);});
test('rate and CAPTCHA failures prevent confirmation',async()=>{const {calls,input,deps}=fixture();deps.fetcher=async()=>({ok:false});assert.equal((await confirmMembership(input,deps)).status,400);assert.deepEqual(calls,['confirm_ip']);deps.takeSlot=async()=>false;assert.equal((await confirmMembership(input,deps)).status,429);});
