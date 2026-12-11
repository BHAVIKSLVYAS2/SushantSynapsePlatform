import {downloadWithLink} from '/shared/download.mjs';
import {learningCopy} from './learning-copy.mjs';
import {takeDraft} from '/shared/nishi-handoff.mjs';
import {audioText} from './audio-copy.mjs';
import {mantras} from './library-core.mjs';
import {audioPractice} from './audio-practice.mjs';
import {mountChapterReader} from './chapter-reader.mjs';
import {renderCertificate} from './certificate.mjs';
import {pdfBlob} from '/shared/canvas-pdf.mjs';
import {read,write,command,certificate,commitPracticeCommand} from './storage.mjs';
const audioSessions=[];
const $=s=>document.querySelector(s),el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const initialUrl=new URL(location.href);
let pendingReading=initialUrl.searchParams.get('reading');
let nishiDraft=takeDraft('japseva');
let state,selectedCertificate,busy=false,epoch=0,view=/^\/mantra-library\/?$/.test(initialUrl.pathname)?'learn':'practice',selectedId=null,query='';
let pendingTaps=0,completionId=null;
const previousViews=[];let restoringView=false;
const practiceHeader=el('header',undefined,'practice-context');
const practiceSummary=el('div'),practiceMantraRow=el('div',undefined,'practice-mantra-row');
const practiceMantra=el('p',undefined,'practice-mantra-name'),practiceAudio=el('section');
practiceAudio.id='practice-audio';practiceHeader.setAttribute('data-language-preserve','');
practiceAudio.hidden=practiceHeader.hidden=true;
practiceMantraRow.append(practiceMantra,practiceAudio);practiceHeader.append(practiceSummary,practiceMantraRow);
$('#practice-back').after(practiceHeader);
let docked=null;
audioSessions.push({stop:()=>docked?.session.stop(),refresh:()=>docked?.session.refresh()});
window.addEventListener('synapse-language-change',translatePractice);
 function translatePractice(){
  const language=window.SynapseLanguage?.get()||'en';
  if(!docked)return;
  docked.session.translate(language);
  docked.speedLabel.textContent=(learningCopy[language]||learningCopy.en).speed;
  docked.speed.setAttribute('aria-label',(learningCopy[language]||learningCopy.en).speed);
  docked.credit.textContent=audioText('Generated with Suno',language);
 }
 function setPractice(request){
  const normalize=text=>text.normalize('NFC').replace(/[\s।॥]+/gu,'');
  const mantra=request&&mantras.find(m=>m.id===request.mantraId&&m.audio&&normalize(m.text)===normalize(request.mantra));
  const key=mantra?request.id:null;
  if((docked?.key??null)===key)return;
  docked?.session.stop();
  docked=null;
  practiceAudio.replaceChildren();
  practiceAudio.hidden=!mantra;
  if(!mantra)return;
  const audio=el('audio'),speedLabel=el('span'),speed=el('select'),speedField=el('label'),credit=el('p',undefined,'muted');
  audio.preload='none';audio.src=mantra.audio;
  for(const rate of [.75,1])speed.append(new Option(rate+'×',rate,rate===1,rate===1));
  speed.onchange=()=>audio.playbackRate=Number(speed.value);
  speedField.append(speedLabel,speed);
  const session=audioPractice(audio,mantra.id,next=>{if(!document.hidden&&(!state||next.version>=state.version))state=next;});
  session.options.append(speedField,credit);
  session.element.append(session.count);
  docked={key,session,speedLabel,speed,credit};
  practiceAudio.append(audio,session.element);
  translatePractice();
 }
