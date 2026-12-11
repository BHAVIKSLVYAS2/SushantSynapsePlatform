'use strict';
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sports=['Cricket','Badminton','Table Tennis','Pickleball','Chess','Carrom'],icons=['🏏','🏸','🏓','🥒','♟','◉'],formats=['Knockout','League / Round Robin','League + Knockout','Group Stage + Knockout'];
let tournaments=[],current=null,tab='Fixtures',filter='all',busy=false;const readonly=false;
let homeFilter='';
function theme(explicit=false){const v=$('#theme').value;SynapseTheme.write(v,explicit);document.documentElement.dataset.theme=v==='deep'?'dark':v;}
$('#theme').value=SynapseTheme.preference();$('#theme').onchange=()=>theme(true);theme();
async function api(path='',body){return body?TournamentLocal.save(path,body):TournamentLocal.load();}
let noticeTimer;
function notice(message){clearTimeout(noticeTimer);$('#notice').textContent=message;noticeTimer=setTimeout(()=>$('#notice').textContent='',6000);}
let workspaceLoaded=false,initialTournamentRoute=true;
function restoreInitialRoute(){workspaceLoaded=true;if(initialTournamentRoute){tournamentRoute();initialTournamentRoute=false;}}
async function load(){try{const data=await api();tournaments=data.tournaments;if(current)current=tournaments.find(t=>t.id===current.id)||null;restoreInitialRoute();render();}catch(e){$('#app').innerHTML='<section class="card"><h1>Tournaments could not be loaded</h1><p>'+esc(e.message)+'</p>'+button('Try again','refresh')+'</section>';}}
function name(id){return current.participants.find(p=>p.id===id)?.name||'To be decided';}
function button(label,action,id='',primary=false){return `<button type="button" ${primary?'class="primary"':''} data-action="${action}" data-id="${esc(id)}">${label}</button>`;}
function tournamentRoute(update=false){const route=new URLSearchParams(location.hash.slice(1));if(update){const next=new URLSearchParams();if(current&&!readonly){next.set('tournament',current.id);next.set('tab',tab);}else if(readonly)next.set('tab',tab);const hash=next.size?'#'+next:'';if(hash!==location.hash)history.pushState(history.state,'',location.pathname+location.search+hash);}else{if(!readonly)current=tournaments.find(t=>t.id===route.get('tournament'))||null;const next=route.get('tab');tab=['Fixtures','Participants','Standings','Bracket','Rules'].includes(next)?next:'Fixtures';}}
addEventListener('hashchange',()=>{if(!workspaceLoaded||location.hash==='#main')return;tournamentRoute();$('#dialog').close();render();});
function updateHomeFilter(){
 const cards=[...document.querySelectorAll('[data-tournament-status]')];
 for(const card of cards)card.hidden=Boolean(homeFilter&&card.dataset.tournamentStatus!==homeFilter);
 for(const control of document.querySelectorAll('[data-home-filter]'))control.setAttribute('aria-pressed',String(control.dataset.homeFilter===homeFilter));
 const empty=$('#home-filter-empty');
 empty.hidden=!homeFilter||cards.some(card=>!card.hidden);
 empty.textContent=empty.hidden?'':`No ${homeFilter.toLowerCase()} tournaments.`;
}
$('#app').addEventListener('click',event=>{
 const control=event.target.closest('[data-home-filter]');if(!control)return;
 homeFilter=homeFilter===control.dataset.homeFilter?'':control.dataset.homeFilter;
 updateHomeFilter();
});
function render(){const app=$('#app');app.classList.toggle('match-workspace',Boolean(current));if(!current){
 const resumable=tournaments.findLast(t=>t.status==='Active')||tournaments.findLast(t=>t.status==='Upcoming');
 app.innerHTML=`<section class="hero"><div><h1>Tournament Lite</h1><div class="row">${resumable?button('Continue '+esc(resumable.name),'open',resumable.id,true):''}${button('+ Create Tournament','create','',!resumable)}</div></div><div class="hero-art">🏆</div></section><section class="card excel-setup" aria-labelledby="excel-setup-title"><h2 id="excel-setup-title">Set up with Excel</h2><p>Fill in the sample with your tournament details and teams or players. Upload it to create fixtures in one step.</p><div class="row">${button('Download Excel sample','excel-sample')}${button('Upload filled Excel','excel-upload','',true)}</div><p id="excel-status" role="status"></p></section>${tournaments.length?`<div class="stats home-stats" role="group" aria-label="Filter tournaments">${['Active','Upcoming','Completed'].map(s=>`<button type="button" class="stat" data-home-filter="${s}" aria-pressed="false"><strong>${tournaments.filter(t=>t.status===s).length}</strong><span>${s} tournaments</span></button>`).join('')}<div class="stat"><strong>${tournaments.reduce((n,t)=>n+t.participants.length,0)}</strong><span>Total participants</span></div></div>`:''}<div class="row between"><h2>Your tournaments</h2><button type="button" data-home-filter="" aria-pressed="true">View all</button></div><div class="grid home-tournaments">${tournaments.map(t=>`<article class="card" data-tournament-status="${esc(t.status)}"><div class="row between"><span>${icons[sports.indexOf(t.sport)]} ${esc(t.sport)}</span><span class="badge">${t.status}</span></div><h2>${esc(t.name)}</h2><p>${esc(t.venue||'Venue to be confirmed')} · ${esc(t.start||'Date to be confirmed')}</p><p>${t.participants.length} ${t.mode.toLowerCase()} entries · ${esc(t.format)}</p>${button('Open tournament →','open',t.id)}</article>`).join('')||'<div class="empty" data-interface-text>No tournaments yet.</div>'}</div><p id="home-filter-empty" class="empty" role="status" hidden></p>`;updateHomeFilter();return;}
 const t=current,completed=t.matches.filter(m=>m.result).length,today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),pending=t.matches.find(m=>!m.result);
 app.innerHTML=`<div class="row between tournament-actions">${readonly?'<span class="badge">Public tournament · Read only</span>':button('← All tournaments','back')}<div class="row">${button('Refresh','refresh')}${!readonly?button('Edit details','details'):''}${button('Print results','print')}</div></div><section class="hero"><div><p class="eyebrow">${esc(t.sport)} / ${esc(t.format)}</p><h1>${esc(t.name)}</h1><p>${esc(t.venue)} ${t.start?'· '+esc(t.start):''} ${t.end?'— '+esc(t.end):''}</p><p>${esc(t.organizer)} · ${t.mode} · <span class="badge">${t.status}</span></p></div>${t.logo?`<img class="logo" src="${esc(t.logo)}" alt="Tournament logo">`:'<div class="hero-art">'+icons[sports.indexOf(t.sport)]+'</div>'}</section><details class="tournament-summary"><summary>Tournament overview</summary><div class="stats"><div class="stat"><strong>${t.participants.length}</strong><span>Participants</span></div><div class="stat"><strong>${pending?pending.round:'—'}</strong><span>Current round</span></div><div class="stat"><strong>${t.matches.filter(m=>m.when.startsWith(today)).length}</strong><span>Matches today · IST</span></div><div class="stat"><strong>${completed}/${t.matches.length}</strong><span>Completed matches (incl. BYEs)</span></div></div></details><nav class="tabs" aria-label="Tournament sections">${['Fixtures','Standings','Bracket','Participants','Rules'].map(x=>`<button data-action="tab" data-id="${x}" aria-selected="${tab===x}">${x}</button>`).join('')}</nav>${t.champion?`<section class="champion"><span class="eyebrow">🏆 TOURNAMENT CHAMPION</span><h2>${esc(name(t.champion))}</h2><p>Runner-up: ${esc(name(t.runnerUp))}</p>${button('Download winner card · PNG','winner')}</section>`:''}<section id="content">${content()}</section>`;
}

