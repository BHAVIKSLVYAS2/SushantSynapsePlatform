import {drawWatermark} from './branding.mjs';
import {renderBirthday} from './birthday-card.mjs';
﻿export const occasions={
 condolence:{name:'Sympathy message',en:{title:'With heartfelt sympathy',message:'There are no perfect words for a loss like this. Thinking of you and your family, and wishing you care and support in the days ahead.'},hi:{title:'हार्दिक संवेदनाएँ',message:'इस कठिन समय में हमारी संवेदनाएँ आपके और आपके परिवार के साथ हैं। आने वाले दिनों में आपको अपनों का सहारा और स्नेह मिले।'}},
 remembrance:{name:'Memorial / tribute',en:{title:'Forever in our memories',message:'Remembering a life that touched ours with kindness. The stories we shared and the love we carry will stay with us.'},hi:{title:'स्मृतियों में हमेशा',message:'स्नेह और दया से हमारे जीवन को छूने वाले अपने प्रियजन को याद करते हुए। उनकी यादें और प्यार हमेशा हमारे साथ रहेंगे।'}},
 congratulations:{name:'Congratulations',en:{title:'A moment worth celebrating',message:'Your hard work, patience and courage brought you here. Congratulations on this wonderful milestone!'},hi:{title:'आपकी सफलता पर बधाई!',message:'आपकी मेहनत, धैर्य और हिम्मत रंग लाई। इस खास उपलब्धि पर हार्दिक बधाई!'}},
 birthday:{name:'Birthday',en:{title:'Happy Birthday!',message:'Here’s to a wonderful year.'},hi:{title:'जन्मदिन मुबारक!',message:'आने वाला साल आपके लिए खुशियों से भरा हो।'}},
 invitation:{name:'Invitation',en:{title:"You're invited!",message:'Good company, happy moments and a reason to celebrate. Come join us!'},hi:{title:'आप सादर आमंत्रित हैं!',message:'अपनों का साथ और खुशियों के कुछ पल। आइए, मिलकर इस खास मौके को यादगार बनाएँ।'}},
 anniversary:{name:'Anniversary',en:{title:'To many more together.',message:'Celebrating your shared stories, little adventures and a love that keeps growing.'},hi:{title:'सालगिरह की शुभकामनाएँ!',message:'साथ बिताए खूबसूरत पलों और बढ़ते प्यार का जश्न। आपका साथ यूँ ही बना रहे।'}},
 festival:{name:'Festival greeting',en:{title:'A little light. A lot of joy.',message:'Wishing you and your loved ones a beautiful celebration filled with warmth, kindness and new beginnings.'},hi:{title:'त्योहार की शुभकामनाएँ!',message:'आपको और आपके परिवार को खुशियों, स्नेह और नई उम्मीदों से भरे त्योहार की हार्दिक शुभकामनाएँ।'}},
 thanks:{name:'Thank you',en:{title:'You made a difference.',message:'For your kindness, your time and all the little things you do. Thank you, from the heart.'},hi:{title:'दिल से धन्यवाद!',message:'आपके समय, सहयोग और छोटी-छोटी कोशिशों के लिए। आपने इस पल को खास बना दिया।'}},
 fun:{name:'Fun poster',en:{title:'Officially the main character.',message:'Big energy. Excellent snack choices. Questionable dance moves. A true original.'},hi:{title:'आज के सुपरस्टार!',message:'शानदार अंदाज़, बेहतरीन नाश्ते की पसंद और मजेदार डांस। आप जैसा कोई नहीं।'}}
};
export const designs={quiet:'Quiet remembrance',confetti:'Confetti',elegant:'Elegant',bloom:'Bloom',bold:'Bold'};
export const palettes={slate:{name:'Slate & ivory',bg:'#f5f3ee',ink:'#323b40',accent:'#63716e',soft:'#d9dfd8'},peach:{name:'Peach',bg:'#fff0e5',ink:'#553029',accent:'#bd513b',soft:'#f7c6b3'},lavender:{name:'Lavender',bg:'#f0eafb',ink:'#3c2e60',accent:'#7056aa',soft:'#d3c2ed'},ocean:{name:'Ocean',bg:'#e8f4f7',ink:'#193d4c',accent:'#28798f',soft:'#b4dce5'},forest:{name:'Forest',bg:'#ecf3e9',ink:'#29452e',accent:'#547d42',soft:'#c8deba'},sunshine:{name:'Sunshine',bg:'#fff7d9',ink:'#59451c',accent:'#a36b12',soft:'#f1d58a'},rose:{name:'Rose',bg:'#fcebf0',ink:'#602a42',accent:'#a74570',soft:'#eabbd0'}};
export const sizes={square:{width:1080,height:1080,name:'Square post'},story:{width:1080,height:1920,name:'Vertical status'}};
export function validate(raw){const data={};for(const [key,max]of Object.entries({title:100,name:80,message:600,details:200,from:80,event:80,when:80,place:100})){data[key]=String(raw[key]??'').trim();if([...data[key]].length>max)throw Error(`${key} is too long (maximum ${max} characters).`);}if(!data.title)throw Error('Add a headline before downloading.');for(const [key,values]of Object.entries({occasion:occasions,design:designs,palette:palettes,format:sizes})){if(key==='palette'&&data.occasion==='birthday'&&raw.palette==='signature'){data.palette='signature';continue;}if(!Object.hasOwn(values,raw[key]))throw Error('Choose a valid '+key+'.');data[key]=raw[key];}if(!['en','hi'].includes(raw.language))throw Error('Choose English or Hindi.');data.language=raw.language;return data;}
export function filename(data){const safe=data.title.normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}]+/gu,'-').replace(/^-|-$/g,'').slice(0,64)||'moment';return `${safe}-${data.format}.png`;}
const font='"Segoe UI", "Nirmala UI", Arial, sans-serif';
function lines(ctx,text,width){const output=[];const segmenter=new Intl.Segmenter(undefined,{granularity:'grapheme'});for(const paragraph of text.split('\n')){let line='';for(const word of paragraph.split(/\s+/).filter(Boolean)){const candidate=line?line+' '+word:word;if(ctx.measureText(candidate).width<=width){line=candidate;continue;}if(line){output.push(line);line='';}if(ctx.measureText(word).width<=width){line=word;continue;}for(const {segment}of segmenter.segment(word)){if(line&&ctx.measureText(line+segment).width>width){output.push(line);line='';}line+=segment;}}output.push(line);}return output;}
function textBlock(ctx,text,{x,y,width,height,max=44,min=24,bold=false,color,align='center',family,vertical='center',italic=false}){if(!text)return true;let wrapped,size;for(size=max;size>=min;size--){ctx.font=`${italic?'italic ':''}${bold?600:400} ${size}px ${family||(bold?'Georgia, "Nirmala UI", serif':font)}`;wrapped=lines(ctx,text,width);if(wrapped.length*size*1.45<=height)break;}if(size<min)return false;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';const step=size*1.45,top=vertical==='start'?y:y+(height-wrapped.length*step)/2;wrapped.forEach((line,i)=>ctx.fillText(line,align==='left'?x:x+width/2,top+step*(i+.5)));return true;}
const memorialStyles={
 quiet:{panel:0,bg:'#f8f3e9',ink:'#242f39',accent:'#53616a',soft:'#e9e1d4'},
 elegant:{panel:1,bg:'#15252f',ink:'#faf2e7',accent:'#d4d9dd',soft:'#283d4c'},
 bloom:{panel:2,bg:'#f3f2e8',ink:'#27372d',accent:'#465c4b',soft:'#dce3d6'}
};
let memorialArt,memorialLoading;
export function loadMemorialArt(){
 if(!memorialLoading)memorialLoading=(async()=>{
  const image=new Image();
  image.src='/moment-studio/memorial-art.jpg';
  let timeout;
  try{
   await Promise.race([image.decode(),new Promise((_,reject)=>{
    timeout=setTimeout(()=>reject(Error('Artwork timed out')),7000);
   })]);
   memorialArt=image;
  }catch{}finally{clearTimeout(timeout);}
 })();
 return memorialLoading;
}

function occasionCard(canvas,d,photo){
 const {width:w,height:h}=sizes[d.format],story=d.format==='story',hi=d.language==='hi';
 const style=memorialStyles[d.design]||memorialStyles.quiet;
 const p=d.palette==='slate'?style:palettes[d.palette],{panel}=style;
 const serif='Georgia, "Nirmala UI", serif';
 canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),overflow=[];
 ctx.fillStyle=p.bg;ctx.fillRect(0,0,w,h);
 function box(value,x,y,width,height,max,{min=23,family=serif,color=p.ink,bold=false,vertical='center'}={}){
  if(!textBlock(ctx,value,{x,y,width,height,max,min,family,color,bold,vertical,align:'left'}))overflow.push(value);
 }
 function art(x,y,width,height,source=photo||memorialArt){
  if(!source){
   const gradient=ctx.createLinearGradient(x,y,x+width,y+height);
   gradient.addColorStop(0,p.soft);gradient.addColorStop(1,p.bg);
   ctx.fillStyle=gradient;ctx.fillRect(x,y,width,height);return;
  }
  if(source===photo){
   const scale=Math.min(width/source.width,height/source.height);
   const dw=source.width*scale,dh=source.height*scale;
   ctx.fillStyle=p.soft;ctx.fillRect(x,y,width,height);
   ctx.drawImage(source,x+(width-dw)/2,y+(height-dh)/2,dw,dh);
   return;
  }
  const sourceWidth=Math.floor(source.width/3)-8;
  const scale=Math.max(width/sourceWidth,height/source.height),sw=width/scale,sh=height/scale;
  const sx=panel*(source.width/3)+4+(sourceWidth-sw)/2;
  ctx.drawImage(source,sx,(source.height-sh)/2,sw,sh,x,y,width,height);
 }
 function body(x,y,width,end,{max=48,serifBody=true,signoff=false}={}){
  const details=d.details?(story?100:78):0;
  const sender=d.from?(story?76:63):0;
  box(d.message,x,y,width,end-y-details-sender,max,{family:serifBody?serif:font,vertical:'start'});
  box(d.details,x,end-details-sender,width,details,story?34:29,{family:font,color:p.accent,min:18});
  const from=d.from?(hi?'प्रेषक: ':signoff?'With care, ':'From: ')+d.from:'';
  box(from,x,end-sender,width,sender,story?34:29,{family:font,color:p.accent,min:18});
 }
 if(d.event||d.when||d.place){
  const x=90,width=900,header=story?550:290;
  const headerWidth=625;
  ctx.fillStyle=p.soft;ctx.fillRect(0,0,w,header);
  if(photo)art(780,story?124:48,210,story?300:198,photo);
  else art(786,0,294,header);
  box(d.event||d.title,x,story?84:35,headerWidth,story?226:140,story?106:76);
  box(d.name,x,story?320:177,headerWidth,story?145:90,story?62:45);
  const hasCustomTitle=d.event&&d.title!==occasions[d.occasion][d.language].title;
  const dateY=header+(story?66:35),dateH=d.when?(story?106:76):0;
  const placeY=dateY+dateH,placeH=d.place?(story?146:96):0;
  box(d.when,x,dateY,width,dateH,story?60:44,{family:font,bold:true});
  box(d.place,x,placeY,width,placeH,story?46:37,{family:font});
  const customY=placeY+placeH+(story?56:26),customH=hasCustomTitle?(story?98:64):0;
  if(hasCustomTitle)box(d.title,x,customY,width,customH,story?42:32);
  body(x,customY+customH,width,h-(story?160:120),{max:story?49:36,serifBody:false});
 }else if(d.occasion==='remembrance'){
  // A full-width image leads the tribute, with its own uninterrupted reading area below.
  const imageH=story?(photo?915:790):(photo?480:440);
  art(0,0,w,imageH);
  const titleY=imageH+(story?52:24),titleH=story?132:88,nameH=d.name?(story?200:119):0;
  box(d.title,88,titleY,904,titleH,d.name?(story?56:45):(story?90:67),{color:d.name?p.accent:p.ink});
  box(d.name,88,titleY+titleH,904,nameH,story?118:86);
  body(88,titleY+titleH+nameH+(story?38:16),904,h-118,{max:story?53:37});
 }else{
  const sideArt=panel===1&&!story;
  const bottomArt=panel===2;
  const x=sideArt?435:90,width=sideArt?566:900;
  const artH=panel===0?(story?430:190):580;
  const bottomY=story?1160:620;
  if(sideArt)art(0,0,370,h-100);
  else if(bottomArt)art(0,bottomY,w,h-bottomY-104);
  else art(0,0,w,artH);
  const titleY=sideArt?104:bottomArt?(story?115:65):artH+(story?58:29);
  const titleH=story?122:81;
  const greetingH=d.name?(story?118:75):0;
  box(d.title,x,titleY,width,titleH,story?62:48,{color:p.accent});
  const greeting=d.name?(hi?'प्रिय ':'Dear ')+d.name:'';
  box(greeting,x,titleY+titleH,width,greetingH,story?70:51);
  const bodyY=titleY+titleH+greetingH+(story?50:24);
  body(x,bodyY,width,bottomArt?bottomY-24:h-125,{max:bottomArt?(story?59:46):(story?69:58),signoff:true});
 }
 drawWatermark(ctx,{x:60,y:h-104,width:w-120,height:64,ink:p.ink,background:p.bg});
 return {fits:!overflow.length,overflow,width:w,height:h};
}
export function render(canvas,raw,image=null){
 const specific=validate(raw);
 if(specific.occasion==='birthday')return renderBirthday(canvas,specific,image,palettes[specific.palette],textBlock);
 if(['condolence','remembrance'].includes(specific.occasion))return occasionCard(canvas,specific,image);
 const d=validate(raw),size=sizes[d.format],p=palettes[d.palette];canvas.width=size.width;canvas.height=size.height;const ctx=canvas.getContext('2d'),w=size.width,h=size.height,story=d.format==='story';ctx.fillStyle=p.bg;ctx.fillRect(0,0,w,h);
 ctx.fillStyle=p.soft;ctx.strokeStyle=p.accent;ctx.lineWidth=3;
 if(d.design==='confetti'){for(let i=0;i<85;i++){const x=(i*137+31)%w,y=(i*197+47)%h;if(x>115&&x<w-115&&y>120&&y<h-140)continue;ctx.save();ctx.translate(x,y);ctx.rotate(i*.71);ctx.fillStyle=i%2?p.accent:p.soft;ctx.globalAlpha=.65;if(i%3){ctx.fillRect(-3,-6,6,14);}else{ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fill();}ctx.restore();}}
 if(d.design==='elegant'){ctx.strokeRect(36,36,w-72,h-72);for(const y of [110,h-100]){ctx.beginPath();ctx.moveTo(w/2-90,y);ctx.lineTo(w/2+90,y);ctx.stroke();}}
 if(d.design==='bloom'){for(const [x,y]of [[52,66],[w-52,h-66]]){for(let i=0;i<7;i++){const angle=i*Math.PI*2/7;ctx.beginPath();ctx.ellipse(x+55*Math.cos(angle),y+55*Math.sin(angle),24,54,angle,0,Math.PI*2);ctx.fill();}ctx.fillStyle=p.accent;ctx.beginPath();ctx.arc(x,y,28,0,Math.PI*2);ctx.fill();ctx.fillStyle=p.soft;}}
 if(d.design==='bold'){
 const orb=(x,y,r)=>{const g=ctx.createRadialGradient(x-r*.35,y-r*.4,5,x,y,r);g.addColorStop(0,p.bg);g.addColorStop(.45,p.soft);g.addColorStop(1,p.accent);ctx.save();ctx.shadowColor=p.soft;ctx.shadowBlur=30;ctx.shadowOffsetY=16;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore();};orb(w+75,0,240);orb(-75,h,220);
 }
 if(d.design==='quiet'){ctx.strokeStyle=p.accent;ctx.lineWidth=2;ctx.strokeRect(42,42,w-84,h-84);for(const flip of [false,true]){ctx.save();if(flip){ctx.translate(w,h);ctx.rotate(Math.PI);}ctx.beginPath();ctx.moveTo(55,190);ctx.quadraticCurveTo(110,105,190,65);ctx.stroke();for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(78+i*19,157-i*18,8,20,-.7,0,Math.PI*2);ctx.fill();}ctx.restore();}}
 // Fine rules and layered botanical ornaments are part of the exported artwork.
 const rule=y=>{ctx.save();ctx.strokeStyle=p.accent;ctx.globalAlpha=.5;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(w/2-90,y);ctx.lineTo(w/2-12,y);ctx.moveTo(w/2+12,y);ctx.lineTo(w/2+90,y);ctx.stroke();ctx.translate(w/2,y);ctx.rotate(Math.PI/4);ctx.fillStyle=p.accent;ctx.fillRect(-3,-3,6,6);ctx.restore();};
 if(['quiet','bloom'].includes(d.design)){for(const flip of [false,true]){ctx.save();if(flip){ctx.translate(w,h);ctx.rotate(Math.PI);}ctx.translate(58,180);ctx.strokeStyle=p.accent;ctx.lineWidth=1.5;ctx.globalAlpha=.55;ctx.beginPath();ctx.moveTo(0,85);ctx.bezierCurveTo(8,20,40,-65,95,-120);ctx.stroke();for(let i=0;i<7;i++){for(const side of [-1,1]){ctx.save();ctx.translate(8+i*12,55-i*25);ctx.rotate(side*.7);ctx.fillStyle=i%2?p.soft:p.accent;ctx.globalAlpha=side===1?.35:.6;ctx.beginPath();ctx.ellipse(side*11,-10,8,23,side*.3,0,Math.PI*2);ctx.fill();ctx.restore();}}ctx.restore();}}
 if(['quiet','elegant'].includes(d.design)){ctx.save();ctx.strokeStyle=p.accent;ctx.globalAlpha=.18;ctx.lineWidth=1;ctx.strokeRect(26,26,w-52,h-52);ctx.restore();}
 if(d.design==='bold'){ctx.save();ctx.fillStyle=p.accent;ctx.fillRect(140,story?228:151,92,8);ctx.restore();}else rule(story?220:145);
 const margin=140,content=w-2*margin;let ok=true;const overflow=[];
 const block=(text,y,height,max,min,bold=false)=>{if(!textBlock(ctx,text,{x:margin,y,width:content,height,max,min,bold,color:p.ink,align:d.design==='bold'?'left':'center',family:['bold','confetti'].includes(d.design)?font:undefined})){ok=false;overflow.push(text);}};
 block(['condolence','remembrance'].includes(d.occasion)?(d.language==='hi'?'स्नेह और स्मरण के साथ':'WITH CARE & REMEMBRANCE'):(d.language==='hi'?'एक खास पल':'A MOMENT TO SHARE'),story?155:85,48,24,20);
 let titleY=story?260:170;
 if(image){const side=story?420:210,x=(w-side)/2,y=story?275:175;ctx.save();ctx.strokeStyle=p.accent;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x-8,y-8,side+16,side+16,16);ctx.stroke();ctx.beginPath();ctx.roundRect(x,y,side,side,8);ctx.clip();const scale=Math.max(side/image.width,side/image.height),iw=image.width*scale,ih=image.height*scale;ctx.drawImage(image,x+(side-iw)/2,y+(side-ih)/2,iw,ih);ctx.restore();titleY=y+side+24;}
 const titleH=story?250:image?120:200;block(d.title,titleY,titleH,story?90:76,34,true);
 const nameY=titleY+titleH+8,nameH=d.name?(story?90:60):0;block(d.name,nameY,nameH,story?54:42,24,true);
 const footerY=story?h-260:h-210,detailsH=d.details?(story?140:85):0;
 const messageY=nameY+nameH+(story?30:20),messageEnd=footerY-detailsH-30;
 const messageH=Math.min(story?330:230,messageEnd-messageY);block(d.message,messageY,messageH,story?44:36,24);
 if(d.details)block(d.details,messageEnd+12,detailsH,30,21);
 rule(footerY-10);block(d.from,footerY+12,65,30,22,true);
 drawWatermark(ctx,{x:60,y:h-104,width:w-120,height:64,ink:p.ink,background:p.bg});
 return {fits:ok,overflow,width:w,height:h};
}
