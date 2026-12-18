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
// Occasion-specific compositions share the same measured text and export path.
function botanical(ctx,x,y,scale,p,mirror=false){
 ctx.save();ctx.translate(x,y);ctx.scale(mirror?-scale:scale,scale);ctx.strokeStyle=p.accent;ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(0,110);ctx.bezierCurveTo(25,55,10,-45,88,-120);ctx.stroke();
 for(let i=0;i<8;i++){const px=12+i*7,py=80-i*24;for(const side of [-1,1]){ctx.save();ctx.translate(px,py);ctx.rotate(side*.72);ctx.globalAlpha=i%2?.65:.9;ctx.fillStyle=i%2?p.soft:p.accent;ctx.beginPath();ctx.ellipse(side*14,-13,10,25,side*.18,0,Math.PI*2);ctx.fill();ctx.restore();}}
 ctx.restore();
}
function portrait(ctx,image,x,y,width,height,radius,p){
 ctx.save();ctx.fillStyle=p.bg;ctx.strokeStyle=p.accent;ctx.lineWidth=2;
 ctx.beginPath();ctx.roundRect(x-9,y-9,width+18,height+18,radius+9);ctx.stroke();
 ctx.beginPath();ctx.roundRect(x,y,width,height,radius);ctx.clip();
 const scale=Math.max(width/image.width,height/image.height);ctx.drawImage(image,x+(width-image.width*scale)/2,y+(height-image.height*scale)/2,image.width*scale,image.height*scale);ctx.restore();
}
function occasionCard(canvas,d,image){
 const {width:w,height:h}=sizes[d.format],p=palettes[d.palette],story=d.format==='story';
 canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');let fits=true;const overflow=[];
 const sans='"Segoe UI", "Nirmala UI", Arial, sans-serif',serif='Georgia, "Nirmala UI", serif';
 const block=(value,x,y,width,height,max,min=24,bold=false,align='center',family=serif,color=p.ink,vertical='center')=>{if(!textBlock(ctx,value,{x,y,width,height,max,min,bold,align,family,color,vertical})){fits=false;overflow.push(value);}};
 const line=(x,y,width,color=p.accent)=>{ctx.save();ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+width,y);ctx.stroke();ctx.restore();};
 ctx.fillStyle=p.bg;ctx.fillRect(0,0,w,h);
 if(d.event||d.when||d.place){
  // A gathering notice leads with the event and groups practical details together.
  const header=story?520:278,contentWidth=image?630:824;
  ctx.fillStyle=p.soft;ctx.fillRect(0,0,w,header);
  if(image)portrait(ctx,image,797,story?145:46,190,190,10,p);
  block(d.event||d.title,105,story?105:38,contentWidth,story?210:125,story?88:64,30,false,'left');
  block(d.name,105,story?322:168,contentWidth,story?150:90,story?58:46,25,false,'left');
  const dateY=story?565:300,placeY=story?662:374;
  block(d.when,105,dateY,870,story?85:65,story?48:38,22,true,'left',sans);
  block(d.place,105,placeY,870,story?128:90,story?44:36,22,false,'left',sans);
  const bodyY=story?855:500,bodyEnd=story?1590:890,details=d.details?(story?145:92):0;
  line(105,bodyY-20,85);
  const message=d.event&&d.title!==occasions[d.occasion][d.language].title?[d.title,d.message].filter(Boolean).join('\n'):d.message;
  block(message,105,bodyY,870,bodyEnd-bodyY-details,story?46:37,23,false,'left',sans,p.ink,'start');
  if(d.details)block(d.details,105,bodyEnd-details,870,details,story?34:28,20,false,'left',sans,p.accent);
  if(d.from)block((d.language==='hi'?'प्रेषक: ':'From: ')+d.from,105,story?1685:900,870,story?100:64,32,20,false,'left',sans);
  drawWatermark(ctx,{x:60,y:h-104,width:w-120,height:64,ink:p.ink,background:p.bg});
  return {fits,overflow,width:w,height:h};
 }
 if(d.occasion==='condolence'&&!image&&!d.event&&!d.when&&!d.place){
  // Sympathy is addressed to the bereaved, rather than presented as a memorial poster.
  const left=story?160:145,width=w-left*2;
  const align=d.design==='elegant'?'center':'left';
  if(d.design==='elegant'){
   ctx.fillStyle=p.soft;ctx.fillRect(55,55,w-110,story?570:350);
  }else if(d.design==='bloom'){
   botanical(ctx,w-150,story?240:135,.75,p,true);
   botanical(ctx,70,h-260,.65,p);
  }else{
   ctx.save();ctx.strokeStyle=p.accent;ctx.lineWidth=2;
   for(const offset of [0,34]){
    ctx.beginPath();ctx.moveTo(660,125+offset);ctx.bezierCurveTo(835,38+offset,862,236-offset,1080,76+offset);ctx.stroke();
   }
   ctx.restore();
  }
  block(d.title,left,story?275:182,width,story?285:180,story?94:72,32,false,align,serif);
  block(d.name?(d.language==='hi'?'प्रिय ':'Dear ')+d.name:'',left,story?635:411,width,story?110:80,story?43:35,24,false,align,serif,p.accent);
  const details=d.details?(story?130:85):0;
  const messageY=story?(d.name?820:625):(d.name?550:410);
  block(d.message,left,messageY,width,(story?1500:820)-messageY-details,story?47:39,24,false,align,serif,p.ink,'start');
  if(d.details)block(d.details,left,(story?1500:820)-details,width,details,30,20,false,align,sans,p.accent);
  if(d.from)block((d.language==='hi'?'प्रेषक: ':'With care, ')+d.from,left,story?1660:895,width,story?90:63,34,20,false,align,serif);
  drawWatermark(ctx,{x:60,y:h-104,width:w-120,height:64,ink:p.ink,background:p.bg});return {fits,overflow,width:w,height:h};
 }
 {
  // A single frame and sparse branches leave the person's name as the focus.
  if(d.design==='elegant'){
   ctx.fillStyle=p.soft;ctx.fillRect(0,0,w,story?150:100);line(80,story?150:100,w-160);
   line(80,h-145,w-160);
  }else{
   ctx.strokeStyle=p.accent;ctx.lineWidth=1.5;ctx.strokeRect(42,42,w-84,h-84);
   botanical(ctx,67,story?310:235,.8,p);botanical(ctx,w-67,h-280,.65,p,true);
  }
  if(d.design==='bloom'){
   botanical(ctx,w-110,story?310:235,.8,p,true);
   for(const [x,y]of [[110,story?180:125],[w-110,h-205]]){ctx.save();ctx.fillStyle=p.soft;for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.beginPath();ctx.ellipse(x+18*Math.cos(a),y+18*Math.sin(a),12,23,a,0,Math.PI*2);ctx.fill();}ctx.fillStyle=p.accent;ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();ctx.restore();}
  }
  block(d.language==='hi'?'स्नेह और संवेदना के साथ':d.occasion==='remembrance'?'A LIFE REMEMBERED':'WITH DEEPEST SYMPATHY',150,story?76:62,780,42,22,20,false,'center',sans,p.accent);
  if(image){const side=story?500:280;portrait(ctx,image,(w-side)/2,story?225:130,side,side,side/2,p);}
  else{
   // A small olive sprig gives a deliberate focal point when no photo is supplied.
   ctx.save();ctx.translate(w/2-12,story?280:195);ctx.rotate(-.65);botanical(ctx,0,0,.38,p);ctx.restore();
  }
  const titleY=story?(image?790:400):(image?440:262),nameY=story?(image?960:580):(image?525:365);
  block(d.title,140,titleY,800,story?125:76,story?62:43,27);
  block(d.occasion==='condolence'&&d.name?(d.language==='hi'?'\u092a\u094d\u0930\u093f\u092f ':'To ')+d.name:d.name,130,nameY,820,story?170:115,story?82:64,28,true);
  const messageY=story?(d.name?(image?1160:800):titleY+165):(d.name?(image?650:530):titleY+98),messageEnd=story?1550:850;
  const detailsHeight=d.details?(story?105:62):0;
  block(d.message,170,messageY,740,messageEnd-messageY-detailsHeight,story?42:34,22,false,'center',sans,p.ink,'start');
  if(d.details)block(d.details,160,messageEnd-detailsHeight+8,760,detailsHeight-8,story?29:25,18,false,'center',sans,p.accent);
  const fromY=story?1710:926;line(480,fromY-22,120);
  block(d.from?(d.language==='hi'?'प्रेषक: ':'From: ')+d.from:'',145,fromY,790,story?85:43,story?31:27,20,false,'center',sans);
 }
 drawWatermark(ctx,{x:60,y:h-104,width:w-120,height:64,ink:p.ink,background:p.bg});
 return {fits,overflow,width:w,height:h};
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
