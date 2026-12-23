const test=require('node:test'),assert=require('node:assert/strict');
const {databaseAdapter}=require('./database-adapter.cjs');
test('user input remains separate from SQL',async()=>{const input="x'); drop table pools;--";const db=databaseAdapter(async(sql,args)=>{assert.equal(sql,'select olp_private.edit_pool($1,$2,$3,$4) as value');assert.deepEqual(args,['owner','pool',input,25]);return {rows:[{value:true}]};});assert.equal(await db.editPool('owner','pool',input,25),true);});
test('false and null remain distinct',async()=>{assert.equal(await databaseAdapter(async()=>({rows:[{value:false}]})).confirmEmail(Buffer.alloc(32)),false);assert.equal(await databaseAdapter(async()=>({rows:[]})).dashboard('o','p'),null);});
test('database errors propagate',async()=>{await assert.rejects(databaseAdapter(async()=>{throw Error('offline');}).listPools('o',null,null,20),/offline/);});

require('node:test')('invitation lookup parameterizes hash',async()=>{const h=Buffer.alloc(32);const a=require('./database-adapter.cjs').databaseAdapter(async(sql,args)=>{require('node:assert/strict').equal(sql,'select olp_private.invitation_lookup($1) as value');require('node:assert/strict').deepEqual(args,[h]);return {rows:[{value:{name:'Example'}}]};});require('node:assert/strict').deepEqual(await a.lookupInvitation(h),{name:'Example'});});
