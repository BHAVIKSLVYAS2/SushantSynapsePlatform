const {test,expect}=require('../../../../tests/browser-fixture');
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
let child,base,dir;const password='Isolated daily review password!';
test.beforeAll(async()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'chambers-daily-'));child=spawn(process.execPath,['server/index.js'],{env:{...process.env,NODE_ENV:'test',DATABASE_PROVIDER:'sqlite',PORT:'0',DATA_DIR:dir},stdio:['ignore','pipe','pipe'],windowsHide:true});base=await new Promise((resolve,reject)=>{let out='';child.stdout.on('data',c=>{out+=c;const m=out.match(/localhost:(\d+)/);if(m)resolve('http://127.0.0.1:'+m[1]);});child.once('error',reject);});});
test.afterAll(async()=>{if(child?.exitCode===null)await new Promise(resolve=>{child.once('exit',resolve);child.kill();});if(dir)fs.rmSync(dir,{recursive:true,force:true});});
test('overdue hearing outcomes remain actionable and case sections keep context',async({page})=>{
const errors=[];page.on('pageerror',e=>errors.push(e.message));
 expect((await page.request.post(base+'/api/auth/setup',{data:{name:'Daily Test',firmName:'Isolated Chambers',email:'daily@example.test',password}})).status()).toBe(201);
 const create=async(kind,data)=>{const r=await page.request.post(base+'/api/'+kind,{data});expect(r.status()).toBe(201);return r.json();};
 const client=await create('clients',{name:'Review Client'}),matter=await create('cases',{title:'Review Client v Sample',clientId:client.id,court:'Demo Court'});
 const hearing=await create('hearings',{caseId:matter.id,date:'2020-01-01',time:'10:00',purpose:'Pending outcome'});
 for(const date of ['2020-01-02','2020-01-03','2020-01-04'])await create('hearings',{caseId:matter.id,date,time:'10:00',purpose:'Another pending outcome'});
 await create('hearings',{caseId:matter.id,date:'2099-01-01',time:'11:00',purpose:'Future appearance'});
 await create('tasks',{caseId:matter.id,title:'Later task',due:'2099-01-01'});await create('tasks',{caseId:matter.id,title:'Overdue filing',due:'2020-01-01'});
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/advocate');await expect(page.locator('.daily-review')).toContainText('Pending outcome');await expect(page.locator('.task-row').first()).toContainText('Overdue filing');
 for(const theme of ['light','dark','deep']){await page.evaluate(t=>SynapseTheme.write(t,true),theme);for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}}
 await page.getByRole('button',{name:'View diary ↗',exact:true}).click();await page.getByRole('button',{name:'Today',exact:true}).click();await page.locator('[data-action=nav][data-page=dashboard]:visible').first().click();await page.getByRole('button',{name:'View all hearings',exact:true}).click();await expect(page.locator('.selected-date')).toHaveCount(0);await expect(page.locator('[data-action=hearing-view][data-value=Past]')).toHaveClass(/active/);await expect(page.locator('.hearing-row')).toHaveCount(4);await page.locator('[data-action=nav][data-page=dashboard]:visible').first().click();
 await page.locator('.daily-review').getByRole('button',{name:'Record outcome',exact:true}).first().click();await page.getByLabel('Outcome / order notes').fill('Completed review; next hearing scheduled.');await page.getByLabel('Next hearing date').fill('2099-01-02');await page.getByRole('button',{name:'Save outcome',exact:true}).click();await expect(page.locator('.daily-review .count')).toHaveText('3');
 const state=await (await page.request.get(base+'/api/state')).json();expect(state.hearings.find(h=>h.id===hearing.id).status).toBe('Completed');expect(state.hearings.filter(h=>h.caseId===matter.id&&h.date==='2099-01-02')).toHaveLength(1);
 await page.getByRole('button',{name:'Review Client v Sample',exact:true}).first().click();const modal=page.getByRole('dialog');await modal.locator('.case-detail-nav').getByRole('button',{name:'Documents',exact:true}).click();await expect(page.locator('#case-section-documents')).toBeFocused();await expect(modal).toBeVisible();await modal.locator('.case-detail-nav').getByRole('button',{name:'Professional fees',exact:true}).click();await expect(page.locator('#case-section-invoices')).toBeFocused();expect(await page.locator('#case-section-hearings .hearing-row').first().textContent()).toContain('2 Jan 2099');expect(errors).toEqual([]);
});

