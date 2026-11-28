// Generated from app-registry/index.js and ui/platform-shell.js.
(function(root){
// App definitions are code-reviewed. Do not accept launch URLs from user input.
const apps = [
  {id:'audio-to-video',public:true,name:'Audio to Video Studio',subtitle:'Your Music. Your Cover. Your Video.',category:'Music',status:'Available',path:'/audio-to-video',icon:'audioVideo',accent:'blue',description:'Combine music and cover art into an MP4, or replace the visuals of an existing video.',features:['Audio to MP4','Cover replacement','Visualizer']},
  {id:'lyric-video',public:true,name:'Lyric Video',subtitle:'WAV to lyrical MP4',category:'Creative',status:'Available',path:'/lyric-video',icon:'lyricVideo',accent:'blue',description:'Turn a WAV recording and your lyrics into a downloadable MP4.',features:['Timed lyrics','Video preview','MP4 export']},
  {id:'kiraya-saathi',public:true,name:'Kiraya Saathi',subtitle:'Har mahine ka kiraya, saaf hisaab.',category:'Productivity',status:'Available',path:'/kiraya-saathi',icon:'house',accent:'green',description:'Manage rent for flats and shops. Track monthly dues, partial payments, security deposits and receipts in this browser. No login needed; export backups regularly.',features:['Rent & tenant ledgers','Deposits & receipts','Browser-only backups']},
  {id:'japseva',public:true,name:'JapSeva',subtitle:'Every repetition, a dedication.',category:'Community',status:'Available',path:'/japseva',icon:'mala',accent:'amber',description:'Perform mantra practice for your clients. Save sankalps and counts in this browser, learn meanings and pronunciation, and create completion certificates. No login needed.',features:['Browser-saved sankalps','Mantra learning','Completion certificates']},
  {id:'rozhisab',public:true,name:'Hisabio',subtitle:'Roz ka tick, mahine ka hisab.',category:'Productivity',status:'Available',path:'/rozhisab',icon:'receipt',accent:'green',description:'Track household services, bills and payments, with optional item receipts, warranties, servicing and renewals. On this device, with no sign-in.',features:['Automatic daily tracking','Exact bills & balances','Offline backups']},
  {id:'pandit-booking',name:'Pandit Booking',subtitle:'Prepare together. Book with care.',category:'Community',status:'Available',path:'/pandit-booking',icon:'book',accent:'amber',description:'Managed pilot for puja details, approved Pandits, service areas and private ceremony bookings. Requires an explicit booking workspace assignment. No payments.',features:['Puja & preparation','Pandit service areas','Private bookings']},
  {id:'rashifal-kundli',public:true,name:'Ritvayam',subtitle:'Open for verification.',category:'Community',status:'Available',path:'/rashifal-kundli',icon:'star',accent:'amber',description:'Experimental on-device Kundli, Rashifal, Time Machine and matching. Source and traditional-rule reviews are unfinished.',features:['Verification preview','On-device calculations','No birth account'],homeDescription:'Try the experimental Kundli and Rashifal verification preview.',label:'TRADITIONS / VERIFICATION PREVIEW'},
  {id:'qr-maker',public:true,name:'QR Maker',subtitle:'A useful shortcut.',category:'Productivity',status:'Available',path:'/qr-maker',icon:'qr',accent:'blue',description:'Create static QR codes for links or text. Preview and download PNG locally, with no account or tracking redirects.',features:['Links & text','PNG download','On-device']},
  {id:'photo-resize',public:true,name:'Photo Resize',subtitle:'Photos and signatures, ready to review.',category:'Productivity',status:'Available',path:'/photo-resize',icon:'image',accent:'green',description:'Resize photos and signatures with exact crop, KB range checks and JPEG/PNG/WebP output. Process locally and review source-linked form guidance. No upload or sign-in.',features:['Photos & signatures','Exact crop & KB checks','Local format conversion']},
  {id:'bill-splitter',public:true,name:'Bill Splitter',subtitle:'Good company. Clear splits.',category:'Productivity',status:'Available',path:'/bill-splitter',icon:'receipt',accent:'blue',description:'Add expenses under each person, choose who shares each expense and see who owes whom. Exact paise settlements to copy. No payments or accounts.',features:['Per-person expenses','Choose who shares','Copy settlements']},
  {id:'moment-studio',public:true,name:'Moment Studio',subtitle:'Recognition worth sharing.',category:'Community',status:'Available',path:'/moment-studio',icon:'star',accent:'blue',description:'Create appreciation certificates, celebrations, invitations and thoughtful condolence cards in English or Hindi. Free branded PNG/PDF exports.',features:['Certificates & cards','Condolences & remembrance','Branded PNG/PDF']},
  { id: 'daily-spark', public: true, name: 'Take a Break', subtitle: 'Seven ways to reset.', category: 'Play', status: 'Available', path: '/take-a-break', icon: 'grid', accent: 'blue', description: 'One-Minute Chaos, Make 24, Crack the Code, Memory Minute, Lights Out, Face-Off, and Picksy in one free play hub.', features: ['Daily & practice games', 'Choose or play', 'Challenge a friend'] },
  { id: 'decision-wheel', public: true, name: 'Picksy', subtitle: 'Can’t choose? Give it a spin.', category: 'Productivity', status: 'Available', path: '/picksy', icon: 'grid', accent: 'blue', description: 'Spin to choose lunch, tasks or a name. Equal chances, removable winners and shareable results. Free, no login.', features: ['Random picker', 'Remove winners', 'Browser-saved tournaments'] },
 {id:'focus',public:true,name:'Focus',subtitle:'Plan today. Do one thing at a time.',category:'Productivity',status:'Available',path:'/focus',icon:'calendar',accent:'blue',description:'An adjustable focus timer and browser-saved daily tasks with priorities, time estimates and unfinished work. No sign-in required; tasks stay on this browser.',features:['Focus timer','Today’s tasks','Time planning']},
  {id:'ritual-assist',public:true,name:'Ritual Assist',subtitle:'Vrat dates. Shraddha and Barsi calendars.',category:'Community',status:'Available',path:'/ritual-assist',icon:'book',accent:'amber',description:'Generate location-based Vrat and Shraddha/Barsi calendars in English and Hindi, with reminders and printable plans. Puja guides and preparation checklists are also available.',features:['Vrat calendar','Shraddha / Barsi','Calendar exports']},
  { id: 'team-mixer', public: true, name: 'Team Mixer', subtitle: 'Good people. Fresh combinations.', category: 'Community', status: 'Available', path: '/team-mixer', icon: 'team', accent: 'green', description: 'Split 2-100 names into randomly assigned teams with balanced sizes, animated reveals, a downloadable team card and explicit sharing. Free, no login.', features: ['Balanced team sizes', 'Animated reveal', 'PNG & team list'] },
  { id: 'digital-samaj', name: 'DIGITAL SAMAJ', subtitle: 'Families, roots and community', category: 'Community', status: 'Available', path: '/digital-samaj', icon: 'team', accent: 'green', description: 'Private family registry, verified directory, Vanshavali and member messaging. Requires platform access and a Samaj role.', features: ['Family registry', 'Vanshavali', 'Samaj Connect'] },
  { id: 'tournament-lite', public: true, name: 'Tournament Lite', subtitle: 'Less admin. More play.', category: 'Community', status: 'Available', path: '/tournament-lite', icon: 'calendar', accent: 'green', description: 'Free for now. Six sports, automatic fixtures and scoring, saved in this browser. No login needed.', features: ['Six sports', 'Fixtures & brackets', 'Browser-saved tournaments'] },
  { id: 'batchfee-lite', public: true, name: 'BatchFee Lite', subtitle: 'Less chasing. More teaching.', category: 'Education', status: 'Available', path: '/batchfee-lite', icon: 'receipt', accent: 'green', description: 'Batches, students, recurring fees, receipts and WhatsApp reminders. Free to use without login. Records are saved in this browser.', features: ['Fee tracking', 'Receipts', 'WhatsApp drafts'] },
  { id: 'timetable-lite', public: true, name: 'Timetable Lite', subtitle: 'A well-planned week starts here', category: 'Education', status: 'Available', path: '/timetable-lite', icon: 'calendar', accent: 'blue', description: 'Generate conflict-free weekly timetables for schools, coaching classes and training institutes. No login required.', features: ['Automatic scheduling', 'PDF & image', 'Device-local backups'] },
  { id: 'advocate', name: 'Chambers', subtitle: 'Advocate workspace', category: 'Legal', status: 'Available', path: '/advocate', icon: 'scales', accent: 'green', description: 'Cases, clients, hearings and professional fees. Your entire legal practice, in good order.', features: ['Case management', 'Hearing diary', 'Fees & payments'] },
];
// Brand spellings in local scripts, never semantic translations of product names.
const brandScripts={
 'japseva':['जपसेवा','જપસેવા'],
 'rozhisab':['हिसाबियो','હિસાબિયો'],
 'rashifal-kundli':['ऋत्वयम्','ઋત્વયમ્'],
 'qr-maker':['क्यूआर मेकर','ક્યુઆર મેકર'],'photo-resize':['फोटो रीसाइज़','ફોટો રિસાઇઝ'],
 'bill-splitter':['बिल स्प्लिटर','બિલ સ્પ્લિટર'],'moment-studio':['मोमेंट स्टूडियो','મોમેન્ટ સ્ટુડિયો'],
 'daily-spark':['टेक अ ब्रेक','ટેક અ બ્રેક'],'decision-wheel':['Picksy','Picksy'],
 focus:['फोकस','ફોકસ'],
 'ritual-assist':['रिचुअल असिस्ट','રિચ્યુઅલ અસિસ્ટ'],
 'team-mixer':['टीम मिक्सर','ટીમ મિક્સર'],'digital-samaj':['डिजिटल समाज','ડિજિટલ સમાજ'],
 'tournament-lite':['टूर्नामेंट लाइट','ટુર્નામેન્ટ લાઇટ'],'batchfee-lite':['बैचफ़ी लाइट','બેચફી લાઇટ'],
 'timetable-lite':['टाइमटेबल लाइट','ટાઇમટેબલ લાઇટ'],
 advocate:['चेम्बर्स','ચેમ્બર્સ']
};
for(const app of apps){const names=brandScripts[app.id];app.displayNames={en:app.name,hi:names?.[0]||app.name,gu:names?.[1]||app.name};}
const appAliases={certificates:'moment-studio','celebration-studio':'moment-studio'};
const resolveAppId=id=>Object.hasOwn(appAliases,id)?appAliases[id]:id;

const discovery = {"/picksy":{"label":"CHOOSE / RANDOM PICKER","art":"wheel","homeDescription":"Can’t choose? Give it a spin.","homeOrder":1,"purpose":"Organize","keywords":"spin lunch choice decision random import export","groups":["games"]},"/ritual-assist":{"label":"TRADITIONS / HINDU PREPARATION","art":"ritual","homeDescription":"Prepare ritual checklists in English or Hindi.","homeOrder":2,"purpose":"Learn","keywords":"Hindu ritual puja pooja samagri shubh ashubh Ganesh Lakshmi Satyanarayan griha pravesh namkaran wedding vivah havan funeral antyeshti shraddha remembrance rites \u092a\u0942\u091c\u093e \u0936\u094d\u0930\u093e\u0926\u094d\u0927 \u0938\u093e\u092e\u0917\u094d\u0930\u0940","groups":["planning"]},"/qr-maker":{"label":"FREE / EVERYDAY TOOLS","art":"qr","homeDescription":"Create QR codes for links, text or Wi-Fi.","homeOrder":4,"purpose":"Create","keywords":"QR code link text png scan","groups":["utility"]},"/photo-resize":{"label":"FREE / EVERYDAY TOOLS","art":"photo","homeDescription":"Resize a photo to a target file size.","homeOrder":5,"purpose":"Create","keywords":"photo image resize compress KB JPEG form","groups":["utility"]},"/bill-splitter":{"label":"FREE / EVERYDAY TOOLS","art":"fees","homeDescription":"Split bills and work out who owes whom.","homeOrder":6,"purpose":"Organize","keywords":"bill split money rupees trip expenses percentages shares friends","groups":["planning"]},"/moment-studio":{"label":"CREATE / CARDS & CERTIFICATES","art":"cards","homeDescription":"Make certificates, greetings, invitations and remembrance cards.","homeOrder":7,"purpose":"Create","keywords":"certificate appreciation celebration birthday condolence remembrance award CSV batch","groups":["utility"]},"/take-a-break":{"label":"PLAY / YOUR BREAK COLLECTION","art":"pause","homeDescription":"Play puzzles, memory games and One-Minute Chaos.","homeOrder":8,"purpose":"Play","keywords":"Daily Spark Make 24 math number puzzle Crack the Code visual Memory Minute pairs Lights Out Hindi Face-Off Picksy spin lunch choice random pick","groups":["games"]},"/timetable-lite":{"label":"EDUCATION / WEEKLY PLANNING","art":"calendar","homeDescription":"Create and print a weekly timetable.","homeOrder":10,"purpose":"Organize","keywords":"school class teacher schedule absence substitute","groups":["planning"]},"/team-mixer":{"label":"GROUPS / RANDOM TEAMS","art":"teams","homeDescription":"Split names into random teams.","homeOrder":11,"purpose":"Organize","keywords":"group teams participant together apart","groups":["games"]},"/focus":{"label":"WORK / FOCUS","art":"calendar","homeDescription":"Plan tasks and use a focus timer.","homeOrder":12,"purpose":"Organize","keywords":"focus pomodoro today tasks todo office work priorities time management timer","groups":["utility"]},"/digital-samaj":{"homeOrder":100,"purpose":"Work","art":"community","groups":[]},"/advocate":{"homeOrder":101,"purpose":"Work","art":"chambers","groups":[]},"/tournament-lite":{"homeOrder":14,"purpose":"Organize","art":"trophy","label":"FREE FOR NOW / SPORTS","homeDescription":"Run tournaments, fixtures and scores. No login needed.","groups":["games","planning"]},"/batchfee-lite":{"homeOrder":15,"purpose":"Organize","art":"fees","groups":["planning"]}};
Object.assign(discovery['/photo-resize'],{homeDescription:'Resize photos or signatures and check form size limits.',keywords:'photo signature image resize compress KB pixels crop JPEG PNG WebP exam form'});
discovery['/rozhisab']={art:'fees',purpose:'Organize',groups:['planning'],homeOrder:0,label:'HOME / DAILY HISAB',homeDescription:'Track household bills, warranties and servicing.',keywords:'warranty appliance servicing maintenance receipt renewal Hisabio RozHisab हिसाबियो હિસાબિયો household milk maid newspaper flowers water laundry tiffin daily attendance monthly expenses balance रोजहिसाब दूध हिसाब હિસાબિયો દૂધ હિસાબ'};
discovery['/japseva']={art:'mala'};
discovery['/audio-to-video']={art:'audio-video',purpose:'Create',groups:['utility'],homeOrder:8.4,keywords:'music studio free WAV MP3 to MP4 converter image audio cover Suno AI song YouTube visualizer'};
discovery['/lyric-video']={art:'lyric-video',purpose:'Create',groups:['utility'],homeOrder:8.5,keywords:'wav lyrics audio music mp4 video LRC'};
discovery['/kiraya-saathi']={art:'rent',purpose:'Organize',groups:['planning'],homeOrder:.5,label:'PROPERTY / RENT LEDGER',homeDescription:'Track rent, deposits and property maintenance.',keywords:'rent rental landlord flat shop tenant deposit receipt kiraya saathi property monthly collection equipment repair warranty servicing'};

discovery['/rashifal-kundli']={homeFeatureOnly:true,art:'vedic',purpose:'Learn',groups:['planning'],homeOrder:14,keywords:'ritvayam rashi rashifal kundli horoscope birth chart kundali jyotish astrology matching panchang time machine preview verification vikram samvat lunar calendar'};
discovery['/rashifal-kundli'].keywords+=' રિત્વયમ';
for(const app of apps)Object.assign(app,{art:app.icon==='scales'?'chambers':'documents',purpose:'Work',groups:[],homeOrder:200},discovery[app.path]||{});
const collectionGroups={home:['rozhisab','kiraya-saathi'],utility:['qr-maker','photo-resize','bill-splitter','decision-wheel','team-mixer'],planning:['focus','timetable-lite','tournament-lite','batchfee-lite'],traditions:['ritual-assist','japseva','rashifal-kundli'],create:['moment-studio'],games:['daily-spark','tournament-lite'],work:['advocate','digital-samaj','pandit-booking']};
collectionGroups.create.push('lyric-video');
collectionGroups.create.push('audio-to-video');
for(const app of apps)app.groups=Object.entries(collectionGroups).filter(([,ids])=>ids.includes(app.id)).map(([key])=>key);
const featuredOrder=['ritual-assist','moment-studio','daily-spark','batchfee-lite'];
for(const app of apps){const rank=featuredOrder.indexOf(app.id);app.featured=rank>=0;if(app.featured)app.homeOrder=rank-featuredOrder.length;}
const featuredApps=()=>featuredOrder.map(id=>apps.find(a=>a.id===id)).filter(Boolean);
// Default launcher order; personal arrangements are presentation preferences only.
const homeOrder=['ritual-assist','moment-studio','daily-spark','japseva','rozhisab','kiraya-saathi','batchfee-lite'];
for(const app of apps){const rank=homeOrder.indexOf(app.id);if(rank>=0)app.homeOrder=rank-20;}
for(const app of apps.filter(a=>a.catalogueParent)){const parent=apps.find(a=>a.id===app.catalogueParent);if(parent)Object.assign(app,{art:parent.art,purpose:parent.purpose,groups:parent.groups});}
const visibleApps=()=>apps.filter(a=>!a.catalogueParent&&!a.catalogueHidden).slice().sort((a,b)=>a.homeOrder-b.homeOrder);
// One search vocabulary for the launcher and the shared app switcher.
const appSearchText=app=>[app.name,...Object.values(app.displayNames||{}),app.description,app.homeDescription,app.keywords,app.category,...tasks.filter(t=>t.appId===app.id).flatMap(t=>Object.values(t.labels)),
 app.id==='rashifal-kundli'?'कुंडली कुंडली मिलान जन्मपत्री राशिफल કુંડળી કુંડળી મિલાન રાશિફળ':''].join(' ').normalize('NFKC').toLocaleLowerCase();
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderCard(app,options={}){
 const e=escapeHtml,signedIn=!!options.signedIn,access=options.access||{},status=access.status||app.status;
 const available=status==='Available'&&(app.public||access.accessible===true);
 const favourite=available&&signedIn?'<button type="button" class="catalogue-favorite favorite" data-action="favorite" data-id="'+e(app.id)+'" aria-pressed="'+!!options.favorite+'" aria-label="'+(options.favorite?'Remove ':'Add ')+e(app.name)+(options.favorite?' from':' to')+' favourites">'+(options.favorite?'&#9733;':'&#9734;')+'</button>':'';
 const art='<svg class="home-sculpture" viewBox="0 0 180 160" aria-hidden="true" focusable="false"><use href="#home-art-'+e(app.art)+'"></use></svg>';
 if(app.public&&status==='Available')return renderCompactCard(app,{signedIn,favourite,art});
 const label=status!=='Available'?'Unavailable':signedIn?(available?'Available':'Access required'):'Sign-in + app access';
 return renderCompactCard(app,{signedIn,favourite,art,workspace:true,available,status,label});
}
// Shared by static export and signed-in catalogue hydration. Metadata remains authoritative.
function renderCompactCard(app,{signedIn=false,favourite='',art,workspace=false,available=true,status='Available',label=''}={}){
 const e=escapeHtml;
 const artwork=art||'<svg class="home-sculpture" viewBox="0 0 180 160" aria-hidden="true" focusable="false"><use href="#home-art-'+e(app.art||'documents')+'"></use></svg>';
 const star=app.featured?'<span class="home-feature-badge" role="img" aria-label="Featured"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2l-5-4.9 6.9-1Z"/></svg></span>':'';
 const blocked=workspace&&(status!=='Available'||(signedIn&&!available)),tag=blocked?'div':workspace&&signedIn?'button':'a';
 const name=workspace?(blocked?app.name+' / '+label:signedIn?'Open '+app.name:'Sign in to '+app.name):app.name;
 const attrs=blocked?' aria-disabled="true"':tag==='button'?' type="button" data-action="launch" data-id="'+e(app.id)+'"':' href="'+e(workspace?'/signin?next='+app.id:app.path)+'"'+(signedIn?' data-action="launch" data-id="'+e(app.id)+'"':'');
 const lock=workspace?'<span class="launcher-lock" aria-hidden="true">&#128274;</span><span class="launcher-status not-live">'+e(label)+'</span>':'';
 const introduction='<span class="compact-app-description">'+e(app.homeDescription||app.description||app.subtitle||'')+'</span>';
 return '<article class="catalogue-item compact-app-item'+(workspace?' workspace-card':'')+'" data-app-id="'+e(app.id)+'"><'+tag+' class="compact-app '+(workspace?'workspace-launch':'public-app')+(app.featured?' is-featured':'')+'" data-app-id="'+e(app.id)+'" data-accent="'+e(app.accent||'')+'" aria-label="'+e(name)+'" title="'+e(workspace?app.name+' / '+label:app.name)+'"'+attrs+'>'+star+lock+'<span class="compact-app-icon" aria-hidden="true">'+artwork+'</span><'+(workspace?'h3':'h2')+' class="compact-app-name">'+e(app.name)+'</'+(workspace?'h3':'h2')+'>'+introduction+'</'+tag+'>'+favourite+'</article>';

}
const tasks=[
 {id:'birthday',appId:'moment-studio',path:'/moment-studio/cards?occasion=birthday',labels:{en:'Make a birthday card',hi:'जन्मदिन का कार्ड बनाएँ',gu:'જન્મદિવસનું કાર્ડ બનાવો'}},
 {id:'certificate',appId:'moment-studio',path:'/moment-studio',labels:{en:'Make a certificate',hi:'प्रमाणपत्र बनाएँ',gu:'પ્રમાણપત્ર બનાવો'}},
 {id:'photo',appId:'photo-resize',path:'/photo-resize',labels:{en:'Resize a photo',hi:'फ़ोटो का आकार बदलें',gu:'ફોટોનું કદ બદલો'}},
 {id:'barsi',appId:'ritual-assist',path:'/ritual-assist/calendar?view=remembrance',labels:{en:'Find Shraddha / Barsi dates',hi:'श्राद्ध / बरसी की तारीखें',gu:'શ્રાદ્ધ / વરસીની તારીખો'}},
 {id:'focus',appId:'focus',path:'/focus',labels:{en:'Start focusing',hi:'ध्यान से काम करें',gu:'ધ્યાનથી કામ કરો'}},
 {id:'qr',appId:'qr-maker',path:'/qr-maker',labels:{en:'Create a QR code',hi:'QR कोड बनाएँ',gu:'QR કોડ બનાવો'}}
];
const catalogue={apps,tasks,resolveAppId,visibleApps,featuredApps,appSearchText,renderCard,renderCompactCard,escapeHtml};
if(typeof module==='object'&&module.exports)module.exports=catalogue;
else root.SynapseCatalogue=catalogue;


})(typeof globalThis==='object'?globalThis:this);

