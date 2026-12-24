const {test,expect}=require('../../../../tests/browser-fixture.js');

const publicCardCount=require('../../../../packages/app-registry').visibleApps().filter(app=>app.public&&!app.homeFeatureOnly).length;

test('Ritvayam follows the supplied ivory navy gold reference and preserves live controls',async({page})=>{
 await page.setViewportSize({width:1024,height:1000});
 await page.clock.setFixedTime(new Date('2026-10-25T08:30:00Z'));await page.goto(base+'/');const card=page.locator('[data-home-vedic]');await card.scrollIntoViewIfNeeded();await expect(card).toHaveAttribute('data-calendar-ready','true');await expect(card.locator('h2')).toHaveCSS('font-family',/Georgia/);await expect(card.locator('.almanac-current')).toHaveAttribute('data-tone','positive');await expect(card.locator('.almanac-current-identity strong')).toHaveText('Shubh');await expect(card.getByRole('link',{name:'Rashifal',exact:true})).toHaveAttribute('href','/rashifal-kundli/rashifal');
 expect((await card.boundingBox()).height).toBeLessThan(610);
 await expect(card.locator('.home-vedic-facts dt').first()).toHaveCSS('font-family',/Arial/);
 for(const theme of ['light','dark']){await page.evaluate(theme=>SynapseTheme.write(theme),theme);const values=await card.evaluate((node,theme)=>{const css=getComputedStyle(node);return {ink:css.getPropertyValue('--rv-ink').trim(),button:css.getPropertyValue('--rv-indigo').trim(),expectedInk:css.getPropertyValue(theme==='light'?'--light-text':'--dark-text').trim(),expectedButton:css.getPropertyValue(theme==='light'?'--light-accent':'--dark-accent').trim()};},theme);expect(values.ink).toBe(values.expectedInk);expect(values.button).toBe(values.expectedButton);}
 await expect(page.locator('#free-apps .public-apps > [data-home-vedic]:nth-child(7)')).toHaveCount(1);
 await expect(card.locator('[data-almanac-event=sunrise]')).toBeVisible();
 await card.locator('.almanac-compact>details>summary').click();await expect(card.locator('li[aria-current=time]')).toHaveCount(1);const end=Number(await card.locator('li[aria-current=time]').getAttribute('data-end'));await page.clock.setFixedTime(new Date(end));await expect(card.locator('.almanac-current')).toHaveAttribute('data-tone','challenging');await expect(card.locator('.almanac-current-identity strong')).toHaveText('Rog');
 for(const language of ['hi','gu','en']){
  await page.evaluate(language=>SynapseLanguage.set(language),language);
  await expect(card.locator('.daily-almanac')).toHaveAttribute('lang',language);
  for(const width of [320,360,390,412,768,1024,1440]){
   await page.setViewportSize({width,height:1000});
   const layout=await card.evaluate(el=>{
    const calendar=el.querySelector('.home-vedic-calendar').getBoundingClientRect();
    const timings=el.querySelector('[data-home-almanac]').getBoundingClientRect();
    return {stacked:timings.top>=calendar.bottom-1,sideBySide:timings.left>=calendar.right-1,
     overflow:document.documentElement.scrollWidth>innerWidth||el.scrollWidth>el.clientWidth+1};
   });
   expect(layout.overflow,`${width} ${language}`).toBe(false);
   expect(width>=900?layout.sideBySide:layout.stacked,`${width} ${language}`).toBe(true);
  }
 }
});

test('UX review: home search includes featured Ritvayam and hides unrelated content',async({page})=>{
 await page.setViewportSize({width:390,height:900});await page.goto(base+'/');await page.locator('#home-search-input').fill('kundli');
 await page.screenshot({path:'.publish/ui-ux-audit/home-search-'+(process.env.UI_AUDIT_BASELINE?'before':'after')+'.png',fullPage:true});
 await expect(page.locator('.home-search-empty')).toBeHidden();await expect(page.locator('[data-home-vedic]')).toBeVisible();
 await page.locator('#home-search-input').fill('Photo Resize');await expect(page.locator('[data-home-vedic]')).toBeHidden();
 await page.getByRole('button',{name:'Clear app search'}).click();await expect(page.locator('[data-home-vedic]')).toBeVisible();
});

