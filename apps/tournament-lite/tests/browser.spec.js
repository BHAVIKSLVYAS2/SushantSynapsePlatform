const {test,expect}=require('../../../tests/browser-fixture.js');
const {setTheme}=require('../../../tests/browser-theme');
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
let child,base,dir;
test.beforeEach(async()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'tournament-free-'));child=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'0',DATA_DIR:dir},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{let out='';child.stdout.on('data',c=>{out+=c;const m=out.match(/localhost:(\d+)/);if(m){base='http://127.0.0.1:'+m[1];resolve();}});child.once('error',reject);child.once('exit',code=>reject(Error('Server exited '+code)));});});
test.afterEach(async()=>{if(child?.exitCode===null)await new Promise(resolve=>{child.once('exit',resolve);child.kill();});if(dir)fs.rmSync(dir,{recursive:true,force:true});});
async function create(page,name='Free Cup',sport='Badminton',format='Knockout'){
 await page.goto(base+'/tournament-lite');await page.getByRole('button',{name:'+ Create Tournament'}).click();await page.getByLabel('Tournament name',{exact:true}).fill(name);await page.getByLabel('Sport',{exact:true}).selectOption(sport);await page.getByLabel('Format',{exact:true}).selectOption(format);await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();
}
test('No-login mobile tournament scores, persists, corrects results and downloads',async({page,browser})=>{
 const errors=[],calls=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/api/tournament-lite'))calls.push(r.url());});await page.setViewportSize({width:390,height:844});await create(page);
 await page.getByRole('button',{name:'Add / edit participants'}).click();await page.getByLabel('Participant entries').fill('Aarav | | 1\nMeera | | 2\nKabir | | 3');await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByRole('button',{name:'Fixtures',exact:true}).click();await page.getByRole('button',{name:'Generate Fixtures',exact:true}).click();await expect(page.locator('#content')).toContainText('Automatic BYE');
 for(let i=0;i<2;i++){await page.getByRole('button',{name:'Enter result',exact:true}).first().click();for(const n of [1,2]){await page.getByLabel('Game '+n+' first score').fill('21');await page.getByLabel('Game '+n+' second score').fill('8');}await page.getByRole('button',{name:'Save',exact:true}).click();}
 await expect(page.locator('.champion')).toContainText('Aarav');const winner=page.waitForEvent('download');await page.getByRole('button',{name:/Download winner card/}).click();expect((await winner).suggestedFilename()).toBe('tournament-champion.png');
 const backup=page.waitForEvent('download');await page.getByRole('button',{name:'Download backup',exact:true}).click();const file=await (await backup).path();expect(JSON.parse(fs.readFileSync(file,'utf8')).events[0].data.name).toBe('Free Cup');
 await setTheme(page,'dark');await page.reload();await expect(page.locator('.champion')).toContainText('Aarav');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.getByRole('button',{name:'Correct result',exact:true}).first().click();for(const n of [1,2]){await page.getByLabel('Game '+n+' first score').fill('8');await page.getByLabel('Game '+n+' second score').fill('21');}await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('.champion')).toHaveCount(0);
 await page.getByRole('button',{name:'Bracket',exact:true}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'.publish/tournament-free-mobile.png',fullPage:true});expect(calls).toEqual([]);expect(errors).toEqual([]);
 const context=await require('../../../tests/browser-fixture').acknowledgedContext(browser);try{const other=await context.newPage();await other.goto(base+'/tournament-lite');await expect(other.getByRole('heading',{name:'Free Cup',exact:true})).toHaveCount(0);}finally{await context.close();}
});
test('Chess scheduling, standings, details validation and persistence without an account',async({page})=>{
 await create(page,'Chess Cup','Chess','League / Round Robin');await page.getByRole('button',{name:'Edit details',exact:true}).click();await page.getByLabel('Start date').fill('2026-10-03');await page.getByLabel('End date').fill('2026-10-02');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.getByRole('alert')).toContainText('End date');await page.getByLabel('End date').fill('2026-10-04');await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Add / edit participants'}).click();await page.getByLabel('Participant entries').fill('Anaya\nRohan');await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByRole('button',{name:'Fixtures',exact:true}).click();await page.getByRole('button',{name:'Generate Fixtures',exact:true}).click();await page.getByRole('button',{name:'Schedule / status',exact:true}).click();await page.getByLabel('Date and time').fill('2026-10-03T10:30');await page.getByLabel('Court / table / ground').fill('Table 2');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('#content')).toContainText('Table 2');await page.getByRole('button',{name:'Enter result',exact:true}).click();await page.getByLabel('Chess result').selectOption('draw');await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByRole('button',{name:'Standings',exact:true}).click();await expect(page.locator('tbody tr')).toHaveCount(2);await expect(page.locator('tbody tr').first()).toContainText('0.5');await page.reload();await expect(page.locator('tbody tr')).toHaveCount(2);
});
test('Storage failures and stale tabs do not silently lose saved tournaments',async({page,context})=>{
 await create(page);const other=await context.newPage();await other.goto(base+'/tournament-lite');await other.getByRole('button',{name:/Open tournament/}).click();
 await page.getByRole('button',{name:'Edit details',exact:true}).click();await page.getByLabel('Tournament name',{exact:true}).fill('Renamed');await page.getByRole('button',{name:'Save',exact:true}).click();
 await other.getByRole('button',{name:'Edit details',exact:true}).click();await other.getByLabel('Tournament name',{exact:true}).fill('Stale');await other.getByRole('button',{name:'Save',exact:true}).click();await expect(other.getByRole('alert')).toContainText('another tab');await other.close();
 await page.evaluate(()=>{Storage.prototype.setItem=function(){throw Error('quota');};});await page.getByRole('button',{name:'Edit details',exact:true}).click();await page.getByLabel('Tournament name',{exact:true}).fill('Unsaved');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.getByRole('alert')).toContainText('Could not save');await page.reload();await expect(page.getByRole('heading',{name:'Renamed',exact:true})).toBeVisible();
});
test('Public home placement and retired server routes',async({page})=>{
 await page.goto(base);const card=page.locator('article[data-app-id="tournament-lite"]');await expect(card).toHaveCount(1);await expect(card.locator('.public-app')).toHaveAttribute('href','/tournament-lite');await expect(card).not.toHaveClass(/workspace-card/);
 for(const route of ['','/old','/public/old','/organisations/old']){const r=await page.request.get(base+'/api/tournament-lite'+route);expect(r.status()).toBe(410);}expect((await page.request.post(base+'/api/tournament-lite',{data:{}})).status()).toBe(410);
 await page.goto(base+'/tournament-lite?share=old');await expect(page.getByRole('button',{name:'+ Create Tournament'})).toBeVisible();await expect(page.getByRole('button',{name:'Share tournament',exact:true})).toHaveCount(0);
});
test('Corrupt browser data is kept intact with a recovery message',async({page})=>{
 await page.goto(base+'/tournament-lite');await page.evaluate(()=>localStorage.setItem(TournamentLocal.key,'corrupt'));await page.reload();await expect(page.getByRole('heading',{name:'Tournaments could not be loaded'})).toBeVisible();expect(await page.evaluate(()=>localStorage.getItem(TournamentLocal.key))).toBe('corrupt');await expect(page.getByRole('button',{name:'Try again'})).toBeVisible();
});
test('Backup restores into an empty browser and can be continued',async({page,browser})=>{
 await create(page,'Recovery Cup');
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:'Download backup',exact:true}).click();
 const backup=await (await download).path();
 const context=await require('../../../tests/browser-fixture').acknowledgedContext(browser);
 try{
  const restored=await context.newPage();
  await restored.goto(base+'/tournament-lite');
  const restore=restored.getByRole('button',{name:'Restore backup',exact:true});
  const picker=restored.waitForEvent('filechooser');
  await restore.click();
  await (await picker).setFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await expect(restored.locator('#notice')).toContainText('valid Tournament Lite backup');
  await restored.locator('#restore-file').setInputFiles(backup);
  await expect(restored.locator('#notice')).toContainText('Tournament backup restored');
  await expect(restore).toHaveCount(0);
  await restored.reload();
  await restored.getByRole('button',{name:'Continue Recovery Cup',exact:true}).click();
  await expect(restored.getByRole('heading',{name:'Recovery Cup',exact:true})).toBeVisible();
 }finally{await context.close();}
});
