const {setTheme}=require('../../../tests/browser-theme');
const {test,expect}=require('../../../tests/browser-fixture.js');

test('compact search and filter toolbar works on mobile and desktop',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/');
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:850});const search=page.getByRole('searchbox',{name:'Search web apps'}),toggle=page.locator('.home-filter-menu>summary');await search.fill('Photo Resize');await expect(page.locator('.public-app:not([hidden])')).toHaveCount(1);await toggle.click();await page.locator('[data-tool-filter=games]').click();await expect(page.locator('.home-search-empty')).toBeVisible();await expect(page.locator('.home-active-filters')).toContainText('Play');await page.getByRole('button',{name:'Clear all',exact:true}).click();await expect(search).toHaveValue('');await expect(search).toBeFocused();await toggle.focus();await page.keyboard.press('Enter');await expect(page.locator('.home-filter-menu')).toHaveAttribute('open','');await page.keyboard.press('Escape');await expect(page.locator('.home-filter-menu')).not.toHaveAttribute('open','');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await expect(page.locator('.home-active-filters')).toBeHidden();await page.setViewportSize({width:390,height:844});await page.screenshot({path:test.info().outputPath('compact-toolbar-mobile.png')});expect(errors).toEqual([]);
});
test('hub search combines categories, clears empty results and keeps mobile destinations usable',async({page})=>{test.setTimeout(120000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/');const search=page.getByRole('searchbox',{name:'Search web apps'});
 await search.fill('Photo Resize');await expect(page.locator('.public-app:not([hidden])')).toHaveCount(1);await expect(page.locator('.public-app:not([hidden])')).toHaveAttribute('href','/photo-resize');await expect(page.locator('.home-featured')).toBeHidden();
 await page.locator('.home-filter-menu>summary').click();await page.locator('[data-tool-filter=games]').click();await expect(page.locator('.public-app:not([hidden])')).toHaveCount(0);await expect(page.locator('.home-search-empty')).toBeVisible();await page.getByRole('button',{name:'Clear app search'}).click();await expect(search).toBeFocused();await expect(page.locator('.public-app:not([hidden])')).toHaveCount(1);
 await page.locator('.home-filter-menu>summary').click();await page.locator('[data-tool-filter=all]').click();await expect(page.locator('.public-app:not([hidden])')).toHaveCount(require('../../../packages/app-registry').visibleApps().filter(app=>app.public&&!app.homeFeatureOnly).length);await expect(page.locator('.home-featured')).toHaveCount(0);await expect(page.locator('.home-feature-badge')).toHaveCount(5);await expect(page.locator('.home-entry-workspace')).toHaveCount(0);
 for(const width of [320,360,375,390,412,430,768,1440])for(const theme of ['light','dark']){await page.setViewportSize({width,height:900});await setTheme(page,theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+theme).toBe(true);expect(await page.locator('.home-search input').evaluate(e=>e.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);}
 await page.setViewportSize({width:390,height:900});await page.locator('[data-home-games]').click();await expect(page.locator('[data-tool-filter=games]')).toHaveAttribute('aria-pressed','true');await page.locator('.home-mobile-dock a[href="#main"]').click();await expect(page.locator('.public-app:not([hidden])')).toHaveCount(require('../../../packages/app-registry').visibleApps().filter(app=>app.public&&!app.homeFeatureOnly).length);
 await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'test-results/home-hub-mobile-dark.png'});await page.locator('#free-apps').screenshot({path:'test-results/home-hub-catalogue-dark.png'});await page.setViewportSize({width:1440,height:1000});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'test-results/home-hub-desktop-dark.png'});expect(errors).toEqual([]);
});
test('glossy hub keeps direct apps, shared navigation and a no-JavaScript catalogue',async({page,browser})=>{
 await page.goto(base+'/');await expect(page.locator('.home-welcome')).toHaveCount(0);await expect(page.locator('.home-features')).toHaveCount(0);
 for(const width of [320,390,768,1440])for(const theme of ['light','dark']){await page.setViewportSize({width,height:844});await setTheme(page,theme);await page.evaluate(()=>scrollTo(0,0));expect((await page.locator('#free-apps .public-app').first().boundingBox()).y).toBeLessThan(1250);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(await page.locator('.public-apps').evaluate(e=>getComputedStyle(e).overflowY)).toBe('visible');}
 await page.locator('.platform-switch').click();await expect(page.locator('#platform-switcher a[href="/take-a-break?game=24"]')).toBeVisible();await page.locator('#platform-switcher input').fill('chance');await expect(page.locator('#platform-switcher a[href="/picksy"]:visible').first()).toBeVisible();await expect(page.locator('#platform-switcher a:not([hidden]):not([href="/picksy"])')).toHaveCount(0);await page.locator('#platform-switcher input').fill('');await page.keyboard.press('Escape');await expect(page.locator('.platform-switch')).toBeFocused();
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'.publish/home-apps-first-mobile.png'});
 const context=await require('../../../tests/browser-fixture.js').acknowledgedContext(browser,{javaScriptEnabled:false});try{const p=await context.newPage();await p.setViewportSize({width:390,height:844});await p.goto(base+'/');await expect(p.locator('.home-welcome')).toHaveCount(0);expect(await p.locator('.public-app').evaluateAll(cards=>cards.slice(0,4).map(c=>c.getAttribute('href')))).toEqual(['/ritual-assist','/japseva','/moment-studio','/take-a-break']);await expect(p.locator('.home-features')).toHaveCount(0);await expect(p.locator('.public-app')).toHaveCount(require('../../../packages/app-registry').visibleApps().filter(app=>app.public&&!app.homeFeatureOnly).length);expect((await p.locator('.public-app').first().boundingBox()).y).toBeLessThan(1250);}finally{await context.close();}
});

