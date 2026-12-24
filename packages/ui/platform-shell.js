'use strict';
// Shared navigation only. App permissions and business state remain app-owned.
(() => {
 if (new URLSearchParams(location.search).get('screen') === '1') return;
 const catalogue=window.SynapseCatalogue;
 const entries=(catalogue?.visibleApps()||[]).filter(app=>app.path&&app.status==='Available');
 const path=location.pathname.replace(/\/$/,'')||'/';
 const localOnly=document.body.dataset.platformPrivacy==='local-only';
 const matchesPath=app=>path===app.path||path.startsWith(app.path+'/')||(path==='/parivaar-saathi'&&app.id==='parivaar-saathi');
 const current=entries.find(matchesPath)||catalogue?.apps.find(app=>app.public&&app.catalogueHidden&&app.status==='Available'&&matchesPath(app));
 const brandIcons={'rashifal-kundli':'/ritvayam-logo.svg','japseva':'/japseva/icon.svg','kiraya-saathi':'/kiraya-saathi/icon.svg','rozhisab':'/rozhisab/icon.svg','parivaar-saathi':'/life-vault/icon.svg',advocate:'/icon.svg'};
 const appIcon=(app,lazy=false)=>brandIcons[app.id]
  ? `<img class="platform-app-icon" src="${brandIcons[app.id]}" width="28" height="28" alt=""${lazy?' loading="lazy"':''}>`
  : `<svg class="platform-app-icon" viewBox="0 0 180 160" aria-hidden="true" focusable="false"><use href="#home-art-${app.art}"></use></svg>`;
 if(!document.getElementById('home-art-documents'))document.body.insertAdjacentHTML('afterbegin',appArtwork);
 const names={'/':'Apps','/signin':'Sign in','/support':'Support','/showcase':'Demos','/contact':'Contact','/privacy':'Privacy','/terms':'Usage terms','/legal':'Legal information','/legal/third-party-notices':'Third-party notices'};
 names['/feedback']='Feedback';
 const logo=document.body.hasAttribute('data-compact-platform-logo')?'/logo-adaptive-128.webp':'/logo-adaptive-192.png';
 const header=document.createElement('header');header.className='platform-shell';header.setAttribute('aria-label','Sushant Synapse platform');
 header.innerHTML=`<a class="platform-shell-brand" href="/" aria-label="Sushant Synapse home"><img src="${logo}" width="32" height="32" alt=""><span translate="no">Curio<small>by Sushant Synapse</small></span></a><span class="platform-shell-divider" aria-hidden="true"></span><button class="platform-switch" type="button" aria-haspopup="dialog" aria-controls="platform-switcher">${current?appIcon(current):''}<span>${current?.name||names[path]||'All apps'}</span><svg class="platform-switch-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button><div class="platform-shell-actions"><details class="platform-settings"><summary aria-label="Settings" title="Settings">&#9881;</summary><div class="platform-settings-panel"><div class="settings-theme"><span>Theme</span>${window.SynapseTheme?.control()||''}</div></div></details><a class="platform-account" hidden href="/signin?section=profile" aria-label="Sign in">Sign in</a></div>`;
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
 loader.innerHTML=`<div class="platform-transition-card"><img src="${logo}" width="64" height="64" alt=""><strong>Sushant Synapse</strong><span>Opening app…</span><div class="platform-transition-track" aria-hidden="true"><i></i></div></div>`;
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
  account.hidden=!user;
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
  switcherLink('/','All apps','Home and your collection',`<img class="platform-app-icon" src="${logo}" width="28" height="28" alt="" loading="lazy">`,'platform-switcher-home')+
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
