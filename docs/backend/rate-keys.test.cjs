const test=require('node:test'),assert=require('node:assert/strict');
const {rateKey}=require('./rate-keys.cjs');
const key=Buffer.alloc(32,1);
test('email normalization and key rotation',()=>{assert.deepEqual(rateKey(key,'email',' A@example.test '),rateKey(key,'email','a@example.test'));assert.notDeepEqual(rateKey(key,'email','a@example.test'),rateKey(Buffer.alloc(32,2),'email','a@example.test'));});
test('IP canonicalization',()=>{assert.deepEqual(rateKey(key,'ip','2001:0db8:0:0:0:0:0:1'),rateKey(key,'ip','2001:db8::1'));assert.deepEqual(rateKey(key,'ip','::ffff:192.0.2.1'),rateKey(key,'ip','192.0.2.1'));});
test('reject invalid inputs',()=>{assert.throws(()=>rateKey(Buffer.alloc(8),'ip','192.0.2.1'));assert.throws(()=>rateKey(key,'ip','192.0.2.1, 192.0.2.2'));assert.throws(()=>rateKey(key,'email','bad'));assert.throws(()=>rateKey(key,'unknown','test'));});
