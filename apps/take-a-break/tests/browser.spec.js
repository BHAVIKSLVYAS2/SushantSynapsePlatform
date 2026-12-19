const {test,expect}=require('../../../tests/browser-fixture.js'),{spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{setTheme}=require('../../../tests/browser-theme');let child,base,dir;

test('compact options keep difficulty and restart off the board layout',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:390,height:844});
 await page.goto(base+'/take-a-break?game=24&level=challenge');
 await expect(page.locator('#combine')).toBeInViewport({ratio:1});
 await expect(page.locator('.platform-settings>summary')).toBeVisible();
 expect(await page.locator('.platform-settings>summary').evaluate(el=>getComputedStyle(el,'::before').content)).toBe('none');
 for(const width of [320,390,768,1440])for(const theme of ['light','dark','deep']){
  await page.setViewportSize({width,height:900});await setTheme(page,theme);
  const before=await page.locator('#numbers').boundingBox();
  await page.locator('#round-options').click();await expect(page.locator('#practice-difficulty')).toBeVisible();
  const panel=await page.locator('#options-24').boundingBox();expect(panel.x).toBeGreaterThanOrEqual(0);expect(panel.x+panel.width).toBeLessThanOrEqual(width);
  expect((await page.locator('#numbers').boundingBox()).y).toBe(before.y);
  const buttons=await page.locator('#round-controls>button:visible').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().y));expect(Math.abs(buttons[0]-buttons[1])).toBeLessThan(2);
  await page.keyboard.press('Escape');await expect(page.locator('#options-24')).toBeHidden();await expect(page.locator('#round-options')).toBeFocused();
 }
 await page.locator('#round-options').click();await page.locator('#practice-difficulty').selectOption('expert');await expect(page.locator('#options-24')).toBeHidden();await expect(page).toHaveURL(/level=expert/);
 await page.locator('#numbers button').first().click();await page.locator('#round-options').click();page.once('dialog',d=>d.dismiss());await page.locator('#practice-difficulty').selectOption('warmup');await expect(page.locator('#practice-difficulty')).toHaveValue('expert');await expect(page.locator('#numbers button').first()).toHaveAttribute('aria-pressed','true');
 await page.locator('#round-options').click();await page.locator('#play-title').click();await expect(page.locator('#options-24')).toBeHidden();
 await page.locator('#round-options').click();await expect(page.locator('#options-24')).toBeVisible();await page.screenshot({path:'.publish/break-options-desktop.png'});await page.keyboard.press('Escape');await page.setViewportSize({width:390,height:844});await page.locator('#round-options').click();await expect(page.locator('#options-24')).toBeVisible();await page.screenshot({path:'.publish/break-options-mobile.png'});
 expect(errors).toEqual([]);
});

test('dated shared puzzles keep their boards without changing today’s games',async({page})=>{
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.clock.setFixedTime(new Date('2026-12-19T08:00:00Z'));
 await page.goto(base+'/take-a-break?game=24&day=2026-10-08');
 const edition=page.locator('#hub-edition'),tiles=page.locator('#numbers button');
 await expect(tiles).toHaveCount(4);
 const sharedBoard=await tiles.allTextContents();
 await expect(edition).toHaveText('2026-10-08 · IST');
 await expect(page.locator('#edition')).not.toHaveText("Today's puzzle");
 await page.getByRole('button',{name:'Play today’s puzzle'}).press('Enter');
 await expect(page).toHaveURL(/day=2026-12-19/);
 await expect(edition).toHaveText("Today's puzzle");
 await expect(page.locator('#play-title')).toBeFocused();
 await page.goBack();
 await expect(edition).toHaveText('2026-10-08 · IST');
 expect(await tiles.allTextContents()).toEqual(sharedBoard);
 await page.locator('#all-breaks').click();
 await page.locator('[data-game=memory]').click();
 await expect(page).toHaveURL(/game=memory&day=2026-12-19/);
 await expect(edition).toHaveText("Today's puzzle");
 expect(errors).toEqual([]);
});

