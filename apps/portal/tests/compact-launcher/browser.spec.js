const {test,expect}=require('../../../../tests/browser-fixture.js');
const {startPreview}=require('../../../../tests/organisation-preview-fixture.cjs');
let fixture,base;
test('Ask Nishi separates launch links, draft starters and local storage help',async({page})=>{
 const submitted=[];
 await page.route('**/api/nishi/plan',route=>{
  if(route.request().method()==='GET')return route.fulfill({json:{ai:false}});
  submitted.push(route.request().postDataJSON());
  return route.fulfill({json:{plan:{kind:'unsupported'}}});
 });
 await page.setViewportSize({width:320,height:640});
 await page.goto(base+'/');
 const dialog=page.locator('#ask-sushant-dialog');
 await page.locator('.ask-sushant-trigger').click();
 await expect(dialog.locator('.nishi-quick-links a')).toHaveCount(2);
 await expect(dialog.locator('.nishi-prompts button')).toHaveCount(3);
 await expect(dialog.locator('.nishi-prompts .ask-sushant-data')).toHaveCount(0);
 await dialog.getByRole('button',{name:'Where is my data saved?'}).click();
 await expect(dialog.locator('.ask-sushant-results')).toContainText('browser profile');
 expect(submitted).toEqual([]);
 for(const [label,message] of [
  ['Mantra practice','Prepare Gayatri mantra practice'],
  ['Birth chart','Prepare a kundali birth chart'],
  ['Ganesh puja','Prepare Ganesh puja']
 ]){
  await dialog.locator('.nishi-shortcuts summary').click();
  await dialog.getByRole('button',{name:label,exact:true}).click();
  await expect(dialog.locator('.nishi-user-message')).toHaveText(message);
  await expect(dialog.locator('[type=submit]')).toBeEnabled();
  expect(submitted.at(-1)).toEqual({message,useAI:false,language:'en'});
 }
 expect(submitted).toHaveLength(3);
});
test.beforeAll(async()=>{if(process.env.PORTAL_LIVE_ORIGIN)base=process.env.PORTAL_LIVE_ORIGIN;else{fixture=await startPreview({enabled:false});base=fixture.base;}});
test.afterAll(async()=>{await fixture?.stop();});
test('Ask Nishi keeps chat, result links and send controls readable in black mode',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:850});await page.goto(base+'/');
 await page.evaluate(()=>SynapseTheme.write('deep',true));
 const trigger=page.locator('.ask-sushant-trigger'),dialog=page.locator('#ask-sushant-dialog');
 await trigger.click();const input=dialog.locator('#ask-sushant-question');await input.fill('track rent');await input.press('Enter');
 await expect(dialog.locator('.ask-sushant-results')).toContainText('Kiraya Saathi');
 const ratios=await dialog.evaluate(root=>{
  const luminance=value=>{
   const rgb=value.match(/\d+(?:\.\d+)?/g).slice(0,3).map(n=>Number(n)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
   return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
  };
  return [['h2',root],['.nishi-user-message',null],['.ask-sushant-results a',null],['[type=submit]',null]].map(([selector,surface])=>{
   const item=root.querySelector(selector),ink=luminance(getComputedStyle(item).color),background=luminance(getComputedStyle(surface||item).backgroundColor);
   return {selector,ratio:(Math.max(ink,background)+.05)/(Math.min(ink,background)+.05)};
  });
 });
 for(const {selector,ratio} of ratios)expect(ratio,selector).toBeGreaterThanOrEqual(4.5);
 await page.screenshot({path:testInfo.outputPath('ask-nishi-black.png')});
 await page.keyboard.press('Escape');await expect(trigger).toBeFocused();
});
test('Nishi prepares three reviewed app handoffs without automatic business writes or calculations',async({page})=>{
 test.setTimeout(150000);const expect=require('@playwright/test').expect.configure({timeout:30000});await page.setViewportSize({width:390,height:850});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const ask=async message=>{await page.goto(base+'/');await page.locator('.ask-sushant-trigger').click();await page.locator('#ask-sushant-question').fill(message);await page.locator('.ask-sushant-form').evaluate(f=>f.requestSubmit());};
 await ask('Create 21000-jap Gayatri for Amit');await page.getByRole('button',{name:'Review in JapSeva',exact:true}).click();await expect(page.locator('#client-form [name=name]')).toHaveValue('Amit');await expect(page.locator('#sankalp-form [name=target]')).toHaveValue('21000');await expect(page.locator('#sankalp-form [name=mantraId]')).toHaveValue('gayatri');let state=await page.evaluate(async()=>JSON.parse(JSON.stringify(await(await import('/japseva/storage.mjs')).read())));expect(state.clients).toHaveLength(0);expect(state.sankalps).toHaveLength(0);
 await ask('Prepare Ganesh puja on 2026-12-01');await expect(page.locator('.ask-sushant-results')).toContainText('existing guide');await page.getByRole('button',{name:'Review in Ritual Assist',exact:true}).click();await expect(page.locator('#guide-title')).toContainText('Ganesh');await expect(page.locator('#checklist-date')).not.toHaveValue('2026-12-01');await page.getByRole('button',{name:'Apply draft date',exact:true}).click();await expect(page.locator('#checklist-date')).toHaveValue('2026-12-01');
 await ask('Birth kundali 1990-04-12 10:30 exact birthplace Delhi');await page.getByRole('button',{name:'Review in Ritvayam',exact:true}).click();await expect(page.locator('#birth-date')).toHaveValue('1990-04-12');await expect(page.locator('#birth-time')).toHaveValue('10:30');await expect(page.locator('#birth-accuracy')).toHaveValue('exact');await expect(page.locator('#birth-query')).toHaveValue('Delhi');await expect(page.locator('#birth-review')).toBeEmpty();await expect(page.locator('#birth-results')).toBeEmpty();expect(errors).toEqual([]);
});
test('Ask Nishi is opt-in, local, keyboard accessible and leaves the catalogue unchanged',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.setViewportSize({width:390,height:850});await page.goto(base+'/');
 const trigger=page.locator('.ask-sushant-trigger'),dialog=page.locator('#ask-sushant-dialog');await expect(trigger).toHaveText('Ask Nishi');await expect(dialog).not.toBeVisible();const ids=()=>page.locator('.public-apps>.catalogue-item').evaluateAll(rows=>rows.map(r=>r.dataset.appId)),before=await ids();
 await trigger.click();await expect(dialog).toBeVisible();await expect(page.locator('#ask-sushant-question')).toBeFocused();await expect(dialog.locator('.nishi-welcome')).toHaveAccessibleName('App guide');await expect(dialog.locator('#ask-sushant-intro')).toHaveText('Find an app or start a draft.');await expect(dialog.getByText('Messages go to our service', {exact:false})).toBeVisible();await expect(dialog.locator('.nishi-ai-choice')).toHaveCount(0);await expect(dialog.locator('.nishi-avatar svg')).toHaveCount(1);
 for(const [name,path] of [['Mantra Library','/mantra-library'],['Academy','/academy']])await expect(dialog.getByRole('link',{name:new RegExp('^'+name)})).toHaveAttribute('href',path);
 await expect(dialog.locator('a[href="/tournament-lite"]')).toHaveCount(0);
 await expect(dialog.locator('.nishi-avatar .nishi-headset')).toHaveCount(1);
 await expect(trigger.locator('.nishi-headset')).toHaveCount(1);
 for(const width of [320,360,390,412,768,1024,1440]){
  await page.setViewportSize({width,height:740});
  expect(await dialog.evaluate(e=>e.scrollWidth<=e.clientWidth&&e.querySelector('.nishi-conversation').scrollWidth<=e.querySelector('.nishi-conversation').clientWidth)).toBe(true);
 }
 await page.screenshot({path:test.info().outputPath('ask-nishi-desktop.png')});
 await page.setViewportSize({width:390,height:850});
 const requests=[];page.on('request',r=>requests.push(r.url()));await page.locator('#ask-sushant-question').fill('track rent');await dialog.locator('form').evaluate(f=>f.requestSubmit());await expect(dialog.locator('.ask-sushant-results')).toContainText('Kiraya Saathi');await expect(dialog.locator('.nishi-user-message')).toHaveText('track rent');await expect(page.locator('#ask-sushant-question')).toHaveValue('');await expect(dialog.locator('a[href="/kiraya-saathi"]')).toBeVisible();await dialog.locator('.nishi-shortcuts summary').click();await dialog.getByRole('button',{name:'Where is my data saved?',exact:true}).click();await expect(dialog.locator('.ask-sushant-results')).toContainText('browser profile');await expect(dialog.locator('.ask-sushant-results')).toContainText('Chambers');await expect(dialog.locator('.nishi-history')).toContainText('track rent');await page.waitForTimeout(100);expect(requests.filter(url=>/ask|agent|chat|question/.test(new URL(url).pathname))).toEqual([]);
 await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(trigger).toBeFocused();expect(await ids()).toEqual(before);await trigger.click();await expect(page.locator('#ask-sushant-question')).toHaveValue('');await expect(dialog.locator('.ask-sushant-answer')).toBeHidden();
 await page.locator('#ask-sushant-question').fill('zzzzzz unmatched');await dialog.locator('form').evaluate(f=>f.requestSubmit());await expect(dialog).toContainText('No matching app found');await page.locator('#ask-sushant-question').fill('<img src=x onerror=alert(1)>');await dialog.locator('form').evaluate(f=>f.requestSubmit());await expect(dialog.locator('img')).toHaveCount(0);await page.locator('#ask-sushant-question').fill('Chambers');await dialog.locator('form').evaluate(f=>f.requestSubmit());await expect(dialog.locator('a[href="/signin?next=advocate"]')).toBeVisible();
 for(const language of ['en','hi','gu'])for(const theme of ['light','dark','deep'])for(const width of [320,390,768]){await page.setViewportSize({width,height:740});await page.evaluate(({language,theme})=>{SynapseLanguage.set(language);SynapseTheme.write(theme,true);},{language,theme});expect(await dialog.evaluate(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})).toBe(true);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.evaluate(()=>SynapseLanguage.set('en'));await dialog.locator('.ask-sushant-close').click();await page.locator('#home-search-input').fill('Photo Resize');await expect(page.locator('.public-app:not([hidden])')).toHaveCount(1);await page.locator('#home-search-input').press('Escape');await page.locator('.platform-settings>summary').click();await page.locator('.home-layout-edit').click();await page.locator('.home-layout-done').click();await page.evaluate(()=>window.dispatchEvent(new Event('synapse-catalogue-change')));await expect(trigger).toHaveCount(1);await expect(dialog).toHaveCount(1);expect(errors).toEqual([]);
 await page.setViewportSize({width:390,height:850});await trigger.click();await page.screenshot({path:test.info().outputPath('ask-sushant-mobile.png')});
 await dialog.locator('.ask-sushant-close').click();
 await page.route('**/api/nishi/plan',route=>route.fulfill({json:{ai:true}}));
 await trigger.click();
 const ai=dialog.getByRole('checkbox',{name:/Use Cloudflare AI/});
 await expect(dialog.locator('.nishi-ai-choice')).toHaveCount(1);
 await expect(ai).toBeHidden();
 await dialog.locator('.nishi-options summary').click();await expect(ai).toBeEnabled();await expect(ai).not.toBeChecked();
});
test('layout editor tolerates blocked storage and translates its controls',async({page})=>{
 await page.addInitScript(()=>{Storage.prototype.getItem=()=>{throw Error('Blocked');};Storage.prototype.setItem=()=>{throw Error('Blocked');};});await page.goto(base+'/');await page.locator('.platform-settings>summary').click();await page.getByRole('button',{name:'Edit layout',exact:true}).click();await page.locator('.public-apps [data-app-id=photo-resize] [data-layout-action=pin]').count();await page.locator('.public-apps>.catalogue-item[data-app-id=photo-resize] [data-layout-action=pin]').click();await expect(page.locator('.home-layout-toolbar [role=status]')).toContainText('Storage unavailable');await page.evaluate(()=>SynapseLanguage.set('hi'));await expect(page.locator('.home-layout-edit')).toHaveText('हो गया');await page.evaluate(()=>SynapseLanguage.set('gu'));await expect(page.locator('.home-layout-edit')).toHaveText('પૂર્ણ');await page.reload();await expect(page.locator('.public-apps>.catalogue-item').nth(1)).toHaveAttribute('data-app-id','japseva');
});
test('personal layout supports pinning, buttons, dragging, reload and reset without duplicate apps',async({page})=>{
 await page.setViewportSize({width:390,height:850});await page.goto(base+'/');
 const ids=()=>page.locator('.public-apps>.catalogue-item').evaluateAll(rows=>rows.map(r=>r.dataset.appId));
 const viewMenu=page.locator('.platform-settings>summary');
 const editLayout=async()=>{await viewMenu.click();await page.getByRole('button',{name:'Edit layout',exact:true}).click();};
 const original=await ids();expect(original[1]).toBe('japseva');expect(original[original.indexOf('bill-splitter')+1]).toBe('academy');
 await editLayout();
 const photo=page.locator('.public-apps>.catalogue-item[data-app-id=photo-resize]');await photo.getByRole('button',{name:'Pin: Photo Resize',exact:true}).click();expect((await ids())[0]).toBe('photo-resize');
 const daily=page.locator('.public-apps>.catalogue-item[data-app-id=daily-spark]');await daily.getByRole('button',{name:/Move earlier:/}).click();expect((await ids()).indexOf('daily-spark')).toBe(3);
 const handle=daily.locator('[data-layout-action=drag]');await handle.scrollIntoViewIfNeeded();const a=await handle.boundingBox();const target=page.locator('.public-apps>.catalogue-item[data-app-id=japseva]');const b=await target.boundingBox();await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:8});await page.mouse.up();
 expect((await ids()).indexOf('daily-spark')).toBe(2);const arranged=await ids();await page.getByRole('button',{name:'Done',exact:true}).click();await page.reload();expect(await ids()).toEqual(arranged);
 await page.locator('#home-search-input').fill('Photo Resize');await expect(page.locator('.public-apps>.catalogue-item:not([hidden])')).toHaveCount(1);await page.locator('#home-search-input').press('Escape');expect(await ids()).toEqual(arranged);
 for(const theme of ['light','dark','deep']){await page.evaluate(t=>SynapseTheme.write(t),theme);for(const width of [320,390,768]){await page.setViewportSize({width,height:850});await editLayout();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.getByRole('button',{name:'Done',exact:true}).click();}}
 await editLayout();await viewMenu.click();await page.getByRole('button',{name:'Reset layout',exact:true}).click();await viewMenu.click();expect(await ids()).toEqual(original);expect(new Set(await ids()).size).toBe(original.length);await page.setViewportSize({width:390,height:850});await page.screenshot({path:test.info().outputPath('layout-editor-mobile.png')});await page.keyboard.press('Escape');await expect(viewMenu).toBeFocused();
});
test('Compact and Deep Black are defaults, and both layouts remain selectable',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/');await expect(page.locator('html')).toHaveAttribute('data-home-view','compact');await expect(page.locator('html')).toHaveAttribute('data-theme-style','deep');
 for(const [id,art] of [['japseva','mala'],['photo-resize','photo']]){await expect(page.locator('.compact-app[data-app-id='+id+'] use')).toHaveAttribute('href','#home-art-'+art);await expect(page.locator('symbol#home-art-'+art)).toHaveCount(1);}
 await page.setViewportSize({width:320,height:950});await page.locator('.platform-settings>summary').click();
 const trigger=page.getByRole('switch',{name:'Home view: Compact'});
 await expect(trigger).toHaveAttribute('aria-checked','true');await expect(trigger).toContainText('Compact');
 await trigger.focus();await page.keyboard.press('Space');
 await expect(trigger).toBeFocused();await expect(trigger).toHaveAttribute('aria-checked','false');await expect(trigger).toContainText('Comfort');
 await expect(page.locator('html')).toHaveAttribute('data-home-view','comfort');
 for(const language of ['en','hi','gu']){await page.evaluate(language=>SynapseLanguage.set(language),language);for(const theme of ['light','dark','deep']){await page.evaluate(theme=>SynapseTheme.write(theme,true),theme);for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:950});for(const selector of ['.public-apps','.workspace-grid']){const layout=await page.locator(selector).evaluate(grid=>({columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,names:[...grid.querySelectorAll('.compact-app-name')].map(n=>({font:parseFloat(getComputedStyle(n).fontSize),clipped:n.scrollHeight>n.clientHeight+1}))}));expect(layout.columns).toBe(2);expect(layout.names.every(n=>n.font>=20&&!n.clipped)).toBe(true);}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}}}
 await expect(page.locator('[data-app-id=photo-resize] .comfort-app-purpose')).toHaveText('ફોટોનું કદ બદલો');await page.setViewportSize({width:390,height:950});await page.locator('.public-apps').screenshot({path:test.info().outputPath('comfort-gu-mobile.png')});
 if(!await page.locator('.platform-settings').evaluate(menu=>menu.open))await page.locator('.platform-settings>summary').click();await page.locator('.home-view-switch').click();await expect(page.locator('html')).toHaveAttribute('data-home-view','compact');await page.reload();await expect(page.locator('html')).toHaveAttribute('data-home-view','compact');expect(await page.locator('.public-apps').evaluate(g=>getComputedStyle(g).gridTemplateColumns.split(' ').length)).toBe(3);
 if(!await page.locator('.platform-settings').evaluate(menu=>menu.open))await page.locator('.platform-settings>summary').click();await page.locator('.home-view-switch').click();await page.reload();await expect(page.locator('html')).toHaveAttribute('data-home-view','comfort');await page.evaluate(()=>window.dispatchEvent(new Event('synapse-catalogue-change')));await expect(page.locator('.home-view-switch')).toHaveCount(1);
 await page.setViewportSize({width:290,height:950});expect(await page.locator('.public-apps').evaluate(g=>getComputedStyle(g).gridTemplateColumns.split(' ').length)).toBe(1);
 await page.locator('#home-search-input').fill('Photo Resize');await expect(page.locator('.public-app:not([hidden])')).toHaveCount(1);await page.locator('.public-app[data-app-id=photo-resize]').click();await expect(page).toHaveURL(base+'/photo-resize');expect(errors).toEqual([]);
});
test('home view remains usable when browser preference storage is blocked',async({page})=>{
 await page.addInitScript(()=>{Storage.prototype.getItem=()=>{throw Error('Blocked');};Storage.prototype.setItem=()=>{throw Error('Blocked');};});
 await page.goto(base+'/');await expect(page.locator('html')).toHaveAttribute('data-home-view','compact');await expect(page.locator('html')).toHaveAttribute('data-theme-style','deep');
 await page.locator('.platform-settings>summary').click();
 const toggle=page.getByRole('switch',{name:'Home view: Compact'});
 await toggle.click();await expect(page.locator('html')).toHaveAttribute('data-home-view','comfort');
 await toggle.press('Enter');await expect(page.locator('html')).toHaveAttribute('data-home-view','compact');
});
test('launcher delivery preserves compact cards, themes, shared languages and navigation',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('synapse-home-view','compact'));
 const errors=[];page.on('pageerror',error=>errors.push(error.message));await page.route(/googlesyndication|doubleclick|google-analytics/,route=>route.abort());await page.goto(base+'/');
 const {cards,publicCards}=await page.evaluate(()=>{const apps=SynapseCatalogue.visibleApps();const publicCards=apps.filter(app=>app.public&&!app.homeFeatureOnly).length;return {cards:publicCards+apps.filter(app=>!app.public).length,publicCards};});
 await expect(page.locator('.compact-app')).toHaveCount(cards);await expect(page.locator('.compact-app-description')).toHaveCount(cards);await expect(page.locator('.home-entry-paths,#free-title')).toHaveCount(0);
 for(const width of [320,360,390,430,600,768,900,1024])for(const theme of ['light','dark']){
  await page.setViewportSize({width,height:900});await page.evaluate(theme=>SynapseTheme.write(theme),theme);
  for(const selector of ['.public-apps','.workspace-grid']){const layout=await page.locator(selector).evaluate(grid=>({columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,overflow:grid.scrollWidth>grid.clientWidth,heights:[...grid.querySelectorAll('.compact-app')].map(card=>card.getBoundingClientRect().height)}));expect(layout.columns).toBe(selector===".public-apps"?(width<=430?2:3):(width<360?2:width>=900?4:3));expect(layout.overflow).toBe(false);expect(layout.heights.every(height=>height>=130&&height<=152)).toBe(true);}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const language of ['hi','gu','en']){
  await page.evaluate(language=>SynapseLanguage.set(language),language);await expect(page.locator('html')).toHaveAttribute('lang',language);await expect(page.locator('.compact-app')).toHaveCount(cards);
  const brands=await page.evaluate(language=>SynapseCatalogue.apps.map(app=>({id:app.id,name:app.displayNames[language]})),language);
  for(const brand of brands){const card=page.locator('.compact-app[data-app-id="'+brand.id+'"]');if(await card.count()){await expect(card.locator('.compact-app-name')).toHaveText(brand.name);await expect(card).toHaveAttribute('title',new RegExp(brand.name));}}
  await expect(page.locator('#home-vedic-title')).toHaveText(brands.find(app=>app.id==='rashifal-kundli').name);
  if(language!=='en')for(const width of [320,360,390,430,768]){
   await page.setViewportSize({width,height:900});
   const names=await page.locator('.compact-app-name').evaluateAll(nodes=>nodes.map(node=>({line:parseFloat(getComputedStyle(node).lineHeight),height:node.clientHeight})));
   expect(names.every(name=>name.line>=20&&name.height>=20)).toBe(true);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   if(width===390)await page.locator('.public-apps').screenshot({path:test.info().outputPath(`launcher-${language}-390.png`)});
  }
  const photo=brands.find(app=>app.id==='photo-resize');await page.locator('#home-search-input').fill(photo.name);await expect(page.locator('.public-app:not([hidden])')).toHaveCount(1);await page.locator('#home-search-input').press('Escape');
  await expect(page.locator('[data-app-id=photo-resize] .compact-app-description')).toHaveText(({en:'Resize photos or signatures and check form size limits.',hi:'फोटो या हस्ताक्षर का आकार बदलें और फ़ॉर्म की सीमा जाँचें।',gu:'ફોટો કે સહીનું કદ બદલો અને ફોર્મની મર્યાદા તપાસો.'})[language]);
  await page.reload();await expect(page.locator('html')).toHaveAttribute('lang',language);await expect(page.locator('[data-app-id=photo-resize] .compact-app-name')).toHaveText(photo.name);
 }
 await page.setViewportSize({width:390,height:900});await page.locator('.public-apps').screenshot({path:test.info().outputPath('launcher-mobile-dark.png')});await expect(page.locator('.platform-shell')).toHaveCount(1);await expect(page.locator('.home-mobile-dock')).toBeVisible();await expect(page.locator('.public-app p,.public-app-arrow,.public-app-category,.workspace-card p')).toHaveCount(0);
 await page.locator('#home-search-input').fill('Photo Resize');await expect(page.locator('.public-app:not([hidden])')).toHaveCount(1);await page.locator('#home-search-input').press('Escape');await expect(page.locator('.public-app:not([hidden])')).toHaveCount(publicCards);await page.locator('.public-app[data-app-id=photo-resize]').click();await expect(page).toHaveURL(base+'/photo-resize');expect(errors).toEqual([]);
});

test('shared settings exposes theme and language beside a readable mobile app name',async({page})=>{
 await page.setViewportSize({width:320,height:740});
 await page.goto(base+'/ritual-assist');
 const gear=page.locator('.platform-settings>summary');
 const title=page.locator('.platform-switch>span');
 expect(await title.evaluate(el=>el.scrollWidth<=el.clientWidth && el.clientWidth>0)).toBe(true);
 await gear.click();
 await page.locator('.settings-theme [data-theme-toggle]').click();
 await page.locator('[data-theme-choice=dark]').click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await expect(page.locator('.platform-language [data-interface-language=en]')).toHaveAttribute('aria-pressed','true');
 await page.locator('.platform-language [data-interface-language=hi]').click();
 await expect(page.locator('html')).toHaveAttribute('lang','hi');
 await expect(page.locator('.platform-language [data-interface-language=hi]')).toHaveAttribute('aria-pressed','true');
});
