'use strict';
async function verifyTurnstile({token,secret,action,fetcher=globalThis.fetch}){
 if(typeof token!=='string'||!token||token.length>2048||typeof secret!=='string'||!secret||!['join_pool','resend_email','confirm_email'].includes(action))return false;
 try{
 const response=await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret,response:token}),signal:AbortSignal.timeout(5000)});
 if(!response.ok)return false;
 const data=await response.json();
 return data.success===true&&data.action===action&&['onlinelottopool.com','www.onlinelottopool.com'].includes(data.hostname);
 }catch{return false;}
}
module.exports={verifyTurnstile};