test('UX review: switcher supports task search, recovery and keyboard focus',async({page})=>{
 await page.setViewportSize({width:390,height:900});await page.goto(base+'/qr-maker');
 const trigger=page.locator('.platform-switch'),modal=page.locator('#platform-switcher'),search=modal.locator('input');
 await trigger.click();await expect(search).toBeFocused();await search.fill('kundli');
 await modal.screenshot({path:'.publish/ui-ux-audit/switcher-'+(process.env.UI_AUDIT_BASELINE?'before':'after')+'.png'});
 await expect(modal.locator('a[href="/rashifal-kundli"]')).toBeVisible();
 for(const query of ['कुंडली','રિત્વયમ','receipt','schedule']){await search.fill(query);await expect(modal.locator('nav a:visible').first()).toBeVisible();}
 await search.fill('unfindable-app-999');await expect(modal.locator('.platform-switcher-empty')).toBeVisible();
 await modal.locator('[data-clear-app-search]').click();await expect(search).toHaveValue('');await expect(search).toBeFocused();
 await expect(trigger).toHaveAttribute('aria-expanded','true');await page.keyboard.press('Escape');await expect(modal).not.toBeVisible();await expect(trigger).toBeFocused();await expect(trigger).toHaveAttribute('aria-expanded','false');
 await trigger.click();await expect(search).toHaveValue('');
 for(const width of [320,390,768,1440])for(const theme of ['light','dark']){await page.setViewportSize({width,height:900});await page.evaluate(t=>SynapseTheme.write(t),theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
});
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
let child,base,dir;
test.beforeEach(async()=>{
 dir=fs.mkdtempSync(path.join(os.tmpdir(),'synapse-catalogue-'));
 child=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',DATA_DIR:dir,DATABASE_PROVIDER:'sqlite',NODE_ENV:'test'},stdio:['ignore','pipe','pipe'],windowsHide:true});
 await new Promise((resolve,reject)=>{
  let out='';const timer=setTimeout(()=>reject(Error('Catalogue fixture startup timeout: '+out)),15000);
  child.stdout.on('data',chunk=>{out+=chunk;const match=/localhost:(\d+)/.exec(out);if(match){base='http://127.0.0.1:'+match[1];clearTimeout(timer);resolve();}});
  child.stderr.on('data',chunk=>out+=chunk);child.once('error',error=>{clearTimeout(timer);reject(error);});child.once('exit',code=>{clearTimeout(timer);reject(Error('Catalogue fixture exited '+code));});
 });
});
test.afterEach(async()=>{if(child?.exitCode===null)await new Promise(resolve=>{child.once('exit',resolve);child.kill();});if(dir)fs.rmSync(dir,{recursive:true,force:true});});
const owner={name:'Catalogue Owner',firmName:'Isolated workspace',email:'owner@catalogue.example',password:'Catalogue test password!'};

test('compact launcher has stable touch targets and two-line names across every requested viewport',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('synapse-home-view','compact'));
 await page.goto(base+'/');const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const width of [320,360,390,430,600,768,900,1024])for(const theme of ['light','dark']){
  await page.setViewportSize({width,height:900});await page.evaluate(t=>SynapseTheme.write(t),theme);
  const layout=await page.locator('.public-apps').evaluate(grid=>({columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,width:grid.clientWidth,scroll:grid.scrollWidth,cards:[...grid.querySelectorAll('.public-app')].map(card=>{const r=card.getBoundingClientRect(),icon=card.querySelector('.compact-app-icon').getBoundingClientRect(),name=card.querySelector('h2');return {width:r.width,height:r.height,icon:[icon.width,icon.height],clamp:getComputedStyle(name).webkitLineClamp,text:name.textContent,nameBottom:name.getBoundingClientRect().bottom-r.top,iconTop:icon.top-r.top};})}));
  expect(layout.columns,`${width} ${theme}`).toBe(width<=430?2:3);expect(layout.scroll).toBeLessThanOrEqual(layout.width);const work=await page.locator('.workspace-grid').evaluate(grid=>({columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,heights:[...grid.querySelectorAll('.compact-app')].map(card=>card.getBoundingClientRect().height)}));expect(work.columns).toBe(width<360?2:width>=900?4:3);expect(work.heights.every(h=>h>=130&&h<=152)).toBe(true);if(width<360){expect(layout.cards.every(card=>card.width>=120)).toBe(true);await expect(page.locator('.public-app .compact-app-description').first()).toBeVisible();}
  for(const card of layout.cards){expect(card.height).toBeGreaterThanOrEqual(130);expect(card.height).toBeLessThanOrEqual(152);expect(card.width).toBeGreaterThanOrEqual(44);expect(card.icon).toEqual([44,40]);expect(card.clamp).toBe('2');expect(card.nameBottom).toBeLessThanOrEqual(card.height);expect(card.iconTop).toBe(7);expect(card.text.length).toBeGreaterThan(0);}
  await expect(page.locator('.public-app p,.public-app-arrow,.public-app-category')).toHaveCount(0);await expect(page.locator('.home-feature-badge')).toHaveCount(5);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if([320,360,390,430,768,1024].includes(width))await page.locator('.public-apps').screenshot({path:`.publish/compact-launcher-${width}-${theme}.png`});
 }
 await page.emulateMedia({reducedMotion:'reduce'});expect(await page.locator('.public-app').first().evaluate(card=>getComputedStyle(card).transitionDuration)).toBe('0s');expect(errors).toEqual([]);
});

