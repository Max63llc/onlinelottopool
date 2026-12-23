const test=require('node:test'),assert=require('node:assert/strict');
const {organizerInvitation}=require('./organizer-invitation-api.cjs');
const {hashToken}=require('./invitation-token.cjs');
const id='12345678-1234-4321-8123-123456789abc',pool='22345678-1234-4321-8123-123456789abc';
const req={authorization:'Bearer token',method:'POST',action:'rotate',body:{pool,hours:24}};
const verifyAccessToken=async()=>({id,emailVerified:true});
test('only hash stored and token returned once',async()=>{let saved;const r=await organizerInvitation(req,{verifyAccessToken,rotateInvitation:async(o,p,h,t)=>{assert.equal(o,id);assert.equal(p,pool);assert.equal(t,24);saved=h;return pool;}});assert.equal(r.status,201);assert.deepEqual(hashToken(r.body.url.split('#')[1]),saved);assert.equal(r.headers['Cache-Control'],'no-store');});
test('reject invalid or unauthorized requests',async()=>{assert.equal((await organizerInvitation({...req,authorization:null},{verifyAccessToken})).status,401);assert.equal((await organizerInvitation({...req,body:{pool,hours:12}},{verifyAccessToken})).status,400);assert.equal((await organizerInvitation({...req,body:{pool,hours:24,owner:id}},{verifyAccessToken})).status,400);});
test('revocation derives owner',async()=>{const r=await organizerInvitation({...req,action:'revoke',body:{pool,invitation:pool}},{verifyAccessToken,revokeInvitation:async(...a)=>{assert.deepEqual(a,[id,pool,pool]);return true;}});assert.equal(r.status,200);});