test('rounds stay during this visit, reset on reload and ignore old stored progress',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-10-04T08:00:00Z'));
 await page.addInitScript(()=>localStorage.setItem('synapse-break-progress-v1','{"old":"ignored"}'));
 await page.goto(base+'/take-a-break?game=code&day=2026-10-04&cv=2');
 await page.getByLabel('Your code guess').fill('123');await page.getByRole('button',{name:'Check code',exact:true}).click();
 await page.locator('#all-breaks').click();await page.locator('[data-game=code]').click();await expect(page.locator('.code-row')).toHaveCount(1);
 page.once('dialog',d=>d.dismiss());await page.locator('#new-game').click();await expect(page.locator('.code-row')).toHaveCount(1);
 await page.reload();await expect(page.locator('.code-row')).toHaveCount(0);await expect(page.locator('#save-note')).toHaveCount(0);
 expect(await page.evaluate(()=>localStorage.getItem('synapse-break-progress-v1'))).toBe('{"old":"ignored"}');
});
test('all puzzle moves reset on refresh and no mode controls remain',async({page})=>{
 for(const game of ['memory','lights','24']){
  await page.goto(base+'/take-a-break?game='+game+'&day=2026-10-05&level=challenge');
  const selector=game==='memory'?'.memory-tile':game==='lights'?'.lights-tile':'[data-pane="24"] #numbers button';
  await page.locator(selector).first().click();await page.reload();await expect(page.locator(selector).first()).toHaveAttribute('aria-pressed',game==='lights'?/true|false/:'false');
  if(game==='memory')await expect(page.locator('.moves')).toHaveText('0 moves');
  if(game==='lights')await expect(page.locator('.lights-moves')).toContainText('0 moves');
  await expect(page.locator('#daily-mode')).toHaveCount(0);await expect(page.locator('#practice-mode')).toHaveCount(0);
 }
});

