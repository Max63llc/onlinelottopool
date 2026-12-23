'use strict';
const {hashToken}=require('./invitation-token.cjs');
const {rateKey}=require('./rate-keys.cjs');
const {verifyTurnstile}=require('./turnstile.cjs');
async function confirmMembership({token,captcha,ip},deps){
 let hash,key;
 try{hash=hashToken(token);key=rateKey(deps.rateSecret,'ip',ip);}catch{return {status:400,body:{message:'Invalid confirmation request.'}};}
 try{
 if(!await deps.takeSlot('confirm_ip',key))return {status:429,body:{message:'Please try again later.'}};
 if(!await verifyTurnstile({token:captcha,secret:deps.captchaSecret,action:'confirm_email',fetcher:deps.fetcher}))return {status:400,body:{message:'Verification failed.'}};
 const confirmed=await deps.confirmEmail(hash);
 return {status:200,body:{confirmed:confirmed===true,message:confirmed===true?'Email confirmed. Your organizer can now review your request.':'This link is invalid, expired or already used.'}};
 }catch{return {status:503,body:{message:'Service temporarily unavailable.'}};}
}
module.exports={confirmMembership};
