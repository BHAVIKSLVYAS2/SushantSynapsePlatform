const {test,expect}=require('../../../tests/browser-fixture.js');const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');let child,base,dir;
test.beforeEach(async({page})=>{page.on('dialog',dialog=>dialog.accept());});

test('certificate template control is visible on phones and opens by keyboard',async({page})=>{
 await page.setViewportSize({width:320,height:844});
 await page.goto(base+'/moment-studio');
 const picker=page.locator('#certificate-design'),control=page.locator('#open-certificate-design');
 const download=page.locator('#pdf');
 for(const width of [320,390]){
  await page.setViewportSize({width,height:844});
  await expect(page.locator('[name=recipient]')).toBeInViewport({ratio:1});
 }
 await expect(download).toBeVisible();
 await expect(picker).not.toHaveAttribute('open','');
 await page.locator('[name=recipient]').fill('Meera Sharma');
 await page.getByRole('link',{name:'Jump to preview'}).press('Enter');await expect(page.locator('#studio-preview')).toBeFocused();
 await control.press('Enter');
 await expect(picker).toHaveAttribute('open','');
 await page.getByRole('radio',{name:'Summit',exact:true}).check();
 await expect(page.locator('#template-current')).toHaveText('Summit');
 await expect(page.locator('[name=recipient]')).toHaveValue('Meera Sharma');
 await picker.getByRole('button',{name:'Done',exact:true}).press('Enter');
 await expect(picker).not.toHaveAttribute('open','');
 await expect(control).toBeFocused();
});

test('reference workspace keeps the artboard visible while controls scroll and exports directly',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto(base+'/moment-studio');
 await expect(page.locator('#pdf')).toBeVisible();
 const before=await page.locator('#certificate').boundingBox();
 await page.locator('#certificate-options > summary').click();
 for(const details of await page.locator('.certificate-options-fields > details:not([hidden])').all())await details.evaluate(el=>el.open=true);
 const scroll=await page.locator('#details').evaluate(el=>{el.scrollTop=500;return {top:el.scrollTop,scroll:el.scrollHeight,height:el.clientHeight};});
 expect(scroll.top).toBeGreaterThan(0);expect(scroll.scroll).toBeGreaterThan(scroll.height);expect(Math.abs((await page.locator('#certificate').boundingBox()).y-before.y)).toBeLessThan(2);
 await page.getByLabel('Recipient name',{exact:true}).fill('Meera');await page.getByLabel('What are you recognising?',{exact:true}).fill('bringing the team together');
 await page.locator('.export-options summary').click();await expect(page.locator('#png-quality')).toHaveValue('300');
 const event=page.waitForEvent('download');await page.locator('#png').click();const output=await event,target=path.join(dir,'reference-direct.png');await output.saveAs(target);const bytes=fs.readFileSync(target);expect(bytes.readUInt32BE(16)).toBe(3508);expect(bytes.readUInt32BE(20)).toBe(2480);
 await expect(page.locator('#status')).toContainText('PNG ready');await expect(page.locator('#png')).toBeEnabled();
});