function showView(next){
 completionId=null;$('#completion').hidden=true;
 if(next==='learn')getCollection().catch(error=>notice(error.message,true));
 if(next==='new')loadLibraryOptions().catch(error=>notice(error.message,true));
 if(next==='new'&&next!==view&&$('#notice').dataset.error==='false')notice('');
 if(state&&next!==view&&!restoringView){previousViews.push({view,selectedId,query});if(previousViews.length>30)previousViews.shift();}
 $('#main').classList.toggle('library-mode',next==='learn');
 $('#main').classList.toggle('sankalp-setup-mode',next==='new');
 if(next!==view){query='';$('#request-search input').value='';}selectedCertificate=null;selectedId=null;view=next;for(const tab of document.querySelectorAll('[data-tab]'))tab.setAttribute('aria-pressed',String(tab.dataset.tab===view));
 $('#practice').hidden=view==='learn';$('#learn').hidden=view!=='learn';$('#setup').hidden=view!=='new';$('#setup').open=view==='new';
 $('#sankalps').hidden=view==='new';$('#request-search').hidden=!['practice','history'].includes(view);$('#practice-back').hidden=true;$('#stats').hidden=view==='new';$('#certificate').hidden=true;
 $('#workspace h2').textContent=view==='history'?'Completed requests':view==='new'?'New sankalp':'Ongoing practice';
 document.querySelectorAll('audio').forEach(a=>a.pause());audioSessions.forEach(s=>s.stop());if(state)render();
 const panel=view==='learn'?$('#learn'):$('#workspace');panel.classList.remove('view-enter');void panel.offsetWidth;panel.classList.add('view-enter');
}
function notice(message,error=false){$('#notice').textContent=message;$('#notice').dataset.error=String(error);}
function clear(){completionId=null;$('#completion').hidden=true;state=null;selectedCertificate=null;$('#workspace').hidden=true;$('#sankalps').replaceChildren();$('#stats').replaceChildren();$('#certificate').hidden=true;$('#client-form').reset();$('#sankalp-form').reset();fillMantra();$('#sankalp-recipient').replaceChildren();delete $('#sankalp-recipient').dataset.initialized;const c=$('#certificate-canvas');c.width=c.width;}
async function api(path='',body){if(body)return write(command(state,path,body),state.version);if(path.endsWith('/certificate')){state=await read();return certificate(state,path.split('/')[1]);}return read();}
async function load(){const revision=++epoch;try{const data=await api();if(revision!==epoch||document.hidden)return;state=data;$('#workspace').hidden=false;$('#sankalp-form [name=practitioner]').value=data.sankalps.at(-1)?.practitioner||'';showView(view);if(pendingReading){const id=pendingReading;pendingReading=null;showView('learn');const reader=await getCollection();if(revision!==epoch||view!=='learn')return;reader.reveal(id);}if(nishiDraft){const draft=nishiDraft;nishiDraft=null;await loadLibraryOptions();if(revision!==epoch||document.hidden)return;showView('new');mantraSelect.value=mantras.some(m=>m.id===draft.mantraId)?draft.mantraId:'custom';fillMantra();$('#sankalp-form [name=target]').value=draft.target||'';$('#target-unit').value='repetitions';const matches=state.clients.filter(c=>!c.personal&&c.name.toLocaleLowerCase()===draft.name.toLocaleLowerCase());$('#sankalp-recipient').value=matches.length===1?matches[0].id:'';if(!matches.length&&draft.name){$('#client-create').open=true;$('#client-form [name=name]').value=draft.name;}const note=el('p','Nishi draft: review client, mantra and target before saving. No request has been created.','muted');$('#sankalp-form').prepend(note);}audioSessions.forEach(s=>s.refresh?.());notice('');}catch(e){if(revision===epoch)notice(e.message,true);}}
async function mutate(path,body){if(busy||pendingTaps)return;busy=true;const revision=epoch,focusedLabel=document.activeElement?.tagName==='BUTTON'?(document.activeElement.getAttribute('aria-label')||document.activeElement.textContent):null;$('#workspace').inert=true;try{const data=await api(path,body);if(revision!==epoch||document.hidden)return;state=data;selectedCertificate=null;$('#certificate').hidden=true;if(selectedId&&view==='history'&&!data.sankalps.find(s=>s.id===selectedId)?.completedAt){view='practice';$('#workspace h2').textContent='Ongoing practice';document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===view)));}render();notice('Saved.');return true;}catch(e){notice(e.message+' If another tab changed your progress, refresh before trying again.',true);}finally{busy=false;$('#workspace').inert=false;if(focusedLabel&&selectedId)[...$('#sankalps').querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')||b.textContent)===focusedLabel&&!b.disabled)?.focus({preventScroll:true});}}
function showCompletion(request){
 showView('history');
 completionId=request.id;
 const panel=$('#completion');
 panel.querySelector('p').textContent=state.clients.find(c=>c.id===request.clientId).name;
 panel.hidden=false;
 panel.querySelector('h3').focus();
 notice('');
}
$('#completion button').onclick=()=>{const id=completionId;openPractice(id);openCertificate(id);};
async function saveCount(id,action,body){
 if(busy)return;
 const revision=epoch;
 pendingTaps++;
 try{
  const next=await commitPracticeCommand('/'+id+'/'+action,body);
  if(revision===epoch&&state&&next.version>=state.version)state=next;
 }catch(error){if(revision===epoch)notice(error.message,true);}
 finally{
  if(!--pendingTaps&&state){
   const completed=state.sankalps.find(s=>s.id===selectedId&&s.completedAt);
   if(view==='practice'&&completed)showCompletion(completed);
   else{
    const focused=document.activeElement?.closest('#sankalps button');
    const label=focused?.getAttribute('aria-label')||focused?.textContent;
    render();
    if(label)[...$('#sankalps').querySelectorAll('button:not(:disabled)')].find(b=>(b.getAttribute('aria-label')||b.textContent)===label)?.focus({preventScroll:true});
   }
  }
 }
}
function openPractice(id){
 completionId=null;$('#completion').hidden=true;selectedId=id;render();
 window.scrollTo({top:0,behavior:'instant'});
 (document.querySelector('.platform-back')||$('#practice-back')).focus({preventScroll:true});
}
function render(){
 const resume=$('#resume-practice');
 const welcome=$('#practice-welcome'),start=$('#start-practice'),welcomeProgress=$('#welcome-progress');
 const activity=s=>Math.max(Date.parse(s.createdAt),Date.parse(s.history.at(-1)?.at||s.createdAt),Date.parse(s.corrections.at(-1)?.at||s.createdAt));
 const latest=state.sankalps.reduce((best,s)=>!s.completedAt&&(!best||activity(s)>=activity(best))?s:best,null);
 welcome.hidden=view!=='practice'||!!selectedId;
 const firstPractice=!welcome.hidden&&!latest&&!query;
 $('#workspace').classList.toggle('first-practice',firstPractice);
 $('#sankalps').hidden=view==='new'||firstPractice;
 resume.hidden=!latest;
 welcomeProgress.hidden=!latest;
 start.onclick=()=>{showView('new');$('#workspace h2').focus();};
 resume.onclick=latest?()=>openPractice(latest.id):null;
 const language=window.SynapseLanguage?.get()||'en';
 const copy={
  en:{begin:'Begin a sankalp',description:'Choose a mantra, dedicate your practice, and set a repetition target.',start:'Start a sankalp',another:'New sankalp',resume:'Resume practice',private:'Your practice is saved in this browser.'},
  hi:{begin:'संकल्प शुरू करें',description:'मंत्र चुनें, अपना जप समर्पित करें और लक्ष्य तय करें।',start:'संकल्प शुरू करें',another:'नया संकल्प',resume:'जप जारी रखें',private:'आपका जप इस ब्राउज़र में सहेजा जाता है।'},
  gu:{begin:'સંકલ્પ શરૂ કરો',description:'મંત્ર પસંદ કરો, જપ અર્પણ કરો અને લક્ષ્ય નક્કી કરો.',start:'સંકલ્પ શરૂ કરો',another:'નવો સંકલ્પ',resume:'જપ ચાલુ રાખો',private:'તમારો જપ આ બ્રાઉઝરમાં સચવાય છે.'}
 }[language]||{};
 $('#practice-welcome-title').textContent=copy.begin;
 $('#practice-welcome-description').textContent=copy.description;
 start.textContent=latest?copy.another:copy.start;
 start.classList.toggle('start-sankalp',!latest);
 resume.textContent=copy.resume;
 if(latest){
  $('#practice-welcome-title').textContent=mantras.find(m=>m.id===latest.mantraId)?.names.hi||latest.mantra;
  $('#practice-welcome-description').textContent=state.clients.find(c=>c.id===latest.clientId)?.name||copy.private;
  welcomeProgress.querySelector('strong').textContent=latest.count.toLocaleString('en-IN')+' / '+latest.target.toLocaleString('en-IN');
  const progress=welcomeProgress.querySelector('progress');progress.max=latest.target;progress.value=latest.count;
 }
 const active=selectedId?state.sankalps.find(s=>s.id===selectedId):null;practiceHeader.hidden=!active;setPractice(active&&!active.completedAt?active:null);
 const select=$('#sankalp-recipient'),value=select.value,clients=state.clients.filter(c=>!c.personal);
 select.replaceChildren(new Option('Choose a recipient',''),new Option('For myself','self'),...clients.map(c=>new Option(c.name,c.id)));
 select.value=select.dataset.initialized&&(value===''||value==='self'||clients.some(c=>c.id===value))?value:'self';
 select.dataset.initialized='true';
 const done=state.sankalps.filter(s=>s.completedAt).length;$('#stats').replaceChildren(el('span',`${state.clients.length} clients`),el('span',`${state.sankalps.length-done} ongoing`),el('span',`${done} completed`));
 $('#main').classList.toggle('practice-focus',!!selectedId);$('#practice-back').hidden=!selectedId;$('#request-search').hidden=!!selectedId||!['practice','history'].includes(view)||!state.sankalps.some(s=>Boolean(s.completedAt)===(view==='history'));$('#stats').hidden=view==='new'||!state.sankalps.length;$('#sankalps').classList.toggle('focused',!!selectedId);
 const root=$('#sankalps'),openDetails=new Set(root.dataset.request===String(selectedId)?[...root.querySelectorAll('details[open]')].map(d=>d.dataset.panel||d.firstElementChild.textContent):[]);root.dataset.request=String(selectedId);root.classList.toggle('request-list',!selectedId);if(selectedId)root.removeAttribute('role');else root.setAttribute('role','list');root.replaceChildren();const visible=state.sankalps.filter(s=>(view==='history'?!!s.completedAt:!s.completedAt)&&(!selectedId||s.id===selectedId)&&(!query||selectedId||[state.clients.find(c=>c.id===s.clientId)?.name,mantras.find(m=>m.id===s.mantraId)?.name,s.mantra].join(' ').toLocaleLowerCase().includes(query)));visible.sort((a,b)=>Date.parse(view==='history'?a.completedAt:a.createdAt)-Date.parse(view==='history'?b.completedAt:b.createdAt));if(!visible.length){const box=el('div',undefined,'empty');box.append(el('h3',query?'No matching requests.':view==='history'?'No completed requests yet.':'No ongoing sankalps yet.'),el('p',view==='history'?'Completed requests and their certificates will appear here.':'Choose a mantra and set a target to begin.'));if(query){box.querySelector('p').textContent='Try another client or mantra, or clear the search.';const clearSearch=el('button','Clear search');clearSearch.onclick=()=>{query='';$('#request-search input').value='';render();$('#request-search input').focus();};box.append(clearSearch);}root.append(box);}
 for(const s of [...visible].reverse()){
  if(!selectedId){
   const row=el('article',undefined,'practice-card request-row');row.setAttribute('role','listitem');row.dataset.requestId=s.id;
   const identity=el('div',undefined,'request-identity'),client=state.clients.find(c=>c.id===s.clientId)?.name,mantra=mantras.find(m=>m.id===s.mantraId)?.names.hi||'Custom mantra';
   const heading=el('h3'),open=el('button',client,'request-open');open.setAttribute('aria-label',(s.completedAt?'View request: ':'Continue practice: ')+client);open.onclick=()=>openPractice(s.id);heading.append(open);identity.append(heading,el('p',mantra,'practice-mantra-name'));
   const metadata=el('div',undefined,'request-meta'),count=el('span',s.count.toLocaleString('en-IN'),'count');count.append(el('small',' / '+s.target.toLocaleString('en-IN')));metadata.append(count);
   if(s.completedAt){const date=el('time',new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeZone:'Asia/Kolkata'}).format(new Date(s.completedAt)));date.dateTime=s.completedAt;metadata.append(date);}else{const progress=el('progress');progress.max=s.target;progress.value=s.count;progress.setAttribute('aria-label','Repetition progress');metadata.append(progress);}
   identity.append(metadata);const actions=el('div',undefined,'request-actions');
   if(s.completedAt){const cert=el('button','Certificate');cert.setAttribute('aria-label','View completion certificate');cert.onclick=()=>{openPractice(s.id);openCertificate(s.id);};actions.append(cert);}
   row.append(identity);if(s.completedAt)row.append(actions);root.append(row);continue;
  }
  const a=el('article',undefined,'practice-card practice-session');let meaningPanel=null;practiceSummary.replaceChildren(el('span',s.completedAt?'Completed dedication':'Ongoing sankalp','tag'),el('h2',state.clients.find(c=>c.id===s.clientId)?.name));practiceMantra.textContent=mantras.find(m=>m.id===s.mantraId)?.names.hi||'Custom mantra';const words=el('details',undefined,'mantra-disclosure');words.dataset.panel='text';words.append(el('summary','Mantra text'),el('p',s.mantra,'mantra'));if(selectedId)a.append(words);const mantra=mantras.find(m=>m.id===s.mantraId),language=window.SynapseLanguage?.get()||'en';if(mantra){const learn=el('details',undefined,'practice-meaning');learn.dataset.panel='meaning';learn.append(el('summary',audioText('Meaning & pronunciation',language)),el('p',mantra.meanings[language]),el('p',mantra.aids.hi,'reading-aid'),el('p',learningCopy[language].notice,'muted'));meaningPanel=learn;}
  if(mantra&&meaningPanel){const help=el('details',undefined,'practice-reading-help');help.append(el('summary',{en:'Roman reading help',hi:'रोमन पठन सहायता',gu:'રોમન વાંચન સહાય'}[language]),el('p',mantra.transliteration),el('p',mantra.pronunciation));meaningPanel.append(help);}
  const completeReading=!!mantra?.chapters&&s.mantra===mantra.practiceText;if(completeReading){
   words.replaceChildren(el('summary','Mantra text'),el('p',mantra.meanings[language],'reading-overview'));mountChapterReader(words,mantra,language);meaningPanel=null;
  }

  const dial=el(s.completedAt?'div':'button',undefined,'practice-dial');if(!s.completedAt){dial.type='button';dial.setAttribute('aria-label',completeReading?'Mark one paath complete':'Add one repetition');dial.onclick=()=>saveCount(s.id,'count',{amount:1});}dial.style.setProperty('--progress',String(s.count/s.target*100)+'%');dial.append(el('span','JAPA COUNT','dial-label'));const count=el('span',s.count.toLocaleString('en-IN'),'count');if(s.count>=100000)count.style.fontSize='clamp(24px,6vw,42px)';count.append(el('small',' / '+s.target.toLocaleString('en-IN')));dial.append(count,el('span',s.completedAt?'Sankalp fulfilled':completeReading?'Tap after completing one paath':'Tap to add +1','dial-hint'));a.append(dial);const progress=el('progress');progress.max=s.target;progress.value=s.count;progress.setAttribute('aria-label',completeReading?'Complete recitation progress':'Repetition progress');if(!s.completedAt)a.append(progress,el('p',completeReading?`${(s.target-s.count).toLocaleString('en-IN')} complete recitations remaining`:`${Math.floor(s.count/108)} complete malas of 108 · ${(s.target-s.count).toLocaleString('en-IN')} repetitions remaining`,'muted'));
  const today=new Date(Date.now()+19800000).toISOString().slice(0,10),todayCount=s.history.filter(h=>h.day===today).reduce((n,h)=>n+h.amount,0),todayCorrections=s.corrections.filter(c=>new Date(Date.parse(c.at)+19800000).toISOString().slice(0,10)===today).reduce((n,c)=>n+c.amount,0);a.append(el('p',`Today: +${todayCount.toLocaleString('en-IN')} ${completeReading?'complete recitations':'repetitions'}${todayCorrections?' / '+todayCorrections.toLocaleString('en-IN')+' removed by correction':''} (IST)`,'today-progress'));
  if(!s.completedAt){const actions=el('div',undefined,'counter-actions');const undo=el('button','− 1','undo-count');undo.type='button';undo.setAttribute('aria-label',completeReading?'Undo one complete recitation':'Undo one repetition');undo.disabled=!s.count;undo.append(el('small','Undo'));undo.onclick=()=>saveCount(s.id,'correct',{amount:1,reason:completeReading?'Undo one complete recitation from practice counter':'Undo one repetition from practice counter'});actions.append(undo);if(!completeReading){
    const mala=el('button','＋ 1 mala · 108');mala.type='button';mala.disabled=s.target-s.count<108;
    mala.onclick=()=>saveCount(s.id,'count',{amount:108});actions.append(mala);
   }a.append(actions);
   const f=el('form',undefined,'manual'),label=el('label',completeReading?'Add complete recitations':'Add repetitions'),input=el('input');input.type='number';input.min=1;input.max=Math.min(s.target-s.count,1000000);input.step=1;input.required=true;label.append(input);const add=el('button','Save count');f.append(label,add);f.onsubmit=e=>{e.preventDefault();saveCount(s.id,'count',{amount:Number(input.value)});};const extra=el('details');extra.append(el('summary','Add a custom count'),f);a.append(extra);
  }else{a.append(el('p','Completed '+new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeZone:'Asia/Kolkata'}).format(new Date(s.completedAt)),'muted'));const b=el('button','View completion certificate');b.onclick=()=>openCertificate(s.id);a.append(b);}
  if(meaningPanel)a.append(meaningPanel);
  if(s.count){const correction=el('details'),form=el('form'),amountLabel=el('label',completeReading?'Complete recitations to remove':'Repetitions to remove'),amount=el('input'),reasonLabel=el('label','Reason for correction'),reason=el('input'),save=el('button','Confirm correction');amount.type='number';amount.min=1;amount.max=s.count;amount.required=true;reason.required=true;reason.maxLength=240;amountLabel.append(amount);reasonLabel.append(reason);form.append(amountLabel,reasonLabel,el('p','The original entries remain in the audit trail. A completed request will reopen; previously downloaded certificates cannot be recalled.','muted'),save);form.onsubmit=async e=>{e.preventDefault();if(confirm(`Remove ${amount.value} ${completeReading?'complete recitations':'repetitions'} from this request?`))await mutate('/'+s.id+'/correct',{amount:Number(amount.value),reason:reason.value});};correction.append(el('summary','Correct an accidental count'),form);a.append(correction);}
  if(s.corrections.length){const audit=el('details'),list=el('ol',undefined,'history');audit.append(el('summary','Count corrections'));for(const c of [...s.corrections].reverse())list.append(el('li',`${new Date(c.at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST: -${c.amount}: ${c.reason}`));audit.append(list);a.append(audit);}
  if(s.history.length){const history=el('details'),list=el('ol',undefined,'history');history.append(el('summary',`Practice history · ${s.history.length} entries`));for(const h of [...s.history].reverse()){list.append(el('li',`${new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date(h.at))} IST · +${h.amount}`));}history.append(list);a.append(history);}const counter=el('div',undefined,'practice-counter'),support=el('div',undefined,'practice-support');
  const remaining=progress.nextElementSibling;
  for(const item of [...a.children]){
   const isCounter=item===dial||item===progress||item===remaining||item.matches('.today-progress,.counter-actions');
   (isCounter?counter:support).append(item);
  }
  a.append(counter,support);root.append(a);for(const detail of a.querySelectorAll('details'))if(openDetails.has(detail.dataset.panel||detail.firstElementChild.textContent))detail.open=true;
 }
}
async function openCertificate(id){const revision=epoch;try{const data=await api('/'+id+'/certificate');if(revision!==epoch||document.hidden||view!=='history'||selectedId!==id)return;selectedCertificate=data;await document.fonts.ready;if(revision!==epoch||view!=='history'||selectedId!==id)return;renderCertificate($('#certificate-canvas'),data);$('#certificate').hidden=false;$('#certificate').scrollIntoView({block:'start'});$('#certificate h2').focus({preventScroll:true});}catch(e){notice(e.message,true);}}
$('#request-search input').oninput=e=>{query=e.target.value.trim().toLocaleLowerCase();render();};$('#practice-back').onclick=()=>{selectedId=null;selectedCertificate=null;$('#certificate').hidden=true;render();$('#workspace h2').focus();};
window.addEventListener('synapse-navigate-back',event=>{
 if(busy){event.preventDefault();return;}
 if(view==='learn'&&collection?.back()){event.preventDefault();return;}
 if(!$('#certificate').hidden){event.preventDefault();selectedCertificate=null;$('#certificate').hidden=true;document.querySelector('.platform-back')?.focus();return;}
 if(selectedId){event.preventDefault();$('#practice-back').click();document.querySelector('.platform-back')?.focus();return;}
 let previous;while(previousViews.length){const candidate=previousViews.pop();if(candidate.view!==view||candidate.selectedId!==selectedId||candidate.query!==query){previous=candidate;break;}}
 if(previous){event.preventDefault();restoringView=true;try{showView(previous.view);query=previous.query;$('#request-search input').value=query;const request=state?.sankalps.find(s=>s.id===previous.selectedId);selectedId=request&&(previous.view==='history'?!!request.completedAt:!request.completedAt)?request.id:null;render();}finally{restoringView=false;}document.querySelector('.platform-back')?.focus();return;}
 if(view!=='practice'){event.preventDefault();restoringView=true;try{showView('practice');}finally{restoringView=false;}}
});
const mantraSelect=$('#sankalp-form [name=mantraId]');mantraSelect.replaceChildren(...mantras.map(m=>new Option(m.names.hi,m.id)),new Option('Custom mantra','custom'));
const readingNote=el('p',undefined,'muted reading-overview');readingNote.id='reading-practice-note';readingNote.hidden=true;$('#sankalp-form [name=mantra]').parentElement.after(readingNote);
function translateReadingNote(){const m=mantras.find(m=>m.id===mantraSelect.value),language=window.SynapseLanguage?.get()||'en';readingNote.textContent=m?.chapters?m.meanings[language]:'';$('#target-unit').options[0].textContent=m?.chapters?({en:'Complete recitations',hi:'पूर्ण पाठ',gu:'સંપૂર્ણ પાઠ'}[language]):({en:'Repetitions',hi:'दोहराव',gu:'પુનરાવર્તનો'}[language]);}
function fillMantra(){const m=mantras.find(m=>m.id===mantraSelect.value),field=$('#sankalp-form [name=mantra]'),wasReading=field.readOnly;field.value=m?.practiceText||m?.text||'';field.readOnly=!!m?.chapters;readingNote.hidden=!m?.chapters;$('#target-unit').options[1].disabled=!!m?.chapters;if(m?.chapters){field.setAttribute('aria-describedby',readingNote.id);$('#target-unit').value='repetitions';$('#sankalp-form [name=target]').value=m.practiceTarget||1;}else{field.removeAttribute('aria-describedby');if(wasReading)$('#sankalp-form [name=target]').value=108;}translateReadingNote();}mantraSelect.onchange=fillMantra;fillMantra();
const targetUnit=$('#target-unit'),targetAmount=$('#sankalp-form [name=target]');
const repetitionLimit=Number(targetAmount.max),repetitionsPerMala=108;
const targetPreview=el('output',null,'sankalp-target-preview');
targetPreview.id='sankalp-target-preview';targetPreview.hidden=true;
targetAmount.setAttribute('aria-describedby',targetPreview.id);
targetAmount.closest('label').after(targetPreview);
function updateTargetPreview(){
 const malas=targetUnit.value==='malas';
 targetAmount.max=String(malas?Math.floor(repetitionLimit/repetitionsPerMala):repetitionLimit);
 targetPreview.hidden=!malas||!targetAmount.value||!targetAmount.validity.valid;
 const language=window.SynapseLanguage?.get()||'en';
 targetUnit.options[1].textContent={en:'Malas',hi:'माला',gu:'માળા'}[language]||'Malas';
 const total=new Intl.NumberFormat({en:'en-IN',hi:'hi-IN',gu:'gu-IN'}[language]||'en-IN').format(Number(targetAmount.value)*repetitionsPerMala);
 targetPreview.textContent=targetPreview.hidden?'':`${total} ${{en:'repetitions',hi:'दोहराव',gu:'પુનરાવર્તનો'}[language]||'repetitions'}`;
}
targetUnit.addEventListener('change',updateTargetPreview);
targetAmount.addEventListener('input',updateTargetPreview);
mantraSelect.addEventListener('change',updateTargetPreview);
$('#sankalp-form').addEventListener('focusin',updateTargetPreview);
$('#sankalp-form').addEventListener('reset',()=>queueMicrotask(updateTargetPreview));
function translateMantraNames(){const language=window.SynapseLanguage?.get()||'en';for(const [i,m]of mantras.entries())mantraSelect.options[i].textContent=m.names.hi??m.name;translateReadingNote();updateTargetPreview();}window.addEventListener('synapse-language-change',()=>{translateMantraNames();if(state)render();});translateMantraNames();
$('#client-form').onsubmit=async e=>{e.preventDefault();if(await mutate('/clients',{name:new FormData(e.target).get('name')})){e.target.reset();$('#sankalp-recipient').value=state.clients.at(-1).id;$('#client-create').open=false;$('#sankalp-recipient').focus();}};
$('#sankalp-form').onsubmit=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(e.target));b.target=Number(b.target)*(targetUnit.value==='malas'?repetitionsPerMala:1);delete b.targetUnit;if(await mutate('/sankalps',b)){showView('practice');query='';$('#request-search input').value='';openPractice(state.sankalps.at(-1).id);notice('Request created. Your practice is ready.');}};
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>showView(b.dataset.tab);
let collection,collectionPromise,libraryPromise;
function syncLibraryOptions(){
 const selected=mantraSelect.value;
 mantraSelect.replaceChildren(...mantras.map(m=>new Option(m.names.hi,m.id)),new Option('Custom mantra','custom'));
 if(selected)mantraSelect.value=selected;
}
function loadLibraryOptions(){
 return libraryPromise??=import('./library.mjs').then(syncLibraryOptions).catch(error=>{libraryPromise=null;throw error;});
}
function getCollection(){
 if(collection)return Promise.resolve(collection);
 return collectionPromise??=import('./collection-view.mjs').then(({mountCollection})=>{
  syncLibraryOptions();
  collection=mountCollection($('#learn'),m=>{
   showView('new');mantraSelect.value=m.id;fillMantra();$('#sankalp-form').scrollIntoView({block:'start',behavior:'auto'});
   $('#sankalp-recipient').focus();
  });
  audioSessions.push(...collection.sessions);return collection;
 }).catch(error=>{collectionPromise=null;throw error;});
}
$('#sankalps').setAttribute('data-language-preserve','');
document.addEventListener('visibilitychange',()=>{if(document.hidden)audioSessions.forEach(s=>s.stop());});window.addEventListener('pagehide',()=>audioSessions.forEach(s=>s.stop()));
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>audioSessions.forEach(s=>s.stop())));

$('#save-pdf').onclick=()=>{if(!selectedCertificate)return;downloadWithLink(pdfBlob($('#certificate-canvas')),'JapSeva-'+selectedCertificate.id+'.pdf',30000);};$('#print-certificate').onclick=()=>window.print();
document.addEventListener('visibilitychange',()=>{if(document.hidden){epoch++;clear();document.querySelectorAll('audio').forEach(a=>a.pause());}else load();});window.addEventListener('pagehide',()=>{epoch++;clear();});window.addEventListener('pageshow',e=>{if(e.persisted)load();});load();
