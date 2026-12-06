import {audioText} from './audio-copy.mjs';
import {read,commitPracticeCommand} from './storage.mjs';
const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
export function audioPractice(audio,mantraId,onSaved=()=>{}){
 const settings=el('details'),settingsTitle=el('summary'),options=el('div');
 settingsTitle.innerHTML='<span aria-hidden="true">&#9881;</span>';
 settings.className='practice-audio-settings';options.className='practice-audio-options';
 settings.append(settingsTitle,options);
 let language='en',statusKey='One completed recording = one audio play.';
 const box=el('section');box.className='audio-practice';box.setAttribute('aria-label','Counted audio practice');
 const heading=el('h4','Auto play & audio count'),count=el('output','0 / 108');count.dataset.audioCount=mantraId;
 const label=el('label','Audio playback target'),target=el('input');target.type='number';target.min=1;target.max=1000000;target.step=1;target.value=108;label.append(target);
 const playback=el('button'),reset=el('button'),status=el('p');
 playback.type=reset.type='button';playback.className='practice-playback';status.setAttribute('role','status');
 playback.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path class="practice-speaker" d="M4 9h4l5-4v14l-5-4H4z M16 9a4 4 0 0 1 0 6 M19 6a8 8 0 0 1 0 12"/><path class="practice-pause" d="M9 5v14 M15 5v14"/></svg>';
 const note=el('p');note.className='muted';
 options.append(heading,count,label,reset,note);
 box.append(playback,settings,status);
 function setStatus(text){statusKey=text;status.textContent=audioText(text,language);status.hidden=text==='One completed recording = one audio play.';status.classList.toggle('quiet-status',['Playing. Counting each completed recording.','Saved. Playing the next repetition.','Paused. Playback restarts this recording.'].includes(text));}
 function translate(next){
  const draft=target.value;language=next;
  box.setAttribute('aria-label',audioText('Counted audio practice',language));
  heading.textContent=audioText('Listen while you count',language);
  reset.textContent=audioText('Reset audio count',language);
  note.textContent=audioText('Listening count is shared across sankalps using this mantra. Japa is counted separately.',language);
  label.firstChild.textContent=audioText('Audio repeat target',language);
  settingsTitle.title=audioText('Audio settings',language);
  settingsTitle.setAttribute('aria-label',settingsTitle.title);
  setStatus(statusKey);paint();if(!target.disabled)target.value=draft;
 }
 let running=false,settling=false,invalid=false,played=false,rewinding=false,current={count:0,target:108},generation=0;
 function paint(){
  count.textContent=`${current.count.toLocaleString('en-IN')} / ${current.target.toLocaleString('en-IN')} ${audioText('audio plays',language)}`;
  target.value=current.target;target.disabled=reset.disabled=running||settling;
  playback.disabled=settling&&!running;
  playback.dataset.playing=String(running);
  playback.title=audioText(running?'Pause mantra':'Play mantra on repeat',language);
  playback.setAttribute('aria-label',playback.title);
 }
 function rewind(){if(audio.currentTime!==0){rewinding=true;audio.currentTime=0;}}
 async function refresh(){try{const s=await read();current=s.audioPlays[mantraId]||{count:0,target:108};paint();}catch(e){setStatus(e.message);playback.disabled=true;}}
 async function save(b){const next=await commitPracticeCommand('/audio/'+mantraId,b);current=next.audioPlays[mantraId];onSaved(next);paint();return next;}
 function stop(){running=false;generation++;audio.pause();paint();}
 async function play(){audio.loop=false;try{await audio.play();}catch(e){stop();setStatus('Playback could not start. Tap Play mantra on repeat to retry.');}}
 playback.onclick=async()=>{
  if(running){stop();setStatus('Paused. Playback restarts this recording.');return;}
  if(settling)return;
  const goal=Number(target.value),revision=generation;
  settling=true;paint();
  try{
   await save({action:'target',target:goal});
   if(revision!==generation||document.hidden)return;
   if(current.count>=current.target){setStatus('Audio target complete. Set a higher target or reset the audio count.');settings.open=true;return;}
   settings.open=false;running=true;invalid=false;played=false;rewind();paint();
   setStatus('Playing. Counting each completed recording.');await play();
  }catch(error){setStatus(error.message);stop();}
  finally{settling=false;paint();}
 };
 reset.onclick=async()=>{if(running||settling||!confirm(audioText('Reset only this mantra’s audio-play count? Your chanting records are kept.',language)))return;settling=true;try{await save({action:'reset'});rewind();invalid=false;played=false;setStatus('Audio count reset.');}catch(e){setStatus(e.message);}finally{settling=false;paint();}};
 audio.addEventListener('playing',()=>{if(running)played=true;});
 audio.addEventListener('seeking',()=>{if(running){if(rewinding){invalid=false;played=false;}else{invalid=true;stop();setStatus('Skipped audio was not counted. Start again from the beginning.');}}});
 audio.addEventListener('seeked',()=>{rewinding=false;});
 audio.addEventListener('pause',()=>{if(running&&!audio.ended){running=false;generation++;paint();setStatus('Paused. Playback restarts this recording.');}});
 audio.addEventListener('error',()=>{stop();setStatus('Audio could not load. No play was counted.');});
 audio.addEventListener('ended',async()=>{
  if(!running||settling||!audio.ended)return;
  if(invalid){stop();rewind();setStatus('Skipped audio was not counted. Start again from the beginning.');return;}
  if(!played){stop();setStatus('Recording was not fully played. No play was counted.');return;}
  const revision=generation;settling=true;try{await save({action:'increment'});if(current.count>=current.target){stop();setStatus('Audio target complete.');}else if(running&&revision===generation){rewind();invalid=false;played=false;setStatus('Saved. Playing the next repetition.');await play();}}catch(e){stop();setStatus('Could not save audio count: '+e.message);}finally{settling=false;paint();}
 });
 translate('en');refresh();return {element:box,options,count,refresh,stop,translate};
}