function canScore(m){return Boolean(m.a&&m.b&&!m.result);}
function matchCard(m,compact=false){const r=m.result||m.score,summary=r?.bye?'Automatic BYE':r?.games?r.games.map(g=>g.join('–')).join(' / '):r?.a?`${r.a.runs}/${r.a.wickets} (${r.a.overs}) – ${r.b.runs}/${r.b.wickets} (${r.b.overs}) · Target ${r.target}`:r?.outcome||'';return `<article class="match"><div class="row between"><small>${m.group?'Group '+m.group+' · ':''}${m.stage==='knockout'?roundName(m):'Round '+m.round}</small><span class="badge">${r?.bye?'BYE':m.status}</span></div><strong>${esc(m.a?name(m.a):m.sources?'To be decided':'BYE')}${current.sport==='Chess'?' (White)':''}<br><span class="muted">vs</span> ${esc(m.b?name(m.b):m.sources?'To be decided':'BYE')}${current.sport==='Chess'?' (Black)':''}</strong>${summary?`<p>${esc(summary)}<br>${r.winner?'Winner: '+esc(name(r.winner)):m.score?'In progress':'Draw'}</p>`:''}<small>${esc(m.when?.replace('T',' ')||'Time to be assigned')} ${m.when?'IST':''} · ${esc(m.location||'Venue to be assigned')}</small>${!readonly&&!compact?`<div class="row">${m.a&&m.b&&!r?.bye?button(m.result?'Correct result':m.score?'Continue scoring':'Enter result','result',m.id,!m.result):''}${!r?.bye?button('Schedule / status','schedule',m.id):''}</div>`:''}</article>`;}
function roundName(m){const max=Math.max(...current.matches.filter(x=>x.stage==='knockout').map(x=>x.round));return m.round===max?'Final':m.round===max-1?'Semi Final':m.round===max-2?'Quarter Final':'Round '+m.round;}
function requiredEntries(t){
 if(t.format==='Group Stage + Knockout')return t.groupCount*Math.max(2,Math.ceil(t.qualifiers/t.groupCount));
 return t.format==='League + Knockout'?Math.max(2,t.qualifiers):2;
}
function cricketTeamForm(){
 return `<form id="cricket-team-form" class="card">
  <div class="form-grid">${field('Team name','name','','text','required maxlength="120"')}${field('Players (optional, separated by commas)','members','','text','maxlength="500"')}</div>
  <div class="row"><button type="submit" class="primary">Add team</button>${current.participants.length>=requiredEntries(current)?button('Go to fixtures','tab','Fixtures'):''}</div>
  <p role="alert" class="error" hidden></p>
 </form>`;
}
function content(){const t=current,canReset=t.matches.length&&t.matches.every(m=>(!m.result||m.result.bye)&&!m.score&&m.status!=='live');if(tab==='Participants')return `<div class="row between"><h2>${t.mode==='Teams'?'Teams & rosters':t.mode==='Doubles'?'Pairs & players':'Players'}</h2>${!readonly&&!t.matches.length?button('Add / edit participants','participants','',t.sport!=='Cricket'):!readonly&&canReset?button('Reset unplayed fixtures','resetFixtures'):''}</div><p>${t.matches.length?'Entries are locked after fixtures are generated.':'Bulk-add names, assign rosters and seed your favourites. Unseeded entries are shuffled on generation.'}</p>${t.sport==='Cricket'&&!readonly&&!t.matches.length?cricketTeamForm():''}<div class="grid">${t.participants.map(p=>`<article class="card"><span class="badge">${p.seed?'Seed '+p.seed:t.mode}</span><h3>${esc(p.name)}</h3><p>${esc(p.members||'')}</p></article>`).join('')}</div>`;
 if(tab==='Rules')return `<div class="card"><h2>Local rules</h2>${!readonly&&!t.matches.length&&t.format.includes('+')?button('Edit qualification','qualification'):''}<p>${t.sport==='Cricket'?`${t.rules.overs} overs · ${t.rules.wickets} wickets. All-out innings use the full overs quota for NRR. Equal scores are league draws; knockout ties require a tiebreak winner. No rain-adjusted/DLS scoring.`:t.sport==='Chess'?'White is listed first. Knockout draws require a decisive replay.':`Best of ${t.rules.bestOf} · ${t.sport==='Carrom'?'Local board totals; higher score wins each board.':`${t.rules.points} points · win by ${t.rules.winBy} · ${t.rules.cap?'cap '+t.rules.cap:'no cap'}`}`}</p><p>League points: win ${t.rules.win}, draw ${t.rules.draw}, loss ${t.rules.loss}. Ties sort by ${t.sport==='Cricket'?'NRR':'score difference'}, then participant entry order. ${t.format.includes('+')?`${t.qualifiers} entries qualify for knockout.`:''}</p><p>Correcting a knockout winner clears affected later results. A league correction requires rebuilding the knockout stage only if playoff qualification or seeding changes.</p></div>`;
 if(tab==='Standings')return t.format==='Knockout'?'<div class="empty">This is a knockout tournament. Follow progression in the bracket.</div>':Object.entries(t.tables).map(([g,rows])=>`<article class="card"><h2>${g==='All'?'Standings':'Group '+g}</h2><div class="table-wrap"><table><thead><tr><th>#</th><th>Participant</th><th>P</th><th>W</th><th>L</th><th>D</th><th>Points</th><th>${t.sport==='Cricket'?'NRR':'Difference'}</th><th>Status</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(name(r.id))}</td><td>${r.played}</td><td>${r.won}</td><td>${r.lost}</td><td>${r.draw}</td><td><b>${r.points}</b></td><td>${t.sport==='Cricket'?r.nrr.toFixed(3):r.difference}</td><td>${t.qualified?.includes(r.id)?'Qualified':t.champion===r.id?'Champion':'—'}</td></tr>`).join('')}</tbody></table></div></article>`).join('');
 if(tab==='Bracket'){const matches=t.matches.filter(m=>m.stage==='knockout');return matches.length?`<div class="bracket">${[...new Set(matches.map(m=>m.round))].map(r=>`<div class="round"><h3>${roundName(matches.find(m=>m.round===r))}</h3>${matches.filter(m=>m.round===r).map(m=>matchCard(m,true)).join('')}</div>`).join('')}</div>`:'<div class="empty">The knockout bracket appears after league qualification, or after knockout fixtures are generated.</div>';}
 if(!t.matches.length){
  const min=requiredEntries(t);
  const short=t.participants.length<min;
  return `<div class="empty"><h2>${short?'Add entries to start':'Ready to generate fixtures'}</h2><p>${t.participants.length} entries saved. ${short?'Add at least '+min+' for this format.':'Review your entries before generating fixtures. Entries lock once fixtures are created.'}</p>${!readonly?button('Add Players / Teams','participants')+' '+(short?'':button('Generate Fixtures','generate','',true)):'Fixtures have not been generated yet.'}${!readonly&&t.format.includes('+')?button('Edit qualification','qualification'):''}</div>`;
 }
 const matchFilters=[['all','All matches',()=>true],['ready','Ready to score',canScore],['live','Live',m=>m.status==='live'],['upcoming','Upcoming',m=>m.status==='upcoming'],['completed','Completed',m=>m.status==='completed']];
 const matches=t.matches.filter(matchFilters.find(([id])=>id===filter)[2]);
 return `<div class="row between match-toolbar"><h2>Match centre</h2><label>Show matches<select id="filter">${matchFilters.map(([id,label,include])=>`<option value="${id}" ${filter===id?'selected':''}>${label} (${t.matches.filter(include).length})</option>`).join('')}</select></label></div><div class="grid">${matches.map(m=>matchCard(m)).join('')||'<p>No matches in this view. Choose another filter.</p>'}</div>`;
}
function field(label,name,value='',type='text',extra=''){return `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;}
function select(label,name,values,value){return `<label>${label}<select name="${name}" aria-label="${esc(label)}">${values.map(v=>`<option ${v===value?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;}
function modal(title,html,submit){const opener=document.activeElement?.dataset;$('#dialog').innerHTML=`<form><div class="row between dialog-heading"><h2>${title}</h2><button type="button" data-action="close" aria-label="Close">✕</button></div>${html}<div class="error" hidden role="alert"></div><div class="row dialog-actions"><button class="primary" type="submit">Save</button><button type="button" data-action="close">Cancel</button></div></form>`;$('#dialog').showModal();$('#dialog form').addEventListener('invalid',e=>{const details=e.target.closest('details');if(details)details.open=true;},true);$('#dialog form').onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;const btn=e.submitter||e.target.querySelector('[type=submit]');btn.disabled=true;try{await submit(new FormData(e.target));$('#dialog').close();render();if(['result','schedule'].includes(opener?.action)){
 const matchControl=Array.from(document.querySelectorAll('#content [data-action]')).find(button=>button.dataset.action===opener.action&&button.dataset.id===opener.id);
 (matchControl||$('#filter'))?.focus();
 }}catch(err){const el=$('#dialog .error');el.hidden=false;el.textContent=err.message;el.scrollIntoView({block:'nearest'});}finally{busy=false;btn.disabled=false;}};}
