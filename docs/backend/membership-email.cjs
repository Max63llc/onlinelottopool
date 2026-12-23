'use strict';
const origin='https://www.onlinelottopool.com';
function clean(value){if(typeof value!=='string'||!value.trim()||value.length>100||/[\x00-\x1f\x7f]/.test(value))throw new Error('Invalid pool name');return value.trim();}
function verificationEmail(pool,token){
 const name=clean(pool);
 if(typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token))throw new Error('Invalid token');
 return {subject:'Verify your lottery pool request',text:'You requested to join '+name+'. Confirm your email using this link:\n'+origin+'/verify/#'+token+'\n\nThis does not guarantee membership. If you did not request this, ignore this email.'};
}
function organizerEmail(pool){return {subject:'New verified membership request',text:'A verified membership request is waiting for '+clean(pool)+'. Sign in to your organizer dashboard to review it.\n'+origin+'/'};}
function decisionEmail(pool,approved){if(typeof approved!=='boolean')throw new Error('Invalid decision');return {subject:approved?'Lottery pool request approved':'Lottery pool request declined',text:'Your request to join '+clean(pool)+(approved?' was approved. Contact your organizer through your existing private channel for next steps.':' was declined.')+'\nOnlineLottoPool does not collect contributions or purchase tickets.'};}
module.exports={verificationEmail,organizerEmail,decisionEmail};
