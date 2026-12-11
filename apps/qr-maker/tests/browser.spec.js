const {test,expect}=require('../../../tests/browser-fixture.js');const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');let child,base,dir;
test.beforeAll(async()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'synapse-public-wins-'));child=spawn(process.execPath,['server/index.js'],{env:{...process.env,DATABASE_PROVIDER:'sqlite',NODE_ENV:'test',PORT:'0',DATA_DIR:dir},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{let out='';const timer=setTimeout(()=>reject(Error('Startup timeout')),15000);child.stdout.on('data',data=>{out+=data;const m=out.match(/localhost:(\d+)/);if(m){base='http://127.0.0.1:'+m[1];clearTimeout(timer);resolve();}});child.once('error',reject);});});
test.afterAll(async()=>{if(child?.exitCode===null)await new Promise(r=>{child.once('exit',r);child.kill();});if(dir)fs.rmSync(dir,{recursive:true,force:true});});
test.beforeEach(async({page})=>{page.on('dialog',d=>d.accept());await page.addInitScript(()=>Object.defineProperty(navigator,'share',{value:undefined,configurable:true}));});
async function addRitualItem(page,name){await page.locator('#add-checklist-item').click();await page.locator('#item-name').fill(name);await page.locator('.item-editor button[type=submit]').click();}
const extraRows=page=>page.locator('.arrangement-item').filter({has:page.locator('[data-item^=extra-]')});
test('export marks contain the platform logo and exact brand name',async({page})=>{
 await page.goto(base+'/qr-maker');const mark=await page.evaluate(async()=>{const {drawExportBrand}=await import('/shared/export-brand.mjs'),c=document.createElement('canvas');c.width=800;c.height=800;const ctx=c.getContext('2d'),draw=ctx.drawImage.bind(ctx),fill=ctx.fillText.bind(ctx),images=[],texts=[];ctx.drawImage=(image,...args)=>{images.push({src:image.src,loaded:image.naturalWidth>0});draw(image,...args);};ctx.fillText=(text,...args)=>{texts.push(text);fill(text,...args);};drawExportBrand(ctx,{width:800,height:800});return {images,texts};});expect(mark.texts).toEqual(['Sushant Synapse']);expect(mark.images).toHaveLength(1);expect(mark.images[0].src).toContain('/logo-adaptive-192.png');expect(mark.images[0].loaded).toBe(true);await page.goto(base+'/ritual-assist/guides?guide=ganesh-puja');await expect(page.locator('#guide .export-brand')).toHaveText('Sushant Synapse');await page.locator('#print-checklist').click();await expect(page.locator('#checklist-preview .export-brand img')).toBeVisible();expect(await page.locator('#checklist-preview .export-brand img').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
});
test('export branding stays below the intact QR matrix and accompanies shared lists',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));await page.goto(base+'/qr-maker');await page.locator('#content').fill('https://example.com/brand-check');await page.locator('#editor button[type=submit]').click();
 const check=await page.evaluate(async()=>{const {default:QR}=await import('/support-qr.mjs'),qr=QR.create('https://example.com/brand-check',{errorCorrectionLevel:'M'}),n=qr.modules.size,pixel=Math.max(4,Math.floor(768/(n+8))),c=document.querySelector('#qr'),ctx=c.getContext('2d');let mismatches=0;for(let y=-4;y<n+4;y++)for(let x=-4;x<n+4;x++){const p=ctx.getImageData(32+(x+4)*pixel+Math.floor(pixel/2),16+(y+4)*pixel+Math.floor(pixel/2),1,1).data,black=x>=0&&y>=0&&x<n&&y<n&&qr.modules.get(y,x);if(p[0]!== (black?0:255))mismatches++;}const footer=ctx.getImageData(0,c.height-35,c.width,30).data;return {mismatches,hasCredit:footer.some((v,i)=>i%4===0&&v<200),square:c.width===c.height};});expect(check).toEqual({mismatches:0,hasCredit:true,square:true});await page.locator('#qr').screenshot({path:'.publish/qr-small-brand.png'});
 await page.goto(base+'/picksy?mode=teams');await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#mix').click();await page.locator('#copy').click();await expect(page.locator('#copy-text')).toHaveValue(/Created with Sushant Synapse · Team Mixer/);
 const marks=await page.evaluate(async()=>{const {renderCard}=await import('/team-mixer/export.mjs'),c=document.createElement('canvas'),ctx=c.getContext('2d'),fill=ctx.fillText.bind(ctx),marks=[];ctx.fillText=(t,x,y)=>{if(t.includes('Sushant Synapse'))marks.push({t,y});fill(t,x,y);};renderCard(c,{title:'Test teams',total:2,teams:[{name:'Team 1',members:['A']},{name:'Team 2',members:['B']}]});return {marks,height:c.height};});expect(marks.marks).toHaveLength(1);expect(marks.marks[0].y).toBe(marks.height-22);
 await page.goto(base+'/ritual-assist/guides?guide=ganesh-puja');await expect(page.locator('.ritual-result-share button')).toBeEnabled({timeout:30000});expect(await page.locator('.ritual-result-share canvas').evaluate(c=>c.width>0&&c.height>0)).toBe(true);expect(errors).toEqual([]);
});
test('Ritual Assist extras persist per guide, print and export, with optional checkmark retention',async({page})=>{
 const errors=[],writes=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(new URL(r.url()).pathname!=='/api/platform/visitors'&&!['GET','HEAD'].includes(r.method()))writes.push(r.url());});
 await page.goto(base+'/ritual-assist?guide=shraddha');await addRitualItem(page,'Family flowers <special>');
 const extra=page.locator('[data-item^=extra-]');await extra.check();await page.locator('#remember-checks').check();await page.reload();await expect(page.locator('[data-item^=extra-]')).toBeChecked();await expect(extraRows(page)).toContainText('Family flowers <special>');
 for(const language of ['hi','gu','en']){await page.evaluate(value=>SynapseLanguage.set(value),language);await expect(extraRows(page)).toContainText('Family flowers <special>');await expect(page.locator('[data-item^=extra-]')).toBeChecked();}
 await expect(page.locator('.ritual-result-share button')).toBeEnabled({timeout:30000});const pending=page.waitForEvent('download');await page.locator('.ritual-result-share button').click();const dl=await pending,file=path.join(dir,'ritual.png');await dl.saveAs(file);expect(dl.suggestedFilename()).toMatch(/^ritual-checklist-shraddha-en\.png$/);expect(fs.readFileSync(file).subarray(1,4).toString()).toBe('PNG');
 await page.emulateMedia({media:'print'});await expect(extraRows(page)).toBeVisible();await expect(page.locator('#add-checklist-item')).toBeHidden();await page.pdf({path:'.publish/ritual-extras-print.pdf',printBackground:true});await page.emulateMedia({media:'screen'});
 await page.locator('#remember-checks').uncheck();await page.reload();await expect(page.locator('[data-item^=extra-]')).not.toBeChecked();await expect(extraRows(page)).toContainText('Family flowers <special>');
 await page.goto(base+'/ritual-assist?guide=ganesh-puja');await expect(extraRows(page)).toHaveCount(0);await page.goto(base+'/ritual-assist?guide=shraddha');await expect(extraRows(page)).toHaveCount(1);
 await extraRows(page).locator('.item-edit').click();await page.locator('.item-editor .item-remove').click();await expect(extraRows(page)).toHaveCount(0);await page.reload();await expect(extraRows(page)).toHaveCount(0);expect(errors).toEqual([]);expect(writes).toEqual([]);
});
test('ritual additions stay usable with unreadable or blocked storage without replacing saved data',async({page,browser})=>{
 await page.addInitScript(()=>localStorage.setItem('synapse-ritual-checklists-v1','{unreadable'));
 await page.goto(base+'/ritual-assist?guide=shraddha');await addRitualItem(page,'Temporary flowers');await expect(extraRows(page)).toContainText('Temporary flowers');expect(await page.evaluate(()=>localStorage.getItem('synapse-ritual-checklists-v1'))).toBe('{unreadable');
 const context=await require('../../../tests/browser-fixture.js').acknowledgedContext(browser);try{await context.addInitScript(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='synapse-ritual-checklists-v1')throw new DOMException('Full','QuotaExceededError');return original.call(this,key,value);};});const p=await context.newPage();await p.goto(base+'/ritual-assist?guide=shraddha');await addRitualItem(p,'Tab-only offering');await expect(extraRows(p)).toContainText('Tab-only offering');await p.emulateMedia({media:'print'});await expect(extraRows(p)).toBeVisible();await p.emulateMedia({media:'screen'});await p.reload();await expect(extraRows(p)).toHaveCount(0);}finally{await context.close();}
});
test('Focus restores removed tasks and retains them after reload',async({page})=>{
 await page.goto(base+'/focus');await page.locator('#new-task-title').fill('Important original task');await page.locator('#task-form button[type=submit]').click();
 await page.getByRole('button',{name:/Remove/}).first().click();await expect(page.locator('#task-list')).not.toContainText('Important original task');await page.locator('#undo-remove').click();await expect(page.locator('#task-list')).toContainText('Important original task');
 await page.reload();await expect(page.locator('#task-list')).toContainText('Important original task');
});
test('wheel removal undo restores options and mixer can restore exact teams and size settings',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base+'/picksy');await page.locator('#options').fill('A\nB\nC');await page.locator('#spin').click();await expect(page.locator('#remove')).toBeEnabled();await page.locator('#remove').click();await expect(page.locator('#wheel path')).toHaveCount(2);await page.locator('#undo-winner').click();await expect(page.locator('#options')).toHaveValue('A\nB\nC');await expect(page.locator('#wheel path')).toHaveCount(3);
 await page.goto(base+'/picksy?mode=teams');await page.locator('#mix').click();await expect(page.locator('#exports')).toBeVisible();const first=await page.locator('#teams').textContent();await page.locator('#split-mode').selectOption('size');await page.locator('#team-count').fill('5');await page.locator('#mix').click();await expect(page.locator('#teams article')).toHaveCount(3);for(const team of await page.locator('#teams article').all())expect(await team.locator('li').count()).toBeLessThanOrEqual(5);await page.locator('#restore-mix').click();await expect(page.locator('#teams')).toHaveText(first);await expect(page.locator('#split-mode')).toHaveValue('teams');await expect(page.locator('#team-count')).toHaveValue('3');
});
test('QR generation produces a real downloadable PNG and rejects unsafe link schemes',async({page})=>{
 await page.goto(base+'/qr-maker');await page.locator('#content').fill('https://example.com/my-page');await page.locator('#editor button[type=submit]').click();await expect(page.locator('#download')).toBeEnabled();const pending=page.waitForEvent('download');await page.locator('#download').click();const dl=await pending,file=path.join(dir,'qr.png');await dl.saveAs(file);const bytes=fs.readFileSync(file);expect(bytes.readUInt32BE(16)).toBeGreaterThan(600);expect(bytes.readUInt32BE(16)).toBe(bytes.readUInt32BE(20));
 const pixels=await page.locator('#qr').evaluate(c=>{const ctx=c.getContext('2d'),white=ctx.getImageData(0,0,1,1).data,black=ctx.getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data;return [...white];});expect(pixels).toEqual([255,255,255,255]);
 await page.locator('#content').fill('javascript:alert(1)');await page.locator('#editor button[type=submit]').click();await expect(page.locator('#download')).toBeDisabled();await expect(page.locator('#status')).toContainText('https://');
 await page.locator('#kind').selectOption('text');await page.locator('#content').fill('नमस्ते, दुनिया');await page.locator('#editor button[type=submit]').click();await expect(page.locator('#download')).toBeEnabled();
});
test('Photo Resize meets dimensions and target bytes using only local processing',async({page})=>{
 const errors=[],writes=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(new URL(r.url()).pathname!=='/api/platform/visitors'&&!['GET','HEAD'].includes(r.method()))writes.push(r.url());});await page.goto(base+'/photo-resize');await expect(page.locator('#dimensions')).not.toHaveAttribute('open','');await expect(page.locator('#dimensions summary')).toHaveText('Dimensions, crop & format');expect(await page.locator('#dimensions summary').evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);await page.locator('#dimensions summary').click();await expect(page.locator('#width')).toBeVisible();
 const photo=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=1800;c.height=1200;const x=c.getContext('2d'),data=x.createImageData(c.width,c.height);for(let i=0;i<data.data.length;i+=4){data.data[i]=(i*37)%256;data.data[i+1]=(i*13)%256;data.data[i+2]=(i*71)%256;data.data[i+3]=255;}x.putImageData(data,0,0);return c.toDataURL().split(',')[1];});
 await page.locator('#photo').setInputFiles({name:'photo.png',mimeType:'image/png',buffer:Buffer.from(photo,'base64')});await expect(page.locator('#status')).toContainText('1800 × 1200');await page.locator('#width').fill('900');await page.locator('#height').fill('900');await page.locator('#target').fill('40');await page.locator('#create').click();await expect(page.locator('#download')).toBeEnabled();const pending=page.waitForEvent('download');await page.locator('#download').click();const dl=await pending,file=path.join(dir,'small.jpg');await dl.saveAs(file);expect(fs.statSync(file).size).toBeLessThanOrEqual(40*1024);const dims=await page.locator('#preview').evaluate(c=>[c.width,c.height]);expect(dims[0]).toBeLessThanOrEqual(900);expect(dims[1]).toBeLessThanOrEqual(900);expect(Math.abs(dims[0]/dims[1]-1.5)).toBeLessThan(.02);await page.locator('#target').fill('50');await expect(page.locator('#download')).toBeDisabled();expect(errors).toEqual([]);expect(writes).toEqual([]);
});
test('Bill Splitter settles per-person expenses, copies results and clears invalid edits',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));await page.goto(base+'/bill-splitter');await page.locator('#example').click();await expect(page.locator('#result')).toContainText('Meera pays Aarav \u20b9200.00');await page.locator('#copy').click();await expect(page.locator('#copy-text')).toHaveValue(/Neel pays Aarav/);await page.locator('[data-amount]').first().fill('invalid');await expect(page.locator('#copy')).toBeDisabled();await expect(page.locator('#settlement-cards')).toBeEmpty();await expect(page.locator('#status')).toContainText('amount');
});