test('eCourts Case QR reviews a CNR before applying it to a New Case draft',async({page},testInfo)=>{
 const setup=await page.request.post(base+'/api/auth/setup',{data:{name:'Daily Test',firmName:'Isolated Chambers',email:'daily@example.test',password}});
 if(setup.status()!==201)expect((await page.request.post(base+'/api/auth/login',{data:{email:'daily@example.test',password}})).status()).toBe(200);
 const client=await(await page.request.post(base+'/api/clients',{data:{name:'QR Test Client'}})).json();
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.setViewportSize({width:390,height:844});
 await page.goto(base+'/advocate');
 await page.locator('.heading-actions [data-action=add]').click();
 await page.getByLabel('Matter title').fill('QR matter');
 await page.getByLabel('Client',{exact:true}).selectOption(client.id);
 await page.getByLabel('Court / tribunal').fill('Demo Court');
 const panel=page.locator('.case-qr'),chooser=panel.getByLabel('Choose QR image');
 const cnr='ABCD120000012026';
 async function upload(text){
  const png=await page.evaluate(async value=>{
   const {default:qr}=await import('/support-qr.mjs');
   return (await qr.toDataURL(value,{scale:6})).split(',')[1];
  },text);
  await chooser.setInputFiles({name:'case-qr.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 }
 await panel.locator('summary').press('Enter');
 await expect(chooser).toBeEnabled();
 await upload('https://example.test/');
 await expect(panel.getByRole('status')).toContainText('does not contain a CNR');
 await upload(cnr);
 await expect(panel.getByLabel('Scanned CNR')).toHaveText(cnr);
 await expect(page.getByLabel('CNR number')).toHaveValue('');
 const use=panel.getByRole('button',{name:'Use CNR',exact:true});
 await expect(use).toBeFocused();
 await page.setViewportSize({width:320,height:844});
 await panel.screenshot({path:testInfo.outputPath('case-qr-review.png')});
 await use.press('Enter');
 await expect(page.getByLabel('CNR number')).toHaveValue(cnr);
 await expect(page.getByLabel('CNR number')).toBeFocused();
 await expect(page.getByLabel('Matter title')).toHaveValue('QR matter');
 await page.getByRole('button',{name:'Save case',exact:true}).click();
 await expect(page.locator('#modal')).toBeHidden();
 const state=await(await page.request.get(base+'/api/state')).json();
 expect(state.cases.find(c=>c.title==='QR matter').cnr).toBe(cnr);
 expect(errors).toEqual([]);
});

test('court lookup applies reviewed fields and saves the court-reported date with the case',async({page},testInfo)=>{
 const setup=await page.request.post(base+'/api/auth/setup',{data:{name:'Daily Test',firmName:'Isolated Chambers',email:'daily@example.test',password}});
 if(setup.status()!==201)expect((await page.request.post(base+'/api/auth/login',{data:{email:'daily@example.test',password}})).status()).toBe(200);
 const client=await(await page.request.post(base+'/api/clients',{data:{name:'Lookup Test Client'}})).json();
 const cnr='ABCD120000022026',lookups=[];
 await page.route('**/api/state',async route=>{
  const response=await route.fetch(),data=await response.json();
  await route.fulfill({response,json:{...data,capabilities:{...data.capabilities,courtLookup:true}}});
 });
 await page.route('**/api/court-lookup',route=>{
  lookups.push(route.request().postDataJSON());
  return route.fulfill({json:{fields:{cnr,title:'Party A v. Party B',petitioner:'Party A',respondent:'Party B',
   court:'Sample District Court',number:'CC/10/2026',stage:'Evidence',courtStage:'Evidence',
   status:'Pending',courtCaseType:'CC',courtHearingDate:'2099-01-04',courtRecordDate:'2026-12-19'}}});
 });
 await page.setViewportSize({width:320,height:900});
 await page.goto(base+'/advocate');await page.locator('.heading-actions [data-action=add]').click();
 const lookup=page.locator('.case-lookup');
 await lookup.locator('summary').press('Enter');
 await expect(lookup.getByRole('button',{name:'Fetch case details'})).toBeEnabled();
 await lookup.getByLabel('CNR for lookup').fill('INVALID');
 await lookup.getByLabel('CNR for lookup').press('Enter');
 await expect(lookup.getByRole('status')).toContainText('16-character CNR');
 const scanner=page.locator('.case-qr').filter({hasText:'Scan eCourts Case QR'});
 await scanner.locator('summary').click();
 const file=scanner.getByLabel('Choose QR image');
 await expect(file).toBeEnabled();
 const png=await page.evaluate(async value=>{
  const {default:qr}=await import('/support-qr.mjs');
  return (await qr.toDataURL(value,{scale:6})).split(',')[1];
 },cnr);
 await file.setInputFiles({name:'case-qr.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await scanner.getByRole('button',{name:'Use CNR',exact:true}).press('Enter');
 await expect(lookup.getByLabel('CNR for lookup')).toHaveValue(cnr);
 expect(lookups).toEqual([]);
 await lookup.getByRole('button',{name:'Fetch case details'}).press('Enter');
 const use=lookup.getByRole('button',{name:'Apply court details'});
 await expect(use).toBeFocused();
 await expect(page.getByLabel('Matter title')).toHaveValue('');
 await expect(lookup).toContainText('2099-01-04');
 for(const theme of ['light','dark','deep','system']){
  await page.evaluate(t=>SynapseTheme.write(t,true),theme);
  for(const width of [320,360,390,412,768,1024,1440]){
   await page.setViewportSize({width,height:900});
   expect(await lookup.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
   if((theme==='light'&&width===320)||(theme==='dark'&&width===390)||(theme==='deep'&&width===1440)){
    await use.evaluate(button=>button.scrollIntoView({block:'center'}));
    const box=await use.boundingBox();
    expect(box.y+box.height).toBeLessThan(850);
    await page.screenshot({path:testInfo.outputPath('court-lookup-'+theme+'-'+width+'.png')});
   }
  }
 }
 await use.press('Enter');
 await expect(page.getByLabel('Client',{exact:true})).toBeFocused();
 await expect(page.getByLabel('Client',{exact:true})).toHaveValue('');
 await expect(page.getByLabel('CNR number')).toHaveValue(cnr);
 await expect(page.getByLabel('Court / tribunal')).toHaveValue('Sample District Court');
 await page.getByLabel('Client',{exact:true}).selectOption(client.id);
 await page.getByRole('button',{name:'Save case',exact:true}).click();
 await expect(page.locator('#modal')).toBeHidden();
 const state=await(await page.request.get(base+'/api/state')).json();
 expect(state.cases.find(c=>c.cnr===cnr)).toMatchObject({clientId:client.id,stage:'Evidence',courtHearingDate:'2099-01-04'});
 expect(lookups).toEqual([{cnr}]);
});

test('simple case form preserves optional fields and case panels keep the selected section after saving',async({page})=>{
 const setup=await page.request.post(base+'/api/auth/setup',{data:{name:'Daily Test',firmName:'Isolated Chambers',email:'daily@example.test',password}});if(setup.status()!==201)expect((await page.request.post(base+'/api/auth/login',{data:{email:'daily@example.test',password}})).status()).toBe(200);
 const client=await(await page.request.post(base+'/api/clients',{data:{name:'Simple Client'}})).json();
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/advocate');await page.locator('.heading-actions [data-action=add]').click();
 await expect(page.locator('#record-form .form-grid>label:visible')).toHaveCount(5);await page.getByLabel('Matter title').fill('Simple preserved matter');await page.getByLabel('Client',{exact:true}).selectOption(client.id);await page.getByLabel('Court / tribunal').fill('Sample Court');await page.locator('.case-more-details>summary').click();await page.getByLabel('Judge',{exact:true}).fill('Preserved Judge');await page.getByLabel('Case summary').fill('Preserved notes');await page.getByLabel('CNR number').fill('BAD');await page.locator('.case-more-details>summary').click();await page.getByRole('button',{name:'Save case',exact:true}).click();await expect(page.getByLabel('CNR number')).toBeVisible();await page.getByLabel('CNR number').fill('');await page.getByRole('button',{name:'Save case',exact:true}).click();await expect(page.locator('#modal')).toBeHidden();
 let state=await(await page.request.get(base+'/api/state')).json();const matter=state.cases.find(c=>c.title==='Simple preserved matter');expect(matter.judge).toBe('Preserved Judge');expect(matter.notes).toBe('Preserved notes');
 await page.locator('[data-action=nav][data-page=cases]:visible').first().click();await page.getByRole('button',{name:'Simple preserved matter',exact:true}).click();await expect(page.locator('.case-panel:visible')).toHaveCount(1);await expect(page.locator('#modal>.detail-grid>div')).toHaveCount(5);await expect(page.getByText('Preserved Judge',{exact:true})).toBeHidden();await page.locator('.case-detail-nav').getByRole('button',{name:'Tasks',exact:true}).click();await expect(page.locator('#case-section-tasks')).toBeFocused();await expect(page.locator('#case-section-hearings')).toBeHidden();
 await page.locator('#case-section-tasks [data-action=add]').click();await page.getByLabel('Task title').fill('Collect missing document');await page.getByRole('button',{name:'Save task',exact:true}).click();await expect(page.locator('#case-panel-tasks')).toBeVisible();await expect(page.locator('#case-panel-tasks')).toContainText('Collect missing document');await page.locator('.case-detail-nav').getByRole('button',{name:'Professional fees',exact:true}).click();await expect(page.locator('#case-section-expenses')).toBeVisible();await page.locator('#modal [data-action=edit][data-kind=cases]').click();await expect(page.getByLabel('Judge',{exact:true})).toHaveValue('Preserved Judge');await expect(page.getByLabel('Case summary')).toHaveValue('Preserved notes');
 await page.screenshot({path:'.publish/chambers-simple-edit.png'});
});
test('work filter, quick tasks, large reference searches and reviewed client updates work together',async({page})=>{
 test.setTimeout(90000);expect((await page.request.post(base+'/api/auth/login',{data:{email:'daily@example.test',password}})).status()).toBe(200);
 const create=async(kind,data)=>{const r=await page.request.post(base+'/api/'+kind,{data});expect(r.status()).toBe(201);return r.json();};
 const state=await(await page.request.get(base+'/api/state')).json(),owner=state.currentUser.id;
 const clients=[];for(let i=0;i<10;i++)clients.push(await create('clients',{name:'Lookup Client '+i,phone:'900000000'+i}));
 const matters=[];for(let i=0;i<10;i++)matters.push(await create('cases',{title:'Lookup Matter '+i,clientId:clients[i%2].id,court:'Sample Court',number:'LOOK-'+i}));
 const matter=matters[0];await create('tasks',{title:'Assigned action',caseId:matter.id,due:'2000-01-01',assigneeId:owner});await create('tasks',{title:'Unassigned action',caseId:matter.id,due:'2000-01-01'});
 const hearing=await create('hearings',{caseId:matter.id,date:'2098-01-01',time:'10:00',purpose:'Arguments',assigneeId:owner});await create('hearings',{caseId:matter.id,date:'2098-01-02',time:'10:00',purpose:'Other appearance'});
 await page.setViewportSize({width:390,height:844});await page.goto(base+'/advocate');await page.getByRole('button',{name:'My work',exact:true}).click();await expect(page.locator('.task-row')).toContainText(['Assigned action']);await expect(page.locator('#view')).not.toContainText('Unassigned action');await expect(page.locator('.hearing-row')).toHaveCount(1);await page.getByRole('button',{name:'All work',exact:true}).click();await expect(page.locator('#view')).toContainText('Unassigned action');
 await page.locator('.heading-actions [data-action=add]').click();await page.getByLabel('Matter title').fill('Search selected client');await page.getByLabel('Court / tribunal').fill('Sample Court');await page.getByLabel('Find client',{exact:true}).fill('9000000009');await page.getByLabel('Client',{exact:true}).selectOption(clients[9].id);await page.getByLabel('Find client',{exact:true}).fill('no such client');await expect(page.locator('.reference-picker [role=status]')).toContainText('No matches');await expect(page.getByLabel('Client',{exact:true})).toHaveValue(clients[9].id);await page.getByRole('button',{name:'Save case',exact:true}).click();await expect(page.locator('#modal')).toBeHidden();
 const saved=await(await page.request.get(base+'/api/state')).json();expect(saved.cases.find(c=>c.title==='Search selected client').clientId).toBe(clients[9].id);
 await page.goto(base+'/advocate#cases');await page.getByRole('button',{name:'Lookup Matter 0',exact:true}).click();await page.locator('.detail-toolbar').getByRole('button',{name:'Add task',exact:true}).click();await expect(page.locator('#record-form .form-grid>label:visible')).toHaveCount(2);await expect(page.locator('input[name=caseId]')).toHaveValue(matter.id);await page.getByLabel('Task title').fill('Quick linked task');await page.getByRole('button',{name:'Save task',exact:true}).click();await expect(page.locator('#case-panel-tasks')).toBeVisible();await expect(page.locator('#case-panel-tasks')).toContainText('Quick linked task');await page.keyboard.press('Escape');
 await page.goto(base+'/advocate#hearings');await page.locator('.heading-actions [data-action=add]').click();await page.getByLabel('Find case',{exact:true}).fill('LOOK-8');const matches=await page.getByLabel('Case',{exact:true}).locator('option').evaluateAll(options=>options.filter(o=>o.value&&!o.hidden).map(o=>o.value));expect(matches).toEqual([matters[8].id]);await page.keyboard.press('Escape');await expect(page.getByLabel('Find case',{exact:true})).toHaveValue('');await page.getByRole('button',{name:'Cancel',exact:true}).click();
 await page.locator('[data-action=adjourn][data-id="'+hearing.id+'"]').click();await page.getByLabel('Outcome / order notes').fill('Arguments heard.');await page.getByLabel('Next hearing date').fill('2098-01-03');await page.getByRole('button',{name:'Save outcome',exact:true}).click();await page.getByRole('button',{name:'Review client update',exact:true}).click();await expect(page.locator('#client-update-text')).toHaveValue(/Arguments heard/);await expect(page.locator('#client-update-text')).toHaveValue(/current diary/);
 await page.context().grantPermissions(['clipboard-read','clipboard-write']);await page.locator('#client-update-text').fill('Reviewed update only');await page.getByRole('button',{name:'Copy update',exact:true}).click();expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe('Reviewed update only');await expect(page.locator('#client-update-status')).toContainText('Update copied');
 await page.evaluate(()=>navigator.clipboard.writeText=async()=>{throw Error('Denied');});await page.getByRole('button',{name:'Copy update',exact:true}).click();await expect(page.locator('#client-update-status')).toContainText('manually');
 for(const theme of ['light','dark','deep']){await page.evaluate(t=>SynapseTheme.write(t,true),theme);for(const width of [320,390,768]){await page.setViewportSize({width,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}}
 await page.screenshot({path:'.publish/chambers-followups-client-update.png'});
});
