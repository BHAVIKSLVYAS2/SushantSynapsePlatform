const {test,expect}=require('../../../tests/browser-fixture.js');
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
let child,base,dir;
const PLAN_KEY='synapse-focus-plan-v1',DURATION_KEY='synapse-focus-duration-v1';
async function freezeClock(page){
 const start = new Date('2026-12-09T09:00:00+05:30');
 await page.clock.install({time:start});
 await page.clock.pauseAt(new Date(start.getTime()+60_000));
}
const lane=(page,priority)=>page.locator('.priority-lane[data-priority="'+priority+'"]');
const taskRow=(page,title,scope='#task-list')=>page.locator(scope+' .task-row').filter({has:page.getByText(title,{exact:true})});
async function chooseDay(page,date){await page.locator('#plan-date').fill(date);await page.locator('#plan-date').dispatchEvent('change');}
async function addTask(page,title,priority='Normal',minutes=25){const form=page.locator('#task-form');await form.locator('input[name=title]').fill(title);await form.locator('select[name=priority]').selectOption(priority);await form.locator('input[name=minutes]').fill(String(minutes));await form.locator('button[type=submit]').click();await expect(taskRow(page,title)).toHaveCount(1);}
async function savedPlan(page){return page.evaluate(key=>JSON.parse(localStorage.getItem(key)),PLAN_KEY);}
async function openEditor(page,title,scope='#task-list'){await taskRow(page,title,scope).locator('button').filter({hasText:/^Edit$/}).click();await expect(page.locator('#task-dialog')).toBeVisible();}

test('touch dragging moves a mobile card into another priority',async({browser})=>{
 const context=await require('../../../tests/browser-fixture.js').acknowledgedContext(browser,{hasTouch:true,isMobile:true,viewport:{width:390,height:1100}});
 try{
  const page=await context.newPage();await page.goto(base+'/focus');await addTask(page,'Touch card');
  await taskRow(page,'Touch card').scrollIntoViewIfNeeded();
  const handle=await taskRow(page,'Touch card').locator('.drag-handle').boundingBox(),destination=await lane(page,'High').locator('.priority-list').boundingBox();
  expect(handle).not.toBeNull();expect(destination).not.toBeNull();
  const start={x:handle.x+handle.width/2,y:handle.y+handle.height/2},end={x:destination.x+destination.width/2,y:destination.y+destination.height/2};
  expect(end.y).toBeGreaterThan(72);expect(end.y).toBeLessThan(1100);
  const session=await context.newCDPSession(page);
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...start,id:1}]});
  for(let step=1;step<=8;step++)await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+(end.x-start.x)*step/8,y:start.y+(end.y-start.y)*step/8,id:1}]});
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect(lane(page,'High').locator('.task-title')).toHaveText(['Touch card']);await expect(lane(page,'Normal').locator('.task-row')).toHaveCount(0);await page.reload();await expect(lane(page,'High').locator('.task-title')).toHaveText(['Touch card']);
 }finally{await context.close();}
});

test('Escape cancels a card drag without changing the saved plan',async({page})=>{
 await page.setViewportSize({width:1440,height:1100});await page.goto(base+'/focus');await addTask(page,'Keep position');const original=await savedPlan(page);
 const handle=await taskRow(page,'Keep position').locator('.drag-handle').boundingBox(),destination=await lane(page,'High').locator('.priority-list').boundingBox();
 await page.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2);await page.mouse.down();await page.mouse.move(destination.x+destination.width/2,destination.y+destination.height/2,{steps:8});
 await expect(page.locator('.drag-preview')).toBeVisible();await page.keyboard.press('Escape');await page.mouse.up();await expect(page.locator('.drag-preview')).toHaveCount(0);await expect(lane(page,'Normal').locator('.task-title')).toHaveText(['Keep position']);await expect(page.locator('#task-status')).toContainText('Move cancelled');expect(await savedPlan(page)).toEqual(original);
});

test.beforeAll(async()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'synapse-focus-'));child=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'0',DATA_DIR:dir},stdio:['ignore','pipe','pipe'],windowsHide:true});await new Promise((resolve,reject)=>{let out='';const timer=setTimeout(()=>reject(Error('Startup timed out')),15000);child.stdout.on('data',chunk=>{out+=chunk;const match=out.match(/localhost:(\d+)/);if(match){base='http://127.0.0.1:'+match[1];clearTimeout(timer);resolve();}});child.once('error',reject);});});
test.afterAll(async()=>{if(child?.exitCode===null)await new Promise(resolve=>{child.once('exit',resolve);child.kill();});if(dir)fs.rmSync(dir,{recursive:true,force:true});});

