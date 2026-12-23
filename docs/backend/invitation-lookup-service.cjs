'use strict';
const {hashToken}=require('./invitation-token.cjs');
const {rateKey}=require('./rate-keys.cjs');
async function lookupInvitation({token,ip},deps){
 let hash,key;
 try{hash=hashToken(token);key=rateKey(deps.rateSecret,'ip',ip);}catch{return {status:400,body:{message:'Invalid invitation.'}};}
 try{
 if(!await deps.takeSlot('lookup_ip',key))return {status:429,body:{message:'Please try again later.'}};
 const row=await deps.lookupInvitation(hash);
 if(!row)return {status:404,body:{message:'Invitation unavailable.'}};
 const {name,game,drawing_date,deadline,contribution_cents}=row;
 return {status:200,body:{name,game,drawing_date,deadline,contribution_cents}};
 }catch{return {status:503,body:{message:'Service temporarily unavailable.'}};}
}
module.exports={lookupInvitation};
