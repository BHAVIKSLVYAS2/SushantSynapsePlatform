const {test,expect}=require('../../../tests/browser-fixture.js'),{spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');let child,base,dir;
test.beforeAll(async()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'synapse-trip-'));child=spawn(process.execPath,['server/index.js'],{env:{...process.env,DATABASE_PROVIDER:'sqlite',NODE_ENV:'test',PORT:'0',DATA_DIR:dir},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{let out='';const timer=setTimeout(()=>reject(Error('Startup timeout')),15000);child.stdout.on('data',chunk=>{out+=chunk;const m=out.match(/localhost:(\d+)/);if(m){base='http://127.0.0.1:'+m[1];clearTimeout(timer);resolve();}});child.once('error',reject);});});
test.afterAll(async()=>{if(child?.exitCode===null)await new Promise(r=>{child.once('exit',r);child.kill();});if(dir)fs.rmSync(dir,{recursive:true,force:true});});
test.beforeEach(async({page})=>{page.on('dialog',dialog=>dialog.accept());});
test('bill expenses calculate live, rename safely and copy a precise settlement',async({page})=>{
 const errors=[],writes=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!new URL(r.url()).pathname.endsWith('/api/platform/visitors')&&!['GET','HEAD'].includes(r.method()))writes.push(r.url());});
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));await page.setViewportSize({width:390,height:844});await page.goto(base+'/bill-splitter');
 await expect(page.locator('.person-card')).toHaveCount(2);await expect(page.locator('#settlement')).toBeHidden();await expect(page.locator('#advanced')).toHaveCount(0);await expect(page.locator('#mode')).toHaveCount(0);
 await page.locator('[data-name]').nth(0).fill('Aarav');await page.locator('[data-name]').nth(1).fill('Meera');await page.locator('#add').click();await page.locator('[data-name]').nth(2).fill('Neel');
 await page.locator('[data-title]').fill('Dinner');await page.locator('[data-amount]').fill('1200');await expect(page.locator('.settlement-card')).toHaveCount(2);await expect(page.locator('#settlement-cards')).toContainText('Meera pays ₹400.00 to Aarav');
 await page.locator('#copy').click();await expect(page.locator('#copy-text')).toHaveValue(/Neel pays Aarav \u20b9400.00/);await expect(page.locator('#copy-text')).toHaveValue(/Shared by: Aarav, Meera, Neel/);
 await page.locator('[data-name]').first().fill('Aarav Rao');await expect(page.locator('#copy-text')).toBeHidden();await expect(page.locator('#settlement-cards')).toContainText('Meera pays ₹400.00 to Aarav Rao');await page.locator('[data-amount]').fill('100.01');await expect(page.locator('#entered-total')).toContainText('100.01');
 expect(errors).toEqual([]);expect(writes).toEqual([]);
});
test('bill expense exclusions are independent and a payer need not share their expense',async({page})=>{
 await page.goto(base+'/bill-splitter');await page.locator('#example').click();const taxi=page.locator('.expense-row').nth(1);await taxi.locator('summary').click();await taxi.getByRole('checkbox',{name:'Neel',exact:true}).uncheck();await expect(taxi.locator('summary')).toHaveText('Shared by Aarav, Meera');await expect(page.locator('#settlement-cards')).toContainText('Neel pays ₹400.00 to Aarav');
 await taxi.getByRole('checkbox',{name:'Meera',exact:true}).uncheck();await expect(taxi.getByRole('checkbox',{name:'Meera',exact:true})).toBeFocused();await expect(taxi.locator('summary')).toHaveText('Shared by Aarav');await page.locator('#breakdown summary').click();await expect(page.locator('#result')).toContainText('Meera - paid \u20b9300.00 - share \u20b9400.00');
 await page.locator('[data-name]').first().fill('Aarav Rao');await expect(taxi.locator('summary')).toHaveText('Shared by Aarav Rao');await expect(taxi.getByRole('checkbox',{name:'Aarav Rao',exact:true})).toBeChecked();
});
test('bill explicit participants survive additions and removal never broadens an empty subset',async({page})=>{
 await page.goto(base+'/bill-splitter');await page.locator('#example').click();const dinner=page.locator('.expense-row').first();await dinner.locator('summary').click();await dinner.getByRole('checkbox',{name:'Meera',exact:true}).uncheck();await dinner.getByRole('checkbox',{name:'Neel',exact:true}).uncheck();
 await page.locator('#add').click();await page.locator('[data-name]').nth(3).fill('Dev');await expect(dinner.getByRole('checkbox',{name:'Dev',exact:true})).not.toBeChecked();
 await dinner.getByRole('checkbox',{name:'Aarav',exact:true}).uncheck();await expect(dinner.locator('summary')).toHaveText('Choose who shares');await expect(page.locator('#copy')).toBeDisabled();await expect(page.locator('.settlement-card')).toHaveCount(0);
 await dinner.getByRole('checkbox',{name:'Dev',exact:true}).check();await expect(page.locator('#copy')).toBeEnabled();await page.locator('.person-card').nth(3).getByRole('button',{name:'Remove person',exact:true}).click();await expect(dinner.locator('summary')).toHaveText('Choose who shares');await expect(page.locator('#copy')).toBeDisabled();
 await dinner.getByRole('checkbox',{name:'Everyone',exact:true}).check();await expect(dinner.locator('summary')).toHaveText('Everyone');await expect(page.locator('#copy')).toBeEnabled();
});

