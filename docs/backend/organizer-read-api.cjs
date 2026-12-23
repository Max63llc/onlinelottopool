'use strict';
const {authenticateOrganizer}=require('./organizer-auth.cjs');
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reply=(status,body)=>({status,headers:{'Cache-Control':'no-store','Content-Type':'application/json','X-Content-Type-Options':'nosniff'},body});
async function organizerRead({authorization,method,action,query={}},deps){
 if(method!=='GET')return reply(405,{error:'Method not allowed'});
 const identity=await authenticateOrganizer(authorization,deps.verifyAccessToken);
 if(!identity)return reply(401,{error:'Sign in required'});
 try{
 if(action==='dashboard'){
 if(typeof query.pool!=='string'||!uuid.test(query.pool)||Object.keys(query).some(k=>k!=='pool'))return reply(400,{error:'Invalid pool'});
 const data=await deps.dashboard(identity.ownerId,query.pool);
 return data?reply(200,data):reply(404,{error:'Pool not found'});
 }
 if(action==='pools'){
 if(Object.keys(query).some(k=>!['before','beforeId','limit'].includes(k)))return reply(400,{error:'Invalid query'});
 const {before=null,beforeId=null,limit='20'}=query;
 if((before===null)!==(beforeId===null)||before!==null&&(typeof before!=='string'||!Number.isFinite(Date.parse(before))||typeof beforeId!=='string'||!uuid.test(beforeId))||typeof limit!=='string'||!/^\d{1,2}$/.test(limit)||Number(limit)<1||Number(limit)>50)return reply(400,{error:'Invalid pagination'});
 return reply(200,await deps.listPools(identity.ownerId,before,beforeId,Number(limit)));
 }
 return reply(404,{error:'Not found'});
 }catch{return reply(503,{error:'Temporarily unavailable'});}
}
module.exports={organizerRead};
