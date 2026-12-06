const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),crypto=require('node:crypto');
function browser(){const data=new Map();const context=vm.createContext({crypto:crypto.webcrypto,structuredClone,console,Uint32Array,localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}});for(const file of ['engine.bundle.js','storage.js'])vm.runInContext(fs.readFileSync('apps/tournament-lite/frontend/'+file,'utf8'),context);return context;}
test('Browser engine retains all six sports and formats and guards invalid or stale local writes',()=>{
 const c=browser(),local=c.TournamentLocal;local.load();
 for(const sport of ['Cricket','Badminton','Table Tennis','Pickleball','Chess','Carrom'])for(const format of ['Knockout','League / Round Robin','League + Knockout','Group Stage + Knockout']){
  let t=local.save('',{name:sport+' Cup',sport,format,mode:sport==='Cricket'?'Teams':'Singles'});
  t=local.save('/'+t.id,{revision:t.revision,type:'participants',input:{participants:['One','Two','Three','Four'].map((name,i)=>({name,seed:i+1}))}});
  t=local.save('/'+t.id,{revision:t.revision,type:'generate',input:{}});assert.ok(t.matches.length);
  assert.throws(()=>local.save('/'+t.id,{revision:1,type:'details',input:{}}),/changed/);
 }
 assert.equal(local.load().tournaments.length,24);const before=c.localStorage.getItem(local.key);assert.throws(()=>local.save('',{name:'Invalid',sport:'Unknown'}),/sport/);assert.equal(c.localStorage.getItem(local.key),before);
});
test('Retired edge tournament routes never initialise the shared database',async()=>{
 const {edgeApi}=await import('../server/edge-index.mjs');let touched=false;const env={PUBLIC_ORIGIN:'https://example.test',PLATFORM_DB:{prepare(){touched=true;throw Error('DB accessed');}}};
 for(const path of ['/api/tournament-lite','/api/tournament-lite/public/old','/api/tournament-lite/organisations/old'])for(const method of ['GET','POST']){const response=await edgeApi(new Request(env.PUBLIC_ORIGIN+path,{method}),env);assert.equal(response.status,410);}
 assert.equal(touched,false);
});
test('Tournament Lite is public and has no assignable workspace roles',async()=>{
 const {apps}=require('../packages/app-registry');assert.equal(apps.find(a=>a.id==='tournament-lite').public,true);const {assignmentAppIds,assignmentRoles}=await import('../packages/auth/app-roles.mjs');assert.equal(assignmentAppIds.includes('tournament-lite'),false);assert.equal(assignmentRoles('tournament-lite').length,0);
});
