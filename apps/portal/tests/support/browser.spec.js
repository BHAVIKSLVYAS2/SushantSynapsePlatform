const {test, expect} = require('../../../../tests/browser-fixture.js');
const {spawn} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

let child, base, dir;

test.beforeAll(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'synapse-support-'));
  child = spawn(process.execPath, ['server/index.js'], {
    env: {...process.env, PORT: '0', DATA_DIR: dir},
    stdio: ['ignore', 'pipe', 'pipe']
  });
  await new Promise((resolve, reject) => {
    let output = '';
    const timer = setTimeout(() => reject(Error('Startup timed out')), 15000);
    child.stdout.on('data', chunk => {
      output += chunk;
      const match = output.match(/localhost:(\d+)/);
      if (match) {
        base = 'http://127.0.0.1:' + match[1];
        clearTimeout(timer);
        resolve();
      }
    });
    child.once('error', reject);
  });
});

test.afterAll(async () => {
  if (child?.exitCode === null) {
    await new Promise(resolve => {
      child.once('exit', resolve);
      child.kill();
    });
  }
  if (dir) fs.rmSync(dir, {recursive: true, force: true});
});

test('support choices, owner settings, payment links and disabling', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {value: undefined}));
  await page.goto(base + '/support');
  await expect(page.getByRole('heading', {name: 'Help us keep good tools free'})).toBeVisible();
  await expect(page.locator('.support-promises')).toHaveCount(0);
  await expect(page.locator('#availability')).toContainText('currently unavailable');
  await expect(page.locator('#availability')).not.toContainText('share a tool');
  await expect(page.locator('#payment')).toBeHidden();
  await expect(page.locator('#treats')).toBeVisible();
  await expect(page.locator('#treats .treat:disabled')).toHaveCount(4);
  await expect(page.locator('#custom-amount')).toBeDisabled();
  await expect(page.locator('#treats button[aria-pressed="true"]')).toHaveCount(0);
  await expect(page.locator('.treat')).toHaveCount(4);
  await expect(page.locator('.treat small').first()).toContainText('A small sip of encouragement');
  await expect(page.locator('.support-contact')).not.toHaveAttribute('open', '');
  const channel = page.getByRole('link', {name: 'Visit the YouTube channel'});
  await expect(channel).toHaveAttribute('href', 'https://www.youtube.com/@ssrhythmlab');
  await expect(channel).toHaveAttribute('target', '_blank');
  await expect(page.locator('#main a[href*="youtube.com"]')).toHaveCount(1);
  await expect(page.locator('.support-hero a')).toHaveCount(0);
  await expect(page.locator('#main a[href="/contact"]')).toHaveCount(0);
  await page.screenshot({path: '.publish/support-simple-desktop.png', fullPage: true});

  expect((await page.request.post(base + '/api/auth/setup', {
    data: {name: 'Owner', email: 'support@example.com', firmName: 'Test', password: 'Support browser password 2026!'}
  })).status()).toBe(201);
  await page.reload();
  await expect(page.locator('#owner-panel')).toBeVisible();
  await page.locator('#owner-panel summary').click();
  await page.locator('[name=title]').fill('Test Recipient');
  await page.locator('[name=upiId]').fill('test@bank');
  await page.locator('[name=isActive]').check();
  await page.getByRole('button', {name: 'Save support settings'}).click();
  await expect(page.locator('#owner-status')).toContainText('saved');
  await expect(page.locator('#qr')).toBeVisible();
  await expect(page.locator('#treats')).toBeVisible();

  for (const amount of [20, 49, 99, 249]) {
    await page.locator('[data-amount="' + amount + '"]').click();
    await expect(page.locator('#amount')).toHaveText('₹' + amount);
    await expect(page.locator('#qr')).toBeVisible();
    const target = await page.locator('#pay').getAttribute('href');
    expect(new URL(target).searchParams.get('am')).toBe(String(amount));
    const decoded = await page.evaluate(async () => {
      if (!window.BarcodeDetector) return null;
      const bitmap = await createImageBitmap(document.querySelector('#qr'));
      return (await new BarcodeDetector({formats: ['qr_code']}).detect(bitmap))[0]?.rawValue;
    });
    if (decoded !== null) expect(decoded).toBe(target);
  }
  const customAmount = page.locator('#custom-amount');
  await customAmount.fill('0');
  await page.getByRole('button', {name: 'Use amount'}).click();
  await expect(page.locator('#amount')).toHaveText('₹249');
  await customAmount.fill('75.50');
  await page.getByRole('button', {name: 'Use amount'}).click();
  await expect(page.locator('#amount')).toHaveText('₹75.50');
  await expect(page.locator('#qr')).toBeVisible();
  expect(new URL(await page.locator('#pay').getAttribute('href')).searchParams.get('am')).toBe('75.5');
  await expect(page.locator('#treats button[aria-pressed="true"]')).toHaveCount(0);
  await page.locator('#copy').click();
  await expect(page.locator('#copy-value')).toHaveValue('test@bank');
  await expect(page.locator('#copy-value')).toBeFocused();
  await page.locator('[name=upiId]').fill('');
  await page.locator('[name=paymentUrl]').fill('https://example.com/support');
  await page.getByRole('button', {name: 'Save support settings'}).click();
  await expect(page.locator('#pay')).toHaveAttribute('href', 'https://example.com/support');
  await expect(page.locator('#treats')).toBeHidden();
  await expect(page.locator('#amount')).toHaveText('Choose an amount at checkout');
  await expect(page.locator('#qr')).toBeVisible();
  await page.locator('[name=isActive]').uncheck();
  await page.getByRole('button', {name: 'Save support settings'}).click();
  await expect(page.locator('#payment')).toBeHidden();
  await expect(page.locator('#treats')).toBeVisible();
  await expect(page.locator('#treats .treat:disabled')).toHaveCount(4);
  await expect(page.locator('#availability')).toContainText('currently unavailable');
  expect(errors).toEqual([]);
});

