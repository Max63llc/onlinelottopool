'use strict';
const {createHmac}=require('node:crypto');
const {isIP}=require('node:net');
function rateKey(secret,kind,value){
 if(!Buffer.isBuffer(secret)||secret.length<32||typeof value!=='string')throw Error('Invalid rate key input');
 let normalized=value.trim().toLowerCase();
 if(kind==='ip'){
 if(!isIP(normalized)||normalized.includes('%'))throw Error('Invalid trusted IP');
 if(isIP(normalized)===6){normalized=new URL('http://['+normalized+']/').hostname.slice(1,-1);if(normalized.startsWith('::ffff:')){const parts=normalized.slice(7).split(':');if(parts.length===2){const a=parseInt(parts[0],16),b=parseInt(parts[1],16);normalized=[a>>8,a&255,b>>8,b&255].join('.');}}}
 }else if(kind==='email'){
 if(normalized.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)||/[\x00-\x1f\x7f]/.test(normalized))throw Error('Invalid email');
 }else throw Error('Invalid rate key kind');
 return createHmac('sha256',secret).update('olp-rate-v1\0'+kind+'\0'+normalized).digest();
}
module.exports={rateKey};
