import {drawWatermark} from './branding.mjs';

export const birthdayDesigns={elegant:'Birthday Patisserie',bold:'Cake Pop',bloom:'Rose Silk'};

const styles={
 elegant:{panel:0,paper:'#fff1e5',ink:'#841031',accent:'#a71942'},
 bold:{panel:1,paper:'#ffeb51',ink:'#192373',accent:'#a6152a'},
 bloom:{panel:2,paper:'#fff0f3',ink:'#581a2f',accent:'#8c2347'}
};
const serif='Georgia, "Nirmala UI", serif';
const sans='"Segoe UI", "Nirmala UI", Arial, sans-serif';
let artwork,loading;
export function loadBirthdayArt(){
 if(!loading)loading=(async()=>{
  const image=new Image();
  image.src='/moment-studio/birthday-art.jpg?v=rose-silk';
  let timeout;
  try{
   await Promise.race([image.decode(),new Promise((_,reject)=>{
    timeout=setTimeout(()=>reject(Error('Birthday artwork timed out')),8000);
   })]);
   artwork=image;
  }catch{}finally{clearTimeout(timeout);}
 })();
 return loading;
}

export function renderBirthday(canvas,d,photo,palette,textBlock){
 const w=1080,story=d.format==='story',h=story?1920:1080;
 const {panel,paper,ink,accent}=styles[d.design]||styles.elegant;
 const background=palette?.bg||paper,text=palette?.ink||ink,highlight=palette?.accent||accent;
 const playful=panel===1,family=playful?sans:serif;
 canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),overflow=[];
 ctx.fillStyle=background;ctx.fillRect(0,0,w,h);
 const block=(value,x,y,width,height,max,min,bold=false,align='left',type=family,color=text,vertical='center',italic=false)=>{
  if(!textBlock(ctx,value,{x,y,width,height,max,min,bold,align,family:type,color,vertical,italic}))overflow.push(value);
 };
 function art(x,y,width,height,radius=0){
  const source=photo||artwork;
  if(!source)return;
  const panelWidth=photo?source.width:Math.floor(source.width/3)-8;
  const scale=Math.max(width/panelWidth,height/source.height);
  const sw=width/scale,sh=height/scale;
  const sx=(photo?0:panel*(source.width/3)+4)+(panelWidth-sw)/2;
  ctx.save();ctx.beginPath();ctx.roundRect(x,y,width,height,radius);ctx.clip();
  ctx.drawImage(source,sx,(source.height-sh)/2,sw,sh,x,y,width,height);ctx.restore();
 }
 function message(x,y,width,height,align){
  const details=d.details?68:0,sender=d.from?58:0;
  block(d.message,x,y,width,height-details-sender,story?43:35,22,false,align,sans,text,'start');
  block(d.details,x,y+height-details-sender,width,details,27,20,false,align,sans);
  block(d.from,x,y+height-sender,width,sender,28,20,true,align,sans,highlight);
 }
 if(panel===2){
  art(story?165:290,story?96:55,story?750:500,story?805:480,12);
  block(d.title,90,story?935:558,900,story?124:78,story?76:53,30,false,'center');
  block(d.name,75,story?1065:635,930,story?180:100,story?112:78,29,false,'center',family,highlight);
  const messageY=d.name?(story?1270:758):(story?1085:650);
  message(110,messageY,860,h-112-messageY,'center');
 }else if(story){
  if(playful){
   block(d.title,75,70,930,175,99,36,true);
   block(d.name,75,249,930,185,112,32,true,'left',family,highlight);
   art(275,d.name?458:305,730,850,36);
  }else{
   art(466,122,614,1010);
   block(d.title,65,245,396,305,88,32);
   block(d.name,65,570,396,300,98,32,false,'left',family,highlight,'center',d.language==='en');
  }
  const messageY=playful?(d.name?1350:1200):1190;
  message(95,messageY,890,h-138-messageY,'left');
 }else if(playful){
  art(516,280,564,660,[100,0,0,0]);
  block(d.title,60,45,960,160,104,32,true);
  block(d.name,60,208,445,200,110,30,true,'left',family,highlight);
  const messageY=d.name?425:240;
  message(60,messageY,425,910-messageY,'left');
 }else{
  art(558,42,480,902,8);
  block(d.title,65,128,465,260,87,32);
  block(d.name,65,384,465,173,96,30,false,'left',family,highlight,'center',d.language==='en');
  const messageY=d.name?565:385;
  message(65,messageY,455,925-messageY,'left');
 }
 drawWatermark(ctx,{x:60,y:h-104,width:w-120,height:64,ink:text,background});
 return {fits:!overflow.length,overflow,width:w,height:h,artMissing:!photo&&!artwork};
}
