'use strict';
const {validateRequest}=require('./request-validation.cjs');
const {createToken}=require('./invitation-token.cjs');
const {rateKey}=require('./rate-keys.cjs');
const {verifyTurnstile}=require('./turnstile.cjs');
const {verificationEmail}=require('./membership-email.cjs');
const accepted=()=>({status:202,body:{message:'If eligible, a new verification email will be sent.'}});
async function resendMembership({token,email,captcha,ip},deps){
 let request,ipKey,emailKey;
 try{request=validateRequest({token,email,name:'Resend'});ipKey=rateKey(deps.rateSecret,'ip',ip);emailKey=rateKey(deps.rateSecret,'email',request.email);}catch{return {status:400,body:{message:'Invalid request.'}};}
 try{
 if(!await deps.takeSlot('resend_ip',ipKey))return {status:429,body:{message:'Please try again later.'}};
 if(!await verifyTurnstile({token:captcha,secret:deps.captchaSecret,action:'resend_email',fetcher:deps.fetcher}))return {status:400,body:{message:'Verification failed.'}};
 if(!await deps.takeSlot('resend_email',emailKey))return accepted();
 const challenge=createToken();
 const result=await deps.resendChallenge(request.invitationHash,request.email,challenge.hash);
 if(result){try{await deps.sendEmail(request.email,verificationEmail(result.poolName,challenge.token));}catch{deps.reportDeliveryFailure?.();}}
 return accepted();
 }catch{return {status:503,body:{message:'Service temporarily unavailable.'}};}
}
module.exports={resendMembership};