test('home categories filter without nested scrolling and phone swipes move the page',async({page,browser})=>{
 await page.goto(base+'/');for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:844});for(const [key,count]of ['utility','games','planning','create','all'].map(key=>[key,require('../../../packages/app-registry').visibleApps().filter(a=>a.public&&!a.homeFeatureOnly&&(key==='all'||a.groups.includes(key))).length])){const pill=page.locator('[data-tool-filter="'+key+'"]');await page.locator('.home-filter-menu>summary').click();await pill.click();await expect(pill).toHaveAttribute('aria-pressed','true');await expect(page.locator('.public-app:not([hidden])')).toHaveCount(count);expect(await page.locator('.public-apps').evaluate(e=>e.scrollHeight<=e.clientHeight+1)).toBe(true);}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 const context=await require('../../../tests/browser-fixture.js').acknowledgedContext(browser,{viewport:{width:390,height:844},isMobile:true,hasTouch:true});try{const p=await context.newPage();await p.goto(base+'/');const cdp=await context.newCDPSession(p);for(const target of ['.public-apps','.home-discovery-toolbar']){await p.evaluate(()=>scrollTo(0,0));const box=await p.locator(target).boundingBox(),x=box.x+Math.min(box.width/2,180),y=Math.min(box.y+40,650);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let step=1;step<=8;step++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-step*15}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await expect.poll(()=>p.evaluate(()=>scrollY)).toBeGreaterThan(0);expect(await p.locator('.public-apps').evaluate(e=>e.scrollTop)).toBe(0);}}finally{await context.close();}
 await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'.publish/home-apps-first-desktop.png'});
});

