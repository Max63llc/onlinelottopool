'use strict';
const {randomBytes,createHash}=require('node:crypto');
function hashToken(token){
 if(typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token))throw new Error('Invalid token');
 const bytes=Buffer.from(token,'base64url');
 if(bytes.length!==32||bytes.toString('base64url')!==token)throw new Error('Invalid token');
 return createHash('sha256').update(bytes).digest();
}
function createToken(){const token=randomBytes(32).toString('base64url');return {token,hash:hashToken(token)};}
function expiry(now,deadline,hours){
 if(![24,72,168].includes(hours)||!Number.isSafeInteger(now)||!Number.isSafeInteger(deadline)||deadline<=now)throw new Error('Invalid expiry');
 return Math.min(now+hours*3600000,deadline);
}
module.exports={createToken,hashToken,expiry};
