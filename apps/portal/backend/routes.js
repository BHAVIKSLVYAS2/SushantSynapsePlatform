const {apps,resolveAppId}=require('../../../packages/app-registry');
const {projectPreferences}=require('./preferences.cjs');
const {fail,readBody}=require('../../../server/http');
function createPortal({store,auth}){
const {owner,hasAppAccess,validAppIds}=auth;
return async function handle({route,method,req,json,user}){
    const params=new URL(req?.url||'/','http://localhost').searchParams;
    if(route==='platform'&&method==='GET'){
      const view=params.get('view');
      if(view==='team')owner(user);
      const result={name:'Sushant Synapse Platform',domain:'apps.sushantsynapse.com',canManageTeam:user.role==='Owner',user:store.user(user.id),apps:apps.map(a=>({...a,accessible:a.status==='Available'&&(a.public||hasAppAccess(user,a.id))}))};
      if(view==='home')return json(200,result);
      if(user.role==='Owner')result.team=store.users().map(u=>({...u,appIds:store.access(u.id)}));
      if(view==='team')return json(200,result);
      const preferences=store.preferences(user.id);
      result.preferences=projectPreferences(preferences,result.apps);
      return json(200,result);
    }
    if(route==='platform/preferences'&&method==='PATCH'){
      const input=await readBody(req),favorites=validAppIds(input.favorites);
      if(favorites.some(id=>!apps.find(a=>a.id===id)?.public&&!hasAppAccess(user,id)))fail(403,'You do not have access to that app');
      const preferences={...store.preferences(user.id),favorites};store.setPreferences(user.id,preferences);return json(200,preferences);
    }
    if(/^platform\/apps\/[^/]+\/launch$/.test(route)&&method==='POST'){
      const app=apps.find(a=>a.id===resolveAppId(route.split('/')[2]));if(!app||app.status!=='Available')fail(404,'This app is unavailable');
      if(!app.public&&!hasAppAccess(user,app.id))fail(403,'Ask the platform owner for app access');
      if(params.get('recent')==='0')return json(200,{path:app.path});
      const prefs=store.preferences(user.id);prefs.recent=[{id:app.id,at:new Date().toISOString()},...prefs.recent.filter(r=>r.id!==app.id)].slice(0,12);store.setPreferences(user.id,prefs);return json(200,{path:app.path});
    }
    if(/^platform\/access\/[^/]+$/.test(route)&&method==='PATCH'){
      owner(user);const target=store.user(route.split('/')[2]);if(!target)fail(404,'User not found');if(target.role==='Owner')fail(400,'Owners always have access to available apps');
      const input=await readBody(req),ids=validAppIds(input.appIds);store.transaction(()=>{store.setAccess(target.id,ids);store.audit(user.name,'Updated app access','users',target);});return json(200,{appIds:ids});
    }

fail(404,'Not found');
};
}
module.exports={createPortal};
