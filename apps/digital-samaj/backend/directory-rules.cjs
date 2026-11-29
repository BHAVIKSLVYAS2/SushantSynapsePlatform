'use strict';
const {fail}=require('../../../server/http');

function age(dob){
 const birth=new Date(dob+'T00:00:00Z'),today=new Date();
 const beforeBirthday=today.getUTCMonth()<birth.getUTCMonth()||
  (today.getUTCMonth()===birth.getUTCMonth()&&today.getUTCDate()<birth.getUTCDate());
 return today.getUTCFullYear()-birth.getUTCFullYear()-(beforeBirthday?1:0);
}

function directoryQuery(url){
 const q=(url.searchParams.get('q')||'').toLocaleLowerCase(),offset=Number(url.searchParams.get('offset')||0);
 if(!Number.isInteger(offset)||offset<0||q.length>200)fail(400,'Invalid query');
 const fields=['gotra','nativeVillage','currentCity','district','state','occupation','qualification','maritalStatus','code','familyCode'];
 const filters=Object.fromEntries(fields.map(k=>[k,(url.searchParams.get(k)||'').trim().toLocaleLowerCase()]).filter(([,v])=>v));
 if(Object.values(filters).some(v=>v.length>200))fail(400,'Filter is too long');
 const min=url.searchParams.has('minAge')&&url.searchParams.get('minAge')!==''?Number(url.searchParams.get('minAge')):null,max=url.searchParams.has('maxAge')&&url.searchParams.get('maxAge')!==''?Number(url.searchParams.get('maxAge')):null;
 if([min,max].some(v=>v!==null&&(!Number.isInteger(v)||v<0||v>130))||min!==null&&max!==null&&min>max)fail(400,'Invalid age range');
 return {q,offset,filters,min,max};
}

function familiesByMembership(visibleFamilies,memberships){
 const familiesByPerson=new Map();
 for(const membership of memberships){
  const family=visibleFamilies.get(membership.family_id);
  if(!family)continue;
  const families=familiesByPerson.get(membership.person_id)||[];
  families.push(family);
  familiesByPerson.set(membership.person_id,families);
 }
 return familiesByPerson;
}

function directoryResults(records,{kind,sec,query,familiesByPerson}){
 const {q,offset,filters,min,max}=query;
 const rows=records.filter(r=>r.status!=='ARCHIVED'&&sec.can('directory.search',r)&&sec.can(kind+'.view',r)&&(sec.can(kind+'.edit',r)||r.status==='VERIFIED')).map(r=>{
  const p=sec.project(r);if(kind==='person'){const families=familiesByPerson.get(r.id)||[];p.familyCodes=families.map(f=>f.code);p.gotras=[...new Set(families.map(f=>f.gotra).filter(Boolean))];}return p;
 }).filter(r=>{
  if(q&&!Object.entries(r).filter(([k])=>!['privacy','revision'].includes(k)).some(([,v])=>typeof v==='string'&&v.toLocaleLowerCase().includes(q)))return false;
  if(!Object.entries(filters).every(([k,v])=>{const value=k==='familyCode'?r.familyCodes:k==='gotra'&&kind==='person'?r.gotras:r[k];return Array.isArray(value)?value.some(s=>s.toLocaleLowerCase().includes(v)):String(value||'').toLocaleLowerCase().includes(v);}))return false;
  if(min!==null||max!==null){if(!r.dob)return false;const years=age(r.dob);if(min!==null&&years<min||max!==null&&years>max)return false;}return true;
 });
 return {items:rows.slice(offset,offset+50),total:rows.length};
}

module.exports={age,directoryQuery,familiesByMembership,directoryResults};
