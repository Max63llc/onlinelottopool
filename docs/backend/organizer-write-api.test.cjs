const test=require('node:test'),assert=require('node:assert/strict');
const {organizerWrite}=require('./organizer-write-api.cjs');
const id='12345678-1234-4321-8123-123456789abc',pool='22345678-1234-4321-8123-123456789abc';
const base={authorization:'Bearer token',method:'POST',action:'payment',body:{pool,request:pool,value:true}};
const deps={verifyAccessToken:async()=>({id,emailVerified:true}),setPayment:async(...args)=>{assert.deepEqual(args,[id,pool,pool,true]);return true;},decideRequest:async()=>false,editPool:async()=>true,closePool:async()=>true,createPool:async()=>pool};
test('payment uses verified owner',async()=>assert.equal((await organizerWrite(base,deps)).status,200));
test('reject owner override, invalid cap and unauthorized',async()=>{assert.equal((await organizerWrite({...base,body:{...base.body,owner:id}},deps)).status,400);assert.equal((await organizerWrite({...base,authorization:null},deps)).status,401);assert.equal((await organizerWrite({...base,action:'edit',body:{pool,name:'Test',limit:26}},deps)).status,400);});
test('decision conflict and closure',async()=>{assert.equal((await organizerWrite({...base,action:'decision'},deps)).status,409);assert.equal((await organizerWrite({...base,action:'close',body:{pool}},deps)).status,200);});
test('create validates input',async()=>{const body={name:'Test',game:'Powerball',draw:'2027-01-01',deadline:'2027-01-01T12:00:00Z',cents:1000,limit:25};assert.equal((await organizerWrite({...base,action:'create',body},deps)).status,201);assert.equal((await organizerWrite({...base,action:'create',body:{...body,cents:-1}},deps)).status,400);});
