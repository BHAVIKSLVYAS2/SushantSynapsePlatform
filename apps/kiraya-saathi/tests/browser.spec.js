const {test,expect}=require('../../../tests/browser-fixture');
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');let child,origin,dir;
test.use({timezoneId:'Asia/Kolkata'});
test('home property type persists and displays correctly in all languages',async({page})=>{
 await open(page);await addProperty(page,'My Home','home');expect((await state(page)).properties[0].type).toBe('home');await page.reload();await page.locator('[data-view=properties]').click();
 for(const [lang,label]of [['en','Home'],['hi','घर'],['gu','ઘર']]){await page.evaluate(v=>SynapseLanguage.set(v),lang);await expect(page.locator('#results article .tag')).toHaveText(label);}
 await page.evaluate(()=>SynapseLanguage.set('en'));await page.getByRole('button',{name:'Property details',exact:true}).click();await expect(page.locator('#workspace')).toContainText('Home');
});
test.beforeAll(async()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'kiraya-browser-'));child=spawn(process.execPath,['server/index.js'],{env:{...process.env,DATABASE_PROVIDER:'sqlite',NODE_ENV:'test',PORT:'0',DATA_DIR:dir},stdio:['ignore','pipe','pipe'],windowsHide:true});await new Promise((resolve,reject)=>{let out='';const timer=setTimeout(()=>reject(Error('Startup timeout: '+out)),20000);child.stdout.on('data',d=>{out+=d;const m=out.match(/localhost:(\d+)/);if(m){origin='http://127.0.0.1:'+m[1];clearTimeout(timer);resolve();}});child.stderr.on('data',d=>out+=d);child.once('error',reject);});});
test.afterAll(async()=>{if(child?.exitCode===null)await new Promise(r=>{child.once('exit',r);child.kill();});if(dir){const resolved=fs.realpathSync(dir),temp=fs.realpathSync(os.tmpdir());if(!resolved.startsWith(temp+path.sep))throw Error('Unsafe fixture cleanup');fs.rmSync(resolved,{recursive:true,force:true});}});
async function open(page){await page.clock.install({time:new Date('2026-11-14T06:00:00Z')});await page.goto(origin+'/kiraya-saathi');await expect(page.locator('#workspace')).toHaveAttribute('aria-busy','false');}
async function save(page){await page.locator('#editor button[type=submit]').click();await expect(page.locator('#editor')).not.toBeVisible();}
async function addProperty(page,name='Flat 202',type='flat'){await page.locator('#add-property').click();await page.getByLabel('Property name',{exact:true}).fill(name);await page.getByLabel('Property type',{exact:true}).selectOption(type);await page.getByLabel('Address (optional)').fill('Test address');await save(page);await page.locator('[data-view=properties]').click();}
async function addTenant(page,name='Meera',property='Flat 202'){await page.locator('article').filter({has:page.getByRole('heading',{name:property,exact:true})}).getByRole('button',{name:'Add tenant',exact:true}).click();await page.getByLabel('Tenant name',{exact:true}).fill(name);await page.getByLabel('Tenancy starts').fill('2026-11-01');await page.getByLabel('Monthly rent (₹)',{exact:true}).fill('10000');await page.getByLabel('Monthly maintenance (₹)').fill('500');await page.getByLabel('Agreed security deposit (₹)').fill('20000');await save(page);}
async function state(page){return page.evaluate(async()=>await(await import('/kiraya-saathi/storage.mjs')).read());}
test('two tabs open a new rent month without duplicate bills or a disabled workspace',async({page,context})=>{
 await open(page);
 await addProperty(page);
 await addTenant(page);
 const before=await state(page);
 expect(before.bills.map(b=>b.month)).toEqual(['2026-11']);
 const second=await context.newPage();
 const december=new Date('2026-12-01T06:00:00Z');
 await page.clock.setFixedTime(december);
 await second.clock.setFixedTime(december);
 await Promise.all([
  page.goto(origin+'/kiraya-saathi'),
  second.goto(origin+'/kiraya-saathi')
 ]);
 for(const tab of [page,second]){
  await expect(tab.locator('#add-property')).toBeEnabled();
  await expect(tab.locator('#workspace')).toContainText('Flat 202');
 }
 const after=await state(page);
 expect(after.bills.map(b=>b.month)).toEqual(['2026-11','2026-12']);
 expect(after.bills[0]).toEqual(before.bills[0]);
 expect(after.revision).toBe(before.revision+1);
});
test('flats and shops, partial payments, deposit isolation, real PDF and reload work without business requests',async({page})=>{
 const errors=[],writes=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!['GET','HEAD'].includes(r.method())&&!r.url().includes('/api/feedback'))writes.push(r.url());});await open(page);await addProperty(page);await addTenant(page);await addProperty(page,'Shop 3','shop');await addTenant(page,'Ravi','Shop 3');await page.locator('[data-view=month]').click();await expect(page.locator('.stat').first()).toContainText('21,000');
 const card=page.locator('article').filter({has:page.getByRole('heading',{name:'Flat 202',exact:true})});await card.getByRole('button',{name:'Record payment'}).click();await page.getByLabel('Amount received (₹)').fill('4000.25');await save(page);await expect(card).toContainText('6,499.75');
 await card.getByRole('button',{name:'Tenant ledger'}).click();await page.getByRole('button',{name:'Record deposit entry'}).click();await page.getByLabel('Amount (₹)',{exact:true}).fill('20000');await page.getByLabel('Description / reason').fill('Security deposit received');await save(page);expect((await state(page)).payments).toHaveLength(1);await expect(page.locator('#workspace')).toContainText('6,499.75');
 await page.locator('[data-view=history]').click();await page.getByRole('button',{name:'Receipt PDF / print'}).click();const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Download PDF',exact:true}).click();const file=await pending;expect(fs.readFileSync(await file.path()).subarray(0,8).toString()).toBe('%PDF-1.4');await page.locator('#close-editor').click();await page.reload();expect((await state(page)).deposits[0].amount).toBe(2000000);expect((await state(page)).payments[0].amount).toBe(400025);expect(errors).toEqual([]);expect(writes).toEqual([]);
});
test('charge adjustments, payment voiding and reminder drafts preserve audit history',async({page})=>{
 await open(page);await addProperty(page);await addTenant(page);await page.getByRole('button',{name:'Tenant ledger'}).click();await page.getByRole('button',{name:'Add charge / reduction'}).click();await page.getByLabel('Adjustment amount (₹)').fill('200');await page.getByLabel('Description / reason').fill('Electricity');await save(page);await expect(page.locator('#workspace')).toContainText('10,700');await page.getByRole('button',{name:'Record payment',exact:true}).click();await save(page);await page.getByText('Payments · 1',{exact:true}).click();await page.getByRole('button',{name:'Void payment',exact:true}).click();await page.getByLabel('Reason for voiding').fill('Wrong entry');page.once('dialog',d=>d.accept());await save(page);await expect(page.getByRole('button',{name:'Record payment',exact:true})).toBeVisible();await page.getByRole('button',{name:'Reminder',exact:true}).click();await expect(page.getByLabel('Reminder message')).toHaveValue(/10,700/);await page.locator('#close-editor').click();const s=await state(page);expect(s.payments[0].voidReason).toBe('Wrong entry');expect(s.bills[0].adjustments[0].reason).toBe('Electricity');
});
test('move-out retains previous ledger and deposits when a replacement tenant arrives',async({page})=>{
 await open(page);await page.evaluate(async()=>{const e=await import('/kiraya-saathi/engine.mjs'),store=await import('/kiraya-saathi/storage.mjs');let s=await store.read();s=e.command(s,'property.add',{name:'Shop 5',type:'shop'});s=e.command(s,'tenancy.add',{propertyId:s.properties[0].id,name:'Previous tenant',start:'2026-10-01',rent:500000,maintenance:0,depositExpected:1000000,dueDay:5});s=e.command(s,'deposit.add',{tenancyId:s.tenancies[0].id,kind:'received',amount:1000000,date:'2026-10-01',note:'Held deposit'});await store.write(s,0);});await page.reload();await page.locator('[data-view=properties]').click();await page.getByRole('button',{name:'Tenant ledger',exact:true}).click();await page.getByRole('button',{name:'Record move-out'}).click();await page.getByLabel('Last day of tenancy').fill('2026-10-31');page.once('dialog',d=>d.accept());await save(page);await page.locator('[data-view=properties]').click();await addTenant(page,'New tenant','Shop 5');await page.locator('[data-view=history]').click();await expect(page.getByRole('heading',{name:'Previous tenant',exact:true})).toBeVisible();await page.getByRole('button',{name:'Open previous ledger'}).click();await expect(page.locator('#workspace')).toContainText('10,000');expect((await state(page)).tenancies).toHaveLength(2);
});
test('ledger CSV remains available and stale writes cannot overwrite records',async({page})=>{
 await open(page);await addProperty(page);await addTenant(page);await page.locator('[data-view=history]').click();await expect(page.locator('[data-view=backup]')).toHaveCount(0);const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Download ledger CSV'}).click();expect(fs.readFileSync(await(await pending).path(),'utf8')).toContain('Billed INR');await expect(page.getByRole('button',{name:'Set owner name'})).toBeVisible();
 const result=await page.evaluate(async()=>{const e=await import('/kiraya-saathi/engine.mjs'),store=await import('/kiraya-saathi/storage.mjs'),old=await store.read();await store.write(e.command(old,'owner',{owner:'New owner'}),old.revision);try{await store.write(e.command(old,'owner',{owner:'Stale owner'}),old.revision);return 'bad';}catch(err){return err.message;}});expect(result).toContain('another tab');await page.reload();expect((await state(page)).owner).toBe('New owner');
});
test('mobile layouts, keyboard dialog focus and all shared themes fit without overflow',async({page})=>{
 await open(page);await addProperty(page);await addTenant(page);const results=[];for(const theme of ['light','dark','deep'])for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});await page.evaluate(t=>SynapseTheme.write(t),theme);for(const section of ['month','properties','history']){await page.locator(`[data-view=${section}]`).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}results.push({theme,width});}await page.setViewportSize({width:390,height:844});await page.locator('[data-view=month]').click();await page.getByRole('button',{name:'Record payment',exact:true}).click();await expect(page.getByLabel('Amount received (₹)')).toBeFocused();await page.keyboard.press('Escape');await expect(page.locator('#editor')).not.toBeVisible();for(const theme of ['light','dark']){await page.evaluate(t=>SynapseTheme.write(t),theme);await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'.publish/kiraya-month-'+theme+'.png',fullPage:true});}fs.writeFileSync('.publish/kiraya-layout-checks.json',JSON.stringify(results));
});
test('storage denial reports failure without a usable unsaved workspace',async({page})=>{await page.addInitScript(()=>Object.defineProperty(window,'indexedDB',{value:undefined}));await page.goto(origin+'/kiraya-saathi');await expect(page.locator('#notice')).toContainText('Browser storage is unavailable');await expect(page.locator('#add-property')).toBeDisabled();});

