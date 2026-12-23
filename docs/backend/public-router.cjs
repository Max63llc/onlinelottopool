'use strict';
const {lookupInvitation}=require('./invitation-lookup-service.cjs');
const {joinPool}=require('./join-service.cjs');
const {resendMembership}=require('./resend-service.cjs');
const {confirmMembership}=require('./confirmation-service.cjs');
const json=(status,body)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
async function routePublic(request,deps,context){
 const url=new URL(request.url),action=url.pathname;
 const keys={'/api/membership/lookup':['token'],'/api/membership/join':['token','name','email','captcha'],'/api/membership/resend':['token','email','captcha'],'/api/membership/confirm':['token','captcha']}[action];
 if(!keys)return json(404,{error:'Not found'});
 if(request.method!=='POST')return json(405,{error:'Method not allowed'});
 if(!deps?.enabled||!context?.trustedIp)return json(503,{error:'Membership unavailable'});
 if(url.search||request.headers.get('origin')!==url.origin||request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return json(400,{error:'Invalid request'});
 try{
 const reader=request.body?.getReader();if(!reader)return json(400,{error:'Missing body'});
 const chunks=[];let size=0;
 for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();return json(413,{error:'Body too large'});}chunks.push(value);}
 const b=JSON.parse(Buffer.concat(chunks).toString('utf8'));
 if(!b||typeof b!=='object'||Array.isArray(b)||Object.keys(b).length!==keys.length||!keys.every(k=>Object.hasOwn(b,k)&&typeof b[k]==='string'))return json(400,{error:'Invalid input'});
 const ip=context.trustedIp;
 const r=action.endsWith('/lookup')?await lookupInvitation({token:b.token,ip},deps):action.endsWith('/join')?await joinPool({body:{token:b.token,name:b.name,email:b.email},captcha:b.captcha,ip},deps):action.endsWith('/resend')?await resendMembership({...b,ip},deps):await confirmMembership({...b,ip},deps);
 return json(r.status,r.body);
 }catch{return json(400,{error:'Invalid request'});}
}
module.exports={routePublic};
