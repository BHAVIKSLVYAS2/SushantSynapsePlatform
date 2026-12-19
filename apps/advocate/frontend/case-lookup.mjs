const labels={
 cnr:'CNR',title:'Matter title',number:'Case number',court:'Court / tribunal',courtCaseType:'Court case type',
 petitioner:'Petitioner',respondent:'Respondent',judge:'Judge',courtroom:'Courtroom',acts:'Acts / sections',
 filingDate:'Filing date',courtStage:'Court stage',stage:'Chambers stage',
 status:'Status',courtHearingDate:'Reported hearing',courtRecordDate:'Provider updated (UTC)'
};

export function mountCaseLookup(panel,form,{lookup,today}){
 const input=panel.querySelector('input');
 const fetchButton=panel.querySelector('[data-fetch-court]');
 const status=panel.querySelector('[role=status]');
 const review=panel.querySelector('[data-court-review]');
 const list=review.querySelector('dl');
 const apply=review.querySelector('button');
 let fields=[],revision=0;

 function clear(){
  revision++;
  review.hidden=true;
  fields=[];
  status.textContent='';
  fetchButton.disabled=false;
 }
 input.addEventListener('input',clear);
 input.addEventListener('keydown',event=>{
  if(event.key==='Enter'){event.preventDefault();if(!fetchButton.disabled)fetchButton.click();}
 });
 form.addEventListener('chambers-case-qr',event=>{
  clear();
  input.value=event.detail;
  panel.open=true;
  fetchButton.focus();
 });
 fetchButton.onclick=async()=>{
  clear();
  const attempt=revision,cnr=input.value.trim().toUpperCase();
  if(!/^[A-Z0-9]{16}$/.test(cnr)){
   status.textContent='Enter a 16-character CNR.';
   input.focus();
   return;
  }
  fetchButton.disabled=true;
  status.textContent='Fetching court details…';
  try{
   const result=await lookup(cnr);
   if(attempt!==revision||!form.isConnected||!form.closest('dialog').open)return;
   fields=Object.entries(labels).filter(([key])=>form.elements.namedItem(key)&&typeof result.fields?.[key]==='string'&&result.fields[key])
    .map(([key,label])=>[key,label,result.fields[key]]);
   list.replaceChildren();
   for(const [,label,value] of fields){
    const term=document.createElement('dt'),definition=document.createElement('dd');
    term.textContent=label;definition.textContent=value;list.append(term,definition);
   }
   const date=result.fields?.courtHearingDate;
   status.textContent=date&&date<today?'The court-reported hearing date has passed. Verify the current listing.':'Review the court details before applying them.';
   review.hidden=false;
   apply.focus({preventScroll:true});
   apply.scrollIntoView({block:'center'});
  }catch(error){
   if(attempt===revision&&form.isConnected)status.textContent=error.message;
  }finally{if(attempt===revision)fetchButton.disabled=false;}
 };
 apply.onclick=()=>{
  for(const [key,,value] of fields)form.elements.namedItem(key).value=value;
  form.elements.cnr.dispatchEvent(new Event('input',{bubbles:true}));
  clear();
  panel.open=false;
  form.querySelector('.case-more-details').open=true;
  form.elements.clientId.focus();
 };
 panel.addEventListener('toggle',()=>{if(!panel.open)clear();});
}
