'use strict';
// query must be a trusted server-side PostgreSQL client; never expose its credentials.
function databaseAdapter(query){
 if(typeof query!=='function')throw new TypeError('Database query required');
 const scalar=async(sql,args)=>{const r=await query(sql,args);return r.rows[0]?.value??null;};
 return {
 dashboard:(o,p)=>scalar('select olp_private.dashboard_data($1,$2) as value',[o,p]),
 listPools:(o,b,i,l)=>scalar('select olp_private.list_pools($1,$2,$3,$4) as value',[o,b,i,l]),
 createPool:(...a)=>scalar('select olp_private.create_pool($1,$2,$3,$4,$5,$6,$7) as value',a),
 editPool:(...a)=>scalar('select olp_private.edit_pool($1,$2,$3,$4) as value',a),
 closePool:(...a)=>scalar('select olp_private.close_pool($1,$2) as value',a),
 decideRequest:(...a)=>scalar('select olp_private.decide_request($1,$2,$3,$4) as value',a),
 setPayment:(...a)=>scalar('select olp_private.set_payment($1,$2,$3,$4) as value',a),
 rotateInvitation:(...a)=>scalar('select olp_private.rotate_invitation($1,$2,$3,$4) as value',a),
 revokeInvitation:(...a)=>scalar('select olp_private.revoke_invitation($1,$2,$3) as value',a),
 // Single statement: function mutation and pool-name projection use a volatile wrapper.
 createRequest:(...a)=>scalar('select olp_private.join_with_pool_name($1,$2,$3,$4) as value',a),
 resendChallenge:(...a)=>scalar('select olp_private.resend_with_pool_name($1,$2,$3) as value',a),
 lookupInvitation:(h)=>scalar('select olp_private.invitation_lookup($1) as value',[h]),
 confirmEmail:(h)=>scalar('select olp_private.confirm_email($1) as value',[h]),
 takeSlot:(s,h)=>scalar('select olp_private.take_rate_slot($1,$2) as value',[s,h])
 };
}
module.exports={databaseAdapter};
