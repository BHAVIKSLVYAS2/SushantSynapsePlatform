import {dueRows} from '/shared/care-engine.mjs';
import {mountCare} from '/shared/care-workspace.mjs';
import * as engine from './engine.mjs';
import * as storage from './storage.mjs';
import {text} from './copy.mjs';
import {createNavigation} from '/shared/navigation.mjs';
import {downloadBlob} from '/shared/download.mjs';
const $=s=>document.querySelector(s),escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state,language='en',view='today',selected=engine.today(),month=selected.slice(0,7),query='',busy=false,undoState=null,undoRevision=0,offline='offlinePending',installPrompt,reminderTimer,dialogRevision=0;
const t=key=>text(key,language),cash=n=>engine.money(n,language),uid=()=>crypto.randomUUID(),day=()=>engine.today();
const paths={today:'<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M7 2v4m10-4v4M3 10h18m-14 5 3 3 6-6"/>',calendar:'<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M7 2v4m10-4v4M3 10h18m-13 4h1m6 0h1m-8 4h1m6 0h1"/>',hisab:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 7h6m-6 4h6m-6 4h3"/>',settings:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',milk:'<path d="M9 2h6v4l3 4v11H6V10l3-4V2Zm0 4h6M6 12h12"/>',flower:'<path d="M12 14v8m0-5c-4 0-6-2-6-2m6 4c4 0 6-2 6-2"/><path d="M12 5c-4-7-9 0-5 3-6 1-3 8 2 5 0 6 7 6 7 0 5 3 8-4 2-5 4-3-1-10-6-3Z"/>',news:'<path d="M4 4h14v16H4zM18 7h3v13H4M7 8h7m-7 4h7m-7 4h7"/>',home:'<path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7"/>',water:'<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z"/>',laundry:'<rect x="3" y="2" width="18" height="20" rx="3"/><circle cx="12" cy="14" r="5"/><path d="M7 6h2m5 0h3"/>',car:'<path d="m4 9 2-6h12l2 6M3 9h18v10H3V9Zm3 10v3m12-3v3M6 13h2m8 0h2"/>',tiffin:'<rect x="4" y="7" width="16" height="14" rx="3"/><path d="M9 7V3h6v4M4 14h16m-8-7v14"/>',service:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12h8m-4-4v8"/>'};
paths.homecare=paths.home;
const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.service}</svg>`;
const label=(key,input,hint='')=>`<label>${escape(t(key))}${input}${hint?`<span class="hint">${escape(t(hint))}</span>`:''}</label>`;
const input=(name,value='',type='text',attrs='')=>`<input name="${name}" type="${type}" value="${escape(value)}" ${attrs}>`;
const select=(name,options,value)=>`<select name="${name}">${options.map(([v,k])=>`<option value="${v}" ${String(v)===String(value)?'selected':''}>${escape(t(k))}</option>`).join('')}</select>`;
const action=(name,caption,attrs='')=>`<button type="button" data-action="${name}" ${attrs}>${escape(t(caption))}</button>`;
function notice(message){$('#notice').textContent=message;}
function error(error){const key=/Unlink Home care/.test(error.message)?'deleteLinkedError':/another tab/.test(error.message)?'conflict':/closed|Reopen|reopen/.test(error.message)?'locked':/Future|future/.test(error.message)?'futureError':/completed/.test(error.message)?'noFutureClose':'invalid';return language==='en'?error.message:t(key);}
async function load(){try{state=await storage.read();language=window.SynapseLanguage?.get?.()||state.settings.language||'en';if(!['en','hi','gu'].includes(language))language='en';month=engine.currentMonth(selected,state.settings.cycleDay);restoreRoute(new URL(location.href));}catch(e){$('#workspace').innerHTML=`<section class="empty"><h2>${escape(t('unavailable'))}</h2><p>${escape(t('storageError'))}</p>${action('retry','retry')}</section>`;notice(t('storageError'));}finally{$('#workspace').setAttribute('aria-busy','false');}}
async function change(type,data,{close=false}={}){
 if(busy||!state)return false;busy=true;const previous=state;try{const next=engine.command(state,type,data);await storage.write(next,state.revision);undoState=previous;undoRevision=next.revision;state=next;channel?.postMessage('changed');if(type==='payment'&&view==='hisab')month=engine.currentMonth(data.date,state.settings.cycleDay);if(close)$('#editor').close();render();$('#undo-bar').hidden=false;notice('');return true;}catch(e){if(/another tab/.test(e.message)){state=await storage.read();render();}const message=/Quota|storage|save locally/i.test(e.message)?t('storageError'):error(e);if($('#editor').open)$('#dialog-error').textContent=message;else if($('#care-dialog')?.open)$('#care-error').textContent=message;else notice(message);return false;}finally{busy=false;}}
const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('synapse-rozhisab'):null;
channel?.addEventListener('message',async()=>{if(!state||busy)return;try{const next=await storage.read();if(next.revision!==state.revision){state=next;undoState=null;$('#undo-bar').hidden=true;if(!$('#editor').open&&!$('#care-dialog')?.open)render();else $('#dialog-error').textContent=t('conflict');}}catch{notice(t('storageError'));}});
window.addEventListener('focus',async()=>{if(!state||busy)return;try{const next=await storage.read();if(next.revision!==state.revision){state=next;undoState=null;$('#undo-bar').hidden=true;if(!$('#editor').open&&!$('#care-dialog')?.open)render();}}catch{notice(t('storageError'));}});
const addServiceButton=$('#add-service'),serviceAction=$('#service-action');
const navigation=createNavigation(restoreRoute);
function restoreRoute(url){const next=url.searchParams.get('view');view=['today','calendar','hisab','settings','homecare'].includes(next)?next:'today';if(state)render();}
function navigate(next){const url=new URL(location.href);url.searchParams.set('view',next);navigation.go(url);view=next;query='';render();window.scrollTo({top:0});}
function render(){
 if(!state)return;serviceAction.append(addServiceButton);addServiceButton.textContent=t('add');$('#offline-status').textContent=t(offline);$('#saved-note').textContent=t('saved');$('#undo').textContent=t('undo');
 $('#app-nav').innerHTML=['today','calendar','hisab','homecare','settings'].map(key=>`<a href="?view=${key}" data-view="${key}" ${view===key?'aria-current="page"':''}>${icon(key)}<span>${escape(t(key))}</span></a>`).join('');
 $('#workspace').innerHTML=view==='today'?todayView():view==='calendar'?calendarView():view==='hisab'?hisabView():view==='homecare'?'':settingsView();
 const addSlot=$('[data-add-service-slot]');if(addSlot)addSlot.append(addServiceButton);
 if(view==='homecare')mountCare($('#workspace'),{key:'hisabio',state,language,initialTab:new URL(location.href).searchParams.get('care'),title:t('homecare'),services:state.services.map(s=>({id:s.id,name:s.revisions.at(-1).name})),save:async(action,b,expected)=>{if(state.revision!==expected)throw Error(t('conflict'));if(!await change(action,b))throw Error($('#care-error')?.textContent||$('#notice').textContent||'Could not save care records.');},notice,billHref:id=>'/rozhisab?view=hisab&serviceId='+encodeURIComponent(id)});
 if(view==='today'){const count=dueRows(state.care).filter(r=>r.days<=30).length;if(count)$('#workspace').insertAdjacentHTML('beforeend',`<p class="section-note"><a href="/rozhisab?view=homecare&care=due">${count} - ${escape(t('careDue'))}</a></p>`);}
 const linked=new URL(location.href).searchParams.get('serviceId');if(view==='hisab'&&linked){const card=[...document.querySelectorAll('[data-service-bill]')].find(c=>c.dataset.serviceBill===linked);if(card){card.tabIndex=-1;card.focus({preventScroll:true});card.scrollIntoView({block:'center'});}}
 $('#workspace').setAttribute('aria-busy','false');
}
const selectedPeriod=()=>engine.period(month,state.settings.cycleDay);
const dateLabel=value=>new Intl.DateTimeFormat({en:'en-IN',hi:'hi-IN',gu:'gu-IN'}[language],{day:'numeric',month:'short',year:'numeric'}).format(new Date(...value.split('-').map((n,i)=>Number(n)-(i===1?1:0)),12));
function stats(summary){
 const figures=[[summary.balance<0?'advance':'pending',Math.abs(summary.balance)]];
 if((summary.paid||summary.carry)&&summary.total!==summary.paid)figures.push(['monthTotal',summary.total]);
 if(summary.paid)figures.push(['paid',summary.paid]);
 return `<div class="stats">${figures.map(([key,value])=>`<div class="stat"><span>${escape(t(key))}</span><strong>${escape(cash(value))}</strong></div>`).join('')}</div>`;
}
function empty(){return `<section class="empty first-setup"><h2>${escape(t('emptyTitle'))}</h2><p>${escape(t('emptyBody'))}</p><div data-add-service-slot></div><div class="templates">${['milk','flower','news','home'].map(k=>`<button type="button" data-template="${k}">${icon(k)}${escape(t(k))}</button>`).join('')}</div></section>`;}
function search(){return `<label class="sr-only" for="service-search">${escape(t('search'))}</label><input id="service-search" type="search" placeholder="${escape(t('search'))}" value="${escape(query)}" autocomplete="off">`;}
function serviceRows(d){
 const list=state.services.filter(s=>{const c=engine.configuration(s,d);return c&&c.active&&c.start<=d&&(!c.end||c.end>=d)&&(!query||(c.name+' '+c.vendor).toLocaleLowerCase().includes(query.toLocaleLowerCase()));});
 if(!list.length)return `<p class="empty-day">${escape(t(query?'noMatch':'noScheduled'))}</p>`;
 return `<div class="service-list">${list.map(s=>{const item=engine.delivery(state,s,d),c=item.config,disabled=item.future||item.paused||engine.locked(state,d),name=escape(c.name);return `<article class="service-row row-${item.status}" data-service="${s.id}"><label class="check-target"><span class="sr-only">${name} · ${escape(t('received'))}</span><input data-receipt="${s.id}" type="checkbox" ${item.quantity>0?'checked':''} ${disabled||!item.scheduled?'disabled':''}></label><div><div class="service-title">${icon(c.icon)}<strong>${name}</strong></div><div class="service-meta">${item.status==='delivered'?'':`<span class="status-label">${escape(t(item.status))}</span>`}${escape(c.vendor||'')}</div></div><div class="quantity-controls"><button class="reduce" type="button" data-adjust="-${s.id}" aria-label="${escape(t('minus'))} · ${name}" ${disabled?'disabled':''}>−</button><label class="quantity-label"><span class="sr-only">${escape(t('quantity'))} · ${name}</span><input data-quantity="${s.id}" type="number" inputmode="decimal" min="0" max="9999999" step="0.001" value="${engine.units(item.quantity)}" ${disabled?'disabled':''}></label><button type="button" data-adjust="+${s.id}" aria-label="${escape(t('plus'))} · ${name}" ${disabled?'disabled':''}>+</button><span class="quantity-label">${escape(unitText(c.unit))}</span></div></article>`;}).join('')}</div>`;
}
function unitText(unit){return ['litre','packet','copy','piece','visit','can','meal'].includes(unit)?t(unit):unit;}
function todayShortcuts(summary){
 const amount=summary?.balance;
 const balance=amount===undefined?'':amount===0?t('zero'):t(amount<0?'advance':'pending')+' '+cash(Math.abs(amount));
 return `<div class="today-shortcuts">
  <a class="balance-link" href="?view=hisab" data-action="bills"><span>${escape(t('hisab'))}</span>${balance?`<strong>${escape(balance)}</strong>`:''}</a>
  <button type="button" data-action="calendar" class="calendar-shortcut">${icon('calendar')}${escape(t('calendar'))}</button>
 </div>`;
}
function todayView(){
 selected=day();
 if(!state.services.length)return todayShortcuts()+empty();
 const period=engine.period(engine.currentMonth(selected,state.settings.cycleDay),state.settings.cycleDay);
 const summary=engine.summary(state,period);
 return todayShortcuts(summary)+`<div class="daily-heading"><h2>${escape(t('today'))}</h2><p class="heading-context">${escape(dateLabel(selected))}</p></div>
 <div class="daily-controls">${state.services.length>1?search():''}<div data-add-service-slot></div></div>
 ${serviceRows(selected)}
 <details class="delivery-rules"><summary>${escape(t('deliveryDefaults'))}</summary><p class="hint">${escape(t('assumed'))}</p></details>`;
}
function calendarView(){
 const p=engine.period(month),ds=engine.dates(p.start,p.end),week=new Date(Number(month.slice(0,4)),Number(month.slice(5,7))-1,1,12).getDay();
 const marks={delivered:'✓',absent:'×',extra:'+'};
 const marker=status=>`<span class="calendar-mark ${status}" aria-hidden="true">${marks[status]}</span>`;
 const cells=ds.map(d=>{
  const values=state.services.map(s=>engine.delivery(state,s,d)),statuses=[...new Set(values.map(x=>x.status).filter(s=>['delivered','absent','extra'].includes(s)))];
  // Prioritise exceptions visually; accessible names retain every service status.
  const visible=statuses.filter(s=>s!=='delivered'||statuses.length===1);
  return `<button type="button" class="day${statuses.includes('absent')?' has-absence':''}" data-day="${d}" aria-label="${escape(dateLabel(d)+' · '+(statuses.map(t).join(', ')||t(d>day()?'future':'unscheduled')))}" aria-pressed="${selected===d}" ${d===day()?'aria-current="date"':''}><span>${Number(d.slice(-2))}</span><span class="calendar-marks">${visible.map(marker).join('')}</span></button>`;
 }).join('');
 const calendar=`<section class="calendar"><div class="calendar-grid">${t('weekdayNames').map(w=>`<span class="weekday">${escape(w)}</span>`).join('')}${'<span></span>'.repeat(week)}${cells}</div><div class="legend">${['delivered','absent','extra'].map(s=>`<span>${marker(s)}${escape(t(s))}</span>`).join('')}</div></section>`;
 return `<div class="toolbar month-selector"><button type="button" data-month="-1" aria-label="Previous month">←</button><label><span class="sr-only">${escape(t('calendar'))}</span><input id="month" type="month" value="${month}" min="2000-01" max="2099-12"></label><button type="button" data-month="1" aria-label="Next month">→</button></div><div class="calendar-layout">${calendar}<section><div class="toolbar"><h2>${escape(dateLabel(selected))}</h2></div><p class="hint">${escape(t('notScheduledHelp'))}</p>${serviceRows(selected)}<div class="calendar-actions">${action('bulk','bulk')}${action('pause','pause')}</div></section></div>`;
}
function monthToolbar(){return `<div class="toolbar month-selector"><button type="button" data-month="-1" aria-label="Previous month">←</button><label><span class="sr-only">${escape(t('hisab'))}</span><input id="month" type="month" value="${month}" min="2000-01" max="2099-12"></label><button type="button" data-month="1" aria-label="Next month">→</button></div>`;}
function hisabView(){
 const s=engine.summary(state,selectedPeriod());
 const periodLabel=escape(dateLabel(s.period.start)+' — '+dateLabel(s.period.end));
 const through=s.period.end>day()?'<span>'+escape(t('through')+' '+dateLabel(day()))+'</span>':'';
 return `<h2>${escape(t('hisab'))}</h2>${monthToolbar()}<p class="period-context">${periodLabel}${through}</p>
 ${s.closed?`<p class="section-note">${escape(t('closed'))}</p>`:''}${stats(s)}
 ${s.carry?`<p class="hint">${escape(t('carry'))}: ${escape(cash(s.carry))}</p>`:''}
 <div class="bill-tools"><a href="#payment-history">${escape(t('payments'))}</a>
 <details><summary>${escape(t('billTools'))}</summary><div class="actions">
 ${action('copy','copyBill')}${action('share','shareBill')}${action('print','print')}${action('csv','csv')}
 ${action(s.closed?'reopen':'close',s.closed?'reopen':'closeMonth')}</div><p class="hint">${escape(t('printHelp'))}</p></details></div>
 ${s.bills.length?`<div class="monthly-bill-list">${s.bills.map(billCard).join('')}</div>`:`<p>${escape(t('noBill'))}</p>${state.services.length?action('payment','pay','class="primary"'):''}`}
 ${paymentHistory(s.period)}`;
}
function billCard(b){
 const breakdown=[
  ['monthTotal',cash(b.total)],['paid',cash(b.paid)],['carry',cash(b.carry)],['deductions',cash(b.deductions)],
  ['delivered',b.delivered+' '+t('days')],['absent',b.absent+' '+t('days')],
  ['quantity',engine.units(b.quantity)+' '+unitText(b.unit)],['extra',engine.units(b.extraQuantity)+' '+unitText(b.unit)]
 ];
 return `<article class="bill-card" data-service-bill="${b.serviceId}"><div class="bill-heading"><div><h3>${escape(b.name)}</h3>${b.vendor?`<p class="heading-context">${escape(b.vendor)}</p>`:''}</div><div class="bill-figure"><span>${escape(t(b.balance<0?'advance':'balance'))}</span><strong>${escape(cash(Math.abs(b.balance)))}</strong></div></div>
 <div class="actions">${action('payment','pay',`data-id="${b.serviceId}" class="primary"`)}</div>
 <details class="bill-breakdown"><summary>${escape(t('breakdown'))}</summary><dl class="bill-details">${breakdown.map(([key,value])=>`<div><dt>${escape(t(key))}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
 <p class="hint">${escape(t('rates'))}: ${b.rates.map(cash).map(escape).join(', ')}</p>${dayTable(b)}</details></article>`;
}
function dayTable(b){return `<div class="table-wrap"><table><thead><tr>${['date','received','quantity','rates'].map(k=>`<th>${escape(t(k))}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r=>`<tr><td>${escape(r.date)}</td><td>${escape(t(r.status))}</td><td>${engine.units(r.quantity)}</td><td>${escape(cash(r.rate))}</td></tr>`).join('')}</tbody></table></div>`;}
function paymentHistory(p){const rows=state.payments.filter(x=>x.date>=p.start&&x.date<=p.end).sort((a,b)=>b.date.localeCompare(a.date));return `<section id="payment-history" class="settings-card" tabindex="-1"><h3>${escape(t('payments'))}</h3>${rows.length?rows.map(x=>`<div class="settings-row"><div><strong>${escape(engine.configuration(state.services.find(s=>s.id===x.serviceId),x.date)?.name||'')}</strong><p class="hint">${escape([dateLabel(x.date),t(x.method),x.note].filter(Boolean).join(' · '))}</p></div><div>${escape(cash(x.amount))} ${action('deletePayment','delete',`data-id="${x.id}" ${engine.locked(state,x.date)?'disabled':''}`)}</div></div>`).join(''):`<p class="hint">${escape(t('noPayments'))}</p>`}</section>`;}
function settingsView(){return `<h2>${escape(t('settings'))}</h2><section class="settings-card"><div class="settings-heading"><h3>${escape(t('serviceSettings'))}</h3><div data-add-service-slot></div></div>${state.services.length>1?search():''}${state.services.filter(s=>!query||s.revisions.at(-1).name.toLowerCase().includes(query.toLowerCase())).map(s=>{const c=s.revisions.at(-1);return `<div class="settings-row"><div class="service-title">${icon(c.icon)}<div><strong>${escape(c.name)}</strong><p class="hint">${escape(t(c.active?c.schedule:'paused'))} · ${escape(cash(c.rate))}</p></div></div><div class="actions service-actions">${action('edit','edit',`data-id="${s.id}"`)}${action('deleteService','deleteService',`data-id="${s.id}"`)}</div></div>`;}).join('')}<div class="actions">${action('copyPrevious','copyPrevious')}${action('pause','pause')}</div><p class="hint">${escape(t('inactivity'))}</p></section><section class="settings-card"><form id="preferences">${label('cycle',input('cycleDay',state.settings.cycleDay,'number','min="1" max="28" required'),'cycleHelp')}${label('language',`<select name="language"><option value="en" ${language==='en'?'selected':''}>English</option><option value="hi" ${language==='hi'?'selected':''}>हिन्दी</option><option value="gu" ${language==='gu'?'selected':''}>ગુજરાતી</option></select>`)}<label class="check-label"><input type="checkbox" name="reminder" ${state.settings.reminder?'checked':''}>${escape(t('reminders'))}</label><p class="hint">${escape(t('reminderHelp'))}</p><button class="primary" type="submit">${escape(t('save'))}</button></form></section><section class="settings-card"><p class="hint">${escape(t('privacy'))}</p><div class="actions">${action('install','install',installPrompt?'':'hidden')}</div><p class="hint">${escape(t('salaryHelp'))}</p><details><summary>${escape(t('resetData'))}</summary>${action('reset','resetData')}</details></section>${state.pauses.length?`<section class="settings-card"><h3>${escape(t('pause'))}</h3>${state.pauses.map(p=>`<div class="settings-row"><span>${escape(state.services.find(s=>s.id===p.serviceId)?.revisions.at(-1).name)}<br>${escape(p.from+' — '+p.to)}</span>${action('removePause','removePause',`data-id="${p.id}"`)}</div>`).join('')}</section>`:''}`;}
function dialog(title,html){dialogRevision=state.revision;$('#dialog-title').textContent=t(title);$('#dialog-close').textContent=t('close');$('#dialog-content').innerHTML=html;$('#dialog-error').textContent='';if(!$('#editor').open)$('#editor').showModal();}
const serviceSelect=(value='')=>select('serviceId',state.services.map(s=>[s.id,s.id]),value).replace(/>([^<>]+)<\/option>/g,(m,key)=>'>'+escape(state.services.find(s=>s.id===key)?.revisions.at(-1).name||key)+'</option>');
const templates={milk:{unit:'litre',billing:'quantity'},flower:{unit:'packet',billing:'quantity'},news:{unit:'copy',billing:'quantity'},home:{unit:'visit',billing:'monthly'},water:{unit:'can',billing:'quantity'},laundry:{unit:'piece',billing:'quantity'},car:{unit:'visit',billing:'monthly'},tiffin:{unit:'meal',billing:'quantity'},service:{unit:'unit',billing:'quantity'}};
function serviceForm(serviceId,template='milk',previous=false){
 const s=state.services.find(s=>s.id===serviceId),effective=previous?engine.period(engine.currentMonth(day(),state.settings.cycleDay),state.settings.cycleDay).start:day(),c=s?(previous?engine.configuration(s,engine.shift(effective,-1)):engine.configuration(s,effective))||s.revisions.at(-1):null;
 const v=c?{...c,quantity:engine.units(c.quantity),rate:c.rate/100,deduction:c.deduction/100}:{...templates[template],name:t(template),vendor:'',icon:template,schedule:'daily',quantity:'1',rate:'',start:day(),end:'',active:true,policy:'none',paidLeaves:0,deduction:0,weekdays:[1],monthDay:1};
 dialog(s?'edit':'add',`${!s?`<p class="hint">${escape(t('template'))}</p><div class="templates">${Object.keys(templates).map(k=>`<button type="button" data-template="${k}">${icon(k)}${escape(t(k))}</button>`).join('')}</div>`:''}<form id="service-form" data-id="${s?.id||''}">${label('name',input('name',v.name,'text','required maxlength="80"'))}${label('rate',input('rate',v.rate,'number','min="0" max="9999999.99" step="0.01" required'))}<div class="pair">${label('defaultQuantity',input('quantity',v.quantity,'number','min="0.001" max="9999999" step="0.001" required'))}${label('unit',input('unit',v.unit,'text','required maxlength="24"'))}</div>${label('billing',select('billing',[['quantity','quantityBilling'],['monthly','monthlyBilling']],v.billing))}${label(s?'effective':'start',input(s?'from':'start',s?effective:v.start,'date','required min="2000-01-01" max="2099-12-31"'),'effectiveHelp')}<details><summary>${escape(t('more'))}</summary><div class="form-stack">${label('vendor',input('vendor',v.vendor,'text','maxlength="80"'))}${label('icon',select('icon',engine.icons.map(k=>[k,k]),v.icon))}${label('schedule',select('schedule',['daily','weekly','weekdays','monthly'].map(k=>[k,k]),v.schedule))}<fieldset class="weekdays"><legend>${escape(t('weekdays'))}</legend>${t('weekdayNames').map((name,i)=>`<label><input type="checkbox" name="weekday" value="${i}" ${v.weekdays.includes(i)?'checked':''}>${escape(name)}</label>`).join('')}</fieldset>${label('monthDay',input('monthDay',v.monthDay,'number','min="1" max="31"'),'monthDayHelp')}${s?label('start',input('start',v.start,'date','required')):''}${label('end',input('end',v.end,'date'))}${label('policy',select('policy',[['none','none'],['perVisit','perVisit'],['proportional','proportional']],v.policy))}${label('deduction',input('deduction',v.deduction,'number','min="0" step="0.01"'))}${label('paidLeaves',input('paidLeaves',v.paidLeaves,'number','min="0" max="366"'))}${!s?label('opening',input('opening','0','number','min="0" step="0.01"')):''}<label class="check-label"><input type="checkbox" name="active" ${v.active?'checked':''}>${escape(t('active'))}</label><p class="hint">${escape(t('salaryHelp'))}</p></div></details><button class="primary" type="submit">${escape(t('save'))}</button></form>`);
}
function refreshPaymentContext(form){
 const {serviceId,date}=form.elements;
 const service=state.services.find(item=>item.id===serviceId.value);
 date.min=service.revisions[0].from;
 const period=date.value&&date.validity.valid?engine.period(engine.currentMonth(date.value,state.settings.cycleDay),state.settings.cycleDay):selectedPeriod();
 const bill=engine.summary(state,period).bills.find(item=>item.serviceId===service.id);
 const context=form.querySelector('#payment-context');
 const dates=dateLabel(period.start)+' – '+dateLabel(period.end);
 const figure=bill?(bill.balance===0?t('zero'):t(bill.balance<0?'advance':'pending')+' · '+cash(Math.abs(bill.balance))):'';
 context.textContent=[t('paymentPeriod')+' · '+dates,figure,date.value&&engine.locked(state,date.value)?t('closed'):''].filter(Boolean).join(' / ');
}
function paymentForm(serviceId){
 if(!state.services.length)return notice(t('noBill'));
 const id=serviceId||state.services[0].id,today=day(),period=selectedPeriod();
 const date=today>=period.start&&today<=period.end&&!engine.locked(state,today)?today:'';
 dialog('pay','<form id="payment-form">'+label('chooseService',serviceSelect(id))+
 label('paymentDate',input('date',date,'date','required max="'+today+'" aria-describedby="payment-context"'),'paymentDateHelp')+
 '<p id="payment-context" class="payment-context" role="status"></p>'+
 label('amount',input('amount','','number','required min="0.01" step="0.01"'))+
 label('method',select('method',['cash','upi','other'].map(k=>[k,k]),'cash'))+
 label('note',input('note','','text','maxlength="240"'))+
 '<button class="primary" type="submit">'+escape(t('save'))+'</button></form>');
 const form=$('#payment-form');
 refreshPaymentContext(form);
 form.addEventListener('change',event=>{if(['serviceId','date'].includes(event.target.name))refreshPaymentContext(form);});
}
function rangeForm(mode){if(!state.services.length)return notice(t('noBill'));dialog(mode==='pause'?'pause':'bulk',`<form id="range-form" data-mode="${mode}">${label('chooseService',serviceSelect(state.services[0].id))}<div class="pair">${label('from',input('from',selected,'date','required'))}${label('to',input('to',selected,'date',mode==='pause'?'required':`required max="${day()}"`))}</div>${mode==='pause'?`<p class="hint">${escape(t('pauseHelp'))}</p>`:`<label class="check-label"><input name="reset" type="checkbox">${escape(t('restoreDefaults'))}</label>`}<button class="primary" type="submit">${escape(t('save'))}</button></form>`);}
function report(){const s=engine.summary(state,selectedPeriod());return ['Hisabio · '+t('hisab'),s.period.start+' — '+s.period.end,...s.bills.flatMap(b=>[`${b.name}${b.vendor?' · '+b.vendor:''}`,`${t('delivered')}: ${b.delivered} · ${t('absent')}: ${b.absent}`,`${t('quantity')}: ${engine.units(b.quantity)} ${unitText(b.unit)} · ${t('extra')}: ${engine.units(b.extraQuantity)}`,`${t('rates')}: ${b.rates.map(cash).join(', ')}`,`${t('total')}: ${cash(b.total)} · ${t('deductions')}: ${cash(b.deductions)}`,`${t('carry')}: ${cash(b.carry)} · ${t('paid')}: ${cash(b.paid)} · ${t('balance')}: ${cash(b.balance)}`]),`${t('total')}: ${cash(s.total)} · ${t('paid')}: ${cash(s.paid)} · ${t('balance')}: ${cash(s.balance)}`].join('\n');}
function csv(){const s=engine.summary(state,selectedPeriod()),rows=[['service','vendor','period_start','period_end','quantity','delivered_days','absent_days','extra_quantity','rates_paise','charges_paise','deductions_paise','carry_paise','paid_paise','balance_paise'],...s.bills.map(b=>[b.name,b.vendor,s.period.start,s.period.end,engine.units(b.quantity),b.delivered,b.absent,engine.units(b.extraQuantity),b.rates.join('|'),b.total,b.deductions,b.carry,b.paid,b.balance])];const cell=v=>{let text=String(v);if(/^[=+@\-\t\r]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';};downloadBlob(new Blob(['\uFEFF'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'hisabio-'+month+'.csv');}
async function copyBill(){try{await navigator.clipboard.writeText(report());notice(t('copied'));}catch{dialog('copyFallback',`<label>${escape(t('copyBill'))}<textarea rows="15" readonly>${escape(report())}</textarea></label>`);$('#dialog-content textarea').select();}}
$('#main').addEventListener('click',async event=>{
 const nav=event.target.closest('[data-view]');if(nav){event.preventDefault();navigate(nav.dataset.view);return;}
 const template=event.target.closest('[data-template]');if(template){serviceForm(null,template.dataset.template);return;}
 const dateButton=event.target.closest('[data-day]');if(dateButton){selected=dateButton.dataset.day;render();return;}
 const monthButton=event.target.closest('[data-month]');if(monthButton){month=engine.monthShift(month,Number(monthButton.dataset.month));selected=month+'-01';render();return;}
 const adjust=event.target.closest('[data-adjust]');if(adjust){const s=state.services.find(s=>s.id===adjust.dataset.adjust.slice(1)),d=engine.delivery(state,s,selected);await change('attendance',{serviceId:s.id,from:selected,quantity:engine.units(Math.max(0,d.quantity+(adjust.dataset.adjust[0]==='+'?1:-1)*d.config.quantity))});return;}
 const button=event.target.closest('[data-action]');if(!button)return;const a=button.dataset.action,key=button.dataset.id;
 if(a==='bills'){event.preventDefault();month=engine.currentMonth(day(),state.settings.cycleDay);navigate('hisab');}else if(a==='calendar'){month=day().slice(0,7);selected=day();navigate('calendar');}else if(a==='add')serviceForm();else if(a==='retry')load();else if(a==='edit')serviceForm(key);else if(a==='payment')paymentForm(key);else if(a==='pause'||a==='bulk')rangeForm(a);
 else if(a==='copyPrevious'){if(!state.services.length)return notice(t('noBill'));dialog('copyPrevious',`<p class="hint">${escape(t('copyPreviousHelp'))}</p>${state.services.map(s=>action('previousService','edit',`data-id="${s.id}"`)+`<span>${escape(s.revisions.at(-1).name)}</span>`).join('<br>')}`);}else if(a==='previousService')serviceForm(key,'milk',true);
 else if(a==='deleteService'){const service=state.services.find(s=>s.id===key);if(service&&confirm(t('deleteServiceConfirm')+'\n\n'+service.revisions.at(-1).name))await change('removeService',{id:key});}
 else if(a==='removePause')await change('removePause',{id:key});else if(a==='deletePayment'){if(confirm(t('deletePayment')))await change('removePayment',{id:key});}
 else if(a==='close'||a==='reopen'){if(confirm(t(a==='close'?'closeConfirm':'reopenConfirm')))await change(a,{month});}
 else if(a==='csv')csv();else if(a==='copy')copyBill();
 else if(a==='share'){try{if(navigator.share)await navigator.share({title:'Hisabio',text:report()});else await copyBill();}catch(e){if(e.name!=='AbortError')await copyBill();}}
 else if(a==='print'){const s=engine.summary(state,selectedPeriod());$('#print-area').innerHTML=`<h1>Hisabio</h1><p>${escape(s.period.start+' — '+s.period.end)}</p><pre>${escape(report())}</pre>${s.bills.map(b=>`<h2>${escape(b.name)}</h2>${dayTable(b)}`).join('')}`;window.print();}
 else if(a==='install'&&installPrompt){await installPrompt.prompt();installPrompt=null;render();}
 else if(a==='reset'&&confirm(t('resetConfirm'))){try{const previous=state;state=await storage.replace(engine.emptyState(),state.revision);undoState=previous;undoRevision=state.revision;channel?.postMessage('changed');render();$('#undo-bar').hidden=false;}catch(e){notice(error(e));}}
});
$('#main').addEventListener('input',event=>{if(event.target.id==='service-search'){query=event.target.value;const selection=event.target.selectionStart;render();const el=$('#service-search');el.focus();try{el.setSelectionRange(selection,selection);}catch{}}});
$('#main').addEventListener('change',async event=>{
 const el=event.target;if(el.matches('[data-receipt]')){const s=state.services.find(s=>s.id===el.dataset.receipt),c=engine.configuration(s,selected);await change('attendance',{serviceId:s.id,from:selected,quantity:el.checked?engine.units(c.quantity):'0'});}
 if(el.matches('[data-quantity]')){const previous=engine.delivery(state,state.services.find(s=>s.id===el.dataset.quantity),selected).quantity;const ok=await change('attendance',{serviceId:el.dataset.quantity,from:selected,quantity:el.value});if(!ok)el.value=engine.units(previous);}
 if(el.id==='month'&&el.value){try{engine.period(el.value);month=el.value;selected=month+'-01';render();}catch(e){notice(error(e));}}
});
$('#main').addEventListener('submit',async event=>{
 const form=event.target;if(!form.matches('#service-form,#payment-form,#range-form,#preferences'))return;event.preventDefault();if(form.closest('dialog')&&state.revision!==dialogRevision){$('#dialog-error').textContent=t('conflict');return;}const data=Object.fromEntries(new FormData(form));
 if(form.id==='service-form'){const serviceId=form.dataset.id;data.weekdays=[...form.querySelectorAll('[name=weekday]:checked')].map(e=>Number(e.value));data.active=form.elements.active.checked;await change('service',{id:serviceId||undefined,newId:uid(),from:serviceId?data.from:data.start,opening:data.opening,config:data},{close:true});}
 else if(form.id==='payment-form'){if(await change('payment',{...data,id:uid()},{close:true}))$('#payment-history')?.focus();}
 else if(form.id==='range-form')await change(form.dataset.mode==='pause'?'pause':'attendance',{...data,id:uid(),quantity:'0',reset:form.elements.reset?.checked,scheduledOnly:true},{close:true});
 else{const ok=await change('settings',{...data,reminder:form.elements.reminder.checked});if(ok){language=data.language;window.SynapseLanguage?.set(language);render();configureReminder(true);}}
});
$('#workspace').addEventListener('keydown',event=>{const b=event.target.closest('[data-day]');if(!b||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;event.preventDefault();selected=engine.shift(b.dataset.day,{ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[event.key]);month=selected.slice(0,7);render();$(`[data-day="${selected}"]`)?.focus();});
$('#add-service').onclick=()=>{if(state)serviceForm();};$('#dialog-close').onclick=()=>$('#editor').close();$('#undo').onclick=async()=>{if(!undoState||busy)return;busy=true;try{state=await storage.replace(undoState,undoRevision);undoState=null;channel?.postMessage('changed');render();$('#undo-bar').hidden=true;}catch(e){notice(error(e));}finally{busy=false;}};
window.addEventListener('synapse-language-change',event=>{language=event.detail.language;if(!['en','hi','gu'].includes(language))language='en';if(!$('#editor').open&&!$('#care-dialog')?.open)render();});
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;if(state&&view==='settings')render();});
async function configureReminder(request=false){clearInterval(reminderTimer);if(!state?.settings.reminder||!('Notification'in window))return;if(request&&Notification.permission==='default')await Notification.requestPermission();let notified='';reminderTimer=setInterval(()=>{if(Notification.permission==='granted'&&document.visibilityState==='visible'&&new Date().getHours()>=19&&notified!==day()){new Notification('Hisabio',{body:t('reminderBody')});notified=day();}},60000);}
async function prepareOffline(){if(!('serviceWorker'in navigator))return;try{const url=new URL('rozhisab-sw.js',location.origin+'/');await navigator.serviceWorker.register(url,{scope:'/rozhisab'});const registration=await navigator.serviceWorker.ready;if(registration.active)offline='offlineReady';else offline='offlinePending';}catch{offline='offlineFailed';}if(state)$('#offline-status').textContent=t(offline);}
await load();configureReminder();prepareOffline();