test('focus timer pauses, resumes and completes after elapsed background time',async({page})=>{
 await freezeClock(page);
 await page.setViewportSize({width:320,height:850});await page.goto(base+'/focus');await expect(page.locator('#timer')).toHaveText('25:00');await expect(page.locator('#startBtn')).toHaveText('Start');
 await page.locator('#startBtn').click();await expect(page.locator('#startBtn')).toHaveText('Pause');await page.clock.fastForward(60000);await expect(page.locator('#timer')).toHaveText('24:00');await page.getByRole('button',{name:'Pause',exact:true}).click();await page.clock.fastForward(120000);await expect(page.locator('#timer')).toHaveText('24:00');
 await page.locator('#startBtn').click();await page.clock.fastForward(24*60000);await expect(page.locator('#timer')).toHaveText('00:00');await expect(page.locator('#focus-status')).toContainText('Focus session complete!');await expect(page.locator('#startBtn')).toHaveText('Start');await page.locator('#startBtn').click();await expect(page.locator('#timer')).toHaveText('25:00');await page.clock.fastForward(1000);await page.locator('#resetBtn').click();await expect(page.locator('#timer')).toHaveText('25:00');await page.clock.fastForward(60000);await expect(page.locator('#timer')).toHaveText('25:00');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('focus timer keeps running or paused state across refresh and clears it on reset',async({page})=>{
 await freezeClock(page);
 await page.goto(base+'/focus');
 await page.locator('#startBtn').press('Enter');
 await page.clock.fastForward(60000);
 await page.reload();
 await expect(page.locator('#timer')).toHaveText('24:00');
 await expect(page.locator('#focus-status')).toHaveText('Focus session restored.');
 await page.locator('#startBtn').click();
 await page.clock.fastForward(60000);
 await page.reload();
 await expect(page.locator('#startBtn')).toHaveText('Resume');
 await expect(page.locator('#timer')).toHaveText('24:00');
 await page.locator('#startBtn').click();
 await page.clock.fastForward(24*60000);
 await expect(page.locator('#timer')).toHaveText('00:00');
 await page.reload();
 await expect(page.locator('#timer')).toHaveText('25:00');
 await page.locator('#startBtn').click();
 await page.locator('#resetBtn').click();
 await page.reload();
 await expect(page.locator('#startBtn')).toHaveText('Start');
});

test('preset and bounded custom durations persist while invalid values keep the chosen duration',async({page})=>{
 await page.goto(base+'/focus');for(const minutes of [15,25,50]){const button=page.locator('[data-focus-minutes="'+minutes+'"]');await button.click();await expect(page.locator('#timer')).toHaveText(minutes+':00');await expect(button).toHaveAttribute('aria-pressed','true');}await page.reload();await expect(page.locator('#timer')).toHaveText('50:00');await page.locator('[data-focus-minutes="custom"]').click();await expect(page.locator('#custom-duration')).toBeVisible();
 for(const value of ['4','121','5.5','']){await page.locator('#custom-minutes').fill(value);await page.locator('#startBtn').click();await expect(page.locator('#custom-minutes')).toHaveAttribute('aria-invalid','true');await expect(page.locator('#focus-status')).toContainText('whole number of minutes from 5 to 120');await expect(page.locator('#timer')).toHaveText('50:00');expect(await page.evaluate(key=>localStorage.getItem(key),DURATION_KEY)).toBe('50');}
 for(const minutes of [5,120]){await page.locator('#custom-minutes').fill(String(minutes));await page.locator('#startBtn').click();await expect(page.locator('#timer')).toHaveText(String(minutes).padStart(2,'0')+':00');await expect(page.locator('#custom-minutes')).not.toHaveAttribute('aria-invalid','true');await page.locator('#resetBtn').click();}await page.locator('#custom-minutes').fill('42');await page.locator('#custom-minutes').press('Enter');await expect(page.locator('#timer')).toHaveText('42:00');await page.reload();await expect(page.locator('#timer')).toHaveText('42:00');await expect(page.locator('#custom-minutes')).toHaveValue('42');await expect(page.locator('[data-focus-minutes="custom"]')).toHaveAttribute('aria-pressed','true');
});

test('duration controls stay locked while running and paused, then reset or completion unlocks them',async({page})=>{
 await freezeClock(page);await page.goto(base+'/focus');await page.locator('[data-focus-minutes="custom"]').click();await page.locator('#custom-minutes').fill('5');await page.locator('#startBtn').click();for(const selector of ['[data-focus-minutes="15"]','[data-focus-minutes="25"]','[data-focus-minutes="50"]','[data-focus-minutes="custom"]','#custom-minutes'])await expect(page.locator(selector)).toBeDisabled();await page.clock.fastForward(60000);await page.getByRole('button',{name:'Pause',exact:true}).click();await page.clock.fastForward(60000);await expect(page.locator('#timer')).toHaveText('04:00');await expect(page.locator('#duration-controls')).toHaveAttribute('disabled','');await page.locator('#resetBtn').click();await expect(page.locator('#timer')).toHaveText('05:00');await expect(page.locator('#duration-controls')).not.toHaveAttribute('disabled','');await expect(page.locator('#custom-minutes')).toBeEnabled();await page.locator('#startBtn').click();await page.clock.fastForward(5*60000);await expect(page.locator('#timer')).toHaveText('00:00');await expect(page.locator('#duration-controls')).not.toHaveAttribute('disabled','');await expect(page.locator('#focus-status')).toContainText('Focus session complete!');
});

test('invalid duration preferences and blocked storage leave a working timer',async({page})=>{
 await page.addInitScript(key=>localStorage.setItem(key,'121'),DURATION_KEY);await freezeClock(page);await page.goto(base+'/focus');await expect(page.locator('#timer')).toHaveText('25:00');await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('Quota exceeded','QuotaExceededError');};});await page.locator('[data-focus-minutes="15"]').click();await expect(page.locator('#timer')).toHaveText('15:00');await expect(page.locator('#focus-status')).toContainText('duration could not be saved');await page.locator('#startBtn').click();await page.clock.fastForward(15*60000);await expect(page.locator('#timer')).toHaveText('00:00');await expect(page.locator('#duration-controls')).toBeEnabled();
});

