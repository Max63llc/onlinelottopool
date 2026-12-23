import test from 'node:test';
import assert from 'node:assert/strict';
import {mountInvitation} from './invitation-form.mjs';
function fixture(){
 const button={disabled:false},status={textContent:''},fields=new Map(),handlers={};
 const form={querySelector:()=>button,reportValidity:()=>true,elements:{namedItem:k=>({value:k==='name'?' Alex ':' alex@example.test '})},reset(){this.resetCalled=true},addEventListener:(k,v)=>handlers[k]=v};
 const details={querySelector:k=>{if(!fields.has(k))fields.set(k,{});return fields.get(k);}};
 return {form,details,status,button,fields,handlers,location:{hash:'#'+'A'.repeat(43)}};
}
const pool={name:'<script>example</script>',game:'Powerball',drawing_date:'2026-12-26',deadline:'2026-12-26T23:00:00Z',contribution_cents:1000};
test('loads details as text and submits verified request',async()=>{const f=fixture();let args;await mountInvitation({...f,client:{lookup:async()=>pool,join:async(...a)=>{args=a}},captcha:async a=>{assert.equal(a,'join_pool');return 'proof'}});assert.equal(f.button.disabled,false);assert.equal(f.fields.get('[data-field="name"]').textContent,pool.name);await f.handlers.submit({preventDefault(){}});assert.deepEqual(args,['A'.repeat(43),'Alex','alex@example.test','proof']);assert.equal(f.form.resetCalled,true);assert.match(f.status.textContent,/verification email/);});
test('invalid invitation stays disabled',async()=>{const f=fixture();await mountInvitation({...f,location:{hash:'#bad'},client:{lookup:async()=>{throw Error('must not call')}}});assert.equal(f.button.disabled,true);});
test('missing CAPTCHA prevents submission',async()=>{const f=fixture();let called=false;await mountInvitation({...f,client:{lookup:async()=>pool,join:async()=>{called=true}},captcha:async()=>null});await f.handlers.submit({preventDefault(){}});assert.equal(called,false);assert.equal(f.button.disabled,false);assert.match(f.status.textContent,/Unable/);});