test.beforeAll(async()=>{dir=fs.mkdtempSync(path.join(os.tmpdir(),'synapse-break-'));child=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'0',DATA_DIR:dir},stdio:['ignore','pipe','pipe']});base=await new Promise((resolve,reject)=>{let out='';const timer=setTimeout(()=>reject(Error('Startup timeout')),15000);child.stdout.on('data',c=>{out+=c;const match=out.match(/localhost:(\d+)/);if(match){clearTimeout(timer);resolve('http://127.0.0.1:'+match[1]);}});child.once('error',reject);});});test.afterAll(async()=>{if(child?.exitCode===null)await new Promise(resolve=>{child.once('exit',resolve);child.kill();});fs.rmSync(dir,{recursive:true,force:true});});
test('direct activity cards fit themes without filters or counts',async({page})=>{
 await page.goto(base+'/take-a-break');
 for(const width of [320,768,1440]){await page.setViewportSize({width,height:900});for(const theme of ['light','dark']){
  await setTheme(page,theme);
  await expect(page.locator('[data-filter]')).toHaveCount(0);await expect(page.locator('.break-card:visible')).toHaveCount(7);
  if(width===1440){expect(await page.locator('.break-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(2);expect(await page.locator('[data-game=chaos]').evaluate(el=>getComputedStyle(el).gridColumnStart)).toBe('auto');}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }}
 await page.screenshot({path:'.publish/break-bento-desktop.png',fullPage:true});await page.setViewportSize({width:390,height:844});await page.screenshot({path:'.publish/break-bento-mobile.png',fullPage:true});
 await expect(page.locator('[data-game=code]')).toBeEnabled();await expect(page.locator('#code-access')).toBeVisible();await expect(page.locator('[data-game=code]')).toHaveAccessibleDescription('Untimed · Starting hint available');await page.locator('[data-game=code]').click();await expect(page.locator('#play-title')).toHaveText('Crack the Code');
});

test('restrained hub fits reference widths, keeps daily navigation and keyboard focus',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));await page.goto(base+'/take-a-break');
 await expect(page.locator('#hub h1')).toHaveText('Take a Break');await expect(page.locator('.break-card:not([hidden])')).toHaveCount(7);
 expect(await page.locator('.break-card').evaluateAll(cards=>cards.slice(0,4).map(c=>c.dataset.game))).toEqual(['24','code','memory','lights']);
 await expect(page.locator('.break-hero-art svg')).toHaveCount(1);await expect(page.locator('[data-game=lights] .card-symbol rect')).toHaveCount(16);
 for(const width of [320,360,390,430,768,1280])for(const theme of ['light','dark','deep']){
  await page.setViewportSize({width,height:900});await setTheme(page,theme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+theme).toBe(true);
  for(const card of await page.locator('.break-card').all())expect(await card.evaluate(c=>c.scrollWidth<=c.clientWidth)).toBe(true);
  await expect(page.locator('.code-card')).toHaveCSS('border-top-style','solid');
  if(theme==='deep'){const colors=await page.locator('.break-card .card-symbol svg').evaluateAll(svgs=>svgs.map(svg=>{const stop=svg.querySelector('linearGradient stop');return {background:getComputedStyle(document.body).getPropertyValue('--ui-bg').trim(),face:stop?getComputedStyle(stop).stopColor:getComputedStyle(svg).stroke};}));expect(colors).toHaveLength(7);for(const {background,face}of colors){expect(background).not.toBe('');expect(face).not.toBe('');expect(face).not.toBe('none');expect(face).not.toBe(background);}}
 }
 await page.setViewportSize({width:390,height:900});await page.screenshot({path:'.publish/break-polish-mobile.png',fullPage:true});
 await page.setViewportSize({width:1280,height:900});await page.screenshot({path:'.publish/break-polish-desktop.png',fullPage:true});
 await expect(page.locator('[data-filter]')).toHaveCount(0);
 await page.locator('[data-game="24"]').click();await expect(page.locator('#play-title')).toHaveText('Make 24');await page.locator('#round-options').click();await expect(page.locator('#practice-difficulty')).toBeVisible();expect(errors).toEqual([]);
});

test('chaos supports keyboard, pause, completion and a mobile layout',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.install();await page.setViewportSize({width:390,height:844});await page.goto(base+'/take-a-break?game=chaos');await page.locator('[data-start]').click();await page.clock.runFor(5500);await expect(page.locator('[data-time]')).toHaveText('58s');await page.screenshot({path:'.publish/chaos-playing.png',fullPage:true});await page.locator('.chaos-board').press('ArrowLeft');await expect(page.locator('.chaos-tray')).toHaveAttribute('style',/30%/);await page.locator('[data-pause]').click();const time=await page.locator('[data-time]').textContent();await page.clock.runFor(5000);await expect(page.locator('[data-time]')).toHaveText(time);await page.locator('[data-pause]').click();await page.clock.fastForward(61000);await expect(page.locator('[data-result]')).toBeVisible();await expect(page.locator('[data-result] .break-win-badge')).toHaveText('You survived the chaos!');await expect(page.locator('[data-time]')).toHaveText('0s');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'.publish/chaos-mobile.png',fullPage:true});await page.getByRole('button',{name:'Play again',exact:true}).click();await page.clock.runFor(4000);await page.locator('#all-breaks').click();await page.clock.runFor(3000);await page.locator('[data-game=chaos]').click();await expect(page.locator('[data-pause]')).toHaveText('Resume');expect(errors).toEqual([]);
});
test('chaos fits desktop and reduced-motion small screens',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/take-a-break?game=chaos');await setTheme(page,'dark');await page.locator('[data-start]').click();await page.waitForTimeout(4600);await page.locator('[data-pause]').click();await page.screenshot({path:'.publish/chaos-desktop.png',fullPage:true});
 await page.setViewportSize({width:320,height:568});await page.emulateMedia({reducedMotion:'reduce'});await setTheme(page,'light');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.locator('[data-pause]').click();const box=await page.locator('.chaos-board').boundingBox();await page.locator('.chaos-board').click({position:{x:box.width*.9,y:30}});await expect(page.locator('.chaos-tray')).toHaveAttribute('style',/90%/);
});
test('one mobile entry opens all seven breaks and preserves in-tab progress and Make 24',async({page})=>{
 const errors=[],api=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api/')&&new URL(r.url()).pathname!=='/api/platform/visitors'&&!(r.method()==='GET'&&new URL(r.url()).pathname==='/api/auth/status'))api.push(r.url());});await page.setViewportSize({width:320,height:700});await page.goto(base+'/take-a-break');await expect(page.locator('.break-card')).toHaveCount(7);
 await page.locator('[data-game="24"]').click();await expect(page.locator('[data-pane="24"] #numbers button')).toHaveCount(4);const numbers=await page.locator('[data-pane="24"] #numbers').innerText();await page.locator('[data-pane="24"] #numbers button').first().click();await page.locator('#all-breaks').click();await page.locator('[data-game=code]').click();await page.getByLabel('Your code guess').fill('123');await page.getByRole('button',{name:'Check code',exact:true}).click();await expect(page.locator('.code-row')).toHaveCount(1);await page.locator('#all-breaks').click();await page.locator('[data-game="24"]').click();expect(await page.locator('[data-pane="24"] #numbers').innerText()).toContain(numbers.split('\n')[0]);await expect(page.locator('[data-pane="24"] #numbers button').first()).toHaveAttribute('aria-pressed','true');
 await page.locator('[data-pane="24"] .spark-details').first().locator('summary').click();await page.locator('[data-pane="24"] #reveal').click();await expect(page.locator('[data-pane="24"] #result-copy')).toContainText('24');await page.getByRole('button',{name:'Choose another game'}).click();await page.locator('[data-game=code]').click();await expect(page.locator('.code-row')).toHaveCount(1);
 await page.locator('#all-breaks').click();await page.getByRole('link',{name:/Picksy/}).click();await expect(page.locator('#spin')).toBeVisible();await page.getByRole('link',{name:'All breaks ↗',exact:true}).click();await expect(page.locator('.break-card')).toHaveCount(7);expect(api).toEqual([]);expect(errors).toEqual([]);
});
test('code clues support deduction, scratchpad, validation, hints, honest reveal and sharing',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 const seed='2026-10-01',{codePuzzle}=await import('../frontend/engine.mjs'),puzzle=codePuzzle(seed),secret=puzzle.secret;
 await page.addInitScript(()=>{Object.defineProperty(navigator,'share',{value:undefined});Object.defineProperty(navigator,'clipboard',{value:undefined});});
 await page.goto(base+'/take-a-break?game=code&day='+seed+'&v=1&cv=2');
 await expect(page.locator('.code-clue')).toHaveCount(5);
 await expect(page.locator('.code-clue').last()).toBeInViewport({ratio:1});
 await expect(page.getByRole('button',{name:'Check code'})).toBeInViewport({ratio:1});
 for(let i=0;i<5;i++)await expect(page.locator('.code-clue-digits').nth(i)).toHaveText(puzzle.clues[i].guess);
 await page.getByText('How to read a clue',{exact:true}).click();await expect(page.locator('.code-example')).toContainText('Example only');
 await expect(page.locator('.code-scratchpad')).not.toHaveAttribute('open','');await page.locator('.code-scratchpad summary').click();await page.getByRole('button',{name:'Digit 0: unmarked',exact:true}).click();await expect(page.getByRole('button',{name:'Digit 0: ruled out',exact:true})).toBeVisible();
 const input=page.getByLabel('Your code guess'),submit=page.getByRole('button',{name:'Check code',exact:true});
 await input.fill('111');await submit.click();await expect(page.locator('.code-game>.status')).toContainText('three different digits');await expect(page.locator('.code-row')).toHaveCount(0);
 const wrong=secret==='012'?'345':'012';await input.fill(wrong);await input.press('Enter');await expect(page.locator('.code-row')).toHaveCount(1);await expect(page.locator('.code-clue.is-conflict').first()).toBeVisible();
 await submit.click();await expect(page.locator('.code-game>.status')).toContainText('already checked');await expect(page.locator('.code-row')).toHaveCount(1);
 await page.getByRole('button',{name:'Give me a starting hint'}).click();await expect(page.locator('.code-hint-copy')).toContainText('are all absent');await expect(page.locator('.code-clue.is-hint')).toHaveCount(1);
 await input.fill(secret);await submit.click();await expect(page.locator('.result-card')).toContainText('2 checks · starting hint used');await expect(submit).toBeDisabled();
 await page.getByRole('button',{name:'Share result'}).click();const message=await page.locator('#share-message').inputValue();expect(message).toContain('cv=2');expect(message).toContain('hint used');expect(message).not.toContain(secret);
 await page.locator('#close-share').click();await page.locator('#round-options').click();await page.locator('#restart-round').click();await page.locator('#round-options').click();await expect(page.locator('.code-row')).toHaveCount(0);await expect(page.getByRole('button',{name:'Digit 0: unmarked',exact:true})).toBeVisible();
 page.once('dialog',dialog=>dialog.dismiss());await page.getByRole('button',{name:'Reveal solution'}).click();await expect(submit).toBeEnabled();
 page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Reveal solution'}).click();await expect(page.locator('.result-card')).toContainText('Answer revealed');await expect(submit).toBeDisabled();
 await page.getByRole('button',{name:'Share result'}).click();await expect(page.locator('#share-message')).toHaveValue(/Solution revealed/);expect(await page.locator('#share-message').inputValue()).not.toContain(secret);
 await page.locator('#close-share').click();await page.locator('#new-game').click();await expect(page.locator('.code-row')).toHaveCount(0);await expect(page.locator('.code-clue')).toHaveCount(5);await expect(submit).toBeEnabled();await expect(page.locator('#hub-edition')).toHaveText('');
 await page.reload();await input.fill(secret);await submit.click();await expect(page.locator('.result-card')).toContainText('1 check · no hints');
 await page.reload();await expect(page.locator('.code-row')).toHaveCount(0);await expect(page.locator('.code-clue')).toHaveCount(5);
});

