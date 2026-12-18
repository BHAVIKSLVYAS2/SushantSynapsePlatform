const {setTheme}=require('../../../tests/browser-theme');
const {test,expect}=require('../../../tests/browser-fixture.js');
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
let child,base,dir;
test.beforeEach(async()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'batchfee-browser-'));child=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'0',DATA_DIR:dir},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{let out='';child.stdout.on('data',c=>{out+=c;const m=out.match(/localhost:(\d+)/);if(m){base='http://127.0.0.1:'+m[1];resolve();}});child.once('error',reject);child.once('exit',code=>reject(Error('Server exited '+code)));});});
test.afterEach(async()=>{if(child?.exitCode===null)await new Promise(resolve=>{child.once('exit',resolve);child.kill();});if(dir)fs.rmSync(dir,{recursive:true,force:true});});
test('Academy passes only the name as a draft in both directions',async({page})=>{
 await page.goto(base+'/academy?mode=fees');
 await page.getByRole('button',{name:'Set up my academy'}).click();
 const dialog=page.locator('#dialog');
 const feesName=dialog.getByLabel('Class / academy name');
 await feesName.fill('Aarohan & Sons');
 await dialog.getByLabel('Owner / teacher name').fill('Meera Shah');
 await dialog.getByLabel('Mobile number',{exact:true}).fill('9876543210');
 await dialog.getByRole('button',{name:'Save',exact:true}).click();
 await expect(dialog).not.toBeVisible();
 await page.getByRole('button',{name:'More',exact:true}).click();
 await page.locator('section').filter({has:page.getByRole('heading',{name:'Academy settings'})}).getByRole('button',{name:/Open/}).click();
 await dialog.getByRole('button',{name:'Use this academy name in Timetable Lite'}).click();
 await expect(page).toHaveURL(base+'/academy?mode=timetable');
 const timetableName=page.getByLabel('Institute name',{exact:true});
 await expect(timetableName).toHaveValue('Aarohan & Sons');
 const savedTimetableName=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('synapse-timetable-lite-v1'))?.institute.name);
 expect(await savedTimetableName()).toBeUndefined();
 await page.getByRole('button',{name:'Discard unsaved changes'}).click();
 await expect(timetableName).toHaveValue('');
 await timetableName.fill('Aarohan Timetable');
 await page.getByRole('button',{name:'Save institute & days'}).click();
 expect(await savedTimetableName()).toBe('Aarohan Timetable');
 await page.getByRole('button',{name:'Use this academy name in BatchFee Lite'}).click();
 await expect(page).toHaveURL(base+'/academy?mode=fees');
 await expect(feesName).toHaveValue('Aarohan Timetable');
 await expect(dialog.getByLabel('Owner / teacher name')).toHaveValue('Meera Shah');
 const savedFeesName=()=>page.evaluate(async()=>(await BatchFeeStorage.read()).profile.name);
 expect(await savedFeesName()).toBe('Aarohan & Sons');
 await dialog.getByRole('button',{name:'Cancel',exact:true}).click();
 await page.reload();
 await expect(page.locator('#academy')).toContainText('Aarohan & Sons');
 await expect(dialog).not.toBeVisible();
});
test('BatchFee opens the new billing month in two tabs and keeps stale edits guarded',async({page,context})=>{
 await page.clock.setFixedTime(new Date('2026-11-15T08:00:00Z'));
 const url=base+'/academy?mode=fees';
 await page.goto(url);
 await expect(page.getByRole('button',{name:'Set up my academy'})).toBeVisible();
 const before=await page.evaluate(async()=>{
  let state=await BatchFeeStorage.read();
  async function save(type,input){
   state=await BatchFeeStorage.command({type,input,revision:state.revision,requestId:crypto.randomUUID()});
  }
  await save('profile',{name:'Rollover Academy',owner:'Meera Shah',mobile:'9876543210',dueDay:5,sessionMonth:4});
  await save('batch',{name:'Maths',fee:1500,frequency:'Monthly',dueDay:5});
  await save('student',{name:'Rahul Patel',mobile:'9876543210',joining:state.today,status:'Active',enrolments:[{batchId:state.batches[0].id}]});
  return state;
 });
 expect(before.fees.map(fee=>fee.period)).toEqual(['2026-11']);
 const second=await context.newPage();
 const december=new Date('2026-12-01T08:00:00Z');
 await page.clock.setFixedTime(december);
 await second.clock.setFixedTime(december);
 await Promise.all([page.goto(url),second.goto(url)]);
 for(const tab of [page,second]){
  await expect(tab.getByRole('button',{name:'Refresh',exact:true})).toBeVisible();
  await expect(tab.getByText('Browser storage unavailable',{exact:true})).toHaveCount(0);
 }
 const after=await page.evaluate(()=>BatchFeeStorage.read());
 expect(after.fees.map(fee=>fee.period)).toEqual(['2026-11','2026-12']);
 expect(after.fees[0].id).toBe(before.fees[0].id);
 expect(after.revision).toBe(before.revision+1);
 await expect(page.evaluate(revision=>BatchFeeStorage.command({
  type:'profile',input:{},revision,requestId:crypto.randomUUID()
 }),before.revision)).rejects.toThrow('Data changed in another tab');
});
test('BatchFee keeps old-batch dues searchable after moving a student and supports custom charges',async({page})=>{
 await page.goto(base+'/academy?mode=fees');await expect(page.getByRole('button',{name:'Set up my academy'})).toBeVisible();
 let s=await page.evaluate(()=>BatchFeeStorage.read());const cmd=async(type,input)=>{s=await page.evaluate(data=>BatchFeeStorage.command({...data,requestId:crypto.randomUUID()}),{type,input,revision:s.revision});};
 await cmd('profile',{name:'Aarohan Academy',owner:'Meera Shah',mobile:'9876543210',dueDay:5,sessionMonth:4});await cmd('batch',{name:'Maths',fee:1500,frequency:'Monthly',dueDay:5});const old=s.batches[0].id;await cmd('batch',{name:'Science',fee:1800,frequency:'Monthly',dueDay:5});const current=s.batches[1].id;
 const input={name:'Rahul Patel',parent:'Amit Patel',mobile:'9876543210',joining:s.today,status:'Active',enrolments:[{batchId:old}]};await cmd('student',input);await cmd('student',{...input,id:s.students[0].id,enrolments:[{batchId:current}]});
 await page.goto(base+'/academy?mode=fees');await page.getByRole('button',{name:'Students',exact:true}).click();
 await page.getByRole('button',{name:/Add student/}).first().click();
 await expect(page.getByLabel('Batch',{exact:true})).toHaveValue('');
 await expect(page.getByLabel('Batch',{exact:true})).toHaveAttribute('required','');
 await page.getByRole('button',{name:'Cancel',exact:true}).click();
 await page.getByRole('button',{name:'Batches',exact:true}).click();await page.locator('article').filter({has:page.getByRole('heading',{name:'Maths',exact:true})}).getByRole('button',{name:'View students'}).click();await expect(page.getByRole('heading',{name:'Maths students'})).toBeVisible();await expect(page.getByRole('heading',{name:'Rahul Patel',exact:true})).toHaveCount(0);await page.getByLabel('Find any student, parent, phone or batch').fill('Amit');await expect(page.getByRole('heading',{name:'Students',exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Rahul Patel',exact:true})).toBeVisible();await page.getByRole('button',{name:'Fees',exact:true}).click();await page.getByLabel('Filter batch',{exact:true}).selectOption(old);await expect(page.locator('#main')).toContainText('₹1,500.00');await expect(page.getByRole('button',{name:'Record payment',exact:true})).toHaveCount(2);
 await page.getByRole('button',{name:'＋ Add a fee',exact:true}).click();await page.getByLabel('Batch',{exact:true}).selectOption(current);await page.getByLabel('Fee description (e.g. 4 yoga classes)').fill('Science materials');await page.getByLabel('Amount ₹',{exact:true}).fill('250');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('#dialog')).not.toBeVisible();await page.getByLabel('Filter batch',{exact:true}).selectOption(current);await expect(page.locator('#main')).toContainText('Science materials');
 await page.getByRole('button',{name:'Students',exact:true}).click();await page.getByRole('button',{name:'Edit',exact:true}).click();await page.getByText('Optional student details',{exact:true}).click();await page.getByLabel('Status',{exact:true}).selectOption('Paused');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('#dialog')).not.toBeVisible();await expect(page.locator('article')).toContainText('Paused');
 await page.getByRole('button',{name:'Refresh',exact:true}).click();await expect(page.locator('article')).toContainText('Rahul Patel');
});
test('BatchFee advance credit, corrections, waiver, import, expenses and printable reports',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(base+'/academy?mode=fees');await expect(page.getByRole('button',{name:'Set up my academy'})).toBeVisible();
 let s=await page.evaluate(()=>BatchFeeStorage.read());const cmd=async(type,input)=>{s=await page.evaluate(data=>BatchFeeStorage.command({...data,requestId:crypto.randomUUID()}),{type,input,revision:s.revision});};
 if(!s.profile)await cmd('profile',{name:'Aarohan Academy',owner:'Meera Shah',mobile:'9876543210',dueDay:5,sessionMonth:4});
 await cmd('batch',{name:'Dance Foundation',fee:'800',frequency:'Monthly',dueDay:5});const b=s.batches.at(-1);
 await cmd('student',{name:'Riya Shah',parent:'Amit Shah',mobile:'9123456780',joining:s.today,status:'Active',enrolments:[{batchId:b.id}]});
 await page.goto(base+'/academy?mode=fees');await page.getByRole('button',{name:'Students',exact:true}).click();const card=page.locator('article').filter({has:page.getByRole('heading',{name:'Riya Shah',exact:true})});await card.getByRole('button',{name:'Record payment',exact:true}).click();await page.getByLabel('Amount received ₹').fill('2400');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('.receipt')).toContainText('Advance at issue: ₹1,600.00');await page.getByRole('button',{name:'×',exact:true}).click();await card.getByRole('button',{name:'View',exact:true}).click();await page.getByRole('button',{name:'Correct entry',exact:true}).click();await page.getByLabel('Reason (required)').fill('Entered against wrong student');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('#dialog')).not.toBeVisible();await expect(page.locator('main')).toContainText('Entered against wrong student');
 await page.getByRole('button',{name:'Fees',exact:true}).click();await page.locator('#student-filter').selectOption(s.students.at(-1).id);await page.getByRole('button',{name:'Waive balance',exact:true}).click();await page.getByLabel('Reason (required)').fill('Scholarship for September');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('#dialog')).not.toBeVisible();await expect(page.getByRole('heading',{name:'Nothing pending here'})).toBeVisible();