test('reference bill fits expense fields and shows the correct ₹250 settlement',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/bill-splitter');
 await page.locator('[data-name]').first().fill('Person 1');await page.locator('[data-name]').nth(1).fill('Person 2');
 await page.locator('[data-title]').fill('Dinner');await page.locator('[data-amount]').fill('1500');
 const second=page.locator('.person-card').nth(1);
 await second.getByRole('button',{name:'Add expense'}).click();
 await second.locator('[data-title]').fill('Cab');await second.locator('[data-amount]').fill('2000');
 await expect(page.locator('.bill-overview dd')).toHaveText(['₹3,500.00','2','₹1,750.00']);
 await expect(page.locator('#settlement-cards')).toHaveText('Person 1 pays ₹250.00 to Person 2');
 const toggle=second.locator('.toggle-expenses');
 await toggle.press('Enter');await expect(toggle).toHaveAttribute('aria-expanded','false');await expect(second.locator('[data-amount]')).toBeHidden();
 await toggle.press('Enter');await expect(second.locator('[data-amount]')).toHaveValue('2000');
 const calculate=page.getByRole('button',{name:'Calculate & Split',exact:true});
 expect(await page.locator('#add').evaluate(el=>el.nextElementSibling.id)).toBe('settlement-jump');
 for(const theme of ['light','dark','deep'])for(const width of [320,360,390,412,768,1024,1440]){
  await page.setViewportSize({width,height:844});
  await page.evaluate(theme=>{document.activeElement?.blur();SynapseTheme.write(theme);scrollTo({top:0,behavior:'instant'});},theme);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const offsets=await page.locator('.expense-row').first().evaluate(row=>[...row.children].map(el=>Math.round(el.getBoundingClientRect().top)));
  if(width<360){
   expect(offsets[0]).toBeLessThan(offsets[1]);
   expect(new Set(offsets.slice(1)).size).toBe(1);
  }else expect(new Set(offsets).size).toBe(1);
  await expect(calculate).toBeInViewport({ratio:1});
  if(width===390)await expect.poll(()=>page.evaluate(()=>{
   const probe=document.createElement('span');
   probe.style.cssText='color:var(--ui-on-accent);background-color:var(--ui-accent)';
   document.body.append(probe);
   const {color,backgroundColor}=getComputedStyle(probe);
   probe.remove();
   return ['#settlement-jump button','#share-settlement'].every(selector=>{
    const style=getComputedStyle(document.querySelector(selector));
    return style.color===color&&style.backgroundColor===backgroundColor;
   });
  }),theme+' primary controls match the shared palette').toBe(true);
  if(width===390||width===1440)await page.screenshot({path:testInfo.outputPath(`${theme}-${width}.png`)});
 }
 await calculate.press('Enter');await expect(page.locator('#settlement')).toBeFocused();
});
test('bill invalid edits clear stale results, fresh resets and expenses can be removed',async({page})=>{
 await page.goto(base+'/bill-splitter');await page.locator('#example').click();await expect(page.locator('#copy')).toBeEnabled();await page.locator('[data-amount]').first().fill('1.001');await expect(page.locator('#copy')).toBeDisabled();await expect(page.locator('.settlement-card')).toHaveCount(0);await expect(page.locator('#status')).toContainText('amount');
 await page.locator('[data-amount]').first().fill('1200');await page.locator('[data-name]').nth(1).fill('Aarav');await expect(page.locator('#copy')).toBeDisabled();await expect(page.locator('#status')).toContainText('distinct');await page.locator('[data-name]').nth(1).fill('Meera');
 await page.locator('.expense-row').last().getByRole('button',{name:'Remove expense',exact:true}).click();await expect(page.locator('.expense-row')).toHaveCount(1);await expect(page.locator('#entered-total')).toContainText('1,200.00');
 await page.locator('#fresh').click();await expect(page.locator('.person-card')).toHaveCount(2);await expect(page.locator('[data-name]').first()).toHaveValue('');await expect(page.locator('[data-amount]')).toHaveValue('');await expect(page.locator('#settlement')).toBeHidden();
});
test('bill populated person removal can be cancelled and the draft survives refresh until Start fresh',async({page})=>{
 await page.goto(base+'/bill-splitter');await page.locator('#example').click();page.removeAllListeners('dialog');page.once('dialog',d=>d.dismiss());await page.locator('.person-card').first().getByRole('button',{name:'Remove person',exact:true}).click();await expect(page.locator('.person-card')).toHaveCount(3);page.once('dialog',d=>d.accept());await page.locator('.person-card').first().getByRole('button',{name:'Remove person',exact:true}).click();await expect(page.locator('.person-card')).toHaveCount(2);await expect(page.locator('#entered-total')).toContainText('300.00');
 await page.reload();await expect(page.locator('[data-name]').first()).toHaveValue('Meera');await expect(page.locator('#entered-total')).toContainText('300.00');await expect(page.locator('#draft-status')).toContainText('Draft restored');
 page.once('dialog',d=>d.accept());await page.locator('#fresh').click();await page.reload();await expect(page.locator('[data-name]').first()).toHaveValue('');await expect(page.locator('#settlement')).toBeHidden();
});
test('bill participant controls fit mobile, landscape and desktop in all themes',async({page})=>{
 const {setTheme}=require('../../../tests/browser-theme'),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/bill-splitter');await page.locator('#example').click();await page.locator('.sharing summary').first().click();
 for(const theme of ['light','dark','deep'])for(const [width,height]of [[320,800],[390,844],[844,390],[768,900],[1440,1000]]){
  await page.setViewportSize({width,height});await setTheme(page,theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+theme).toBe(true);
  expect((await page.locator('.sharing summary').first().boundingBox()).height).toBeGreaterThanOrEqual(44);
 }
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'.publish/bill-group-mobile.png',fullPage:true});await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:'.publish/bill-group-desktop.png',fullPage:true});expect(errors).toEqual([]);
});

