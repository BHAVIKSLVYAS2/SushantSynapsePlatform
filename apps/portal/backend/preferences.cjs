'use strict';
const {resolveAppId}=require('../../../packages/app-registry');

function projectPreferences(stored,apps){
 const available=new Set(apps.filter(app=>app.accessible).map(app=>app.id));
 const favorites=[...new Set(stored.favorites.map(resolveAppId))].filter(id=>available.has(id));
 const seen=new Set();
 const recent=[];
 for(const entry of stored.recent){
  const id=resolveAppId(entry.id);
  if(!available.has(id)||seen.has(id))continue;
  seen.add(id);
  recent.push({...entry,id});
 }
 return {favorites,recent};
}

module.exports={projectPreferences};
