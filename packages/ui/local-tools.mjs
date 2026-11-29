import {downloadBlob} from './download.mjs';
import {copyOrShareText, selectCopyText} from './share-text.mjs';
export const $=selector=>document.querySelector(selector);
export function init(){function theme(){document.documentElement.dataset.theme=SynapseTheme.read();}theme();window.addEventListener('storage',theme);window.addEventListener('synapse-theme-change',theme);}
export function download(blob,name){downloadBlob(blob,name,{cleanupDelay:1000});}
export async function copy(text){
 const outcome=await copyOrShareText(text);
 if(outcome==='copied'){$('#status').textContent='Copied. Paste it into your group chat.';return;}
 const field=$('#copy-text');field.hidden=false;selectCopyText(field,text);
 $('#status').textContent='Select and copy the text below.';
}