test('launcher accommodates twenty metadata-driven apps, long names, filters and native keyboard links',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('synapse-home-view','compact'));
 await page.setViewportSize({width:390,height:900});await page.goto(base+'/');const extra=20-await page.locator('.public-app').count();await page.evaluate(extra=>{const template=SynapseCatalogue.apps.find(app=>app.id==='photo-resize');for(let n=0;n<extra;n++){const app={...template,id:'launcher-fixture-'+n,name:'Extraordinarily Long App Name '+n,featured:false,homeOrder:500+n};SynapseCatalogue.apps.push(app);document.querySelector('.public-apps').insertAdjacentHTML('beforeend',SynapseCatalogue.renderCard(app));}},extra);
 await expect(page.locator('#free-apps .compact-app')).toHaveCount(20);expect(await page.locator('.public-apps').evaluate(grid=>grid.scrollWidth<=grid.clientWidth)).toBe(true);
 await page.locator('#home-search-input').fill('Extraordinarily');await expect(page.locator('.public-app:not([hidden])')).toHaveCount(extra);await page.locator('#home-search-input').press('Escape');await expect(page.locator('.public-app:not([hidden])')).toHaveCount(20);
 await page.evaluate(()=>{const app={...SynapseCatalogue.apps.find(app=>app.id==='photo-resize'),id:'planned-fixture',status:'Planned'};document.querySelector('.public-apps').insertAdjacentHTML('beforeend',SynapseCatalogue.renderCard(app));});const planned=page.locator('#free-apps [data-app-id=planned-fixture]').first();await expect(planned).toBeVisible();await expect(planned.locator('[aria-disabled=true]')).toHaveCount(1);await expect(planned.locator('a,button')).toHaveCount(0);
 const target=page.locator('.public-app[data-app-id=photo-resize]');await target.scrollIntoViewIfNeeded();await target.focus();await expect(target).toBeFocused();await target.press('Enter');await expect(page).toHaveURL(base+'/photo-resize');
});