test('property equipment records paid repairs once, survives reload and stays separate from household items',async({page})=>{
 await open(page);await addProperty(page);await page.getByRole('button',{name:'Property details',exact:true}).click();await page.getByRole('button',{name:'Equipment & maintenance',exact:true}).click();await page.getByRole('button',{name:'Add item',exact:true}).click();await page.getByLabel('Item name',{exact:true}).fill('Flat AC');await page.locator('#care-dialog button[type=submit]').click();await expect(page.locator('#care-dialog')).not.toBeVisible();await page.locator('.care-workspace').getByRole('button',{name:'Add service',exact:true}).click();await page.getByLabel('Service or renewal name').fill('AC service');await page.getByLabel('Next due date').fill('2026-11-10');await page.getByLabel('Repeat every N months (0 = one time)').fill('6');await page.locator('#care-dialog button[type=submit]').click();await expect(page.locator('#care-dialog')).not.toBeVisible();await page.locator('[data-view=month]').click();await page.getByText('1 property maintenance / warranty reminders',{exact:true}).click();await page.getByRole('link',{name:/Flat 202 \/ AC service/}).click();await page.getByRole('button',{name:'Record completion',exact:true}).click();await page.getByLabel('Cost recorded').fill('499.29');await page.getByLabel('Also record this paid cost as an owner expense').check();await page.locator('#care-dialog button[type=submit]').click();await expect(page.locator('#care-dialog')).not.toBeVisible();let s=await state(page);expect(s.expenses).toHaveLength(1);expect(s.expenses[0].amount).toBe(49929);expect(s.care.visits[0].expenseId).toBe(s.expenses[0].id);expect(s.payments).toHaveLength(0);expect(s.bills).toHaveLength(0);const propertyId=s.properties[0].id;await page.reload();await expect(page.locator('.care-workspace')).toContainText('Flat AC');await page.locator('[data-care-tab=history]').click();await expect(page.locator('.care-workspace')).toContainText('Linked owner expense');
 for(const theme of ['light','dark']){await page.setViewportSize({width:390,height:844});await page.evaluate(t=>SynapseTheme.write(t),theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'.publish/rental-care-'+theme+'.png',fullPage:true});}
 await page.reload();expect((await state(page)).expenses).toHaveLength(1);await page.goto(origin+'/rozhisab?view=homecare');await expect(page.locator('.care-workspace')).toBeVisible();const home=await page.evaluate(async()=>await(await import('/rozhisab/storage.mjs')).read());expect(home.care.items).toHaveLength(0);await page.goto(origin+'/kiraya-saathi#care='+propertyId);await expect(page.locator('.care-workspace')).toContainText('Flat AC');
});

