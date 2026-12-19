import assert from 'node:assert/strict';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.resolve(import.meta.dirname, '..');
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const base = process.env.URL || 'http://localhost:5173';
let checks = 0;
async function pageAt(route = '/', width = 1440, height = 1168) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  await page.goto(new URL(route, base).toString(), { waitUntil: 'networkidle' });
  return { context, page };
}
async function run(label, callback, route = '/') {
  const { context, page } = await pageAt(route);
  try { await callback(page); checks++; console.log('PASS', label); }
  finally { await context.close(); }
}
async function register(page) {
  await page.getByRole('button', { name: 'Join as a Creator' }).click();
  await page.getByPlaceholder('you@email.com').fill('new@example.com');
  await page.getByRole('button', { name: 'Continue with Email' }).click();
  await page.getByPlaceholder('Create a password').fill('Creator@123');
  await page.getByRole('button', { name: 'Create Account' }).click();
  await page.getByPlaceholder('First name').fill('Maya');
  await page.getByPlaceholder('Last name').fill('Chen');
  await page.getByPlaceholder('Choose a username').fill('maya.chen');
  await page.locator('input[type=file]').setInputFiles(path.join(root, 'public/design/website/creator.jpg'));
  await page.locator('#crop').evaluate(img => img.decode());
  await page.getByRole('button', { name: 'Save photo' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
}
try {
  await run('landing composition and sign-in dismissal focus', async page => {
    assert.equal(await page.locator('.landing-nav').isVisible(), true);
    assert.equal(await page.locator('.landing-links a').count(), 4);
    assert.equal(await page.locator('.landing-media').isVisible(), true);
    const trigger = page.getByRole('button', { name: 'Sign In' });
    await trigger.click();
    assert.equal(await page.getByRole('dialog', { name: 'Sign in or register' }).isVisible(), true);
    await page.getByPlaceholder('you@email.com').press('Escape');
    assert.equal(await page.getByRole('dialog', { name: 'Sign in or register' }).count(), 0);
    await page.waitForFunction(() => document.activeElement?.textContent?.trim() === 'Sign In');
    assert.equal(await page.evaluate(() => document.activeElement?.textContent?.trim()), 'Sign In');
    assert.equal(new URL(page.url()).pathname, '/');
  });
  await run('existing account bypasses website setup', async page => {
    await page.getByRole('button', { name: 'Sign In' }).click();
    await page.getByPlaceholder('you@email.com').fill('demo@example.com');
    await page.getByRole('button', { name: 'Continue with Email' }).click();
    await page.getByPlaceholder('Enter your password').fill('Creator@123');
    await page.getByRole('button', { name: 'Log In' }).click();
    assert.equal(await page.getByRole('button', { name: 'Set up bookings' }).isVisible(), true);
    assert.equal(new URL(page.url()).pathname, '/bookings');
  });
  await run('registration, preview, theme, font and refresh persistence', async page => {
    await register(page);
    assert.equal(new URL(page.url()).pathname, '/setup');
    await page.goBack();
    assert.equal(new URL(page.url()).pathname, '/auth');
    assert.equal(await page.getByPlaceholder('First name').inputValue(), 'Maya');
    await page.goForward();
    assert.equal(new URL(page.url()).pathname, '/setup');
    assert.equal(await page.locator('.website-chrome').isVisible(), true);
    assert.equal(await page.locator('.website-chrome img').count() >= 2, true);
    assert.match(await page.locator('.website-chrome-bar').innerText(), /maya.chen/);
    await page.getByRole('button', { name: 'Orange theme' }).click();
    assert.equal(await page.getByRole('button', { name: 'Orange theme' }).getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('.website-site-nav .website-accent-button').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 77, 0)');
    await page.getByRole('button', { name: 'DM Sans' }).focus();
    await page.getByRole('button', { name: 'DM Sans' }).press('Enter');
    assert.equal(await page.getByRole('button', { name: 'DM Sans' }).getAttribute('aria-pressed'), 'true');
    assert.match(await page.locator('.website-site').evaluate(el => getComputedStyle(el).fontFamily), /DM Sans/);
    await page.reload();
    assert.equal(await page.getByRole('button', { name: 'Orange theme' }).getAttribute('aria-pressed'), 'true');
    assert.equal(await page.getByRole('button', { name: 'DM Sans' }).getAttribute('aria-pressed'), 'true');
    assert.match(await page.locator('.website-chrome-bar').innerText(), /maya.chen/);
    const scroll = page.locator('.website-scroll');
    assert.ok(await scroll.evaluate(el => el.scrollHeight > el.clientHeight));
    await scroll.evaluate(el => { el.scrollTop = 600; });
    assert.ok(await scroll.evaluate(el => el.scrollTop > 0));
    await page.getByRole('button', { name: 'Members Only', exact: true }).click();
    assert.equal(await page.getByRole('button', { name: 'Members Only', exact: true }).getAttribute('aria-pressed'), 'true');
  });
  await run('complete website action reaches bookings', async page => {
    await page.getByRole('button', { name: /Complete Building the Website/ }).click();
    assert.equal(new URL(page.url()).pathname, '/bookings');
    assert.equal(await page.getByRole('button', { name: 'Set up bookings' }).isVisible(), true);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('pm-website-preferences')).completed), true);
  }, '/setup');
  await run('skip website action reaches bookings', async page => {
    await page.getByRole('button', { name: 'Skip to Dashboard' }).click();
    assert.equal(new URL(page.url()).pathname, '/bookings');
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('pm-website-preferences')).completed), false);
  }, '/setup');
  for (const [width,height] of [[1440,1396],[1920,1080],[1536,864],[1366,768],[1280,720],[1024,768],[768,1024],[390,844],[375,812]]) {
    for (const route of ['/', '/setup']) {
      const { context, page } = await pageAt(route, width, height);
      try {
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} horizontal overflow ${width}`);
        const action = route === '/' ? page.getByRole('button', { name: 'Get Started' }) : page.getByRole('button', { name: 'Skip to Dashboard' });
        await action.scrollIntoViewIfNeeded();
        assert.equal(await action.isVisible(), true);
        if (route === '/setup') {
          await page.getByRole('button', { name: 'Red theme' }).click();
          assert.equal(await page.getByRole('button', { name: 'Red theme' }).getAttribute('aria-pressed'), 'true');
          assert.equal(await page.locator('.website-chrome').isVisible(), true);
        }
        checks++;
        console.log('PASS responsive', route, `${width}x${height}`);
      } finally { await context.close(); }
    }
  }
} finally { await browser.close(); }
console.log(`${checks} website checks passed`);