test('certificate types update the larger preview and preserve recipient details across themes',async({page},testInfo)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(base+'/moment-studio');
 await page.locator('[name=recipient]').fill('Meera Sharma');
 await page.locator('[name=type]').selectOption('Teaching / Mentoring');
 await expect(page.locator('[name=type]')).toHaveValue('Teaching / Mentoring');
 await expect(page.locator('#template-current')).toHaveText('Summit');
 await expect(page.locator('[name=recipient]')).toHaveValue('Meera Sharma');
 const next=page.getByRole('button',{name:'Next design',exact:true});
 await next.press('Enter');await expect(next).toBeFocused();
 await expect(page.locator('#template-current')).toHaveText('Jubilee');
 await page.getByRole('button',{name:'Previous design',exact:true}).press('Enter');
 await expect(page.locator('#template-current')).toHaveText('Summit');
 const design=page.locator('#open-certificate-design');
 await design.press('Enter');await expect(page.locator('#certificate-design')).toBeVisible();
 await page.keyboard.press('Escape');await expect(design).toBeFocused();
 for(const theme of ['light','dark','deep'])for(const width of [320,360,390,412,768,1024,1440]){
  await page.setViewportSize({width,height:900});await page.evaluate(theme=>SynapseTheme.write(theme,true),theme);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${theme} ${width}`).toBe(true);
  const artboard=await page.locator('#certificate').boundingBox();
  expect(artboard.width).toBeGreaterThan(width<=760?width-70:width*.45);
  if(width===390||width===1440){await page.evaluate(()=>{document.querySelector('#details').scrollTop=0;scrollTo(0,0);});await page.screenshot({path:testInfo.outputPath(`${theme}-${width}.png`),fullPage:width===390});}
 }
 expect(errors).toEqual([]);
});
test('certificate entry keeps desktop preview beside the editor and supports expanded inspection',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1440,height:900});await page.goto(base+'/moment-studio');
 await expect(page.locator('#certificate')).toBeVisible();await expect(page.locator('#templates input')).toHaveCount(5);
 const layout=await page.evaluate(()=>{const form=document.querySelector('#details').getBoundingClientRect(),preview=document.querySelector('.preview-column').getBoundingClientRect();return {children:[...document.querySelector('.workspace').children].map(e=>e.tagName),sameRow:Math.abs(form.top-preview.top)<3,right:preview.left>=form.right};});
 expect(layout).toEqual({children:['FORM','SECTION'],sameRow:true,right:true});
 await expect(page.locator('#details #batch-file')).toHaveCount(1);
 await page.locator('[name=recipient]').fill('Meera Sharma');await page.getByLabel('What are you recognising?',{exact:true}).fill('bringing the whole team together');
 await expect(page.locator('#certificate')).toHaveAttribute('aria-label',/Meera Sharma/);
 await page.locator('#expand-preview').click();await expect(page.locator('#preview-dialog')).toBeVisible();await expect(page.locator('#expanded-certificate')).toHaveAttribute('aria-label',/Meera Sharma/);
 await expect(page.locator('#close-preview')).toBeFocused();await page.keyboard.press('Escape');await expect(page.locator('#preview-dialog')).not.toBeVisible();await expect(page.locator('#expand-preview')).toBeFocused();
 await page.locator('#details').scrollIntoViewIfNeeded();await page.locator('#details').evaluate(el=>el.scrollTop=900);
 expect(await page.locator('.preview-column').evaluate(el=>el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(0);
 for(const width of [320,390,768,1440])for(const theme of ['light','dark']){await page.setViewportSize({width,height:900});await page.evaluate(t=>SynapseTheme.write(t),theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.setViewportSize({width:390,height:900});
 const mobile=await page.evaluate(()=>document.querySelector('#details').getBoundingClientRect().bottom<=document.querySelector('.preview-column').getBoundingClientRect().top);expect(mobile).toBe(true);
 await expect(page.locator('.preview-column .studio-export-bar #pdf')).toBeVisible();
 await page.goto(base+'/moment-studio?mode=cards&occasion=birthday');await expect(page.locator('#occasion')).toHaveValue('birthday');await expect(page.locator('#download')).toBeEnabled();expect(errors).toEqual([]);
});
test('simple cards preserve styling, validate photos and keep responsive exports',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/moment-studio?mode=cards');
 await expect(page.locator('.tool-tile,#open-command,.studio-toolbar')).toHaveCount(0);
 await expect(page.locator('.workspace > *')).toHaveCount(2);
 await expect(page.locator('#occasion option')).toHaveCount(7);
 const designButton=page.locator('#open-card-design');
 await designButton.press('Enter');
 await page.getByRole('radio',{name:'Rose Silk',exact:true}).check();
 await page.getByRole('button',{name:'Done',exact:true}).press('Enter');await expect(designButton).toBeFocused();
 await page.getByRole('button',{name:'Next design'}).press('Enter');await expect(page.locator('#design-name')).not.toHaveText('Rose Silk');
 await page.getByRole('button',{name:'Previous design'}).press('Enter');await expect(page.locator('#design-name')).toHaveText('Rose Silk');
 await page.locator('#card-options > summary').click();await page.locator('#palette').selectOption('rose');
 const headline=page.locator('[name=title]'),previousHeadline=await headline.inputValue();
 await headline.fill('');
 await page.locator('#card-options > summary').click();
 await page.locator('#edit-fit').press('Enter');await expect(headline).toBeFocused();
 await headline.fill(previousHeadline);await expect(page.locator('#download')).toBeEnabled();
 await page.locator('#occasion').selectOption('invitation');
 await expect(page.locator('#design-name')).toHaveText('Bloom');await expect(page.locator('#palette')).toHaveValue('rose');
 await page.locator('#event-date').fill('2026-10-18');await page.locator('#event-time').fill('18:00');await page.locator('#event-venue').fill('Community Hall');
 await expect(page.locator('#card')).toHaveAttribute('aria-label',/18 October 2026 · 18:00 · Community Hall/);
 await page.locator('[name=details]').fill('Please arrive early');
 await page.locator('#suggest').click();
 await expect(page.locator('[name=details]')).toHaveValue('Please arrive early');
 await expect(page.locator('#card')).toHaveAttribute('aria-label',/Community Hall · Please arrive early/);
 await page.locator('#photo-drop').evaluate(el=>{const dt=new DataTransfer();dt.items.add(new File(['invalid'],'bad.txt',{type:'text/plain'}));el.dispatchEvent(new DragEvent('drop',{bubbles:true,dataTransfer:dt}));});
 await expect(page.locator('#photo-status')).toContainText('Choose a PNG');await expect(page.locator('#download')).toBeEnabled();
 for(const theme of ['light','dark']){await page.evaluate(value=>window.SynapseTheme.write(value),theme);for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:950});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}}
 await page.setViewportSize({width:1440,height:950});await page.screenshot({path:'test-results/moment-simple-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.getByRole('link',{name:'Jump to preview'}).press('Enter');await expect(page.locator('#card')).toBeInViewport();
 await page.evaluate(()=>window.SynapseTheme.write('light'));await page.screenshot({path:'test-results/moment-simple-mobile.png',fullPage:true});expect(errors).toEqual([]);
});
test('cards disclosure markers stay inside the app and do not decorate the shared language menu',async({page})=>{
 await page.goto(base+'/moment-studio?mode=cards');
 const summary=page.locator('.platform-settings > summary');
 await expect(summary).toBeVisible();
 expect(await summary.evaluate(el=>getComputedStyle(el,'::before').content)).toBe('none');
 await summary.click();
 expect(await summary.evaluate(el=>getComputedStyle(el,'::before').content)).toBe('none');
 await expect(page.getByRole('button',{name:'English'})).toBeVisible();
});
test.beforeAll(async()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'synapse-moment-studio-'));child=spawn(process.execPath,['server/index.js'],{env:{...process.env,DATABASE_PROVIDER:'sqlite',NODE_ENV:'test',PORT:'0',DATA_DIR:dir},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{let out='';const timer=setTimeout(()=>reject(Error('Startup timed out')),15000);child.stdout.on('data',chunk=>{out+=chunk;const match=out.match(/localhost:(\d+)/);if(match){base='http://127.0.0.1:'+match[1];clearTimeout(timer);resolve();}});child.once('error',reject);});});test.afterAll(async()=>{if(child?.exitCode===null)await new Promise(resolve=>{child.once('exit',resolve);child.kill();});if(dir)fs.rmSync(dir,{recursive:true,force:true});});

test('mobile cards and condolences start with details and keep optional fields available',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 for(const occasion of ['birthday','invitation','condolence','remembrance']){
  await page.goto(base+'/moment-studio?mode=cards&occasion='+occasion);
  await expect(page.locator('#occasion')).toBeInViewport();
  await expect(page.locator('[name=name]')).toBeVisible();await expect(page.locator('#card-design')).not.toHaveAttribute('open','');await expect(page.locator('#photo')).toBeHidden();
  expect(await page.locator('.workspace').evaluate(el=>[...el.children].map(child=>child.id))).toEqual(['editor','studio-preview']);
  expect(await page.evaluate(()=>document.querySelector('#editor').getBoundingClientRect().bottom<=document.querySelector('.preview-column').getBoundingClientRect().top)).toBe(true);
  await page.getByRole('link',{name:'Jump to preview'}).press('Enter');
  await expect(page.locator('#studio-preview')).toBeFocused();
  await expect(page.locator('#card')).toBeInViewport({ratio:1});
  await page.locator('#card-options > summary').click();await expect(page.locator('#language option')).toHaveText(['English','Hindi / हिन्दी']);
  for(const field of ['title','message','name','from','details'])await expect(page.locator('[name='+field+']')).toBeVisible();
  await expect(page.locator('#photo')).toBeVisible();
  await expect(page.locator('#wording,#condolence-tools,#message-tone,#connection,#generate-message,.edit-shortcut')).toHaveCount(0);
  if(occasion==='remembrance'){await expect(page.locator('#remembrance-gathering')).not.toHaveAttribute('open','');for(const field of ['event-date','event-time','event-venue'])await expect(page.locator('#'+field)).toBeHidden();await page.locator('#remembrance-gathering summary').click();}
  const event=['invitation','remembrance'].includes(occasion);
  for(const field of ['event-date','event-time','event-venue'])if(event)await expect(page.locator('#'+field)).toBeVisible();else await expect(page.locator('#'+field)).toBeHidden();
  if(occasion==='invitation'){await expect(page.getByLabel('Event name',{exact:true})).toBeVisible();await expect(page.getByLabel('Guest name',{exact:false})).toBeVisible();await expect(page.getByLabel('Host',{exact:false})).toBeVisible();}
  await expect(page.locator('#download')).toBeEnabled();
 }
});

test('birthday collection previews and exports three distinct designs with editable content',async({page},testInfo)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:1440,height:900});
 await page.goto(base+'/moment-studio/cards?occasion=birthday');
 const download=page.locator('#download'),canvas=page.locator('#card'),picker=page.locator('#open-card-design');
 await expect(download).toBeEnabled();
 await expect(page.locator('#design-name')).toHaveText('Birthday Patisserie');
 await page.locator('[name=name]').fill('Meera Sharma');
 await picker.press('Enter');
 await expect(page.getByRole('radio')).toHaveCount(3);
 await page.screenshot({path:testInfo.outputPath('picker.png')});
 await page.keyboard.press('Escape');
 await expect(picker).toBeFocused();
 for(const name of ['Birthday Patisserie','Cake Pop','Rose Silk']){
  await expect(page.locator('#design-name')).toHaveText(name);
  await canvas.screenshot({path:testInfo.outputPath(name+'.png')});
  await expect(download).toBeEnabled();
  const exported=page.waitForEvent('download');await download.click();
  const output=await exported,png=fs.readFileSync(await output.path());
  expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([1080,1080]);
  await expect(page.locator('[name=name]')).toHaveValue('Meera Sharma');
  await page.getByRole('button',{name:'Next design',exact:true}).press('Enter');
 }
 await page.locator('#card-options > summary').click();
 await page.locator('#language').selectOption('hi');
 await page.locator('[name=format]').selectOption('story');
 await page.locator('[name=name]').fill('मीरा शर्मा');
 for(const name of ['Birthday Patisserie','Cake Pop','Rose Silk']){
  await expect(page.locator('#design-name')).toHaveText(name);
  await expect(download).toBeEnabled();
  await canvas.screenshot({path:testInfo.outputPath(name+'-hindi-story.png')});
  await page.getByRole('button',{name:'Next design',exact:true}).press('Enter');
 }
 const exported=page.waitForEvent('download');await download.click();
 const output=await exported,png=fs.readFileSync(await output.path());
 expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([1080,1920]);
 await page.locator('[name=message]').fill('Wishing you a wonderful birthday! '.repeat(17));
 await page.locator('[name=format]').selectOption('square');
 await expect(download).toBeDisabled();
 await page.locator('#edit-fit').press('Enter');
 await expect(page.locator('[name=message]')).toBeFocused();
 await page.locator('[name=message]').fill('Wishing you a wonderful birthday!');
 await expect(download).toBeEnabled();
 const artworkPreview=await canvas.evaluate(element=>element.toDataURL());
 await page.locator('#photo').setInputFiles('apps/moment-studio/frontend/birthday-art.jpg');
 await expect(page.locator('#photo-status')).toContainText('Photo added locally');
 await expect(download).toBeEnabled();
 expect(await canvas.evaluate(element=>element.toDataURL())).not.toBe(artworkPreview);
 await page.locator('#remove-photo').click();
 expect(await canvas.evaluate(element=>element.toDataURL())).toBe(artworkPreview);
 await page.locator('#card-options > summary').click();
 for(const theme of ['light','dark','deep'])for(const width of [320,360,390,412,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  await page.evaluate(theme=>SynapseTheme.write(theme,true),theme);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${theme} ${width}`).toBe(true);
  if(width===390||width===1440){
   await page.evaluate(()=>scrollTo(0,0));
   await page.screenshot({path:testInfo.outputPath(`${theme}-${width}.png`),fullPage:width===390});
  }
 }
 await page.setViewportSize({width:320,height:900});
 await expect(page.locator('#share')).toBeVisible();
 await expect(page.locator('#copy-message')).toBeVisible();
 await page.locator('.studio-export-bar').screenshot({path:testInfo.outputPath('direct-export-320.png')});
 expect(errors).toEqual([]);
});

