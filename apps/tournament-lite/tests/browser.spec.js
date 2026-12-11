const {test,expect}=require('../../../tests/browser-fixture.js');
const {setTheme}=require('../../../tests/browser-theme');
const {spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
let child,base,dir;
test.beforeEach(async()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'tournament-free-'));child=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'0',DATA_DIR:dir},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{let out='';child.stdout.on('data',c=>{out+=c;const m=out.match(/localhost:(\d+)/);if(m){base='http://127.0.0.1:'+m[1];resolve();}});child.once('error',reject);child.once('exit',code=>reject(Error('Server exited '+code)));});});
test.afterEach(async()=>{if(child?.exitCode===null)await new Promise(resolve=>{child.once('exit',resolve);child.kill();});if(dir)fs.rmSync(dir,{recursive:true,force:true});});
async function create(page,name='Free Cup',sport='Badminton',format='Knockout'){
 await page.goto(base+'/tournament-lite');await page.getByRole('button',{name:'+ Create Tournament'}).click();await page.getByLabel('Tournament name',{exact:true}).fill(name);await page.getByLabel('Sport',{exact:true}).selectOption(sport);await page.getByLabel('Format',{exact:true}).selectOption(format);await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();
}
test('home status cards filter tournaments and keep keyboard focus',async({page},testInfo)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await create(page);await page.getByRole('button',{name:/All tournaments/}).click();
 const upcoming=page.getByRole('button',{name:/Upcoming tournaments/});
 const completed=page.getByRole('button',{name:/Completed tournaments/});
 await completed.press('Enter');await expect(completed).toBeFocused();
 await expect(page.locator('#home-filter-empty')).toHaveText('No completed tournaments.');
 await expect(page.getByRole('heading',{name:'Free Cup',exact:true})).toBeHidden();
 await upcoming.press('Enter');await expect(upcoming).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('heading',{name:'Free Cup',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'View all',exact:true}).click();
 await expect(upcoming).toHaveAttribute('aria-pressed','false');
 for(const theme of ['light','dark','deep'])for(const width of [320,360,390,412,768,1024,1440]){
  await page.setViewportSize({width,height:900});await setTheme(page,theme);
  const settings=page.locator('.platform-settings[open] > summary');if(await settings.count())await settings.click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${theme} ${width}`).toBe(true);
  if(width===390||width===1440){await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:testInfo.outputPath(`${theme}-${width}.png`)});}
 }
 expect(errors).toEqual([]);
});
test('No-login mobile tournament scores, persists, corrects results and downloads',async({page,browser})=>{
 const errors=[],calls=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/api/tournament-lite'))calls.push(r.url());});await page.setViewportSize({width:390,height:844});await create(page);
 await page.getByRole('button',{name:'Add / edit participants'}).click();await page.getByText('Paste multiple entries',{exact:true}).click();await page.getByLabel('Participant entries').fill('Aarav | | 1\nMeera | | 2\nKabir | | 3');await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByRole('button',{name:'Fixtures',exact:true}).click();await page.getByRole('button',{name:'Generate Fixtures',exact:true}).click();await expect(page.locator('#content')).toContainText('Automatic BYE');
 for(let i=0;i<2;i++){await page.getByRole('button',{name:'Enter result',exact:true}).first().click();for(const n of [1,2]){await page.getByLabel('Game '+n+' first score').fill('21');await page.getByLabel('Game '+n+' second score').fill('8');}await page.getByRole('button',{name:'Save',exact:true}).click();}
 await expect(page.locator('.champion')).toContainText('Aarav');const winner=page.waitForEvent('download');await page.getByRole('button',{name:/Download winner card/}).click();expect((await winner).suggestedFilename()).toBe('tournament-champion.png');
 await setTheme(page,'dark');await page.reload();await expect(page.locator('.champion')).toContainText('Aarav');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.getByRole('button',{name:'Correct result',exact:true}).first().click();for(const n of [1,2]){await page.getByLabel('Game '+n+' first score').fill('8');await page.getByLabel('Game '+n+' second score').fill('21');}await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('.champion')).toHaveCount(0);
 await page.getByRole('button',{name:'Bracket',exact:true}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'.publish/tournament-free-mobile.png',fullPage:true});expect(calls).toEqual([]);expect(errors).toEqual([]);
 const context=await require('../../../tests/browser-fixture').acknowledgedContext(browser);try{const other=await context.newPage();await other.goto(base+'/tournament-lite');await expect(other.getByRole('heading',{name:'Free Cup',exact:true})).toHaveCount(0);}finally{await context.close();}
});
test('Chess scheduling, standings, details validation and persistence without an account',async({page})=>{
 await create(page,'Chess Cup','Chess','League / Round Robin');await page.getByRole('button',{name:'Edit details',exact:true}).click();await page.getByLabel('Start date').fill('2026-10-03');await page.getByLabel('End date').fill('2026-10-02');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.getByRole('alert')).toContainText('End date');await page.getByLabel('End date').fill('2026-10-04');await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Add / edit participants'}).click();await page.getByText('Paste multiple entries',{exact:true}).click();await page.getByLabel('Participant entries').fill('Anaya\nRohan');await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByRole('button',{name:'Fixtures',exact:true}).click();await page.getByRole('button',{name:'Generate Fixtures',exact:true}).click();await page.getByRole('button',{name:'Schedule / status',exact:true}).click();await page.getByLabel('Date and time').fill('2026-10-03T10:30');await page.getByLabel('Court / table / ground').fill('Table 2');await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.locator('#content')).toContainText('Table 2');await page.getByRole('button',{name:'Enter result',exact:true}).click();await page.getByLabel('Chess result').selectOption('draw');await page.getByRole('button',{name:'Save',exact:true}).click();await page.getByRole('button',{name:'Standings',exact:true}).click();await expect(page.locator('tbody tr')).toHaveCount(2);await expect(page.locator('tbody tr').first()).toContainText('0.5');await page.reload();await expect(page.locator('tbody tr')).toHaveCount(2);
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

for(const [sport,format,entries,matchCount] of [
 ['Cricket','Group Stage + Knockout',4,3],
 ['Chess','League + Knockout',3,4],
 ['Table Tennis','League / Round Robin',3,3],
 ['Carrom','Knockout',2,1],
 ['Pickleball','Knockout',2,1]
]){
 test(`${sport} completes ${format} through winner and reload`,async({page})=>{
  await page.setViewportSize({width:320,height:844});
  await create(page,sport+' Cup',sport,format);
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  await click('Add / edit participants');
  const entryName=page.locator('#dialog').getByLabel(sport==='Cricket'?'Team name':'Player name',{exact:true});
  await entryName.fill('Alfa');
  if(sport==='Cricket')await page.getByLabel('Roster (optional, separated by commas)').fill('Aarav, Diya');
  await click('Add entry');
  await click('Edit Alfa');await entryName.fill('Alpha');await click('Save entry');
  await page.getByText('Paste multiple entries',{exact:true}).click();
  const paste=page.getByLabel('Participant entries');
  await paste.fill('Beta | | 2 | extra');
  await click('Add pasted entries');
  await expect(page.getByRole('alert')).toContainText('Line 1 has more than three columns');
  await expect(page.locator('#entry-list li')).toHaveCount(1);
  await paste.fill(['Beta\t\t2','Gamma\t\t3','Delta\t\t4'].slice(0,entries-1).join('\n'));
  await click('Add pasted entries');
  await expect(page.locator('#entry-list li')).toHaveCount(entries);
  await click('Save');await expect(page.locator('#dialog')).not.toBeVisible();
  await click('Fixtures');await click('Generate Fixtures');
  const match=page.locator('#content .match');
  const enter=page.getByRole('button',{name:'Enter result',exact:true});
  for(let i=0;i<matchCount;i++){
   await enter.first().click();
   if(sport==='Chess')await page.getByLabel('Chess result').selectOption('white');
   else if(sport==='Cricket'){
    const batting=page.getByLabel('Batting first',{exact:true});
    await expect(batting.locator('option')).toHaveCount(2);
    await expect(batting.locator('option').first()).toHaveText(/Alpha|Beta|Gamma|Delta/);
    await expect(page.getByLabel('Tiebreak winner (if scores are tied)')).toHaveCount(i===matchCount-1?1:0);
    for(const [side,runs] of [['a',25],['b',12]]){
     await page.locator('[name='+side+'Runs]').fill(String(runs));
     await page.locator('[name='+side+'Overs]').fill('10');
    }
   }else{
    for(const n of [1,2]){
     await page.getByLabel('Game '+n+' first score').fill(sport==='Carrom'?'25':'11');
     await page.getByLabel('Game '+n+' second score').fill('5');
    }
   }
   await click('Save');await expect(page.locator('#dialog')).not.toBeVisible();
  }
  await expect(match).toHaveCount(matchCount);
  await expect(page.locator('.champion')).toBeVisible();
  if(format.includes('+')){
   const previous=await page.evaluate(()=>TournamentLocal.load().tournaments[0].matches.filter(m=>m.stage==='knockout'));
   await page.getByRole('button',{name:'Correct result',exact:true}).first().click();
   await click('Save');await expect(page.locator('#dialog')).not.toBeVisible();
   expect(await page.evaluate(()=>TournamentLocal.load().tournaments[0].matches.filter(m=>m.stage==='knockout'))).toEqual(previous);
   await expect(page.locator('.champion')).toBeVisible();
  }
  await page.reload();await expect(page.locator('.champion')).toBeVisible();
  expect(await page.locator('.tabs').evaluate(tabs=>[...tabs.children].every(button=>button.getBoundingClientRect().right<=tabs.getBoundingClientRect().right))).toBe(true);
 });
}

test('doubles player pool builds editable pairs before fixtures',async({page})=>{
 await page.setViewportSize({width:320,height:844});
 await page.goto(base+'/tournament-lite');
 await page.getByRole('button',{name:'+ Create Tournament'}).click();
 await page.getByLabel('Tournament name',{exact:true}).fill('Doubles Cup');
 await page.getByLabel('Entries',{exact:true}).selectOption('Doubles');
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Add / edit participants'}).click();
 await page.getByText('Randomly create pairs or teams',{exact:true}).click();
 await page.getByLabel('Individual names').fill('Aarav\nIsha\nMeera\nKabir');
 await page.getByRole('button',{name:'Add random teams / pairs',exact:true}).click();
 await expect(page.locator('#entry-list li')).toHaveCount(2);
 await page.getByRole('button',{name:'Edit Pair 1'}).click();
 await page.getByLabel('Pair name',{exact:true}).fill('Falcons');
 await page.getByRole('button',{name:'Save entry',exact:true}).click();
 await page.screenshot({path:'.publish/tournament-team-entry-320.png'});
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await expect(page.locator('#content')).toContainText('Falcons');
 const roster=await page.evaluate(()=>TournamentLocal.load().tournaments[0].participants.flatMap(entry=>entry.members.split(', ')).sort());
 expect(roster).toEqual(['Aarav','Isha','Kabir','Meera']);
});

test('Cricket quick team entry and tied knockout work on a phone',async({page})=>{
 await page.setViewportSize({width:320,height:844});
 await create(page,'Cricket Quick Cup','Cricket','Knockout');
 const form=page.locator('#cricket-team-form'),name=form.getByLabel('Team name',{exact:true}),add=form.getByRole('button',{name:'Add team',exact:true});
 await name.fill('Falcons');await form.getByLabel('Players (optional, separated by commas)').fill('Aarav, Diya');await add.click();
 await expect(page.locator('#content h3')).toHaveText(['Falcons']);
 await expect(name).toBeFocused();
 await name.fill('Falcons');await add.click();await expect(form.getByRole('alert')).toContainText('names must be unique');
 await name.fill('Tigers');await add.click();await expect(page.locator('#content h3')).toHaveText(['Falcons','Tigers']);
 await form.getByRole('button',{name:'Go to fixtures'}).click();
 await page.getByRole('button',{name:'Generate Fixtures',exact:true}).click();
 await page.getByRole('button',{name:'Enter result',exact:true}).click();
 await expect(page.getByLabel('Batting first').locator('option')).toHaveText([/Falcons|Tigers/,/Falcons|Tigers/]);
 for(const side of ['a','b']){
  await page.locator('[name='+side+'Runs]').fill('31');
  await page.locator('[name='+side+'Overs]').fill(side==='a'?'4.6':'10');
 }
 const save=page.getByRole('button',{name:'Save',exact:true});
 await save.click();await expect(page.getByRole('alert')).toContainText('cricket overs notation');
 await page.locator('[name=aOvers]').fill('10');
 await save.click();await expect(page.getByRole('alert')).toContainText('tiebreak winner');
 const winner=page.getByLabel('Tiebreak winner (if scores are tied)');
 const winnerName=await winner.locator('option[value=a]').textContent();
 await winner.selectOption('a');await save.click();await expect(page.locator('.champion h2')).toHaveText(winnerName);
 await page.reload();await expect(page.locator('.champion h2')).toHaveText(winnerName);
});

test('only unplayed fixtures can reset and the Excel sample creates a separate tournament',async({page})=>{
 const {Workbook}=require('exceljs');
 await page.setViewportSize({width:320,height:844});
 await create(page,'Existing Cup','Chess');
 await page.getByRole('button',{name:'Add / edit participants'}).click();
 await page.getByLabel('Player name',{exact:true}).fill('Alpha');
 await page.getByRole('button',{name:'Add entry',exact:true}).click();
 await page.getByLabel('Player name',{exact:true}).fill('Beta');
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('button',{name:'Fixtures',exact:true}).click();
 await page.getByRole('button',{name:'Generate Fixtures',exact:true}).click();
 await page.getByRole('button',{name:'Participants',exact:true}).click();
 page.once('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Reset unplayed fixtures',exact:true}).click();
 await expect(page.getByRole('button',{name:'Add / edit participants'})).toBeVisible();
 await expect(page.locator('#content')).toContainText('Alpha');
 await page.getByRole('button',{name:'Fixtures',exact:true}).click();
 await page.getByRole('button',{name:'Generate Fixtures',exact:true}).click();
 await page.getByRole('button',{name:'Enter result',exact:true}).click();
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await expect(page.locator('.champion')).toBeVisible();
 await page.getByRole('button',{name:'Participants',exact:true}).click();
 await expect(page.getByRole('button',{name:'Reset unplayed fixtures',exact:true})).toHaveCount(0);
 await page.locator('[data-action=back]').click();
 const downloaded=page.waitForEvent('download');
 await page.getByRole('button',{name:'Download Excel sample',exact:true}).click();
 const sample=await downloaded;
 expect(sample.suggestedFilename()).toBe('tournament-lite-sample.xlsx');
 const workbook=new Workbook();
 await workbook.xlsx.readFile(await sample.path());
 workbook.getWorksheet('Tournament').getCell('B2').value='Excel Cricket Cup';
 workbook.getWorksheet('Participants').getCell('A3').value='Falcons';
 const input=page.locator('#tournament-excel');
 const upload=async()=>input.setInputFiles({name:'filled.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:Buffer.from(await workbook.xlsx.writeBuffer())});
 const chooser=page.waitForEvent('filechooser');
 await page.getByRole('button',{name:'Upload filled Excel',exact:true}).click();
 expect((await chooser).isMultiple()).toBe(false);
 const stored=()=>page.evaluate(()=>localStorage.getItem(TournamentLocal.key));
 const before=await stored();
 await upload();
 await expect(page.locator('#excel-status')).toContainText('Participants row 3');
 expect(await stored()).toBe(before);
 workbook.getWorksheet('Participants').getCell('A3').value='Tigers XI';
 workbook.getWorksheet('Tournament').getCell('B12').value=4;
 await upload();
 await expect(page.locator('#excel-status')).toContainText('equal qualifiers per group');
 expect(await stored()).toBe(before);
 workbook.getWorksheet('Tournament').getCell('B12').value=2;
 await upload();
 await expect(page.getByRole('heading',{name:'Excel Cricket Cup',exact:true})).toBeVisible();
 await expect(page.locator('#content .match')).toHaveCount(2);
 await page.getByRole('button',{name:'Participants',exact:true}).click();
 await expect(page.locator('#content')).toContainText('Tigers XI');
 await expect(page.locator('#content')).toContainText('Kabir, Isha');
 await page.reload();
 await expect(page.getByRole('heading',{name:'Excel Cricket Cup',exact:true})).toBeVisible();
 const all=await page.evaluate(()=>TournamentLocal.load().tournaments);
 expect(all).toHaveLength(2);
 expect(all[0].status).toBe('Completed');
 await page.locator('[data-action=back]').click();
 await expect(page.getByRole('button',{name:/download backup|restore backup/i})).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
