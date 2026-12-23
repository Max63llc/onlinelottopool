'use strict';
const {hashToken}=require('./invitation-token.cjs');
function validateRequest(body){
 if(!body||typeof body!=='object'||Array.isArray(body))throw new Error('Invalid request');
 const keys=Object.keys(body);
 if(keys.length!==3||!['token','name','email'].every(k=>Object.hasOwn(body,k)))throw new Error('Invalid request fields');
 if(typeof body.name!=='string'||typeof body.email!=='string')throw new Error('Invalid request');
 const name=body.name.trim(),email=body.email.trim().toLowerCase();
 if(!name||name.length>100||/[\x00-\x1f\x7f]/.test(body.name))throw new Error('Invalid name');
 if(email.length>254||/[\x00-\x20\x7f]/.test(email)||! /^[^@]+@[^@.]+(?:\.[^@.]+)+$/.test(email))throw new Error('Invalid email');
 return {name,email,invitationHash:hashToken(body.token)};
}
module.exports={validateRequest};
