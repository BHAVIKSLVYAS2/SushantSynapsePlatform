// The astronomy bundle is loaded only when the feature panel approaches view.
(() => {
 let engine,observed=null,intersection,active=false,lastMinute=-1,lastLanguage='',revision=0;
 const weekCopy={
  en:['Next 7 days','Tithi at 12 noon IST'],
  hi:['अगले ७ दिन','दोपहर १२ बजे की तिथि (IST)'],
  gu:['આગામી ૭ દિવસ','બપોરે ૧૨ વાગ્યાની તિથિ (IST)']
 };
 function updateWeek(card, getTithis, date, lang){
  let week=card.querySelector('.home-vedic-week');
  if(!week){
   const dateNode=card.querySelector('[data-vedic-date]');
   const trigger=document.createElement('button');
   trigger.type='button';
   trigger.className='home-vedic-week-toggle';
   trigger.setAttribute('aria-controls','home-vedic-week');
   trigger.setAttribute('aria-expanded','false');
   const dateLabel=document.createElement('span');
   dateLabel.className=dateNode.className;
   dateLabel.dataset.vedicDate='';
   dateLabel.textContent=dateNode.textContent;
   dateLabel.title=dateNode.title;
   trigger.append(dateLabel,document.createElement('span'));
   dateNode.replaceWith(trigger);
   week=document.createElement('div');
   week.className='home-vedic-week';
   week.id='home-vedic-week';
   week.hidden=true;
   week.append(document.createElement('p'),document.createElement('ol'));
   card.querySelector('.home-vedic-facts').after(week);
   trigger.addEventListener('click',()=>{
    week.hidden=!week.hidden;
    trigger.setAttribute('aria-expanded',String(!week.hidden));
    if(!week.hidden)refresh(true);
   });
  }
  const trigger=card.querySelector('.home-vedic-week-toggle');
  trigger.lastElementChild.textContent=weekCopy[lang][0];
  const key=date+lang;
  if(week.hidden||week.dataset.key===key)return;
  week.firstElementChild.textContent=weekCopy[lang][1];
  week.lastElementChild.replaceChildren(...getTithis(Date.now(),lang).map(day=>{
   const row=document.createElement('li'),time=document.createElement('time'),tithi=document.createElement('span');
   time.dateTime=day.utcInstant;
   time.textContent=day.date;
   tithi.textContent=day.tithi?.replace(/^[^:]+:\s*/,'')??copy[lang].pending;
   row.append(time,tithi);
   return row;
  }));
  week.dataset.key=key;
 }
 const language=()=>window.SynapseLanguage?.get()||'en';
 const copy={en:{samvat:'Vikram Samvat',month:'Lunar month · Amanta',tithi:'Tithi now',pending:'Near a boundary · check in app',unavailable:'Calendar temporarily unavailable. Open the app to explore.',note:'Calculated preview · Chaitra-year Vikram · IST. Regional calendars differ; not a sunrise or festival Panchang.'},hi:{samvat:'विक्रम संवत',month:'चंद्र मास · अमान्त',tithi:'अभी की तिथि',pending:'सीमा के पास · ऐप में देखें',unavailable:'पंचांग अभी उपलब्ध नहीं है। ऐप में देखें।',note:'गणना पूर्वावलोकन · चैत्र से विक्रम वर्ष · IST। क्षेत्रीय पंचांग अलग हैं; यह सूर्योदय या त्योहार का पंचांग नहीं है।'}};
 copy.gu={samvat:'વિક્રમ સંવત',month:'ચંદ્ર માસ · અમાન્ત',tithi:'હાલની તિથિ',pending:'સીમા પાસે · ઍપમાં જુઓ',unavailable:'પંચાંગ હાલ ઉપલબ્ધ નથી. ઍપમાં જુઓ.',note:'ગણતરીનું પૂર્વાવલોકન · ચૈત્રથી વિક્રમ વર્ષ · IST. પ્રાદેશિક પંચાંગ અલગ હોય છે; આ સૂર્યોદય કે તહેવારનું પંચાંગ નથી.'};
 async function refresh(force=false){
  const card=document.querySelector('[data-home-vedic]');if(!card||!active||document.visibilityState==='hidden')return;
  const lang=language(),minute=Math.floor(Date.now()/60000);if(!force&&minute===lastMinute&&lastLanguage===lang)return;
  lastMinute=minute;lastLanguage=lang;const current=++revision;
  const put=(key,text)=>{const node=card.querySelector('[data-vedic-'+key+']');if(node&&node.textContent!==text)node.textContent=text;};
  try{engine||=import('/rashifal-kundli/home-calendar.mjs').catch(error=>{engine=null;throw error;});const {homeCalendar,mountDailyAlmanac,upcomingHomeTithis}=await engine;
   if(current!==revision||!card.isConnected)return;if(!card.querySelector('.daily-almanac'))mountDailyAlmanac(card.querySelector('[data-home-almanac]'),{compact:true});const panel=card.querySelector('.daily-almanac');const line=card.querySelector('.home-vedic-calendar-line');if(line&&panel.querySelector('.almanac-heading'))line.append(panel.querySelector('.almanac-heading'));let dashboard=card.querySelector('.home-vedic-dashboard');if(!dashboard){dashboard=document.createElement('div');dashboard.className='home-vedic-dashboard';const content=card.querySelector('.home-vedic-content');content.append(dashboard);dashboard.append(line,card.querySelector('.home-vedic-facts'),card.querySelector('[data-home-almanac]'));}const note=card.querySelector('.home-vedic-note');if(note&&note.parentElement===card.querySelector('.home-vedic-content'))panel.querySelector(':scope>details').append(note);const data=homeCalendar(Date.now(),lang),t=copy[lang];
   const compactLabels={en:{samvat:'Samvat',month:'Month',tithi:'Tithi'},hi:{samvat:'संवत',month:'चंद्र मास',tithi:'तिथि'},gu:{samvat:'સંવત',month:'ચંદ્ર માસ',tithi:'તિથિ'}}[lang];
   for(const key of ['samvat','month','tithi']){const node=card.querySelector('[data-vedic-'+key+'-label]');if(!node.querySelector('.vedic-label-full')){const full=document.createElement('span'),short=document.createElement('span');full.className='vedic-label-full';short.className='vedic-label-short';short.setAttribute('aria-hidden','true');node.replaceChildren(full,short);}const full=node.querySelector('.vedic-label-full'),short=node.querySelector('.vedic-label-short');if(full.textContent!==t[key])full.textContent=t[key];if(short.textContent!==compactLabels[key])short.textContent=compactLabels[key];node.title=t[key];}
   const displayDate=new Intl.DateTimeFormat(({en:'en-IN',hi:'hi-IN',gu:'gu-IN'})[lang],{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(new Date(data.utcInstant));
   put('date',displayDate);const dateNode=card.querySelector('[data-vedic-date]');if(dateNode.title!==data.date)dateNode.title=data.date;
   put('samvat',data.samvat??t.pending);put('month',data.month);put('tithi',data.tithi?.replace(/^[^:]+:\s*/,'')??t.pending);put('note',t.note);put('asof',data.asOf+' IST');card.dataset.calendarReady='true';
   updateWeek(card,upcomingHomeTithis,data.date,lang);
   const actions={en:['Rashifal','Kundli'],hi:['\u0930\u093e\u0936\u093f\u092b\u0932','\u0915\u0941\u0902\u0921\u0932\u0940'],gu:['\u0ab0\u0abe\u0ab6\u0abf\u0aab\u0ab3','\u0a95\u0ac1\u0a82\u0aa1\u0ab3\u0ac0']}[lang];
   const paths=['<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>','<rect x="2" y="2" width="20" height="20" rx="1"/><path d="m12 2 10 10-10 10L2 12 12 2ZM2 2l20 20M22 2 2 22"/>'];
   for(const [index,link]of [...card.querySelectorAll('.home-vedic-actions a')].entries()){
    if(!link.querySelector('.vedic-shortcut-icon')){const icon=document.createElement('span'),label=document.createElement('span');icon.className='vedic-shortcut-icon';icon.setAttribute('aria-hidden','true');icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">'+paths[index]+'</svg>';label.className='vedic-shortcut-label';link.replaceChildren(icon,label);}
    link.querySelector('.vedic-shortcut-label').textContent=actions[index];link.setAttribute('aria-label',actions[index]);link.title=actions[index];
   }
  }catch{if(current===revision&&card.isConnected){put('note',copy[lang].unavailable);put('date',copy[lang].unavailable);put('asof','');for(const key of ['samvat','month','tithi'])put(key,'—');const week=card.querySelector('.home-vedic-week');if(week){week.hidden=true;const trigger=card.querySelector('.home-vedic-week-toggle');trigger.setAttribute('aria-expanded','false');}card.dataset.calendarReady='false';}}
 }
 function mount(){const card=document.querySelector('[data-home-vedic]');if(!card||card===observed)return;intersection?.disconnect();observed=card;active=false;lastMinute=-1;
  if(!('IntersectionObserver'in window)){active=true;refresh(true);return;}
  intersection=new IntersectionObserver(entries=>{active=entries.some(e=>e.isIntersecting);if(active)refresh();},{rootMargin:'200px'});intersection.observe(card);
 }
 mount();window.addEventListener('synapse-catalogue-change',mount);
 const mutations=()=>{mount();if(language()!==lastLanguage)refresh();};
 if(window.SynapseUI)window.SynapseUI.observe(mutations);else new MutationObserver(mutations).observe(document.querySelector('#platform'),{childList:true,subtree:true});
 new MutationObserver(()=>refresh()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 document.addEventListener('visibilitychange',()=>refresh());window.addEventListener('pageshow',()=>refresh());setInterval(()=>refresh(),60000);
})();