async function command(type,input={}){current=await api('/'+current.id,{revision:current.revision,type,input});const index=tournaments.findIndex(t=>t.id===current.id);if(index>=0)tournaments[index]=current;}
function creation(){modal('Create your tournament',`<div class="form-grid">${field('Tournament name','name','','text','required maxlength="120"')}${select('Sport','sport',sports,'Badminton')}${select('Entries','mode',['Singles','Doubles'],'Singles')}${select('Format','format',formats,'Knockout')}${field('Venue','venue')}${field('Expected entries (2–64)','expected',8,'number','min="2" max="64"')}${field('Start date','start','','date')}${field('End date','end','','date')}${field('Organizer name','organizer')}${field('Organizer contact (private)','contact')}<label class="full">Logo (optional, up to 250 KB)<input name="logoFile" type="file" accept="image/png,image/jpeg,image/webp"></label></div><details><summary>Match rules & qualification</summary><p>Defaults are a starting point. Set your club’s rules before creating.</p><div class="form-grid">${select('Best of games / boards','bestOf',['1','3','5','7'],'3')}${field('Points per game','points',21,'number','min="1" max="100"')}${select('Win by','winBy',['1','2'],'2')}${field('Score cap (0 = none)','cap',0,'number','min="0" max="200"')}${field('Cricket overs','overs',10,'number','min="1" max="100"')}${field('Cricket wickets','wickets',10,'number','min="1" max="10"')}${field('League win points','win',2,'number','min="0" max="10" step="0.5"')}${field('Draw points','draw',1,'number','min="0" max="10" step="0.5"')}${field('Loss points','loss',0,'number','min="0" max="10" step="0.5"')}${field('Knockout qualifiers','qualifiers',2,'number','min="2" max="16"')}${field('Number of groups','groupCount',2,'number','min="2" max="8"')}</div></details>`,async f=>{const b=Object.fromEntries(f);b.rules=Object.fromEntries(['bestOf','points','winBy','cap','overs','wickets','win','draw','loss'].filter(k=>b[k]!==undefined).map(k=>[k,b[k]]));const file=f.get('logoFile');delete b.logoFile;if(file.size){if(file.size>250000)throw Error('Logo must be under 250 KB');b.logo=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});}current=await api('',b);tournaments.push(current);tab='Participants';tournamentRoute(true);});$('#dialog [name=sport]').onchange=e=>{const sport=e.target.value,mode=$('#dialog [name=mode]');mode.innerHTML=(sport==='Cricket'?['Teams']:sport==='Chess'?['Singles']:['Singles','Doubles']).map(x=>`<option>${x}</option>`).join('');$('#dialog [name=points]').value=sport==='Table Tennis'||sport==='Pickleball'?11:21;$('#dialog [name=win]').value=sport==='Chess'?1:2;$('#dialog [name=draw]').value=sport==='Chess'?.5:1;creationFields();};$('#dialog [name=format]').onchange=creationFields;creationFields();}
function creationFields(){
 const sport=$('#dialog [name=sport]').value,format=$('#dialog [name=format]').value;
 const active=new Set([...(sport==='Cricket'?['overs','wickets']:sport==='Chess'?[]:sport==='Carrom'?['bestOf']:['bestOf','points','winBy','cap']),...(format!=='Knockout'?['win','draw','loss']:[]),...(format.includes('+')?['qualifiers']:[]),...(format==='Group Stage + Knockout'?['groupCount']:[])]);
 for(const key of ['bestOf','points','winBy','cap','overs','wickets','win','draw','loss','qualifiers','groupCount']){const input=$('#dialog [name='+key+']');input.disabled=!active.has(key);input.closest('label').hidden=input.disabled;}
}
function participants(){
 const mode=current.mode,roster=mode!=='Singles',entryName=mode==='Teams'?'Team name':mode==='Doubles'?'Pair name':'Player name';
 const draft=current.participants.map(({name,members,seed})=>({name,members,seed:seed||''}));
 let editing=-1;
 modal('Add players, pairs or teams',`
  <div class="entry-editor">
   <div class="form-grid">${field(entryName,'entryName','','text','maxlength="120"')}${field('Seed (optional)','entrySeed','','number','min="1" max="64" step="1"')}${roster?field(mode==='Doubles'?'Two players, separated by commas':'Roster (optional, separated by commas)','entryMembers','','text','maxlength="500"'):''}</div>
   <button type="button" id="stage-entry">Add entry</button>
  </div>
  <div><p id="entry-count" role="status"></p><ul id="entry-list"></ul></div>
  <details><summary>Paste multiple entries</summary><p>Use one entry per line. Paste names, or use three columns: name, players and seed. Separate columns with tabs or |.</p><label>Participant entries<textarea name="entries" placeholder="Falcons | Aarav, Isha | 1"></textarea></label><button type="button" id="paste-entries">Add pasted entries</button></details>
  ${roster?`<details><summary>Randomly create pairs or teams</summary><label>Individual names<textarea id="pool"></textarea></label>${field('Players per team','teamSize',2,'text','inputmode="numeric"')}<button type="button" id="random-entries">Add random teams / pairs</button></details>`:''}`,
  async()=>{
   stageManual();stagePaste();
   if(roster&&$('#pool').value.trim())stageRandom();
   await command('participants',{participants:draft});
   notice('Participants saved. Open Fixtures to generate matches.');
  }
 );
 const form=$('#dialog form'),fields=form.elements,entryList=$('#entry-list');
 function redraw(){
  $('#entry-count').textContent=`${draft.length} entries added · ${current.expected} expected`;
  entryList.innerHTML=draft.map((entry,index)=>`<li><div><strong>${esc(entry.name)}</strong>${entry.seed?` <small>Seed ${esc(entry.seed)}</small>`:''}${entry.members?`<small>${esc(entry.members)}</small>`:''}</div><div class="row"><button type="button" data-entry-edit="${index}" aria-label="Edit ${esc(entry.name)}">Edit</button><button type="button" data-entry-remove="${index}" aria-label="Remove ${esc(entry.name)}">Remove</button></div></li>`).join('');
 }
 function clearEditor(){
  editing=-1;fields.entryName.value='';fields.entrySeed.value='';
  if(roster)fields.entryMembers.value='';
  $('#stage-entry').textContent='Add entry';
 }
 function stageManual(){
  const name=fields.entryName.value.trim(),seed=fields.entrySeed.value,members=fields.entryMembers?.value.trim()||'';
  if(!name&&!seed&&!members)return;
  if(!name)throw Error('Enter a name for this entry.');
  const entry={name,seed,members};
  if(editing<0)appendEntries([entry]);else draft[editing]=entry;
  clearEditor();redraw();
 }
 function stagePaste(){
  const rows=fields.entries.value.split(/\r?\n/).flatMap((line,index)=>{
   if(!line.trim())return [];
   const columns=line.split(line.includes('\t')?'\t':'|').map(value=>value.trim());
   if(columns.length>3)throw Error('Line '+(index+1)+' has more than three columns. Use name, players and seed.');
   const [name,members='',seed='']=columns;
   if(!name)throw Error('Enter a name on line '+(index+1)+'.');
   return [{name,members,seed}];
  });
  if(!rows.length)return;
  appendEntries(rows);fields.entries.value='';fields.entries.closest('details').open=false;redraw();
 }
 function appendEntries(entries){
  if(draft.length+entries.length>64)throw Error('A tournament can have up to 64 entries.');
  draft.push(...entries);
 }
 function act(callback){
  const error=form.querySelector('.error');error.hidden=true;
  try{callback();}catch(e){error.hidden=false;error.textContent=e.message;error.scrollIntoView({block:'nearest'});}
 }
 $('#stage-entry').onclick=()=>act(()=>{stageManual();fields.entryName.focus();});
 $('#paste-entries').onclick=()=>act(stagePaste);
 entryList.onclick=event=>{
  const edit=event.target.closest('[data-entry-edit]'),remove=event.target.closest('[data-entry-remove]');
  if(edit)act(()=>{
   const entry=draft[+edit.dataset.entryEdit];
   if(fields.entryName.value.trim()||fields.entrySeed.value||fields.entryMembers?.value.trim())throw Error('Add or save the entry you are editing first.');
   editing=+edit.dataset.entryEdit;fields.entryName.value=entry.name;fields.entrySeed.value=entry.seed;
   if(roster)fields.entryMembers.value=entry.members;
   $('#stage-entry').textContent='Save entry';fields.entryName.focus();
  });
  if(remove){
   const index=+remove.dataset.entryRemove;
   if(editing===index)clearEditor();else if(editing>index)editing--;
   draft.splice(index,1);redraw();fields.entryName.focus();
  }
 };
 function stageRandom(){
  const pool=$('#pool'),list=pool.value.split(/\r?\n/).map(name=>name.trim()).filter(Boolean),size=Number(fields.teamSize.value);
  if(!Number.isInteger(size)||size<2||size>20||list.length<2||list.length%size)throw Error('Enter a whole number of teams with 2–20 players each.');
  if(mode==='Doubles'&&size!==2)throw Error('Doubles pairs need exactly two players.');
  for(let n=list.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[list[n],list[j]]=[list[j],list[n]];}
  const used=new Set(draft.map(entry=>entry.name.toLowerCase())),prefix=mode==='Doubles'?'Pair':'Team';
  const teams=[];
  let number=1;
  for(let offset=0;offset<list.length;offset+=size){
   while(used.has((prefix+' '+number).toLowerCase()))number++;
   teams.push({name:prefix+' '+number++,members:list.slice(offset,offset+size).join(', '),seed:''});
  }
  appendEntries(teams);
  pool.value='';pool.closest('details').open=false;redraw();
 }
 if(roster)$('#random-entries').onclick=()=>act(stageRandom);
 redraw();
}
function selectLabels(label,field,choices,value){
 return `<label>${label}<select name="${field}" aria-label="${esc(label)}">${choices.map(([id,text])=>`<option value="${id}" ${value===id?'selected':''}>${esc(text)}</option>`).join('')}</select></label>`;
}
function result(id){const m=current.matches.find(x=>x.id===id),r=m.result||m.score||{};const teamOptions=[['a',name(m.a)],['b',name(m.b)]];
 let html=`<p>${esc(name(m.a))} vs ${esc(name(m.b))}</p>`;if(current.sport==='Chess')html+=select('Chess result (first player is White)','outcome',['white','black','draw'],r.outcome||'white');else if(current.sport==='Cricket'){html+='<div class="form-grid">';for(const side of ['a','b'])html+=`<div><h3>${esc(name(m[side]))}</h3>${field('Runs',side+'Runs',r[side]?.runs??'','number','required min="0" max="2000"')}${field('Wickets',side+'Wickets',r[side]?.wickets??0,'number',`required min="0" max="${current.rules.wickets}"`)}${field('Overs (e.g. 4.3)',side+'Overs',r[side]?.overs??'','text','required')}</div>`;html+='</div>'+selectLabels('Batting first','battingFirst',teamOptions,r.battingFirst||'a')+(m.stage==='knockout'?selectLabels('Tiebreak winner (if scores are tied)','tieWinner',[['','Choose the winner'],...teamOptions],r.tieWinner||(r.a?.runs===r.b?.runs?(r.winner===m.a?'a':r.winner===m.b?'b':''):'')):'');}else{html+=`<p>Best of ${current.rules.bestOf}. Save after any game or during the current game. The match completes and advances automatically when a player wins the series. Leave unused games blank. ${current.sport==='Carrom'?'Enter board totals.':`${current.rules.points} points, win by ${current.rules.winBy}.`}</p><div class="games"><span>Game</span><span>${esc(name(m.a))}</span><span>${esc(name(m.b))}</span>`;for(let n=0;n<current.rules.bestOf;n++)html+=`<span>${n+1}</span><input aria-label="Game ${n+1} first score" name="a${n}" type="number" min="0" max="999" value="${r.games?.[n]?.[0]??''}"><input aria-label="Game ${n+1} second score" name="b${n}" type="number" min="0" max="999" value="${r.games?.[n]?.[1]??''}">`;html+='</div>';}
 if(m.stage==='league'&&current.matches.some(x=>x.stage==='knockout'))html+='<label><input type="checkbox" name="confirmReset"> Rebuild the knockout stage if this result changes qualification or seeding.</label>';else if(r.winner)html+='<p>Changing the winner clears results in affected later rounds.</p>';
 modal(r.winner?'Correct result':'Enter result',html,async f=>{const b={id,confirmReset:f.has('confirmReset')};if(current.sport==='Chess')b.outcome=f.get('outcome');else if(current.sport==='Cricket'){for(const side of ['a','b'])b[side]={runs:f.get(side+'Runs'),wickets:f.get(side+'Wickets'),overs:f.get(side+'Overs')};b.battingFirst=f.get('battingFirst');b.tieWinner=f.get('tieWinner');}else{b.games=[];let blank=false;for(let n=0;n<current.rules.bestOf;n++){const a=f.get('a'+n),v=f.get('b'+n);if(a===''&&v===''){blank=true;continue;}if(blank||a===''||v==='')throw Error('Enter both scores in consecutive games');b.games.push([a,v]);}}await command('score',b);notice(current.matches.find(x=>x.id===id)?.result?'Result saved. Standings and progression updated.':'Score saved. Continue scoring when ready.');});}