test('Bill Splitter overview uses the calculated shares and clears when input is invalid',async({page},testInfo)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:390,height:844});
 await page.goto(base+'/bill-splitter');
 const calculateButton=page.getByRole('button',{name:'Calculate & Split',exact:true});
 await expect(calculateButton).toBeInViewport({ratio:1});
 await calculateButton.press('Enter');
 await expect(page.locator('#status')).toContainText('Add names and an expense');
 await page.locator('#example').click();
 await expect(calculateButton).toBeInViewport({ratio:1});
 const values=page.locator('.bill-overview dd');
 await expect(values).toHaveText(['₹1,500.00','3','₹500.00']);
 await expect(page.locator('.person-paid')).toHaveText(['Total: ₹1,200.00','Total: ₹300.00','Total: ₹0.00']);
 await calculateButton.press('Enter');await expect(page.locator('#settlement')).toBeFocused();
 const expense=page.locator('.expense-row').first();
 await expense.locator('.sharing summary').click();
 await expense.locator('input[type=checkbox]').last().uncheck();
 await expect(values).toHaveText(['₹1,500.00','3','Varies']);
 await expense.locator('.sharing summary').click();
 for(const theme of ['light','dark','deep'])for(const width of [320,360,390,412,768,1024,1440]){
  await page.setViewportSize({width,height:900});await page.evaluate(theme=>{SynapseTheme.write(theme);scrollTo(0,0);},theme);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${theme} ${width}`).toBe(true);
  await expect(calculateButton).toBeInViewport({ratio:1});
  if(width===390||width===1440){await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:testInfo.outputPath(`${theme}-${width}.png`)});}
 }
 await expense.locator('[data-amount]').fill('invalid');
 await expect(values).toHaveText(['—','3','—']);
 await expect(calculateButton).toBeVisible();
 await expect(page.locator('.person-paid:visible')).toHaveCount(0);
 expect(errors).toEqual([]);
});

test('new tools are discoverable without JavaScript and stay responsive in both themes',async({page})=>{
 const home=await page.request.get(base+'/');const html=await home.text();for(const id of ['qr-maker','photo-resize','bill-splitter'])expect(html).toContain('href="/'+id+'"');
 for(const id of ['qr-maker','photo-resize','bill-splitter']){const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/'+id);for(const theme of ['light','dark'])for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});await page.evaluate(t=>SynapseTheme.write(t),theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}expect(errors).toEqual([]);await page.setViewportSize({width:390,height:844});await page.screenshot({path:'.publish/'+id+'-mobile.png',fullPage:true});}
});
