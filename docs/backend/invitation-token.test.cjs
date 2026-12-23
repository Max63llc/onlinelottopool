const test=require('node:test');
const assert=require('node:assert/strict');
const {createToken,hashToken,expiry}=require('./invitation-token.cjs');
test('random tokens and deterministic hashes',()=>{const a=createToken(),b=createToken();assert.equal(a.token.length,43);assert.equal(a.hash.length,32);assert.deepEqual(hashToken(a.token),a.hash);assert.notEqual(a.token,b.token);});
test('reject malformed tokens',()=>{for(const v of [null,'','x'.repeat(44),'!'.repeat(43),'A'.repeat(42)+'B'])assert.throws(()=>hashToken(v));});
test('expiry bounded by deadline',()=>{assert.equal(expiry(0,3600000,24),3600000);assert.equal(expiry(0,999999999,24),86400000);assert.throws(()=>expiry(100,99,24));assert.throws(()=>expiry(0,999999999,1));});
