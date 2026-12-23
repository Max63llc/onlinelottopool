'use strict';
const {authenticateOrganizer}=require('./organizer-auth.cjs');
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const reply=(status,body)=>({status,headers:{'Cache-Control':'no-store','Content-Type':'application/json'},body});
const exact=(b,keys)=>Object.keys(b).length===keys.length&&keys.every(k=>Object.hasOwn(b,k));
const name=v=>typeof v==='string'&&v.trim().length>=1&&v.trim().length<=100&&!/[\x00-\x1f\x7f]/.test(v);
const cap=v=>Number.isInteger(v)&&v>=1&&v<=25;
async function organizerWrite({authorization,method,action,body},deps){
 if(method!=='POST')return reply(405,{error:'Method not allowed'});
 const identity=await authenticateOrganizer(authorization,deps.verifyAccessToken);
 if(!identity)return reply(401,{error:'Sign in required'});
 if(!body||typeof body!=='object'||Array.isArray(body))return reply(400,{error:'Invalid input'});
 const o=identity.ownerId,b=body;
 try{
 let result;
 switch(action){
 case 'create':
 if(!exact(b,['name','game','draw','deadline','cents','limit'])||!name(b.name)||!['Powerball','Mega Millions','Florida Lotto','Other'].includes(b.game)||typeof b.draw!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(b.draw)||typeof b.deadline!=='string'||!/(Z|[+-]\d{2}:\d{2})$/.test(b.deadline)||!Number.isFinite(Date.parse(b.deadline))||!Number.isInteger(b.cents)||b.cents<0||b.cents>10000000||!cap(b.limit))return reply(400,{error:'Invalid input'});
 result=await deps.createPool(o,b.name.trim(),b.game,b.draw,b.deadline,b.cents,b.limit);return result?reply(201,{id:result}):reply(409,{error:'Pool could not be created'});
 case 'edit':
 if(!exact(b,['pool','name','limit'])||!uuid(b.pool)||!name(b.name)||!cap(b.limit))return reply(400,{error:'Invalid input'});
 result=await deps.editPool(o,b.pool,b.name.trim(),b.limit);break;
 case 'close':
 if(!exact(b,['pool'])||!uuid(b.pool))return reply(400,{error:'Invalid input'});
 result=await deps.closePool(o,b.pool);break;
 case 'decision':
 case 'payment':
 if(!exact(b,['pool','request','value'])||!uuid(b.pool)||!uuid(b.request)||typeof b.value!=='boolean')return reply(400,{error:'Invalid input'});
 result=await (action==='decision'?deps.decideRequest:deps.setPayment)(o,b.pool,b.request,b.value);break;
 default:return reply(404,{error:'Not found'});
 }
 return result===true?reply(200,{ok:true}):reply(409,{error:'Action could not be completed'});
 }catch{return reply(503,{error:'Temporarily unavailable'});}
}
module.exports={organizerWrite};