test('Rashifal feature replaces Daily Satire with a live calendar and working app links',async({page})=>{
 const errors=[],editorial=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/api/arena-editorial'))editorial.push(r.url());});
 await page.clock.setFixedTime(new Date('2026-10-25T08:30:00Z'));await page.goto(base+'/');
 await expect(page.locator('.public-app[data-app-id="rashifal-kundli"]')).toHaveCount(0);
 const card=page.locator('[data-home-vedic]');await card.scrollIntoViewIfNeeded();await expect(card).toHaveAttribute('data-calendar-ready','true');
 await expect(card.locator('h2')).toHaveText('Ritvayam');await expect(card.locator('.ritvayam-mark')).toHaveCount(1);
 await expect(card.locator('[data-vedic-samvat]')).toHaveText('2083');await expect(card.locator('[data-vedic-month]')).toHaveText('Ashvina');
 await expect(card.locator('[data-vedic-date]')).toHaveText(/25 Oct,? 2026/);await expect(card.locator('[data-vedic-tithi]')).not.toHaveText('—');
 await expect(card.getByRole('link',{name:'Rashifal',exact:true})).toHaveAttribute('href','/rashifal-kundli/rashifal');await expect(card.getByRole('link',{name:'Kundli',exact:true})).toHaveAttribute('href','/rashifal-kundli');
 await expect(page.locator('.arena-discovery,[data-home-satire]')).toHaveCount(0);expect(editorial).toEqual([]);
 for(const width of [320,390,768,1440])for(const theme of ['light','dark','deep']){
  await page.setViewportSize({width,height:900});await page.evaluate(t=>SynapseTheme.write(t),theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.setViewportSize({width:390,height:900});await page.evaluate(()=>SynapseTheme.write('light'));await card.screenshot({path:'.publish/home-vedic-mobile-light.png'});
 await page.evaluate(()=>SynapseTheme.write('dark'));await card.screenshot({path:'.publish/home-vedic-mobile-dark.png'});
 await page.setViewportSize({width:1440,height:1000});await card.screenshot({path:'.publish/home-vedic-desktop-dark.png'});
 await page.evaluate(()=>localStorage.setItem('synapse-language','hi'));await page.reload();await card.scrollIntoViewIfNeeded();await expect(card.locator('[data-vedic-month]')).toContainText('आश्विन');await expect(card.locator('[data-vedic-samvat-label] .vedic-label-full')).toHaveText('विक्रम संवत');
 await page.evaluate(()=>SynapseLanguage.set('gu'));await expect(card.locator('[data-vedic-month]')).toContainText('આસો');await expect(card.locator('[data-vedic-samvat-label] .vedic-label-full')).toHaveText('વિક્રમ સંવત');await expect(card.locator('[data-vedic-date]')).toContainText('ઑક્ટો');await card.screenshot({path:'.publish/ritvayam-home-gu.png'});
 const retired=await page.request.get(base+'/satire-arena/daily',{maxRedirects:0});expect(retired.status()).toBe(404);expect(retired.headers().location).toBeUndefined();
 expect(errors).toEqual([]);
});

test('Explore starts immediately with diagonal Featured ribbons and one search',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('synapse-home-view','compact'));
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:390,height:1050});await page.goto(base+'/');
 await expect(page.locator('#home-search-input')).toHaveCount(1);await expect(page.locator('.home-featured,.home-feature-grid,.home-carousel-dots,.home-carousel-arrows,#app-finder-trigger')).toHaveCount(0);
 expect(await page.locator('.public-app').evaluateAll(cards=>cards.slice(0,8).map(a=>a.dataset.appId))).toEqual(['ritual-assist','japseva','moment-studio','daily-spark','parivaar-saathi','rozhisab','bill-splitter','academy']);await expect(page.locator('.home-feature-badge svg')).toHaveCount(5);await expect(page.locator('.home-feature-badge')).toHaveCount(5);expect(await page.locator('.public-app.is-featured').evaluateAll(cards=>cards.map(a=>a.dataset.appId))).toEqual(['ritual-assist','japseva','moment-studio','daily-spark','academy']);
 await expect(page.locator('.public-app[data-app-id=satire-arena]')).toHaveCount(0);
 await page.locator('#home-search-input').fill('Photo Resize');await expect(page.locator('.public-app:not([hidden])')).toHaveCount(1);await page.locator('#home-search-input').press('Escape');await expect(page.locator('.public-app:not([hidden])')).toHaveCount(publicCardCount);
 await page.locator('#home-search-input').fill('nonexistent-home-app');await expect(page.locator('.home-search-empty')).toBeVisible();await expect(page.locator('#home-tool-grid')).toBeHidden();await page.getByRole('button',{name:'Clear app search'}).click();
 for(const width of [320,390,768,1440])for(const theme of ['light','dark','deep']){
  await page.setViewportSize({width,height:1050});await page.evaluate(t=>window.SynapseTheme.write(t),theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const layout=await page.locator('.public-apps').evaluate(el=>({columns:getComputedStyle(el).gridTemplateColumns.split(' ').length,direct:el.querySelectorAll(':scope > .catalogue-item').length}));expect(layout).toEqual({columns:width<=430?2:3,direct:publicCardCount});
  const gap=await page.locator('[data-home-vedic]').evaluate(el=>el.getBoundingClientRect().top-el.previousElementSibling.getBoundingClientRect().bottom);expect(gap).toBeGreaterThanOrEqual(0);expect(gap).toBeLessThanOrEqual(24);
  expect(await page.locator('.public-app.is-featured').evaluateAll(cards=>cards.every(card=>{const ribbon=card.querySelector('.home-feature-badge'),badge=ribbon.getBoundingClientRect(),title=card.querySelector('h2').getBoundingClientRect(),box=card.getBoundingClientRect();return getComputedStyle(ribbon).clipPath.startsWith('polygon(')&&badge.left-box.left<=2&&badge.top-box.top<=2&&badge.right<=box.right&&badge.bottom<=title.top;}))).toBe(true);
 }
 await page.setViewportSize({width:390,height:1050});await page.evaluate(()=>{window.SynapseTheme.write('light');scrollTo({top:0,behavior:'instant'});});await page.waitForTimeout(300);await page.screenshot({path:'.publish/explore-badges-local.png'});
 for(const query of ['BatchFee Lite','Timetable Lite']){
  await page.locator('#home-search-input').fill(query);
  await expect(page.locator('.public-app:not([hidden])')).toHaveAttribute('data-app-id','academy');
 }
 for(const path of ['/batchfee-lite','/timetable-lite']){
  expect((await page.request.get(base+path,{maxRedirects:0})).status()).toBe(404);
 }
 await page.locator('.public-app[data-app-id=academy]').click();await expect(page).toHaveURL(base+'/academy');
 await page.locator('.academy-modules a[href="/academy?mode=fees"]').click();await expect(page).toHaveURL(base+'/academy?mode=fees');
 await expect(page.getByRole('button',{name:'Set up my academy'})).toBeVisible();expect(errors).toEqual([]);
});
test('public tools open directly and private launch failures remain blocked',async({page})=>{
 await page.request.post(base+'/api/auth/setup',{data:owner});await page.goto(base+'/');await expect(page.locator('#catalogue-account')).toBeVisible();await page.route('**/api/platform/apps/photo-resize/launch',r=>r.fulfill({status:503,json:{error:'Recent tracking offline.'}}));await page.locator('.public-app[data-app-id=photo-resize]').click();await expect(page).toHaveURL(base+'/photo-resize');await page.goto(base+'/');await page.route('**/api/platform/apps/advocate/launch?recent=0',r=>r.fulfill({status:503,json:{error:'Workspace offline.'}}));await page.getByRole('button',{name:'Open Chambers',exact:true}).click();await expect(page.locator('#notice')).toContainText('Workspace offline.');await expect(page).toHaveURL(base+'/');
});
test('home starts with search and apps without redundant entry cards or heading',async({page})=>{
 await page.setViewportSize({width:390,height:446});await page.goto(base+'/');
 await expect(page.locator('.home-entry-paths,.home-entry-explore,.home-entry-workspace,#free-title')).toHaveCount(0);
 const search=await page.locator('.home-search').boundingBox(),card=await page.locator('[data-home-vedic]').boundingBox(),app=await page.locator('.public-app').first().boundingBox();
 expect(search.y).toBeLessThan(app.y);expect(app.y+app.height).toBeLessThanOrEqual(card.y);
});
test('one catalogue survives sign-in and sign-out without duplicate Home or favourites controls',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/');await expect(page.locator('.public-app')).toHaveCount(publicCardCount);
 const snapshot=()=>page.locator('.public-app').evaluateAll(cards=>cards.map(a=>({id:a.dataset.appId,name:a.querySelector('h2').textContent,href:a.getAttribute('href')})));const before=await snapshot();await page.locator('.platform-settings>summary').click();await page.locator('.home-view-switch').click();await page.locator('.home-view-switch').click();
 expect((await page.request.post(base+'/api/auth/setup',{data:owner})).status()).toBe(201);await page.reload();await expect(page.locator('#catalogue-account')).toBeVisible();await expect(page.locator('.public-home')).toHaveCount(1);await expect(page.locator('.app-grid,.app-card')).toHaveCount(0);expect(await snapshot()).toEqual(before);await expect(page.locator('html')).toHaveAttribute('data-home-view','compact');await expect(page.locator('.home-view-switch')).toHaveCount(1);await page.locator('.platform-settings>summary').click();await page.locator('.home-view-switch').click();await expect(page.locator('html')).toHaveAttribute('data-home-view','comfort');await page.keyboard.press('Escape');await expect(page.locator('.platform-settings')).not.toHaveAttribute('open','');
 await expect(page.locator('#catalogue-account [data-section=apps],#catalogue-account [data-section=recent],#catalogue-account [data-section=favorites],.catalogue-favorite')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Team access',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Open Chambers',exact:true})).toBeVisible();
 await expect(page.locator('.home-layout-actions')).toHaveCount(1);
 const homeResponse=await (await page.request.get(base+'/api/platform?view=home')).json();
 expect(homeResponse).not.toHaveProperty('preferences');
 expect(homeResponse).not.toHaveProperty('team');
 const prior=(await (await page.request.get(base+'/api/platform')).json()).preferences;
 expect((await page.request.post(base+'/api/platform/apps/advocate/launch?recent=0',{data:{}})).status()).toBe(200);
 expect((await (await page.request.get(base+'/api/platform')).json()).preferences).toEqual(prior);
 const teamResponse=page.waitForResponse(response=>response.url().endsWith('/api/platform?view=team'));
 await page.locator('#catalogue-account').getByRole('button',{name:'Team access'}).click();
 const team=await (await teamResponse).json();
 expect(team.team).toHaveLength(1);
 expect(team).not.toHaveProperty('preferences');
 await expect(page.getByRole('heading',{name:'Platform accounts'})).toBeVisible();
 const nav=page.getByRole('navigation',{name:'Platform navigation',exact:true});
 await nav.getByRole('button',{name:'All apps',exact:true}).click();
 await expect(page.locator('#catalogue-account')).toBeVisible();
 await page.getByRole('searchbox',{name:'Search web apps'}).fill('Chambers');await expect(page.locator('.workspace-card:visible')).toHaveCount(1);await expect(page.getByRole('button',{name:'Open Chambers',exact:true})).toBeVisible();await page.getByRole('button',{name:'Clear app search'}).click();
 for(const width of [320,390,768,1440])for(const theme of ['light','dark']){await page.setViewportSize({width,height:900});await page.evaluate(t=>window.SynapseTheme.write(t),theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.locator('#catalogue-account')).toHaveCount(0);await expect(page.locator('.public-app')).toHaveCount(publicCardCount);await expect(page.locator('[data-action=favorite]')).toHaveCount(0);await expect(page.getByRole('link',{name:/Sign in to Chambers/})).toBeVisible();expect(errors).toEqual([]);
});
test('missing access stays locked, unavailable apps stay unavailable, and public apps survive outages',async({page,browser})=>{
 await page.request.post(base+'/api/auth/setup',{data:owner});await page.request.post(base+'/api/users',{data:{name:'Restricted Member',email:'member@catalogue.example',password:'Member catalogue password!',role:'Clerk',appIds:[]}});await page.request.post(base+'/api/auth/logout');await page.request.post(base+'/api/auth/login',{data:{email:'member@catalogue.example',password:'Member catalogue password!'}});
 await page.goto(base+'/');await expect(page.locator('#catalogue-account')).toBeVisible();await expect(page.getByRole('button',{name:'Open Chambers',exact:true})).toHaveCount(0);await expect(page.locator('.workspace-card[data-app-id=advocate]')).toContainText('Access required');expect((await page.request.post(base+'/api/platform/apps/advocate/launch',{data:{}})).status()).toBe(403);
 expect((await page.request.get(base+'/api/platform?view=team')).status()).toBe(403);
 expect((await page.request.post(base+'/api/platform/apps/advocate/launch?recent=0',{data:{}})).status()).toBe(403);
 await page.route('**/api/platform?view=home',async route=>{const response=await route.fetch(),data=await response.json();data.apps=data.apps.map(a=>a.public?a:{...a,accessible:false,status:'Unavailable',description:'Organisation integration is unavailable.'});await route.fulfill({json:data});});await page.reload();await expect(page.locator('.workspace-card[data-app-id=advocate]')).toContainText('Unavailable');await expect(page.locator('.workspace-card[data-app-id=advocate] [data-action=launch]')).toHaveCount(0);
 const guest=await require('../../../../tests/browser-fixture.js').acknowledgedContext(browser);try{const fallback=await guest.newPage();await fallback.route('**/api/auth/status',r=>r.abort());await fallback.goto(base+'/');await expect(fallback.locator('.public-app')).toHaveCount(publicCardCount);await expect(fallback.locator('.public-app[href="/photo-resize"]')).toBeVisible();}finally{await guest.close();}
 const nojs=await require('../../../../tests/browser-fixture.js').acknowledgedContext(browser,{javaScriptEnabled:false});try{const fallback=await nojs.newPage();await fallback.goto(base+'/');await expect(fallback.locator('.public-app')).toHaveCount(publicCardCount);await expect(fallback.locator('.home-featured')).toHaveCount(0);await expect(fallback.locator('.home-feature-badge')).toHaveCount(5);await expect(fallback.getByRole('link',{name:/Sign in to Chambers/})).toBeVisible();}finally{await nojs.close();}
});

