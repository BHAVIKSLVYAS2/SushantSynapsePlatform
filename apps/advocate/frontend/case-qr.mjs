import '/advocate/vendor/jsqr-1.4.0.js';

export function mountCaseQr(panel,form){
 const dialog=form.closest('dialog');
 const camera=panel.querySelector('[data-qr-camera]');
 const stopButton=panel.querySelector('[data-qr-stop]');
 const file=panel.querySelector('input[type=file]');
 const video=panel.querySelector('video');
 const status=panel.querySelector('[role=status]');
 const review=panel.querySelector('[data-qr-review]');
 const preview=review.querySelector('output');
 const apply=review.querySelector('button');
 const field=form.elements.cnr;
 const canvas=document.createElement('canvas');
 const context=canvas.getContext('2d',{willReadFrequently:true});
 let stream,frame,revision=0,lastFrame=0;

 function stop(){
  revision++;
  cancelAnimationFrame(frame);
  stream?.getTracks().forEach(track=>track.stop());
  stream=null;
  video.srcObject=null;
  video.hidden=stopButton.hidden=true;
  camera.disabled=false;
 }
 function close(){
  stop();
  status.textContent='';
  review.hidden=true;
 }
 function clear(){
  close();
  return revision;
 }
 function read(image,width,height,limit){
  const scale=Math.min(1,limit/Math.max(width,height));
  canvas.width=Math.max(1,Math.round(width*scale));
  canvas.height=Math.max(1,Math.round(height*scale));
  context.drawImage(image,0,0,canvas.width,canvas.height);
  const pixels=context.getImageData(0,0,canvas.width,canvas.height);
  return globalThis.jsQR(pixels.data,pixels.width,pixels.height)?.data;
 }
 function found(text){
  stop();
  const cnr=text.trim().toUpperCase();
  if(!/^[A-Z0-9]{16}$/.test(cnr)){
   status.textContent='This QR does not contain a CNR. Use an eCourts Case QR or enter the CNR in More details.';
   camera.focus();
   return;
  }
  preview.textContent=cnr;
  apply.textContent=field.value&&field.value!==cnr?'Replace CNR':'Use CNR';
  status.textContent='CNR found. Check it before applying.';
  review.hidden=false;
  apply.focus();
 }
 apply.onclick=()=>{
  field.value=preview.textContent;
  field.closest('details').open=true;
  field.dispatchEvent(new Event('input',{bubbles:true}));
  panel.open=false;
  field.focus();
  form.dispatchEvent(new CustomEvent('chambers-case-qr',{detail:field.value}));
 };
 stopButton.onclick=()=>{
  stop();
  status.textContent='Camera stopped.';
  camera.focus();
 };
 file.onchange=async()=>{
  const image=file.files[0];
  file.value='';
  if(!image)return;
  const attempt=clear();
  if(image.size>12*1024*1024){
   status.textContent='Choose a QR image under 12 MB.';
   return;
  }
  status.textContent='Reading QR image…';
  let picture;
  try{
   picture=await createImageBitmap(image);
   if(attempt!==revision||!panel.isConnected)return;
   const text=read(picture,picture.width,picture.height,1800);
   if(text)found(text);
   else status.textContent='No QR code found. Try a clearer image or crop around the code.';
  }catch{
   if(attempt===revision)status.textContent='Could not read this image. Try a PNG, JPEG or WebP.';
  }finally{picture?.close();}
 };
 camera.onclick=async()=>{
  const attempt=clear();
  if(!navigator.mediaDevices?.getUserMedia){
   status.textContent='Camera is unavailable. Choose a QR image instead.';
   return;
  }
  camera.disabled=true;
  stopButton.hidden=false;
  status.textContent='Waiting for camera permission…';
  try{
   const capture=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
   if(attempt!==revision||!panel.isConnected||!dialog.open||!panel.open){
    capture.getTracks().forEach(track=>track.stop());
    return;
   }
   stream=capture;
   video.srcObject=stream;
   video.hidden=false;
   await video.play();
   if(attempt!==revision)return;
   status.textContent='Point the camera at the eCourts Case QR.';
   function scan(now){
    if(now-lastFrame>=180&&video.readyState>=2&&video.videoWidth){
     lastFrame=now;
     try{
      const text=read(video,video.videoWidth,video.videoHeight,640);
      if(text){found(text);return;}
     }catch{
      stop();
      status.textContent='Could not read the camera image. Choose a QR image instead.';
      return;
     }
    }
    frame=requestAnimationFrame(scan);
   }
   frame=requestAnimationFrame(scan);
  }catch{
   if(attempt!==revision)return;
   stop();
   status.textContent='Could not open the camera. Check permissions or choose a QR image.';
   camera.focus();
  }
 };
 const observer=new MutationObserver(()=>{
  if(!panel.isConnected)dispose();
 });
 function pauseCamera(){
  if(document.hidden&&camera.disabled){
   stop();
   status.textContent='Camera stopped. Start it again to continue.';
  }
 }
 function dispose(){
  close();
  observer.disconnect();
  dialog.removeEventListener('close',dispose);
  window.removeEventListener('pagehide',close);
  document.removeEventListener('visibilitychange',pauseCamera);
 }
 observer.observe(dialog,{childList:true});
 dialog.addEventListener('close',dispose);
 window.addEventListener('pagehide',close);
 document.addEventListener('visibilitychange',pauseCamera);
 panel.addEventListener('toggle',()=>{if(!panel.open)close();});
}
