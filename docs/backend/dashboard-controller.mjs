// UI adapter receives data, never HTML. Session handled by organizer client.
export function dashboardController({client,render,status}){
 let current=null,busy=false;
 async function load(pool){
 if(busy)return false;
 busy=true;current=null;
 try{const data=await client.dashboard(pool);render(data);current=pool;status('');return true;}
 catch{render(null);status('Unable to load pool.');return false;}
 finally{busy=false;}
 }
 async function change(action,request,value){
 if(busy||!current||!['decision','payment'].includes(action)||typeof value!=='boolean')return false;
 const pool=current;busy=true;
 try{await client[action](pool,request,value);}
 catch{status('Action could not be completed. Refresh before retrying.');return false;}
 finally{busy=false;}
 const refreshed=await load(pool);
 if(!refreshed)status('Change saved, but refresh failed. Reload the dashboard.');
 return refreshed;
 }
 return {load,approve:r=>change('decision',r,true),decline:r=>change('decision',r,false),setPaid:(r,v)=>change('payment',r,v)};
}