test('home catalogue is the single app list and retains existing shortcut preferences without rendering repeats',async({page})=>{
 const saved={pins:['rozhisab','japseva'],recent:['rozhisab','kiraya-saathi']};await page.addInitScript(value=>localStorage.setItem('synapse-tool-shortcuts-v1',JSON.stringify(value)),saved);
 await page.goto(base+'/');await expect(page.locator('.home-shortcuts,#shortcut-tool')).toHaveCount(0);await expect(page.getByRole('navigation',{name:'Pinned tools'})).toHaveCount(0);await expect(page.getByRole('navigation',{name:'Recent tools'})).toHaveCount(0);
 await page.locator('.home-filter-menu summary').click();await page.getByRole('button',{name:'Home & property',exact:true}).click();await expect(page.locator('.public-app[data-app-id=rozhisab]')).toBeVisible();await expect(page.locator('.public-app[data-app-id=kiraya-saathi]')).toBeVisible();await expect(page.locator('.public-app[data-app-id=advocate]')).toHaveCount(0);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('synapse-tool-shortcuts-v1')))).toEqual(saved);
});

for(const installed of [false,true]){
 test.describe(installed?'Installed mobile app':'Mobile browser',()=>{
  test.use({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  test('Back asks before exiting and preserves in-app navigation',async({page})=>{
   if(installed)await page.addInitScript(()=>{
    const match=window.matchMedia.bind(window);
    window.matchMedia=query=>query==='(display-mode: standalone)'?{matches:true}:match(query);
   });
   const previous='data:text/html,Previous';
   if(!installed)await page.goto(previous);
   await page.goto(base+'/');
   await page.locator('#home-search-input').tap();
   await page.locator('.public-app[data-app-id=japseva]').tap();
   await expect(page).toHaveURL(base+'/japseva');
   await page.goBack();
   await expect(page).toHaveURL(base+'/');
   const goBack=()=>page.evaluate(()=>{setTimeout(()=>history.back(),0);});
   const waitForExit=()=>page.waitForEvent('dialog');
   const cancelled=waitForExit();await goBack();
   const warning=await cancelled;expect(warning.message()).toContain('Leave this app?');
   expect(warning.message().includes('press Back again')).toBe(installed);
   await warning.dismiss();
   await expect.poll(()=>page.evaluate(()=>history.state?.synapseMobileExit?.root)).toBe(undefined);
   await expect(page.locator('#home-search-input')).toBeVisible();
   const confirmed=waitForExit();await goBack();
   await (await confirmed).accept();
   if(installed){
    await expect.poll(()=>page.evaluate(()=>history.state?.synapseMobileExit)).toBe(undefined);
    await expect(page).toHaveURL(base+'/');
   }else await expect(page).toHaveURL(previous);
  });
 });
}

test('Audio Video Studio is hidden from Home and retains reversible mode navigation',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/');
 const card=page.locator('.public-app[data-app-id=audio-to-video]');
 await expect(card).toHaveCount(0);
 await expect(page.locator('.public-app[data-app-id=lyric-video]')).toHaveCount(0);
 await page.locator('#home-search-input').fill('lyric video');
 await expect(page.locator('.public-app:not([hidden])')).toHaveCount(0);
 await page.goto(base+'/audio-to-video');
 const modes=page.getByRole('navigation',{name:'Studio modes'});
 await expect(modes.getByRole('link',{name:'Cover & Visualizer'})).toHaveAttribute('aria-current','page');
 await expect(page.locator('.platform-switch')).toContainText('Audio Video Studio');
 await expect(page.locator('#media')).toBeAttached();
 await page.evaluate(()=>SynapseTheme.write('light'));
 await page.screenshot({path:'.publish/audio-video-studio-cover.png',animations:'disabled'});
 await modes.getByRole('link',{name:'Lyric Video'}).click();await expect(page).toHaveURL(base+'/audio-to-video?mode=lyrics');
 await expect(modes.getByRole('link',{name:'Lyric Video'})).toHaveAttribute('aria-current','page');
 await expect(page.locator('.platform-switch')).toContainText('Audio Video Studio');
 await page.locator('#lyrics').fill('A saved lyric line');await expect(page.locator('#draft-status')).toContainText('draft saved');
 await page.screenshot({path:'.publish/audio-video-studio-lyrics.png',animations:'disabled'});
 await modes.getByRole('link',{name:'Cover & Visualizer'}).click();await expect(page).toHaveURL(base+'/audio-to-video');
 await page.goBack();await expect(page).toHaveURL(base+'/audio-to-video?mode=lyrics');
 await expect(page.locator('#lyrics')).toHaveValue('A saved lyric line');
 expect((await page.request.get(base+'/lyric-video',{maxRedirects:0})).status()).toBe(404);
 await page.goto(base+'/audio-to-video?mode=lyrics');
 await expect(page.locator('#lyrics')).toHaveValue('A saved lyric line');
 await page.setViewportSize({width:320,height:700});
 for(const theme of ['light','dark','deep']){
  await page.evaluate(theme=>SynapseTheme.write(theme),theme);
  expect(await modes.evaluate(node=>node.scrollWidth<=node.clientWidth)).toBe(true);
 }
});

test('Picksy is one launcher for the wheel and balanced teams',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>localStorage.setItem('synapse-home-layout-v1',JSON.stringify({order:[],pins:['team-mixer','decision-wheel']})));
 await page.goto(base+'/');await expect(page.locator('.public-apps>.catalogue-item').first()).toHaveAttribute('data-app-id','decision-wheel');
 await page.locator('#home-search-input').fill('team mixer');
 const picksy=page.locator('.public-app[data-app-id=decision-wheel]');
 await expect(page.locator('.public-app:not([hidden])')).toHaveCount(1);await expect(picksy).toBeVisible();await picksy.click();
 const modes=page.getByRole('navigation',{name:'Picksy modes'});
 await expect(modes.getByRole('link',{name:'Pick a name'})).toHaveAttribute('aria-current','page');
 await expect(page.locator('.platform-switch use')).toHaveAttribute('href','#home-art-wheel');
 await page.evaluate(()=>SynapseTheme.write('light'));
 await page.screenshot({path:'.publish/picksy-wheel-mode.png',animations:'disabled'});
 await modes.getByRole('link',{name:'Make teams'}).click();await expect(page).toHaveURL(base+'/picksy?mode=teams');
 await expect(modes.getByRole('link',{name:'Make teams'})).toHaveAttribute('aria-current','page');
 await expect(page.locator('.platform-switch use')).toHaveAttribute('href','#home-art-wheel');
 await page.locator('#names').fill('Aarav\nAnanya\nMeera\nRiya');await page.locator('#team-count').fill('2');
 await page.locator('#mix').click();await expect(page.locator('#teams article')).toHaveCount(2);
 for(const team of await page.locator('#teams article').all())await expect(team.locator('li')).toHaveCount(2);
 await expect(page.locator('#exports')).toBeVisible();
 await page.screenshot({path:'.publish/picksy-teams-mode.png',animations:'disabled'});
 expect((await page.request.get(base+'/team-mixer/',{maxRedirects:0})).status()).toBe(404);
 await page.goto(base+'/picksy?mode=teams');
 await modes.getByRole('link',{name:'Pick a name'}).click();await expect(page).toHaveURL(base+'/picksy');
 await expect(page.locator('#spin')).toBeEnabled();
});