'use strict';
// Shared navigation only. App permissions and business state remain app-owned.
(() => {
 if (new URLSearchParams(location.search).get('screen') === '1') return;
 const entries=(window.SynapseCatalogue?.visibleApps()||[]).filter(a=>a.path&&a.status==='Available').map(a=>[a.name,a.path,a.public?'Public tool':'Private workspace']);
 const aliases={'/moment-studio/cards':'/moment-studio'};
 const path=location.pathname.replace(/\/$/,'')||'/';
 const localOnly=document.body.dataset.platformPrivacy==='local-only';
 const current=entries.find(([,route])=>(aliases[path]||path)===route||path.startsWith(route+'/'));
 const names={'/':'Apps','/signin':'Sign in','/support':'Support','/showcase':'Demos','/contact':'Contact','/privacy':'Privacy','/terms':'Usage terms','/legal':'Legal information','/legal/third-party-notices':'Third-party notices'};
 names['/feedback']='Feedback';
 const header=document.createElement('header');header.className='platform-shell';header.setAttribute('aria-label','Sushant Synapse platform');
 header.innerHTML=`<a class="platform-shell-brand" href="/" aria-label="Sushant Synapse home"><img src="/logo-adaptive-192.png" width="32" height="32" alt=""><span translate="no">Curio<small>by Sushant Synapse</small></span></a><span class="platform-shell-divider" aria-hidden="true"></span><button class="platform-switch" type="button" aria-haspopup="dialog" aria-controls="platform-switcher"><span>${current?.[0]||names[path]||'All apps'}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button><div class="platform-shell-actions"><details class="platform-settings"><summary aria-label="Settings" title="Settings">&#9881;</summary><div class="platform-settings-panel"><div class="settings-theme"><span>Theme</span>${window.SynapseTheme?.control()||''}</div></div></details><a class="platform-account" href="/signin?section=profile" aria-label="Sign in">Sign in</a></div>`;
 const settings=header.querySelector('.platform-settings');
 document.addEventListener('click',event=>{
  if(!settings.contains(event.target)&&!event.target.closest('.synapse-theme-picker'))settings.open=false;
 });
 settings.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!settings.querySelector('.platform-language[open]')){
   settings.open=false;settings.querySelector('summary').focus();event.stopPropagation();
  }
 });
 const back=document.createElement('button');back.type='button';back.className='platform-back';back.hidden=path==='/';back.setAttribute('data-language-preserve','');back.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6M8 12h12"/></svg>';header.prepend(back);
 const translateBack=()=>{const language=window.SynapseLanguage?.get()||'en',label=({en:'Back',hi:'वापस',gu:'પાછા'})[language]||'Back';back.setAttribute('aria-label',label);back.title=label;};translateBack();window.addEventListener('synapse-language-change',translateBack);
 back.onclick=()=>{
  // An app may handle its own transient views without changing business state.
  const event=new CustomEvent('synapse-navigate-back',{cancelable:true});if(!window.dispatchEvent(event))return;
  let previous;try{previous=new URL(document.referrer);}catch{}
  if(previous?.origin===location.origin&&previous.href!==location.href&&history.length>1){history.back();return;}
  location.assign(current&&path!==current[1]?current[1]:'/');
 };
 const skip=document.querySelector('body>.skip-link,body>.skip');
 if(skip)skip.after(header);else document.body.prepend(header);
 document.body.classList.add('has-platform-shell');
 // Native navigation stays immediate; this is an indeterminate visual cue only.
 const loader=document.createElement('div');loader.className='platform-transition';loader.hidden=true;
 loader.setAttribute('role','status');loader.setAttribute('aria-live','polite');
 loader.innerHTML='<div class="platform-transition-card"><img src="/logo-adaptive-192.png" width="64" height="64" alt=""><strong>Sushant Synapse</strong><span>Opening app…</span><div class="platform-transition-track" aria-hidden="true"><i></i></div></div>';
 document.body.append(loader);
 let loaderTimeout;
 const clearLoader=()=>{clearTimeout(loaderTimeout);loader.hidden=true;};
 document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest('a[href]');
  if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
  const destination=new URL(link.href,location.href);
  if(destination.origin!==location.origin||!['http:','https:'].includes(destination.protocol))return;
  if(destination.pathname===location.pathname&&destination.search===location.search)return;
  // Delegated app handlers may cancel navigation later in the same event.
  // Wait until dispatch completes, and never obscure the page while offline.
  clearTimeout(loaderTimeout);loaderTimeout=setTimeout(()=>{
   if(event.defaultPrevented||!navigator.onLine)return;
   clearTimeout(loaderTimeout);loaderTimeout=setTimeout(()=>{loader.hidden=false;loaderTimeout=setTimeout(clearLoader,8000);},250);
  },0);
 });
 window.addEventListener('pageshow',clearLoader);
 window.addEventListener('pagehide',clearLoader);
 window.addEventListener('popstate',clearLoader);
 window.addEventListener('focus',clearLoader);
 window.addEventListener('offline',clearLoader);
 document.addEventListener('pointerdown',clearLoader,{passive:true});
 document.addEventListener('keydown',clearLoader);
 const account=header.querySelector('.platform-account');
 let authRevision=0;
 function showAccount(user){
  const name=typeof user?.name==='string'?user.name.trim():'';
  const parts=name.split(/\s+/u).filter(Boolean);
  const first=part=>{const segment=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(part)[Symbol.iterator]().next().value?.segment:Array.from(part)[0];return segment||'';};
  const initials=parts.slice(0,2).map(first).join('').toLocaleUpperCase();
  account.textContent=user?(initials||'U'):'Sign in';
  account.setAttribute('aria-label',user?'My profile'+(name?' — '+name:''):'Sign in');
  account.title=user?'Signed in'+(name?' as '+name:''):'Sign in';
  account.classList.toggle('platform-account-avatar',!!user);
 }
 async function refreshAccount(initial=false){
  if(localOnly)return;
  const revision=++authRevision;
  try{
   const request=async()=>{const response=await fetch('/api/auth/status',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(6000)});if(!response.ok)throw Error('Account status unavailable');return response.json();};
   const status=await(initial?(window.synapseInitialAuthStatus??=request()):request());
   if(revision===authRevision)showAccount(status?.user||null);
  }catch{if(revision===authRevision)showAccount(null);}
 }
 window.addEventListener('synapse-auth-change',event=>{authRevision++;showAccount(event.detail?.user||null);});
 window.addEventListener('pageshow',event=>{if(event.persisted)refreshAccount();});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshAccount();});
 refreshAccount(true);

 header.addEventListener('change',event=>{
  if(!event.target.matches('[data-theme-toggle]'))return;
  // Retain app theme listeners while exposing just one platform control.
  document.querySelectorAll('.synapse-header [data-theme-toggle],.auth-theme [data-theme-toggle]').forEach(control=>control.dispatchEvent(new Event('change',{bubbles:true})));
 });
 const modal=document.createElement('dialog');modal.id='platform-switcher';modal.className='platform-switcher';modal.setAttribute('aria-labelledby','platform-switcher-title');
 modal.innerHTML='<div class="platform-switcher-heading"><div><h2 id="platform-switcher-title">Switch app</h2><p>One platform. Choose your workspace or tool.</p></div><button type="button" aria-label="Close app switcher">×</button></div><label class="platform-switcher-search">Find an app<input type="search" placeholder="Search apps" autocomplete="off"></label><nav aria-label="Available platform apps"><p class="platform-switcher-group">Try something today</p><a href="/take-a-break?game=24"><strong>Make 24</strong><span>Daily number puzzle</span></a><a href="/picksy" class="platform-switcher-feature"><strong>Let chance choose</strong><span>Spin the Picksy</span></a><p class="platform-switcher-group">All apps</p><a href="/" class="platform-switcher-home">All apps<span>Home and your collection</span></a>'+entries.map(([name,route,status])=>`<a href="${route}"${current?.[1]===route?' aria-current="page"':''}><strong>${name}</strong><span>${status}${current?.[1]===route?' · Current app':''}</span></a>`).join('')+'</nav><p class="platform-switcher-empty" hidden>No apps match your search.</p><p class="platform-switcher-note">Private workspaces require sign-in and assigned access.</p>';
 document.body.append(modal);
 const feedbackLink=document.createElement('a');feedbackLink.href='/feedback';feedbackLink.innerHTML='<strong>Feedback &amp; ideas</strong><span>Suggest, vote and help improve the platform</span>';modal.querySelector('nav').append(feedbackLink);
 const trigger=header.querySelector('.platform-switch'),input=modal.querySelector('input');
 trigger.setAttribute('aria-expanded','false');
 const resetSearch=document.createElement('button');resetSearch.type='button';resetSearch.dataset.clearAppSearch='';resetSearch.textContent='Clear app search';resetSearch.hidden=true;modal.querySelector('.platform-switcher-search').after(resetSearch);
 const searchStatus=modal.querySelector('.platform-switcher-empty');searchStatus.setAttribute('role','status');searchStatus.setAttribute('aria-live','polite');
 const searchableLinks=[...modal.querySelectorAll('nav a')].map(link=>{const app=window.SynapseCatalogue?.apps.find(app=>app.path===new URL(link.href,location.href).pathname);return {link,text:(link.textContent+' '+(app?window.SynapseCatalogue.appSearchText(app):'')).normalize('NFKC').toLocaleLowerCase()};});
 function filterApps(){const query=input.value.normalize('NFKC').trim().toLocaleLowerCase(),words=query.split(/\s+/);let count=0;modal.querySelectorAll('.platform-switcher-group').forEach(label=>label.hidden=!!query);for(const {link,text}of searchableLinks){link.hidden=!words.every(word=>text.includes(word));if(!link.hidden)count++;}searchStatus.hidden=!!count;resetSearch.hidden=!query;}
 resetSearch.addEventListener('click',()=>{input.value='';filterApps();input.focus();});
 let switcherNavigation;
 const showSwitcher=()=>{input.value='';filterApps();modal.showModal();trigger.setAttribute('aria-expanded','true');input.focus();};
 const switcherReady=import('/shared/navigation.mjs').then(({bindDialogNavigation})=>{switcherNavigation=bindDialogNavigation(modal,{value:'apps',show:showSwitcher});}).catch(()=>{});
 trigger.addEventListener('click',async()=>{trigger.disabled=true;try{await switcherReady;if(switcherNavigation)switcherNavigation.open();else showSwitcher();}finally{trigger.disabled=false;}});
 modal.querySelector('button').addEventListener('click',()=>modal.close());
 modal.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();modal.close();}});
 modal.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');trigger.focus({preventScroll:true});});
 modal.addEventListener('click',event=>{if(event.target!==modal)return;const r=modal.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)modal.close();});
 input.addEventListener('input',filterApps);
 // Existing headers keep their local action handlers; classify them after app rerenders.
 function reconcile(){
  document.querySelectorAll('.synapse-legal-footer nav').forEach(nav=>{if(!nav.querySelector('a[href="/feedback"]')){const link=document.createElement('a');link.href='/feedback';link.textContent='Feedback & ideas';nav.append(link);}});
  document.querySelectorAll('.synapse-header').forEach(local=>{
   local.classList.add('platform-app-toolbar');
   const actions=[...local.querySelectorAll('.header-actions a,.header-actions button,.top-actions button,.header-actions select')].filter(el=>!el.matches('[data-theme-toggle],#all-apps,.profile-button')&&!el.closest('.theme-control,.theme-picker')&&el.getAttribute('href')!=='/'&&!el.getAttribute('href')?.startsWith('/signin'));
   local.classList.toggle('platform-toolbar-empty',!actions.length);
  });
 }
 reconcile();const reconcileMutations=records=>{
  if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('.synapse-header')||n.querySelector('.synapse-header')||n.closest('.synapse-header')))))reconcile();
 };if(window.SynapseUI)window.SynapseUI.observe(reconcileMutations);else new MutationObserver(reconcileMutations).observe(document.body,{childList:true,subtree:true});
})();

if(document.body.dataset.platformPrivacy!=='local-only')import('/shared/visitors.mjs').catch(()=>{});