test('support availability copy matches existing contact options', async ({page}) => {
  await page.route('**/api/support', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({title: 'Support', upiId: '', paymentUrl: '', isActive: false})
  }));
  await page.goto(base + '/support');
  await expect(page.locator('#availability')).toHaveText('Payments are currently unavailable. You can still contact us.');
  await expect(page.locator('.support-contact summary')).toHaveText('Contact us on WhatsApp');
  await page.unroute('**/api/support');
  await page.route('**/api/support', route => route.abort());
  await page.reload();
  await expect(page.locator('#availability')).toHaveText('Support details are temporarily unavailable. Please try again later, or contact us.');
});

test('mobile themes, outage honesty and homepage discovery', async ({page, browser}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.route('**/api/support', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({title: 'Test Recipient', upiId: 'test@bank', paymentUrl: '', isActive: true})
  }));
  await page.goto(base + '/support');
  await expect(page.locator('#qr')).toBeVisible();
  const skip = page.getByRole('link', {name: 'Skip to support options'});
  expect(await skip.evaluate(link => link.getBoundingClientRect().bottom)).toBeLessThan(0);
  await skip.focus();
  await expect(skip).toBeInViewport();
  await skip.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  for (const theme of ['light', 'dark', 'deep']) {
    await require('../../../../tests/browser-theme.js').setTheme(page, theme);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('link', {name: 'Visit the YouTube channel'})).toBeVisible();
    await page.screenshot({path: 'test-results/support-mobile-' + theme + '.png', fullPage: true});
  }
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({width, height: 900});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const selector of ['#pay', '#copy', '#share a', '.support-contact summary']) {
      expect((await page.locator(selector).boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    if (width <= 390) {
      const qr = await page.locator('#qr').boundingBox();
      const amount = await page.locator('#amount').boundingBox();
      expect(qr.x).toBeGreaterThan(amount.x);
      expect(qr.width).toBeLessThanOrEqual(115);
      await page.locator('.support-contact summary').click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.locator('.support-contact summary').click();
    }
  }
  await page.screenshot({path: 'test-results/support-desktop-light.png', fullPage: true});
  await page.unroute('**/api/support');
  await page.route('**/api/support', route => route.abort());
  await page.reload();
  await expect(page.locator('#availability')).toContainText('temporarily unavailable');
  await expect(page.locator('#availability')).toContainText('or contact us');
  await expect(page.locator('#availability')).not.toContainText('share a tool');
  await expect(page.locator('#payment')).toBeHidden();
  await expect(page.locator('#treats')).toBeVisible();
  await expect(page.locator('#treats .treat:disabled')).toHaveCount(4);
  await page.goto(base + '/');
  await page.getByRole('link', {name: 'Support us', exact: true}).first().click();
  await expect(page).toHaveURL(/\/support/);

  const context = await require('../../../../tests/browser-fixture.js').acknowledgedContext(browser, {javaScriptEnabled: false});
  try {
    const nojs = await context.newPage();
    await nojs.goto(base + '/');
    await nojs.getByRole('link', {name: 'Support us', exact: true}).first().click();
    await expect(nojs.getByRole('link', {name: 'Visit the YouTube channel'})).toHaveAttribute('href', 'https://www.youtube.com/@ssrhythmlab');
    await expect(nojs.locator('noscript p').filter({hasText: 'Enable JavaScript'})).toContainText('Enable JavaScript');
    await nojs.locator('.support-contact summary').click();
    await expect(nojs.locator('.support-contact').getByRole('link', {name: 'Open WhatsApp to send'})).toBeVisible();
  } finally {
    await context.close();
  }
});