test('browser tasks work without login, persist, isolate profiles and carry forward',async({page,browser},testInfo)=>{
 const errors=[],taskRequests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/api/focus'))taskRequests.push(r.url());});await page.goto(base+'/focus');await expect(page.locator('#task-form')).toBeVisible();await expect(page.locator('#empty-list')).toBeVisible();await expect(page.locator('#day-overview')).toBeHidden();await expect(page.locator('#board-help')).toBeHidden();await expect(page.locator('#task-list')).toBeHidden();await chooseDay(page,'2026-10-10');await addTask(page,'Prepare client proposal','High');await page.reload();await chooseDay(page,'2026-10-11');await expect(page.locator('#carry-list')).toContainText('Prepare client proposal');await page.getByRole('button',{name:'Bring to this day',exact:true}).click();await expect(page.locator('#task-list')).toContainText('Prepare client proposal');await expect(page.locator('#day-overview')).toBeVisible();await expect(page.locator('#board-help')).toBeVisible();await page.getByRole('button',{name:'Start focusing',exact:true}).click();await expect(page.locator('#current-task')).toContainText('Prepare client proposal');await page.getByRole('checkbox',{name:'Complete Prepare client proposal',exact:true}).check();await expect(page.locator('#summary')).toContainText('1 of 1 complete');await expect(page.locator('#task-status')).toHaveText('Saved in this browser.');await expect(page.locator('#completed-list')).toContainText('Prepare client proposal');await expect(page.locator('#task-list .task-row')).toHaveCount(0);
 const other=await require('../../../tests/browser-fixture.js').acknowledgedContext(browser);try{const otherPage=await other.newPage();await otherPage.goto(base+'/focus');await expect(otherPage.locator('#task-form')).toBeVisible();await expect(otherPage.locator('#task-list .task-row')).toHaveCount(0);await expect(otherPage.locator('#completed-list .task-row')).toHaveCount(0);}finally{await other.close();}const tab=await page.context().newPage();await tab.goto(base+'/focus');await chooseDay(tab,'2026-10-11');await expect(tab.locator('#completed-list')).toContainText('Prepare client proposal');await tab.getByRole('checkbox',{name:'Complete Prepare client proposal',exact:true}).uncheck();await expect(page.locator('#task-list')).toContainText('Prepare client proposal');await page.getByRole('checkbox',{name:'Complete Prepare client proposal',exact:true}).check();await expect(tab.locator('#completed-list')).toContainText('Prepare client proposal');await tab.close();expect(taskRequests).toEqual([]);
 await addTask(page,'Plan next hearing','High',45);await addTask(page,'Review the brief','Normal',60);await addTask(page,'Sort notes','Low',10);for(const theme of ['light','dark']){await page.evaluate(theme=>window.SynapseTheme.write(theme),theme);await expect(page.locator('html')).toHaveAttribute('data-theme',theme);for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:950});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}await page.screenshot({path:testInfo.outputPath('focus-board-'+theme+'.png'),fullPage:true});}await page.getByRole('link',{name:/Visit Take a Break/}).click();await expect(page.locator('.break-card')).toHaveCount(7);expect(errors).toEqual([]);
});