test('language and occasion follow untouched starters while personal wording survives until confirmed replacement',async({page})=>{
 let automaticDialogs=0;page.on('dialog',()=>automaticDialogs++);
 await page.goto(base+'/moment-studio?mode=cards&occasion=birthday');
 await page.locator('#card-options > summary').click();
 const english=await page.locator('[name=message]').inputValue();await page.locator('#language').selectOption('hi');
 await expect(page.locator('[name=message]')).toHaveValue(/\p{Script=Devanagari}/u);await page.locator('#language').selectOption('en');await expect(page.locator('[name=message]')).toHaveValue(english);
 await page.locator('[name=title]').fill('Our community celebration');await page.locator('[name=message]').fill('A message written for this family.');await page.locator('[name=name]').fill('Private recipient');await page.locator('[name=from]').fill('Private sender');await page.locator('[name=details]').fill('Bring your favourite memory');
 await page.locator('#occasion').selectOption('invitation');await page.locator('#language').selectOption('hi');
 await expect(page.locator('[name=title]')).toHaveValue('Our community celebration');await expect(page.locator('[name=message]')).toHaveValue('A message written for this family.');
 expect(automaticDialogs).toBe(0);
 await page.locator('#event-date').fill('2026-10-18');await page.locator('#event-time').fill('18:00');await page.locator('#event-venue').fill('Community Hall');
 page.removeAllListeners('dialog');let replacements=0;page.once('dialog',async dialog=>{replacements++;expect(dialog.type()).toBe('confirm');await dialog.dismiss();});await page.locator('#suggest').click();
 await expect(page.locator('[name=message]')).toHaveValue('A message written for this family.');await expect(page.locator('[name=title]')).toHaveValue('Our community celebration');
 page.once('dialog',async dialog=>{replacements++;await dialog.accept();});await page.locator('#suggest').click();await expect(page.locator('[name=message]')).toHaveValue(/\p{Script=Devanagari}/u);expect(replacements).toBe(2);
 await expect(page.locator('[name=title]')).toHaveValue('Our community celebration');
 for(const [field,value]of [['name','Private recipient'],['from','Private sender'],['details','Bring your favourite memory']])await expect(page.locator('[name='+field+']')).toHaveValue(value);
 await expect(page.locator('#event-date')).toHaveValue('2026-10-18');await expect(page.locator('#event-time')).toHaveValue('18:00');await expect(page.locator('#event-venue')).toHaveValue('Community Hall');
 await page.reload();await expect(page.locator('[name=name]')).toHaveValue('');await expect(page.locator('[name=from]')).toHaveValue('');await expect(page.locator('#event-date')).toHaveValue('');
});

