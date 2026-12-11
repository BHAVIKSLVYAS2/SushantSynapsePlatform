const confirmLocalized=message=>window.confirm(window.SynapseLanguage?.text(message)||message);
import {$,init,copy} from '/shared/local-tools.mjs?v=20261016-wins';
import {splitGroup,money} from './engine.mjs?v=20261107-simple';
import {browserDraft} from '/shared/browser-draft.mjs';
import {copyOrShareText,selectCopyText} from '/shared/share-text.mjs';
init();
const uiText=value=>window.SynapseLanguage?.text(value)||value;
const draft=browserDraft('synapse.bill-splitter.draft.v1');
let result=null,example=false,showErrors=false,restoring=false;
const people=()=>[...$('#people').children];
const expenses=()=>[...document.querySelectorAll('.expense-row')];
const nameOf=card=>card.querySelector('[data-name]').value.trim();
const labelOf=card=>nameOf(card)||'Person '+(people().indexOf(card)+1);
function node(tag,className,text){const e=document.createElement(tag);e.className=className;if(text!==undefined)e.textContent=text;return e;}
const overview=node('dl','bill-overview');
const overviewItems=['Total expenses','People','Per person'].map(label=>{
 const item=node('div','bill-overview-item'),term=node('dt','',label),value=node('dd','','—');
 value.setAttribute('data-language-preserve','');item.append(term,value);overview.append(item);return value;
});
const intro=$('.intro'),workspace=$('.workspace');
intro.before(overview);
workspace.after(intro);
intro.append($('#editor > .hint'));
function updateOverview(){
 const [total,count,share]=overviewItems;
 const cards=people();
 total.textContent=result?money(result.total):'—';
 count.textContent=String(cards.length);
 const firstShare=result?.people[0]?.share;
 share.textContent=result?(result.people.every(person=>person.share===firstShare)?money(firstShare):uiText('Varies')):'—';
 cards.forEach((card,index)=>{
  const total=card.querySelector('.person-paid');
  card.querySelector('.remove-person').hidden=cards.length<=2;
  total.hidden=!result;
  total.textContent=result?`${uiText('Total:')} ${money(result.people[index].paid)}`:'';
 });
}
function button(text,action,className=''){const e=node('button',className,text);e.type='button';e.onclick=action;if(className.startsWith('remove-')){e.setAttribute('aria-label',text);e.title=text;e.textContent='';const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d','M6 6l12 12M18 6 6 18');svg.append(path);e.append(svg);}return e;}
function clear(){result=null;$('#settlement-cards').replaceChildren();$('#result').textContent='';$('#copy').disabled=true;$('#share-settlement').disabled=true;$('#share-status').textContent='';$('#copy-text').hidden=true;$('#copy-text').value='';}
function calculate(force=false){
 clear();
 updateOverview();
 const cards=people(),entries=expenses().filter(row=>row.querySelector('[data-title]').value.trim()||row.querySelector('[data-amount]').value.trim());
 $('#settlement').hidden=!entries.length;
 if(!entries.length){$('#status').textContent='Add names and an expense to get started.';return;}
 try{
  result=splitGroup(cards.map(card=>({name:nameOf(card)})),entries.map(row=>({title:row.querySelector('[data-title]').value,amount:row.querySelector('[data-amount]').value,payer:cards.indexOf(row.closest('.person-card')),...(row.shared===null?{}:{members:row.shared.map(id=>cards.findIndex(card=>card.dataset.id===id))})})));
  updateOverview();
  showErrors=true;$('#entered-total').hidden=true;$('#entered-total').textContent=money(result.total);
  if(!result.transfers.length)$('#settlement-cards').append(node('p','settled','Everyone is settled.'));
  for(const t of result.transfers){
   const card=node('article','settlement-card'),from=node('span','',t.from),to=node('span','',t.to);
   from.setAttribute('data-language-preserve','');to.setAttribute('data-language-preserve','');
   card.append(from,document.createTextNode(' '+uiText('pays')+' '),node('strong','',money(t.amount)),document.createTextNode(' '+uiText('to')+' '),to);
   $('#settlement-cards').append(card);
  }
  $('#result').setAttribute('data-language-preserve','');$('#result').textContent=uiText('Total: '+money(result.total))+'\n\n'+result.expenses.map(e=>e.payer+' '+uiText('paid')+' '+money(e.amount)+' - '+e.title+'\n'+uiText('Shared by:')+' '+e.members.join(', ')).join('\n\n')+'\n\n'+result.people.map(p=>p.name+' - '+uiText('paid')+' '+money(p.paid)+' - '+uiText('share')+' '+money(p.share)).join('\n')+'\n\n'+(result.transfers.length?result.transfers.map(t=>t.from+' '+uiText('pays')+' '+t.to+' '+money(t.amount)).join('\n'):uiText('Everyone is settled.'));
  $('#copy').disabled=false;$('#share-settlement').disabled=false;$('#status').textContent='';
 }catch(error){result=null;$('#entered-total').hidden=false;$('#entered-total').textContent='Finish the entries to see the split.';$('#status').textContent=showErrors||force?error.message:'Add everyone\'s name and a valid expense amount.';}
}
function updateSharing(){
 const cards=people();
 for(const row of expenses()){
  const details=row.querySelector('details'),summary=details.querySelector('summary'),list=details.querySelector('.shared-people');
  const focused=[...list.querySelectorAll('input')].indexOf(document.activeElement);
  const text=row.shared===null?'Everyone':row.shared.length?'Shared by '+row.shared.map(id=>labelOf(cards.find(c=>c.dataset.id===id))).join(', '):'Choose who shares';
  summary.textContent=text;summary.setAttribute('aria-label',row.shared===null?'Sharing: Everyone':text);list.replaceChildren();
  const all=node('label','shared-option'),allInput=node('input','');allInput.type='checkbox';allInput.checked=row.shared===null;all.append(allInput,document.createTextNode('Everyone'));list.append(all);
  allInput.onchange=()=>{row.shared=allInput.checked?null:[];changed();updateSharing();};
  for(const card of cards){const label=node('label','shared-option'),input=node('input','');input.type='checkbox';input.checked=row.shared===null||row.shared.includes(card.dataset.id);const name=node('span','',labelOf(card));if(nameOf(card))name.setAttribute('data-language-preserve','');label.append(input,name);list.append(label);input.onchange=()=>{
   const selected=new Set(row.shared===null?cards.map(c=>c.dataset.id):row.shared);if(input.checked)selected.add(card.dataset.id);else selected.delete(card.dataset.id);
   row.shared=[...selected];changed();updateSharing();
  };}
  if(focused>=0)list.querySelectorAll('input')[focused]?.focus({preventScroll:true});
 }
}
function saveDraft(){
 const cards=people(),indices=new Map(cards.map((card,index)=>[card.dataset.id,index]));
 const names=cards.map(card=>card.querySelector('[data-name]').value);
 const entries=expenses().map(row=>({
  payer:indices.get(row.closest('.person-card').dataset.id),
  title:row.querySelector('[data-title]').value,
  amount:row.querySelector('[data-amount]').value,
  members:row.shared?.map(id=>indices.get(id))??null
 }));
 const hasEntries=names.some(name=>name.trim())||entries.some(row=>row.title.trim()||row.amount.trim());
 try{
  draft.write(hasEntries?{version:1,names,entries}:null);
  $('#draft-status').textContent=hasEntries?'Draft saved in this browser.':'';
 }catch(error){
  $('#draft-status').textContent=error.code==='draft-conflict'?error.message:'Could not save the draft. Keep this tab open to retain your entries.';
 }
}
function restoreDraft(){
 try{
  const saved=draft.read();
  if(saved===null)return false;
  const {names,entries}=saved;
  const validText=(value,max)=>typeof value==='string'&&value.length<=max;
  const person=index=>Number.isInteger(index)&&index>=0&&index<names.length;
  if(saved.version!==1||!Array.isArray(names)||names.length<2||names.length>20||!names.every(name=>validText(name,50))||
     !Array.isArray(entries)||entries.length>100||!entries.every(row=>row&&person(row.payer)&&validText(row.title,80)&&validText(row.amount,11)&&
       (row.members===null||Array.isArray(row.members)&&row.members.length<=names.length&&new Set(row.members).size===row.members.length&&row.members.every(person))))throw Error('Invalid draft');
  restoring=true;
  const cards=names.map(name=>addPerson(name,false));
  for(const row of entries)addExpense(cards[row.payer],{...row,members:row.members?.map(index=>cards[index].dataset.id)??null},false);
  restoring=false;
  updateSharing();calculate();
  $('#draft-status').textContent='Draft restored from this browser.';
  return true;
 }catch{
  restoring=false;
  $('#people').replaceChildren();
  $('#draft-status').textContent='Could not open the saved draft.';
  return false;
 }
}
function changed(){example=false;$('#example-notice').hidden=true;calculate();saveDraft();}
function addExpense(card,values={},focus=true){
 if(expenses().length>=100){$('#status').textContent='Add up to 100 expenses.';return;}
 const row=node('div','expense-row');row.shared=values.members??null;
 const titleLabel=node('label','expense-title'),title=node('input','');title.dataset.title='';title.placeholder='e.g. Dinner';title.maxLength=80;title.value=values.title||'';titleLabel.append(node('span','bill-sr-only','What was it for?'),title);
 const amountLabel=node('label','expense-amount'),amount=node('input','');amount.dataset.amount='';amount.inputMode='decimal';amount.maxLength=11;amount.placeholder='0.00';amount.value=values.amount||'';amountLabel.append(node('span','bill-sr-only','Amount (₹)'),amount);
 const details=node('details','sharing');details.append(node('summary','','Everyone'),node('div','shared-people'));
 row.append(titleLabel,amountLabel,details,button('Remove expense',()=>{row.remove();changed();},'remove-expense'));card.querySelector('.person-expenses').append(row);if(!restoring){updateSharing();calculate();}if(focus)title.focus();return row;
}
function addPerson(name='',focus=true){
 if(people().length>=20){$('#status').textContent='Add up to 20 people.';return;}
 const card=node('section','person-card');card.dataset.id=crypto.randomUUID();
 const header=node('div','person-heading'),label=node('label'),input=node('input','');input.dataset.name='';input.maxLength=50;input.placeholder='Person '+(people().length+1);input.value=name;label.append(node('span','bill-sr-only','Name'),input);
 const remove=button('Remove person',()=>{
  if(people().length<=2){$('#status').textContent='Keep at least two people.';return;}
  const entered=[...card.querySelectorAll('.expense-row input')].some(e=>e.type!=='checkbox'&&e.value.trim());
  if(entered&&!confirmLocalized('Remove '+labelOf(card)+' and their expenses?'))return;
  card.remove();for(const row of expenses())if(row.shared!==null)row.shared=row.shared.filter(id=>id!==card.dataset.id);
  changed();updateSharing();$('#add').focus();
 },'remove-person');
 const total=node('span','person-paid');total.hidden=true;
 const avatar=node('span','person-avatar');avatar.setAttribute('aria-hidden','true');
 const entries=node('div','person-entries');entries.id='expenses-'+card.dataset.id;
 const toggle=button('',()=>{
  entries.hidden=!entries.hidden;toggle.setAttribute('aria-expanded',String(!entries.hidden));
 },'toggle-expenses');
 toggle.setAttribute('aria-label','Show or hide expenses');toggle.setAttribute('aria-controls',entries.id);toggle.setAttribute('aria-expanded','true');
 entries.append(node('div','person-expenses'),button('Add expense',()=>{if(addExpense(card))changed();},'add-expense'));
 header.append(avatar,label,total,remove,toggle);card.append(header,entries);
 $('#people').append(card);if(!restoring){updateSharing();calculate();}if(focus)input.focus();return card;
}
$('#editor').addEventListener('input',event=>{if(event.target.type==='checkbox')return;changed();if(event.target.hasAttribute('data-name'))updateSharing();});
$('#editor').onsubmit=event=>{event.preventDefault();calculate(true);if(result)$('#settlement').focus();};
$('#add').onclick=()=>{addPerson();changed();};
$('#copy').onclick=()=>{if(result)copy($('#result').textContent+'\n\nCreated with Sushant Synapse - Bill Splitter\n'+location.origin+'/bill-splitter');};
$('#share-settlement').onclick=async()=>{
 if(!result)return;
 const transfers=result.transfers.length?result.transfers.map(({from,to,amount})=>from+' '+uiText('pays')+' '+to+' '+money(amount)):[uiText('Everyone is settled.')];
 const text=[uiText('Who pays whom'),uiText('Total:')+' '+money(result.total),'',...transfers,'',location.origin+'/bill-splitter'].join('\n');
 const state=await copyOrShareText(text,{title:uiText('Bill Splitter')});
 if(state==='manual'){
  const field=$('#copy-text');field.hidden=false;selectCopyText(field,text);
 }
 $('#share-status').textContent={shared:'Split shared.',copied:'Split copied. Paste it into your group chat.',manual:'Select and copy the split below.',cancelled:''}[state];
};
function reset(sample=false,initial=false){
 const entered=people().some(card=>nameOf(card))||expenses().some(row=>[...row.querySelectorAll('input')].some(input=>input.type!=='checkbox'&&input.value.trim()));
 if(!initial&&!example&&entered&&!confirmLocalized('Replace the current people and expenses?'))return;
 $('#people').replaceChildren();showErrors=false;
 if(sample){const a=addPerson('Aarav',false),b=addPerson('Meera',false);addPerson('Neel',false);addExpense(a,{title:'Dinner',amount:'1200'},false);addExpense(b,{title:'Taxi',amount:'300'},false);}
 else {const a=addPerson('',false);addPerson('',false);addExpense(a,{},false);}
 example=sample;$('#example-notice').hidden=!sample;calculate();
 if(!initial){if(!sample)saveDraft();people()[0].querySelector('[data-name]').focus();}
}
$('#fresh').onclick=()=>reset();$('#example').onclick=()=>reset(true);
window.addEventListener('synapse-language-change',()=>{if(result)calculate();});
if(!restoreDraft())reset(false,true);