test('dragging cards changes priority and in-lane order and survives refresh',async({page})=>{
 await page.setViewportSize({width:1440,height:1100});await page.goto(base+'/focus');await addTask(page,'First card');await addTask(page,'Second card');await addTask(page,'Third card');await taskRow(page,'Third card').locator('.drag-handle').dragTo(lane(page,'High').locator('.priority-list'));await expect(lane(page,'High')).toContainText('Third card');await expect(lane(page,'Normal').locator('.task-title')).toHaveText(['First card','Second card']);await taskRow(page,'Second card').locator('.drag-handle').dragTo(taskRow(page,'First card'),{targetPosition:{x:80,y:8}});await expect(lane(page,'Normal').locator('.task-title')).toHaveText(['Second card','First card']);await expect(page.locator('#task-status')).toHaveText('Moved Second card to Normal priority.');await page.reload();await expect(lane(page,'High').locator('.task-title')).toHaveText(['Third card']);await expect(lane(page,'Normal').locator('.task-title')).toHaveText(['Second card','First card']);const plan=await savedPlan(page);expect(plan.tasks.find(t=>t.title==='Third card').priority).toBe('High');expect(plan.tasks.find(t=>t.title==='Second card').order).toBeLessThan(plan.tasks.find(t=>t.title==='First card').order);
});

