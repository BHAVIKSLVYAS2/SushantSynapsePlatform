import {mountLibraryIndex} from './library-index.mjs';
import {readPreference,writePreference} from './reader-preferences.mjs';
import {mantras} from './library.mjs';
import {audioPractice} from './audio-practice.mjs';
import {learningCopy,soundRows} from './learning-copy.mjs';
import {mountLibraryFilters} from './library-filters.mjs';
import {migratedReadingId} from './reading-mantras.mjs';
import {mountMantraRequest} from './mantra-request.mjs';
import {mountChapterReader} from './chapter-reader.mjs';
import {mountRatnaReader} from './ratna-reader.mjs';
import {mountBookReader} from './book-reader-shell.mjs';
import {pujaSources} from './puja-text.mjs';
import {romanize,gujaratiScript} from './script-aids.mjs';
import {renderStudyPassage} from './study-passage.mjs';
import {mountConnectedReader} from './connected-reader.mjs';
const sameText=(a,b)=>String(a||'').normalize('NFC').replace(/[\s|\u00b7\u0964\u0965.,]+/gu,'')===String(b||'').normalize('NFC').replace(/[\s|\u00b7\u0964\u0965.,]+/gu,'');
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const b001Mantras=new Set(['gayatri-brahma','gayatri-brihaspati','gayatri-budha','gayatri-chandra','gayatri-durga','gayatri-ganapati','gayatri-ganesha','gayatri-gopala','gayatri-hanuman','gayatri-ketu','gayatri-krishna','gayatri-mangala','gayatri-narasimha','gayatri-parashurama','gayatri-rahu','gayatri-rama','gayatri-rudra','gayatri-shani','gayatri-shiva','gayatri-shukra','gayatri-surya-aditya','gayatri-vishnu','gayatri','reading-surya-gayatri']);
const b004Mantras=new Set(['shiva','ganesha','vasudeva','narayana','navagraha-surya','navagraha-chandra','navagraha-mangala','navagraha-budha','navagraha-brihaspati','navagraha-shukra','navagraha-shani','navagraha-rahu','navagraha-ketu','nama-saraswati','nama-lakshmi','nama-durga','nama-hanuman','nama-rama','nama-krishna','rudra-invocation']);
const b002Mantras=new Set(['gayatri-lakshmi','gayatri-saraswati','gayatri-kali','gayatri-gauri','gayatri-sita','gayatri-radha','gayatri-annapurna','gayatri-tulsi','gayatri-shakti','gayatri-skanda','gayatri-guru','gayatri-dakshinamurti','gayatri-dattatreya','gayatri-hayagriva','gayatri-garuda','gayatri-nandi','gayatri-sudarshana','gayatri-agni','gayatri-indra','gayatri-varuna','gayatri-vayu','gayatri-yama','gayatri-prithvi','gayatri-akasha']);
const b032Mantras=new Set(['saha-navavatu','purnamadah','reading-hanuman-manojavam','reading-ganapati-atharvashirsha','reading-guru','mahamrityunjaya','reading-narasimha','reading-mahalakshmi','reading-navagraha','reading-rama-raksha']);
const b003Mantras=new Set(['gayatri-bhairavi','gayatri-bhuvaneshwari','gayatri-chhinnamasta','gayatri-dhumavati','gayatri-tara','gayatri-tvarita','gayatri-matangi','gayatri-batuka-bhairava','gayatri-mahishamardini','gayatri-jayadurga','gayatri-panduranga','gayatri-dhanvantari']);
const standaloneAudioBatches=Object.entries({b001:b001Mantras,b002:b002Mantras,b003:b003Mantras,b004:b004Mantras,b032:b032Mantras});
const b032Chapters={
 'puja-rudrabhishek':{1:'puja-rudrabhishek-c02'},
 'puja-ganapati':{1:'puja-ganapati-c02'},
 'puja-navchandi':{17:'puja-navchandi-c18-p03'},
 'rudram-complete':{0:'rudram-complete-c01-p02',9:'rudram-complete-c10-p02'},
 'puja-ratna-abhimantran':{4:'puja-ratna-abhimantran-c05'}
};
const generatedCredit={
 en:'Generated with Suno',
 hi:'Suno से बनाया गया',
 gu:'Suno વડે બનાવેલું'
};
const audioControls={en:'Audio controls',hi:'ऑडियो नियंत्रण',gu:'ઑડિયો નિયંત્રણો'};
const excerptControls={en:'Excerpt audio controls',hi:'अंश के ऑडियो नियंत्रण',gu:'અંશના ઑડિયો નિયંત્રણો'};
const excerptPlayback={en:['Play excerpt','Pause excerpt'],hi:['अंश चलाएँ','अंश रोकें'],gu:['અંશ વગાડો','અંશ થોભાવો']};
const playbackCopy={en:['Play audio','Pause audio','Audio could not play.'],hi:['ऑडियो चलाएँ','ऑडियो रोकें','ऑडियो नहीं चल सका।'],gu:['ઑડિયો વગાડો','ઑડિયો થોભાવો','ઑડિયો વગાડી શકાયો નથી.']};
const rudramTitle={en:'Shri Rudram',hi:'श्री रुद्रम्',gu:'શ્રી રુદ્રમ્'};
const indexCopy={en:{title:'मन्त्र ग्रन्थ',search:'Search mantras',sections:'sections',anuvakas:'anuvakas'},hi:{title:'मन्त्र ग्रन्थ',search:'मंत्र खोजें',sections:'खंड',anuvakas:'अनुवाक'},gu:{title:'मन्त्र ग्रन्थ',search:'મંત્ર શોધો',sections:'ખંડ',anuvakas:'અનુવાક'}};
const modeCopy={en:{recite:'Recite',learn:'Learn',label:'Show meaning and reading help'},hi:{recite:'पाठ',learn:'अर्थ सहित',label:'अर्थ और पठन सहायता दिखाएँ'},gu:{recite:'પાઠ',learn:'અર્થ સાથે',label:'અર્થ અને વાંચન સહાય બતાવો'}};
const libraryCopy={
 en:{use:'Use for practice',pronunciation:'Pronunciation',help:'Reading help',browse:'Choose a mantra to read or practise.',readingNote:'Script aids show Sanskrit sounds in another script. Vedic pitch accents are not shown.'},
 hi:{use:'जप के लिए चुनें',pronunciation:'उच्चारण',help:'पठन सहायता',browse:'पढ़ने या जप के लिए मंत्र चुनें।',readingNote:'लिपि सहायता संस्कृत ध्वनियों को दूसरी लिपि में दिखाती है। वैदिक स्वरचिह्न नहीं दिखाए गए हैं।'},
 gu:{use:'જપ માટે પસંદ કરો',pronunciation:'ઉચ્ચાર',help:'વાંચન સહાય',browse:'વાંચવા કે જપ માટે મંત્ર પસંદ કરો.',readingNote:'લિપિ સહાય સંસ્કૃત ધ્વનિઓને બીજી લિપિમાં બતાવે છે. વૈદિક સ્વરચિહ્નો દર્શાવ્યા નથી.'}
};
function makePlaybackButton(className){
 const button=el('button',undefined,className),label=el('span');
 button.type='button';
 button.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path class="mantra-speaker" d="M4 9h4l5-4v14l-5-4H4z M16 9a4 4 0 0 1 0 6 M19 6a8 8 0 0 1 0 12"/><path class="mantra-pause" d="M9 5v14 M15 5v14"/></svg>';
 button.append(label);
 return {button,label};
}
const bookCopy={
 en:{title:'Mantra Granth',index:'Contents',back:'Back to contents',resume:'Continue reading',previous:'Previous reading',next:'Next reading',reading:'Reading',intro:'Find a mantra. Open a page. Read at your own pace.'},
 hi:{title:'मंत्र ग्रन्थ',index:'विषय-सूची',back:'विषय-सूची पर लौटें',resume:'पढ़ना जारी रखें',previous:'पिछला पाठ',next:'अगला पाठ',reading:'पाठ',intro:'मंत्र खोजें। पन्ना खोलें। अपनी गति से पढ़ें।'},
 gu:{title:'મંત્ર ગ્રંથ',index:'વિષયસૂચિ',back:'વિષયસૂચિ પર પાછા',resume:'વાંચવાનું ચાલુ રાખો',previous:'પાછલો પાઠ',next:'આગળનો પાઠ',reading:'પાઠ',intro:'મંત્ર શોધો. પાનું ખોલો. તમારી ગતિએ વાંચો.'}
};
export function mountCollection(learn,onSaved,onUse=()=>{}){
 let language=window.SynapseLanguage?.get()||'en';if(!learningCopy[language])language='en';
 const library=learn.querySelector('#library'),cards=[],sessions=[];let guide=learn.querySelector('.sound-guide');
 library.setAttribute('data-language-preserve','');
 const controls=el('div',undefined,'collection-controls'),searchLabel=el('label'),searchCaption=el('span'),search=el('input'),scriptLabel=el('label'),scriptCaption=el('span'),script=el('select'),status=el('p',undefined,'muted'),empty=el('div',undefined,'empty'),emptyText=el('p'),clear=el('button');
 controls.setAttribute('data-language-preserve','');search.type='search';search.id='mantra-search';search.autocomplete='off';searchLabel.append(searchCaption,search);script.id='pronunciation-script';for(const id of ['en','hi','gu'])script.append(new Option('',id));script.value='hi';scriptLabel.append(scriptCaption,script);status.role='status';empty.hidden=true;empty.append(emptyText,clear);controls.append(searchLabel,status);library.before(controls,empty);empty.setAttribute('data-language-preserve','');
 const request=mountMantraRequest(controls),filters=mountLibraryFilters(controls,()=>filter()),searchRow=el('div',undefined,'library-search-row'),metaRow=el('div',undefined,'library-results-row');searchRow.append(searchLabel,filters.trigger);controls.prepend(searchRow);metaRow.append(status,request.trigger);controls.append(metaRow);
 const notice=learn.querySelector('.section-heading+p');notice.setAttribute('data-language-preserve','');const help=el('details',undefined,'library-help'),helpTitle=el('summary');help.setAttribute('data-language-preserve','');const guideContent=el('section',undefined,'sound-guide');guide.replaceWith(guideContent);guide=guideContent;help.append(helpTitle,guide);library.after(help);scriptLabel.hidden=true;notice.hidden=true;learn.querySelector('.section-heading').hidden=true;
 const credits=el('section',undefined,'text-credits'),creditsTitle=el('h4'),creditsNote=el('p',undefined,'muted'),licence=el('a','CC BY-SA 4.0'),sourceList=el('ul');licence.href='https://creativecommons.org/licenses/by-sa/4.0/';for(const source of pujaSources){const item=el('li'),link=el('a',source.title);link.href=source.url;item.append(link);sourceList.append(item);}credits.append(creditsTitle,creditsNote,licence,sourceList);help.append(credits);
 for(const m of mantras){
  const card=el('article'),copy=el('div',undefined,'learning-copy'),heading=el('h3'),text=el('p',m.text,'mantra'),romanTitle=el('h4'),roman=el('p',m.transliteration),meaningTitle=el('h4'),meaning=el('p'),aidTitle=el('h4'),aid=el('p',undefined,'reading-aid');
  const disclosure=el('details',undefined,'library-guide'),summary=el('summary'),summaryCopy=el('span',undefined,'library-row-copy'),snippet=el('span',m.text,'library-snippet'),body=el('div',undefined,'library-guide-body'),use=el('button',undefined,'library-use'),pronunciation=el('details',undefined,'library-pronunciation'),pronunciationTitle=el('summary');
  disclosure.setAttribute('name','mantra-guide');use.type='button';use.onclick=()=>{showIndex();onUse(m);};snippet.lang='sa';const indexName=el('span',undefined,'library-entry-name'),entryMeta=el('span',undefined,'library-entry-meta');summaryCopy.append(heading,indexName,snippet,entryMeta);summary.append(summaryCopy);pronunciation.append(pronunciationTitle,romanTitle,roman,aidTitle,aid);
  card.dataset.mantraId=m.id;text.lang='sa';roman.lang='sa-Latn';meaningTitle.classList.add('learn-only');meaning.classList.add('learn-only');pronunciation.classList.add('learn-only');copy.append(text,meaningTitle,meaning,pronunciation);body.append(copy,use);disclosure.append(summary,body);card.append(disclosure);library.append(card);
  disclosure.addEventListener('toggle',()=>{if(disclosure.open){if(!m.chapters&&!disclosure.closest('.book-reading'))pronunciation.insertBefore(scriptLabel,romanTitle);for(const other of cards)if(other.disclosure!==disclosure)other.disclosure.open=false;}else{const row=cards.find(c=>c.card===card);if(row?.audio&&row.player.closest('.library-guide')){row.audio.pause();row.session.stop();}}});
  let reader;if(m.chapters){text.remove();meaningTitle.remove();meaning.remove();pronunciation.remove();const host=el('div');copy.append(host);reader=m.id==='puja-ratna-abhimantran'?mountRatnaReader(host,language):mountChapterReader(host,m,language,{compact:true});reader.setScript('hi');const overview=el('p',m.meanings[language],'reading-overview learn-only');reader.addContext(overview);reader.overview=overview;}
  let audio,repeatLabel,speedLabel,audioNote,player;
  if(m.audio){player=el('div',undefined,'learning-audio');audio=el('audio');audio.controls=false;audio.preload='none';audio.src=m.audio;
   const audioDisclosure=el('details',undefined,'library-audio');audioDisclosure.append(el('summary',learningCopy[language].listen+' '+m.names[language]));
   const tools=el('div',undefined,'audio-tools'),repeat=el('label'),check=el('input');check.type='checkbox';repeatLabel=el('span');repeat.append(check,repeatLabel);check.onchange=()=>audio.loop=check.checked;
   const speedWrap=el('label'),speed=el('select');speedLabel=el('span');speedWrap.append(speedLabel,speed);for(const v of [.75,1])speed.append(new Option(v+'×',v,v===1,v===1));speed.onchange=()=>audio.playbackRate=Number(speed.value);tools.append(repeat,speedWrap);
   const credit=el('p',undefined,'muted');
   if(m.recording.source){
    const reference=el('a',m.recording.creator+' · Wikimedia Commons'),licence=el('a',m.recording.licence);
    reference.href=m.recording.source;licence.href=m.recording.licenceUrl;
    credit.append(reference,' · ',licence,' · '+m.recording.changes);
   }
   const audioNote=el('p',undefined,'muted'),session=audioPractice(audio,m.id,onSaved);
   session.setContext(true);player.append(audio,session.element);session.settings.append(tools,credit,audioNote);sessions.push(session);
   cards.push({m,card,disclosure,body,use,pronunciationTitle,player,audioDisclosure,tools,credit,heading,meaningTitle,meaning,romanTitle,aidTitle,aid,audio,repeatLabel,speedLabel,speed,audioNote,session});
  }else{cards.push({m,card,disclosure,body,use,pronunciationTitle,heading,meaningTitle,meaning,romanTitle,aidTitle,aid,reader});}
 const row=cards.at(-1);
 row.roman=roman;row.pronunciation=pronunciation;row.indexName=indexName;row.entryMeta=entryMeta;row.snippet=snippet;row.primaryText=text;
 function mountGeneratedAudio(batch,track,chapter=false){
  const review=el('details',undefined,'mantra-recording'),summary=el('summary'),caption=el('p',undefined,'muted');
  const audio=el('audio');
  audio.controls=true;
  audio.preload='none';
  audio.src='/japseva/audio/'+batch+'/'+track+'.wav';
  review.append(summary,audio,caption);
  use.before(review);
  review.hidden=chapter;
  sessions.push({stop:()=>audio.pause()});
  disclosure.addEventListener('toggle',()=>{if(!disclosure.open)audio.pause();});
  return {audio,caption,summary,panel:review,chapter};
 }
 const batch=standaloneAudioBatches.find(([name,ids])=>ids.has(m.id)&&(name!=='b004'||!m.audio))?.[0];
 if(batch)row.generatedAudio=mountGeneratedAudio(batch,m.id);
 if(b032Chapters[m.id])row.chapterAudio=Object.entries(b032Chapters[m.id]).map(([position,track])=>({
  ...mountGeneratedAudio('b032',track,true),position:Number(position)
 }));
 if(!m.chapters){
  const pairs=el('div',undefined,'verse-pairs learn-only'),row=cards.at(-1);
  text.before(pairs);row.versePairs=pairs;
  if(m.source||/^https:\/\//.test(m.sourceUrl||'')){
   const source=el('details',undefined,'reading-context learn-only'),caption=el('summary');
   source.append(caption);
   if(m.source)source.append(el('p',m.source));
   if(/^https:\/\//.test(m.sourceUrl||'')){const link=el('a',undefined,'chapter-reference');link.href=m.sourceUrl;source.append(link);row.sourceLink=link;}
   copy.append(source);row.sourceCaption=caption;
  }
  if(m.canonical?.pilot)row.connected=mountConnectedReader(copy,m.canonical);
 }
 }
 const contents=mountLibraryIndex(library,cards);
 const readingRows=()=>contents.orderedRows(!!search.value.trim()||filters.hasActive()).filter(row=>row.matches);
 const book=el('section',undefined,'mantra-book'),cover=el('header',undefined,'book-cover'),bookTitle=el('h2'),resume=el('button',undefined,'book-resume'),toolbar=el('nav',undefined,'book-toolbar'),back=el('button',undefined,'book-back'),readerTitle=el('h2'),footer=el('nav',undefined,'book-navigation'),previous=el('button'),next=el('button'),folio=el('span');
 bookTitle.lang='sa';book.setAttribute('data-language-preserve','');resume.type=back.type=previous.type=next.type='button';readerTitle.tabIndex=-1;folio.role='status';cover.append(bookTitle,resume);toolbar.append(back,readerTitle);footer.append(previous,folio,next);controls.before(book);book.append(cover,controls,empty,toolbar,library,help);toolbar.hidden=footer.hidden=true;
 const modeLabel=el('label',undefined,'reading-mode'),modeRecite=el('span'),modeLearn=el('span'),mode=el('input');mode.type='checkbox';mode.setAttribute('role','switch');mode.checked=readPreference('learn',false)===true;try{if(sessionStorage.getItem('japseva-reading-learn')!==null)mode.checked=sessionStorage.getItem('japseva-reading-learn')==='true';}catch{}modeLabel.append(modeRecite,mode,modeLearn);toolbar.append(modeLabel);
 function paintMode(){
  book.classList.toggle('reading-learn',mode.checked);const t=modeCopy[language];modeRecite.textContent=t.recite;modeLearn.textContent=t.learn;mode.setAttribute('aria-label',t.label);
  for(const row of cards){row.reader?.setLearning(mode.checked);if(!row.versePairs)continue;
   row.connected?.paint({language,learn:mode.checked&&row===activeReading});
   row.card.classList.toggle('has-verse-pairs',mode.checked);row.versePairs.hidden=!mode.checked;
   row.pronunciation.hidden=true;
   if(row.sourceCaption)row.sourceCaption.textContent=learningCopy[language].source;
   if(row.sourceLink)row.sourceLink.textContent={en:'Read source',hi:'स्रोत पढ़ें',gu:'સ્રોત વાંચો'}[language];
   if(mode.checked&&row===activeReading&&row.studyLanguage!==language){
    row.studyLanguage=language;
    const m=row.m;
    if(m.verses?.length>1)row.versePairs.replaceChildren(...m.verses.map(v=>renderStudyPassage(v.sanskrit,v.meaning,language)));
    else row.versePairs.replaceChildren(renderStudyPassage(m.text,m.meanings,language,{devanagari:m.aids.hi,roman:m.transliteration,gujarati:m.aids.gu,romanGuide:m.aids.en}));
   }
  }
 }
 mode.onchange=()=>{paintMode();writePreference('learn',mode.checked);try{sessionStorage.setItem('japseva-reading-learn',String(mode.checked));}catch{}};
 const boundaryCopy={
  en:{start:'Start reading',firstResult:'Read first result',end:'End of book',resultsEnd:'End of search results',contents:'Back to Contents',results:'Back to results'},
  hi:{start:'पढ़ना शुरू करें',firstResult:'पहला परिणाम पढ़ें',end:'ग्रन्थ समाप्त',resultsEnd:'खोज परिणाम समाप्त',contents:'विषय-सूची पर लौटें',results:'परिणामों पर लौटें'},
  gu:{start:'વાંચવાનું શરૂ કરો',firstResult:'પ્રથમ પરિણામ વાંચો',end:'ગ્રંથ સમાપ્ત',resultsEnd:'શોધ પરિણામો સમાપ્ત',contents:'વિષયસૂચિ પર પાછા ફરો',results:'પરિણામો પર પાછા ફરો'}
 };
 const readerPlayback=makePlaybackButton('mantra-playback'),titleRow=el('div',undefined,'mantra-reader-title');
 const playbackStatus=el('span',undefined,'muted mantra-playback-status'),indexPlaybackStatus=el('p',undefined,'muted mantra-playback-status');
 playbackStatus.setAttribute('role','status');
 indexPlaybackStatus.setAttribute('role','status');
 controls.append(indexPlaybackStatus);
 readerTitle.replaceWith(titleRow);titleRow.append(readerTitle,readerPlayback.button);titleRow.after(playbackStatus);
 function audioFor(row){return row?.generatedAudio?.audio||row?.audio;}
 function currentExcerpt(){return activeReading?.chapterAudio?.find(clip=>clip.position===activeReading.reader.navigation().position);}
 function currentAudio(){return currentExcerpt()?.audio||audioFor(activeReading);}
 function paintButton(control,audio,name='',labels=playbackCopy[language]){
  const playing=Boolean(audio&&!audio.paused);
  const label=labels[playing?1:0];
  control.button.hidden=!audio;
  control.button.dataset.playing=String(playing);
  control.label.textContent=label;
  control.button.setAttribute('aria-label',name?label+' · '+name:label);
  if(name)control.button.title=label+' · '+name;
 }
 function paintPlayback(){
  const excerpt=currentExcerpt();
  paintButton(readerPlayback,currentAudio(),'',excerpt?excerptPlayback[language]:playbackCopy[language]);
  for(const clip of activeReading?.chapterAudio||[])clip.panel.hidden=clip!==excerpt;
  for(const row of cards)if(row.playback)paintButton(row.playback,audioFor(row),row.m.names[language]);
 }
 async function togglePlayback(audio,status){
  if(!audio)return;
  status.textContent='';
  if(!audio.paused){audio.pause();return;}
  try{await audio.play();}catch(error){if(error.name!=='AbortError')status.textContent=playbackCopy[language][2];}
 }
 readerPlayback.button.onclick=()=>togglePlayback(currentAudio(),playbackStatus);
 library.addEventListener('japseva-chapter-change',()=>{
  for(const clip of activeReading?.chapterAudio||[])if(clip!==currentExcerpt())clip.audio.pause();
  paintPlayback();
 });
 for(const row of cards){
  const audio=audioFor(row);
  if(!audio)continue;
  row.playback=makePlaybackButton('mantra-index-playback');
  row.card.classList.add('mantra-has-audio');
  row.card.append(row.playback.button);
  row.playback.button.onclick=()=>togglePlayback(audio,indexPlaybackStatus);
  row.stopPlayback=()=>audio.pause();
 }
 const start=el('button',undefined,'book-start'),ending=el('section',undefined,'book-ending'),endTitle=el('h2'),endBack=el('button');
 start.type=endBack.type='button';endTitle.tabIndex=-1;ending.append(endTitle,endBack);cover.append(start);
 const readerShell=mountBookReader({book,toolbar,library,modeLabel,scriptLabel,ending,onBack:showIndex,onAdvance:advance});
 let activeReading=null,atEnd=false,lastRead=readPreference('last'),indexScroll=0;try{lastRead=sessionStorage.getItem('japseva-book-last')||lastRead;}catch{}
 const isFiltered=()=>!!search.value.trim()||filters.hasActive();
 function paintReader(){
  const t=boundaryCopy[language],filtered=isFiltered(),matches=readingRows();
  start.hidden=!matches.length;start.textContent=filtered?t.firstResult:t.start;
  endTitle.textContent=filtered?t.resultsEnd:t.end;endBack.textContent=filtered?t.results:t.contents;
  readerShell.paint(language,activeReading,matches,{atEnd,startLabel:endBack.textContent,endLabel:endTitle.textContent});
 }
 start.onclick=()=>{const row=readingRows()[0];if(row){row.reader?.enter?.(1);openReading(row);}};
 endBack.onclick=showIndex;
 for(const [index,row]of cards.entries()){const number=el('span',String(index+1).padStart(2,'0'),'book-index-number');number.setAttribute('aria-hidden','true');row.disclosure.querySelector('summary').prepend(number);row.disclosure.querySelector('summary').addEventListener('click',event=>{event.preventDefault();openReading(row);});}
 function paintBook(){contents.paint(language,activeReading,!!search.value.trim()||filters.hasActive());paintMode();paintReader();const t=bookCopy[language];bookTitle.textContent=indexCopy[language].title;back.textContent='← '+t.back;previous.textContent='← '+t.previous;next.textContent=t.next+' →';toolbar.setAttribute('aria-label',t.reading);footer.setAttribute('aria-label',t.reading);const last=cards.find(row=>row.m.id===lastRead);resume.hidden=!last;resume.replaceChildren();if(last){const title=el('strong',last.m.names.hi),progress=last.reader?.navigation(),note=el('span',t.resume+(progress?' · '+(progress.position+1)+' / '+progress.total:''));title.lang='hi';resume.append(title,note);}for(const row of cards)row.card.classList.toggle('library-last-read',row===last);
  paintPlayback();if(activeReading){readerTitle.textContent=activeReading.m.names.hi;readerTitle.lang='hi';const matches=cards.filter(row=>row.matches),index=matches.indexOf(activeReading);previous.disabled=index<=0;next.disabled=index<0||index===matches.length-1;folio.textContent=`${t.reading} ${cards.indexOf(activeReading)+1} / ${cards.length}`;}
 }
 function openReading(row,direction=1){readerShell.save();const snapshot=readerShell.capture();atEnd=false;if(activeReading&&activeReading!==row){currentAudio()?.pause();playbackStatus.textContent='';activeReading.session?.stop();activeReading.player?.remove();activeReading.audioDisclosure?.remove();}if(!activeReading){indexScroll=window.scrollY;indexPlaybackStatus.textContent='';for(const other of cards)if(other!==row)audioFor(other)?.pause();}activeReading=row;lastRead=row.m.id;writePreference('last',lastRead);try{sessionStorage.setItem('japseva-book-last',lastRead);}catch{}book.classList.add('book-reading');cover.hidden=controls.hidden=help.hidden=true;toolbar.hidden=false;footer.hidden=true;for(const other of cards)other.disclosure.open=other===row;filter();paintBook();if(row.player){if(docked?.row===row)docked=null;row.audioDisclosure.append(row.player);row.use.before(row.audioDisclosure);}readerShell.open(row,direction,snapshot);paintReader();readerTitle.focus({preventScroll:true});}
 function showIndex(){const row=activeReading;atEnd=false;currentAudio()?.pause();playbackStatus.textContent='';row?.session?.stop();row?.player?.remove();row?.audioDisclosure?.remove();readerShell.close();library.after(help);contents.reveal(row);activeReading=null;book.classList.remove('book-reading');cover.hidden=controls.hidden=help.hidden=false;toolbar.hidden=footer.hidden=true;for(const other of cards)other.disclosure.open=false;filter();paintBook();row?.disclosure.querySelector('summary').focus({preventScroll:true});window.scrollTo({top:indexScroll,behavior:'auto'});}
 back.onclick=showIndex;resume.onclick=()=>{const row=cards.find(row=>row.m.id===lastRead);if(row)openReading(row);};
 document.querySelector('[data-tab=learn]')?.addEventListener('click',()=>{if(activeReading)showIndex();});
 function advance(direction){
  if(atEnd){if(direction<0)openReading(activeReading,-1);return;}
  const matches=readingRows(),index=matches.indexOf(activeReading),row=index>=0?matches[index+direction]:null;
  if(row){row.reader?.enter?.(direction);openReading(row,direction);return;}
  if(direction<0){showIndex();return;}
  atEnd=true;
  currentAudio()?.pause();activeReading.session?.stop();
  readerShell.openEnd();paintReader();endTitle.focus({preventScroll:true});
 }
 previous.onclick=()=>advance(-1);next.onclick=()=>advance(1);
 new MutationObserver(()=>{if(learn.hidden&&activeReading)showIndex();}).observe(learn,{attributes:true,attributeFilter:['hidden']});
 book.addEventListener('keydown',event=>{if(!activeReading||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.target.closest('input,select,textarea,audio,[contenteditable],.connected-reader'))return;if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();readerShell.step(event.key==='ArrowRight'?1:-1);}});
 function filter(){const query=search.value.trim().toLocaleLowerCase();let count=0;for(const row of cards){const m=row.m,match=filters.matches(m,Boolean(m.audio||row.generatedAudio))&&(!query||[m.searchTerms||'',...Object.values(m.names),...Object.values(m.meanings),m.text,m.transliteration,...Object.values(m.aids)].join(' ').toLocaleLowerCase().includes(query));if(!match&&!row.card.hidden){audioFor(row)?.pause();row.session?.stop();}row.matches=match;row.card.hidden=activeReading?row!==activeReading:!match;if(match)count++;}status.textContent=(count===mantras.length?String(count):`${count} / ${mantras.length}`)+` ${learningCopy[language].count}`;empty.hidden=!!activeReading||count>0;filters.setCount(count);paintBook();}
 function translate(){filters.translate(language);const t=learningCopy[language];searchCaption.textContent=t.search;search.placeholder=indexCopy[language].search;scriptCaption.textContent=t.script;for(const [i,key]of ['roman','devanagari','gujarati'].entries())script.options[i].textContent=t[key];notice.textContent=libraryCopy[language].browse;helpTitle.textContent=libraryCopy[language].help;emptyText.textContent=t.empty;clear.textContent=t.clear;
  creditsTitle.textContent={en:'Text licence',hi:'पाठ का लाइसेंस',gu:'પાઠનું લાઇસન્સ'}[language];creditsNote.textContent={en:'Puja text adaptations: Sanskrit Wikisource contributors. Markup/commentary removed and chapter formatting normalized; original summary meanings added. Adaptations are available under the same licence. Source editions:',hi:'पूजा-पाठ रूपान्तरण: संस्कृत विकिस्रोत के योगदानकर्ता। मार्कअप और टिप्पणी हटाकर अध्याय-प्रारूप व्यवस्थित किया है; अपने लिखे अर्थ-सार जोड़े हैं। रूपान्तरण उसी लाइसेंस में उपलब्ध हैं। स्रोत संस्करण:',gu:'પૂજાપાઠ રૂપાંતરણ: સંસ્કૃત વિકિસ્રોતના યોગદાનકર્તાઓ. માર્કઅપ અને ટિપ્પણી દૂર કરીને અધ્યાયનું સ્વરૂપ ગોઠવ્યું છે; પોતાના લખેલા અર્થસાર ઉમેર્યા છે. રૂપાંતરણ એ જ લાઇસન્સમાં ઉપલબ્ધ છે. સ્રોત આવૃત્તિઓ:'}[language];
  for(const row of cards){const {m}=row;const l=libraryCopy[language];row.use.textContent=l.use;row.pronunciationTitle.textContent=l.pronunciation;row.heading.textContent=m.names.hi;row.heading.lang='hi';row.indexName.textContent=language==='hi'?'':m.names[language];row.indexName.hidden=language==='hi'||sameText(m.names[language],m.names.hi);const meta=[];if(m.chapters)meta.push(m.chapters.length+' '+(m.id==='rudram-complete'?indexCopy[language].anuvakas:indexCopy[language].sections));row.entryMeta.textContent=meta.join(' · ');row.entryMeta.hidden=!meta.length;row.meaningTitle.textContent=t.meaning;row.meaning.textContent=m.meanings[language];row.meaning.lang=language;if(!m.chapters){row.primaryText.textContent=script.value==='en'?m.transliteration:script.value==='gu'?m.aids.gu:m.text;row.primaryText.lang=script.value==='en'?'sa-Latn':script.value==='gu'?'sa-Gujr':'sa-Deva';}row.romanTitle.textContent=t.transliteration;row.aidTitle.textContent=t.aid;row.aid.textContent=m.aids[script.value];row.aid.lang=script.value==='en'?'sa-Latn':script.value==='hi'?'sa-Deva':'sa-Gujr';if(!m.chapters){const showRoman=!!m.transliteration&&!sameText(m.transliteration,row.primaryText.textContent),showAid=!!m.aids[script.value]&&!sameText(m.aids[script.value],row.primaryText.textContent)&&(!showRoman||!sameText(m.aids[script.value],m.transliteration));row.romanTitle.hidden=row.roman.hidden=!showRoman;row.aidTitle.hidden=row.aid.hidden=!showAid;row.pronunciation.hidden=!showRoman&&!showAid;}const opening=m.text.trim().split(/\n/)[0],openingWords=opening.split(/\s+/);row.snippet.textContent=openingWords.slice(0,10).join(' ')+(openingWords.length>10?' …':'');row.snippet.lang='sa';if(m.recording?.creator==='Suno')row.credit.textContent=generatedCredit[language];if(row.audio){row.audioDisclosure.firstElementChild.textContent=m.names[language];row.audio.setAttribute('aria-label',t.listen+' '+m.names.hi);row.repeatLabel.textContent=t.repeat;row.speedLabel.textContent=t.speed;row.speed.setAttribute('aria-label',t.speed);row.audioNote.textContent=t.audioNote;row.session.translate?.(language);}if(row.reader){row.reader.translate(language);row.reader.overview.textContent=m.meanings[language];}}
  const intro=el('p',t.guideIntro),list=el('dl');for(const row of soundRows)list.append(el('dt',row[0]),el('dd',row[{en:1,hi:2,gu:3}[language]]));const review=el('p',t.guideNote.replace('all eight entries','all entries').replace('सभी आठ मंत्रों','सभी मंत्रों').replace('આઠેય મંત્રોની','બધા મંત્રોની'),'muted');guide.replaceChildren(intro,list,review);filter();
 }
 function translateGeneratedAudio(){
  for(const {generatedAudio,chapterAudio,m} of cards){
   for(const clip of [generatedAudio,...(chapterAudio||[])].filter(Boolean)){
    clip.caption.textContent=generatedCredit[language];
    clip.summary.textContent=(clip.chapter?excerptControls:audioControls)[language];
    clip.audio.setAttribute('aria-label',clip.chapter?m.names[language]+' · '+excerptPlayback[language][0]:m.names[language]);
   }
  }
 }
 search.oninput=filter;clear.onclick=()=>{search.value='';filters.clear();filter();search.focus();};script.onchange=translate;
 window.addEventListener('synapse-language-change',event=>{const next=event.detail?.language;if(learningCopy[next]){language=next;translate();translateGeneratedAudio();}});translate();translateGeneratedAudio();
 let docked=null;
 for(const row of cards){
  const players=[row.audio,row.generatedAudio?.audio,...(row.chapterAudio||[]).map(clip=>clip.audio)].filter(Boolean);
  for(const player of players){
   for(const event of ['play','pause','ended','error'])player.addEventListener(event,paintPlayback);
   player.addEventListener('play',()=>{
   for(const other of cards){
    if(other.audio&&other.audio!==player&&!other.audio.paused){other.audio.pause();other.session.stop();}
    if(other.generatedAudio?.audio!==player)other.generatedAudio?.audio.pause();
    for(const clip of other.chapterAudio||[])if(clip.audio!==player)clip.audio.pause();
   }
   });
  }
 }
 return {sessions,back(){if(!activeReading)return false;showIndex();return true;},setPractice(host,request){const row=request&&cards.find(c=>c.m.id===request.mantraId&&c.audio&&c.m.text.normalize().replace(/\s+/g,' ').trim()===request.mantra.normalize().replace(/\s+/g,' ').trim());const key=row?request.id:null;if(docked?.key===key)return;if(docked){const old=docked.row;old.session.stop();old.player.remove();docked=null;}host.replaceChildren();host.hidden=!request;if(!request)return;if(!row){host.hidden=true;return;}row.session.stop();row.audio.controls=false;row.session.setContext(true);host.append(row.player);docked={key,row};},reveal(id){const resolved=migratedReadingId(id)||id;const row=cards.find(c=>c.m.id===resolved);if(!row)return false;search.value='';filters.clear();filter();openReading(row);return true;}};
}
