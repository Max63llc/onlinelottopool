'use strict';
const {routeOrganizer}=require('./organizer-router.cjs');
const {routePublic}=require('./public-router.cjs');
const publicPaths=new Set(['lookup','join','resend','confirm'].map(x=>'/api/membership/'+x));
async function routeMembership(request,deps,context){
 const path=new URL(request.url).pathname;
 if(!path.startsWith('/api/membership/'))return null;
 if(deps?.enabled!==true)return new Response(JSON.stringify({error:'Membership service unavailable'}),{status:503,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
 return publicPaths.has(path)?routePublic(request,deps,context):routeOrganizer(request,deps);
}
module.exports={routeMembership};
