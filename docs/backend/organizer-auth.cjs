'use strict';
// Reference adapter: verifyAccessToken must validate token with trusted auth provider,
// including issuer, audience, expiry and verified email. Never decode without verification.
async function authenticateOrganizer(authorization,verifyAccessToken){
 if(typeof authorization!=='string'||authorization.length>8192)return null;
 const match=/^Bearer ([A-Za-z0-9._~-]+)$/i.exec(authorization);
 if(!match||typeof verifyAccessToken!=='function')return null;
 try{
 const identity=await verifyAccessToken(match[1]);
 if(!identity||identity.emailVerified!==true||typeof identity.id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identity.id))return null;
 return {ownerId:identity.id.toLowerCase()};
 }catch{return null;}
}
module.exports={authenticateOrganizer};
