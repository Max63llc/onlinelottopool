export function poolInput(fields){
 const name=fields.name.trim(),game=fields.game,draw=fields.draw,deadline=fields.deadline;
 if(!name||name.length>100||/[\x00-\x1f\x7f]/.test(name)||!['Powerball','Mega Millions','Florida Lotto','Other'].includes(game)||!/^\d{4}-\d{2}-\d{2}$/.test(draw)||!/(Z|[+-]\d{2}:\d{2})$/.test(deadline)||!Number.isFinite(Date.parse(deadline)))throw Error('Invalid pool details');
 if(!/^\d{1,6}(\.\d{1,2})?$/.test(fields.contribution)||!/^\d{1,2}$/.test(fields.limit))throw Error('Invalid contribution or limit');
 const [whole,fraction='']=fields.contribution.split('.');
 const cents=Number(whole)*100+Number(fraction.padEnd(2,'0')),limit=Number(fields.limit);
 if(cents>10000000||limit<1||limit>25)throw Error('Invalid contribution or limit');
 return {name,game,draw,deadline,cents,limit};
}
export function mountPoolForm({form,client,status,onCreated}){
 const button=form.querySelector('button[type=submit]');
 form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(button.disabled||!form.reportValidity())return;
 button.disabled=true;
 try{
 const fields=Object.fromEntries(['name','game','draw','deadline','contribution','limit'].map(k=>[k,form.elements.namedItem(k).value]));
 const result=await client.create(poolInput(fields));
 status.textContent='Pool created.';
 await onCreated(result.id);
 }catch{status.textContent='Unable to complete pool creation. Check your pool list before retrying.';}
 finally{button.disabled=false;}
 });
}
