'use strict';
const {authenticateOrganizer}=require('./organizer-auth.cjs');
const {createToken}=require('./invitation-token.cjs');
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const reply=(status,body)=>({status,headers:{'Cache-Control':'no-store','Content-Type':'application/json'},body});
async function organizerInvitation({authorization,method,action,body},deps){
 if(method!=='POST')return reply(405,{error:'Method not allowed'});
 const identity=await authenticateOrganizer(authorization,deps.verifyAccessToken);
 if(!identity)return reply(401,{error:'Sign in required'});
 if(!body||typeof body!=='object'||Array.isArray(body)||!uuid(body.pool)||Object.keys(body).length!==2)return reply(400,{error:'Invalid input'});
 try{
 if(action==='rotate'&&Object.hasOwn(body,'hours')&&[24,72,168].includes(body.hours)){
 const {token,hash}=createToken();
 const id=await deps.rotateInvitation(identity.ownerId,body.pool,hash,body.hours);
 return id?reply(201,{id,url:'https://www.onlinelottopool.com/invite/#'+token}):reply(409,{error:'Invitation unavailable'});
 }
 if(action==='revoke'&&Object.hasOwn(body,'invitation')&&uuid(body.invitation)){
 return await deps.revokeInvitation(identity.ownerId,body.pool,body.invitation)===true?reply(200,{ok:true}):reply(409,{error:'Invitation unavailable'});
 }
 return reply(400,{error:'Invalid input'});
 }catch{return reply(503,{error:'Temporarily unavailable'});}
}
module.exports={organizerInvitation};
