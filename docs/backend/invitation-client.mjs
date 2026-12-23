// Staged browser client. No third-party requests or token persistence.
export function invitationToken(location){
 const token=location.hash.slice(1);
 if(!/^[A-Za-z0-9_-]{43}$/.test(token))throw new Error('Invalid invitation');
 return token;
}
export function invitationClient(fetcher=globalThis.fetch){
 async function call(action,body){
 const response=await fetcher('/api/membership/'+action,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',body:JSON.stringify(body)});
 const data=await response.json();
 if(!response.ok)throw new Error(response.status===429?'Please try again later.':'Invitation service unavailable.');
 return data;
 }
 return {
 lookup:token=>call('lookup',{token}),
 join:(token,name,email,captcha)=>call('join',{token,name,email,captcha}),
 resend:(token,email,captcha)=>call('resend',{token,email,captcha}),
 confirm:(token,captcha)=>call('confirm',{token,captcha})
 };
}