function details(){modal('Edit tournament details',`<p>Existing match venues and times stay as scheduled. Update individual matches through Schedule / status.</p><div class="form-grid">${field('Tournament name','name',current.name,'text','required maxlength="120"')}${field('Venue','venue',current.venue)}${field('Start date','start',current.start,'date')}${field('End date','end',current.end,'date')}${field('Organizer name','organizer',current.organizer)}${field('Organizer contact (private)','contact',current.contact)}</div>`,async f=>{await command('details',Object.fromEntries(f));notice('Tournament details saved.');});}
function qualification(){modal('Edit qualification',`<p>Set the total number of entries that advance to knockout. For groups, use the same number of qualifiers per group.</p>${field('Knockout qualifiers','qualifiers',current.qualifiers,'number','required min="2" max="16"')}${current.format==='Group Stage + Knockout'?field('Number of groups','groupCount',current.groupCount,'number','required min="2" max="8"'):''}`,async f=>{await command('qualification',Object.fromEntries(f));tab='Fixtures';tournamentRoute(true);notice('Qualification saved. You can now generate fixtures.');});}
function schedule(id){const m=current.matches.find(x=>x.id===id);modal('Match timing & venue',`<p>All match times are in India Standard Time.</p>${field('Date and time · IST','when',m.when,'datetime-local')}${field('Court / table / ground','location',m.location)}${field('Estimated duration (minutes)','duration',m.duration||60,'number','required min="5" max="480"')}<button type="button" id="suggest-slot">Find next free slot</button>${select('Match status','status',['upcoming','live'],m.status==='live'?'live':'upcoming')}`,f=>command('schedule',{id,...Object.fromEntries(f)}));$('#suggest-slot').onclick=()=>{try{const form=$('#dialog form'),values=new FormData(form);form.elements.when.value=TournamentSchedule.suggest(current.matches,m,values.get('when'),values.get('location'),Number(values.get('duration')),current.participants);}catch(error){const alert=$('#dialog .error');alert.hidden=false;alert.textContent=error.message;}};}
function winner(){TournamentCard.download({champion:name(current.champion),runnerUp:name(current.runnerUp),tournament:current.name,sport:current.sport,date:current.end||current.start||new Date().toLocaleDateString('en-IN')});}
function excelStatus(message){
 const status=$('#excel-status');
 if(status)status.textContent=message;
}
async function excelSample(button){
 button.disabled=true;
 excelStatus('Preparing Excel sample…');
 try{
  const {downloadSample}=await import('./spreadsheet.mjs');
  await downloadSample(sports,formats);
  excelStatus('');
 }catch(error){excelStatus(error.message);}
 finally{button.disabled=false;}
}
$('#tournament-excel').onchange=async event=>{
 const input=event.currentTarget,file=input.files[0];
 if(!file)return;
 const button=$('[data-action=excel-upload]');
 input.value='';
 if(busy)return;
 busy=true;if(button)button.disabled=true;
 excelStatus('Checking workbook and generating fixtures…');
 try{
  const {readSetup}=await import('./spreadsheet.mjs');
  const {details,participants}=await readSetup(file,sports,formats);
  current=TournamentLocal.createFromSetup(details,participants);
  tournaments.push(current);tab='Fixtures';filter='all';tournamentRoute(true);render();
  notice('Tournament and fixtures created from Excel.');
 }catch(error){excelStatus(error.message);}
 finally{busy=false;if(button)button.disabled=false;}
};
document.addEventListener('click',async e=>{const btn=e.target.closest('[data-action]');if(!btn)return;const {action,id}=btn.dataset;try{if(action==='resetFixtures'){if(!confirm('Reset fixtures? Match times and venues will be cleared. Your entries will stay saved.'))return;await command('resetFixtures');notice('Fixtures reset. You can now edit entries.');}if(action==='excel-sample')return await excelSample(btn);if(action==='excel-upload')return $('#tournament-excel').click();if(action==='print')return window.print();if(action==='close')return $('#dialog').close();if(action==='create')return creation();if(action==='open'){current=tournaments.find(t=>t.id===id);tab='Fixtures';filter='all';}if(action==='back')current=null;if(action==='tab')tab=id;if(['open','back','tab'].includes(action))tournamentRoute(true);if(action==='refresh')return await load();if(action==='details')return details();if(action==='qualification')return qualification();if(action==='participants')return participants();if(action==='result')return result(id);if(action==='schedule')return schedule(id);if(action==='winner')return winner();if(action==='generate'){if(busy)return;busy=true;btn.disabled=true;try{await command(action,{});notice('Fixtures generated.');}finally{busy=false;btn.disabled=false;}}render();}catch(err){notice(err.message+(action==='generate'&&current?.format.includes('+')?' Open Rules → Edit qualification to adjust groups or qualifiers.':''));}});
document.addEventListener('submit',async event=>{
 const form=event.target;
 if(form.id!=='cricket-team-form')return;
 event.preventDefault();
 if(busy)return;
 busy=true;
 const button=form.querySelector('[type=submit]'),error=form.querySelector('[role=alert]');
 button.disabled=true;error.hidden=true;
 try{
  const input=new FormData(form),name=String(input.get('name')).trim(),members=String(input.get('members')).trim();
  if(!name)throw Error('Enter a team name.');
  await command('participants',{participants:[...current.participants,{name,members}]});
  render();notice(name+' added.');$('#cricket-team-form [name=name]').focus({preventScroll:true});
 }catch(err){error.textContent=err.message;error.hidden=false;}
 finally{busy=false;button.disabled=false;}
});
document.addEventListener('change',e=>{if(e.target.id==='filter'){filter=e.target.value;render();$('#filter')?.focus();}});load();
addEventListener('storage',e=>{if(e.key===TournamentLocal.key)notice('Tournaments changed in another tab. Refresh before saving.');});
