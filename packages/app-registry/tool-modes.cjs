const modes={
 '/audio-to-video':{lyrics:'/_pages/tool-lyrics'},
 '/picksy':{teams:'/_pages/tool-teams'},
 '/academy':{fees:'/_pages/tool-fees',timetable:'/_pages/tool-timetable'},
 '/moment-studio':{cards:'/_pages/tool-cards'},
};
function toolRoute(url){
 const path=url.pathname.replace(/\/$/,'');
 if(path==='/moment-studio/cards')return {mode:'cards',page:modes['/moment-studio'].cards};
 const mode=url.searchParams.get('mode');
 const pages=modes[path];
 return pages&&Object.hasOwn(pages,mode)?{mode,page:pages[mode]}:null;
}
module.exports={toolRoute};
