import {panchangSnapshot} from '../../../packages/vedic/panchang.mjs';
import {amantaMonthAtInstant} from '../../../packages/vedic/lunar-calendar.mjs';
import {limbText,term} from './display-text.mjs';
export {mountDailyAlmanac} from './daily-almanac-view.mjs';

function tithiAt(utcInstant, language) {
 const p = panchangSnapshot({timeScale:'UTC',utcInstant,calculationProfileId:'IN_LAHIRI_DEFAULT_V1'});
 return p.nearBoundaryLimbs.includes('tithi') ? null : limbText('tithi',p.limbs.tithi,language);
}

export function upcomingHomeTithis(now, language) {
 const day = 86400000, istOffset = 19800000;
 const todayNoon = Math.floor((now + istOffset) / day) * day - istOffset + day / 2;
 const formatter = new Intl.DateTimeFormat(language, {
  timeZone:'Asia/Kolkata', weekday:'short', day:'numeric', month:'short'
 });
 return Array.from({length:7}, (_, index) => {
  const noon = new Date(todayNoon + (index + 1) * day);
  const utcInstant = noon.toISOString();
  return {date:formatter.format(noon), utcInstant, tithi:tithiAt(utcInstant, language)};
 });
}

// A geocentric instant, not a local sunrise Panchang or festival calendar.
export function homeCalendar(now=Date.now(),language='en'){
 if(!Number.isFinite(now)||!['en','hi','gu'].includes(language))throw new TypeError('Unsupported calendar input.');
 const utcInstant=new Date(now).toISOString();
 const month=amantaMonthAtInstant({utcInstant});
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'numeric'}).formatToParts(now).map(p=>[p.type,p.value]));
 // Chaitra-year Vikram convention: Pausha/Magha/Phalguna (and late
 // Margashirsha) in the Gregorian new year still belong to the prior VS year.
 // An adhika Chaitra year boundary requires regional adjudication.
 const samvat=month.adhika&&month.number===1?null:Number(parts.year)+(Number(parts.month)<=6&&month.number>=9?56:57);
 const locale=({en:'en-IN',hi:'hi-IN',gu:'gu-IN'})[language],date=new Intl.DateTimeFormat(locale,{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now);
 return {date,samvat,month:(month.adhika?({en:'Adhika ',hi:'अधिक ',gu:'અધિક '})[language]:'')+term(month.name,language),
  tithi:tithiAt(utcInstant,language),
  asOf:new Intl.DateTimeFormat(locale,{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).format(now),
  convention:'Chaitra-year Vikram · Amanta · geocentric instant',utcInstant};
}
