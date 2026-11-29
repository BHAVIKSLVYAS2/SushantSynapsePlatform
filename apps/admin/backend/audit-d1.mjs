// D1 asynchronous implementation. Shares policy and schema with the native services.
import {OrganisationError} from '../../../packages/database/organisation-repository-d1.mjs';
import {detailsFor, platformActions, platformDetails, id} from './audit-details.mjs';
const actions=['OrganisationProvisioned','OrganisationActivated','OrganisationStatusUpdated','OrganisationLimitsUpdated','MasterAdminTransferred','MasterInvitationRevoked','MasterInvitationReissued','MemberInvited','MemberInvitationReissued','MemberActivated','MemberUpdated','MemberInvitationRevoked','LicenceUpdated','ChambersAssignmentUpdated','TournamentAssignmentUpdated','TournamentOrganisationsEnabled','InvitationIdentityCreated','InvitationIdentityActivated','ClientAccessUpdated','ClientAccessClearedForRestore','ClientEntitlementUpdated','LegacyChambersMapped'];
const allowedValues=new Set(['Active','Inactive','Invited','Revoked','Scheduled','Trial','Suspended','Expired','PendingActivation','Closed','Draft','MasterAdmin','Administrator','Staff','Client','Owner','Advocate','Clerk']);
actions.push('PanditAssignmentUpdated');for(const role of ['Dispatcher','Reviewer','Pandit','Customer'])allowedValues.add(role);
export async function organisationAudit(repo,{actorUserId,organisationId,params}){
 const org=(await repo.organisation({actorUserId,organisationId})); // Authorise before inspecting pagination.
 return (await readAudit(repo,{org,params}));
}
export async function platformAudit(repo,{actorUserId,params}){
 (await repo.requireSuperAdmin(actorUserId));
 return (await readAudit(repo,{params,platform:true}));
}
async function readAudit(repo,{org,params,platform=false}){
 const listed=platform?platformActions:actions;
 const bad=()=>{throw new OrganisationError('invalid-input','Use limit 1–50, a positive before cursor and a listed action');};
 for(const key of params.keys())if(!['limit','before','action'].includes(key)||params.getAll(key).length!==1)bad();
 const integer=(key,fallback)=>{if(!params.has(key))return fallback;const value=params.get(key);if(!/^[1-9]\d*$/.test(value))bad();const number=Number(value);if(!Number.isSafeInteger(number))bad();return number;};
 const limit=integer('limit',20),before=integer('before',Number.MAX_SAFE_INTEGER),action=params.get('action')||null;
 if(limit>50||(action&&!listed.includes(action)))bad();
 const rows=(await repo.db.prepare('SELECT id,actorUserId,action,at,details FROM platform_organisation_audit WHERE '+(platform?'organisationId IS NULL':'organisationId=?')+' AND id<?'+(action?' AND action=?':'')+' ORDER BY id DESC LIMIT ?').all(...[...(platform?[]:[org.id]),before,...(action?[action]:[]),limit+1]));
 const events=rows.slice(0,limit).map(row=>({id:row.id,actorUserId:id(row.actorUserId)||'Unavailable',action:listed.includes(row.action)?row.action:'Other governance event',at:row.at,details:platform?platformDetails(row.action,row.details):detailsFor(row.action,row.details,actions,allowedValues)}));
 return {...(platform?{scope:'platform'}:{organisation:{id:org.id,name:org.name}}),events,nextBefore:rows.length>limit?events.at(-1).id:null,actions:listed};
}
