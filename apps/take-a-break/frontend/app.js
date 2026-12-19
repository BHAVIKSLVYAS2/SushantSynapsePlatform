const confirmLocalized=message=>window.confirm(window.SynapseLanguage?.text(message)||message);
import {createNavigation} from '/shared/navigation.mjs';
import {createBreakCelebration} from './celebration.mjs';
import {istDate} from '/take-a-break/spark/engine.mjs';
import {version,validDay,codePuzzle,codeVersion,scoreCode,memoryGame,memorySymbols,turnMemory,closeMemoryPair,lightsLevel,toggleLights,solveLights,parseChoices,faceOff,chooseFace} from './engine.mjs';
const $=s=>document.querySelector(s);
$('#theme').outerHTML=SynapseTheme.control('id="theme"');function theme(){document.documentElement.dataset.theme=SynapseTheme.read();}$('#theme').addEventListener('change',theme);theme();
const params=new URLSearchParams(location.search);
function puzzleDate(route){
 const today=istDate(),date=route.get('day'),revision=route.get('v');
 return validDay(date,today)&&(!revision||revision===version)?date:today;
}
const games={chaos:{name:'One-Minute Chaos',description:'Catch falling chai, dodge meeting invites and silence alarms. Sixty seconds of escalating office absurdity.',next:'24'},24:{name:'Make 24',description:'Use each number once. Pick a number, an operation, then another number.',next:'code'},code:{name:'Crack the Code',description:'Read five clues to find a three-digit code.',next:'memory'},memory:{name:'Memory Minute',description:'Turn over two cards and find six matching pairs. “Minute” is a little break, not a time limit.',next:'lights'},lights:{name:'Lights Out',description:'Turn every light off to clear the board.',next:'face'},face:{name:'Face-Off',description:'Choose between two options until your favourite is left. This is your preference, not a random draw.',next:'24'}};
const controllers={},panes={},sessions=new Map();
let active=null,activeDay=null,hubScroll=0,hubTrigger=null,launchRevision=0,mountChaos,mountSpark,sparkMarkup;
const element=(tag,className,text)=>{const e=document.createElement(tag);e.className=className;e.textContent=text;return e;};
function optionPanel(root,id,trigger){
 const panel=element('div','break-options','');panel.id=id;panel.setAttribute('popover','auto');panel.setAttribute('aria-label','Game options');root.append(panel);trigger.setAttribute('popovertarget',id);
 const position=()=>{const box=trigger.getBoundingClientRect(),width=Math.min(280,innerWidth-24);panel.style.width=width+'px';panel.style.left=Math.max(12,Math.min(box.right-width,innerWidth-width-12))+'px';panel.style.top=Math.max(12,Math.min(box.bottom+8,innerHeight-panel.offsetHeight-12))+'px';};
 panel.addEventListener('beforetoggle',event=>{if(event.newState==='open')for(const other of document.querySelectorAll('.break-options:popover-open'))if(other!==panel)other.hidePopover();});
 panel.addEventListener('toggle',event=>{trigger.setAttribute('aria-expanded',String(event.newState==='open'));if(event.newState==='open')position();});
 panel.addEventListener('click',event=>{if(event.target.closest('button')){panel.hidePopover();trigger.focus();}});
 panel.addEventListener('change',()=>{panel.hidePopover();trigger.focus();});
 return panel;
}
function closeOptions(){for(const panel of document.querySelectorAll('.break-options:popover-open'))panel.hidePopover();}
window.addEventListener('resize',closeOptions);
const nonce=()=>String(crypto.getRandomValues(new Uint32Array(1))[0]);
function url(game,date=istDate()){const u=new URL('/take-a-break',location.origin);u.searchParams.set('game',game);if(game==='code')u.searchParams.set('cv',codeVersion);if(game!=='face'&&game!=='chaos'){u.searchParams.set('day',date);u.searchParams.set('v',version);}return u.href;}
async function share(text){try{if(navigator.share){await navigator.share({title:'Take a Break · Sushant Synapse',text});return;}if(navigator.clipboard){await navigator.clipboard.writeText(text);$('#link-note').textContent='Message copied. Share it when you like.';return;}}catch(e){if(e.name==='AbortError')return;}$('#share-box').hidden=false;$('#share-message').value=text;$('#share-message').focus();$('#share-message').select();}
$('#close-share').onclick=()=>{$('#share-box').hidden=true;$('#play-title').focus();};
const victoryEffects=new WeakMap();
function victory(root){if(!victoryEffects.has(root))victoryEffects.set(root,createBreakCelebration(root));return victoryEffects.get(root);}
function result(root,id,title,summary,getShare,won=true){
 let card=root.querySelector('.result-card');if(!card){card=element('section','result-card','');root.append(card);}card.replaceChildren(element('h3','',title),element('p','',summary));if(id==='face')card.querySelector('h3').setAttribute('data-language-preserve','');card.hidden=false;
 const actions=element('div','actions',''),shareButton=element('button','','Share '+(id==='face'?'winner':'result'));shareButton.type='button';shareButton.onclick=()=>share(getShare());
 const next=element('button','','Choose another game');next.type='button';next.onclick=()=>{navigation.go('/take-a-break');showHub();};const again=element('button','','Play again');again.type='button';again.onclick=()=>{if(id==='face')controllers[id].reset();else replaceRound(true);};actions.append(again,next,shareButton);card.append(actions,element('p','fine','Or stop here. Your break, your pace.'));card.classList.remove('break-won');if(won)victory(root).celebrate(id);else victory(root).clear();
}
function hideResult(root){victoryEffects.get(root)?.clear();const card=root.querySelector('.result-card');if(card)card.hidden=true;}
function challengeText(id,mode,summary){return `${games[id].name} · Sushant Synapse\n${mode==='daily'?activeDay+' (IST)':'Practice · not the daily board'}\n${summary}\n${url(id,mode==='daily'?activeDay:istDate())}`;}
function mountCode(root,day){
 root.innerHTML='<section class="game-card code-game"><div class="progress-line"><strong>3 digits · 5 clues · 1 solution</strong><span class="code-count"></span></div><ol class="code-clues" aria-label="Five clues"></ol><form class="code-form"><label>Your code guess<input name="code" inputmode="numeric" pattern="[0-9]{3}" minlength="3" maxlength="3" required autocomplete="off" aria-describedby="code-help"></label><p id="code-help" class="fine">Three different digits. Example format: 042.</p><button class="primary" type="submit">Check code</button></form><p class="status" role="status"></p><details class="code-example"><summary>How to read a clue</summary><p class="code-rules">Use three different digits from 0–9. Zero can come first. Every clue gives exact counts; any remaining digits in that row are absent from the code.</p><p><strong>Right place</strong> means a correct digit in its correct position. <strong>Wrong place</strong> means a correct digit in another position. The counts do not say which digits match.</p><p>Example only: if the code were 123, the row 142 would have 1 right place and 1 wrong place. The 4 would be absent.</p><p>Start with a row that says no digits match. Cross those digits off, then compare the other rows. No timer or guess limit.</p></details><div class="actions"><button class="code-hint" type="button">Give me a starting hint</button></div><p class="code-hint-copy fine" role="status"></p><details class="code-scratchpad"><summary>Scratchpad</summary><fieldset class="code-notes"><legend>Mark digits</legend><p class="fine">Your notes only: unmarked → ruled out → maybe → unmarked.</p><div class="code-notepad"></div></fieldset></details><div class="actions"><button class="code-reveal" type="button">Reveal solution</button></div><ol class="code-history" aria-label="Your checks"></ol></section>';
 const card=root.querySelector('.game-card'),form=root.querySelector('form'),input=form.elements.code,status=root.querySelector('.status'),history=root.querySelector('.code-history'),list=root.querySelector('.code-clues'),hint=root.querySelector('.code-hint'),reveal=root.querySelector('.code-reveal');let puzzle,mode,attempts,done,helped,guesses,seed;
 function render(){root.querySelector('.code-count').textContent=attempts+(attempts===1?' check':' checks');input.disabled=done;form.querySelector('button').disabled=done;hint.disabled=done||helped;reveal.disabled=done;}
 function finish(revealed){done=true;render();status.textContent=revealed?'Solution revealed: '+puzzle.secret+'.':'Code cracked! All five clues agree.';result(card,'code',revealed?'The solution: '+puzzle.secret:'Code cracked.',revealed?'Answer revealed. Compare it with each clue to see how it fits.':attempts+(attempts===1?' check':' checks')+(helped?' · starting hint used':' · no hints'),()=>challengeText('code',mode,revealed?'Solution revealed · no spoiler here':'Solved in '+attempts+(attempts===1?' check':' checks')+(helped?' · hint used':' · no hints')), !revealed);card.querySelector('.result-card h3').tabIndex=-1;card.querySelector('.result-card h3').focus();}
 form.onsubmit=event=>{event.preventDefault();if(done)return;const guess=input.value;
  try{scoreCode(puzzle.secret,guess);}catch(error){status.textContent=error.message;input.focus();return;}
  if(guesses.has(guess)){status.textContent='You already checked '+guess+'. Compare the highlighted clues before trying another code.';return;}guesses.add(guess);attempts++;
  const conflicts=[];puzzle.clues.forEach((clue,i)=>{const score=scoreCode(guess,clue.guess),matches=score.exact===clue.exact&&score.elsewhere===clue.elsewhere;list.children[i].classList.toggle('is-conflict',!matches);list.children[i].querySelector('.code-clue-check').textContent=matches?'Matches your last check':'Does not match your last check';if(!matches)conflicts.push(i+1);});
  const row=element('li','code-row','');row.append(element('strong','code-digits',guess),element('span','',(5-conflicts.length)+' / 5 clues match'));history.prepend(row);
  if(!conflicts.length)finish(false);else{status.textContent='Recheck clue'+(conflicts.length===1?' ':'s ')+conflicts.join(', ')+'. Your code must fit all five clues.';input.select();input.focus();render();}
 };
 hint.onclick=()=>{helped=true;const index=puzzle.clues.findIndex(c=>c.exact+c.elsewhere===0),digits=puzzle.clues[index].guess.split('').join(', ');list.children[index].classList.add('is-hint');root.querySelector('.code-hint-copy').textContent='Start with clue '+(index+1)+': '+digits+' are all absent. Rule them out in your scratchpad.';render();};
 reveal.onclick=()=>{if(confirmLocalized('Reveal the solution? This round will count as revealed, not solved.'))finish(true);};
 const controller={get mode(){return mode;},get dirty(){return !done&&(attempts>0||helped||input.value!==''||[...root.querySelectorAll('.code-note')].some(b=>b.dataset.mark&&b.dataset.mark!=='unmarked'));},restart(){controller.reset(mode==='practice',seed);},reset(practice=false,savedSeed){mode=practice?'practice':'daily';seed=practice?(savedSeed||nonce()):day;puzzle=codePuzzle(seed);attempts=0;done=false;helped=false;guesses=new Set();form.reset();history.replaceChildren();hideResult(card);root.querySelector('.code-hint-copy').textContent='';
  list.replaceChildren(...puzzle.clues.map((clue,i)=>{const row=element('li','code-clue',''),numbers=element('div','code-clue-digits','');numbers.setAttribute('aria-label','Clue '+(i+1)+': '+clue.guess.split('').join(' '));for(const digit of clue.guess)numbers.append(element('span','',digit));const copy=element('div','code-clue-copy','');copy.append(element('strong','',clue.exact+clue.elsewhere===0?'None of these digits is in the code.':clue.exact+' right place · '+clue.elsewhere+' wrong place'),element('small','code-clue-check',''));row.append(element('span','code-clue-number',String(i+1).padStart(2,'0')),numbers,copy);return row;}));
  root.querySelector('.code-notepad').replaceChildren(...Array.from({length:10},(_,digit)=>{const button=element('button','code-note',String(digit)),marks=['unmarked','ruled out','maybe'],symbols=['',' ×',' ?'];let mark=0;button.type='button';button.setAttribute('aria-label','Digit '+digit+': unmarked');button.onclick=()=>{mark=(mark+1)%3;button.dataset.mark=marks[mark];button.textContent=digit+symbols[mark];button.setAttribute('aria-label','Digit '+digit+': '+marks[mark]);};return button;}));
  status.textContent='';render();}};controller.reset();return controller;
}
function mountMemory(root,day){
 root.innerHTML='<section class="game-card"><div class="progress-line"><span class="pairs"></span><span class="moves"></span></div><div class="board memory-board" aria-label="Memory cards"></div><p class="status" role="status"></p><button class="continue-pair" type="button" hidden>Turn these back over</button></section>';
 const card=root.querySelector('.game-card'),board=root.querySelector('.board'),status=root.querySelector('.status'),close=root.querySelector('.continue-pair');let state,mode,seed;
 function render(){root.querySelector('.pairs').textContent=`${state.matched.length/2} / 6 pairs`;root.querySelector('.moves').textContent=`${state.moves} moves`;close.hidden=state.open.length!==2;
  board.replaceChildren(...state.cards.map((value,i)=>{const visible=state.open.includes(i)||state.matched.includes(i),matched=state.matched.includes(i),symbol=memorySymbols[value],b=element('button','memory-tile'+(matched?' matched':''),visible?symbol.mark:'?');b.type='button';b.disabled=matched||state.open.length===2&&!state.open.includes(i);b.setAttribute('aria-label',`Card ${i+1}: ${visible?symbol.name:'face down'}${matched?', matched':''}`);b.setAttribute('aria-pressed',String(visible));b.onclick=()=>{const before=state;state=turnMemory(state,i);if(before===state)return;render();if(state.matched.length===12){status.textContent='All six pairs found.';result(card,'memory','Match found.',`Six pairs in ${state.moves} moves. No clock to beat.`,()=>challengeText('memory',mode,`Six pairs in ${state.moves} moves`));card.querySelector('.result-card h3').focus();}else if(state.open.length===2){status.textContent='Different symbols. Take a look, then turn them back when you are ready.';close.focus();}else{status.textContent=state.open.length?'Choose one more card.':'A pair found. Keep going when you like.';board.querySelector('button:not(:disabled)')?.focus();}};return b;}));
 }
 close.onclick=()=>{state=closeMemoryPair(state);status.textContent='Try another pair.';render();board.querySelector('button:not(:disabled)')?.focus();};
 const controller={get mode(){return mode;},get dirty(){return (state.moves>0||state.open.length>0)&&state.matched.length<12;},restart(){state=memoryGame(seed);hideResult(card);render();status.textContent='Turn over a card to begin.';},reset(practice=false){mode=practice?'practice':'daily';seed=practice?nonce():day;state=memoryGame(seed);hideResult(card);status.textContent='Turn over a card to begin.';render();}};controller.reset();return controller;
}
function mountLights(root,day){
 root.innerHTML='<section class="game-card lights-game"><div class="progress-line"><strong class="lights-level"></strong><span class="lights-moves"></span></div><p>Tap a tile to flip it and its four neighbours. Lit tiles show ☀; unlit tiles show ○. Turn them all off.</p><div class="lights-board" role="group" aria-label="Lights Out board"></div><p class="lights-status status" role="status"></p><div class="actions"><button type="button" class="lights-undo">Undo move</button><button type="button" class="lights-options" aria-expanded="false">Options <span aria-hidden="true">⌄</span></button><button type="button" class="lights-reset" hidden>Restart level</button><button type="button" class="lights-hint">Show one move</button><button type="button" class="lights-next" hidden>Next level</button></div><p class="lights-help fine" role="status"></p><p class="fine">Use arrow keys to move between tiles, then Space or Enter to flip. Every board is solvable; no timer.</p></section>';
 const levelOptions=optionPanel(root,'lights-level-options',root.querySelector('.lights-options'));const levelReset=root.querySelector('.lights-reset');levelReset.hidden=false;levelOptions.append(levelReset);
 const card=root.querySelector('.game-card'),board=root.querySelector('.lights-board'),status=root.querySelector('.lights-status'),help=root.querySelector('.lights-help'),next=root.querySelector('.lights-next');let mode,seed,level,data,cells,moves,hints,totalMoves,totalHints,done,focus=0;
 function render(){
  root.querySelector('.lights-level').textContent='Level '+level+' / 3 · '+data.size+' × '+data.size;
  root.querySelector('.lights-moves').textContent=moves.length+(moves.length===1?' move':' moves')+' · best possible '+data.par;
  board.style.setProperty('--lights-size',data.size);
  if(board.children.length!==cells.length){board.replaceChildren(...cells.map((_,i)=>{const button=element('button','lights-tile','');button.type='button';button.onclick=()=>{if(done)return;focus=i;cells=toggleLights(cells,data.size,i);moves.push(i);help.textContent='';for(const tile of board.children)tile.classList.remove('is-hint');done=cells.every(v=>!v);render();if(done){status.textContent='All lights off! Level '+level+' cleared in '+moves.length+' moves.';if(level===3){result(card,'lights','A bright bit of logic.',(totalMoves+moves.length)+' moves across three boards · '+(totalHints+hints)+((totalHints+hints)===1?' hint.':' hints.'),()=>challengeText('lights',mode,'Three boards cleared · '+(totalMoves+moves.length)+' moves · '+(totalHints+hints)+' hints'));card.querySelector('.result-card h3').focus();}else next.focus();}else{status.textContent=cells.filter(Boolean).length+' lights still on.';board.children[focus].focus();}};
   button.onkeydown=event=>{const size=data.size,r=Math.floor(i/size),c=i%size;let target=i;if(event.key==='ArrowLeft')target=r*size+(c+size-1)%size;else if(event.key==='ArrowRight')target=r*size+(c+1)%size;else if(event.key==='ArrowUp')target=((r+size-1)%size)*size+c;else if(event.key==='ArrowDown')target=((r+1)%size)*size+c;else if(event.key==='Home')target=r*size;else if(event.key==='End')target=r*size+size-1;else return;event.preventDefault();focus=target;for(const tile of board.children)tile.tabIndex=-1;board.children[target].tabIndex=0;board.children[target].focus();};return button;}));}
  for(let i=0;i<cells.length;i++){const tile=board.children[i];tile.textContent=cells[i]?'☀':'○';tile.classList.toggle('is-on',cells[i]);tile.setAttribute('aria-pressed',String(cells[i]));tile.setAttribute('aria-label','Row '+(Math.floor(i/data.size)+1)+', column '+(i%data.size+1)+': '+(cells[i]?'light on':'light off'));tile.disabled=done;tile.tabIndex=i===focus?0:-1;}
  root.querySelector('.lights-undo').disabled=done||!moves.length;root.querySelector('.lights-hint').disabled=done;next.hidden=!done||level===3;
 }
 function start(restart=false){data=lightsLevel(seed,level);cells=[...data.cells];moves=[];if(!restart)hints=0;done=false;focus=0;hideResult(card);help.textContent='';for(const tile of board.children)tile.classList.remove('is-hint');status.textContent='Can you find a chain of moves that turns every light off?';render();}
 root.querySelector('.lights-undo').onclick=()=>{const index=moves.pop();if(index===undefined||done)return;cells=toggleLights(cells,data.size,index);help.textContent='';for(const tile of board.children)tile.classList.remove('is-hint');status.textContent='Last move undone.';render();};
 root.querySelector('.lights-reset').onclick=()=>{if(moves.length&&!done&&!confirmLocalized('Discard your moves and restart this level?'))return;start(true);};
 root.querySelector('.lights-hint').onclick=()=>{const solution=solveLights(cells,data.size),index=solution?.[0];if(index===undefined)return;hints++;for(const tile of board.children)tile.classList.remove('is-hint');board.children[index].classList.add('is-hint');help.textContent='Try row '+(Math.floor(index/data.size)+1)+', column '+(index%data.size+1)+'. Try the highlighted tile. It starts a shortest solution from here.';};
 next.onclick=()=>{totalMoves+=moves.length;totalHints+=hints;level++;start();board.children[0].focus();};
 const controller={get mode(){return mode;},get dirty(){return !(done&&level===3)&&(moves.length>0||level>1||hints>0);},restart(){controller.reset(mode==='practice',seed);},reset(practice=false,savedSeed){mode=practice?'practice':'daily';seed=practice?(savedSeed||nonce()):day;level=1;totalMoves=0;totalHints=0;start();}};controller.reset();return controller;
}
function mountFace(root,day){
 root.innerHTML='<div class="face-layout"><form class="face-editor"><h2>What are we choosing?</h2><label>Face-Off title<input name="title" value="Our lunch favourite" maxlength="100"></label><label>Choices, one per line<textarea name="choices" rows="8" maxlength="2000"></textarea></label><p class="fine">2–16 different choices. Only the winner and title are included when you choose to share. Your full list stays in this tab.</p><div class="actions"><button class="primary" type="submit">Start Face-Off</button><button class="face-sample" type="button">Weekend ideas</button></div><p class="face-error status" role="status"></p></form><section class="game-card"><div class="progress-line"><span class="face-round"></span><span class="face-remaining"></span></div><div class="face-match-heading"><h2 class="face-title"></h2><button class="face-edit" type="button">Edit choices</button></div><div class="face-pair"></div><p class="status face-status" role="status"></p><button class="face-undo" type="button" disabled>Undo last choice</button><ol class="face-history"></ol></section></div>';
 root.querySelector('.face-layout').prepend(root.querySelector('.game-card'));
 const form=root.querySelector('form'),card=root.querySelector('.game-card'),pair=root.querySelector('.face-pair'),status=root.querySelector('.face-status'),error=root.querySelector('.face-error');let state,undo=[],title;
 root.querySelector('.face-edit').onclick=()=>form.elements.choices.focus();
 form.elements.choices.value=['Dosa','Poha','Idli','Paratha','Upma','Pulao','Khichdi','Sandwich'].join('\n');
 function render(){root.querySelector('.face-title').textContent=title;root.querySelector('.face-round').textContent=state.winner?'Your favourite':`Round ${state.round}`;root.querySelector('.face-remaining').textContent=`${state.picks.length} comparisons`;root.querySelector('.face-undo').disabled=!undo.length;
  root.querySelector('.face-title').setAttribute('data-language-preserve','');
  pair.replaceChildren(...(state.winner?[]:state.contenders.slice(0,2)).map((choice,i)=>{const b=element('button','',choice);b.setAttribute('data-language-preserve','');b.type='button';b.onclick=()=>{undo.push(structuredClone(state));state=chooseFace(state,i);render();if(!state.winner)pair.children[0]?.focus();};return b;}));root.querySelector('.face-history').replaceChildren(...state.picks.map(p=>{const li=element('li',''),winner=element('span','',p.winner),other=element('span','',p.other),over=element('span','','over');winner.setAttribute('data-language-preserve','');other.setAttribute('data-language-preserve','');li.append(winner,document.createTextNode(' '),over,document.createTextNode(' '),other);return li;}));
  if(state.winner){status.textContent='Your favourite is '+state.winner+'.';result(card,'face',state.winner,`Your choice after ${state.picks.length} comparisons.`,()=>`Face-Off · Sushant Synapse\n${title}\nMy favourite: ${state.winner}\nMake your own choices: ${url('face')}`);}else{status.textContent='Which would you rather choose?';hideResult(card);}
 }
 function start(){try{const choices=parseChoices(form.elements.choices.value),newTitle=form.elements.title.value.trim();if(newTitle.length>100)throw Error('Keep the title under 100 characters.');title=newTitle||'My favourite';state=faceOff(choices,day);undo=[];error.textContent='';render();return true;}catch(e){error.textContent=e.message;return false;}}
 form.onsubmit=e=>{e.preventDefault();if(start())pair.children[0]?.focus();};root.querySelector('.face-sample').onclick=()=>{form.elements.choices.value=['A walk','A film','A book','Cooking','A nap','Calling a friend'].join('\n');form.elements.title.value='A little weekend plan';start();};root.querySelector('.face-undo').onclick=()=>{state=undo.pop();render();pair.children[0]?.focus();};start();return {mode:'custom',reset:start};
}
const playToday=element('button','','Play today’s puzzle'),restart=$('#restart-round');
playToday.type='button';
playToday.hidden=true;
$('#round-controls').append(playToday);
playToday.onclick=()=>openGame(active);

