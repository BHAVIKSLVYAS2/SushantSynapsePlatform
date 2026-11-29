import {downloadWithLink} from '/shared/download.mjs';
import {copyOrShareText, selectCopyText} from '/shared/share-text.mjs';
import {rentalText,propertyTypeKey} from './copy.mjs';
import {mountCare} from '/shared/care-workspace.mjs';
import {dueRows} from '/shared/care-engine.mjs';
import {command,today,paise,money,billTotal,paid,balance,depositBalance,dueDate,active,receipt,validate} from './engine.mjs';
import {read,write,restore} from './storage.mjs';
import {paymentPdf} from './receipt.mjs';
const $=s=>document.querySelector(s),node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
let language=['en','hi','gu'].includes(window.SynapseLanguage?.get?.())?window.SynapseLanguage.get():'en';
const tr=(key,...values)=>rentalText(language,key,...values);
let fieldSerial=0;
let state,busy=false,view='month',selectedMonth=today().slice(0,7),search='',detail=null,historyLimit=50,loadEpoch=0;
const root=$('#workspace'),dialog=$('#editor'),addPropertyButton=$('#add-property'),propertyAction=$('#property-action'),fmtMonth=m=>new Intl.DateTimeFormat(language+'-IN',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(m+'-01T00:00:00Z'));
const fmtDay=value=>new Intl.DateTimeFormat(language+'-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));
const property=t=>state.properties.find(p=>p.id===t.propertyId),tenant=b=>state.tenancies.find(t=>t.id===b.tenancyId),amountInput=n=>(n/100).toFixed(2);
function notice(text){$('#notice').textContent=text;}
function button(label,fn,primary=false){const b=node('button',label,primary?'primary':'');b.type='button';b.onclick=fn;return b;}
function hint(text){return node('p',text,'hint');}
function actions(...items){const box=node('div',undefined,'actions');box.append(...items);return box;}
function heading(text){const h=node('h2',text);h.tabIndex=-1;return h;}
function dl(entries){const d=node('dl');for(const [key,value]of entries)d.append(node('dt',key),node('dd',value));return d;}
function empty(title,text,fn,label=tr('Add property')){
 const box=node('div',undefined,'empty');box.append(node('h2',title));
 if(text)box.append(hint(text));
 if(fn)box.append(button(label,fn,true));
 return box;
}
function route(next,id=null){view=next;detail=id;search='';location.hash=id?`${next}=${id}`:next;render();root.querySelector('h2')?.focus({preventScroll:true});window.scrollTo({top:0});}
function parseRoute(){const [next,id]=location.hash.slice(1).split('=');view=['month','properties','history','backup','tenancy','property','care'].includes(next)?next:'month';detail=/^[a-f0-9-]{36}$/.test(id||'')?id:null;}
function download(blob,name){downloadWithLink(blob,name,30000);}
function field(spec){const wrapper=node('div',undefined,'field'),label=node('label',spec.label),input=node(spec.type==='select'?'select':spec.type==='textarea'?'textarea':'input');input.id='ks-field-'+(++fieldSerial);label.htmlFor=input.id;input.name=spec.name;if(input.tagName==='INPUT')input.type=spec.type||'text';if(spec.options)for(const [value,title]of spec.options)input.append(new Option(title,value));for(const key of ['min','max','step','maxLength','placeholder'])if(spec[key]!==undefined)input[key]=spec[key];input.required=spec.required!==false;input.value=spec.value??spec.options?.[0]?.[0]??'';if(spec.type==='number')input.inputMode='decimal';wrapper.append(label,input);return wrapper;}
const amount=(name,label,value='0.00')=>({name,label,type:'number',min:['maintenance','depositExpected'].includes(name)?0:.01,step:'.01',max:100000000,value});
const dateField=(name='date',label=tr('Date'),value=today())=>({name,label,type:'date',value,max:today(),min:'2000-01-01'});
function edit(title,fields,save,help=''){
 $('#dialog-title').textContent=title;$('#dialog-error').textContent='';const form=node('form');for(const f of fields)form.append(field(f));if(help)form.append(hint(help));const submit=node('button',tr('Save'),'primary');submit.type='submit';form.append(submit);$('#dialog-content').replaceChildren(form);
 form.onsubmit=async e=>{e.preventDefault();if(busy)return;submit.disabled=true;submit.textContent=tr('Saving…');try{await save(Object.fromEntries(new FormData(form)));dialog.close();root.querySelector('h2')?.focus({preventScroll:true});notice(tr('Saved in this browser.'));}catch(error){$('#dialog-error').textContent=language==='en'?error.message:tr('Check the values and dates. Nothing was saved.')+' '+tr(error.message);}finally{submit.disabled=false;submit.textContent=tr('Save');}};
 if(!dialog.open)dialog.showModal();form.querySelector('input,select,textarea')?.focus();
}
async function mutate(action,body){
 if(busy)throw Error('A save is already in progress.');busy=true;root.inert=true;$('#add-property').disabled=true;
 try{let next=command(state,action,body);if(action==='tenancy.add')next=command(next,'bills.ensure',{through:today().slice(0,7)});state=await write(next,state.revision);$('#print-area').replaceChildren();render();}finally{busy=false;root.inert=false;$('#add-property').disabled=false;}
}
function addProperty(){edit(tr('Add a flat, shop or home'),[{name:'name',label:tr('Property name'),maxLength:120,placeholder:tr('e.g. Shanti Heights · Flat 202')},{name:'type',label:tr('Property type'),type:'select',options:[['flat',tr('Flat')],['shop',tr('Shop')],['home',tr('Home')]]},{name:'address',label:tr('Address (optional)'),type:'textarea',maxLength:400,required:false}],b=>mutate('property.add',b));}
function addTenant(p){edit(tr('Add tenant')+' · '+p.name,[{name:'name',label:tr('Tenant name'),maxLength:120},{name:'phone',label:tr('Phone for WhatsApp (optional)'),type:'tel',maxLength:30,required:false},dateField('start',tr('Tenancy starts')),amount('rent',tr('Monthly rent (₹)')),amount('maintenance',tr('Monthly maintenance (₹)')),{name:'dueDay',label:tr('Rent due day of month'),type:'number',min:1,max:31,step:1,value:5},amount('depositExpected',tr('Agreed security deposit (₹)'))],b=>mutate('tenancy.add',{...b,propertyId:p.id,rent:paise(b.rent),maintenance:paise(b.maintenance),depositExpected:paise(b.depositExpected),dueDay:Number(b.dueDay)}),tr('Bills use full calendar-month rent, including the first and last month. Use a dated bill adjustment for agreed part-month reductions. A security deposit is recorded separately when actually received.'));}
function recordPayment(bill){const t=tenant(bill);edit(tr('Record payment')+' · '+t.name,[amount('amount',tr('Amount received (₹)'),amountInput(balance(state,bill))),dateField(),{name:'method',label:tr('Payment method'),type:'select',options:['UPI','Cash','Bank transfer','Cheque','Other'].map(x=>[x,tr(x)])},{name:'reference',label:tr('Transaction reference (optional)'),required:false,maxLength:120}],b=>mutate('payment.add',{...b,billId:bill.id,amount:paise(b.amount)}),tr('For {0} · Balance {1}. Enter money actually received; payments are not verified automatically.',fmtMonth(bill.month),money(balance(state,bill))));}
function adjustBill(bill){edit(tr('Adjust bill')+' · '+fmtMonth(bill.month),[{name:'kind',label:tr('Adjustment type'),type:'select',options:[['add',tr('Add charge (electricity, water, etc.)')],['reduce',tr('Reduce bill (concession or part-month rent)')]]},amount('amount',tr('Adjustment amount (₹)')),{name:'reason',label:tr('Description / reason'),maxLength:240}],b=>mutate('bill.adjust',{billId:bill.id,amount:paise(b.amount)*(b.kind==='reduce'?-1:1),reason:b.reason}),tr('The reason stays in the bill. A reduction cannot take the bill below payments already received.'));}
function depositEntry(t){edit(tr('Security deposit')+' · '+t.name,[{name:'kind',label:tr('Entry type'),type:'select',options:[['received',tr('Deposit received')],['refund',tr('Deposit refunded')],['deduction',tr('Agreed deduction')]]},amount('amount',tr('Amount (₹)')),dateField(),{name:'note',label:tr('Description / reason'),maxLength:240}],b=>mutate('deposit.add',{...b,tenancyId:t.id,amount:paise(b.amount)}),tr('Currently held: {0}. Deposit entries never settle rent automatically.',money(depositBalance(state,t.id))));}
function closeTenancy(t){edit(tr('Record move-out')+' · '+t.name,[dateField('end',tr('Last day of tenancy'))],async b=>{if(!confirm(tr('Close this tenancy? Outstanding rent and deposit records will remain. Unchanged bills after move-out will be removed.')))throw Error(tr('Move-out cancelled.'));await mutate('tenancy.close',{tenancyId:t.id,end:b.end});},tr('Final-month rent remains a full month until you add any agreed reduction. Settle the deposit separately. Backdated move-out removes only later bills without payments or adjustments.'));}
function changeRent(t){const next=new Date(today().slice(0,7)+'-01T00:00:00Z');next.setUTCMonth(next.getUTCMonth()+1);const r=t.rates.at(-1);edit(tr('Schedule rent change'),[{name:'from',label:tr('Effective from month'),type:'month',value:next.toISOString().slice(0,7)},amount('rent',tr('Monthly rent (₹)'),amountInput(r.rent)),amount('maintenance',tr('Monthly maintenance (₹)'),amountInput(r.maintenance))],b=>mutate('rent.change',{...b,tenancyId:t.id,rent:paise(b.rent),maintenance:paise(b.maintenance)}),tr('Applies to future unissued bills. Existing bills and receipts stay unchanged.'));}
function voidPayment(p){edit(tr('Void an incorrect payment'),[{name:'reason',label:tr('Reason for voiding'),maxLength:240}],async b=>{if(!confirm(tr('Void this payment and reopen its balance? Previously shared receipts cannot be recalled.')))throw Error(tr('Voiding cancelled.'));await mutate('payment.void',{paymentId:p.id,reason:b.reason});},tr('The payment remains in the audit trail, marked void.'));}
function propertyExpense(p){edit(tr('Property expense')+' · '+p.name,[amount('amount',tr('Amount paid (₹)')),dateField(),{name:'note',label:tr('Expense description'),maxLength:240}],b=>mutate('expense.add',{...b,propertyId:p.id,amount:paise(b.amount)}),tr('Repairs and other owner expenses do not change the tenant bill. Add a separate bill charge only if agreed.'));}
function showReceipt(p){try{const r=receipt(state,p.id),area=$('#print-area');area.replaceChildren(node('h1',tr('Rent payment receipt')),node('p',r.receiptId,'receipt-id'),dl([[tr('Owner'),r.owner||tr('Property owner')],[tr('Tenant'),r.tenant.name],[tr('Property'),r.property.name],[tr('Address'),r.property.address||'—'],[tr('Rent period'),fmtMonth(r.bill.month)],[tr('Amount received'),money(r.payment.amount)],[tr('Payment date'),r.payment.date],[tr('Method'),r.payment.method],[tr('Reference'),r.payment.reference||tr('Not entered')]]),hint(tr('Acknowledges this payment only. Payment entered by the owner.')));$('#dialog-title').textContent=tr('Payment receipt');$('#dialog-error').textContent='';const content=$('#dialog-content');content.replaceChildren(hint(`${r.tenant.name} · ${r.property.name} · ${fmtMonth(r.bill.month)}`),node('h3',money(r.payment.amount)),hint(tr('This receipt acknowledges the selected payment, including partial payments.')),actions(button(tr('Download PDF'),async()=>{try{await document.fonts.ready;download(paymentPdf(r,language),r.receiptId+'.pdf');}catch(e){$('#dialog-error').textContent=e.message;}},true),button(tr('Print receipt'),()=>window.print())));dialog.showModal();}catch(e){notice(e.message);}}
function reminder(bill){const t=tenant(bill),p=property(t),text=tr('Hello {0}, the rent balance for {1} for {2} is {3}, due {4}. Please share the payment reference once paid. Thank you.',t.name,p.name,fmtMonth(bill.month),money(balance(state,bill)),dueDate(state,bill)),box=field({name:'reminder',label:tr('Reminder message'),type:'textarea',value:text}),digits=t.phone.replace(/\D/g,''),phone=digits.length===10?'91'+digits:digits;
 $('#dialog-title').textContent=tr('Share a rent reminder');$('#dialog-error').textContent='';
 const controls=actions(button(tr('Copy message'),async()=>{
  const outcome=await copyOrShareText(text);
  if(!dialog.open||!box.isConnected)return;
  if(outcome==='copied'){$('#dialog-error').textContent=tr('Message copied.');return;}
  const input=box.querySelector('textarea');
  selectCopyText(input,input.value);$('#dialog-error').textContent=tr('Select and copy the message above.');
 }));
 if(phone.length>=8&&phone.length<=15){const a=node('a',tr('Open WhatsApp draft'));a.href='https://wa.me/'+phone+'?text='+encodeURIComponent(text);a.target='_blank';a.rel='noopener noreferrer';controls.append(a);}$('#dialog-content').replaceChildren(box,controls,hint(tr('Nothing is sent automatically. Review the message before sending.')));dialog.showModal();
}
function searchBox(placeholder){
 const label=node('label',undefined,'search'),input=node('input');
 input.type='search';input.placeholder=placeholder;input.value=search;
 input.oninput=()=>{search=input.value;renderResults();};
 label.append(node('span',placeholder,'sr-only'),input);
 return label;
}
function matches(t){return [t.name,property(t).name].join(' ').toLocaleLowerCase().includes(search.trim().toLocaleLowerCase());}
function billCard(bill,inLedger=false){
 const t=tenant(bill),p=property(t),left=balance(state,bill),received=paid(state,bill.id),due=dueDate(state,bill);
 const card=node('article',undefined,'rent-bill'),head=node('div',undefined,'card-heading');
 const identity=node('div'),figure=node('div',undefined,'bill-figure');
 identity.append(node('h3',inLedger?fmtMonth(bill.month):p.name));
 if(!inLedger)identity.append(node('p',t.name,'bill-context'));
 if(left>0)identity.append(node('p',tr('Due')+' '+fmtDay(due),'bill-context'));
 const status=left===0?'Paid':due<today()?'Overdue':received>0?'Part paid':'Due';
 figure.append(node('span',tr(status),'tag'),node('strong',money(left||received),'amount'));
 head.append(identity,figure);card.append(head);
 const controls=actions();
 if(left>0)controls.append(button(tr('Record payment'),()=>recordPayment(bill),true),button(tr('Reminder'),()=>reminder(bill)));
 const secondary=inLedger?button(tr('Add charge / reduction'),()=>adjustBill(bill)):button(tr('Tenant ledger'),()=>route('tenancy',t.id));
 secondary.classList.add('ledger-action');controls.append(secondary);
 card.append(controls);
 const breakdown=node('details',undefined,'bill-breakdown');
 breakdown.append(node('summary',tr('Bill breakdown')),dl([[tr('Bill total'),money(billTotal(bill))],[tr('Received'),money(received)]]));
 card.append(breakdown);
 return card;
}
function maintenanceSummary(){const rows=dueRows(state.care).filter(r=>r.days<=30);if(!rows.length)return null;const box=node('details'),list=node('ul');box.append(node('summary',tr('{0} property maintenance / warranty reminders',rows.length)));for(const r of rows){const item=state.care.items.find(i=>i.id===r.itemId),p=state.properties.find(p=>p.id===item?.scopeId);if(!p)continue;const li=node('li'),a=node('a',p.name+' / '+r.title+' / '+r.due);a.href='#care='+p.id;li.append(a);list.append(li);}box.append(list);return box;}
function monthView(){
 const toolbar=node('div',undefined,'toolbar'),label=node('label',tr('Rent month')),input=node('input');
 input.type='month';input.value=selectedMonth;input.min='2000-01';input.max=today().slice(0,7);
 input.onchange=()=>{if(input.validity.valid&&input.value){selectedMonth=input.value;render();}};
 label.append(input);toolbar.append(heading(tr('Rent overview')),label);root.append(toolbar);
 const bills=state.bills.filter(b=>b.month===selectedMonth);
 if(bills.length){
  const expected=bills.reduce((n,b)=>n+billTotal(b),0),received=bills.reduce((n,b)=>n+paid(state,b.id),0);
  const stats=node('div',undefined,'stats');
  const figures=[['Pending',expected-received]];
  if(received)figures.push(['Received',received]);
  if(received&&received!==expected)figures.push(['Expected',expected]);
  for(const [name,value]of figures){
   const stat=node('div',undefined,'stat');stat.append(node('span',tr(name)),node('strong',money(value)));stats.append(stat);
  }
  root.append(stats);
 }
 const arrears=state.bills.filter(b=>b.month<selectedMonth).reduce((n,b)=>n+balance(state,b),0);
 if(arrears)root.append(node('p',tr('Earlier unpaid rent: {0}. Open a tenant ledger to settle older months.',money(arrears)),'balance-note'));
 const cards=node('div',undefined,'cards');cards.id='results';
 if(bills.length>1)root.append(searchBox(tr('Property name or tenant')));
 root.append(cards);renderResults();
 const maintenance=maintenanceSummary();if(maintenance)root.append(maintenance);
}
function propertiesView(){
 const toolbar=node('div',undefined,'toolbar');
 toolbar.append(heading(tr('Properties')),addPropertyButton);root.append(toolbar);
 if(state.properties.length>1)root.append(searchBox(tr('Flat, shop, home or tenant')));
 const cards=node('div',undefined,'cards properties');cards.id='results';root.append(cards);renderResults();
}
function historyView(){root.append(heading(tr('History')));if(state.tenancies.length>1)root.append(searchBox(tr('Property or tenant')));const results=node('div');results.id='results';root.append(results);renderResults();}
function renderResults(){const target=$('#results');if(!target)return;target.replaceChildren();
 if(view==='month'){const bills=state.bills.filter(b=>b.month===selectedMonth&&matches(tenant(b))).sort((a,b)=>(balance(state,b)>0?1:0)-(balance(state,a)>0?1:0)||dueDate(state,a).localeCompare(dueDate(state,b)));for(const b of bills)target.append(billCard(b));if(!bills.length){
  if(search){target.append(hint(tr('No matching rent records')));return;}
  const first=!state.properties.length;
  const blank=empty(tr('No rent bills for this month'),first?tr('Add a property and tenant to begin. Monthly bills are prepared through the current month.'):tr('No issued bills yet. Bills begin in the tenancy start month.'),first?null:()=>route('properties'),tr('View properties'));
  if(first)blank.append(addPropertyButton);
  target.append(blank);
 }}
 if(view==='properties'){for(const p of state.properties.filter(p=>[p.name,p.address,active(state,p.id)?.name].join(' ').toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))){const t=active(state,p.id),card=node('article');card.append(node('span',tr(propertyTypeKey(p.type)),'tag'),node('h3',p.name),hint(t?(t.start>today()?tr('Upcoming tenant: '):tr('Tenant: '))+t.name:tr('Vacant · ready for a tenant')));if(t)card.append(dl([[tr('Monthly rent'),money(t.rates.filter(r=>r.from<=today().slice(0,7)).at(-1)?.rent||t.rates[0].rent)],[tr('Deposit held'),money(depositBalance(state,t.id))]]));card.append(actions(button(t?tr('Tenant ledger'):tr('Add tenant'),()=>t?route('tenancy',t.id):addTenant(p),true),button(tr('Property details'),()=>route('property',p.id))));target.append(card);}if(!target.children.length)target.append(empty(tr('No properties found'),search?undefined:tr('Add your first flat, shop or home, then its tenant.')));}
 if(view==='history'){const closed=state.tenancies.filter(t=>t.end&&matches(t));if(closed.length){target.append(node('h3',tr('Previous tenancies')));const cards=node('div',undefined,'cards');for(const t of closed){const c=node('article');c.append(node('h3',t.name),hint(`${property(t).name} · ${t.start} to ${t.end}`),button(tr('Open previous ledger'),()=>route('tenancy',t.id)));cards.append(c);}target.append(cards);}const rows=state.payments.filter(p=>matches(tenant(state.bills.find(b=>b.id===p.billId)))).sort((a,b)=>b.date.localeCompare(a.date));if(rows.length)target.append(node('h3',tr('Payment history')));for(const p of rows.slice(0,historyLimit))target.append(paymentRow(p));if(rows.length>historyLimit)target.append(button(tr('Show more payments'),()=>{historyLimit+=50;renderResults();}));if(!rows.length&&!closed.length)target.append(hint(tr('No payment or move-out history yet.')));}
}
function paymentRow(p,inLedger=false){
 const bill=state.bills.find(b=>b.id===p.billId),t=tenant(bill),card=node('article',undefined,'payment-row');
 const context=inLedger?[]:[property(t).name,fmtMonth(bill.month)];
 card.append(node('h3',inLedger?money(p.amount):money(p.amount)+' · '+t.name,p.voidReason?'void':''),hint([...context,p.date,tr(p.method)].join(' · ')));
 if(p.reference)card.append(hint(tr('Reference: ')+p.reference));
 if(p.voidReason)card.append(hint(tr('Voided: ')+p.voidReason));
 else card.append(actions(button(tr('Receipt PDF / print'),()=>showReceipt(p)),button(tr('Void payment'),()=>voidPayment(p))));
 return card;
}
function tenancyView(){const t=state.tenancies.find(t=>t.id===detail);if(!t){root.append(empty(tr('Tenancy not found'),tr('Choose a tenant from Properties.'),()=>route('properties'),tr('View properties')));return;}const p=property(t);root.append(button(tr('Back to properties'),()=>route('properties')),heading(t.name),hint(`${p.name} · ${tr(propertyTypeKey(p.type))} · ${t.start}${t.end?' to '+t.end:''}`));const bills=state.bills.filter(b=>b.tenancyId===t.id).sort((a,b)=>b.month.localeCompare(a.month)),pending=bills.reduce((n,b)=>n+balance(state,b),0),summary=node('section',undefined,'panel');summary.append(dl([[tr('Unpaid rent'),money(pending)],[tr('Agreed deposit'),money(t.depositExpected)],[tr('Deposit held'),money(depositBalance(state,t.id))]]),actions(button(tr('Record deposit entry'),()=>depositEntry(t))));if(!t.end)summary.append(actions(button(tr('Schedule rent change'),()=>changeRent(t)),button(tr('Record move-out'),()=>closeTenancy(t))));else summary.append(hint(tr('Closed tenancy. Its balances, payments and deposit records remain available.')));root.append(summary);
 const deposits=state.deposits.filter(d=>d.tenancyId===t.id);if(deposits.length){const box=node('details'),list=node('ol',undefined,'audit');box.append(node('summary',tr('Deposit history')));for(const d of deposits)list.append(node('li',`${d.date} · ${tr({received:'Deposit received',refund:'Deposit refunded',deduction:'Agreed deduction'}[d.kind])} · ${money(d.amount)} · ${d.note}`));box.append(list);root.append(box);}
 const rates=node('details'),list=node('ol',undefined,'audit');rates.append(node('summary',tr('Rent terms & changes')));for(const r of t.rates)list.append(node('li',tr('From {0}: rent {1} + maintenance {2}',r.from,money(r.rent),money(r.maintenance))));rates.append(list);root.append(rates,heading(tr('Monthly ledger')),hint(tr('Calendar-month bills. Add an adjustment for electricity, water or an agreed part-month reduction.')));
 for(const bill of bills){const card=billCard(bill,true);if(bill.adjustments.length){const d=node('details'),list=node('ol',undefined,'audit');d.append(node('summary',tr('Bill adjustments')));for(const a of bill.adjustments)list.append(node('li',`${a.date} · ${money(a.amount)} · ${a.reason}`));d.append(list);card.append(d);}const payments=state.payments.filter(p=>p.billId===bill.id);if(payments.length){const d=node('details');d.append(node('summary',tr('Payments · {0}',payments.length)));for(const p of payments)d.append(paymentRow(p,true));card.append(d);}root.append(card);}if(!bills.length)root.append(hint(tr('No issued bills yet. Bills begin in the tenancy start month.')));
}
function careView(){const p=state.properties.find(p=>p.id===detail);if(!p){route('properties');return;}root.append(button(tr('Back to property'),()=>route('property',p.id)));const container=node('div');root.append(container);mountCare(container,{key:'rental-'+p.id,state,language,scopeId:p.id,scopes:state.properties.filter(x=>x.id===p.id),requireScope:true,recordExpense:true,title:p.name+' / '+tr('Maintenance'),save:async(action,b,expected)=>{if(state.revision!==expected)throw Error(tr('Records changed. Reopen this form before saving.'));await mutate(action,b);},notice});}
function propertyView(){const p=state.properties.find(p=>p.id===detail);if(!p){route('properties');return;}root.append(button(tr('Back to properties'),()=>route('properties')),heading(p.name),hint([tr(propertyTypeKey(p.type)),p.address].filter(Boolean).join(' · ')),actions(button(tr('Record owner expense'),()=>propertyExpense(p))));for(const t of state.tenancies.filter(t=>t.propertyId===p.id)){const c=node('article');c.style.marginBlock='14px';c.append(node('h3',t.name),hint(t.end?tr('Moved out {0}',t.end):tr('Current tenancy')),button(tr('Tenant ledger'),()=>route('tenancy',t.id)));root.append(c);}if(!active(state,p.id))root.append(button(tr('Add tenant'),()=>addTenant(p),true));const expenses=state.expenses.filter(e=>e.propertyId===p.id);root.append(actions(button(tr('Equipment & maintenance'),()=>route('care',p.id),true)),hint(tr('{0} maintenance / warranty reminders due within 30 days',dueRows(state.care,undefined,p.id).filter(r=>r.days<=30).length)),heading(tr('Owner expenses')),hint(tr('Total recorded: ')+money(expenses.reduce((n,e)=>n+e.amount,0))));for(const e of [...expenses].reverse())root.append(hint(`${e.date} · ${money(e.amount)} · ${e.note}`));}
function backupView(){root.append(heading(tr('Your records, on this browser')),hint(tr('Anyone using this browser profile can access these records. Clearing site data removes them. There is no account sync; export a backup to keep or transfer your ledger.')));const owner=node('section',undefined,'panel');owner.append(node('h3',tr('Receipt details')),hint(tr('Owner name: ')+(state.owner||tr('Not entered'))),button(tr('Set owner name'),()=>edit(tr('Owner name for receipts'),[{name:'owner',label:tr('Owner name'),value:state.owner,maxLength:120}],b=>mutate('owner',b))));root.append(owner);const backup=node('section',undefined,'panel'),label=node('label',tr('Import a backup')),file=node('input');file.type='file';file.accept='.json,application/json';file.onchange=async()=>{const f=file.files[0];file.value='';if(!f||busy)return;try{if(f.size>20000000)throw Error(tr('Backup exceeds 20 MB.'));const next=validate(JSON.parse(await f.text()));if(!confirm(tr("Replace this browser's rental ledger with {0} properties and {1} tenancies? Export the current backup first.",next.properties.length,next.tenancies.length)))return;busy=true;state=await restore(next,state.revision);render();notice(tr('Backup restored.'));}catch(e){notice(tr('Could not import: ')+e.message);}finally{busy=false;}};label.append(file);backup.append(node('h3',tr('Back up your ledger')),actions(button(tr('Export backup'),()=>download(new Blob([JSON.stringify(state)],{type:'application/json'}),'Kiraya-Saathi-'+today()+'.json'),true),button(tr('Download ledger CSV'),exportCsv)),hint(tr('Backup files contain tenant names, phone numbers and financial records. Import replaces the current rental workspace after confirmation.')),label);root.append(backup,hint(tr('Supports flats, shops and homes. No PG beds, online collections, automatic messages or tax calculations.')));
}
function exportCsv(){const escape=value=>'"'+String(value).replace(/^(\s*[=+@\-]|[\t\r\n])/,"'$&").replaceAll('"','""')+'"',rows=[[tr('Property'),tr('Tenant'),'Month','Billed INR','Received INR','Pending INR']];for(const b of state.bills){const t=tenant(b);rows.push([property(t).name,t.name,b.month,amountInput(billTotal(b)),amountInput(paid(state,b.id)),amountInput(balance(state,b))]);}download(new Blob(['\uFEFF'+rows.map(r=>r.map(escape).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'Kiraya-Saathi-ledger-'+today()+'.csv');}
function render(){if(!state)return;renderLanguage();propertyAction.append(addPropertyButton);root.replaceChildren();root.setAttribute('aria-busy','false');for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===(['tenancy','property','care'].includes(view)?'properties':view)));if(view==='month')monthView();else if(view==='properties')propertiesView();else if(view==='history')historyView();else if(view==='backup')backupView();else if(view==='tenancy')tenancyView();else if(view==='care')careView();else propertyView();}
async function load(){const epoch=++loadEpoch;try{let s=await read();const next=command(s,'bills.ensure',{through:today().slice(0,7)});if(next.bills.length!==s.bills.length)s=await write(next,s.revision);if(epoch!==loadEpoch)return;state=s;render();$('#add-property').disabled=false;}catch(e){notice(e.message);$('#add-property').disabled=true;root.replaceChildren(hint(tr('Your saved records could not be opened. No data was replaced.')));root.setAttribute('aria-busy','false');}}
$('#add-property').disabled=true;$('#add-property').onclick=addProperty;$('#close-editor').onclick=()=>{if(!busy)dialog.close();};dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{if(!busy)route(b.dataset.view);};window.addEventListener('hashchange',()=>{parseRoute();if(state)render();});document.addEventListener('visibilitychange',()=>{if(document.hidden){loadEpoch++;}else if(!busy&&!dialog.open&&!$('#care-dialog')?.open)load();});parseRoute();load();

function renderLanguage(){
 document.querySelector('#main').lang=language;
 for(const n of document.querySelectorAll('[data-rental-copy]'))n.textContent=tr(n.dataset.rentalCopy);
 $('#app-nav').setAttribute('aria-label',tr('Rental workspace'));$('#rental-language').value=language;
}
let deferredLanguage=null;
for(const modal of [dialog])modal.addEventListener('close',()=>{if(deferredLanguage){const next=deferredLanguage;deferredLanguage=null;changeLanguage(next);}});
new MutationObserver(()=>{const care=$('#care-dialog');if(care&&!care.dataset.languageClose){care.dataset.languageClose='true';care.addEventListener('close',()=>{if(deferredLanguage){const next=deferredLanguage;deferredLanguage=null;changeLanguage(next);}});}}).observe($('#main'),{childList:true});
function changeLanguage(next){if(!['en','hi','gu'].includes(next))return;if(busy||dialog.open||$('#care-dialog')?.open){deferredLanguage=next;return;}language=next;notice('');render();}
$('#rental-language').onchange=e=>{changeLanguage(e.target.value);window.SynapseLanguage?.set(language);};
window.addEventListener('synapse-language-change',e=>changeLanguage(e.detail.language));
