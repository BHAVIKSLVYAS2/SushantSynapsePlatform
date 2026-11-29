export function browserDraft(key){
 let stored;
 return {
  read(){
   stored=localStorage.getItem(key);
   return stored===null?null:JSON.parse(stored);
  },
  write(value){
   if(localStorage.getItem(key)!==stored){
    throw Object.assign(Error('A draft changed in another tab. Reload to open the latest draft.'),{code:'draft-conflict'});
   }
   const next=value===null?null:JSON.stringify(value);
   if(next===stored)return;
   if(next===null)localStorage.removeItem(key);
   else localStorage.setItem(key,next);
   stored=next;
  }
 };
}
