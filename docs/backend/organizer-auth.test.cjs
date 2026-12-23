const test=require('node:test'),assert=require('node:assert/strict');
const {authenticateOrganizer}=require('./organizer-auth.cjs');
const id='12345678-1234-4321-8123-123456789abc';
test('only verified provider identity becomes owner',async()=>{assert.deepEqual(await authenticateOrganizer('Bearer token',async t=>{assert.equal(t,'token');return {id,emailVerified:true,role:'admin'};}),{ownerId:id});});
test('reject malformed and missing credentials',async()=>{for(const header of [null,'Basic token','Bearer a b','Bearer ','Bearer '+ 'a'.repeat(9000)])assert.equal(await authenticateOrganizer(header,async()=>{assert.fail('unexpected verification');}),null);});
test('reject unverified or invalid identity and provider failure',async()=>{for(const identity of [null,{id,emailVerified:false},{id:'bad',emailVerified:true},{id}])assert.equal(await authenticateOrganizer('Bearer token',async()=>identity),null);assert.equal(await authenticateOrganizer('Bearer token',async()=>{throw Error('offline');}),null);});