async function openGame(id,update=true,source=null,route=new URLSearchParams()){if(!Object.hasOwn(games,id))return;
 const revision=++launchRevision,trigger=source||document.querySelector(`[data-game="${id}"]`);
 if((id==='24'&&!mountSpark)||(id==='chaos'&&!mountChaos)){
  trigger?.setAttribute('aria-busy','true');
  try{
   if(id==='24'){const [play,view]=await Promise.all([import('/take-a-break/spark/play.mjs'),import('/take-a-break/spark/view.mjs')]);mountSpark=play.mountSpark;sparkMarkup=view.sparkMarkup;}
   else ({mountChaos}=await import('./chaos.mjs'));
  }catch{if(revision===launchRevision){const message=$('#hub').hidden?$('#link-note'):$('#break-filter-status');message.textContent='This game could not load. Reload the page to try again.';}return;}
  finally{trigger?.removeAttribute('aria-busy');}
 }
 if(revision!==launchRevision)return;
 closeOptions();
 const day=puzzleDate(route);
 const sparkParams=new URLSearchParams(route);
 if(sparkParams.get('day')!==day)sparkParams.delete('day');
 const legacy=id==='24'&&sparkParams.has('day')&&!sparkParams.has('level');
 const sessionKey=id==='face'||id==='chaos'?id:`${id}:${day}:${legacy}`;
 const session=sessions.get(sessionKey),requestedLevel=id==='24'&&sparkParams.get('level');
 const levelMismatch=['warmup','challenge','expert'].includes(requestedLevel)&&session?.pane.querySelector('#practice-difficulty').value!==requestedLevel;
 if(!$('#hub').hidden){hubScroll=scrollY;hubTrigger=trigger;}controllers[active]?.deactivate?.();active=id;activeDay=day;$('#hub').hidden=true;$('#play-area').dataset.activeGame=id;$('#play-area').hidden=false;$('#share-box').hidden=true;$('#play-title').textContent=games[id].name;$('#play-description').textContent=games[id].description;
 if (panes[id]&&panes[id]!==session?.pane)panes[id].remove();
 if(session&&!levelMismatch){panes[id]=session.pane;controllers[id]=session.controller;$('#game-panes').append(session.pane);}
 else {
  panes[id]?.remove();
  const root=element('div','game-pane','');root.dataset.pane=id;$('#game-panes').append(root);panes[id]=root;
  if(id==='24'){
   root.innerHTML=sparkMarkup;
   let mounted=false;
   controllers[id]=mountSpark(root,{day,params:sparkParams,simple:true,challengeUrl:date=>url('24',date),
    onDailyRoute(date,level){
     if(!mounted)return;
     if(sessions.get(sessionKey)?.pane===root&&legacy){
      sessions.set(`${id}:${day}:false`,sessions.get(sessionKey));
      sessions.delete(sessionKey);
     }
     const target=new URL(url(id,date));target.searchParams.set('level',level);navigation.go(target,{replace:true});
    },
    onComplete:()=>{const section=root.querySelector('#result');if(!section.querySelector('[data-next-break]')){const next=element('button','','Choose another game');next.type='button';next.dataset.nextBreak='1';next.onclick=()=>{navigation.go('/take-a-break');showHub();};section.append(next);}}});
   mounted=true;
  }
  else controllers[id]=({code:mountCode,memory:mountMemory,lights:mountLights,face:mountFace,chaos:r=>mountChaos(r,{share})}[id])(root,day);
  if(id==='24')root.querySelector(':scope > p.fine').textContent='No timer. Play at your own pace.';
  sessions.set(sessionKey,{pane:root,controller:controllers[id]});
 }
 if(!panes[id].querySelector(':scope > .break-options'))optionPanel(panes[id],'options-'+id,$('#round-options'));
 const panel=panes[id].querySelector(':scope > .break-options');$('#round-options').setAttribute('popovertarget',panel.id);$('#round-options').setAttribute('aria-expanded','false');
 const setup=panes[id].querySelector('.spark-setup');if(setup)panel.append(setup);
 restart.hidden=false;panel.append(restart);
 Object.entries(panes).forEach(([key,pane])=>pane.hidden=key!==id);$('#round-controls').hidden=id==='face'||id==='chaos';syncMode();$('#link-note').textContent='';if(update){const u=new URL(url(id,day));if(id==='24'&&panes[id].dataset.sparkLegacy!=='true')u.searchParams.set('level',panes[id].querySelector('#practice-difficulty').value);navigation.go(u);}$('#play-title').focus({preventScroll:true});scrollTo(0,0);
}
function syncMode(){
 const mode=controllers[active]?.mode,archived=activeDay!==istDate();
 playToday.hidden=!archived||active==='chaos'||active==='face';
 $('#hub-edition').textContent=active==='chaos'?'60 SECONDS':active==='face'?'YOUR CHOICES':mode==='practice'?'':archived?activeDay+' · IST':"Today's puzzle";
}
function replaceRound(fresh=true){const c=controllers[active];if(!c)return;if(c.dirty&&!confirmLocalized('Discard this unfinished round and start again?'))return;if(!fresh&&c.restart)c.restart();else c.reset(fresh?true:c.mode==='practice');syncMode();}
$('#new-game').onclick=()=>replaceRound(true);restart.onclick=()=>replaceRound(false);
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>openGame(b.dataset.game));
$('#today-puzzle').onclick=event=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();openGame('24',true,event.currentTarget);};
function showHub(){closeOptions();launchRevision++;controllers[active]?.deactivate?.();$('#hub').hidden=false;$('#play-area').hidden=true;$('#share-box').hidden=true;const card=hubTrigger||document.querySelector(`[data-game="${active}"]`);card?.focus({preventScroll:true});scrollTo(0,hubScroll);};
const navigation=createNavigation(u=>{const game=u.searchParams.get('game');if(game&&Object.hasOwn(games,game))openGame(game,false,null,u.searchParams);else showHub();});
$('#all-breaks').onclick=()=>navigation.back('/take-a-break');
const initial=params.get('game');if(initial&&Object.hasOwn(games,initial))openGame(initial,false,null,params);
else if(initial==='clue'){openGame('lights',true,null,params);const note=element('p','quiet-note','Clue Club has been replaced by Lights Out. Try the new logic challenge.');$('#main').prepend(note);}
if(params.has('day')&&params.get('day')!==puzzleDate(params)||params.has('v')&&params.get('v')!==version){const message=element('p','quiet-note','That shared date or version is unavailable. Today’s challenges are ready instead.');$('#main').prepend(message);}