test('fifth catalogue app preserves its draft and excludes unchecked sections from print', async({page}) => {
 await page.goto(base+'/');
 const card = page.locator('.public-apps > [data-app-id]').nth(4);
 await expect(card).toHaveAttribute('data-app-id','parivaar-saathi');
 await page.locator('#home-search-input').fill('after me');
 await card.getByRole('link',{name:/Life Vault/}).click();
 await expect(page).toHaveURL(base+'/life-vault');

 const editor = page.locator('#editor');
 const sections = page.locator('#plan-nav');
 await expect(editor.getByRole('button',{name:'Pick from phone'})).toHaveCount(0);
 await editor.getByRole('button',{name:/Add a contact/}).click();
 await editor.getByLabel('Name',{exact:true}).fill('Meera');
 await sections.getByRole('button',{name:'Papers and records'}).click();
 await editor.getByRole('button',{name:/Add a document location/}).click();
 await editor.getByLabel('Where to find it').fill('Blue cupboard');
 await sections.getByRole('button',{name:'Financial records'}).click();
 await editor.getByRole('button',{name:/Add a financial record/}).click();
 await editor.getByLabel('Record type').selectOption('fund');
 await editor.getByLabel('Bank, insurer or provider').fill('Example Fund');
 await editor.getByLabel('Last four characters of reference').fill('FOLIO-12345678');
 await editor.getByLabel('Amount in ₹ (optional)',{exact:true}).fill('2,50,000');
 await expect(editor.getByLabel('Last four characters of reference')).toHaveValue('5678');
 await sections.getByRole('button',{name:'Review and print'}).click();
 await expect(editor.getByRole('checkbox',{name:'Financial records'})).toBeDisabled();
 await sections.getByRole('button',{name:'Financial records'}).click();
 await editor.getByLabel('Include this record in handover').check();
 await sections.getByRole('button',{name:'Review and print'}).click();
 await editor.getByRole('checkbox',{name:'Papers and records'}).uncheck();

 await page.reload();
 await expect(editor.getByLabel('Name',{exact:true})).toHaveValue('Meera');
 await sections.getByRole('button',{name:'Review and print'}).click();
 await expect(editor.getByRole('checkbox',{name:'Papers and records'})).not.toBeChecked();
 await page.emulateMedia({media:'print'});
 await expect(page.locator('#print-plan')).toBeVisible();
 await expect(page.locator('#print-plan')).toContainText('Meera');
 await expect(page.locator('#print-plan')).toContainText('Example Fund');
 await expect(page.locator('#print-plan')).toContainText('•••• 5678');
 await expect(page.locator('#print-plan')).toContainText('2,50,000');
 await expect(page.locator('#print-plan')).not.toContainText('FOLIO-12345678');
 await expect(page.locator('#print-plan')).not.toContainText('Blue cupboard');
 await expect(page.locator('#editor')).not.toBeVisible();
 await page.emulateMedia({media:'screen'});
 await editor.getByLabel('Hide amounts in this PDF').check();
 await expect(page.locator('#preview-content')).toContainText('Example Fund');
 await expect(page.locator('#preview-content')).not.toContainText('2,50,000');
 await page.emulateMedia({media:'print'});
 await expect(page.locator('#print-plan')).not.toContainText('2,50,000');
});

