// Canonical shared legal/language markup, composed before serving or exporting.
const footer="<footer class=\"synapse-legal-footer\" aria-label=\"Platform legal information\"><div class=\"synapse-footer-brand\"><a href=\"/\" translate=\"no\"><img src=\"/logo-adaptive-192.png\" width=\"36\" height=\"36\" alt=\"\"><strong>Sushant Synapse</strong></a></div><nav aria-label=\"Platform links\"><a href=\"https://sushantsynapse.com/\">Company website</a><a href=\"/feedback\">Feedback &amp; ideas</a><a href=\"/support\">Support us</a><a href=\"/showcase\">Watch demos</a><a href=\"https://wa.me/917069222412?text=Hello%2C%20I%20would%20like%20to%20contact%20Sushant%20Synapse.\" target=\"_blank\" rel=\"noopener noreferrer\">WhatsApp</a><a href=\"/privacy\">Privacy</a><a href=\"/terms\">Usage terms</a><a href=\"/contact\">Contact</a><a href=\"/legal/third-party-notices\">Third-party notices</a></nav><div class=\"synapse-language\" data-language-control hidden role=\"group\" aria-label=\"Interface language / \u092d\u093e\u0937\u093e\"><span>Language / \u092d\u093e\u0937\u093e</span><button type=\"button\" lang=\"en\" data-interface-language=\"en\" aria-pressed=\"true\">English</button><button type=\"button\" lang=\"hi\" data-interface-language=\"hi\" aria-pressed=\"false\">\u0939\u093f\u0928\u094d\u0926\u0940</button><small data-language-help hidden></small></div></footer>";
const freeApps=new Set(require('../app-registry').apps
 .filter(app=>app.public&&!app.catalogueParent&&app.status==='Available')
 .map(app=>app.id==='daily-spark'?'take-a-break':app.id));
function legalHtml(html){
 const app=html.match(/<body\b[^>]*\sdata-ui-app="([^"]+)"/i)?.[1];
 const freePage=app==='portal'||freeApps.has(app);
 html=html.replaceAll('<!-- synapse:public-tool-assets -->',publicToolAssets);
 html=html.replace(/<!-- synapse:public-tool-header( with-home-link)? -->/g,(_,home)=>publicToolHeader(home));
 const shared=/<body\b[^>]*\bdata-ui-app=/i.test(html)||html.includes('/shared/platform-shell.js')||html.includes('<!-- synapse:legal-footer -->');
 if(shared)html=html.replace(/<nav\b[^>]*class="synapse-help-nav"[^>]*>[\s\S]*?<\/nav>/gi,'');
 if(shared&&!html.includes('class="synapse-legal-footer"')){
  // Compose once, outside app roots that are replaced during navigation/sign-in.
  html=html.replaceAll('<!-- synapse:legal-footer -->','');
  html=html.replace(/<footer\b[^>]*class="admin-footer"[^>]*>[\s\S]*?<\/footer>/gi,'');
  html=html.replace(/<\/body>/i,footer+'</body>');
 }
 if(shared&&!html.includes('/shared/legal-footer.css'))html=html.replace('</head>','<link rel="stylesheet" href="/shared/legal-footer.css"></head>');
 // Some local tools had a shared header but never loaded its language service.
 if(html.includes('/shared/platform-shell.js')&&!html.includes('/shared/language.js'))html=html.replace('</head>','<script src="/shared/language.js?v=20261025-global" defer></script></head>');
 if(freePage){
  if(!html.includes('data-compact-platform-logo'))html=html.replace(/<body\b/i,'<body data-compact-platform-logo');
  html=html.replaceAll('src="/logo-adaptive-192.png"','src="/logo-adaptive-128.webp"');
  const icon='<link rel="icon" type="image/webp" sizes="128x128" href="/logo-adaptive-128.webp">';
  html=html.replace(/<link\b[^>]*\srel="(?:icon|shortcut icon)"[^>]*\shref="\/(?:logo-adaptive-192\.png|favicon\.svg)(?:\?[^"]*)?"[^>]*>/gi,icon);
  if(!/<link\b[^>]*\srel="(?:icon|shortcut icon)"/i.test(html))html=html.replace('</head>',icon+'</head>');
 }
 return html;
}
const publicToolAssets=[
 '<link rel="stylesheet" href="/shared/platform-header.css?v=20261001-toggle">',
 '<link rel="stylesheet" href="/shared/legal-footer.css?v=20261010-language">',
 '<link rel="stylesheet" href="/shared/premium.css?v=20261018-refined">',
 '<link rel="stylesheet" href="/shared/platform-shell.css?v=20261018-refined">',
 '<script src="/shared/platform-shell.js?v=20261016-wins" defer></script>',
].join('\n');
function publicToolHeader(home){
 const homeLink=home?'<a class="all-apps" href="/">All apps &nearr;</a>':'';
 return '<header class="platform-app-toolbar platform-toolbar-empty synapse-header">'
  +'<a class="brand" href="/" aria-label="Sushant Synapse home"><img src="/logo-adaptive-192.png" width="42" height="42" alt=""><span>Sushant Synapse<small>PLATFORM</small></span></a>'
  +'<div class="header-actions">'+homeLink+'<button type="button" id="theme" data-theme-toggle aria-label="Dark mode"></button></div></header>';
}
module.exports={legalHtml,footer};
