// Generated from app-registry/index.js, home-art.svg and ui/platform-shell.js.
(function(root){
// App definitions are code-reviewed. Do not accept launch URLs from user input.
const apps = [
  {id:'audio-to-video',public:true,name:'Audio to Video Studio',subtitle:'Your Music. Your Cover. Your Video.',category:'Music',status:'Available',path:'/audio-to-video',icon:'audioVideo',accent:'blue',description:'Combine music and cover art into an MP4, or replace the visuals of an existing video.',features:['Audio to MP4','Cover replacement','Visualizer']},
  {id:'lyric-video',public:true,name:'Lyric Video',subtitle:'WAV to lyrical MP4',category:'Creative',status:'Available',path:'/lyric-video',icon:'lyricVideo',accent:'blue',description:'Turn a WAV recording and your lyrics into a downloadable MP4.',features:['Timed lyrics','Video preview','MP4 export']},
  {id:'kiraya-saathi',public:true,name:'Kiraya Saathi',subtitle:'Har mahine ka kiraya, saaf hisaab.',category:'Productivity',status:'Available',path:'/kiraya-saathi',icon:'house',accent:'green',description:'Manage rent for flats and shops. Track monthly dues, partial payments, security deposits and receipts in this browser. No login needed; export backups regularly.',features:['Rent & tenant ledgers','Deposits & receipts','Browser-only backups']},
  {id:'japseva',public:true,name:'JapSeva',subtitle:'Every repetition, a dedication.',category:'Community',status:'Available',path:'/japseva',icon:'mala',accent:'amber',description:'Track mantra practice for yourself or someone else. Save sankalps in this browser and create completion certificates. No login needed.',features:['Browser-saved sankalps','Mantra learning','Completion certificates']},
  {id:'rozhisab',public:true,name:'Hisabio',subtitle:'Roz ka tick, mahine ka hisab.',category:'Productivity',status:'Available',path:'/rozhisab',icon:'receipt',accent:'green',description:'Track household services, bills and payments, with optional item receipts, warranties, servicing and renewals. On this device, with no sign-in.',features:['Automatic daily tracking','Exact bills & balances','Offline backups']},
  {id:'pandit-booking',name:'Pandit Booking',subtitle:'Prepare together. Book with care.',category:'Community',status:'Available',path:'/pandit-booking',icon:'book',accent:'amber',description:'Managed pilot for puja details, approved Pandits, service areas and private ceremony bookings. Requires an explicit booking workspace assignment. No payments.',features:['Puja & preparation','Pandit service areas','Private bookings']},
  {id:'rashifal-kundli',public:true,name:'Ritvayam',subtitle:'Open for verification.',category:'Community',status:'Available',path:'/rashifal-kundli',icon:'star',accent:'amber',description:'Experimental on-device Kundli, Rashifal, Time Machine and matching. Source and traditional-rule reviews are unfinished.',features:['Verification preview','On-device calculations','No birth account'],homeDescription:'Try the experimental Kundli and Rashifal verification preview.',label:'TRADITIONS / VERIFICATION PREVIEW'},
  {id:'qr-maker',public:true,name:'QR Maker',subtitle:'A useful shortcut.',category:'Productivity',status:'Available',path:'/qr-maker',icon:'qr',accent:'blue',description:'Create static QR codes for links or text. Preview and download PNG locally, with no account or tracking redirects.',features:['Links & text','PNG download','On-device']},
  {id:'photo-resize',public:true,name:'Photo Resize',subtitle:'Photos and signatures, ready to review.',category:'Productivity',status:'Available',path:'/photo-resize',icon:'image',accent:'green',description:'Resize photos and signatures with exact crop, KB range checks and JPEG/PNG/WebP output. Process locally and review source-linked form guidance. No upload or sign-in.',features:['Photos & signatures','Exact crop & KB checks','Local format conversion']},
  {id:'bill-splitter',public:true,name:'Bill Splitter',subtitle:'Good company. Clear splits.',category:'Productivity',status:'Available',path:'/bill-splitter',icon:'receipt',accent:'blue',description:'Add expenses under each person, choose who shares each expense and see who owes whom. Exact paise settlements to copy. No payments or accounts.',features:['Per-person expenses','Choose who shares','Copy settlements']},
  {id:'moment-studio',public:true,name:'Moment Studio',subtitle:'Recognition worth sharing.',category:'Community',status:'Available',path:'/moment-studio',icon:'star',accent:'blue',description:'Create appreciation certificates, celebrations, invitations and thoughtful condolence cards in English or Hindi. Free branded PNG/PDF exports.',features:['Certificates & cards','Condolences & remembrance','Branded PNG/PDF']},
  { id: 'daily-spark', public: true, name: 'Take a Break', subtitle: 'Seven ways to reset.', category: 'Play', status: 'Available', path: '/take-a-break', icon: 'grid', accent: 'blue', description: 'One-Minute Chaos, Make 24, Crack the Code, Memory Minute, Lights Out, Face-Off, and Picksy in one free play hub.', features: ['Daily & practice games', 'Choose or play', 'Challenge a friend'] },
  { id: 'decision-wheel', public: true, name: 'Picksy', subtitle: 'Can’t choose? Give it a spin.', category: 'Productivity', status: 'Available', path: '/picksy', icon: 'grid', accent: 'blue', description: 'Spin to choose lunch, tasks or a name. Equal chances, removable winners and shareable results. Free, no login.', features: ['Random picker', 'Remove winners'] },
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
 'audio-to-video':['ऑडियो टू वीडियो स्टूडियो','ઑડિયો ટુ વિડિયો સ્ટુડિયો'],
 'lyric-video':['लिरिक वीडियो','લિરિક વિડિયો'],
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

const discovery = {"/picksy":{"label":"CHOOSE / RANDOM PICKER","art":"wheel","homeDescription":"Spin a wheel to pick from your list.","homeOrder":1,"purpose":"Organize","keywords":"spin lunch choice decision random import export","groups":["games"]},"/ritual-assist":{"label":"TRADITIONS / HINDU PREPARATION","art":"ritual","homeDescription":"Prepare ritual checklists in English or Hindi.","homeOrder":2,"purpose":"Learn","keywords":"Hindu ritual puja pooja samagri shubh ashubh Ganesh Lakshmi Satyanarayan griha pravesh namkaran wedding vivah havan funeral antyeshti shraddha remembrance rites \u092a\u0942\u091c\u093e \u0936\u094d\u0930\u093e\u0926\u094d\u0927 \u0938\u093e\u092e\u0917\u094d\u0930\u0940","groups":["planning"]},"/qr-maker":{"label":"FREE / EVERYDAY TOOLS","art":"qr","homeDescription":"Create QR codes for links, text or Wi-Fi.","homeOrder":4,"purpose":"Create","keywords":"QR code link text png scan","groups":["utility"]},"/photo-resize":{"label":"FREE / EVERYDAY TOOLS","art":"photo","homeDescription":"Resize a photo to a target file size.","homeOrder":5,"purpose":"Create","keywords":"photo image resize compress KB JPEG form","groups":["utility"]},"/bill-splitter":{"label":"FREE / EVERYDAY TOOLS","art":"fees","homeDescription":"Split bills and work out who owes whom.","homeOrder":6,"purpose":"Organize","keywords":"bill split money rupees trip expenses percentages shares friends","groups":["planning"]},"/moment-studio":{"label":"CREATE / CARDS & CERTIFICATES","art":"cards","homeDescription":"Make certificates, greetings, invitations and remembrance cards.","homeOrder":7,"purpose":"Create","keywords":"certificate appreciation celebration birthday condolence remembrance award CSV batch","groups":["utility"]},"/take-a-break":{"label":"PLAY / YOUR BREAK COLLECTION","art":"pause","homeDescription":"Play puzzles, memory games and One-Minute Chaos.","homeOrder":8,"purpose":"Play","keywords":"Daily Spark Make 24 math number puzzle Crack the Code visual Memory Minute pairs Lights Out Hindi Face-Off Picksy spin lunch choice random pick","groups":["games"]},"/timetable-lite":{"label":"EDUCATION / WEEKLY PLANNING","art":"calendar","homeDescription":"Create and print a weekly timetable.","homeOrder":10,"purpose":"Organize","keywords":"school class teacher schedule absence substitute","groups":["planning"]},"/team-mixer":{"label":"GROUPS / RANDOM TEAMS","art":"teams","homeDescription":"Split names into random teams.","homeOrder":11,"purpose":"Organize","keywords":"group teams participant together apart","groups":["games"]},"/focus":{"label":"WORK / FOCUS","art":"calendar","homeDescription":"Plan tasks and use a focus timer.","homeOrder":12,"purpose":"Organize","keywords":"focus pomodoro today tasks todo office work priorities time management timer","groups":["utility"]},"/digital-samaj":{"homeOrder":100,"purpose":"Work","art":"community","groups":[]},"/advocate":{"homeOrder":101,"purpose":"Work","art":"chambers","groups":[]},"/tournament-lite":{"homeOrder":14,"purpose":"Organize","art":"trophy","label":"FREE FOR NOW / SPORTS","homeDescription":"Run fixtures and score matches. Records stay in this browser.","groups":["games","planning"]},"/batchfee-lite":{"homeOrder":15,"purpose":"Organize","art":"fees","homeDescription":"Track classes and fees. Records stay in this browser.","groups":["planning"]}};
Object.assign(discovery['/photo-resize'],{homeDescription:'Resize photos or signatures and check form size limits.',keywords:'photo signature image resize compress KB pixels crop JPEG PNG WebP exam form'});
discovery['/rozhisab']={art:'fees',purpose:'Organize',groups:['planning'],homeOrder:0,label:'HOME / DAILY HISAB',homeDescription:'Track household bills and servicing. Records stay in this browser.',keywords:'warranty appliance servicing maintenance receipt renewal Hisabio RozHisab हिसाबियो હિસાબિયો household milk maid newspaper flowers water laundry tiffin daily attendance monthly expenses balance रोजहिसाब दूध हिसाब હિસાબિયો દૂધ હિસાબ'};
discovery['/japseva']={art:'mala'};
discovery['/audio-to-video']={art:'audio-video',purpose:'Create',groups:['utility'],homeOrder:8.4,keywords:'music studio free WAV MP3 to MP4 converter image audio cover Suno AI song YouTube visualizer'};
discovery['/lyric-video']={art:'lyric-video',purpose:'Create',groups:['utility'],homeOrder:8.5,keywords:'wav lyrics audio music mp4 video LRC'};
discovery['/kiraya-saathi']={art:'rent',purpose:'Organize',groups:['planning'],homeOrder:.5,label:'PROPERTY / RENT LEDGER',homeDescription:'Track rent and deposits. Records stay in this browser.',keywords:'rent rental landlord flat shop tenant deposit receipt kiraya saathi property monthly collection equipment repair warranty servicing'};

discovery['/rashifal-kundli']={homeFeatureOnly:true,art:'vedic',purpose:'Learn',groups:['planning'],homeOrder:14,keywords:'ritvayam rashi rashifal kundli horoscope birth chart kundali jyotish astrology matching panchang time machine preview verification vikram samvat lunar calendar'};
discovery['/rashifal-kundli'].keywords+=' રિત્વયમ';
for(const app of apps)Object.assign(app,{art:app.icon==='scales'?'chambers':'documents',purpose:'Work',groups:[],homeOrder:200},discovery[app.path]||{});
const collectionGroups={home:['rozhisab','kiraya-saathi'],utility:['qr-maker','photo-resize','bill-splitter','decision-wheel','team-mixer'],planning:['focus','timetable-lite','tournament-lite','batchfee-lite'],traditions:['ritual-assist','japseva','rashifal-kundli'],create:['moment-studio'],games:['daily-spark','tournament-lite'],work:['advocate','digital-samaj','pandit-booking']};
collectionGroups.create.push('lyric-video');
collectionGroups.create.push('audio-to-video');
for(const app of apps)app.groups=Object.entries(collectionGroups).filter(([,ids])=>ids.includes(app.id)).map(([key])=>key);
const featuredOrder=['ritual-assist','japseva','moment-studio','daily-spark','batchfee-lite'];
for(const app of apps){const rank=featuredOrder.indexOf(app.id);app.featured=rank>=0;if(app.featured)app.homeOrder=rank-featuredOrder.length;}
const featuredApps=()=>featuredOrder.map(id=>apps.find(a=>a.id===id)).filter(Boolean);
// Default launcher order; personal arrangements are presentation preferences only.
const homeOrder=['ritual-assist','japseva','moment-studio','daily-spark','rozhisab','kiraya-saathi','batchfee-lite'];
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
 const art='<svg class="home-sculpture" viewBox="0 0 180 160" aria-hidden="true" focusable="false"><use href="#home-art-'+e(app.art)+'"></use></svg>';
 if(app.public&&status==='Available')return renderCompactCard(app,{signedIn,art});
 const label=status!=='Available'?'Unavailable':signedIn?(available?'Available':'Access required'):'Sign-in + app access';
 return renderCompactCard(app,{signedIn,art,workspace:true,available,status,label});
}
// Shared by static export and signed-in catalogue hydration. Metadata remains authoritative.
function renderCompactCard(app,{signedIn=false,art,workspace=false,available=true,status='Available',label=''}={}){
 const e=escapeHtml;
 const artwork=art||'<svg class="home-sculpture" viewBox="0 0 180 160" aria-hidden="true" focusable="false"><use href="#home-art-'+e(app.art||'documents')+'"></use></svg>';
 const star=app.featured?'<span class="home-feature-badge" role="img" aria-label="Featured"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2l-5-4.9 6.9-1Z"/></svg></span>':'';
 const blocked=workspace&&(status!=='Available'||(signedIn&&!available)),tag=blocked?'div':workspace&&signedIn?'button':'a';
 const name=workspace?(blocked?app.name+' / '+label:signedIn?'Open '+app.name:'Sign in to '+app.name):app.name;
 const attrs=blocked?' aria-disabled="true"':tag==='button'?' type="button" data-action="launch" data-id="'+e(app.id)+'"':' href="'+e(workspace?'/signin?next='+app.id:app.path)+'"'+(signedIn?' data-action="launch" data-id="'+e(app.id)+'"':'');
 const lock=workspace?'<span class="launcher-lock" aria-hidden="true">&#128274;</span><span class="launcher-status not-live">'+e(label)+'</span>':'';
 const introduction='<span class="compact-app-description">'+e(app.homeDescription||app.description||app.subtitle||'')+'</span>';
 return '<article class="catalogue-item compact-app-item'+(workspace?' workspace-card':'')+'" data-app-id="'+e(app.id)+'"><'+tag+' class="compact-app '+(workspace?'workspace-launch':'public-app')+(app.featured?' is-featured':'')+'" data-app-id="'+e(app.id)+'" data-accent="'+e(app.accent||'')+'" aria-label="'+e(name)+'" title="'+e(workspace?app.name+' / '+label:app.name)+'"'+attrs+'>'+star+lock+'<span class="compact-app-icon" aria-hidden="true">'+artwork+'</span><'+(workspace?'h3':'h2')+' class="compact-app-name">'+e(app.name)+'</'+(workspace?'h3':'h2')+'>'+introduction+'</'+tag+'></article>';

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

(() => {
'use strict';
const appArtwork="<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"0\" height=\"0\" aria-hidden=\"true\" focusable=\"false\" style=\"position:absolute;overflow:hidden;pointer-events:none\">\n <defs>\n  <radialGradient id=\"home-art-mint\" cx=\"28%\" cy=\"18%\" r=\"85%\"><stop stop-color=\"#d6fff1\"/><stop offset=\".32\" stop-color=\"#68edc6\"/><stop offset=\".75\" stop-color=\"#249980\"/><stop offset=\"1\" stop-color=\"#126251\"/></radialGradient>\n  <radialGradient id=\"home-art-blue\" cx=\"27%\" cy=\"20%\" r=\"90%\"><stop stop-color=\"#e0f5ff\"/><stop offset=\".35\" stop-color=\"#85b8f1\"/><stop offset=\".85\" stop-color=\"#425d9f\"/><stop offset=\"1\" stop-color=\"#253850\"/></radialGradient>\n  <linearGradient id=\"home-art-glass\" x2=\".85\" y2=\"1\"><stop stop-color=\"#5fd8b9\" stop-opacity=\".7\"/><stop offset=\".4\" stop-color=\"#214b48\" stop-opacity=\".8\"/><stop offset=\"1\" stop-color=\"#122e32\"/></linearGradient>\n  <linearGradient id=\"home-art-edge\" x2=\".5\" y2=\"1\"><stop stop-color=\"#b9ffe8\"/><stop offset=\".6\" stop-color=\"#54c7a6\"/><stop offset=\"1\" stop-color=\"#19775f\"/></linearGradient>\n  <linearGradient id=\"home-art-amber\" x2=\".65\" y2=\"1\"><stop stop-color=\"#fff0bd\"/><stop offset=\".4\" stop-color=\"#ffd17a\"/><stop offset=\"1\" stop-color=\"#b66c33\"/></linearGradient>\n  <filter id=\"home-art-depth\" x=\"-40%\" y=\"-40%\" width=\"180%\" height=\"180%\"><feDropShadow dx=\"0\" dy=\"9\" stdDeviation=\"7\" flood-color=\"#071713\" flood-opacity=\".24\"/></filter>\n </defs>\n <symbol id=\"home-art-hub\" viewBox=\"0 0 360 300\">\n  <defs><linearGradient id=\"home-art-hub-wall\" x2=\".8\" y2=\"1\"><stop stop-color=\"#4b799e\"/><stop offset=\".45\" stop-color=\"#1d3c63\"/><stop offset=\"1\" stop-color=\"#0c1b35\"/></linearGradient><linearGradient id=\"home-art-hub-rim\"><stop stop-color=\"#8ce5ff\"/><stop offset=\".5\" stop-color=\"#5270bb\"/><stop offset=\"1\" stop-color=\"#c0dcff\"/></linearGradient></defs>\n  <ellipse cx=\"185\" cy=\"274\" rx=\"139\" ry=\"16\" fill=\"#061525\" opacity=\".3\"/>\n  <path d=\"m55 170 129-44 127 49-127 54Z\" fill=\"#09192e\" stroke=\"#6386b4\" stroke-width=\"2\"/>\n  <g transform=\"translate(73 39) rotate(-16 45 45)\"><rect width=\"82\" height=\"86\" rx=\"19\" fill=\"url(#home-art-blue)\" stroke=\"#a8d9ff\" stroke-opacity=\".6\"/><path d=\"M22 36q18-9 38 0l6 22q-3 12-14 0H32q-13 13-16 0Z\" fill=\"#e4f3ff\"/><path d=\"M30 39v13m-6-6h12\" stroke=\"#2b568d\" stroke-width=\"4\"/><circle cx=\"52\" cy=\"44\" r=\"3\" fill=\"#2b568d\"/><circle cx=\"59\" cy=\"50\" r=\"3\" fill=\"#2b568d\"/><path d=\"M12 15q25-9 57 0\" fill=\"none\" stroke=\"#fff\" opacity=\".25\" stroke-width=\"2\"/></g>\n  <g transform=\"translate(215 18) rotate(13 40 40)\"><rect width=\"76\" height=\"79\" rx=\"18\" fill=\"url(#home-art-blue)\" stroke=\"#a8d9ff\" stroke-opacity=\".6\"/><path d=\"m25 23 30 31m0-31L25 54\" stroke=\"#e4f3ff\" stroke-width=\"8\" stroke-linecap=\"round\"/><circle cx=\"24\" cy=\"23\" r=\"7\" fill=\"none\" stroke=\"#e4f3ff\" stroke-width=\"4\"/><path d=\"m52 50 7 7\" stroke=\"#e4f3ff\" stroke-width=\"6\"/></g>\n  <g transform=\"translate(142 115) rotate(-10 40 40)\"><rect width=\"82\" height=\"83\" rx=\"19\" fill=\"url(#home-art-blue)\" stroke=\"#a8d9ff\" stroke-opacity=\".6\"/><path d=\"m14 63 20-25 15 16 9-11 14 20Z\" fill=\"#e4f3ff\"/><circle cx=\"57\" cy=\"23\" r=\"8\" fill=\"#a4edff\"/></g>\n  <g transform=\"translate(254 115) rotate(15 32 32)\"><rect width=\"63\" height=\"67\" rx=\"15\" fill=\"url(#home-art-blue)\"/><path d=\"M19 14h22l8 8v33H19Z\" fill=\"#e4f3ff\"/><path d=\"M25 29h18m-18 8h18m-18 8h12\" stroke=\"#395c93\" stroke-width=\"4\"/></g>\n  <path d=\"m55 170 129 49v65L65 238Z\" fill=\"url(#home-art-hub-wall)\" stroke=\"url(#home-art-hub-rim)\" stroke-width=\"2\"/><path d=\"m184 219 127-44-10 67-117 42Z\" fill=\"url(#home-art-blue)\" stroke=\"url(#home-art-hub-rim)\" stroke-width=\"2\"/>\n  <path d=\"m59 174 123 48 125-44\" fill=\"none\" stroke=\"#c3eaff\" stroke-width=\"3\" opacity=\".7\"/>\n </symbol>\n <symbol id=\"home-art-teams\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><path d=\"M47 91 96 42 127 113Z\" fill=\"none\" stroke=\"#569e9c\" stroke-width=\"8\" stroke-linejoin=\"round\"/><path d=\"m47 87 49-49 31 71\" fill=\"none\" stroke=\"#b0efdc\" stroke-opacity=\".6\" stroke-width=\"2\"/><circle cx=\"96\" cy=\"39\" r=\"20\" fill=\"url(#home-art-blue)\"/><circle cx=\"44\" cy=\"89\" r=\"23\" fill=\"url(#home-art-mint)\"/><circle cx=\"127\" cy=\"117\" r=\"31\" fill=\"url(#home-art-mint)\"/><ellipse cx=\"118\" cy=\"103\" rx=\"12\" ry=\"6\" fill=\"#edfff8\" opacity=\".16\"/></g>\n </symbol>\n <symbol id=\"home-art-calendar\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\" transform=\"translate(18 9) rotate(-9 75 70)\"><rect x=\"28\" y=\"31\" width=\"112\" height=\"113\" rx=\"16\" fill=\"#163e39\"/><rect x=\"21\" y=\"22\" width=\"112\" height=\"113\" rx=\"16\" fill=\"url(#home-art-glass)\" stroke=\"url(#home-art-edge)\" stroke-width=\"2\"/><path d=\"M22 56h111\" stroke=\"#82dbbd\" stroke-opacity=\".55\"/><path d=\"M48 14v27m58-27v27\" stroke=\"#b9f9dc\" stroke-width=\"7\" stroke-linecap=\"round\"/><g fill=\"#95eacb\"><rect x=\"41\" y=\"73\" width=\"14\" height=\"12\" rx=\"3\"/><rect x=\"70\" y=\"73\" width=\"14\" height=\"12\" rx=\"3\"/><rect x=\"99\" y=\"73\" width=\"14\" height=\"12\" rx=\"3\"/><rect x=\"41\" y=\"102\" width=\"14\" height=\"12\" rx=\"3\"/><rect x=\"70\" y=\"102\" width=\"14\" height=\"12\" rx=\"3\"/></g><path d=\"m98 106 5 5 10-13\" fill=\"none\" stroke=\"#d3ffec\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g>\n </symbol>\n <symbol id=\"home-art-ritual\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><ellipse cx=\"90\" cy=\"132\" rx=\"58\" ry=\"13\" fill=\"url(#home-art-glass)\" stroke=\"#58ba9e\"/><path d=\"M45 111q45 23 90 0l-9 20q-36 16-72 0Z\" fill=\"url(#home-art-mint)\"/><path d=\"M90 20c16 27 40 44 35 67-4 19-19 30-35 30S60 106 57 89c-5-22 17-36 33-69Z\" fill=\"url(#home-art-amber)\"/><path d=\"M90 63c9 14 18 26 13 36-3 7-8 11-14 11-8 0-15-7-15-16 0-8 9-19 16-31Z\" fill=\"#fff3c7\" opacity=\".75\"/></g>\n </symbol>\n <symbol id=\"home-art-wheel\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><ellipse cx=\"91\" cy=\"140\" rx=\"48\" ry=\"8\" fill=\"#224d43\" opacity=\".4\"/><path d=\"m88 110-14 27h34l-12-27\" fill=\"url(#home-art-glass)\" stroke=\"#71cbae\" stroke-width=\"2\"/><circle cx=\"91\" cy=\"74\" r=\"57\" fill=\"url(#home-art-glass)\" stroke=\"url(#home-art-edge)\" stroke-width=\"4\"/><path d=\"M91 74V23a51 51 0 0 1 51 51Z\" fill=\"#8fdcd2\"/><path d=\"M91 74h51a51 51 0 0 1-51 51Z\" fill=\"#577d9a\"/><path d=\"M91 74v51a51 51 0 0 1-51-51Z\" fill=\"#acd7c1\"/><path d=\"M91 74H40a51 51 0 0 1 51-51Z\" fill=\"#378e81\"/><circle cx=\"91\" cy=\"74\" r=\"11\" fill=\"url(#home-art-mint)\"/><path d=\"m82 9 9 20 9-20Z\" fill=\"#f8d485\"/></g>\n </symbol>\n <symbol id=\"home-art-pause\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><circle cx=\"88\" cy=\"82\" r=\"54\" fill=\"url(#home-art-glass)\" stroke=\"url(#home-art-edge)\" stroke-width=\"2\"/><rect x=\"65\" y=\"53\" width=\"15\" height=\"59\" rx=\"7\" fill=\"url(#home-art-mint)\"/><rect x=\"98\" y=\"53\" width=\"15\" height=\"59\" rx=\"7\" fill=\"url(#home-art-mint)\"/><circle cx=\"135\" cy=\"30\" r=\"16\" fill=\"url(#home-art-blue)\"/></g>\n </symbol>\n <symbol id=\"home-art-cards\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><rect x=\"54\" y=\"20\" width=\"95\" height=\"112\" rx=\"13\" transform=\"rotate(12 101 76)\" fill=\"url(#home-art-glass)\" stroke=\"#569d91\"/><g transform=\"rotate(-9 80 86)\"><rect x=\"29\" y=\"30\" width=\"99\" height=\"119\" rx=\"13\" fill=\"url(#home-art-glass)\" stroke=\"url(#home-art-edge)\" stroke-width=\"2\"/><path d=\"m78 52 6 13 15 2-11 11 3 15-13-8-14 8 3-15-11-11 15-2Z\" fill=\"url(#home-art-mint)\"/><path d=\"M49 111h60m-49 13h39\" stroke=\"#c2e7d5\" stroke-width=\"4\" stroke-linecap=\"round\"/></g></g>\n </symbol>\n <symbol id=\"home-art-spark\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><rect x=\"28\" y=\"52\" width=\"71\" height=\"77\" rx=\"17\" transform=\"rotate(-12 64 90)\" fill=\"url(#home-art-glass)\" stroke=\"#57b99e\"/><rect x=\"75\" y=\"29\" width=\"77\" height=\"86\" rx=\"18\" transform=\"rotate(9 114 71)\" fill=\"url(#home-art-mint)\"/><path d=\"M93 71q0-14 12-14t10 12c-1 6-11 10-20 20h22m20-34-16 21h21m-4-22v36\" fill=\"none\" stroke=\"#174d41\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g>\n </symbol>\n <symbol id=\"home-art-chambers\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><path d=\"M35 61 90 25 145 61Z\" fill=\"url(#home-art-mint)\" stroke=\"url(#home-art-edge)\" stroke-width=\"2\"/><rect x=\"38\" y=\"124\" width=\"106\" height=\"15\" rx=\"6\" fill=\"url(#home-art-glass)\"/><rect x=\"47\" y=\"68\" width=\"18\" height=\"55\" rx=\"5\" fill=\"url(#home-art-mint)\"/><rect x=\"81\" y=\"68\" width=\"18\" height=\"55\" rx=\"5\" fill=\"url(#home-art-blue)\"/><rect x=\"115\" y=\"68\" width=\"18\" height=\"55\" rx=\"5\" fill=\"url(#home-art-mint)\"/><path d=\"M53 75v38m34-38v38m34-38v38\" stroke=\"#edfff8\" stroke-opacity=\".4\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"90\" cy=\"46\" r=\"7\" fill=\"url(#home-art-amber)\"/></g>\n </symbol>\n <symbol id=\"home-art-community\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><path d=\"M46 76 91 45l45 31M46 76l12 47h66l12-47\" fill=\"none\" stroke=\"url(#home-art-edge)\" stroke-width=\"7\" stroke-linejoin=\"round\"/><circle cx=\"90\" cy=\"41\" r=\"24\" fill=\"url(#home-art-mint)\"/><circle cx=\"43\" cy=\"87\" r=\"21\" fill=\"url(#home-art-blue)\"/><circle cx=\"137\" cy=\"87\" r=\"21\" fill=\"url(#home-art-blue)\"/><rect x=\"60\" y=\"90\" width=\"60\" height=\"49\" rx=\"22\" fill=\"url(#home-art-mint)\"/><path d=\"M91 107v15m-8-7h16\" stroke=\"#d6fff1\" stroke-width=\"4\" stroke-linecap=\"round\"/></g>\n </symbol>\n <symbol id=\"home-art-fees\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><rect x=\"38\" y=\"29\" width=\"92\" height=\"112\" rx=\"13\" fill=\"url(#home-art-glass)\" stroke=\"url(#home-art-edge)\" stroke-width=\"2\" transform=\"rotate(-8 84 85)\"/><path d=\"M56 56h50M56 76h35M56 96h43\" stroke=\"#94c6b4\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"125\" cy=\"109\" r=\"33\" fill=\"url(#home-art-amber)\"/><path d=\"M113 94h23m-23 7h23m-23-7c22 0 23 23 1 23l17 14\" fill=\"none\" stroke=\"#784822\" stroke-width=\"4\" stroke-linecap=\"round\"/></g>\n </symbol>\n <symbol id=\"home-art-trophy\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><path d=\"M60 43H35v16c0 22 15 30 32 30m53-46h25v16c0 22-15 30-32 30\" fill=\"none\" stroke=\"url(#home-art-edge)\" stroke-width=\"9\"/><path d=\"M57 29h66l-5 43c-2 29-54 29-56 0Z\" fill=\"url(#home-art-mint)\" stroke=\"url(#home-art-edge)\" stroke-width=\"2\"/><path d=\"M90 97v25\" stroke=\"#61c7ae\" stroke-width=\"13\"/><rect x=\"57\" y=\"122\" width=\"66\" height=\"17\" rx=\"7\" fill=\"url(#home-art-glass)\"/><path d=\"m90 42 6 12 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2Z\" fill=\"url(#home-art-amber)\"/></g>\n </symbol>\n <symbol id=\"home-art-documents\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><rect x=\"40\" y=\"30\" width=\"90\" height=\"109\" rx=\"12\" fill=\"url(#home-art-blue)\" transform=\"rotate(-12 85 85)\"/><rect x=\"56\" y=\"23\" width=\"89\" height=\"110\" rx=\"12\" fill=\"url(#home-art-glass)\" stroke=\"url(#home-art-edge)\" stroke-width=\"2\"/><path d=\"M74 46h52M74 65h40M74 84h47M74 103h26\" stroke=\"#b0efdc\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"137\" cy=\"115\" r=\"23\" fill=\"url(#home-art-mint)\"/><path d=\"m127 115 7 7 12-15\" fill=\"none\" stroke=\"#e8fff7\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g>\n </symbol>\n <symbol id=\"home-art-qr\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><rect x=\"30\" y=\"16\" width=\"124\" height=\"126\" rx=\"18\" fill=\"url(#home-art-mint)\"/><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\"><rect x=\"45\" y=\"31\" width=\"33\" height=\"33\" rx=\"3\"/><rect x=\"105\" y=\"31\" width=\"33\" height=\"33\" rx=\"3\"/><rect x=\"45\" y=\"91\" width=\"33\" height=\"33\" rx=\"3\"/></g><g fill=\"currentColor\"><path d=\"M55 41h13v13H55zM115 41h13v13h-13zM55 101h13v13H55zM89 32h7v20h-7zM45 74h20v7H45zM74 74h22v17H84v-7H74zM106 76h12v12h-12zM128 76h10v23h-10zM90 101h11v23H90zM111 100h7v14h20v10h-27z\"/></g></g>\n </symbol>\n <symbol id=\"home-art-audio-video\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\">\n   <rect x=\"27\" y=\"32\" width=\"126\" height=\"92\" rx=\"16\" fill=\"url(#home-art-blue)\"/>\n   <path d=\"M47 77h13l9-18 11 37 10-27 8 8h11\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n   <circle cx=\"122\" cy=\"104\" r=\"25\" fill=\"url(#home-art-mint)\"/>\n   <path d=\"m116 93 17 11-17 11Z\" fill=\"url(#home-art-glass)\"/>\n  </g>\n </symbol>\n <symbol id=\"home-art-lyric-video\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\">\n   <rect x=\"42\" y=\"23\" width=\"96\" height=\"114\" rx=\"15\" fill=\"url(#home-art-mint)\"/>\n   <path d=\"M88 76V47l27-6v28M88 51l27-6M61 102h57m-57 14h38\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n   <ellipse cx=\"80\" cy=\"78\" rx=\"10\" ry=\"7\" fill=\"currentColor\"/>\n   <ellipse cx=\"107\" cy=\"71\" rx=\"10\" ry=\"7\" fill=\"currentColor\"/>\n  </g>\n </symbol>\n <symbol id=\"home-art-photo\" viewBox=\"0 0 180 160\">\n  <g filter=\"url(#home-art-depth)\"><rect x=\"34\" y=\"30\" width=\"112\" height=\"94\" rx=\"12\" fill=\"url(#home-art-blue)\"/><path d=\"m44 111 28-32 22 20 16-16 26 28Z\" fill=\"url(#home-art-mint)\"/><circle cx=\"117\" cy=\"54\" r=\"11\" fill=\"url(#home-art-amber)\"/><g stroke=\"currentColor\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M17 55V16h39M124 140h39v-39M19 18l22 22m120 98-22-22M17 31V16h15m131 109v15h-15\"/></g></g>\n </symbol>\n <symbol id=\"home-art-vedic\" viewBox=\"0 0 180 160\"><g fill=\"none\" stroke=\"currentColor\" opacity=\".55\"><ellipse cx=\"90\" cy=\"80\" rx=\"72\" ry=\"53\" transform=\"rotate(-25 90 80)\"/><circle cx=\"90\" cy=\"80\" r=\"58\" stroke-dasharray=\"3 6\"/></g><circle cx=\"90\" cy=\"80\" r=\"36\" fill=\"url(#home-art-mint)\" filter=\"url(#home-art-depth)\"/><path d=\"m143 24 4 11 11 4-11 4-4 11-4-11-11-4 11-4zm-106 81 3 8 8 3-8 3-3 8-3-8-8-3 8-3z\" fill=\"url(#home-art-amber)\"/></symbol>\n <symbol id=\"home-art-rent\" viewBox=\"0 0 180 160\"><g filter=\"url(#home-art-depth)\"><path d=\"m28 67 53-41 53 41v65H28Z\" fill=\"url(#home-art-mint)\"/><path d=\"m17 69 64-50 64 50\" fill=\"none\" stroke=\"#b9ede3\" stroke-width=\"9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"49\" y=\"77\" width=\"22\" height=\"22\" rx=\"3\" fill=\"#dffbf2\"/><rect x=\"86\" y=\"91\" width=\"24\" height=\"41\" rx=\"3\" fill=\"#155e58\"/><rect x=\"119\" y=\"89\" width=\"38\" height=\"50\" rx=\"5\" fill=\"url(#home-art-amber)\"/><path d=\"M130 102h17m-17 10h17m-17 10h10\" fill=\"none\" stroke=\"#77501e\" stroke-width=\"3\" stroke-linecap=\"round\"/></g></symbol>\n <symbol id=\"home-art-mala\" viewBox=\"0 0 180 160\">\n  <path d=\"M90 20a42 42 0 1 0 0 84 42 42 0 0 0 0-84\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\" opacity=\".4\"/>\n  <g fill=\"url(#home-art-amber)\" filter=\"url(#home-art-depth)\"><circle cx=\"90\" cy=\"20\" r=\"10\"/><circle cx=\"65\" cy=\"28\" r=\"10\"/><circle cx=\"50\" cy=\"49\" r=\"10\"/><circle cx=\"50\" cy=\"75\" r=\"10\"/><circle cx=\"65\" cy=\"96\" r=\"10\"/><circle cx=\"115\" cy=\"96\" r=\"10\"/><circle cx=\"130\" cy=\"75\" r=\"10\"/><circle cx=\"130\" cy=\"49\" r=\"10\"/><circle cx=\"115\" cy=\"28\" r=\"10\"/><circle cx=\"90\" cy=\"109\" r=\"12\"/></g>\n  <path d=\"M90 121v15m0-7-10 19m10-19v21m0-21 10 19\" fill=\"none\" stroke=\"url(#home-art-amber)\" stroke-width=\"5\" stroke-linecap=\"round\"/>\n </symbol>\n</svg>\n";
'use strict';
// Shared navigation only. App permissions and business state remain app-owned.
(() => {
 if (new URLSearchParams(location.search).get('screen') === '1') return;
 const entries=(window.SynapseCatalogue?.visibleApps()||[]).filter(app=>app.path&&app.status==='Available');
 const aliases={'/moment-studio/cards':'/moment-studio'};
 const path=location.pathname.replace(/\/$/,'')||'/';
 const localOnly=document.body.dataset.platformPrivacy==='local-only';
 const current=entries.find(app=>(aliases[path]||path)===app.path||path.startsWith(app.path+'/'));
 const brandIcons={'rashifal-kundli':'/ritvayam-logo.svg','japseva':'/japseva/icon.svg','kiraya-saathi':'/kiraya-saathi/icon.svg','rozhisab':'/rozhisab/icon.svg',advocate:'/icon.svg'};
 const appIcon=(app,lazy=false)=>brandIcons[app.id]
  ? `<img class="platform-app-icon" src="${brandIcons[app.id]}" width="28" height="28" alt=""${lazy?' loading="lazy"':''}>`
  : `<svg class="platform-app-icon" viewBox="0 0 180 160" aria-hidden="true" focusable="false"><use href="#home-art-${app.art}"></use></svg>`;
 if(!document.getElementById('home-art-documents'))document.body.insertAdjacentHTML('afterbegin',appArtwork);
 const names={'/':'Apps','/signin':'Sign in','/support':'Support','/showcase':'Demos','/contact':'Contact','/privacy':'Privacy','/terms':'Usage terms','/legal':'Legal information','/legal/third-party-notices':'Third-party notices'};
 names['/feedback']='Feedback';
 const header=document.createElement('header');header.className='platform-shell';header.setAttribute('aria-label','Sushant Synapse platform');
 header.innerHTML=`<a class="platform-shell-brand" href="/" aria-label="Sushant Synapse home"><img src="/logo-adaptive-192.png" width="32" height="32" alt=""><span translate="no">Curio<small>by Sushant Synapse</small></span></a><span class="platform-shell-divider" aria-hidden="true"></span><button class="platform-switch" type="button" aria-haspopup="dialog" aria-controls="platform-switcher">${current?appIcon(current):''}<span>${current?.name||names[path]||'All apps'}</span><svg class="platform-switch-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button><div class="platform-shell-actions"><details class="platform-settings"><summary aria-label="Settings" title="Settings">&#9881;</summary><div class="platform-settings-panel"><div class="settings-theme"><span>Theme</span>${window.SynapseTheme?.control()||''}</div></div></details><a class="platform-account" href="/signin?section=profile" aria-label="Sign in">Sign in</a></div>`;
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
  location.assign(current&&path!==current.path?current.path:'/');
 };
 const skip=document.querySelector('body>.skip-link,body>.skip');
 if(skip)skip.after(header);else document.body.prepend(header);
 document.body.classList.add('has-platform-shell');
 // Arm the exit warning only at a mobile entry point, after a real gesture.
 if(matchMedia('(pointer: coarse)').matches&&(current||path==='/')){
  const exitKey='synapseMobileExit',entryUrl=location.href;
  const initial=history.state?.[exitKey];
  const fromPlatform=document.referrer&&new URL(document.referrer).origin===location.origin;
  const replaceExitState=value=>{
   const state={...history.state};
   if(value)state[exitKey]=value;else delete state[exitKey];
   history.replaceState(state,'',entryUrl);
  };
  if(!initial&&!fromPlatform&&!history.state?.synapseNavigation){
   const arm=event=>{
    if(!event.isTrusted||location.href!==entryUrl)return;
    document.removeEventListener('click',arm,true);
    const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
    const canLeave=installed?window.navigation?.canGoBack===true:history.length>1;
    replaceExitState({url:entryUrl,canLeave,root:true});
    history.pushState({...history.state,[exitKey]:{url:entryUrl}},'',entryUrl);
   };
   document.addEventListener('click',arm,true);
  }
  window.addEventListener('popstate',event=>{
   const state=event.state?.[exitKey];
   if(!state?.root||state.url!==location.href)return;
   const language=window.SynapseLanguage?.get()||'en';
   const [question,extra]=({
    en:['Leave this app?','After confirming, press Back again to exit.'],
    hi:['ऐप बंद करना चाहते हैं?','पुष्टि के बाद बाहर निकलने के लिए फिर से वापस दबाएँ।'],
    gu:['ઍપ બંધ કરવી છે?','ખાતરી કર્યા પછી બહાર નીકળવા ફરી પાછા જાઓ.']
   })[language]||['Leave this app?','After confirming, press Back again to exit.'];
   if(!window.confirm(state.canLeave?question:question+' '+extra)){history.forward();return;}
   replaceExitState(null);
   if(state.canLeave)history.back();
  });
 }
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
 const switcherLink=(href,name,description,icon,className='',selected=false)=>`<a href="${href}" class="${className}"${selected?' aria-current="page"':''}>${icon}<span class="platform-switcher-copy"><strong>${name}</strong><small>${description}</small></span></a>`;
 modal.innerHTML='<div class="platform-switcher-heading"><div><h2 id="platform-switcher-title">Switch app</h2><p>One platform. Choose your workspace or tool.</p></div><button type="button" aria-label="Close app switcher">×</button></div><label class="platform-switcher-search">Find an app<input type="search" placeholder="Search apps" autocomplete="off"></label><nav aria-label="Available platform apps"><p class="platform-switcher-group">Try something today</p>'+
  switcherLink('/take-a-break?game=24','Make 24','Daily number puzzle',appIcon({art:'pause'}))+
  switcherLink('/picksy','Let chance choose','Spin the Picksy',appIcon({art:'wheel'}),'platform-switcher-feature')+
  '<p class="platform-switcher-group">All apps</p>'+
  switcherLink('/','All apps','Home and your collection','<img class="platform-app-icon" src="/logo-adaptive-192.png" width="28" height="28" alt="" loading="lazy">','platform-switcher-home')+
  entries.map(app=>switcherLink(app.path,app.name,(app.public?'Public tool':'Private workspace')+(current===app?' · Current app':''),appIcon(app,true),'',current===app)).join('')+
  switcherLink('/feedback','Feedback &amp; ideas','Suggest, vote and help improve the platform',appIcon({art:'documents'}))+'</nav><p class="platform-switcher-empty" hidden>No apps match your search.</p><p class="platform-switcher-note">Private workspaces require sign-in and assigned access.</p>';
 document.body.append(modal);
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

})();
