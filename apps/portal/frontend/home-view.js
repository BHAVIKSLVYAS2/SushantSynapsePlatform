// Public home presentation preference; app permissions and account settings stay server-owned.
(()=>{'use strict';const key='synapse-home-view';const resolveView=value=>value==='comfort'?'comfort':'compact';let view=resolveView();try{view=resolveView(localStorage.getItem(key));}catch{}document.documentElement.dataset.homeView=view;
 const copy={en:['Home view','Comfort','Compact'],hi:['होम दृश्य','आसान दृश्य','संक्षिप्त'],gu:['હોમ દૃશ્ય','સરળ દૃશ્ય','સંક્ષિપ્ત']};
 const purposes={
 'japseva':['Mantras and daily practice','\u092e\u0902\u0924\u094d\u0930 \u0914\u0930 \u0926\u0948\u0928\u093f\u0915 \u091c\u092a','\u0aae\u0a82\u0aa4\u0acd\u0ab0 \u0a85\u0aa8\u0ac7 \u0aa6\u0ac8\u0aa8\u0abf\u0a95 \u0a9c\u0aaa'],
 'kiraya-saathi':['Rent, deposits and maintenance','\u0915\u093f\u0930\u093e\u092f\u093e, \u091c\u092e\u093e \u0914\u0930 \u0930\u0916\u0930\u0916\u093e\u0935','\u0aad\u0abe\u0aa1\u0ac1\u0a82, \u0aa1\u0abf\u0aaa\u0acb\u0a9d\u0abf\u0a9f \u0a85\u0aa8\u0ac7 \u0a9c\u0abe\u0ab3\u0ab5\u0aa3\u0ac0'],
 'ritual-assist':['Ritual checklists','पूजा की तैयारी','પૂજાની તૈયારી'],
 'moment-studio':['Cards and certificates','कार्ड और प्रमाणपत्र','કાર્ડ અને પ્રમાણપત્ર'],
 'daily-spark':['Puzzles and games','पहेलियाँ और खेल','કોયડા અને રમતો'],
 'decision-wheel':['Pick a random choice','एक विकल्प चुनें','એક વિકલ્પ પસંદ કરો'],
 'qr-maker':['Make QR codes','QR कोड बनाएँ','QR કોડ બનાવો'],
 'photo-resize':['Resize your photos','फ़ोटो का आकार बदलें','ફોટોનું કદ બદલો'],
 'bill-splitter':['Split shared expenses','साझा खर्च बाँटें','સહિયારો ખર્ચ વહેંચો'],
 'timetable-lite':['Plan a timetable','समय-सारणी बनाएँ','સમયપત્રક બનાવો'],
 'team-mixer':['Make random teams','टीमें बनाएँ','ટીમો બનાવો'],
 'focus':['Tasks and focus timer','काम और फोकस टाइमर','કામ અને ફોકસ ટાઇમર'],
 'rozhisab':['Household expense tracker','घर के खर्च का हिसाब','ઘરના ખર્ચનો હિસાબ'],
 'digital-samaj':['Community workspace','समुदाय का कार्यक्षेत्र','સમુદાયનું કાર્યસ્થળ'],
 'advocate':['Chamber workspace','चैंबर का कार्यक्षेत्र','ચેમ્બરનું કાર્યસ્થળ'],
 'tournament-lite':['Manage tournaments','टूर्नामेंट प्रबंधन','ટુર્નામેન્ટ સંચાલન'],
 'batchfee-lite':['Manage class fees','कक्षाओं की फीस','વર્ગોની ફી'],
 'pandit-booking':['Ceremony bookings','पूजा की बुकिंग','પૂજાનું બુકિંગ']};
 function language(){return {en:0,hi:1,gu:2}[window.SynapseLanguage?.get()||document.documentElement.lang]||0;}
 function paint(){
  document.documentElement.dataset.homeView=view;
  const control=document.querySelector('.home-view-switch');
  if(!control)return;
  const labels=copy[Object.keys(copy)[language()]], compact=view==='compact';
  control.setAttribute('aria-label',labels[0]+': '+labels[2]);
  control.setAttribute('aria-checked',String(compact));
  control.querySelector('.home-view-label').textContent=labels[0];
  control.querySelector('.home-view-value').textContent=labels[compact?2:1];
 }
 function mount(){
  const home=document.querySelector('.public-home'),panel=document.querySelector('.platform-settings-panel');
  if(!home||!panel)return;
  if(!panel.querySelector('.home-view-switch')){
   const control=document.createElement('button');
   control.type='button';
   control.className='home-view-switch';
   control.setAttribute('role','switch');
   control.setAttribute('translate','no');
   control.innerHTML='<span class="home-view-label"></span><span class="home-view-value"></span><span class="home-view-track" aria-hidden="true"></span>';
   control.onclick=()=>{
    view=view==='compact'?'comfort':'compact';
    try{localStorage.setItem(key,view);}catch{}
    paint();
   };
   panel.append(control);
  }
  const l=language();
  for(const card of home.querySelectorAll('.compact-app')){const words=purposes[card.dataset.appId];if(!words)continue;let purpose=card.querySelector('.comfort-app-purpose');if(!purpose){purpose=document.createElement('span');purpose.className='comfort-app-purpose';purpose.setAttribute('translate','no');card.append(purpose);}purpose.textContent=words[l];}paint();
 }
 window.SynapseHomeView={get:()=>view,mount};window.addEventListener('synapse-catalogue-change',mount);window.addEventListener('synapse-language-change',mount);window.addEventListener('storage',event=>{if(event.key===key||event.key===null){view=resolveView(event.newValue);paint();}});document.addEventListener('DOMContentLoaded',mount,{once:true});
})();