test('Life Vault backup restores the complete draft after confirmation', async({page}) => {
 await page.goto(base+'/life-vault');
 const editor = page.locator('#editor');
 const nav = page.locator('#plan-nav');
 await nav.getByRole('button',{name:'Financial records'}).click();
 await editor.getByRole('button',{name:/Add a financial record/}).click();
 await editor.getByLabel('Bank, insurer or provider').fill('Backup-only bank');
 await editor.getByLabel('Amount in ₹ (optional)',{exact:true}).fill('25,000');
 await page.locator('summary').filter({hasText:'Backup and restore'}).click();
 const downloadPromise = page.waitForEvent('download');
 await page.getByRole('button',{name:'Download backup'}).click();
 const download = await downloadPromise;
 expect(download.suggestedFilename()).toBe('life-vault-backup.json');
 const file = await download.path();
 await editor.getByLabel('Bank, insurer or provider').fill('Current draft bank');
 const backupInput = page.locator('#backup-file');
 await backupInput.setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"version":1}')});
 await expect(page.locator('#backup-status')).toContainText('not a supported Life Vault backup');
 await backupInput.setInputFiles(file);
 const dialog = page.getByRole('dialog',{name:'Restore this plan?'});
 await expect(dialog).toBeVisible();
 await dialog.getByRole('button',{name:'Cancel'}).click();
 await expect(editor.getByLabel('Bank, insurer or provider')).toHaveValue('Current draft bank');
 await backupInput.setInputFiles(file);
 await dialog.getByRole('button',{name:'Replace with backup'}).click();
 await expect(page.locator('#plan-status')).toContainText('Plan restored from backup.');
 await page.reload();
 await nav.getByRole('button',{name:'Financial records'}).click();
 await expect(editor.getByLabel('Bank, insurer or provider')).toHaveValue('Backup-only bank');
 await expect(editor.getByLabel('Amount in ₹ (optional)',{exact:true})).toHaveValue('25,000');
 await expect(editor.getByLabel('Include this record in handover')).not.toBeChecked();
});

