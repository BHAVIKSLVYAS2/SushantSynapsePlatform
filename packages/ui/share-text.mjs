export async function copyOrShareText(text,{title}={}){
 if(title&&navigator.share){
  try{
   await navigator.share({title,text});
   return 'shared';
  }catch(error){
   if(error?.name==='AbortError')return 'cancelled';
  }
 }
 try{
  if(navigator.clipboard){
   await navigator.clipboard.writeText(text);
   return 'copied';
  }
 }catch{}
 return 'manual';
}

export function selectCopyText(field,text){
 field.value=text;
 field.focus();
 field.select();
}
