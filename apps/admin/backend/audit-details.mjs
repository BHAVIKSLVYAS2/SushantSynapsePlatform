const clean=value=>value.replace(/\b[a-f0-9]{64,128}\b/gi,'[redacted]').replace(/\bauthorization\s*[:=]\s*(?:bearer\s+)?\S+/gi,'authorization=[redacted]').replace(/\b(password|token|secret|cookie)\s*[:=]\s*(?:"[^"]*"|'[^']*'|\S+)/gi,'$1=[redacted]');
export const id=value=>typeof value==='string'&&/^[a-zA-Z0-9_-]{1,200}$/.test(value)&&! /^[a-f0-9]{64,128}$/i.test(value)?value:undefined;
export function detailsFor(action,raw,actions,allowedValues){
 let data;try{data=JSON.parse(raw);}catch{return {};}
 if(!data||typeof data!=='object'||!actions.includes(action))return {};
 const safe={};
 if(typeof data.reason==='string')safe.reason=clean(data.reason).slice(0,500);
 for(const key of ['userId','masterAdminUserId','previousUserId','appId'])if(id(data[key]))safe[key]=id(data[key]);
 for(const key of ['role','previousMasterRole'])if(allowedValues.has(data[key]))safe[key]=data[key];
 if(action==='OrganisationProvisioned'&&Array.isArray(data.appIds))safe.appIds=data.appIds.slice(0,50).map(id).filter(Boolean);
 for(const key of ['before','after']){
  const value=data[key];
  if(value===null||allowedValues.has(value))safe[key]=value;
  else if(value&&typeof value==='object'){
   const change={};for(const field of ['role','status'])if(allowedValues.has(value[field]))change[field]=value[field];
   if(action==='LicenceUpdated'||action==='OrganisationLimitsUpdated'){
    if(action==='LicenceUpdated'&&id(value.appId))change.appId=id(value.appId);
    for(const field of ['staffLimit','clientLimit'])if(value[field]===null||(Number.isSafeInteger(value[field])&&value[field]>=0))change[field]=value[field];
    if(action==='LicenceUpdated')for(const field of ['startsAt','endsAt','readOnlyUntil'])if(value[field]===null||(typeof value[field]==='string'&&Number.isFinite(Date.parse(value[field]))&&new Date(value[field]).toISOString()===value[field]))change[field]=value[field];
   }
   if(Object.keys(change).length)safe[key]=change;
  }
 }
 if(action==='ClientAccessClearedForRestore'&&Number.isSafeInteger(data.links)&&data.links>=0)safe.links=data.links;
 return safe;
}
export const platformActions=['SuperAdminBootstrapped','PlatformRecoveryExportCreated'];
export function platformDetails(action,raw){
 if(action!=='PlatformRecoveryExportCreated')return {};
 let data;try{data=JSON.parse(raw);}catch{return {};}
 if(!data||typeof data!=='object')return {};
 const safe={};
 if(typeof data.reason==='string')safe.reason=clean(data.reason).slice(0,500);
 if(data.scope==='AllOrganisations')safe.scope=data.scope;
 for(const key of ['includesAccountHashes','includesDocuments','excludesSessions'])if(typeof data[key]==='boolean')safe[key]=data[key];
 return safe;
}