test('memory handles mismatch without timers and solves six pairs',async({page})=>{
 const seed='2026-10-02',{memoryGame}=await import('../frontend/engine.mjs'),cards=memoryGame(seed).cards;await page.goto(base+'/take-a-break?game=memory&day='+seed);const other=cards.findIndex(v=>v!==cards[0]);await page.locator('.memory-tile').nth(0).click();await page.locator('.memory-tile').nth(other).click();await expect(page.locator('.continue-pair')).toBeVisible();await expect(page.locator('.memory-tile[aria-pressed=true]')).toHaveCount(2);await page.locator('.continue-pair').click();for(let value=0;value<6;value++)for(const index of cards.flatMap((v,i)=>v===value?[i]:[]))await page.locator('.memory-tile').nth(index).click();await expect(page.locator('.memory-tile.matched')).toHaveCount(12);await expect(page.locator('[data-pane=memory] .result-card')).toContainText('7 moves');await expect(page.locator('[data-pane=memory] .break-win-badge')).toHaveText('All six pairs found!');await page.getByRole('button',{name:'Choose another game'}).click();await page.locator('[data-game=lights]').click();await expect(page.locator('.lights-tile')).toHaveCount(9);
});
test('victory presentation celebrates genuine solves, cleans up and respects reduced motion',async({page})=>{
 const day='2026-10-01',{codePuzzle}=await import('../frontend/engine.mjs'),secret=codePuzzle(day).secret;await page.clock.install({time:new Date(day+'T08:00:00Z')});await page.emulateMedia({reducedMotion:'no-preference'});await page.setViewportSize({width:390,height:844});await page.goto(base+'/take-a-break?game=code&day='+day);
 async function solve(){await page.getByLabel('Your code guess').fill(secret);await page.getByRole('button',{name:'Check code',exact:true}).click();await expect(page.locator('.break-win-badge')).toHaveText('Code cracked!');await expect(page.locator('.break-win-title')).toBeFocused();}
 await solve();await expect(page.locator('.spark-party-overlay')).toHaveCount(1);await expect(page.locator('.spark-popper')).toHaveCount(2);expect(await page.locator('.spark-party-overlay').evaluate(e=>getComputedStyle(e).pointerEvents)).toBe('none');expect(await page.locator('.spark-party-overlay>span').count()).toBeLessThan(120);await page.screenshot({path:'.publish/break-victory-mobile.png',fullPage:true});await page.clock.fastForward(3000);await expect(page.locator('.spark-party-overlay')).toHaveCount(0);
 await page.locator('#round-options').click();await page.locator('#restart-round').click();await page.locator('#round-options').click();await solve();await page.locator('#all-breaks').click();await expect(page.locator('.spark-party-overlay')).toHaveCount(0);await page.locator('[data-game=code]').click();await expect(page.locator('.spark-party-overlay')).toHaveCount(0);await page.locator('#round-options').click();await page.locator('#restart-round').click();await page.locator('#round-options').click();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Reveal solution',exact:true}).click();await expect(page.locator('.result-card')).not.toHaveClass(/break-won/);await expect(page.locator('.break-win-medal')).toHaveCount(0);await expect(page.locator('.spark-party-overlay')).toHaveCount(0);
 await page.locator('#round-options').click();await page.locator('#restart-round').click();await page.locator('#round-options').click();await page.emulateMedia({reducedMotion:'reduce'});await solve();await expect(page.locator('.break-win-medal')).toBeVisible();await expect(page.locator('.spark-party-overlay')).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('Lights Out supports hints, keyboard, undo, stable reset and three solvable levels',async({page})=>{
 const day='2026-10-03',{lightsLevel,solveLights}=await import('../frontend/engine.mjs');
 await page.clock.setFixedTime(new Date(day+'T08:00:00Z'));
 await page.goto(base+'/take-a-break?game=lights&day='+day);
 await expect(page.locator('.lights-tile')).toHaveCount(9);
 const original=await page.locator('.lights-tile').evaluateAll(tiles=>tiles.map(t=>t.getAttribute('aria-pressed')));
 await page.locator('.lights-tile').first().focus();await page.keyboard.press('ArrowRight');await expect(page.locator('.lights-tile').nth(1)).toBeFocused();await page.keyboard.press('Space');
 await expect(page.locator('.lights-moves')).toContainText('1 move');await page.getByRole('button',{name:'Undo move',exact:true}).click();expect(await page.locator('.lights-tile').evaluateAll(tiles=>tiles.map(t=>t.getAttribute('aria-pressed')))).toEqual(original);
 await page.getByRole('button',{name:'Show one move',exact:true}).click();await expect(page.locator('.lights-help')).toContainText('shortest solution');await expect(page.locator('.lights-tile.is-hint')).toHaveCount(1);
 await page.locator('.lights-options').click();await page.getByRole('button',{name:'Restart level',exact:true}).click();expect(await page.locator('.lights-tile').evaluateAll(tiles=>tiles.map(t=>t.getAttribute('aria-pressed')))).toEqual(original);
 await page.locator('#all-breaks').click();await page.locator('[data-game=lights]').click();await expect(page.locator('.lights-tile')).toHaveCount(9);
 for(let level=1;level<=3;level++){
  const data=lightsLevel(day,level);await expect(page.locator('.lights-tile')).toHaveCount(data.size**2);
  if(level===3){await page.setViewportSize({width:320,height:800});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect((await page.locator('.lights-tile').first().boundingBox()).width).toBeGreaterThanOrEqual(44);await page.screenshot({path:'.publish/lights-mobile.png',fullPage:true});}
  for(const index of solveLights(data.cells,data.size))await page.locator('.lights-tile').nth(index).click();
  await expect(page.locator('.lights-status')).toContainText('All lights off');await expect(page.locator('.lights-tile[aria-pressed=true]')).toHaveCount(0);
  if(level<3)await page.getByRole('button',{name:'Next level',exact:true}).click();
 }
 await expect(page.locator('[data-pane=lights] .break-win-badge')).toHaveText('All three boards cleared!');await expect(page.locator('[data-pane=lights] .result-card')).toContainText('three boards · 1 hint');
 await page.locator('#new-game').click();await expect(page.locator('.lights-tile')).toHaveCount(9);await expect(page.locator('.lights-level')).toContainText('Level 1');await expect(page.locator('#hub-edition')).toHaveText('');
 await page.reload();expect(await page.locator('.lights-tile').evaluateAll(tiles=>tiles.map(t=>t.getAttribute('aria-pressed')))).toEqual(original);
 expect((await page.request.get(base+'/take-a-break/clues.mjs')).status()).toBe(404);
 await page.goto(base+'/take-a-break?game=clue&day='+day);await expect(page).toHaveURL(/game=lights/);await expect(page.locator('#play-title')).toHaveText('Lights Out');
});

test('Face-Off validates, keeps safe custom choices, handles byes and undoes the final pick',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(base+'/take-a-break?game=face');
 await page.getByRole('button',{name:'Edit choices'}).press('Enter');
 await expect(page.getByLabel('Choices, one per line')).toBeFocused();
 await page.getByLabel('Choices, one per line').fill('A\na');await page.getByRole('button',{name:'Start Face-Off'}).click();await expect(page.locator('.face-error')).toContainText('different name');await page.getByLabel('Choices, one per line').fill('<img src=x>\nहिन्दी\nOption C\nOption D\nOption E');await page.getByLabel('Face-Off title').fill('My safe choices');await page.getByRole('button',{name:'Start Face-Off'}).click();for(let i=0;i<4;i++)await page.locator('.face-pair button').first().click();await expect(page.locator('[data-pane=face] .result-card')).toContainText('4 comparisons');await expect(page.locator('[data-pane=face] .break-win-badge')).toHaveText('Your favourite is crowned!');await expect(page.locator('.face-layout img')).toHaveCount(0);await page.getByRole('button',{name:'Undo last choice'}).click();await expect(page.locator('.face-pair button')).toHaveCount(2);await expect(page.locator('[data-pane=face] .result-card')).toBeHidden();
});
test('hub and every game fit small phones, desktop themes and keyboard focus',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));for(const [width,height,theme] of [[320,568,'light'],[390,844,'dark'],[1440,900,'light']]){await page.setViewportSize({width,height});await page.goto(base+'/take-a-break');await setTheme(page,theme);await page.screenshot({path:`test-results/break-hub-${width}.png`,fullPage:true});for(const id of ['24','code','memory','lights','face']){await page.locator(`[data-game="${id}"]`).click();await expect(page.locator('#play-title')).toBeFocused();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`test-results/break-${id}-${width}.png`});await page.locator('#all-breaks').click();await expect(page.locator(`[data-game="${id}"]`)).toBeFocused();}}await page.goto(base+'/take-a-break?game=code&day=2026-02-30&v=9');await expect(page.locator('.quiet-note').first()).toContainText('unavailable');expect(errors).toEqual([]);
});

