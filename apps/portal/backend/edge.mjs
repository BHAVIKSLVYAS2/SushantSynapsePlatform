import registry from '../../../packages/app-registry/index.js';
import preferencesView from './preferences.cjs';
import {body,fail,json,owner,access} from '../../../server/edge-http.mjs';
import {appIds} from '../../../packages/auth/edge.mjs';
import {emptySupport,validateSupport} from '../frontend/support-engine.mjs';
const {apps,resolveAppId}=registry;
export async function portal({route,request,repo,user,env}){
 const disabled=env?.FREE_MODE==='true'&&env.FULL_APPS!=='true'?['digital-samaj','batchfee-lite']:[];
 const enabled=app=>app.status==='Available'&&!disabled.includes(app.id);
 const method=request.method,params=new URL(request.url).searchParams;
 if(route==='support'&&method==='GET'){const value=await repo.setting('platform-support');return json(value?.isActive?value:{...emptySupport});}
 if(!user)fail(401,'Please sign in');
 if(route==='platform/support'){owner(user);if(method==='GET')return json(await repo.setting('platform-support')||{...emptySupport});if(method==='PUT'){let value;try{value=validateSupport(await body(request,4096));}catch(e){fail(e.status||400,e.message);}await repo.commit([repo.settingWrite('platform-support',value),repo.audit(user.name,'Updated support settings','platform-support',{})]);return json(value);}fail(405,'Method not allowed');}
 if(route==='platform'&&method==='GET'){
  const view=params.get('view');
  if(view==='team')owner(user);
  const result={name:'Sushant Synapse Platform',domain:'apps.sushantsynapse.com',canManageTeam:user.role==='Owner',user:await repo.user(user.id),apps:apps.map(a=>({...a,...(disabled.includes(a.id)?{status:'Unavailable',description:'Unavailable in the free cloud workspace.'}:{}),accessible:enabled(a)&&(a.public||access(user,a.id))}))};
  if(view==='home')return json(result);
  if(user.role==='Owner'){result.team=await repo.users();for(const u of result.team)u.appIds=await repo.access(u.id);}
  if(view==='team')return json(result);
  const prefs=await repo.preferences(user.id);
  result.preferences=preferencesView.projectPreferences(prefs,result.apps);
  return json(result);
 }
 if(route==='platform/preferences'&&method==='PATCH'){const b=await body(request),favorites=appIds(b.favorites);if(favorites.some(id=>!apps.find(a=>a.id===id)?.public&&!access(user,id)))fail(403,'You do not have access to that app');const prefs={...await repo.preferences(user.id),favorites};await repo.commit([repo.preferenceWrite(user.id,prefs)]);return json(prefs);}
 if(/^platform\/apps\/[^/]+\/launch$/.test(route)&&method==='POST'){const app=apps.find(a=>a.id===resolveAppId(route.split('/')[2]));if(!app||!enabled(app))fail(404,'This app is unavailable');if(!app.public&&!access(user,app.id))fail(403,'Ask the platform owner for app access');if(params.get('recent')==='0')return json({path:app.path});const prefs=await repo.preferences(user.id);prefs.recent=[{id:app.id,at:new Date().toISOString()},...prefs.recent.filter(r=>resolveAppId(r.id)!==app.id)].slice(0,12);await repo.commit([repo.preferenceWrite(user.id,prefs)]);return json({path:app.path});}
 if(/^platform\/access\/[^/]+$/.test(route)&&method==='PATCH'){owner(user);const target=await repo.user(route.split('/')[2]);if(!target)fail(404,'User not found');if(target.role==='Owner')fail(400,'Owners always have access to available apps');const ids=appIds((await body(request)).appIds);await repo.commit([...repo.accessWrites(target.id,ids),repo.audit(user.name,'Updated app access','users',target)]);return json({appIds:ids});}
 fail(404,'Not found');
}
