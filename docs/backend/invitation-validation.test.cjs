const test=require('node:test'),assert=require('node:assert/strict');
const {createToken}=require('./invitation-token.cjs');
const {publicInvitation}=require('./invitation-validation.cjs');
const {token,hash}=createToken();
const now=Date.parse('2030-01-01T00:00:00Z');
const row={token_hash:hash,revoked_at:null,closed_at:null,expires_at:'2030-01-02T00:00:00Z',deadline:'2030-01-03T00:00:00Z',name:'Test pool',game:'Powerball',drawing_date:'2030-01-03',contribution_cents:1000,owner_email:'private@example.test',owner_id:'private'};
test('public fields only',()=>assert.deepEqual(Object.keys(publicInvitation(token,row,now)).sort(),['contribution_cents','deadline','drawing_date','game','name']));
test('invalid and revoked tokens denied',()=>{assert.equal(publicInvitation(createToken().token,row,now),null);assert.equal(publicInvitation(token,{...row,revoked_at:row.expires_at},now),null);assert.equal(publicInvitation(token,{...row,closed_at:row.expires_at},now),null);});
test('expiry and deadline fail closed',()=>{for(const changes of [{expires_at:'bad'},{expires_at:'2030-01-01T00:00:00Z'},{deadline:'2030-01-01T00:00:00Z'}])assert.equal(publicInvitation(token,{...row,...changes},now),null);});
