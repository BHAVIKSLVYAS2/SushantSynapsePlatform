const fs = require('node:fs');
const path = require('node:path');
const {staticAssets} = require('../../server/static-assets');
const root = path.resolve(__dirname, '../..');
const output = path.join(__dirname, 'dist');
// Export only the public allowlist, never data, credentials or backend source.
function build({fullstack=false,organisations=false}={}) {
  require('../build-home.cjs').buildHome();
  // Refresh after the build: the registry may have loaded an older chunk manifest.
  for(const url of Object.keys(staticAssets))if(url.startsWith('/rashifal-kundli/chunks/'))delete staticAssets[url];
  Object.assign(staticAssets,require('../../apps/rashifal-kundli/public-assets.cjs').generatedChunks());
  if (fs.existsSync(output)) {
    if (fs.realpathSync(output) !== output || path.relative(root, output) !== path.join('infrastructure', 'cloudflare', 'dist')) throw Error('Unsafe export path');
    fs.rmSync(output, {recursive: true});
  }
  fs.mkdirSync(output, {recursive: true});
  const pages = {}, files = new Map();
  for (const [url, source] of Object.entries(staticAssets)) {
    const target = source.endsWith('.html') ? (url.startsWith('/_pages/')?url:'/_pages/' + (url.replaceAll('/', '') || 'home')) + '.html' : url;
    if (source.endsWith('.html')) pages[url] = target;
    files.set(target, source);
  }
  files.set('/_pages/unavailable.html', 'apps/portal/frontend/unavailable.html');
  files.set('/shared/availability.js', 'packages/ui/availability.js');
  files.set('/shared/availability.css', 'packages/ui/availability.css');
  for (const [url, source] of files) {
    const target = path.join(output, url);
    fs.mkdirSync(path.dirname(target), {recursive: true});
    let contents = fs.readFileSync(path.join(root, source));
    if(source.endsWith('/ffmpeg-core.wasm')) contents=require('node:zlib').gzipSync(contents);
    // Install fetch interception before app scripts; avoid waiting on its CSS.
    const vedic=source.startsWith('apps/rashifal-kundli/');
    if (source.endsWith('.html')&&!vedic) contents = Buffer.from(contents.toString().replace('<head>', '<head><script src="/shared/availability.js?v=20261019-delivery"></script><link rel="stylesheet" href="/shared/availability.css">'));
    if(source.endsWith('.html')&&!vedic)contents=Buffer.from(require('../../packages/ui/beta-html.cjs').betaHtml(require('../../packages/ui/theme-html.cjs').earlyTheme(contents.toString())));
    fs.writeFileSync(target, contents);
  }
  fs.writeFileSync(path.join(__dirname, 'pages.json'), JSON.stringify(pages, null, 2) + '\n');
  if(fullstack){
    fs.mkdirSync(path.join(output, '_edge'), {recursive:true});
    fs.copyFileSync(path.join(root, 'docs/FUNCTIONALITY_LEDGER.md'), path.join(output, '_edge/functionality-ledger.md'));
  }
  if(organisations){
    require('./build-organisations.cjs').build();
    const mappings=require('../../apps/admin/backend/preview-assets.cjs');
    const manifest={};
    for(const [url,source]of Object.entries(mappings)){
      const target='/_organisations/'+url.slice(1)+(source.endsWith('.html')?'.html':'');
      manifest[url]=target;const filename=path.join(output,target);fs.mkdirSync(path.dirname(filename),{recursive:true});
      let content=fs.readFileSync(path.join(root,source),'utf8');
      if(source.endsWith('.html'))content=require('../../packages/ui/beta-html.cjs').betaHtml(require('../../packages/ui/theme-html.cjs').earlyTheme(content));
      if(source.endsWith('.html'))content=content.replace('<html lang="en">','<html lang="en" data-runtime="cloud">').replace(/Local preview[^<]*/g,'Organisation workspace');
      fs.writeFileSync(filename,content);
    }
    fs.writeFileSync(path.join(__dirname,'organisation-pages.json'),JSON.stringify(manifest));
  }
  require('./build-delivery.cjs').prepareDelivery(output,files);
  const cached=require('./build-static-cache.cjs').cacheStaticAssets(output,files);
  fs.writeFileSync(path.join(output, '_headers'), `/*
  X-Synapse-Frontend: cloudflare
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Strict-Transport-Security: max-age=3600
  Referrer-Policy: same-origin
  Cache-Control: no-cache
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'

/_pages/home.html
  ! Content-Security-Policy

${cached.prefix}/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
`);
  console.log(`Exported ${files.size} public frontend assets; no database or credentials included.`);
  return {output, pages, files};
}
if (require.main === module) build({fullstack:process.argv.includes('--fullstack'),organisations:process.argv.includes('--organisations')});
module.exports = {build};
