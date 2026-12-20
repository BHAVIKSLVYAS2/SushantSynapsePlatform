import adsense from '../../packages/ui/adsense.cjs';
import studio from '../../apps/audio-to-video/policy.cjs';
import lyricVideo from '../../apps/lyric-video/policy.cjs';
import toolModes from '../../packages/app-registry/tool-modes.cjs';
import vedicPrivacy from '../../apps/rashifal-kundli/privacy.cjs';
import pages from './pages.json' with {type: 'json'};
import {publicSeoResponse} from '../../packages/app-registry/public-seo.mjs';
const independent = new Set(['/qr-maker','/qr-maker/','/photo-resize','/photo-resize/','/bill-splitter','/bill-splitter/','/privacy', '/privacy/', '/terms', '/terms/', '/contact', '/contact/', '/legal', '/legal/', '/legal/third-party-notices', '/legal/third-party-notices/', '/showcase', '/showcase/', '/support', '/support/', '/ritual-assist', '/ritual-assist/', '/ritual-assist/guides', '/ritual-assist/guides/', '/ritual-assist/calendar', '/ritual-assist/calendar/', '/take-a-break', '/take-a-break/', '/moment-studio', '/moment-studio/', '/picksy', '/picksy/', '/']);
independent.add('/tournament-lite');independent.add('/tournament-lite/');
independent.add('/feedback');independent.add('/feedback/');
independent.add('/academy');independent.add('/academy/');
independent.add('/audio-to-video');independent.add('/audio-to-video/');
independent.add('/parivaar-saathi');independent.add('/parivaar-saathi/');
independent.add('/life-vault');independent.add('/life-vault/');
const security = {
  'Strict-Transport-Security': 'max-age=3600',
  'X-Synapse-Frontend': 'cloudflare',
  'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
};
function unavailable(method) {
  return new Response(method === 'HEAD' ? null : JSON.stringify({error: 'The backend is currently unavailable. Please try again later. Moment Studio, Timetable Lite, Daily Spark, Decision Wheel, Team Mixer remain available with an internet connection. Chambers, DIGITAL SAMAJ, BatchFee Lite need the server connection to return.', code: 'BACKEND_UNAVAILABLE'}), {
    status: 503, headers: {...security, 'Content-Type': 'application/json; charset=utf-8', 'Retry-After': '30'},
  });
}
// Use a Worker ROUTE, retaining the existing tunnel origin. A Custom Domain
// would change fetch(request) routing and must not replace this configuration.
export async function handle(request, env, originFetch = fetch, sourceOptions = {}) {
  const url = new URL(request.url), pathname = url.pathname;
  if(/^\/api\/tournament-lite(?:\/|$)/.test(pathname))return new Response(JSON.stringify({error:'Tournament Lite now saves in your browser. Old server tournaments and live links are retired.'}),{status:410,headers:{...security,'Content-Type':'application/json; charset=utf-8'}});
  if(/^\/(?:api\/)?(?:fund-overlap|news|daily-spark|decision-wheel|satire-arena|arena|arena-editorial|arena-metrics)(?:\/|$)/.test(url.pathname))return new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});
  const seo=publicSeoResponse(request,env.PUBLIC_ORIGIN||'https://apps.sushantsynapse.com');if(seo)return seo;
  if(env.MAINTENANCE_MODE==='true'&&(pathname.startsWith('/api/')||pathname==='/healthz'))return new Response(JSON.stringify({error:'The workspace is undergoing maintenance. Please try again shortly.'}),{status:503,headers:{...security,'Content-Type':'application/json; charset=utf-8','Retry-After':'60'}});
  if (pathname.startsWith('/api/') || pathname === '/healthz') {
    // Never forward preview-host credentials/writes to the production database.
    if (url.hostname !== 'apps.sushantsynapse.com') return unavailable(request.method);
    try {
      const response = await originFetch(new Request(request, {redirect: 'manual', signal: AbortSignal.timeout(['GET', 'HEAD'].includes(request.method) ? 15000 : 60000)}));
      if (response.status >= 500) { await response.body?.cancel(); return unavailable(request.method); }
      const headers = new Headers(response.headers);
      headers.set('Cache-Control', 'no-store');
      return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
    } catch { return unavailable(request.method); }
  }
  if (!['GET', 'HEAD'].includes(request.method)) return new Response('Method not allowed', {status: 405, headers: {...security, Allow: 'GET, HEAD'}});
  if(pathname==='/ads.txt'){
    const asset=await env.ASSETS.fetch(new Request(new URL('/ads.txt',url))),headers=new Headers(security);
    headers.set('Content-Type','text/plain; charset=utf-8');headers.set('Cache-Control','public, max-age=86400');
    return new Response(request.method==='HEAD'?null:asset.body,{status:asset.status,headers});
  }
  const canonical = ['/advocate/', '/signin/'].includes(pathname) ? pathname.slice(0, -1) : pathname;
  const tool=toolModes.toolRoute(url);
  if(pathname.startsWith('/_pages/'))return new Response('Not found',{status:404,headers:security});
  let page = pages[tool?.page||canonical];
  if (!page) return new Response('Not found', {status: 404, headers: security});
  let offline = false;
  if (!independent.has(canonical)&&!vedicPrivacy.isVedic(canonical)) {
    offline = true;
    if (url.hostname === 'apps.sushantsynapse.com') {
      try {
        const response = await originFetch(new Request(new URL('/healthz', url), {signal: AbortSignal.timeout(4000), redirect: 'manual'}));
        offline = !response.ok;
        await response.body?.cancel();
      } catch { /* Render the offline page, including without JavaScript. */ }
    }
    if (offline) page = '/_pages/unavailable.html';
  }
  const response = await env.ASSETS.fetch(new Request(new URL(page, url)));
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(security)) headers.set(name, value);
  if(studio.studioPath.test(canonical))headers.set('Content-Security-Policy',tool?.mode==='lyrics'?lyricVideo.policy:studio.policy);
  if(vedicPrivacy.isVedic(canonical))for(const [key,value]of Object.entries(vedicPrivacy.headers))headers.set(key,value);
  if (offline) headers.set('Retry-After', '30');
  const pageResponse=new Response(request.method === 'HEAD' ? null : response.body, {status: offline ? 503 : response.status, headers});
  return adsense.responseWithAds(pageResponse,canonical,request.headers.get('Cookie')||'',crypto.randomUUID(),request.method);
}
export default {fetch(request, env) { return handle(request, env); }};
