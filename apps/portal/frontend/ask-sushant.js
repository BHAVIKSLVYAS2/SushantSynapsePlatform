// Home app finder and draft preparation panel.
(()=>{'use strict';
 let mountedEvents;
 const copy={
 en:['Ask Nishi','App guide','Find an app or prepare a draft.','Close Ask Nishi','What would you like to do?','For example: track rent or practise a mantra','Find apps','Where is my data saved?','Questions stay on this page and are cleared when you close it.','Matching apps','No matching app found. Try an app name or a short task such as rent, photo or mantra.','Hisabio, Kiraya Saathi and JapSeva keep records in this browser profile. Chambers saves records in your signed-in workspace. Pinned apps and their order stay on this device.','Sign-in workspace','Open app','Type an app name or task to find a tool.'],
 hi:['निशि से पूछें','ऐप मार्गदर्शक','ऐप खोजें या ड्राफ़्ट तैयार करें।','निशि से पूछें बंद करें','आप क्या करना चाहते हैं?','जैसे: किराया हिसाब या मंत्र अभ्यास','ऐप खोजें','मेरा डेटा कहाँ सहेजा जाता है?','प्रश्न इसी पेज पर रहते हैं और बंद करने पर हट जाते हैं।','मिलते-जुलते ऐप','कोई ऐप नहीं मिला। ऐप का नाम या किराया, फ़ोटो, मंत्र जैसे छोटे शब्द खोजें।','हिसाबियो, किराया साथी और जपसेवा के रिकॉर्ड इसी ब्राउज़र प्रोफ़ाइल में रहते हैं। Chambers आपके साइन-इन कार्यक्षेत्र में रिकॉर्ड सहेजता है। पिन किए ऐप और उनका क्रम इसी डिवाइस पर रहते हैं।','साइन-इन कार्यक्षेत्र','ऐप खोलें','ऐप खोजने के लिए उसका नाम या काम लिखें।'],
 gu:['નિશિને પૂછો','ઍપ માર્ગદર્શક','ઍપ શોધો અથવા ડ્રાફ્ટ તૈયાર કરો.','નિશિને પૂછો બંધ કરો','તમે શું કરવા માંગો છો?','જેમ કે: ભાડાનો હિસાબ કે મંત્ર અભ્યાસ','ઍપ શોધો','મારો ડેટા ક્યાં સચવાય છે?','પ્રશ્નો આ પેજ પર રહે છે અને બંધ કરતાં દૂર થાય છે.','મેળ ખાતી ઍપ','કોઈ ઍપ મળી નથી. ઍપનું નામ અથવા ભાડું, ફોટો, મંત્ર જેવા ટૂંકા શબ્દો શોધો.','હિસાબિયો, કિરાયા સાથી અને જપસેવાના રેકૉર્ડ આ બ્રાઉઝર પ્રોફાઇલમાં રહે છે. Chambers તમારા સાઇન-ઇન કાર્યક્ષેત્રમાં રેકૉર્ડ સાચવે છે. પિન કરેલી એપ અને તેમનો ક્રમ આ ઉપકરણ પર રહે છે.','સાઇન-ઇન કાર્યક્ષેત્ર','ઍપ ખોલો','ઍપ શોધવા તેનું નામ કે કામ લખો.']};
 const words=()=>copy[(document.documentElement.lang||'en').split('-')[0]]||copy.en;
 const composer={en:['Ask Nishi…', 'Send message'],hi:['निशि से पूछें…', 'संदेश भेजें'],gu:['નિશિને પૂછો…', 'સંદેશ મોકલો']};
 const composerWords=()=>composer[(document.documentElement.lang||'en').split('-')[0]]||composer.en;
 const shortcutsCopy={
  en:['Open a tool','Mantra Library','Browse readings and recordings','Academy','Track fees or build a timetable','Tournament Lite','Set up fixtures and record scores','Prepare a draft','BatchFee Lite, Timetable Lite and Tournament Lite also keep records in this browser. Use the available backup or export options before clearing site data.'],
  hi:['टूल खोलें','मंत्र लाइब्रेरी','पाठ और रिकॉर्डिंग देखें','अकादमी','फ़ीस का हिसाब या समय-सारणी बनाएँ','टूर्नामेंट लाइट','मैच तय करें और स्कोर लिखें','ड्राफ़्ट तैयार करें','BatchFee Lite, Timetable Lite और Tournament Lite का डेटा भी इसी ब्राउज़र में रहता है। साइट डेटा मिटाने से पहले उपलब्ध बैकअप या एक्सपोर्ट विकल्प इस्तेमाल करें।'],
  gu:['ટૂલ ખોલો','મંત્ર લાઇબ્રેરી','પાઠ અને રેકોર્ડિંગ જુઓ','અકાદમી','ફીનો હિસાબ રાખો અથવા સમયપત્રક બનાવો','ટુર્નામેન્ટ લાઇટ','મેચ ગોઠવો અને સ્કોર નોંધો','ડ્રાફ્ટ તૈયાર કરો','BatchFee Lite, Timetable Lite અને Tournament Liteનો ડેટા પણ આ બ્રાઉઝરમાં રહે છે. સાઇટ ડેટા કાઢતાં પહેલાં ઉપલબ્ધ બૅકઅપ કે એક્સપોર્ટ વિકલ્પ વાપરો.']
 };
 const shortcutWords=()=>shortcutsCopy[document.documentElement.lang.split('-')[0]]||shortcutsCopy.en;
 const draftCopy={en:['Use Cloudflare AI for this submitted text (optional)','Submitted text is processed by our service; Cloudflare AI receives it only when you enable AI. Saved records are never read automatically.','Prepare mantra practice','Prepare birth chart','Preparing a draft…','Local draft · review before continuing','AI-assisted draft · review before continuing','Review in ','Nothing has been saved or calculated. Verify the details in the app.'],hi:['इस भेजे गए पाठ के लिए Cloudflare AI इस्तेमाल करें (वैकल्पिक)','भेजा गया पाठ हमारी सेवा पर संसाधित होता है। AI चालू करने पर ही यह Cloudflare AI को जाता है। सहेजे गए रिकॉर्ड अपने आप नहीं पढ़े जाते।','मंत्र अभ्यास तैयार करें','जन्म कुंडली तैयार करें','ड्राफ्ट तैयार हो रहा है…','स्थानीय ड्राफ्ट · आगे बढ़ने से पहले जाँचें','AI-सहायता ड्राफ्ट · आगे बढ़ने से पहले जाँचें','इसमें समीक्षा करें: ','कुछ सहेजा या गणना नहीं की गई है। ऐप में विवरण जाँचें।'],gu:['આ મોકલેલા લખાણ માટે Cloudflare AI વાપરો (વૈકલ્પિક)','મોકલેલું લખાણ અમારી સેવા પર પ્રક્રિયા પામે છે. AI ચાલુ કરો ત્યારે જ તે Cloudflare AI ને મોકલાય છે. સચવાયેલા રેકોર્ડ આપમેળે વાંચાતા નથી.','મંત્ર અભ્યાસ તૈયાર કરો','જન્મ કુંડળી તૈયાર કરો','ડ્રાફ્ટ તૈયાર થઈ રહ્યો છે…','સ્થાનિક ડ્રાફ્ટ · આગળ વધતાં પહેલાં તપાસો','AI સહાયિત ડ્રાફ્ટ · આગળ વધતાં પહેલાં તપાસો','આમાં તપાસો: ','કંઈ સચવાયું કે ગણતરી થઈ નથી. ઍપમાં વિગતો તપાસો.']};
 const draftWords=()=>draftCopy[(document.documentElement.lang||'en').split('-')[0]]||draftCopy.en;
 function mount(home){
  const toolbar=home;if(!toolbar||toolbar.querySelector('.ask-sushant-trigger'))return;
  // A catalogue remount replaces the old home; do not retain its detached dialog.
  document.querySelector('#ask-sushant-dialog')?.remove();
  mountedEvents?.abort();mountedEvents=new AbortController();
  const trigger=document.createElement('button');trigger.type='button';trigger.className='ask-sushant-trigger nishi-floating-trigger';trigger.setAttribute('translate','no');trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls','ask-sushant-dialog');
  const dialog=document.createElement('dialog');dialog.id='ask-sushant-dialog';dialog.className='ask-sushant-dialog';dialog.setAttribute('translate','no');dialog.setAttribute('aria-labelledby','ask-sushant-title');dialog.setAttribute('aria-describedby','ask-sushant-intro');
  dialog.innerHTML='<header class="ask-sushant-heading"><div><span class="ask-sushant-kicker"></span><h2 id="ask-sushant-title"></h2></div><button type="button" class="ask-sushant-close">×</button></header><p id="ask-sushant-intro"></p><form class="ask-sushant-form"><label for="ask-sushant-question"></label><div class="ask-sushant-composer"><input id="ask-sushant-question" type="search" maxlength="300" autocomplete="off" enterkeyhint="search"><button type="submit"></button></div></form><button type="button" class="ask-sushant-data"></button><div class="ask-sushant-answer" role="region" aria-label="Answer" hidden><p class="ask-sushant-answer-label" role="status"></p><div class="ask-sushant-results"></div></div><p class="ask-sushant-privacy"></p>';
  const avatar=document.createElement('span');avatar.className='nishi-avatar';avatar.setAttribute('aria-hidden','true');
  avatar.innerHTML='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path class="nishi-headset" d="M7 24v-1a17 17 0 0 1 34 0v1M40 33v2a6 6 0 0 1-6 6h-6"/><rect x="4" y="22" width="7" height="12" rx="3" fill="currentColor" stroke="none"/><rect x="37" y="22" width="7" height="12" rx="3" fill="currentColor" stroke="none"/><rect x="12" y="15" width="24" height="21" rx="7" fill="currentColor" fill-opacity=".14"/><path d="M18 24v2m12-2v2m-9 4c2 2 4 2 6 0"/><path d="M24 15v-4" opacity=".65"/></svg>';
  dialog.querySelector('.ask-sushant-heading').prepend(avatar);
  const triggerAvatar=avatar.cloneNode(true);triggerAvatar.className='nishi-trigger-avatar';const triggerLabel=document.createElement('span');triggerLabel.className='nishi-trigger-label';const sparkle=document.createElement('span');sparkle.className='nishi-trigger-spark';sparkle.setAttribute('aria-hidden','true');sparkle.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m10 3 2.2 6.8L19 12l-6.8 2.2L10 21l-2.2-6.8L1 12l6.8-2.2L10 3Z"/><path d="m19 1 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z"/></svg>';trigger.append(triggerAvatar,triggerLabel,sparkle);
  const intro=dialog.querySelector('#ask-sushant-intro'),conversation=document.createElement('div');conversation.className='nishi-conversation';
  const welcome=document.createElement('section');welcome.className='nishi-welcome';const greeting=document.createElement('h3');welcome.append(greeting);
  const userMessage=document.createElement('p');userMessage.className='nishi-user-message';userMessage.hidden=true;
  intro.before(conversation);intro.remove();conversation.append(welcome,userMessage,dialog.querySelector('.ask-sushant-answer'));
  greeting.id='ask-sushant-intro';const prompts=document.createElement('div');prompts.className='nishi-prompts';const rent=document.createElement('button');rent.type='button';rent.className='nishi-rent';prompts.append(rent,dialog.querySelector('.ask-sushant-data'));conversation.after(prompts);prompts.after(dialog.querySelector('form'));
  const input=dialog.querySelector('input'),answer=dialog.querySelector('.ask-sushant-answer'),status=dialog.querySelector('.ask-sushant-answer-label'),results=dialog.querySelector('.ask-sushant-results');
  input.type='text';input.setAttribute('enterkeyhint','send');dialog.querySelector('label').classList.add('sr-only');
  status.id='ask-sushant-answer-title';answer.removeAttribute('aria-label');answer.setAttribute('aria-labelledby',status.id);
  let mode='',question='',revision=0,draftVisible=false,capabilityCheck;
  const aiLabel=document.createElement('label');aiLabel.className='nishi-ai-choice';const aiChoice=document.createElement('input');aiChoice.type='checkbox';aiChoice.disabled=true;aiLabel.append(aiChoice,document.createTextNode('Use Cloudflare AI for this submitted text (optional)'));
  const japaPrompt=document.createElement('button'),birthPrompt=document.createElement('button');japaPrompt.type=birthPrompt.type='button';japaPrompt.textContent='Prepare mantra practice';birthPrompt.textContent='Prepare birth chart';prompts.prepend(japaPrompt,birthPrompt);japaPrompt.onclick=()=>{input.value='Prepare Gayatri mantra practice';dialog.querySelector('form').requestSubmit();};birthPrompt.onclick=()=>{input.value='Prepare a kundali birth chart';dialog.querySelector('form').requestSubmit();};
  const processing=document.createElement('p');processing.className='nishi-processing';
  const options=document.createElement('details'),optionsTitle=document.createElement('summary');
  options.className='nishi-options';options.append(optionsTitle,dialog.querySelector('.ask-sushant-privacy'));
  function setAIAvailable(available){
   aiChoice.disabled=!available;
   if(available)optionsTitle.after(processing,aiLabel);
   else{aiChoice.checked=false;processing.remove();aiLabel.remove();}
  }
  dialog.querySelector('form').before(options);
  const quickTitle=document.createElement('h4'),quickLinks=document.createElement('div'),draftTitle=document.createElement('h4');
  quickLinks.className='nishi-quick-links';
  const quickRows=['/mantra-library','/academy','/tournament-lite'].map(path=>{
   const link=document.createElement('a'),name=document.createElement('strong'),description=document.createElement('span');
   link.href=path;link.append(name,description);quickLinks.append(link);return {name,description};
  });
  welcome.append(quickTitle,quickLinks,draftTitle,prompts);
  const shortcuts=document.createElement('details'),shortcutTitle=document.createElement('summary');
  shortcuts.className='nishi-shortcuts';shortcuts.append(shortcutTitle);shortcuts.hidden=true;options.before(shortcuts);
  const history=document.createElement('div');history.className='nishi-history';conversation.insertBefore(history,userMessage);
  function beginTurn(){
   if(!answer.hidden){
    const sent=userMessage.cloneNode(true),reply=document.createElement('div'),heading=document.createElement('strong');
    sent.className='nishi-past-user';reply.className='nishi-past-reply';heading.textContent=status.textContent;
    reply.append(heading,...results.childNodes);history.append(sent,reply);
   }
   shortcuts.append(prompts);shortcuts.hidden=false;shortcuts.open=false;welcome.hidden=true;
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
   if(mode==='data'){status.textContent=w[7];const p=document.createElement('p'),extra=document.createElement('p');p.textContent=w[11];extra.textContent=shortcutWords()[8];results.append(p,extra);return;}
   const ignored=new Set(['i','a','an','the','to','for','with','my','me','want','need','app','apps','please','can','you','help','how','do','which','find','is','what']);
   const terms=normalise(question).split(/[^\p{L}\p{N}]+/u).filter(t=>t&&!ignored.has(t));
   if(!terms.length){status.textContent=w[14];return;}
   const catalogue=window.SynapseCatalogue;
   const matches=catalogue.visibleApps().map(app=>{const text=catalogue.appSearchText(app),name=normalise([app.name,...Object.values(app.displayNames||{})].join(' '));return {app,score:terms.reduce((score,t)=>score+(name.includes(t)?5:text.includes(t)?1:0),0)};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
   status.textContent=matches.length?w[9]:w[10];
   for(const {app}of matches){const link=document.createElement('a');link.href=app.public?app.path:'/signin?next='+encodeURIComponent(app.id);const name=document.createElement('strong'),description=document.createElement('span'),action=document.createElement('small');name.textContent=app.name;description.textContent=app.homeDescription||app.subtitle;action.textContent=app.public?w[13]:w[12];link.append(name,description,action);results.append(link);}
  }
  function paint(){const w=words(),v=composerWords();const d=draftWords();aiLabel.lastChild.textContent=d[0];processing.textContent=d[1];japaPrompt.textContent=d[2];birthPrompt.textContent=d[3];triggerLabel.textContent=w[0];trigger.setAttribute('aria-label',w[0]);dialog.querySelector('h2').textContent=w[0];dialog.querySelector('.ask-sushant-kicker').textContent=w[1];dialog.querySelector('.ask-sushant-close').setAttribute('aria-label',w[3]);greeting.textContent=w[2];dialog.querySelector('form label').textContent=w[4];input.placeholder=v[0];const send=dialog.querySelector('[type=submit]');send.setAttribute('aria-label',v[1]);send.title=v[1];send.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 12 7-7 7 7M12 5v15"/></svg>';rent.textContent=({en:'Plan a ritual',hi:'\u092a\u0942\u091c\u093e \u0915\u0940 \u0924\u0948\u092f\u093e\u0930\u0940',gu:'\u0aaa\u0ac2\u0a9c\u0abe\u0aa8\u0ac0 \u0aa4\u0ac8\u0aaf\u0abe\u0ab0\u0ac0'}[(document.documentElement.lang||'en').split('-')[0]]||'Plan a ritual');dialog.querySelector('.ask-sushant-data').textContent=w[7];dialog.querySelector('.ask-sushant-privacy').textContent=w[8];if(mode&&!draftVisible)respond();}
  trigger.onclick=()=>{paint();dialog.showModal();input.focus();setAIAvailable(false);const check=fetch('/api/nishi/plan').then(r=>r.ok?r.json():null).catch(()=>null);capabilityCheck=check;check.then(data=>{if(dialog.open&&capabilityCheck===check)setAIAvailable(data?.ai===true);});};dialog.querySelector('.ask-sushant-close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{draftVisible=false;revision++;capabilityCheck=null;dialog.querySelector('[type=submit]').disabled=false;setAIAvailable(false);input.value='';question='';mode='';results.replaceChildren();status.textContent='';answer.hidden=true;userMessage.textContent='';userMessage.hidden=true;if(trigger.isConnected)trigger.focus();});
  dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();dialog.close();}});
  dialog.querySelector('form').onsubmit=event=>{event.preventDefault();question=input.value.trim();if(!question)return;mode='apps';prepare();input.value='';userMessage.scrollIntoView({block:'nearest'});};dialog.querySelector('.ask-sushant-data').onclick=()=>{draftVisible=false;revision++;dialog.querySelector('[type=submit]').disabled=false;mode='data';respond();userMessage.scrollIntoView({block:'nearest'});};rent.onclick=()=>{input.value='Prepare Ganesh puja';dialog.querySelector('form').requestSubmit();input.focus();};
  const dataPrompt=dialog.querySelector('.ask-sushant-data'),showData=dataPrompt.onclick;
  dataPrompt.onclick=()=>{beginTurn();showData();};
  function localisePanel(){
   const labels=shortcutWords();
   quickTitle.textContent=labels[0];draftTitle.textContent=labels[7];
   quickRows.forEach(({name,description},index)=>{name.textContent=labels[index*2+1];description.textContent=labels[index*2+2];});
   optionsTitle.textContent=({hi:'संदेश हमारी सेवा पर जाते हैं · विकल्प',gu:'સંદેશ અમારી સેવા પર જાય છે · વિકલ્પો'})[document.documentElement.lang]||'Messages go to our service · Options';
   shortcutTitle.textContent=({hi:'सुझाव',gu:'સૂચનો'})[document.documentElement.lang]||'Suggestions';
  }
  trigger.addEventListener('click',localisePanel);
  dialog.addEventListener('close',()=>{history.replaceChildren();welcome.append(prompts);shortcuts.hidden=true;shortcuts.open=false;welcome.hidden=false;options.open=false;conversation.scrollTop=0;});
  (home.querySelector('.home-mobile-dock')||toolbar).append(trigger);document.body.append(dialog);paint();localisePanel();
  window.addEventListener('synapse-language-change',paint,{signal:mountedEvents.signal});
  window.addEventListener('synapse-language-change',localisePanel,{signal:mountedEvents.signal});
 }
 window.SynapseHomeAgent={mount};
})();
