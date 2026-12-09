import {drawExportBrand} from '/shared/export-brand.mjs';
import {wifiPayload} from './wifi.mjs?v=20261016-tools';
import QR from '/support-qr.mjs';
import {$,init,download} from '/shared/local-tools.mjs?v=20261016-wins';
init();let ready=false,renderTimer;
const copy=$('#copy-qr'),canvas=$('#qr'),empty=$('#qr-empty');
copy.hidden=!(navigator.clipboard?.write&&globalThis.ClipboardItem);
function setPreview(available){
 ready=available;canvas.hidden=!available;empty.hidden=available;
 $('#download').disabled=copy.disabled=!available;
}
function renderQr(showErrors=false){setPreview(false);try{
 const value=$('#kind').value==='wifi'?wifiPayload({ssid:$('#ssid').value,security:$('#security').value,password:$('#wifi-password').value,hidden:$('#hidden-network').checked}):$('#content').value.trim();if(!value||new TextEncoder().encode(value).length>1200)throw Error('Enter up to 1,200 UTF-8 bytes of text or a link.');
 if($('#kind').value==='url'){const url=new URL(value);if(!['https:','http:'].includes(url.protocol))throw Error('Use a full https:// or http:// link.');}
 const qr=QR.create(value,{errorCorrectionLevel:'M'}),n=qr.modules.size,pixel=Math.max(4,Math.floor(768/(n+8))),side=(n+8)*pixel,c=$('#qr');c.width=c.height=side+64;const ctx=c.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#000000';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.modules.get(y,x))ctx.fillRect((x+4)*pixel+32,(y+4)*pixel+16,pixel,pixel);drawExportBrand(ctx,{width:c.width,height:c.height,size:13});
 setPreview(true);$('#status').textContent='Scan the preview to check the code before sharing.';
 }catch(error){$('#status').textContent=showErrors?(error instanceof TypeError?'Use a full valid link, including https://.':error.message):'Complete the fields to preview your QR code.';}}
$('#editor').onsubmit=e=>{e.preventDefault();clearTimeout(renderTimer);renderQr(true);if(ready&&matchMedia('(max-width:720px)').matches)$('.qr-output').scrollIntoView({block:'start'});};
$('#editor').addEventListener('input',()=>{setPreview(false);$('#status').textContent='Updating QR preview…';clearTimeout(renderTimer);renderTimer=setTimeout(()=>renderQr(),250);});
$('#download').onclick=()=>{if(!ready)return;$('#qr').toBlob(blob=>{if(blob)download(blob,'my-qr-code.png');else $('#status').textContent='Could not create the PNG. Try again.';},'image/png');};
copy.onclick=async()=>{
 if(!ready)return;
 const png=new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG unavailable')),'image/png'));
 try{
  await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);
  if(ready)$('#status').textContent='QR image copied. Paste it into a message or document.';
 }catch{
  if(ready)$('#status').textContent='Could not copy the image. Use Download QR PNG instead.';
 }
};

function networkFields(){const wifi=$('#kind').value==='wifi',secured=$('#security').value!=='nopass';$('#wifi-fields').hidden=!wifi;$('#wifi-fields').disabled=!wifi;$('#content-field').hidden=wifi;$('#content').disabled=wifi;$('#content').required=!wifi;$('#ssid').required=wifi;$('#password-field').hidden=!secured;$('#wifi-password').disabled=!wifi||!secured;$('#wifi-password').required=wifi&&secured;setPreview(false);$('#status').textContent='Enter content to generate a QR code.';}
$('#kind').addEventListener('change',networkFields);$('#security').addEventListener('change',networkFields);networkFields();

$('#kind').addEventListener('change',()=>renderQr());$('#security').addEventListener('change',()=>renderQr());window.addEventListener('pagehide',()=>clearTimeout(renderTimer));