test('legacy rental workspace upgrades without losing tenant or bill records and rejects old store versions',async({page})=>{
 await page.clock.install({time:new Date('2026-11-14T06:00:00Z')});await page.goto(origin+'/privacy');await page.evaluate(async()=>{const e=await import('/kiraya-saathi/engine.mjs');let s=e.command(e.empty(),'property.add',{name:'Existing shop',type:'shop'});s=e.command(s,'tenancy.add',{propertyId:s.properties[0].id,name:'Existing tenant',start:'2026-11-01',rent:500000,maintenance:0,depositExpected:0,dueDay:5});s=e.command(s,'bills.ensure',{through:'2026-11'});s.schemaVersion=1;delete s.care;await new Promise((resolve,reject)=>{const r=indexedDB.open('synapse-kiraya-saathi',1);r.onupgradeneeded=()=>r.result.createObjectStore('workspace');r.onsuccess=()=>{const tx=r.result.transaction('workspace','readwrite');tx.objectStore('workspace').put(s,'state');tx.oncomplete=()=>{r.result.close();resolve();};};r.onerror=()=>reject(r.error);});});await page.goto(origin+'/kiraya-saathi');await expect(page.locator('#workspace')).toContainText('Existing shop');const s=await state(page);expect(s.tenancies[0].name).toBe('Existing tenant');expect(s.bills[0].rent).toBe(500000);expect(s.schemaVersion).toBe(2);expect(s.care.items).toHaveLength(0);const old=await page.evaluate(()=>new Promise(resolve=>{const r=indexedDB.open('synapse-kiraya-saathi',1);r.onerror=()=>resolve(r.error.name);r.onsuccess=()=>{r.result.close();resolve('unexpected');};}));expect(old).toBe('VersionError');
});

