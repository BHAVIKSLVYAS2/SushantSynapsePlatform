// Apply transport/browser protections to every edge response, including errors.
// Keep page-specific CSP, privacy policies and immutable public asset caching.
import studio from '../../apps/audio-to-video/policy.cjs';
import lyricVideo from '../../apps/lyric-video/policy.cjs';
import toolModes from '../../packages/app-registry/tool-modes.cjs';
export function secureResponse(request,response){
 const headers=new Headers(response.headers),url=new URL(request.url);
 if(studio.studioPath.test(url.pathname))headers.set('Content-Security-Policy',studio.policy);
 if(toolModes.toolRoute(url)?.mode==='lyrics')headers.set('Content-Security-Policy',lyricVideo.policy);
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('X-Frame-Options','DENY');
 if(!headers.has('Referrer-Policy'))headers.set('Referrer-Policy','same-origin');
 if(url.protocol==='https:')headers.set('Strict-Transport-Security','max-age=31536000');
 const chambersPage=response.ok&&/^\/advocate\/?$/.test(url.pathname)&&(headers.get('Content-Type')||'').includes('text/html');
 headers.set('Permissions-Policy',`camera=(${chambersPage?'self':''}), microphone=(), payment=(), usb=(), geolocation=(self)`);
 if(response.status>=400||url.pathname.startsWith('/api/')||url.pathname==='/healthz')headers.set('Cache-Control','no-store');
 return new Response(request.method==='HEAD'?null:response.body,{status:response.status,statusText:response.statusText,headers});
}
