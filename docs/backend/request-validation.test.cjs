const test=require('node:test'),assert=require('node:assert/strict');
const {validateRequest}=require('./request-validation.cjs');
const base={token:'A'.repeat(43),name:' Alex ',email:' Alex@Example.com '};
test('normalizes valid request',()=>{const r=validateRequest(base);assert.equal(r.name,'Alex');assert.equal(r.email,'alex@example.com');assert.equal(r.invitationHash.length,32);assert.equal(r.token,undefined);});
test('rejects privileged fields and malformed input',()=>{for(const b of [null,[],{...base,paid:true},{...base,status:'approved'},{...base,name:' '},{...base,name:'A\nB'},{...base,email:'a@b'},{...base,email:'a b@example.com'},{...base,token:'bad'}])assert.throws(()=>validateRequest(b));});
