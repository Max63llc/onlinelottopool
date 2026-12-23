export function renderDashboard(root,data,actions){
 const doc=root.ownerDocument;
 root.replaceChildren();
 const add=(parent,tag,value)=>{const e=doc.createElement(tag);e.textContent=String(value);parent.append(e);return e;};
 if(!data){add(root,'p','No pool loaded.');return;}
 add(root,'h2',data.pool.name);
 const money=c=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
 const summary=add(root,'dl','');
 for(const [label,value] of [['Approved',data.summary.approved],['Pending',data.summary.pending],['Collected',money(data.summary.collected_cents)],['Outstanding',money(data.summary.outstanding_cents)]]){
 add(summary,'dt',label);add(summary,'dd',value);
 }
 const list=add(root,'ul','');
 for(const person of data.participants){
 const item=add(list,'li','');
 add(item,'strong',person.name);add(item,'p',person.email);add(item,'p',person.status);
 const button=(label,fn)=>{const b=add(item,'button',label);b.type='button';b.addEventListener('click',async()=>{if(b.disabled)return;b.disabled=true;try{await fn();}finally{b.disabled=false;}});};
 if(person.status==='pending'){button('Approve',()=>actions.approve(person.id));button('Decline',()=>actions.decline(person.id));}
 if(person.status==='approved')button(person.paid?'Mark unpaid':'Mark paid',()=>actions.setPaid(person.id,!person.paid));
 }
}
