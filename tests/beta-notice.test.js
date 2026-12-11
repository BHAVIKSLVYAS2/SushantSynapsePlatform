const {test}=require('node:test'),assert=require('node:assert/strict');
const {betaHtml,whatsapp}=require('../packages/ui/beta-html.cjs');
const {renderPage,pagePolicy}=require('../packages/ui/adsense.cjs');

test('free apps reuse compact platform branding and keep their own icons',()=>{
 const page=(app,icon)=>betaHtml('<head>'+icon+'</head><body data-ui-app="'+app+'"></body>');
 const compact=page('qr-maker','<link rel="icon" href="/logo-adaptive-192.png">');
 assert.match(compact,/<body data-compact-platform-logo data-ui-app="qr-maker">/);
 assert.match(compact,/rel="icon" type="image\/webp" sizes="128x128" href="\/logo-adaptive-128\.webp"/);
 assert.equal(betaHtml(compact),compact);
 assert.match(page('rashifal-kundli','<link rel="icon" href="/ritvayam-logo.svg">'),/rel="icon" href="\/ritvayam-logo\.svg"/);
 assert.doesNotMatch(page('advocate',''),/data-compact-platform-logo/);
});

test('anonymous pages authorize module preloads with the response nonce',()=>{
 const nonce='9ed51a2d-8c8f-4db2-9991-d7ab172cbafb';
 const html=renderPage('<head><link rel="modulepreload" href="/child.mjs"><link rel="stylesheet" href="/style.css"></head>',nonce);
 assert.ok(html.includes('<link nonce="'+nonce+'" rel="modulepreload" href="/child.mjs">'));
 assert.ok(html.includes('<link rel="stylesheet" href="/style.css">'));
 assert.ok(pagePolicy(nonce).includes("'nonce-"+nonce+"' 'unsafe-inline' 'unsafe-eval' 'strict-dynamic'"));
});
test('beta markup is idempotent, readable without JS and preserves app scripts',()=>{
 const html=betaHtml('<html><head><link rel="icon" href="/logo-adaptive-192.png"></head><body><main>App</main><script src="/app.js"></script><footer class="synapse-legal-footer">Legal</footer></body></html>');
 assert.equal(betaHtml(html),html);assert.equal((html.match(/data-synapse-beta/g)||[]).length,1);
 assert.match(html,/rel="icon" type="image\/png" sizes="192x192" href="\/logo-adaptive-192\.png\?v=20261029-company"/);
 assert.ok(html.includes('<script src="/app.js"></script>'));assert.ok(html.indexOf('data-synapse-beta')<html.indexOf('<footer'));
 assert.match(html,/beta-notice.js" defer/);assert.match(html,/Verify important information/);
 assert.equal(betaHtml('<svg/>'),'<svg/>');assert.ok(betaHtml('<head></head><body>Admin</body>').includes('data-synapse-beta'));
 const url=new URL(whatsapp);assert.equal(url.origin,'https://wa.me');assert.equal(url.pathname,'/917874166009');
 assert.ok(url.searchParams.get('text').includes('content/licensing concern'));assert.equal(url.searchParams.size,1);
});
