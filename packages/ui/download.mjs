function installedApp(){
 return window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
}

function shareFile(blob,name){
 if(!installedApp()||!navigator.share||!navigator.canShare||navigator.userActivation?.isActive===false)return;
 const data={files:[new File([blob],name,{type:blob.type})]};
 if(navigator.canShare(data))return navigator.share(data).then(()=>true,error=>error.name==='AbortError');
}

export function bindFileDownload(link,getBlob){
 link.addEventListener('click',async event=>{
  const blob=getBlob();
  if(!blob||event.defaultPrevented)return;
  const share=shareFile(blob,link.download);
  if(!share)return;
  const name=link.download;
  event.preventDefault();
  if(!await share)downloadWithLink(blob,name,60000);
 });
}

function clickDownload(url,name){
 const link=document.createElement('a');
 link.href=url;link.download=name;link.hidden=true;
 document.body.append(link);
 try{link.click();}finally{link.remove();}
}

export function downloadWithLink(blob,name,cleanupDelay=60000){
 const url=URL.createObjectURL(blob);
 try{clickDownload(url,name);}
 finally{setTimeout(()=>URL.revokeObjectURL(url),cleanupDelay);}
}

export function downloadBlob(blob,name,{cleanupDelay=60000}={}){
 const share=shareFile(blob,name);
 if(share)return share.then(handled=>{if(!handled)downloadWithLink(blob,name,cleanupDelay);});
 downloadWithLink(blob,name,cleanupDelay);
}