test('premium bento keeps all tools discoverable across touch layouts and both themes',async({page})=>{await page.addInitScript(()=>localStorage.setItem('synapse-home-view','compact'));
 test.setTimeout(120000); // This cross-app regression opens seventeen destinations after the layout matrix.
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/');
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});
  for(const theme of ['light','dark']){
   await setTheme(page,theme);
   await expect(page.locator('.public-app').first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${width}px ${theme}`).toBe(true);
   expect(await page.locator('.public-app').evaluateAll(links=>links.slice(0,4).map(a=>a.getAttribute('href')))).toEqual(['/ritual-assist','/japseva','/moment-studio','/take-a-break']);
   const columns=await page.locator('.public-apps').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
   expect(columns).toBe(width<360?2:width>=900?4:3);
   await expect(page.locator('.platform-shell')).toBeVisible();
   await expect(page.getByRole('searchbox',{name:'Search web apps'})).toBeVisible();await expect(page.locator('#app-finder-trigger')).toHaveCount(0);
   await expect(page.locator('.public-app .home-sculpture')).toHaveCount(require('../../../packages/app-registry').visibleApps().filter(app=>app.public&&!app.homeFeatureOnly).length);
   for(const href of ['/academy?mode=timetable','/ritual-assist','/picksy']){
    const tile=page.locator(`.public-app[href="${href}"]`);
    await expect(tile).toBeVisible();expect(await tile.evaluate(el=>getComputedStyle(el).gridColumnStart)).toBe('auto');
   }
  }
 }
 await page.setViewportSize({width:1440,height:1000});await setTheme(page,'light');await page.screenshot({path:'test-results/premium-home-desktop.png',fullPage:true});
 await setTheme(page,'dark');await page.screenshot({path:'test-results/mint-home-desktop-dark.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await setTheme(page,'dark');await page.screenshot({path:'test-results/premium-home-mobile-dark.png',fullPage:true});
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(page.locator('.home-welcome')).toHaveCount(0);
 for(const route of ['/academy?mode=timetable','/ritual-assist','/ritual-assist/calendar','/picksy?mode=teams','/picksy','/moment-studio','/moment-studio','/take-a-break','/take-a-break?game=24','/advocate','/digital-samaj','/academy?mode=fees','/tournament-lite']){
  await page.goto(base+route);await expect(page.locator('link[href*="/shared/premium.css"],link[href*="/home.bundle.css"]')).toHaveCount(1);
  await expect(page.getByRole('button',{name:'Theme',exact:true})).toBeVisible();
  await expect(page.locator('html'),route).toHaveAttribute('data-theme','dark');
  // App-owned dark palettes may differ while retaining a readable dark canvas.
  await expect.poll(async()=>page.locator('body').evaluate(el=>{
   const channels=getComputedStyle(el).backgroundColor.match(/[\d.]+/g).slice(0,3).map(Number);
   return Math.max(...channels);
  }),{message:route+' dark canvas'}).toBeLessThan(64);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route).toBe(true);
 }
 expect(errors).toEqual([]);
});

test('legal information works without JavaScript, has real notices and fits mobile themes',async({browser,page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const route of ['/privacy','/terms','/contact','/legal','/legal/third-party-notices']){const response=await page.goto(base+route);expect(response.status()).toBe(200);await expect(page.locator('h1')).toBeVisible();await expect(page.locator('.synapse-legal-footer')).toBeVisible();for(const width of [320,1440]){await page.setViewportSize({width,height:900});for(const theme of ['light','dark']){await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}}}
 await page.goto(base+'/legal/third-party-notices');await expect(page.locator('article')).toContainText('Copyright (c) 2012 Ryan Day');await expect(page.locator('article')).toContainText('Wyatt Baldwin');await expect(page.locator('article')).toContainText('Don Cross');
 const context=await require('../../../tests/browser-fixture.js').acknowledgedContext(browser,{javaScriptEnabled:false});try{const nojs=await context.newPage();for(const route of ['/','/signin','/ritual-assist','/moment-studio','/advocate','/digital-samaj','/support','/privacy']){await nojs.goto(base+route);await expect(nojs.locator('.synapse-legal-footer a[href="/privacy"]')).toBeVisible();await expect(nojs.locator('.synapse-legal-footer a[href="/contact"]')).toBeVisible();}}finally{await context.close();}
 for(const route of ['/','/signin','/advocate','/digital-samaj','/academy?mode=fees','/tournament-lite','/ritual-assist','/ritual-assist/calendar','/moment-studio','/moment-studio','/academy?mode=timetable','/take-a-break','/take-a-break?game=24','/picksy','/picksy?mode=teams','/support',]){await page.setViewportSize({width:320,height:850});await page.goto(base+route);await expect(page.locator('.synapse-legal-footer')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.goto(base+'/showcase?screen=1');await expect(page.locator('.synapse-legal-footer')).toBeHidden();expect(errors).toEqual([]);
});

test('theme toggle supports light default, explicit theme saving, keyboard, cross-tab sharing and blocked storage',async({browser})=>{
 const context=await require('../../../tests/browser-fixture.js').acknowledgedContext(browser,{colorScheme:'dark'});
 try{
  const page=await context.newPage(),other=await context.newPage();
  await page.goto(base+'/');await other.goto(base+'/take-a-break');
  const toggle=page.getByRole('button',{name:'Theme',exact:true});await expect(toggle).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await setTheme(page,'deep');await expect(toggle).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('select#theme')).toHaveCount(0);await toggle.focus();await page.keyboard.press('Space');await page.locator('#synapse-theme-picker [data-theme-choice=light]').click();
  await expect(toggle).toHaveAttribute('aria-pressed','false');await expect(page.locator('html')).toHaveAttribute('data-theme','light');await expect(other.locator('html')).toHaveAttribute('data-theme','light');
  await page.reload();await expect(toggle).toHaveAttribute('aria-pressed','false');await page.goto(base+'/academy?mode=timetable');await expect(page.locator('body')).toHaveAttribute('data-theme','light');
  await require('../../../tests/browser-theme.js').toggleTheme(page);await expect(other.locator('html')).toHaveAttribute('data-theme','dark');
 }finally{await context.close();}
 const blocked=await require('../../../tests/browser-fixture.js').acknowledgedContext(browser);try{
  await blocked.addInitScript(()=>{Storage.prototype.getItem=Storage.prototype.setItem=()=>{throw new Error('Storage blocked');};});
  const page=await blocked.newPage();await page.goto(base+'/');const toggle=page.getByRole('button',{name:'Theme',exact:true});await toggle.click();await page.locator('#synapse-theme-picker [data-theme-choice=dark]').click();await expect(toggle).toHaveAttribute('aria-pressed','true');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 }finally{await blocked.close();}
});
const {spawn}=require('node:child_process');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
let child,base,dir;
test.beforeAll(async()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'synapse-browser-'));child=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'0',DATA_DIR:dir},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{let out='';child.stdout.on('data',c=>{out+=c;const m=out.match(/localhost:(\d+)/);if(m){base='http://127.0.0.1:'+m[1];resolve();}});child.once('error',reject);child.once('exit',code=>reject(Error('Server exited '+code)));});});
test.afterAll(async()=>{if(child.exitCode===null)await new Promise(resolve=>{child.once('exit',resolve);child.kill();});fs.rmSync(dir,{recursive:true,force:true});});

test('single inline home search stays usable across small screens, themes and empty results',async({page})=>{
 await page.goto(base);await expect(page.locator('#app-finder-trigger,#app-finder-dialog')).toHaveCount(0);const search=page.getByRole('searchbox',{name:'Search web apps'});
 for(const [width,height,theme] of [[320,568,'light'],[390,844,'dark'],[1440,900,'light']]){
  await page.setViewportSize({width,height});await setTheme(page,theme);await search.fill('not-a-real-tool');await expect(page.locator('.home-search-empty')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.getByRole('button',{name:'Clear app search'}).click();await expect(search).toBeFocused();
  await search.fill('condolence');await expect(page.locator('.public-app:not([hidden])')).toHaveCount(1);await expect(page.locator('.public-app:not([hidden])')).toContainText('Moment Studio');await search.press('Escape');await expect(search).toHaveValue('');
 }
 await search.fill('Take a Break');await page.locator('.public-app:not([hidden])').click();await expect(page).toHaveURL(base+'/take-a-break');await page.goto(base+'/signin');await expect(page.locator('#auth-form')).toBeVisible();await expect(page.locator('#app-finder-trigger')).toHaveCount(0);
});
async function expectWorkspaceDiscovery(page){
 await expect(page.locator('.workspace-card .compact-app-icon .home-sculpture use')).toHaveCount(2);
 await expect(page.locator('.workspace-card .compact-app-icon[aria-hidden=true]')).toHaveCount(2);
 await expect(page.locator('.workspace-card[data-app-id="digital-samaj"]')).toHaveCount(0);
 for(const [name,destination]of [['Chambers','advocate'],['Pandit Booking','pandit-booking']]){
  await expect(page.getByRole('link',{name:'Sign in to '+name,exact:true})).toHaveAttribute('href','/signin?next='+destination);
 }
}
test('homepage ships real cards without JavaScript and ignores obsolete login query',async({browser,page})=>{
 const context=await require('../../../tests/browser-fixture.js').acknowledgedContext(browser,{javaScriptEnabled:false});
 try{const fallback=await context.newPage();const response=await fallback.goto(base);expect(response.headers()['cache-control']).toBe('no-store');await expect(fallback.locator('.public-app')).toHaveCount(require('../../../packages/app-registry').visibleApps().filter(app=>app.public&&!app.homeFeatureOnly).length);await expect(fallback.getByRole('link',{name:'Picksy',exact:true})).toBeVisible();await expect(fallback.getByRole('link',{name:'Hisabio',exact:true})).toBeVisible();await expect(fallback.getByRole('link',{name:'Tournament Lite',exact:true})).toHaveCount(0);await expectWorkspaceDiscovery(fallback);}finally{await context.close();}
 await page.goto(base+'/?signin=1');await expectWorkspaceDiscovery(page);await expect(page.locator('.public-app')).toHaveCount(require('../../../packages/app-registry').visibleApps().filter(app=>app.public&&!app.homeFeatureOnly).length);await expect(page.locator('#auth-form')).toHaveCount(0);await page.goto(base+'/signin');await expect(page).toHaveURL(base+'/signin');await expect(page.locator('#auth-form')).toBeVisible();
});
test('platform setup, favourites, app launch with shared sign-in, team access and responsive themes',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:390,height:844});await page.goto(base);
 await expect(page.locator('#auth-form')).toHaveCount(0);await expect(page.getByRole('link',{name:'Hisabio',exact:true})).toBeVisible();
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:1000});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/signin');
 await page.getByLabel('Your name',{exact:true}).fill('Sushant Owner');await page.getByLabel('Workspace name',{exact:true}).fill('Synapse Chambers');await page.getByLabel('Email address').fill('owner@synapse.example');await page.getByLabel('Password',{exact:true}).fill('Platform browser password!');await page.getByRole('button',{name:'Create platform'}).click();
 await expect(page.locator('#catalogue-account strong')).toBeVisible();await expect(page.getByRole('button',{name:'Open Chambers'})).toBeVisible();await expect(page.getByText('Planned',{exact:true})).toHaveCount(0);
 await expect(page.locator('.public-home')).toHaveCount(1);await expect(page.locator('.app-card,.app-grid')).toHaveCount(0);
 await expect(page.locator('.workspace-card[data-app-id=projects],.workspace-card[data-app-id=finance],.workspace-card[data-app-id=knowledge]')).toHaveCount(0);
 await expect(page.locator('.workspace-card[data-app-id="advocate"] use')).toHaveAttribute('href',/^#home-art-chambers$/);
 await page.getByRole('searchbox',{name:'Search web apps'}).fill('Chambers');await expect(page.locator('.workspace-card:not([hidden])')).toHaveCount(1);await expect(page.locator('.workspace-card:not([hidden])')).toContainText('Chambers');await expect(page.locator('.workspace-card:not([hidden]) .home-sculpture')).toHaveAttribute('aria-hidden','true');await page.keyboard.press('Escape');await expect(page.getByRole('searchbox',{name:'Search web apps'})).toBeFocused();
 await page.getByRole('button',{name:'Edit favourites',exact:true}).click();await page.getByRole('button',{name:'Add Chambers to favourites'}).click();await page.getByRole('navigation',{name:'Platform navigation'}).getByRole('button',{name:'Favourites',exact:true}).click();await expect(page.locator('.catalogue-item')).toHaveCount(1);
 await page.getByRole('button',{name:'Open Chambers'}).click();await expect(page).toHaveURL(base+'/advocate');await expect(page.getByRole('heading',{name:'Chambers overview'})).toBeVisible();
 await page.locator('.platform-shell-brand').click();await page.getByRole('navigation',{name:'Platform navigation'}).getByRole('button',{name:'Recent',exact:true}).click();await expect(page.getByRole('heading',{name:'Chambers',exact:true})).toBeVisible();
 await page.getByRole('navigation',{name:'Platform navigation'}).getByRole('button',{name:'All apps',exact:true}).click();await setTheme(page,'dark');await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.screenshot({path:'test-results/platform-mobile-dark.png',fullPage:true});
 for(const width of [320,768,1440]){await page.setViewportSize({width,height:1000});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await setTheme(page,'light');await page.screenshot({path:'test-results/platform-desktop-light.png',fullPage:true});
 await page.getByRole('navigation',{name:'Platform navigation'}).getByRole('button',{name:'Team access'}).click();await page.getByRole('button',{name:'Add member'}).click();await page.getByLabel('Name',{exact:true}).fill('Member One');await page.getByLabel('Email',{exact:true}).fill('member@synapse.example');await page.getByLabel('Initial password').fill('Member browser password!');await page.getByRole('button',{name:'Save member'}).click();await expect(page.getByText('Member One',{exact:true})).toBeVisible();
 const row=page.locator('.team-row').filter({hasText:'Member One'});await row.getByRole('checkbox',{name:'Chambers'}).uncheck();await expect(row.getByRole('checkbox',{name:'Chambers'})).not.toBeChecked();
 await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.locator('#auth-form')).toHaveCount(0);await page.goto(base+'/signin');await page.getByLabel('Email address').fill('member@synapse.example');await page.getByLabel('Password',{exact:true}).fill('Member browser password!');await page.locator('#auth-form button[type=submit]').click();await expect(page.getByText('Access required',{exact:true})).toHaveCount(5);await expect(page.getByRole('link',{name:'Hisabio',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Open Chambers'})).toHaveCount(0);expect((await page.request.get(base+'/api/state')).status()).toBe(403);
 await page.getByRole('navigation',{name:'Platform navigation'}).getByRole('button',{name:'My profile',exact:true}).click();await page.locator('#profile-form').getByLabel('Name',{exact:true}).fill('Updated Member');await page.getByRole('button',{name:'Save profile'}).click();await expect(page.locator('#profile-form input[name="name"]')).toHaveValue('Updated Member');expect(errors).toEqual([]);
});
test('public tools and private destinations stay distinct through sign-in',async({page})=>{
 const status=await (await page.request.get(base+'/api/auth/status')).json();
 if(status.setupRequired){const setup=await page.request.post(base+'/api/auth/setup',{data:{name:'Sushant Owner',firmName:'Synapse Chambers',email:'owner@synapse.example',password:'Platform browser password!'}});expect(setup.ok()).toBe(true);await page.request.post(base+'/api/auth/logout');}
 await page.goto(base);
 await expect(page.locator('#free-apps .public-app')).toHaveCount(require('../../../packages/app-registry').visibleApps().filter(app=>app.public&&!app.homeFeatureOnly).length);
 expect(await page.locator('#free-apps .public-app').evaluateAll(links=>links.slice(0,4).map(a=>a.getAttribute('href')))).toEqual(['/ritual-assist','/japseva','/moment-studio','/take-a-break']);
 expect(await page.locator('#platform-switcher nav a:not(.platform-switcher-home)').evaluateAll(links=>links.slice(0,4).map(a=>a.getAttribute('href')))).toEqual(['/take-a-break?game=24','/picksy','/ritual-assist','/moment-studio']);
 await expect(page.locator('#workspace-apps .workspace-card')).toHaveCount(5);
 await expect(page.locator('#free-apps a[href*="tournament"]')).toHaveCount(1);
 const {apps,visibleApps}=require('../../../packages/app-registry');expect(visibleApps().slice(0,4).map(a=>a.path)).toEqual(['/ritual-assist','/japseva','/moment-studio','/take-a-break']);
 expect(await page.locator('#free-apps .public-app').evaluateAll(links=>links.map(a=>a.getAttribute('href')).sort())).toEqual(apps.filter(a=>a.public&&a.status==='Available'&&!a.catalogueParent&&!a.homeFeatureOnly).map(a=>a.path).sort());
 for(const [width,theme] of [[390,'dark'],[1440,'light']]){
  await page.setViewportSize({width,height:1000});
  await setTheme(page,theme);
  await page.screenshot({path:'test-results/public-home-'+theme+'.png',fullPage:true});
 }
 for(const app of ['advocate','tournament-lite','batchfee-lite','digital-samaj']){
  await page.goto(base+'/signin?next='+app);
  await expect(page.locator('#auth-form')).toBeVisible();
  await expect(page.getByRole('link',{name:/Back to all apps/})).toBeVisible();
  for(const theme of ['light','dark','deep']){
   await setTheme(page,theme);
   for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:1000});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
  await page.screenshot({path:'test-results/signin-'+app+'.png',fullPage:true});
  await page.getByLabel('Email address').fill('owner@synapse.example');
  await page.getByLabel('Password',{exact:true}).fill('Platform browser password!');
  await page.locator('#auth-form button[type=submit]').click();
  await expect(page).toHaveURL(base+'/'+app);
  await page.goto(base+'/signin?next='+app,{waitUntil:'commit'});
  await expect(page).toHaveURL(base+'/'+app);
  // Leave the loading private document before invalidating its session.
  await page.goto('about:blank');
  await page.request.post(base+'/api/auth/logout');
 }
 await page.goto(base+'/signin?next=https://example.com');
 await page.getByLabel('Email address').fill('owner@synapse.example');
 await page.getByLabel('Password',{exact:true}).fill('Platform browser password!');
 await page.locator('#auth-form button[type=submit]').click();
 await expect(page).toHaveURL(base+'/');
});
