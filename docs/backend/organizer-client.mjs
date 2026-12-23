export function organizerClient(getAccessToken,fetcher=globalThis.fetch){
 async function call(path,body){
 const token=await getAccessToken();
 if(typeof token!=='string'||!token||/[\r\n]/.test(token))throw new Error('Sign in required');
 const headers={Authorization:'Bearer '+token};
 if(body!==undefined)headers['Content-Type']='application/json';
 const response=await fetcher('/api/membership/'+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',credentials:'same-origin',redirect:'error',referrerPolicy:'no-referrer'});
 if(!response.ok)throw new Error(response.status===401?'Sign in required':response.status===409?'Action could not be completed':'Membership service unavailable');
 return response.json();
 }
 return {
 list:({before,beforeId,limit=20}={})=>{const q=new URLSearchParams({limit:String(limit)});if(before&&beforeId){q.set('before',before);q.set('beforeId',beforeId);}return call('pools?'+q);},
 dashboard:pool=>call('dashboard?'+new URLSearchParams({pool})),
 create:({name,game,draw,deadline,cents,limit})=>call('create',{name,game,draw,deadline,cents,limit}),
 edit:(pool,name,limit)=>call('edit',{pool,name,limit}),
 close:pool=>call('close',{pool}),
 decision:(pool,request,value)=>call('decision',{pool,request,value}),
 payment:(pool,request,value)=>call('payment',{pool,request,value}),
 rotate:(pool,hours)=>call('invitations/rotate',{pool,hours}),
 revoke:(pool,invitation)=>call('invitations/revoke',{pool,invitation})
 };
}
