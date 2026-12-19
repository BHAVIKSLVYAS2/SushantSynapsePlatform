const {validDate}=require('./schema.js');
const ENDPOINT='https://webapi.ecourtsindia.com/api/partner/case/';
const stages={FILING:'Filing',PLEADINGS:'Pleadings',EVIDENCE:'Evidence',ARGUMENTS:'Arguments',MEDIATION:'Mediation',JUDGMENT:'Judgment',EXECUTION:'Execution',APPEAL:'Appeal'};
const statuses={PENDING:'Pending',DISPOSED:'Closed',ACTIVE:'Active'};
const pending=new Map(),recent=new Map(),usage=new Map();
const ttl=5*60*1000;

const clean=(value,max=500)=>typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,max):'';
const parties=value=>Array.isArray(value)?clean(value.map(name=>clean(name)).filter(Boolean).join('; ')):'';
const date=value=>typeof value==='string'&&validDate(value)?value:'';
const choice=(list,key)=>Object.hasOwn(list,key)?list[key]:'';
function problem(status,message){return Object.assign(Error(message),{status});}

function normalize(payload,cnr){
 const data=payload?.data??payload,record=data?.courtCaseData;
 if(record?.cnr!==cnr||!clean(record.courtName))throw problem(502,'The lookup returned incomplete or unmatched case details.');
 const petitioner=parties(record.petitioners),respondent=parties(record.respondents);
 const stage=clean(record.stageOfCaseRaw)||clean(record.stageOfCase).replaceAll('_',' ');
 const number=clean(record.registrationNumber)||clean(record.filingNumber);
 const caseType=clean(record.caseType,40);
 const courtroom=clean(record.courtNo)||(Number.isInteger(record.courtNo)&&record.courtNo>0?String(record.courtNo):'');
 const title=clean(record.caseTitle)||clean(petitioner&&respondent?`${petitioner} v. ${respondent}`:petitioner||respondent);
 const modified=Date.parse(data.entityInfo?.dateModified);
 const updatedAt=Number.isFinite(modified)?new Date(modified).toISOString():'';
 return {
  fields:Object.fromEntries(Object.entries({
   cnr,title,number,court:clean(record.courtName),courtroom,
   judge:clean(record.judgeName),petitioner,respondent,acts:clean(record.actsAndSections),
   filingDate:date(record.filingDate),stage:choice(stages,record.stageOfCase),
   status:choice(statuses,record.caseStatus),courtStage:stage,courtCaseType:caseType,
   courtHearingDate:date(record.nextHearingDate),courtRecordDate:date(updatedAt.slice(0,10))
  }).filter(([,value])=>value)),
  updatedAt
 };
}

async function fetchCase(cnr,key,fetcher){
 let response;
 try{
  response=await fetcher(ENDPOINT+cnr,{
   headers:{Authorization:`Bearer ${key}`,Accept:'application/json'},
   redirect:'error',signal:AbortSignal.timeout(8000)
  });
 }catch{throw problem(502,'The court data provider could not be reached. Try again or continue manually.');}
 if(response.status===404)throw problem(404,'This CNR was not found by the court data provider. Check the number or continue manually.');
 if(!response.ok)throw problem(502,'Court lookup is currently unavailable. You can continue manually.');
 try{return normalize(await response.json(),cnr);}
 catch(error){if(error.status)throw error;throw problem(502,'The court data provider returned an invalid response.');}
}

async function lookupCourtCase({cnr:input,key,scope,userId,fetcher=fetch}){
 const cnr=typeof input==='string'?input.trim().toUpperCase():'';
 if(!/^[A-Z0-9]{16}$/.test(cnr))throw problem(400,'Enter a 16-character CNR.');
 if(!key)throw problem(503,'Court lookup is not configured. You can still enter case details manually.');
 const now=Date.now(),cacheKey=JSON.stringify([scope,cnr]),actorKey=JSON.stringify([scope,userId]);
 for(const [id,entry] of recent)if(entry.expires<=now)recent.delete(id);
 for(const [id,entry] of usage)if(entry.expires<=now)usage.delete(id);
 if(recent.has(cacheKey))return recent.get(cacheKey).value;
 if(pending.has(cacheKey))return pending.get(cacheKey);
 const limit=usage.get(actorKey)||{count:0,expires:now+60000};
 if(limit.count>=10||pending.size>=32||(!usage.has(actorKey)&&usage.size>=1024))throw problem(429,'Too many court lookups. Wait a minute and try again.');
 limit.count++;
 usage.set(actorKey,limit);
 const request=fetchCase(cnr,key,fetcher).then(value=>{
  if(recent.size>=256)recent.delete(recent.keys().next().value);
  recent.set(cacheKey,{value,expires:Date.now()+ttl});
  return value;
 }).finally(()=>pending.delete(cacheKey));
 pending.set(cacheKey,request);
 return request;
}

module.exports={lookupCourtCase};
