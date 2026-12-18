import {drawExportBrand} from '/shared/export-brand.mjs';

const palette={paper:'#faf3e7',ink:'#172b20',muted:'#455648',rule:'#839579',date:'#9d321c',status:'#8a440a',header:'#152b20'};
const sans='"Nirmala UI","Segoe UI",Arial,sans-serif';
const serif='Georgia,"Nirmala UI",serif';
const accent=await(async()=>{
 if(typeof Image==='undefined')return null;
 const image=new Image();
 image.src='/ritual-assist/observance-jali.jpg';
 let timeout;
 try{
  await Promise.race([image.decode(),new Promise((_,reject)=>{timeout=setTimeout(reject,3000);})]);
  return image;
 }catch{return null;}finally{clearTimeout(timeout);}
})();

const copy={
 en:{title:'Upcoming Hindu Dates',eyebrow:'RITUAL ASSIST',planning:'Calculated planning dates',confirm:'Please confirm dates with your family tradition and a regional Panchang.',share:'Upcoming observances',empty:'No confirmed upcoming dates are available for this selection.'},
 hi:{title:'आगामी व्रत एवं तिथियाँ',eyebrow:'रिचुअल असिस्ट',planning:'गणना पर आधारित योजना',confirm:'तारीखें परिवार की परम्परा और क्षेत्रीय पंचांग से पक्की करें।',share:'आगामी अनुष्ठान',empty:'इस चयन में कोई निश्चित आगामी तारीख उपलब्ध नहीं है।'}
};

function wrap(ctx,text,width,locale){
 const lines=[];let line='';
 for(const word of String(text).trim().split(/\s+/)){
  const candidate=line?`${line} ${word}`:word;
  if(ctx.measureText(candidate).width<=width){line=candidate;continue;}
  if(line)lines.push(line);
  line='';
  for(const {segment} of new Intl.Segmenter(locale,{granularity:'grapheme'}).segment(word)){
   if(line&&ctx.measureText(line+segment).width>width){lines.push(line);line='';}
   line+=segment;
  }
 }
 if(line)lines.push(line);
 return lines;
}

export function renderObservanceCard(canvas,events,{month,location,language='en',view='list'}){
 if(!Array.isArray(events)||events.length===0)throw Error(copy[language]?.empty||copy.en.empty);
 if(!['en','hi'].includes(language))throw Error('Unsupported card language.');
 const ctx=canvas.getContext('2d');
 if(!ctx)throw Error('Image card rendering is unavailable in this browser.');
 const width=1080,margin=56,eventX=255,eventWidth=width-eventX-margin;
 const hi=language==='hi',locale=hi?'hi-IN':'en-IN',text=copy[language];
 const dayFormat=new Intl.DateTimeFormat(locale,{day:'numeric',timeZone:'UTC'});
 const weekdayFormat=new Intl.DateTimeFormat(locale,{weekday:'short',timeZone:'UTC'});
 const monthLabel=new Intl.DateTimeFormat(locale,{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-15T12:00:00Z'));
 const title=view==='grid'?(hi?'व्रत कैलेंडर':'Vrat calendar'):text.title;
 const eventFont=`650 48px ${sans}`,contextFont=`500 31px ${sans}`,footerFont=`400 26px ${sans}`;
 const statusLabel=hi?'पुष्टि आवश्यक':'Confirmation required';

 const groups=new Map();
 ctx.font=eventFont;
 for(const event of events){
  if(!groups.has(event.date))groups.set(event.date,[]);
  const lines=wrap(ctx,event.title,eventWidth,locale);
  const status=event.status&&event.status!=='computed'?statusLabel:'';
  groups.get(event.date).push({lines,status,height:lines.length*64+(status?40:0)});
 }
 const days=Array.from(groups,([date,entries])=>{
  const contentHeight=entries.reduce((height,entry)=>height+entry.height,0)+(entries.length-1)*18;
  return {date:new Date(date+'T12:00:00Z'),entries,contentHeight,height:Math.max(156,contentHeight+58)};
 });
 ctx.font=contextFont;
 const context=wrap(ctx,`${location} · ${monthLabel}`,width-margin*2-100,locale);
 const headerHeight=202+37*context.length;
 ctx.font=footerFont;
 const notes=wrap(ctx,text.confirm,width-2*margin,locale);
 const footerY=headerHeight+days.reduce((sum,day)=>sum+day.height,0);
 const height=footerY+109+notes.length*32;

 canvas.width=width;canvas.height=height;
 canvas.dataset.cardRows=String(events.length);canvas.dataset.cardView=view;
 canvas.setAttribute('aria-label',`${location} · ${month} · ${events.map(event=>event.date+' · '+event.title+(event.status&&event.status!=='computed'?' · '+statusLabel:'')).join('; ')}`);
 ctx.fillStyle=palette.paper;ctx.fillRect(0,0,width,height);
 ctx.fillStyle=palette.header;ctx.fillRect(0,0,width,headerHeight);
 if(accent){
  const artWidth=290,scale=Math.max(artWidth/accent.width,headerHeight/accent.height);
  const sw=artWidth/scale,sh=headerHeight/scale;
  ctx.drawImage(accent,(accent.width-sw)/2,(accent.height-sh)/2,sw,sh,width-artWidth,0,artWidth,headerHeight);
  const fade=ctx.createLinearGradient(width-artWidth,0,width-52,0);
  fade.addColorStop(0,palette.header);fade.addColorStop(1,'rgba(21,43,32,.2)');
  ctx.fillStyle=fade;ctx.fillRect(width-artWidth,0,artWidth,headerHeight);
 }
 function label(value,x,y,font,color,maxWidth){
  ctx.font=font;ctx.fillStyle=color;
  if(maxWidth)ctx.fillText(value,x,y,maxWidth);
  else ctx.fillText(value,x,y);
 }
 label(text.eyebrow,margin,50,`650 26px ${sans}`,palette.paper);
 label(title,margin,133,`600 64px ${serif}`,palette.paper,width-margin*2-145);
 context.forEach((line,index)=>label(line,margin,181+index*37,contextFont,palette.paper));

 let y=headerHeight;
 for(const [index,day] of days.entries()){
  if(index){
   ctx.fillStyle=palette.rule;ctx.fillRect(margin,y,width-margin*2,2);
  }
  label(dayFormat.format(day.date),margin,y+94,`600 88px ${serif}`,palette.date,145);
  label(weekdayFormat.format(day.date).toLocaleUpperCase(locale),margin,y+129,`650 26px ${sans}`,palette.ink,145);
  let eventY=y+(day.height-day.contentHeight)/2;
  for(const entry of day.entries){
   for(const line of entry.lines){
    label(line,eventX,eventY+46,eventFont,palette.ink);
    eventY+=64;
   }
   if(entry.status){
    label(entry.status,eventX,eventY+21,`650 30px ${sans}`,palette.status,eventWidth);
    eventY+=40;
   }
   eventY+=18;
  }
  y+=day.height;
 }
 ctx.fillStyle=palette.rule;ctx.fillRect(margin,footerY,width-margin*2,2);
 label(text.planning,margin,footerY+34,`650 24px ${sans}`,palette.muted);
 notes.forEach((line,index)=>label(line,margin,footerY+69+index*32,footerFont,palette.ink));
 drawExportBrand(ctx,{width,height:height-11,ink:palette.ink,size:25});
 return {width,height};
}
