import {studyNote} from './study-passage.mjs';

// Local reading preferences only. Never read or write practice/count records.
const prefix='japseva-reading:';
export function readPreference(key,fallback=null){try{return JSON.parse(localStorage.getItem(prefix+key))??fallback;}catch{return fallback;}}
export function writePreference(key,value){try{localStorage.setItem(prefix+key,JSON.stringify(value));return true;}catch{return false;}}
const copy={
 en:{settings:'Text controls',smaller:'Decrease text size',larger:'Increase text size',spacing:'Line spacing',reset:'Reset text',unavailable:'Your place cannot be saved in this browser.',guide:'Pronunciation help',scripts:'Show Roman and Gujarati'},
 hi:{settings:'पाठ नियंत्रण',smaller:'अक्षर छोटे करें',larger:'अक्षर बड़े करें',spacing:'पंक्तियों की दूरी',reset:'अक्षर रीसेट करें',unavailable:'इस ब्राउज़र में पढ़ने का स्थान सहेजा नहीं जा सकता।',guide:'उच्चारण सहायता',scripts:'रोमन और गुजराती दिखाएँ'},
 gu:{settings:'લખાણ નિયંત્રણો',smaller:'અક્ષર નાના કરો',larger:'અક્ષર મોટા કરો',spacing:'પંક્તિનું અંતર',reset:'અક્ષર રીસેટ કરો',unavailable:'આ બ્રાઉઝરમાં વાંચવાનું સ્થાન સાચવી શકાતું નથી.',guide:'ઉચ્ચાર સહાય',scripts:'રોમન અને ગુજરાતી બતાવો'}
};
const sizes=[22,26,30,34],spacings=[1.9,2.05,2.3,2.5];
export function mountReadingSettings(book,controlRow,actions,help,soundRows,onResize){
 const make=(tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;return n;};
 const smaller=make('button'),larger=make('button'),spacingButton=make('button'),reset=make('button');
 const notice=make('p','muted book-type-notice'),guide=make('details','book-sound-help'),guideTitle=make('summary'),guidePanel=make('div','book-sound-panel'),intro=make('p'),sounds=make('dl');
 const scriptLabel=make('label','book-script-aids learn-only'),scriptToggle=make('input'),scriptCaption=make('span');
 scriptToggle.type='checkbox';
 scriptToggle.onchange=()=>{
  const restore=onResize?.();
  book.classList.toggle('show-script-aids',scriptToggle.checked);
  restore?.();
 };
 scriptLabel.append(scriptToggle,scriptCaption);
 const stored=readPreference('type',{});
 let size=sizes.includes(stored?.size)?stored.size:26,spacing=spacings.includes(stored?.spacing)?stored.spacing:2.05;
 smaller.type=larger.type=spacingButton.type=reset.type='button';
 smaller.textContent='A−';larger.textContent='A+';
 spacingButton.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5H4v14h4M2 8l2-3 2 3m-4 8 2 3 2-3M11 5h10m-10 7h10m-10 7h10"/></svg>';
 reset.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2 6M4 5v6h6"/></svg>';
 guideTitle.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M9.1 9a2.9 2.9 0 1 1 4.7 2.3c-1.2.9-1.8 1.2-1.8 2.7m0 3h.01"/></svg>';
 guidePanel.append(intro,sounds);guide.append(guideTitle,guidePanel);help.append(guide);
 notice.hidden=true;notice.setAttribute('role','status');controlRow.append(scriptLabel,notice);
 actions.classList.add('book-text-actions');actions.setAttribute('role','group');actions.append(smaller,larger,spacingButton,reset);
 guide.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||!guide.open)return;
  event.preventDefault();guide.open=false;guideTitle.focus();
 });
 let language='en';
 function label(node,text){node.setAttribute('aria-label',text);node.title=text;}
 function paintControls(){
  const t=copy[language];
  actions.setAttribute('aria-label',t.settings);
  label(smaller,t.smaller+' ('+size+' px)');label(larger,t.larger+' ('+size+' px)');
  label(spacingButton,t.spacing+' ('+spacing+'×)');label(reset,t.reset);
  smaller.disabled=size===sizes[0];larger.disabled=size===sizes.at(-1);
 }
 function apply(){book.style.setProperty('--reading-size',size+'px');book.style.setProperty('--reading-spacing',spacing);paintControls();}
 function change(nextSize,nextSpacing){
  const restore=onResize?.();size=nextSize;spacing=nextSpacing;
  apply();writePreference('type',{size,spacing});restore?.();
 }
 smaller.onclick=()=>change(sizes[sizes.indexOf(size)-1],spacing);
 larger.onclick=()=>change(sizes[sizes.indexOf(size)+1],spacing);
 spacingButton.onclick=()=>change(size,spacings[(spacings.indexOf(spacing)+1)%spacings.length]);
 reset.onclick=()=>change(26,2.05);apply();
 function translate(value){
  language=copy[value]?value:'en';const t=copy[language];notice.textContent=t.unavailable;
  paintControls();label(guideTitle,t.guide);
  intro.textContent=studyNote(language);
  scriptCaption.textContent=t.scripts;
  sounds.replaceChildren();for(const row of soundRows){const term=make('dt'),definition=make('dd');term.textContent=row[0];definition.textContent=row[{en:1,hi:2,gu:3}[language]];sounds.append(term,definition);}
 }
 translate('en');
 return {translate,setSaved(ok){notice.hidden=ok;},close(){guide.open=false;}};
}