await page.getByRole('button',{name:'Students',exact:true}).click();await page.getByRole('button',{name:'Import students',exact:true}).click();const template=page.waitForEvent('download');await page.getByRole('button',{name:'Download CSV template',exact:true}).click();expect((await template).suggestedFilename()).toBe('batchfee-student-template.csv');await page.locator('[name=file]').setInputFiles({name:'students.csv',mimeType:'text/csv',buffer:Buffer.from('Student Name,Parent Name,Mobile,Batch,Monthly Fee,Due Date,Joining Date\nPriya Sharma,Neha Sharma,9988776655,Dance Foundation,700,10,'+s.today)});await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('#dialog')).not.toBeVisible();
 await page.getByRole('button',{name:'More',exact:true}).click();
 await page.locator('.card').filter({has:page.getByRole('heading',{name:'Expenses',exact:true})}).getByRole('button').click();await page.getByRole('button',{name:'＋ Add expense'}).click();await page.getByLabel('Amount ₹',{exact:true}).fill('250');await page.getByLabel('Note',{exact:true}).fill('Studio electricity');await page.getByLabel('Category',{exact:true}).selectOption('Electricity');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('#dialog')).not.toBeVisible();await expect(page.locator('main')).toContainText('Studio electricity');
 await page.getByRole('button',{name:'More',exact:true}).click();await page.locator('.card').filter({has:page.getByRole('heading',{name:'Monthly summary',exact:true})}).getByRole('button').click();const dl=page.waitForEvent('download');await page.getByRole('button',{name:'Students CSV',exact:true}).click();expect((await dl).suggestedFilename()).toBe('students.csv');await page.emulateMedia({media:'print'});await page.pdf({path:'test-results/batchfee-report.pdf',format:'A4',printBackground:true});await page.emulateMedia({media:'screen'});expect(errors).toEqual([]);
});
test('BatchFee free mobile setup, student payment, receipt, reminders, and CSV',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());await page.setViewportSize({width:390,height:844});
 await page.goto(base+'/academy?mode=fees');expect((await page.request.get(base+'/api/batchfee-lite')).status()).toBe(410);await page.getByRole('button',{name:'Set up my academy'}).click();
 await page.getByLabel('Class / academy name').fill('Aarohan Academy');await page.getByLabel('Owner / teacher name').fill('Meera Shah');await page.getByLabel('Mobile number',{exact:true}).fill('9876543210');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('#dialog')).not.toBeVisible();
 await page.getByRole('button',{name:'Add your first batch',exact:true}).click();await page.getByLabel('Batch name',{exact:true}).fill('Class 10 Maths');await page.getByLabel('Course / subject').fill('Mathematics');await page.getByLabel('Days (e.g. Mon, Wed, Fri)').fill('Mon, Wed, Fri');await page.getByLabel('Default fee ₹').fill('1500');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('#dialog')).not.toBeVisible();
 await page.getByRole('button',{name:'Enrol your first student',exact:true}).click();await expect(page.getByLabel('Batch',{exact:true}).locator('option:checked')).toHaveText('Class 10 Maths');await page.getByLabel('Student name',{exact:true}).fill('Rahul Patel');await page.getByLabel('Parent / guardian',{exact:true}).fill('Amit Patel');await page.getByLabel('Primary mobile').fill('9876543210');await page.getByText('Optional student details',{exact:true}).click();await page.getByLabel('Family key').fill('Patel family');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('#dialog')).not.toBeVisible();await page.getByRole('button',{name:'Batches',exact:true}).click();await expect(page.locator('main')).toContainText('Batches in Aarohan Academy.');await page.getByRole('button',{name:'View students',exact:true}).click();await expect(page.getByRole('heading',{name:'Class 10 Maths students'})).toBeVisible();await expect(page.getByRole('heading',{name:'Rahul Patel'})).toBeVisible();
 await page.getByRole('button',{name:'Record payment',exact:true}).click();await page.getByLabel('Amount received ₹').fill('1000');await page.getByLabel('Payment mode',{exact:true}).selectOption('UPI');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.getByRole('heading',{name:'Payment receipt',exact:true})).toBeVisible();await expect(page.locator('.receipt')).toContainText('BF-000001');await expect(page.locator('.receipt')).toContainText('₹500.00');
 const receiptDownload=page.waitForEvent('download');await page.getByRole('button',{name:'Download text receipt',exact:true}).click();expect((await receiptDownload).suggestedFilename()).toContain('receipt-');await page.getByRole('button',{name:'×',exact:true}).click();
 await page.getByRole('button',{name:'View',exact:true}).click();await expect(page.locator('table')).toContainText(['Partially Paid']);await page.getByRole('button',{name:'WhatsApp reminder',exact:true}).click();await page.getByRole('button',{name:'Prepare WhatsApp drafts'}).click();await expect(page.getByRole('link',{name:'Send on WhatsApp'})).toHaveAttribute('href',/wa.me\/919876543210/);await expect(page.locator('#dialog')).toContainText('₹500.00');await page.getByRole('button',{name:'×',exact:true}).click();
 await page.getByRole('button',{name:'Home',exact:true}).click();for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:1000});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}await page.screenshot({path:'test-results/batchfee-desktop.png',fullPage:true});await page.setViewportSize({width:390,height:844});await setTheme(page,'dark');await page.screenshot({path:'test-results/batchfee-mobile.png',fullPage:true});
 await page.getByRole('button',{name:'More',exact:true}).click();await expect(page.locator('[data-action=backup], [data-action=restore]')).toHaveCount(0);
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');expect(errors).toEqual([]);
});
