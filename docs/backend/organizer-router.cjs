'use strict';
const {organizerRead}=require('./organizer-read-api.cjs');
const {organizerWrite}=require('./organizer-write-api.cjs');
const {organizerInvitation}=require('./organizer-invitation-api.cjs');
const routes=new Map([
 ['/api/membership/pools',['GET','pools',organizerRead]],
 ['/api/membership/dashboard',['GET','dashboard',organizerRead]],
 ...['create','edit','close','decision','payment'].map(a=>['/api/membership/'+a,['POST',a,organizerWrite]]),
 ...['rotate','revoke'].map(a=>['/api/membership/invitations/'+a,['POST',a,organizerInvitation]])
]);
const json=(status,body)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function routeOrganizer(request,deps){
 const url=new URL(request.url),route=routes.get(url.pathname);
 if(!route)return json(404,{error:'Not found'});
 const [method,action,handler]=route;
 if(request.method!==method)return json(405,{error:'Method not allowed'});
 if(!deps?.enabled)return json(503,{error:'Membership unavailable'});
 const query=Object.create(null);
 for(const [k,v] of url.searchParams){if(Object.hasOwn(query,k))return json(400,{error:'Duplicate query'});query[k]=v;}
 let body;
 if(method==='POST'){
 if(url.search||request.headers.get('origin')!==url.origin||request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return json(400,{error:'Invalid request'});
 try{
 const reader=request.body?.getReader();if(!reader)return json(400,{error:'Missing body'});
 let size=0;const chunks=[];
 for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();return json(413,{error:'Body too large'});}chunks.push(value);}
 body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
 }catch{return json(400,{error:'Invalid JSON'});}
 }
 try{const result=await handler({authorization:request.headers.get('authorization'),method,action,query,body},deps);return json(result.status,result.body);}catch{return json(503,{error:'Temporarily unavailable'});}
}
module.exports={routeOrganizer};
