// Home app finder and draft preparation panel.
(()=>{'use strict';
 let mountedEvents;
 const copy={
 en:['Ask Nishi','App guide','Find an app or start a draft.','Close Ask Nishi','What would you like to do?','For example: track rent or practise a mantra','Find apps','Where is my data saved?','Closing this panel clears the conversation from this page.','Matching apps','No matching app found. Try an app name or a short task such as rent, photo or mantra.','Hisabio, Kiraya Saathi and JapSeva keep records in this browser profile. Chambers saves records in your signed-in workspace. Pinned apps and their order stay on this device.','Sign-in workspace','Open app','Type an app name or task to find a tool.'],
 hi:['निशि से पूछें','ऐप मार्गदर्शक','ऐप खोजें या ड्राफ़्ट तैयार करें।','निशि से पूछें बंद करें','आप क्या करना चाहते हैं?','जैसे: किराया हिसाब या मंत्र अभ्यास','ऐप खोजें','मेरा डेटा कहाँ सहेजा जाता है?','पैनल बंद करने पर बातचीत इस पेज से हट जाती है।','मिलते-जुलते ऐप','कोई ऐप नहीं मिला। ऐप का नाम या किराया, फ़ोटो, मंत्र जैसे छोटे शब्द खोजें।','हिसाबियो, किराया साथी और जपसेवा के रिकॉर्ड इसी ब्राउज़र प्रोफ़ाइल में रहते हैं। Chambers आपके साइन-इन कार्यक्षेत्र में रिकॉर्ड सहेजता है। पिन किए ऐप और उनका क्रम इसी डिवाइस पर रहते हैं।','साइन-इन कार्यक्षेत्र','ऐप खोलें','ऐप खोजने के लिए उसका नाम या काम लिखें।'],
 gu:['નિશિને પૂછો','ઍપ માર્ગદર્શક','ઍપ શોધો અથવા ડ્રાફ્ટ તૈયાર કરો.','નિશિને પૂછો બંધ કરો','તમે શું કરવા માંગો છો?','જેમ કે: ભાડાનો હિસાબ કે મંત્ર અભ્યાસ','ઍપ શોધો','મારો ડેટા ક્યાં સચવાય છે?','પૅનલ બંધ કરતાં વાતચીત આ પેજ પરથી દૂર થાય છે.','મેળ ખાતી ઍપ','કોઈ ઍપ મળી નથી. ઍપનું નામ અથવા ભાડું, ફોટો, મંત્ર જેવા ટૂંકા શબ્દો શોધો.','હિસાબિયો, કિરાયા સાથી અને જપસેવાના રેકૉર્ડ આ બ્રાઉઝર પ્રોફાઇલમાં રહે છે. Chambers તમારા સાઇન-ઇન કાર્યક્ષેત્રમાં રેકૉર્ડ સાચવે છે. પિન કરેલી એપ અને તેમનો ક્રમ આ ઉપકરણ પર રહે છે.','સાઇન-ઇન કાર્યક્ષેત્ર','ઍપ ખોલો','ઍપ શોધવા તેનું નામ કે કામ લખો.']};
 const words=()=>copy[(document.documentElement.lang||'en').split('-')[0]]||copy.en;
 const composer={en:['Try “track rent”', 'Send message'],hi:['जैसे, किराए का हिसाब', 'संदेश भेजें'],gu:['જેમ કે, ભાડાનો હિસાબ', 'સંદેશ મોકલો']};
 const composerWords=()=>composer[(document.documentElement.lang||'en').split('-')[0]]||composer.en;
 const shortcutsCopy={
  en:['Open a tool','Mantra Library','Browse readings and recordings','Academy','Track fees or build a timetable','Tournament Lite','Set up fixtures and record scores','Start a draft','BatchFee Lite, Timetable Lite and Tournament Lite also keep records in this browser. Use the available backup or export options before clearing site data.'],
  hi:['टूल खोलें','मंत्र लाइब्रेरी','पाठ और रिकॉर्डिंग देखें','अकादमी','फ़ीस का हिसाब या समय-सारणी बनाएँ','टूर्नामेंट लाइट','मैच तय करें और स्कोर लिखें','ड्राफ़्ट तैयार करें','BatchFee Lite, Timetable Lite और Tournament Lite का डेटा भी इसी ब्राउज़र में रहता है। साइट डेटा मिटाने से पहले उपलब्ध बैकअप या एक्सपोर्ट विकल्प इस्तेमाल करें।'],
  gu:['ટૂલ ખોલો','મંત્ર લાઇબ્રેરી','પાઠ અને રેકોર્ડિંગ જુઓ','અકાદમી','ફીનો હિસાબ રાખો અથવા સમયપત્રક બનાવો','ટુર્નામેન્ટ લાઇટ','મેચ ગોઠવો અને સ્કોર નોંધો','ડ્રાફ્ટ તૈયાર કરો','BatchFee Lite, Timetable Lite અને Tournament Liteનો ડેટા પણ આ બ્રાઉઝરમાં રહે છે. સાઇટ ડેટા કાઢતાં પહેલાં ઉપલબ્ધ બૅકઅપ કે એક્સપોર્ટ વિકલ્પ વાપરો.']
 };
 const shortcutWords=()=>shortcutsCopy[document.documentElement.lang.split('-')[0]]||shortcutsCopy.en;
 const draftCopy={en:['Use Cloudflare AI for this submitted text (optional)','Submitted text is processed by our service; Cloudflare AI receives it only when you enable AI. Saved records are never read automatically.','Mantra practice','Birth chart','Preparing a draft…','Local draft · review before continuing','AI-assisted draft · review before continuing','Review in ','Nothing has been saved or calculated. Verify the details in the app.'],hi:['इस भेजे गए पाठ के लिए Cloudflare AI इस्तेमाल करें (वैकल्पिक)','भेजा गया पाठ हमारी सेवा पर संसाधित होता है। AI चालू करने पर ही यह Cloudflare AI को जाता है। सहेजे गए रिकॉर्ड अपने आप नहीं पढ़े जाते।','मंत्र अभ्यास','जन्म कुंडली','ड्राफ्ट तैयार हो रहा है…','स्थानीय ड्राफ्ट · आगे बढ़ने से पहले जाँचें','AI-सहायता ड्राफ्ट · आगे बढ़ने से पहले जाँचें','इसमें समीक्षा करें: ','कुछ सहेजा या गणना नहीं की गई है। ऐप में विवरण जाँचें।'],gu:['આ મોકલેલા લખાણ માટે Cloudflare AI વાપરો (વૈકલ્પિક)','મોકલેલું લખાણ અમારી સેવા પર પ્રક્રિયા પામે છે. AI ચાલુ કરો ત્યારે જ તે Cloudflare AI ને મોકલાય છે. સચવાયેલા રેકોર્ડ આપમેળે વાંચાતા નથી.','મંત્ર અભ્યાસ','જન્મ કુંડળી','ડ્રાફ્ટ તૈયાર થઈ રહ્યો છે…','સ્થાનિક ડ્રાફ્ટ · આગળ વધતાં પહેલાં તપાસો','AI સહાયિત ડ્રાફ્ટ · આગળ વધતાં પહેલાં તપાસો','આમાં તપાસો: ','કંઈ સચવાયું કે ગણતરી થઈ નથી. ઍપમાં વિગતો તપાસો.']};
 const draftWords=()=>draftCopy[(document.documentElement.lang||'en').split('-')[0]]||draftCopy.en;
 function mount(home){
  const toolbar=home;if(!toolbar||toolbar.querySelector('.ask-sushant-trigger'))return;
  // A catalogue remount replaces the old home; do not retain its detached dialog.
  document.querySelector('#ask-sushant-dialog')?.remove();
  mountedEvents?.abort();mountedEvents=new AbortController();
  const trigger=document.createElement('button');trigger.type='button';trigger.className='ask-sushant-trigger nishi-floating-trigger';trigger.setAttribute('translate','no');trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls','ask-sushant-dialog');
  const dialog=document.createElement('dialog');dialog.id='ask-sushant-dialog';dialog.className='ask-sushant-dialog';dialog.setAttribute('translate','no');dialog.setAttribute('aria-labelledby','ask-sushant-title');dialog.setAttribute('aria-describedby','ask-sushant-intro');
  dialog.innerHTML=`
   <header class="ask-sushant-heading">
    <div><h2 id="ask-sushant-title"></h2><p id="ask-sushant-intro"></p></div>
    <button type="button" class="ask-sushant-close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg></button>
   </header>
   <div class="nishi-conversation">
    <section class="nishi-welcome"></section>
    <p class="nishi-user-message" hidden></p>
    <div class="ask-sushant-answer" role="region" aria-labelledby="ask-sushant-answer-title" hidden>
     <p class="ask-sushant-answer-label" id="ask-sushant-answer-title" role="status"></p>
     <div class="ask-sushant-results"></div>
    </div>
   </div>
   <details class="nishi-shortcuts" hidden><summary></summary></details>
   <details class="nishi-options"><summary></summary><p class="ask-sushant-privacy"></p></details>
   <form class="ask-sushant-form">
    <label class="sr-only" for="ask-sushant-question"></label>
    <div class="ask-sushant-composer">
     <input id="ask-sushant-question" type="text" maxlength="300" autocomplete="off" enterkeyhint="send">
     <button type="submit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 7-7 7 7M12 5v15"/></svg></button>
    </div>
   </form>`;
  const avatar=document.createElement('span');avatar.className='nishi-avatar';avatar.setAttribute('aria-hidden','true');
  avatar.innerHTML='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path class="nishi-headset" d="M7 24v-1a17 17 0 0 1 34 0v1M40 33v2a6 6 0 0 1-6 6h-6"/><rect x="4" y="22" width="7" height="12" rx="3" fill="currentColor" stroke="none"/><rect x="37" y="22" width="7" height="12" rx="3" fill="currentColor" stroke="none"/><rect x="12" y="15" width="24" height="21" rx="7" fill="currentColor" fill-opacity=".14"/><path d="M18 24v2m12-2v2m-9 4c2 2 4 2 6 0"/><path d="M24 15v-4" opacity=".65"/></svg>';
  dialog.querySelector('.ask-sushant-heading').prepend(avatar);
  const triggerAvatar=avatar.cloneNode(true),triggerLabel=document.createElement('span');
  triggerAvatar.className='nishi-trigger-avatar';
  triggerLabel.className='nishi-trigger-label';
  trigger.append(triggerAvatar,triggerLabel);
  const conversation=dialog.querySelector('.nishi-conversation'),welcome=dialog.querySelector('.nishi-welcome');
  const userMessage=dialog.querySelector('.nishi-user-message'),dataPrompt=document.createElement('button');
  dataPrompt.type='button';dataPrompt.className='ask-sushant-data';
  const input=dialog.querySelector('#ask-sushant-question'),answer=dialog.querySelector('.ask-sushant-answer');
  const status=dialog.querySelector('.ask-sushant-answer-label'),results=dialog.querySelector('.ask-sushant-results');
  const prompts=document.createElement('div');prompts.className='nishi-prompts';
  const draftButtons=[
   ['mala','Prepare Gayatri mantra practice'],
   ['vedic','Prepare a kundali birth chart'],
   ['ritual','Prepare Ganesh puja']
  ].map(([art,message])=>{
   const button=document.createElement('button'),label=document.createElement('span');
   button.type='button';button.append(toolIcon(art),label);prompts.append(button);
   button.onclick=()=>{input.value=message;dialog.querySelector('form').requestSubmit();input.focus();};
   return label;
  });
  function toolIcon(art){
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   const use=document.createElementNS(svg.namespaceURI,'use');
   svg.setAttribute('aria-hidden','true');svg.setAttribute('viewBox','0 0 180 160');
   svg.classList.add('nishi-tool-icon');use.setAttribute('href','#home-art-'+art);svg.append(use);
   return svg;
  }
  let mode='',question='',revision=0,draftVisible=false,capabilityCheck;
  const aiLabel=document.createElement('label');aiLabel.className='nishi-ai-choice';const aiChoice=document.createElement('input');aiChoice.type='checkbox';aiChoice.disabled=true;aiLabel.append(aiChoice,document.createTextNode('Use Cloudflare AI for this submitted text (optional)'));
  const processing=document.createElement('p');processing.className='nishi-processing';
  const options=dialog.querySelector('.nishi-options'),optionsTitle=options.querySelector('summary');
  function setAIAvailable(available){
   aiChoice.disabled=!available;
   if(available)optionsTitle.after(processing,aiLabel);
   else{aiChoice.checked=false;processing.remove();aiLabel.remove();}
  }
  const quickTitle=document.createElement('h3'),quickLinks=document.createElement('div'),draftTitle=document.createElement('h3');
  quickLinks.className='nishi-quick-links';
  const quickTools=[['/mantra-library','mala'],['/academy','documents']];
  if(window.SynapseCatalogue?.visibleApps().some(app=>app.id==='tournament-lite'))quickTools.push(['/tournament-lite','trophy']);
  const quickRows=quickTools.map(([path,art])=>{
   const link=document.createElement('a'),name=document.createElement('strong'),description=document.createElement('span');
   link.href=path;link.append(toolIcon(art),name,description);quickLinks.append(link);
   return {name,description};
  });
  const suggestions=document.createElement('div');
  suggestions.append(draftTitle,prompts,dataPrompt);
  welcome.append(quickTitle,quickLinks,suggestions);
  const shortcuts=dialog.querySelector('.nishi-shortcuts'),shortcutTitle=shortcuts.querySelector('summary');
  const history=document.createElement('div');history.className='nishi-history';conversation.insertBefore(history,userMessage);
  function beginTurn(){
   if(!answer.hidden){
    const sent=userMessage.cloneNode(true),reply=document.createElement('div'),heading=document.createElement('strong');
    sent.className='nishi-past-user';reply.className='nishi-past-reply';heading.textContent=status.textContent;
    reply.append(heading,...results.childNodes);history.append(sent,reply);
   }
   shortcuts.append(suggestions);shortcuts.hidden=false;shortcuts.open=false;welcome.hidden=true;
   requestAnimationFrame(()=>{conversation.scrollTop=conversation.scrollHeight;});
  }
  async function prepare(){
   beginTurn();
   draftVisible=false;const ticket=++revision,submitted=question;userMessage.hidden=false;userMessage.textContent=submitted;answer.hidden=false;results.replaceChildren();status.textContent=draftWords()[4];const send=dialog.querySelector('[type=submit]');send.disabled=true;
   try{const response=await fetch('/api/nishi/plan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:submitted,useAI:aiChoice.checked,language:window.SynapseLanguage?.get()||'en'}),signal:AbortSignal.timeout(20000)});const data=await response.json();if(ticket!==revision||!dialog.open)return;if(!response.ok)throw Error(data.error||'Could not prepare a draft');
    const p=data.plan;if(!p||p.kind==='unsupported'){respond();return;}
    draftVisible=true;status.textContent=draftWords()[data.source==='cloudflare'?6:5];results.replaceChildren();
    if(!p.path){const label=document.createElement('p');label.textContent='Which ritual are you preparing?';results.append(label);for(const choice of p.choices||[]){const b=document.createElement('button');b.type='button';b.textContent=choice.name;b.onclick=()=>{question='Prepare '+choice.id+' puja';prepare();};results.append(b);}return;}
    const title=document.createElement('strong');title.textContent=p.title;results.append(title);
    const details=[p.name&&'Name: '+p.name,p.target&&'Target: '+p.target+' '+p.unit,p.date&&'Date: '+p.date,p.time&&'Time: '+p.time,p.place&&'Place: '+p.place,p.kind==='kundali'&&'Time accuracy: '+p.accuracy].filter(Boolean);for(const text of details){const line=document.createElement('p');line.textContent=text;results.append(line);}
    if(p.missing?.length){const missing=document.createElement('p');missing.textContent='Complete in the app: '+p.missing.join(', ');results.append(missing);}
    if(p.items?.length){const list=document.createElement('details'),summary=document.createElement('summary'),ul=document.createElement('ul');summary.textContent='Preparation checklist · '+p.items.length+' items from the existing guide';for(const item of p.items){const li=document.createElement('li');li.textContent=item;ul.append(li);}list.append(summary,ul);results.append(list);}
    const next=document.createElement('button');next.type='button';next.textContent=draftWords()[7]+({ritual:'Ritual Assist',japseva:'JapSeva',kundali:'Ritvayam'}[p.kind]);next.onclick=async()=>{try{const {sendDraft}=await import('/shared/nishi-handoff.mjs');sendDraft(p);location.assign(p.path);}catch{status.textContent='Browser draft transfer is unavailable. Open the app and enter these details manually.';}};results.append(next);const note=document.createElement('p');note.textContent=draftWords()[8];results.append(note);
   }catch(error){if(ticket===revision&&dialog.open)status.textContent=error.message||'Draft preparation is unavailable. Please try again.';}finally{if(ticket===revision)send.disabled=false;}
  }
  const normalise=value=>value.normalize('NFKC').toLocaleLowerCase();
  function respond(){
   const w=words();results.replaceChildren();answer.hidden=false;userMessage.hidden=false;userMessage.textContent=mode==='data'?w[7]:question;
   if(mode==='data'){
    status.textContent=({hi:'डेटा का स्थान',gu:'ડેટાનો સંગ્રહ'})[document.documentElement.lang.split('-')[0]]||'Data storage';
    const p=document.createElement('p'),extra=document.createElement('p');
    p.textContent=w[11];extra.textContent=shortcutWords()[8];results.append(p,extra);return;
   }
   const ignored=new Set(['i','a','an','the','to','for','with','my','me','want','need','app','apps','please','can','you','help','how','do','which','find','is','what']);
   const terms=normalise(question).split(/[^\p{L}\p{N}]+/u).filter(t=>t&&!ignored.has(t));
   if(!terms.length){status.textContent=w[14];return;}
   const catalogue=window.SynapseCatalogue;
   const matches=catalogue.visibleApps().map(app=>{const text=catalogue.appSearchText(app),name=normalise([app.name,...Object.values(app.displayNames||{})].join(' '));return {app,score:terms.reduce((score,t)=>score+(name.includes(t)?5:text.includes(t)?1:0),0)};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
   status.textContent=matches.length?w[9]:w[10];
   for(const {app}of matches){const link=document.createElement('a');link.href=app.public?app.path:'/signin?next='+encodeURIComponent(app.id);const name=document.createElement('strong'),description=document.createElement('span'),action=document.createElement('small');name.textContent=app.name;description.textContent=app.homeDescription||app.subtitle;action.textContent=app.public?w[13]:w[12];link.append(name,description,action);results.append(link);}
  }
  function paint(){
   const w=words(),v=composerWords(),d=draftWords();
   const lang=document.documentElement.lang.split('-')[0];
   aiLabel.lastChild.textContent=d[0];processing.textContent=d[1];
   draftButtons[0].textContent=d[2];draftButtons[1].textContent=d[3];
   draftButtons[2].textContent=({hi:'गणेश पूजा',gu:'ગણેશ પૂજા'})[lang]||'Ganesh puja';
   triggerLabel.textContent=w[0];trigger.setAttribute('aria-label',w[0]);
   dialog.querySelector('h2').textContent=w[0];
   welcome.setAttribute('aria-label',w[1]);
   dialog.querySelector('#ask-sushant-intro').textContent=w[2];
   dialog.querySelector('.ask-sushant-close').setAttribute('aria-label',w[3]);
   dialog.querySelector('form label').textContent=w[4];input.placeholder=v[0];
   const send=dialog.querySelector('[type=submit]');send.setAttribute('aria-label',v[1]);send.title=v[1];
   dataPrompt.textContent=w[7];dialog.querySelector('.ask-sushant-privacy').textContent=w[8];
   if(mode&&!draftVisible)respond();
  }
  trigger.onclick=()=>{paint();dialog.showModal();input.focus();setAIAvailable(false);const check=fetch('/api/nishi/plan').then(r=>r.ok?r.json():null).catch(()=>null);capabilityCheck=check;check.then(data=>{if(dialog.open&&capabilityCheck===check)setAIAvailable(data?.ai===true);});};dialog.querySelector('.ask-sushant-close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{draftVisible=false;revision++;capabilityCheck=null;dialog.querySelector('[type=submit]').disabled=false;setAIAvailable(false);input.value='';question='';mode='';results.replaceChildren();status.textContent='';answer.hidden=true;userMessage.textContent='';userMessage.hidden=true;if(trigger.isConnected)trigger.focus();});
  dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();dialog.close();}});
  dialog.querySelector('form').onsubmit=event=>{
   event.preventDefault();question=input.value.trim();if(!question)return;
   mode='apps';prepare();input.value='';userMessage.scrollIntoView({block:'nearest'});
  };
  dataPrompt.onclick=()=>{
   beginTurn();draftVisible=false;revision++;dialog.querySelector('[type=submit]').disabled=false;
   mode='data';respond();userMessage.scrollIntoView({block:'nearest'});input.focus();
  };
  function localisePanel(){
   const labels=shortcutWords();
   quickTitle.textContent=labels[0];draftTitle.textContent=labels[7];
   quickRows.forEach(({name,description},index)=>{name.textContent=labels[index*2+1];description.textContent=labels[index*2+2];});
   optionsTitle.textContent=({hi:'संदेश हमारी सेवा पर जाते हैं · विकल्प',gu:'સંદેશ અમારી સેવા પર જાય છે · વિકલ્પો'})[document.documentElement.lang]||'Messages go to our service · Privacy';
   shortcutTitle.textContent=({hi:'सुझाव',gu:'સૂચનો'})[document.documentElement.lang]||'Suggestions';
  }
  for(const panel of [options,shortcuts])panel.addEventListener('toggle',()=>{if(panel.open)(panel===options?shortcuts:options).open=false;});
  dialog.addEventListener('close',()=>{history.replaceChildren();welcome.append(suggestions);shortcuts.hidden=true;shortcuts.open=false;welcome.hidden=false;options.open=false;conversation.scrollTop=0;});
  (home.querySelector('.home-mobile-dock')||toolbar).append(trigger);document.body.append(dialog);paint();localisePanel();
  window.addEventListener('synapse-language-change',paint,{signal:mountedEvents.signal});
  window.addEventListener('synapse-language-change',localisePanel,{signal:mountedEvents.signal});
 }
 window.SynapseHomeAgent={mount};
})();
