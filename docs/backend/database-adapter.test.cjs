const test=require('node:test'),assert=require('node:assert/strict');
const {databaseAdapter}=require('./database-adapter.cjs');
test('user input remains separate from SQL',async()=>{const input="x'); drop table pools;--";const db=databaseAdapter(async(sql,args)=>{assert.equal(sql,'select olp_private.edit_pool($1,$2,$3,$4) as value');assert.deepEqual(args,['owner','pool',input,25]);return {rows:[{value:true}]};});assert.equal(await db.editPool('owner','pool',input,25),true);});
test('false and null remain distinct',async()=>{assert.equal(await databaseAdapter(async()=>({rows:[{value:false}]})).confirmEmail(Buffer.alloc(32)),false);assert.equal(await databaseAdapter(async()=>({rows:[]})).dashboard('o','p'),null);});
test('database errors propagate',async()=>{await assert.rejects(databaseAdapter(async()=>{throw Error('offline');}).listPools('o',null,null,20),/offline/);});
