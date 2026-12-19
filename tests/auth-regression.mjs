import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.resolve(import.meta.dirname, '..');
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const base = process.env.URL || 'http://localhost:5173';
let checks = 0;
async function scene(width = 1440, height = 960) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  await page.goto(new URL('/auth', base).toString(), { waitUntil: 'networkidle' });
  return { page, context };
}
async function click(page, name) { await page.getByRole('button', { name, exact: true }).first().click(); }
async function existing(page) { await page.getByPlaceholder('you@email.com').fill('demo@example.com'); await click(page, 'Continue with Email'); }
async function profile(page) {
  await page.getByPlaceholder('you@email.com').fill('new@example.com');
  await click(page, 'Continue with Email');
  await page.getByPlaceholder('Create a password').fill('Creator@123');
  await click(page, 'Create Account');
  await page.getByPlaceholder('First name').fill('Aanya');
  await page.getByPlaceholder('Last name').fill('Kapoor');
  await page.getByPlaceholder('Choose a username').fill('aanya');
}
async function run(label, fn) {
  const { page, context } = await scene();
  try { await fn(page); checks++; console.log('PASS', label); }
  finally { await context.close(); }
}
try {
  await run('email validation and method switching preserve values', async page => {
    await page.getByPlaceholder('you@email.com').fill('bad');
    await click(page, 'Continue with Email');
    assert.match(await page.getByRole('alert').innerText(), /valid email/);
    assert.equal(await page.getByPlaceholder('you@email.com').getAttribute('aria-invalid'), 'true');
    await click(page, 'Use Mobile Number');
    await page.getByPlaceholder('+91 00000 00000').fill('9876543210');
    await click(page, 'Use Email');
    assert.equal(await page.getByPlaceholder('you@email.com').inputValue(), 'bad');
    await click(page, 'Use Mobile Number');
    assert.equal(await page.getByPlaceholder('+91 00000 00000').inputValue(), '9876543210');
  });
  await run('password error, visibility, recovery and edit email', async page => {
    await page.clock.install();
    await existing(page);
    await page.getByPlaceholder('Enter your password').fill('incorrect');
    await click(page, 'Toggle password visibility');
    assert.equal(await page.getByPlaceholder('Enter your password').getAttribute('type'), 'text');
    await click(page, 'Log In');
    assert.match(await page.getByRole('alert').innerText(), /Incorrect password/);
    await click(page, 'Forgot password?');
    await click(page, 'Send Reset Link');
    assert.match(await page.locator('.inbox').innerText(), /Check your inbox/);
    for (let second = 0; second < 30; second++) await page.clock.runFor(1000);
    await page.getByRole('button', { name: /Resend link/ }).click();
    assert.equal(await page.getByRole('button', { name: /Resend link/ }).isDisabled(), true);
    await click(page, 'Edit');
    assert.equal(await page.getByPlaceholder('you@email.com').inputValue(), 'demo@example.com');
  });
  await run('weak password and Enter submission', async page => {
    await page.getByPlaceholder('you@email.com').fill('new@example.com');
    await click(page, 'Continue with Email');
    await page.getByPlaceholder('Create a password').fill('weak123');
    await page.getByPlaceholder('Create a password').press('Enter');
    assert.match(await page.getByRole('alert').innerText(), /8\+/);
    assert.equal(await page.getByRole('button', { name: 'Create Account' }).isDisabled(), true);
    await page.getByPlaceholder('Create a password').fill('Creator@123');
    await click(page, 'Create Account');
    assert.equal(await page.getByRole('heading', { name: 'Complete your profile' }).isVisible(), true);
  });
  await run('OTP focus, paste, replacement, error and resend', async page => {
    await page.clock.install();
    await click(page, 'Use Mobile Number');
    await page.getByPlaceholder('+91 00000 00000').fill('9876543210');
    await click(page, 'Send Code');
    assert.equal(await page.getByRole('button', { name: 'Verify' }).isDisabled(), true);
    for (let second = 0; second < 30; second++) await page.clock.runFor(1000);
    await page.getByRole('button', { name: /Resend/ }).click();
    assert.equal(await page.getByRole('button', { name: /Resend/ }).isDisabled(), true);
    await page.getByLabel('Digit 1').fill('1');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Digit 2');
    await page.getByLabel('Digit 2').fill('x');
    assert.equal(await page.getByLabel('Digit 2').inputValue(), '');
    await page.getByLabel('Digit 2').press('Backspace');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Digit 1');
    await page.getByLabel('Digit 1').evaluate(el => { const data = new DataTransfer(); data.setData('text', '482916'); el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data })); });
    assert.equal(await page.getByRole('button', { name: 'Verify' }).isDisabled(), false);
    await click(page, 'Verify');
    assert.match(await page.getByRole('alert').innerText(), /didn't match/);
    await page.getByLabel('Digit 1').fill('1');
    await page.getByLabel('Digit 2').fill('2');
    await page.getByLabel('Digit 3').fill('3');
    await page.getByLabel('Digit 4').fill('4');
    await page.getByLabel('Digit 5').fill('5');
    await page.getByLabel('Digit 6').fill('6');
    await click(page, 'Verify');
    assert.equal(await page.getByRole('heading', { name: 'Complete your profile' }).isVisible(), true);
  });
  await run('upload errors persist, 5 MB boundary, crop and retry', async page => {
    await profile(page);
    await page.getByPlaceholder('Choose a username').fill('aanya.kapoor');
    await click(page, 'Continue');
    assert.match(await page.getByRole('alert').innerText(), /photo is required/);
    const file = page.locator('input[type=file]');
    const invalid = { name: 'bad.txt', mimeType: 'text/plain', buffer: Buffer.from('bad') };
    await file.setInputFiles(invalid);
    assert.match(await page.getByRole('alert').innerText(), /PNG or JPG/);
    await page.getByPlaceholder('First name').fill('Anya');
    assert.match(await page.getByRole('alert').innerText(), /PNG or JPG/);
    await file.setInputFiles(invalid);
    assert.match(await page.getByRole('alert').innerText(), /PNG or JPG/);
    const image = await fs.readFile(path.join(root, 'public/design/auth/profile-sample.png'));
    await file.setInputFiles({ name: 'large.png', mimeType: 'image/png', buffer: Buffer.concat([image, Buffer.alloc(5242881-image.length)]) });
    assert.match(await page.getByRole('alert').innerText(), /too large/);
    await file.setInputFiles({ name: 'edge.png', mimeType: 'image/png', buffer: Buffer.concat([image, Buffer.alloc(5242880-image.length)]) });
    await page.getByRole('dialog', { name: 'Crop your photo' }).waitFor();
    assert.equal(await page.getByRole('alert').count(), 0);
    await page.getByLabel('Zoom photo').fill('1.5');
    await click(page, 'Cancel');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Upload profile photo');
    await file.setInputFiles({ name: 'corrupt.png', mimeType: 'image/png', buffer: Buffer.from('invalid image') });
    await page.getByRole('dialog', { name: 'Upload failed' }).waitFor();
    await click(page, 'Try Again');
    await file.setInputFiles(path.join(root, 'public/design/auth/profile-sample.png'));
    await click(page, 'Save photo');
    assert.equal(await page.getByRole('button', { name: 'Replace profile photo' }).isVisible(), true);
    await page.getByPlaceholder('Choose a username').fill('aanya');
    await click(page, 'Continue');
    assert.match(await page.getByRole('alert').innerText(), /already taken/);
    await click(page, 'aanya.kapoor');
    await click(page, 'Continue');
    assert.equal(await page.getByRole('heading', { name: "Here's your website" }).isVisible(), true);
  });
  for (const [width, height] of [[1440,960],[1366,768],[1920,1080],[1024,768],[768,1024],[390,844],[375,812]]) {
    const { page, context } = await scene(width, height);
    try {
      await profile(page);
      const size = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: innerWidth }));
      assert.ok(size.width <= width, `horizontal overflow ${width}: ${size.width}`);
      const action = page.getByRole('button', { name: 'Continue', exact: true });
      await action.scrollIntoViewIfNeeded();
      assert.equal(await action.isVisible(), true);
      await page.locator('input[type=file]').setInputFiles(path.join(root, 'public/design/auth/profile-sample.png'));
      const cropAction = page.getByRole('button', { name: 'Save photo' });
      await cropAction.scrollIntoViewIfNeeded();
      assert.equal(await cropAction.isVisible(), true);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `crop overflow at ${width}`);
      checks++;
      console.log('PASS responsive profile and crop', `${width}x${height}`);
    } finally { await context.close(); }
  }
  for (const [width, height] of [[1440,960],[1366,768],[1920,1080],[1024,768],[768,1024],[390,844],[375,812]]) {
    const { page, context } = await scene(width, height);
    try {
      await click(page, 'Use Mobile Number');
      await page.getByPlaceholder('+91 00000 00000').fill('9876543210');
      await click(page, 'Send Code');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `OTP overflow at ${width}`);
      await page.getByRole('button', { name: 'Verify' }).scrollIntoViewIfNeeded();
      assert.equal(await page.getByRole('button', { name: 'Verify' }).isVisible(), true);
      checks++;
      console.log('PASS responsive OTP', `${width}x${height}`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
console.log(`${checks} authentication checks passed`);
