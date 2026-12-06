const modes=[
 {entry:'/audio-to-video',mode:'lyrics',page:'/lyric-video'},
 {entry:'/picksy',mode:'teams',page:'/team-mixer'},
];
function toolRoute(url){
 const path=url.pathname.replace(/\/$/,'');
 for(const {entry,mode,page} of modes){
  if(path===entry&&url.searchParams.get('mode')===mode)return {page};
  if(path===page){
   const params=new URLSearchParams(url.search);params.set('mode',mode);
   return {redirect:entry+'?'+params};
  }
 }
 return null;
}
module.exports={toolRoute};