test('first screen takes a landlord from first property to first rent bill',async({page},testInfo)=>{
 await page.setViewportSize({width:390,height:844});await open(page);await page.evaluate(()=>SynapseTheme.write('light'));
 await expect(page.getByRole('heading',{name:'Add your first property'})).toBeVisible();
 await expect(page.getByLabel('Rent month')).toHaveCount(0);
 await page.screenshot({path:'.publish/household-first-screen/kiraya-saathi-after.png',animations:'disabled'});
 await page.locator('#add-property').click();await page.getByLabel('Property name',{exact:true}).fill('Flat 202');await save(page);
 await expect(page.getByRole('heading',{name:'Add your first tenant'})).toBeVisible();
 await page.getByRole('button',{name:'Add tenant',exact:true}).click();
 await page.getByLabel('Tenant name',{exact:true}).fill('Meera');await page.getByLabel('Tenancy starts').fill('2026-11-01');
 await page.getByLabel('Monthly rent (₹)',{exact:true}).fill('10000');await save(page);
 await expect(page.getByLabel('Rent month')).toHaveValue('2026-11');
 await expect(page.getByRole('button',{name:'Record payment',exact:true})).toBeVisible();
 const bill=page.locator('.rent-list > .rent-bill');
 await expect(bill).toHaveAttribute('data-bill-status','overdue');
 await expect(bill.locator('.bill-overdue-days')).toContainText('9 days overdue');
 await expect(page.locator('.stats .stat span')).toHaveText(['Expected','Pending','Received']);
 for(const theme of ['light','dark','deep'])for(const width of [320,360,390,412,768,1024,1440]){
  await page.setViewportSize({width,height:900});await page.evaluate(theme=>SynapseTheme.write(theme),theme);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${theme} ${width}`).toBe(true);
  if(width===390||width===1440){await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:testInfo.outputPath(`${theme}-${width}.png`)});}
 }
});
