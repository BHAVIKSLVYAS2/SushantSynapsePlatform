// Interface preference only. Never translate inputs, editor artwork or saved business records.
(() => {
 if(window.SynapseLanguage)return;
 const key='synapse-language',valid=value=>['en','hi','gu'].includes(value),originals=new WeakMap();
 let language='en',scheduled=false,adapter=null,applied=null,syncing=false,broadcast=null;const dirty=new Set(),attributeOriginals=new WeakMap();
 let initialPreference;try{initialPreference=localStorage.getItem(key);}catch{}
 const translationRoots='body';
 const protectedContent='script,style,textarea,input,svg,canvas,[contenteditable],[data-language-control],[translate=no],[data-language-preserve],.card-artwork,.certificate-artwork,#print-document,#profile-details dd,.message-body,#review-items p,.post-body,.story-body,.article-body,.story-brief,.saved-story h2,.task-title,.item-name .custom,.quantity-badge,.idea-title,.idea-body>p,#discussion-title,#detail>.description,.comment>p,#duplicates a';
 const privatePage=/^\/(advocate|digital-samaj|batchfee-lite|tournament-lite|pandit-booking|super-admin|admin)(\/|$)/.test(location.pathname);
 const uiOnly='button,label,legend,summary,nav,thead,dt,[data-interface-text],.platform-shell,.platform-switcher,.synapse-legal-footer,.public-home,.organisation-gate,.hero,.intro,.auth-panel,.access-heading';
 // Capture the incoming URL before native apps add their default language to it.
 const requestedLanguage=new URL(performance.getEntriesByType('navigation')[0]?.name||location.href).searchParams.get('lang');
 if(valid(initialPreference))language=initialPreference;else if(valid(requestedLanguage))language=requestedLanguage;
 const nativePage=/^\/(ritual-assist(?:\/|$)|digital-samaj(?:\/|$))/.test(location.pathname);
 const native=()=>adapter?document.querySelector(adapter.controls):nativePage?document.querySelector('#language'):null;
 function syncApp(){
  if(!adapter||syncing)return;syncing=true;
  try{const effective=adapter.languages.includes(language)?language:'en';
   if(applied!==effective){applied=effective;adapter.apply(effective);}
   for(const input of document.querySelectorAll(adapter.controls)){const wrapper=input.closest('label')||input;wrapper.hidden=true;wrapper.dataset.interfaceLanguageSource='';if(input.value!==effective){input.value=effective;input.dispatchEvent(new Event('change',{bubbles:true}));}}
  }finally{syncing=false;}
 }
 let translateText,copyRequest;
 function localize(value,locale=language){return translateText?.(value,locale)??value;}
 function loadCopy(){
  if(translateText||copyRequest||language==='en')return;
  copyRequest=import('/shared/language-copy.mjs').then(module=>{
   translateText=module.translateText;
   if(language!=='en')refresh();
  }).catch(()=>{}).finally(()=>{copyRequest=null;});
 }
 function remember(value){language=value;try{localStorage.setItem(key,value);}catch{}}
 // Only catalogue UI uses brand-script projection. Saved records and app content remain untouched.
 function homeCopy(value,node,attribute=false){
  if(!node.closest('.public-home'))return localize(value);
  for(const app of window.SynapseCatalogue?.apps||[]){
   const names=app.displayNames;if(!names)continue;
   for(const name of new Set(Object.values(names)))if(value===name||attribute&&value.includes(name))return value.replace(name,names[language]||app.name);
  }
  return localize(value);
 }
 function translate(root){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
   const text=walker.currentNode,parent=text.parentElement;
   if(!parent||parent.closest(protectedContent)||parent.closest('select')&&!parent.matches('option'))continue;
   if(parent.matches('option')&&!parent.closest('#kind,#security,#entry-mode,#mode,#item-filter,#priority,#language,#practice-difficulty,#profile,#document-kind,#format,#fit,#rotation,[data-interface-options]'))continue;
   if(adapter&&parent.closest('main')&&!parent.closest('.vedic-app-header'))continue;
   if(privatePage&&!parent.closest(uiOnly))continue;
   if(parent.closest('td,dd')&&!parent.closest('button,label,[data-interface-text]'))continue;
   let record=originals.get(text);if(!record||text.data!==record.last){record={source:text.data,last:text.data};originals.set(text,record);}
   const value=record.source.trim().replace(/\s+/g,' '),translated=homeCopy(value,parent);
   const next=translated?record.source.replace(record.source.trim(),translated):record.source;
   if(text.data!==next)text.data=next;record.last=next;
   if(/[A-Za-z\u0900-\u097f\u0a80-\u0aff]/.test(next)){const nextLanguage=/[\u0a80-\u0aff]/.test(next)?'gu':/[\u0900-\u097f]/.test(next)?'hi':'en';if(parent.lang!==nextLanguage)parent.lang=nextLanguage;}
  }
  for(const node of root.querySelectorAll('[placeholder],[aria-label],[title]')){
   if(node.closest('script,style,canvas,[contenteditable],[data-language-control],[translate=no],[data-language-preserve]')||adapter&&node.closest('main')||privatePage&&!node.closest(uiOnly))continue;
   for(const attr of ['placeholder','aria-label','title'])if(node.hasAttribute(attr)){const current=node.getAttribute(attr);let records=attributeOriginals.get(node);if(!records){records=new Map();attributeOriginals.set(node,records);}let record=records.get(attr);if(!record||record.last!==current){record={source:current,last:current};records.set(attr,record);}const next=homeCopy(record.source,node,true);if(current!==next)node.setAttribute(attr,next);record.last=next;}
  }
 }
 function mountControl(){
  let control=document.querySelector('.platform-language [data-language-control]')||document.querySelector('.synapse-legal-footer [data-language-control]')||document.querySelector('[data-language-control]');const actions=document.querySelector('.platform-settings-panel');
  if(!actions)return;
  if(!control){control=document.createElement('div');control.className='synapse-language';control.dataset.languageControl='';control.setAttribute('role','group');control.setAttribute('aria-label','Interface language / भाषा');control.innerHTML='<span>Language / भाषा</span><button type="button" lang="en" data-interface-language="en" aria-label="English">EN</button><button type="button" lang="hi" data-interface-language="hi">हिन्दी</button><small data-language-help hidden></small>';}
  let menu=document.querySelector('.platform-language');
  if(!menu){menu=document.createElement('div');menu.className='platform-language';actions.prepend(menu);}
  if(control.parentElement!==menu)menu.append(control);
  for(const duplicate of document.querySelectorAll('[data-language-control]'))if(duplicate!==control){duplicate.removeAttribute('data-language-control');duplicate.querySelectorAll('[data-interface-language]').forEach(button=>button.remove());duplicate.hidden=true;duplicate.dataset.interfaceLanguageSource='';}
  if(!control.querySelector('[data-interface-language=gu]')){const button=document.createElement('button');button.type='button';button.lang='gu';button.dataset.interfaceLanguage='gu';button.textContent='ગુજરાતી';(control.querySelector('.synapse-language-toggle')||control).append(button);}
  const select=native();if(select){const wrapper=select.closest('label')||select;wrapper.hidden=true;wrapper.dataset.interfaceLanguageSource="";}
 }
 function refresh(roots){
  syncApp();
  mountControl();
  document.documentElement.dataset.language=language;
  if(translateText){for(const root of roots||document.querySelectorAll(translationRoots))if(root.isConnected)translate(root);}else loadCopy();
  document.documentElement.lang=language;
  const url=new URL(location.href);if(url.searchParams.has('lang')&&url.searchParams.get('lang')!==language){url.searchParams.set('lang',language);history.replaceState(history.state,'',url);}
  if(broadcast!==language){broadcast=language;window.dispatchEvent(new CustomEvent('synapse-language-change',{detail:{language}}));}
  const busy=!!native()?.disabled;
  for(const footer of document.querySelectorAll('[data-language-control]')){
   footer.hidden=false;footer.lang=language;
   if(footer.classList.contains('synapse-language')&&!footer.querySelector('.synapse-language-toggle')){
    const toggle=document.createElement('span');toggle.className='synapse-language-toggle';
    const buttons=[...footer.querySelectorAll('[data-interface-language]')];
    buttons[0]?.before(toggle);for(const button of buttons){if(button.dataset.interfaceLanguage==='en'){button.textContent='EN';button.setAttribute('aria-label','English');}toggle.append(button);}
   }
   for(const button of footer.querySelectorAll('[data-interface-language]')){const active=button.dataset.interfaceLanguage===language;button.setAttribute('aria-pressed',String(active));if(button.disabled!==busy)button.disabled=busy;}
   const help=footer.querySelector('[data-language-help]');if(help)help.hidden=true;
  }
 }
 function choose(value,bridge=true){
  if(!valid(value))return;const control=native();if(bridge&&control?.disabled)return;
  remember(value);if(!adapter&&bridge&&control){const effective=[...control.options].some(o=>o.value===value)?value:'en';if(control.value!==effective){syncing=true;try{control.value=effective;control.dispatchEvent(new Event('change',{bubbles:true}));}finally{syncing=false;}}}refresh();
 }
 document.addEventListener('click',event=>{
  const button=event.target.closest('[data-interface-language]');
  if(button&&!button.disabled)choose(button.dataset.interfaceLanguage);
 });
 document.addEventListener('change',event=>{if(!syncing&&(event.target===native()||adapter&&event.target.matches(adapter.controls)))choose(event.target.value,false);});
 window.SynapseLanguage={get:()=>language,set:choose,text:localize,register(config){
  if(!config||typeof config.apply!=='function'||typeof config.controls!=='string'||!Array.isArray(config.languages)||!config.languages.includes('en')||config.languages.some(value=>!valid(value)))throw new TypeError('Check language adapter.');
  adapter=config;applied=null;let saved;try{saved=localStorage.getItem(key);if(!valid(initialPreference))for(const legacy of config.legacyKeys||[]){const value=localStorage.getItem(legacy);if(valid(value)){saved=value;break;}}}catch{}
  choose(valid(saved)?saved:valid(requestedLanguage)?requestedLanguage:language);
  try{if(localStorage.getItem(key)===language)for(const legacy of config.legacyKeys||[])localStorage.removeItem(legacy);}catch{}
  return ()=>{adapter=null;applied=null;};
 }};
 window.addEventListener('storage',event=>{if(event.key===key||event.key===null){const value=valid(event.newValue)?event.newValue:'en';language=value;refresh();}});
 window.addEventListener('pageshow',()=>{try{const saved=localStorage.getItem(key);if(valid(saved)&&saved!==language){language=saved;refresh();}}catch{}});
 function start(){
  let saved;try{saved=localStorage.getItem(key);}catch{}
  const initial=valid(saved)?saved:valid(requestedLanguage)?requestedLanguage:native()?.value||language;choose(initial);
  const observe=records=>{
   let controls=false;
   for(const record of records){
    const target=record.target.nodeType===1?record.target:record.target.parentElement;
    if(record.type==='attributes'){if(record.target===native())controls=true;continue;}
    if(target?.closest(translationRoots)&&!target.closest(protectedContent)&&!target.closest('.card-total'))dirty.add(target);
    for(const node of record.addedNodes){if(node.nodeType!==1)continue;if(node.matches(translationRoots))dirty.add(node);for(const root of node.querySelectorAll(translationRoots))dirty.add(root);const selectors='[data-language-control],#language'+(adapter?','+adapter.controls:'');if(node.matches(selectors)||node.querySelector(selectors))controls=true;}
   }
   if((controls||dirty.size)&&!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;const roots=[...dirty].filter(node=>![...dirty].some(parent=>parent!==node&&parent.contains(node)));dirty.clear();refresh(roots);});}
  };
  if(window.SynapseUI)window.SynapseUI.observe(observe);else new MutationObserver(observe).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['disabled']});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
