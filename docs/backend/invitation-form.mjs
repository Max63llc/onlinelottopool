// Staged controller; provider widget and browser client are injected at launch.
export async function mountInvitation({form,details,status,location,client,captcha}){
 const token=location.hash.slice(1);
 const submit=form.querySelector('button[type=submit]');
 submit.disabled=true;
 if(!/^[A-Za-z0-9_-]{43}$/.test(token)){status.textContent='Invalid invitation.';return;}
 try{
 const pool=await client.lookup(token);
 for(const key of ['name','game','drawing_date','deadline','contribution_cents']){
 const node=details.querySelector('[data-field="'+key+'"]');
 if(node)node.textContent=key==='contribution_cents'?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(pool[key]/100):key==='deadline'?new Date(pool[key]).toLocaleString('en-US',{timeZone:'America/New_York',timeZoneName:'short'}):String(pool[key]);
 }
 }catch{status.textContent='Invitation unavailable.';return;}
 submit.disabled=false;
 form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(submit.disabled||!form.reportValidity())return;
 submit.disabled=true;
 try{
 const name=form.elements.namedItem('name').value.trim(),email=form.elements.namedItem('email').value.trim();
 const proof=await captcha('join_pool');
 if(!proof)throw new Error('CAPTCHA required');
 await client.join(token,name,email,proof);
 form.reset();
 status.textContent='If eligible, a verification email will be sent. Check your inbox.';
 }catch{status.textContent='Unable to submit. Please try again.';}
 finally{submit.disabled=false;}
 });
}
