'use strict';
const {hashToken}=require('./invitation-token.cjs');
const {timingSafeEqual}=require('node:crypto');
function publicInvitation(token,row,now=Date.now()){
 let hash;
 try{hash=hashToken(token);}catch{return null;}
 if(!row||!Buffer.isBuffer(row.token_hash)||row.token_hash.length!==32||!timingSafeEqual(hash,row.token_hash))return null;
 if(row.revoked_at!==null||row.closed_at!==null)return null;
 const expires=Date.parse(row.expires_at),deadline=Date.parse(row.deadline);
 if(!Number.isFinite(now)||!Number.isFinite(expires)||!Number.isFinite(deadline)||now>=Math.min(expires,deadline))return null;
 if(typeof row.name!=='string'||typeof row.game!=='string'||typeof row.drawing_date!=='string'||!Number.isInteger(row.contribution_cents)||row.contribution_cents<0)return null;
 return {name:row.name,game:row.game,drawing_date:row.drawing_date,deadline:row.deadline,contribution_cents:row.contribution_cents};
}
module.exports={publicInvitation};
