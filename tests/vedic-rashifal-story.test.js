const {test}=require('node:test'),assert=require('node:assert/strict');
const g=(body,supportive,obstructed,uncertain=0)=>({body,sampleCount:8,counts:{supportive,obstructed,uncertain,'rule-unresolved':0}});
test('coherent Rashifal distinguishes simultaneous support, obstruction, variation and uncertainty without random prose',async()=>{
 const {composeRashifalStory}=await import('../apps/rashifal-kundli/frontend/rashifal-story.mjs'),{composeEveryday}=await import('../apps/rashifal-kundli/frontend/rashifal-everyday.mjs');
 const cases=[['support',[g('Venus',8,0)]],['resistance',[g('Mars',0,8)]],['both',[g('Venus',8,0),g('Mars',0,8)]],['variable',[g('Venus',4,4)]],['quiet',[]],['quiet',[g('Mercury',7,0,1)]],['quiet',[g('Rahu',8,0)]]];
 for(const language of ['en','hi','gu'])for(const [pattern,grahas]of cases){
  const base=composeEveryday({moon:{houses:[3]},mood:'supportive',language}),input={base,grahas,mood:'supportive',language};const before=JSON.stringify(input),r=composeRashifalStory(input);
  assert.equal(r.narrative.pattern,pattern);assert.equal(r.paragraphs.length,2);assert.ok(r.headline&&r.rhythm&&r.takeawayLabel);assert.equal(r.timing,null);assert.equal(JSON.stringify(input),before);assert.deepEqual(r,composeRashifalStory(input));
  if(pattern==='both'){assert.equal(r.narrative.supportBody,'Venus');assert.equal(r.narrative.obstructedBody,'Mars');}if(pattern==='variable')assert.equal(r.narrative.supportBody,r.narrative.obstructedBody);
  if(language!=='en')assert.match(r.paragraphs.join(' '),language==='hi'?/[\u0900-\u097f]/:/[\u0a80-\u0aff]/);
  const uncertain=composeRashifalStory({...input,mood:'uncertain',base:composeEveryday({moon:{houses:[3]},mood:'uncertain',language})});assert.equal(uncertain.narrative.pattern,'uncertain');assert.equal(uncertain.narrative.supportBody,null);assert.equal(uncertain.areas.length,0);
 }
});
test('all twelve themes have pattern-dependent headlines and weekly variation keeps its scope',async()=>{
 const {composeRashifalStory}=await import('../apps/rashifal-kundli/frontend/rashifal-story.mjs'),{composeEveryday}=await import('../apps/rashifal-kundli/frontend/rashifal-everyday.mjs');
 for(const language of ['en','hi','gu']){const titles=new Set();for(let house=1;house<=12;house++){
  const base=composeEveryday({moon:{houses:[house]},mood:'supportive',language});const input={base,grahas:[g('Venus',8,0)],mood:'supportive',language};const a=composeRashifalStory(input),b=composeRashifalStory({...input,grahas:[g('Venus',8,0),g('Mars',0,8)]});assert.notEqual(a.headline,b.headline);titles.add(a.headline);assert.equal(a.areas.length,3);
 }assert.equal(titles.size,12);
 const base=composeEveryday({moon:{houses:[1,2,3,4]},mood:'mixed',language});assert.equal(composeRashifalStory({base,grahas:[],mood:'mixed',language}).mode,'broad');
 }
});
test('only available, inside, classified Moon status changes receive narrative timing',async()=>{
 const {composeOutlook}=await import('../apps/rashifal-kundli/frontend/rashifal-outlook.mjs');const grahas=[{...g('Moon',4,4),houses:[3]}];const event={body:'Moon',kind:'ingress',utcInstant:'2026-10-25T13:52:00Z',intervalMembership:'inside',affected:[{body:'Moon',fromStatus:'supportive',toStatus:'obstructed'}]};
 const run=(status,events)=>composeOutlook({grahas,language:'en',timeline:{status,events}}).everyday;
 assert.ok(run('available',[event]).timing);assert.equal(run('partial',[event]).timing,null);assert.equal(run('available',[]).timing,null);assert.equal(run('available',[{...event,intervalMembership:'boundary-uncertain'}]).timing,null);assert.equal(run('available',[{...event,affected:[]}]).timing,null);
});
test('daily focus varies with observed Moon houses and skips uncertain placements',async()=>{
 const {composeDailyFocus}=await import('../apps/rashifal-kundli/frontend/rashifal-story.mjs');
 const {createRashifalService}=await import('../apps/rashifal-kundli/frontend/rashifal-service.mjs');
 const {rashifalLibrary}=await import('../apps/rashifal-kundli/frontend/rashifal-library.mjs');
 const service=createRashifalService(), start=Date.parse('2026-11-25T06:00Z');
 for(const language of ['en','hi','gu']){
  const options={view:'today',language,ruleVersion:rashifalLibrary.version,calculationProfileId:'IN_LAHIRI_DEFAULT_V1'};
  const headlines=new Set();
  for(let offset=0;offset<7;offset++){
   const now=start+offset*86400000;
   const {reading}=service.getReading({...options,rashi:1},{now});
   const focus=reading.outlook.dailyFocus;
   const moon=reading.grahas.find(graha=>graha.body==='Moon');
   const observed=moon.observations.find(o=>o.utcInstant===focus.sampledAt);
   assert(!observed.nearBoundary);
   assert.equal(focus.house,observed.relativeHouse);
   assert(focus.basis.includes(observed.localTime));
   assert.equal(Boolean(focus.shift),moon.observations.some(o=>!o.nearBoundary&&o.relativeHouse!==focus.house));
   headlines.add(focus.headline);
   const previous=service.getReading({...options,rashi:1,view:'tomorrow'},{now:now-86400000});
   assert.deepEqual(previous.reading.outlook.dailyFocus,focus);
  }
  assert(headlines.size>=3);
  const rashiHeadlines=new Set(Array.from({length:12},(_,i)=>service.getReading({...options,rashi:i+1},{now:start}).reading.outlook.dailyFocus.headline));
  assert.equal(rashiHeadlines.size,12);
  assert.equal(service.getReading({...options,rashi:1,view:'weekly'},{now:start}).reading.outlook.dailyFocus,null);
  assert.equal(composeDailyFocus({observations:[{relativeHouse:3,nearBoundary:true}]},language),null);
 }
});
test('daily focus follows up on a stable theme and reports only observed changes',async()=>{
 const {composeDailyFocus}=await import('../apps/rashifal-kundli/frontend/rashifal-story.mjs');
 const noon={localTime:'12:00',relativeHouse:4,rashi:4,status:'supportive',utcInstant:'2026-11-29T06:30Z'};
 const moon={observations:[{...noon,localTime:'00:00',relativeHouse:3,rashi:3},noon]};
 const prior=[{...noon,body:'Moon'},{body:'Mercury',rashi:7,status:'supportive'}];
 const base=composeDailyFocus(moon,'en');
 const followUp=composeDailyFocus(moon,'en',prior);
 assert.notEqual(followUp.action,base.action);
 assert.match(followUp.shift,/00:00 IST.*different sign from the 12:00 observation/);
 assert.equal(followUp.comparison,null);
 const compared=composeDailyFocus(moon,'en',prior,[{body:'Mercury',observations:[{...noon,rashi:8}]}]);
 assert.match(compared.headline,/Mercury/);
 assert.match(compared.comparison,/Scorpio.*previous noon.*Libra/);
 const blocked=composeDailyFocus(moon,'en',prior,[{body:'Mercury',observations:[{...noon,rashi:8,nearBoundary:true}]}]);
 assert.equal(blocked.comparison,null);
});