test('all studio sections are discoverable on mobile with exactly one current section',async({page})=>{
 await page.setViewportSize({width:320,height:850});await page.goto(base+'/moment-studio');
 const nav=page.getByRole('navigation',{name:'Moment Studio sections'});
 for(const link of await nav.getByRole('link').all()){await expect(link).toBeVisible();const box=await link.boundingBox();expect(box.y+box.height).toBeLessThan(850);}
 await expect(nav.locator('[aria-current=page]')).toHaveCount(1);
 await expect(nav.locator('[aria-current=page]')).toHaveAttribute('data-studio-section','certificates');
 await expect(nav.getByRole('link').first()).toHaveAttribute('data-studio-section','certificates');
 await nav.getByRole('link',{name:'Condolences & remembrance',exact:true}).click();
 await expect(page.locator('#language')).toBeHidden();await expect(page.locator('[name=message]')).toBeVisible();
 await expect(page.locator('#wording,#condolence-tools,#message-tone,#connection,#generate-message,.edit-shortcut')).toHaveCount(0);
 await expect(nav.locator('[aria-current=page]')).toHaveCount(1);
 await expect(nav.locator('[aria-current=page]')).toHaveAttribute('data-studio-section','condolences');
 await page.screenshot({path:'test-results/moment-navigation-mobile.png'});
 await page.getByRole('link',{name:'Cards & greetings',exact:true}).click();
 await expect(nav.locator('[aria-current=page]')).toHaveCount(1);
 await expect(nav.locator('[aria-current=page]')).toHaveAttribute('data-studio-section','cards');
 await nav.getByRole('link',{name:'Certificates & awards',exact:true}).click();
 await expect(nav.locator('[aria-current=page]')).toHaveAttribute('data-studio-section','certificates');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('editable bilingual condolences, all branded card designs and real PNG export, merged navigation and private copying',async({page},testInfo)=>{
const api=[],errors=[];page.on('request',r=>{if(r.url().includes('/api/')&&new URL(r.url()).pathname!=='/api/platform/visitors'&&!(r.method()==='GET'&&new URL(r.url()).pathname==='/api/auth/status'))api.push(r.url());});page.on('pageerror',e=>errors.push(e.message));await page.route('**/api/**',r=>r.abort());await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));await page.goto(base+'/moment-studio?mode=cards&occasion=condolence');await expect(page).toHaveTitle(/Moment Studio/);await expect(page.locator('#occasion')).toHaveValue('condolence');await page.locator('#open-card-design').press('Enter');await expect(page.getByRole('radio',{name:'Sympathy Letter',exact:true})).toBeChecked();await page.keyboard.press('Escape');await expect(page.locator('#open-card-design')).toBeFocused();
 const artwork=new Set();
 await page.evaluate(async()=>{const {loadMemorialArt}=await import('/moment-studio/card-renderer.mjs?v=memorial-editorial');await loadMemorialArt();});
 await page.locator('[name=name]').fill('Sharma family');
 for(const name of ['Sympathy Letter','Stillwater','Magnolia']){
  await expect(page.locator('#design-name')).toHaveText(name);
  await page.locator('#card').screenshot({path:testInfo.outputPath(name+'.png')});
  artwork.add(await page.locator('#card').evaluate(canvas=>canvas.toDataURL()));
  await page.getByRole('button',{name:'Next design',exact:true}).press('Enter');
 }
 expect(artwork.size).toBe(3);
 for(const theme of ['light','dark','deep'])for(const width of [320,360,390,412,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  await page.evaluate(value=>SynapseTheme.write(value,true),theme);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${theme} ${width}`).toBe(true);
  if(width===390||width===1440){
   await page.evaluate(()=>scrollTo(0,0));
   await page.screenshot({path:testInfo.outputPath(`sympathy-${theme}-${width}.png`),fullPage:width===390});
  }
 }
await page.locator('#card-options > summary').click();
for(const language of ['en','hi']){await page.locator('#language').selectOption(language);await expect(page.locator('#download')).toBeEnabled();if(language==='hi')await expect(page.locator('[name=message]')).toHaveValue(/\p{Script=Devanagari}/u);}await expect(page.locator('#share')).toBeVisible();await page.locator('#copy-message').click();await expect(page.locator('#message-copy')).toHaveValue(/Sushant Synapse/);await expect(page.locator('#message-copy')).toHaveValue(/Moment Studio/);await page.locator('[name=name]').fill('आदरणीय अनन्या');
await page.evaluate(()=>Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false}));
const fallback=page.waitForEvent('download');await page.locator('#share').press('Enter');await fallback;
await expect(page.locator('#status')).toContainText('Attach it in WhatsApp');await expect(page.locator('#message-copy-label')).toBeHidden();
const branded=await page.evaluate(async()=>{const {render,occasions,designs,palettes}=await import('/moment-studio/card-renderer.mjs'),{brandReady}=await import('/moment-studio/branding.mjs');const result=[];for(const occasion of Object.keys(occasions))for(const design of Object.keys(designs))for(const format of ['square','story']){const c=document.createElement('canvas'),ctx=c.getContext('2d'),draw=ctx.drawImage.bind(ctx),fill=ctx.fillText.bind(ctx),logos=[],credits=[];ctx.drawImage=(image,...args)=>{if(image.src?.endsWith('/logo-adaptive-192.png'))logos.push(args);return draw(image,...args);};ctx.fillText=(text,...args)=>{if(text.includes('Sushant Synapse'))credits.push(text);return fill(text,...args);};const d={...occasions[occasion].hi,occasion,language:'hi',design,palette:'slate',format,name:'अनन्या',from:'आपके मित्र'};const r=render(c,d);result.push({occasion,design,format,fits:r.fits,logos:logos.length,credits:credits.length});}return {brandReady,result};});expect(branded.brandReady).toBe(true);for(const row of branded.result){expect(row.fits).toBe(true);expect(row.logos).toBe(1);expect(row.credits).toBe(1);}expect(branded.result).toHaveLength(90);
for(const [format,height] of [['square',1080],['story',1920]]){await page.getByLabel('Card size').selectOption(format);const event=page.waitForEvent('download');await page.locator('#download').click();const download=await event,file='test-results/moment-condolence-'+format+'.png';await download.saveAs(file);const bytes=fs.readFileSync(file);expect(bytes.readUInt32BE(16)).toBe(1080);expect(bytes.readUInt32BE(20)).toBe(height);const match=await page.evaluate(async b64=>{const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'})),c=document.createElement('canvas');c.width=bitmap.width;c.height=bitmap.height;c.getContext('2d').drawImage(bitmap,0,0);bitmap.close();const current=document.querySelector('#card'),y=c.height-104,a=current.getContext('2d').getImageData(60,y,960,64).data,b=c.getContext('2d').getImageData(60,y,960,64).data;return a.every((v,i)=>v===b[i]);},bytes.toString('base64'));expect(match).toBe(true);}
await page.getByLabel('Card size').selectOption('square');await page.setViewportSize({width:390,height:844});await require('../../../tests/browser-theme.js').toggleTheme(page);await page.screenshot({path:'test-results/moment-condolence-mobile.png',fullPage:true});for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:950});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}await page.getByRole('link',{name:'Certificates & awards',exact:true}).click();await expect(page).toHaveURL(base+'/moment-studio');await expect(page.locator('[name=type] option')).toHaveCount(14);await page.getByRole('link',{name:'Condolences & remembrance',exact:true}).click();await expect(page.locator('#occasion')).toHaveValue('condolence');await page.reload();await expect(page.locator('[name=name]')).toHaveValue('');expect(errors).toEqual([]);expect(api).toEqual([]);
});
test('certificates brand every template, PDF/PNG/print and preserved organisations; missing logo blocks outputs',async({page,browser})=>{
await page.goto(base+'/moment-studio');await page.getByLabel('Recipient name',{exact:true}).fill('Priya Sharma');await page.locator('#certificate-options > summary').click();await page.getByLabel('Certificate type').selectOption('Best Friend');const brand=await page.evaluate(async()=>{const {render,templates}=await import('/moment-studio/certificate-renderer.mjs');return templates.map(template=>{const c=document.createElement('canvas'),ctx=c.getContext('2d'),draw=ctx.drawImage.bind(ctx),fill=ctx.fillText.bind(ctx);let logos=0,credits=0;ctx.drawImage=(img,...args)=>{if(img.src?.endsWith('/logo-adaptive-192.png'))logos++;return draw(img,...args);};ctx.fillText=(t,...args)=>{if(t.includes('Sushant Synapse')&&t.includes('Moment Studio'))credits++;return fill(t,...args);};render(c,{template,recipient:'Priya',description:'being a wonderful friend'},{});return {logos,credits};});});for(const row of brand){expect(row.logos).toBe(1);expect(row.credits).toBe(1);}await page.locator('.export-options summary').click();await expect(page.locator('#png-quality')).toHaveValue('300');for(const [button,format]of [['Download PNG','png'],['Create Certificate','pdf']]){const event=page.waitForEvent('download');await page.getByRole('button',{name:button,exact:true}).click();const d=await event,p='test-results/moment-award.'+format;await d.saveAs(p);const b=fs.readFileSync(p);if(format==='png'){expect(b.readUInt32BE(16)).toBe(3508);expect(b.readUInt32BE(20)).toBe(2480);}else expect(b.subarray(0,8).toString()).toContain('%PDF-1.4');}await page.locator('.certificate-issuer summary').click();await page.getByLabel('Organization Name').fill('Kindness Foundation');await page.locator('.organisation-storage summary').click();await page.locator('#save-organisation').click();await page.getByRole('link',{name:'Cards & greetings',exact:true}).click();await page.getByRole('link',{name:'Certificates & awards',exact:true}).click();await expect(page.getByLabel('Organization Name')).toHaveValue('Kindness Foundation');await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(page.locator('#certificate')).toHaveAttribute('width','3508');
const blocked=await require('../../../tests/browser-fixture.js').acknowledgedContext(browser),bp=await blocked.newPage();await bp.route('**/logo-adaptive-192.png',r=>r.abort());await bp.goto(base+'/moment-studio?mode=cards');await expect(bp.locator('#fit-status')).toContainText('logo could not load');await expect(bp.locator('#download')).toBeDisabled();await expect(bp.locator('#share')).toBeDisabled();await bp.goto(base+'/moment-studio');await bp.getByLabel('Recipient name',{exact:true}).fill('Priya');await bp.locator('#certificate-options > summary').click();await bp.getByLabel('Certificate type').selectOption('Best Friend');await bp.locator('#pdf').click();await expect(bp.locator('#status')).toContainText('logo could not load');await bp.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(bp.locator('body')).toHaveClass(/\bbrand-unavailable\b/);await blocked.close();
});

test('public catalogue opens the canonical Moment Studio entry',async({page})=>{
 await page.goto(base+'/');
 const studio=page.locator('article[data-app-id=moment-studio]');
 await expect(studio).toHaveCount(1);
 const entry=studio.getByRole('link',{name:'Moment Studio',exact:true});
 await expect(entry).toHaveAttribute('href','/moment-studio');
 await entry.click();
 await expect(page).toHaveURL(base+'/moment-studio');
 await expect(page.locator('#certificate')).toBeVisible();
});

test('personal awards suggest a fun card and memorial gatherings keep separate export regions',async({page},testInfo)=>{
 await page.goto(base+'/moment-studio');
 await page.locator('#certificate-options > summary').click();
 const options=await page.locator('[name=type] option').allTextContents();
 for(const removed of ['Blood Donation','Community Service','Event Contribution'])expect(options).not.toContain(removed);
 for(const award of ['Best Friend','Best Wife','Best Dad']){await page.locator('[name=type]').selectOption(award);await expect(page.locator('#template-current')).toHaveText('Fun Card');}
 await expect(page.locator('#template-current')).toHaveText('Fun Card');
 await page.locator('#open-certificate-design').click();
 await page.getByRole('radio',{name:'Laurel',exact:true}).check();await page.getByRole('button',{name:'Done',exact:true}).click();await page.locator('[name=type]').selectOption('Best Mom');await expect(page.locator('#template-current')).toHaveText('Laurel');
 await page.goto(base+'/moment-studio?mode=cards&occasion=condolence');
 await page.locator('#remembrance-gathering summary').click();
 await page.locator('#event-name').fill('Prayer meeting');await page.locator('#event-venue').fill('Community Hall, Pune');await page.locator('#event-date').fill('2026-10-20');
 await page.locator('[name=name]').fill('Meera Sharma');await page.locator('#card-options > summary').click();await page.locator('[name=from]').fill('Sharma family');
 await expect(page.locator('#card')).toHaveAttribute('aria-label',/Prayer meeting.*Community Hall, Pune.*Sharma family/);
 await expect(page.locator('#download')).toBeEnabled();
 await page.locator('#card').screenshot({path:testInfo.outputPath('prayer-meeting.png')});
 await page.locator('#remembrance-gathering summary').click();await expect(page.locator('#card')).not.toHaveAttribute('aria-label',/Prayer meeting/);
 const results=await page.evaluate(async()=>{
  const {render,occasions}=await import('/moment-studio/card-renderer.mjs');
  const photo=document.createElement('canvas');photo.width=200;photo.height=300;photo.getContext('2d').fillRect(0,0,200,300);
  const results=[];
  for(const language of ['en','hi'])for(const format of ['square','story'])for(const withPhoto of [false,true]){
   const c=document.createElement('canvas'),ctx=c.getContext('2d'),draw=ctx.fillText.bind(ctx),runs=[];
   ctx.fillText=(text,x,y)=>{const m=ctx.measureText(text);runs.push({text,top:y-m.actualBoundingBoxAscent,bottom:y+m.actualBoundingBoxDescent});draw(text,x,y);};
   const data={...occasions.condolence[language],occasion:'condolence',language,format,design:'quiet',palette:'slate',name:language==='hi'?'आदरणीय मीरा शर्मा':'In loving memory of Meera Sharma',message:language==='hi'?'आपकी यादें हमेशा हमारे साथ रहेंगी।':'Your kindness and memories will stay with us always.',event:'Prayer meeting',when:'20 October 2026 · 18:00',place:'Community Hall, Pune',from:'Sharma family',details:'Family and friends are welcome.'};
   const result=render(c,data,withPhoto?photo:null);
   const ordered=['Prayer meeting','20 October 2026 · 18:00','Community Hall, Pune',language==='hi'?'प्रेषक: Sharma family':'From: Sharma family'].map(t=>runs.find(r=>r.text===t));
   results.push({fits:result.fits,ordered,watermarkTop:c.height-104,preview:language==='en'&&format==='square'&&withPhoto?c.toDataURL():''});
  }
  return results;
 });
 for(const result of results){expect(result.fits).toBe(true);for(let i=0;i<result.ordered.length;i++){expect(result.ordered[i]).toBeTruthy();expect(result.ordered[i].bottom).toBeLessThan(i===3?result.watermarkTop:result.ordered[i+1].top);}if(result.preview)fs.writeFileSync('.publish/moment-memorial-preview.png',Buffer.from(result.preview.split(',')[1],'base64'));}
 await page.locator('#occasion').selectOption('remembrance');
 await expect(page.locator('#design-name')).toHaveText('Linen Tribute');
 await page.locator('#card').screenshot({path:testInfo.outputPath('linen-tribute.png')});
});

test('donation appreciation stays readable and oversized certificates cannot export',async({page})=>{
 await page.goto(base+'/moment-studio');
 await page.locator('#certificate-options > summary').click();
 const hint=page.locator('#donation-help'),type=page.getByLabel('Certificate type'),amount=page.locator('[name=donationAmount]');
 const otherType='Teaching / Mentoring';
 await type.selectOption(otherType);await expect(hint).toBeHidden();
 await type.selectOption('Donation Appreciation');await page.locator('#donation-fields summary').click();await expect(hint).toBeVisible();
 await amount.fill('5000');
 await type.selectOption(otherType);await expect(hint).toBeHidden();
 await type.selectOption('Donation Appreciation');await expect(amount).toHaveValue('');
 await type.selectOption('Donation Appreciation');
 const result=await page.evaluate(async()=>{
  const {render,requireReadable,donationAmount}=await import('/moment-studio/certificate-renderer.mjs');
  const amount=donationAmount('999999999.99'),results=[];
  for(const template of ['Laurel','Nocturne','Summit','Jubilee']){
   const c=document.createElement('canvas'),ctx=c.getContext('2d'),draw=ctx.fillText.bind(ctx),runs=[];
   ctx.fillText=(text,...args)=>{runs.push(text);return draw(text,...args);};
   const data={template,type:'Donation Appreciation',recipient:'Ananya Sharma',description:'Supporting community education',organization:'THE KINDNESS FOUNDATION',donationAmount:'999999999.99',message:'With gratitude for your generous support.',date:'2026-11-08',signatory:'Meera Shah',designation:'Coordinator'};
   render(c,data,{},1);results.push({template,fits:c.certificateFit.fits,donor:runs.includes(data.recipient),amount:runs.includes(amount.number),words:runs.join(' ').includes('Ninety Nine Paise')});
   render(c,{...data,description:'A lengthy contribution description '.repeat(30)}, {},1);
   let blocked=false;try{requireReadable(c);}catch{blocked=true;}results.at(-1).blocked=blocked;
  }return results;
 });
 for(const row of result){expect(row.fits,row.template).toBe(true);expect(row.donor).toBe(true);expect(row.amount).toBe(true);expect(row.words).toBe(true);expect(row.blocked).toBe(true);}
 await page.locator('[name=recipient]').fill('Ananya Sharma');await page.locator('#details [name=description]').fill('A lengthy contribution description '.repeat(14));
 await expect(page.locator('#certificate-fit-status')).toContainText('Shorten');
 const downloads=[];page.on('download',d=>downloads.push(d));await page.locator('.export-options summary').click();await page.locator('#png').click();await expect(page.locator('#status')).toContainText('Text must remain readable');expect(downloads).toHaveLength(0);await page.evaluate(()=>dispatchEvent(new Event('beforeprint')));await expect(page.locator('body')).toHaveClass(/certificate-unreadable/);await page.emulateMedia({media:'print'});await expect(page.locator('#certificate')).not.toBeVisible();await page.emulateMedia({media:'screen'});await page.evaluate(()=>dispatchEvent(new Event('afterprint')));
 await page.locator('#details [name=description]').fill('Supporting community education');await expect(page.locator('#certificate-fit-status')).toBeEmpty();
});

test('retired URLs return 404 and root occasion queries keep the certificate entry',async({page,request})=>{
 for(const route of ['/certificates','/certificates/','/certificates/app.js','/certificates/renderer.js','/certificates/export.js','/certificates/style.css','/certificates/branding.mjs','/celebration-studio','/celebration-studio/','/celebration-studio/app.js','/celebration-studio/renderer.mjs','/celebration-studio/style.css','/celebration-studio/branding.mjs','/arena','/arena/'])expect((await request.get(base+route)).status()).toBe(404);
 await page.goto(base+'/moment-studio?occasion=birthday');await expect(page.locator('#certificate')).toBeVisible();await expect(page.locator('#occasion')).toHaveCount(0);
});