test('Life Vault contact picker adds only the selected contact and keeps manual entry', async({page}) => {
 await page.addInitScript(() => {
  let calls = 0;
  Object.defineProperty(navigator, 'contacts', {value:{
   async select(properties, {multiple}) {
    if (properties.join(',') !== 'name,tel' || multiple) throw new Error('Unexpected contact scope');
    calls += 1;
    if (calls === 1) return [];
    if (calls === 2) throw new DOMException('Unavailable', 'NotAllowedError');
    return [{name:['Meera Patel'],tel:['+91 90000 00001']}];
   },
  }});
 });
 await page.goto(base+'/life-vault');
 const editor = page.locator('#editor');
 const picker = editor.getByRole('button',{name:'Pick from phone'});
 await picker.click();
 await expect(editor.getByText('Nothing added yet.')).toBeVisible();
 await expect(picker).toBeFocused();
 await picker.click();
 await expect(page.locator('#plan-status')).toContainText('Could not open a contact');
 await picker.click();
 await expect(editor.getByLabel('Name',{exact:true})).toHaveValue('Meera Patel');
 await expect(editor.getByLabel('Phone',{exact:true})).toHaveValue('+91 90000 00001');
 await expect(editor.getByLabel('Relationship or role')).toBeFocused();
 await editor.getByLabel('Relationship or role').fill('Sister');
 await page.reload();
 await expect(editor.getByLabel('Relationship or role')).toHaveValue('Sister');
 await expect(editor.getByRole('button',{name:/Add a contact/})).toBeVisible();
});

test('Bill Splitter stays in the app grid and is hidden by Ritvayam-only search',async({page})=>{
 await page.goto(base+'/');
 const bill=page.locator('.public-apps > .catalogue-item[data-app-id=bill-splitter]');
 await expect(bill).toBeVisible();
 await expect(page.locator('.public-app[data-app-id=bill-splitter]')).toHaveCount(1);
 await page.locator('#home-search-input').fill('Ritvayam');
 await expect(page.locator('[data-home-vedic]')).toBeVisible();
 await expect(page.locator('.public-app[data-app-id=bill-splitter]')).toBeHidden();
 await page.locator('#home-search-input').press('Escape');
 await expect(bill).toBeVisible();
});
