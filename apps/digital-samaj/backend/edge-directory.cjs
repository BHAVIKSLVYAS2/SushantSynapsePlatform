// Cloudflare asynchronous adaptation; app rules remain owned by this module.
const A=require('../../../packages/database/async-arrays.cjs');
'use strict';
const {fail}=require('../../../server/http');
const {age,directoryQuery,familiesByMembership,directoryResults}=require('./directory-rules.cjs');
async function directory({repo,ctx,kind,url}){
 const {samajId,sec}=ctx,query=directoryQuery(url);
 let familiesByPerson;
 if(kind==='person'){
  const visibleFamilies=new Map((await repo.all('family',samajId)).filter(f=>sec.can('family.view',f)&&(f.status==='VERIFIED'||sec.can('family.edit',f))).map(f=>[f.id,sec.project(f)]));
  const memberships=(await repo.sql.prepare("SELECT m.person_id,m.family_id FROM [samaj].[samaj_memberships] m JOIN [samaj].[samaj_persons] p ON p.id=m.person_id WHERE p.samaj_id=? AND m.end_date=''").all(samajId));
  familiesByPerson=familiesByMembership(visibleFamilies,memberships);
 }
 return directoryResults(await repo.all(kind,samajId),{kind,sec,query,familiesByPerson});
}
async function exportFamily(repo,ctx,id){const f=(await repo.get('family',id,ctx.samajId));ctx.sec.require('report.export',f);ctx.sec.require('family.view',f);if(f.status!=='VERIFIED'&&!ctx.sec.can('family.edit',f))fail(404,'Profile is not published');const members=(await A.map((await repo.sql.prepare('SELECT person_id FROM [samaj].[samaj_memberships] WHERE family_id=?').all(id)),async m=>(await repo.get('person',m.person_id,ctx.samajId)))).filter(p=>p.status!=='ARCHIVED'&&ctx.sec.can('person.view',p)&&(p.status==='VERIFIED'||ctx.sec.can('person.edit',p))).map(p=>ctx.sec.project(p));const ids=new Set(members.map(p=>p.id));const edges=(await repo.sql.prepare('SELECT r.* FROM [samaj].[samaj_relationships] r JOIN [samaj].[samaj_persons] p ON p.id=r.person_id WHERE p.samaj_id=?').all(ctx.samajId));const relatives=[];for(let depth=0;depth<3;depth++){const known=new Set(ids);for(const e of edges){if(!known.has(e.person_id)&&!known.has(e.related_id))continue;for(const pid of [e.person_id,e.related_id]){if(ids.has(pid))continue;const p=(await repo.get('person',pid,ctx.samajId));if(p.status==='ARCHIVED'||!ctx.sec.can('person.view',p)||p.status!=='VERIFIED'&&!ctx.sec.can('person.edit',p))continue;ids.add(pid);relatives.push(ctx.sec.project(p));}}if(ids.size>150)break;}
 return {family:ctx.sec.project(f),members,relatives,relationships:edges.filter(e=>ids.has(e.person_id)&&ids.has(e.related_id)).map(({person_id,related_id,type})=>({personId:person_id,relatedId:related_id,type}))};}
module.exports={directory,exportFamily,age};
