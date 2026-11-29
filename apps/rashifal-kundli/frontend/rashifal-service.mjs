import {rashifalPeriod} from '../../../packages/vedic/rashifal-factors.mjs';
import {composeIntelligentRashifal,localizedTransitAreas,rashifalIntelligenceVersion} from './jyotish-rashifal.mjs';
import {transitSkyForDate,evaluateTransitSample,summarizeTransits,transitRulebook,transitSampling} from '../../../packages/vedic/rashifal-transits.mjs';
import {fields,fail,freeze} from '../../../packages/vedic/diagnostics.mjs';
import {rashifalLibrary,editorialSections} from './rashifal-library.mjs';
import {transitEventsForDate,timelineForRashi,transitTimelineModel} from '../../../packages/vedic/rashifal-timeline.mjs';
import {composeOutlook,outlookModel} from './rashifal-outlook.mjs';
const profile='IN_LAHIRI_DEFAULT_V1';
export function createRashifalService(){
 const readings=new Map(),factors=new Map(),timelines=new Map();
 function put(map,key,value,limit){map.set(key,value);while(map.size>limit)map.delete(map.keys().next().value);}
 return Object.freeze({getReading(input,context){
  fields(input,['rashi','view','language','ruleVersion','calculationProfileId']);fields(context,['now']);
  if(!Number.isInteger(input.rashi)||input.rashi<1||input.rashi>12||!['en','hi','gu'].includes(input.language))fail();
  if(input.ruleVersion!==rashifalLibrary.version||input.calculationProfileId!==profile)fail('MODEL_UNAVAILABLE');
  const period=rashifalPeriod({view:input.view,now:context.now}),key=[period.editorialDate,input.language==='hi'?input.view:period.kind,input.rashi,input.language,input.ruleVersion,profile,transitSampling.id,transitTimelineModel.id,outlookModel.id,rashifalIntelligenceVersion].join('|');
  const skyFor=localDate=>{const k=localDate+'|'+profile;if(!factors.has(k))put(factors,k,transitSkyForDate({localDate,calculationProfileId:profile}),56);return factors.get(k);};
  let reading=readings.get(key);const hit=Boolean(reading);
  if(!reading){const days=period.dates.map(skyFor);
   const samples=days.flatMap(day=>day.samples.map(s=>({...s,rows:evaluateTransitSample({positions:s.positions,rashi:input.rashi})})));
   const grahas=summarizeTransits(samples),noons=samples.filter(s=>s.localTime==='12:00').map(s=>{const moon=s.rows.find(p=>p.body==='Moon');return {localDate:s.localDate,anchorUtc:s.utcInstant,moonRashi:moon.rashi,moonSiderealLongitude:moon.siderealLongitude,relativeHouse:moon.relativeHouse,nearBoundary:moon.nearBoundary,rows:s.rows};});
   const timelineDays=period.dates.map(localDate=>{if(!timelines.has(localDate)){let value;try{value=transitEventsForDate({localDate,calculationProfileId:profile});}catch(error){if(!error.code)throw error;value={localDate,status:'unavailable',diagnostic:error.code,changes:[],contacts:[],evaluations:0};}put(timelines,localDate,value,56);}return timelines.get(localDate);});
   let previous=[],earlier=[];
   if(period.kind==='daily'){
    const noonRows=offset=>{
     const date=new Date(Date.parse(period.editorialDate)-offset*86400000).toISOString().slice(0,10);
     try{
      const noon=skyFor(date).samples.find(sample=>sample.localTime==='12:00');
      return evaluateTransitSample({positions:noon.positions,rashi:input.rashi});
     }catch(error){if(!error.code)throw error;return [];}
    };
    previous=noonRows(1);
    const noonMoon=noons[0]?.rows.find(row=>row.body==='Moon'&&!row.nearBoundary);
    if(noonMoon&&previous.some(row=>row.body==='Moon'&&!row.nearBoundary&&row.rashi===noonMoon.rashi))earlier=noonRows(2);
   }
   const timeline=timelineForRashi({days:timelineDays,rashi:input.rashi});
   reading=freeze({contractVersion:'vedic-rashifal-4',intelligence:input.language==='hi'?composeIntelligentRashifal({period,rashi:input.rashi,grahas,timeline,view:input.view}):null,areaSignals:input.language==='hi'?[]:localizedTransitAreas(grahas,input.view,input.language),period,rashi:input.rashi,requestedLanguage:input.language,...editorialSections(grahas,input.language),timeline,outlook:composeOutlook({grahas,timeline,language:input.language,periodKind:period.kind,previous,earlier}),
    factors:noons,samples:samples.map(({positions,warnings,...sample})=>sample),grahas,
    selection:grahas.map(g=>({body:g.body,houses:g.houses,counts:g.counts,sampleCount:g.sampleCount})),
    publication:{status:rashifalLibrary.status,catalogueDate:rashifalLibrary.catalogueDate,publishedAt:null,editorialDate:period.editorialDate},
    provenance:{ruleVersion:rashifalLibrary.version,factorModel:transitSampling.id,profileId:profile,author:rashifalLibrary.author,source:rashifalLibrary.source,rule:rashifalLibrary.weekly,
     scope:'nine-graha Moon-sign transit classification; no personal prediction or continuous coverage',rulebook:transitRulebook},
    warnings:[...new Set(days.flatMap(day=>day.samples.flatMap(s=>s.warnings)))]});put(readings,key,reading,120);
  }
  return freeze({reading,retrievedAtUtc:new Date(context.now).toISOString(),cache:{hit,key,size:readings.size,factorCount:factors.size}});
 },clear(){readings.clear();factors.clear();timelines.clear();}});
}
