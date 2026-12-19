const test=require('node:test');
const assert=require('node:assert/strict');
const {lookupCourtCase}=require('../apps/advocate/backend/court-lookup.cjs');
const cnr='ABCD120000012026';
const base={cnr,key:'fixture-key',scope:'lookup-tests',userId:'fixture-user'};
function payload(){
 return {data:{courtCaseData:{cnr,courtName:'Sample court',registrationNumber:'10/2026',caseType:'CC',
  petitioners:['Example A','Example B'],respondents:['Example C'],stageOfCase:'EVIDENCE',
  caseStatus:'PENDING',filingDate:'2026-03-01',nextHearingDate:'2027-01-04',
  caseHistory:'Private provider payload not returned'},entityInfo:{dateModified:'2026-12-18T12:34:00Z'}}};
}
test('normalizes documented case fields and reuses repeated lookups within a workspace',async()=>{
 let calls=0;
 const fetcher=async(url,options)=>{
  calls++;
  assert.equal(url,'https://webapi.ecourtsindia.com/api/partner/case/'+cnr);
  assert.equal(options.headers.Authorization,'Bearer fixture-key');
  assert.equal(options.redirect,'error');
  return Response.json(payload());
 };
 const [first,second]=await Promise.all([lookupCourtCase({...base,fetcher}),lookupCourtCase({...base,fetcher})]);
 assert.equal(calls,1);
 assert.deepEqual(second,first);
 assert.deepEqual(first,{fields:{cnr,title:'Example A; Example B v. Example C',number:'10/2026',
  court:'Sample court',petitioner:'Example A; Example B',respondent:'Example C',filingDate:'2026-03-01',
  stage:'Evidence',status:'Pending',courtStage:'EVIDENCE',courtCaseType:'CC',
  courtHearingDate:'2027-01-04',courtRecordDate:'2026-12-18'},updatedAt:'2026-12-18T12:34:00.000Z'});
 await lookupCourtCase({...base,fetcher});
 assert.equal(calls,1);
 await lookupCourtCase({...base,scope:'other-workspace',fetcher});
 assert.equal(calls,2);
});
test('refuses invalid CNRs, missing configuration and mismatched provider records',async()=>{
 const noCall=()=>assert.fail('provider must not be called');
 await assert.rejects(lookupCourtCase({...base,cnr:'https://example.test',fetcher:noCall}),{status:400});
 await assert.rejects(lookupCourtCase({...base,key:'',fetcher:noCall}),{status:503});
 await assert.rejects(lookupCourtCase({...base,scope:'not-found',fetcher:async()=>new Response(null,{status:404})}),{status:404});
 await assert.rejects(lookupCourtCase({...base,scope:'wrong-case',fetcher:async()=>Response.json({data:{courtCaseData:{cnr:'ABCD120000022026',courtName:'Another court'}}})}),{status:502});
});