test('Chaos starts in the board, counts down, cancels on leaving and exposes only relevant controls',async({page})=>{
 await page.clock.install();await page.setViewportSize({width:390,height:844});await page.goto(base+'/take-a-break?game=chaos');await page.screenshot({path:'.publish/chaos-simple-start.png',fullPage:true});
 await expect(page.locator('.chaos-overlay [data-start]')).toBeVisible();await expect(page.locator('.chaos-hud')).toBeHidden();await expect(page.locator('.chaos-controls')).toBeHidden();
 await page.locator('.chaos-board').press('p');await expect(page.locator('[data-start]')).toBeVisible();
 await page.locator('[data-instructions] summary').click();await page.locator('[data-calm]').check();await page.locator('[data-start]').click();await expect(page.locator('.chaos-overlay')).toHaveText('3');
 await page.clock.runFor(1000);await expect(page.locator('.chaos-overlay')).toHaveText('2');await page.locator('#all-breaks').click();await page.clock.runFor(5000);await page.locator('[data-game=chaos]').click();await expect(page.locator('[data-start]')).toBeVisible();
 await page.locator('[data-start]').click();await page.clock.runFor(3000);await expect(page.locator('[data-pause]')).toBeVisible();await expect(page.locator('[data-combo]')).toContainText('x1');await expect(page.locator('[data-instructions]')).toBeHidden();
 await page.clock.fastForward(21000);await expect(page.locator('[data-phase]')).toHaveText('Inbox invasion');await page.clock.fastForward(20000);await expect(page.locator('[data-phase]')).toHaveText('Everything is urgent');await page.clock.fastForward(20000);await expect(page.locator('[data-result]')).toContainText('Calmer');await expect(page.locator('[data-pause]')).toBeHidden();
 await page.getByRole('button',{name:'Choose another game',exact:true}).click();await expect(page.locator('#hub')).toBeVisible();
});