test('priority selection and move buttons provide mobile and keyboard alternatives to dragging',async({page})=>{
 await page.setViewportSize({width:390,height:900});await page.goto(base+'/focus');await addTask(page,'Write summary');await addTask(page,'Read material');await addTask(page,'File notes');const moveUp=page.getByRole('button',{name:'Move up File notes',exact:true});await moveUp.focus();await page.keyboard.press('Enter');await expect(lane(page,'Normal').locator('.task-title')).toHaveText(['Write summary','File notes','Read material']);const moveDown=page.getByRole('button',{name:'Move down Write summary',exact:true});await moveDown.focus();await page.keyboard.press('Space');await expect(lane(page,'Normal').locator('.task-title')).toHaveText(['File notes','Write summary','Read material']);await page.getByLabel('Priority for Write summary',{exact:true}).selectOption('High');await expect(lane(page,'High').locator('.task-title')).toHaveText(['Write summary']);await page.reload();await expect(lane(page,'High').locator('.task-title')).toHaveText(['Write summary']);await expect(lane(page,'Normal').locator('.task-title')).toHaveText(['File notes','Read material']);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('task editor cancels safely and preserves task identity and completion when changing details or date',async({page})=>{
 await page.setViewportSize({width:390,height:900});await page.goto(base+'/focus');await chooseDay(page,'2026-10-12');await addTask(page,'Original task','Normal',25);const original=(await savedPlan(page)).tasks[0];await openEditor(page,'Original task');await page.locator('#edit-task-form input[name=title]').fill('Discarded change');await page.getByRole('button',{name:'Cancel',exact:true}).click();await expect(page.locator('#task-dialog')).not.toBeVisible();await expect(taskRow(page,'Original task').locator('[data-task-action=edit]')).toBeFocused();await expect(taskRow(page,'Original task')).toHaveCount(1);expect((await savedPlan(page)).tasks[0]).toEqual(original);await openEditor(page,'Original task');const edit=page.locator('#edit-task-form');await edit.locator('[name=title]').fill('Updated task');await edit.locator('[name=priority]').selectOption('High');await edit.locator('[name=minutes]').fill('45');await page.getByRole('button',{name:'Save changes',exact:true}).click();await expect(page.locator('#task-dialog')).not.toBeVisible();await expect(lane(page,'High')).toContainText('Updated task');await expect(taskRow(page,'Updated task')).toContainText('45 min');await page.getByRole('checkbox',{name:'Complete Updated task',exact:true}).check();await openEditor(page,'Updated task','#completed-list');await edit.locator('[name=title]').fill('Finished task');await edit.locator('[name=date]').fill('2026-10-13');await page.getByRole('button',{name:'Save changes',exact:true}).click();await expect(page.locator('#completed-list .task-row')).toHaveCount(0);await expect(page.locator('#plan-date')).toBeFocused();await chooseDay(page,'2026-10-13');await expect(page.getByRole('checkbox',{name:'Complete Finished task',exact:true})).toBeChecked();const changed=(await savedPlan(page)).tasks[0];expect(changed.id).toBe(original.id);expect(changed.createdAt).toBe(original.createdAt);expect(changed).toMatchObject({title:'Finished task',priority:'High',minutes:45,date:'2026-10-13',done:true});await page.reload();await chooseDay(page,'2026-10-13');await expect(page.locator('#completed-list')).toContainText('Finished task');
});

test('legacy tasks load in creation order and malformed ordering metadata is kept without accepting writes',async({page})=>{
 await page.goto(base+'/focus');const date=await page.locator('#plan-date').inputValue();const legacy={revision:3,tasks:[{id:'later',title:'Later legacy task',date,priority:'Normal',minutes:25,done:false,createdAt:'2026-10-12T08:00:00.000Z'},{id:'earlier',title:'Earlier legacy task',date,priority:'Normal',minutes:15,done:false,createdAt:'2026-10-12T07:00:00.000Z'}]};await page.evaluate(({key,plan})=>localStorage.setItem(key,JSON.stringify(plan)),{key:PLAN_KEY,plan:legacy});await page.reload();await expect(lane(page,'Normal').locator('.task-title')).toHaveText(['Earlier legacy task','Later legacy task']);await page.getByRole('button',{name:'Move up Later legacy task',exact:true}).click();await expect(lane(page,'Normal').locator('.task-title')).toHaveText(['Later legacy task','Earlier legacy task']);const corrupt={...legacy,tasks:legacy.tasks.map(t=>({...t,order:-1}))};await page.evaluate(({key,plan})=>localStorage.setItem(key,JSON.stringify(plan)),{key:PLAN_KEY,plan:corrupt});await page.reload();await expect(page.locator('#task-status')).toContainText('saved data has been kept');await expect(page.locator('#task-form button[type=submit]')).toBeDisabled();expect(await savedPlan(page)).toEqual(corrupt);
});

test('blocked storage rejects additions and priority changes without losing saved tasks or selection',async({page})=>{
 await page.goto(base+'/focus');await addTask(page,'First saved task');await page.getByRole('button',{name:'Start focusing',exact:true}).click();await expect(page.locator('#current-task')).toContainText('First saved task');const original=await savedPlan(page);await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('Quota exceeded','QuotaExceededError');};});await page.getByLabel('Priority for First saved task',{exact:true}).selectOption('High');await expect(page.locator('#task-status')).toContainText('Unable to save');await expect(lane(page,'Normal')).toContainText('First saved task');await expect(lane(page,'High').locator('.task-row')).toHaveCount(0);await expect(page.locator('#current-task')).toContainText('First saved task');expect(await savedPlan(page)).toEqual(original);await page.locator('#task-form input[name=title]').fill('Unsaved task');await page.locator('#task-form button[type=submit]').click();await expect(page.locator('#task-status')).toContainText('Unable to save');await expect(page.locator('#task-list .task-row')).toHaveCount(1);await page.reload();await expect(page.locator('#task-list')).toContainText('First saved task');await expect(page.locator('#task-list')).not.toContainText('Unsaved task');
});