test('ritual filters, compact details, section counts and checklist-only print preview preserve saved values',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/ritual-assist?guide=shraddha');const quantity=page.locator('[data-for-item=water][data-arrangement=quantity]'),details=quantity.locator('xpath=ancestor::details');await expect(quantity).toBeHidden();await details.locator('summary').click();await quantity.fill('2 litres');await page.locator('[data-for-item=water][data-arrangement=arranger]').fill('Aakanksha');await page.locator('[data-item=water]').check();await expect(page.locator('#main-progress')).toContainText('1 /');await page.locator('#item-filter').selectOption('arranged');await expect(page.locator('#filter-status')).toContainText('1 of');await page.locator('#item-filter').selectOption('needed');await expect(page.locator('[data-item=water]')).toBeHidden();await page.locator('#item-filter').selectOption('unassigned');await expect(page.locator('[data-item=water]')).toBeHidden();
 await page.locator('#print-checklist').click();await expect(page.locator('#checklist-preview')).toBeVisible();await expect(page.locator('#checklist-preview')).toContainText('Aakanksha');await expect(page.locator('#checklist-preview')).toContainText('2 litres');await expect(page.locator('#checklist-preview tbody tr')).toHaveCount(13);await page.evaluate(()=>{window.print=()=>{};});await page.locator('#checklist-preview .primary').click();await page.emulateMedia({media:'print'});await expect(page.locator('main')).toBeHidden();await expect(page.locator('#checklist-preview table')).toBeVisible();await expect(page.locator('.preview-actions')).toBeHidden();await page.pdf({path:'.publish/ritual-checklist-only.pdf',format:'A4'});await page.emulateMedia({media:'screen'});await page.keyboard.press('Escape');await expect(page.locator('#print-checklist')).toBeFocused();await page.locator('#item-filter').selectOption('needed');await page.evaluate(()=>{window.dispatchEvent(new Event('beforeprint'));window.dispatchEvent(new Event('beforeprint'));});await expect(page.locator('[data-item=water]')).toBeVisible();await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.locator('[data-item=water]')).toBeHidden();await page.locator('#item-filter').selectOption('all');await page.reload();await expect(quantity).toHaveValue('2 litres');await expect(quantity).toBeVisible();
 await page.locator('#language').selectOption('hi');await page.locator('#print-checklist').click();await expect(page.locator('#checklist-preview')).toContainText('Aakanksha');await page.keyboard.press('Escape');for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'.publish/ritual-ease-mobile.png',fullPage:true});expect(errors).toEqual([]);
});
test('ritual quantities and arrangers persist by item, export bilingually and print without input controls',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/ritual-assist?guide=shraddha');await page.locator('[data-for-item=water][data-arrangement=quantity]').locator('xpath=ancestor::details').locator('summary').click();await page.locator('[data-for-item=water][data-arrangement=quantity]').fill('2 litres');await page.locator('[data-for-item=water][data-arrangement=arranger]').fill('Aakanksha');await page.locator('#extra-item').fill('Family flowers');await page.locator('.extra-form button').click();const id=await page.locator('[data-item^=extra-]').getAttribute('data-item');await page.locator('[data-for-item="'+id+'"][data-arrangement=quantity]').locator('xpath=ancestor::details').locator('summary').click();await page.locator('[data-for-item="'+id+'"][data-arrangement=quantity]').fill('1 basket');await page.locator('[data-for-item="'+id+'"][data-arrangement=arranger]').fill('Meera');await page.reload();await expect(page.locator('[data-for-item=water][data-arrangement=quantity]')).toHaveValue('2 litres');await expect(page.locator('[data-for-item="'+id+'"][data-arrangement=arranger]')).toHaveValue('Meera');
 for(const language of ['en','hi']){await page.locator('#language').selectOption(language);const pending=page.waitForEvent('download');await page.locator('#download').click();const dl=await pending,file=path.join(dir,'ritual-'+language+'.txt');await dl.saveAs(file);const text=fs.readFileSync(file,'utf8');expect(text).toContain('2 litres');expect(text).toContain('Aakanksha');expect(text).toContain('Family flowers');expect(text).toContain('1 basket');expect(text).toContain('Meera');}
 await page.emulateMedia({media:'print'});await expect(page.locator('.arrangement-fields').first()).toBeHidden();await expect(page.locator('.arrangement-print').filter({hasText:'Aakanksha'})).toBeVisible();await page.pdf({path:'.publish/ritual-arrangements.pdf',format:'A4'});await page.emulateMedia({media:'screen'});
 await page.locator('#reset').click();await expect(page.locator('[data-for-item=water][data-arrangement=quantity]')).toHaveValue('2 litres');for(const theme of ['light','dark'])for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});await page.evaluate(t=>SynapseTheme.write(t),theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}await page.setViewportSize({width:390,height:844});await page.screenshot({path:'.publish/ritual-arrangements-mobile.png',fullPage:true});expect(errors).toEqual([]);
});
