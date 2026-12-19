import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.resolve(import.meta.dirname, '../..');
const frames = JSON.parse(await fs.readFile(path.join(import.meta.dirname, 'frames.json'), 'utf8'));
const audit = await fs.readFile(path.join(root, 'DESIGN_AUDIT.md'), 'utf8');
const out = path.join(import.meta.dirname, 'output');
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const url = process.env.URL || 'http://localhost:5173';
const referenceDir = process.env.FIGMA_EXPORTS;
const flags = new Set(process.argv.slice(2));
const wanted = process.env.NODES?.split(',').map(x => x.trim().replace(':', '-'));

async function ready(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, async img => {
      if (!img.complete) await new Promise(resolve => { img.addEventListener('load', resolve, { once: true }); img.addEventListener('error', resolve, { once: true }); });
      if (img.complete && img.naturalWidth) await img.decode().catch(() => {});
    }));
  });
}
async function click(page, name) { await page.getByRole('button', { name, exact: true }).first().click(); }
async function email(page, address, password) {
  await page.getByPlaceholder('you@email.com').fill(address);
  await click(page, 'Continue with Email');
  if (password !== undefined) await page.getByPlaceholder(address.startsWith('new') ? 'Create a password' : 'Enter your password').fill(password);
}
async function profile(page, photo = false) {
  await email(page, 'new.creator@example.com', 'Aanya@123');
  await click(page, 'Create Account');
  await page.getByPlaceholder('First name').fill('Aanya');
  await page.getByPlaceholder('Last name').fill('Kapoor');
  await page.getByPlaceholder('Choose a username').fill('aanya');
  if (photo) {
    await page.locator('input[type=file]').setInputFiles(path.join(root, 'public/design/auth/profile-sample.png'));
    await page.locator('#crop').evaluate(img => img.decode());
  }
}
async function signed(page) { await email(page, 'demo@example.com', 'Creator@123'); await click(page, 'Log In'); }
async function hours(page) { await signed(page); await click(page, 'Set up bookings'); }
async function calls(page) { await signed(page); await click(page, 'Bookings'); }
async function copy(page) { await hours(page); await click(page, 'Copy'); }
async function markDirty(page) { await page.getByRole('button', { name: 'Add Monday' }).click(); }
async function commitHours(page) { await markDirty(page); await page.getByRole('button', { name: 'Confirm Monday hours' }).click(); }

async function reach(page, id) {
  switch (id) {
    case '1:2413': case '1:2490': return 'exact state';
    case '1:2436': await email(page, 'aanya@example.com'); return 'exact state';
    case '1:2453': await email(page, 'new.creator@example.com'); return 'exact state';
    case '1:2469': await profile(page); return 'exact state';
    case '1:2514': await click(page, 'Use Mobile Number'); await page.getByPlaceholder('+91 00000 00000').fill('9876543210'); await click(page, 'Send Code'); return 'exact state';
    case '1:2533': await click(page, 'Use Mobile Number'); return 'exact state';
    case '1:2566': await profile(page); await page.locator('input[type=file]').setInputFiles({ name: 'oversize.png', mimeType: 'image/png', buffer: Buffer.alloc(5242881) }); return 'implemented state';
    case '1:2614': await profile(page); await page.locator('input[type=file]').setInputFiles({ name: 'corrupt.png', mimeType: 'image/png', buffer: Buffer.from('invalid image') }); await page.getByText('Upload failed', { exact: true }).first().waitFor(); return 'implemented state';
    case '1:2590': await profile(page); await page.getByPlaceholder('Choose a username').fill('aanya.kapoor'); await click(page, 'Continue'); return 'implemented state';
    case '1:2656': await page.getByPlaceholder('you@email.com').fill('aanya@example.com'); return 'exact state';
    case '1:2679': await click(page, 'Use Mobile Number'); await page.getByPlaceholder('+91 00000 00000').fill('+91 98765 43210'); return 'exact state';
    case '1:2695': await email(page, 'aanya@example.com', 'Creator@123'); return 'exact state';
    case '1:2712': await email(page, 'new.creator@example.com', 'Aanya@123'); return 'exact state';
    case '1:2728': await profile(page); return 'exact state';
    case '1:2749': await click(page, 'Use Mobile Number'); await page.getByPlaceholder('+91 00000 00000').fill('9876543210'); await click(page, 'Send Code'); await page.getByLabel('Digit 1').fill('482916'); return 'exact state';
    case '1:2774': await profile(page, true); await click(page, 'Save photo'); return 'implemented state';
    case '1:2795': return 'standalone reference fixture';
    case '1:3392': await profile(page, true); return 'implemented state';
    case '1:3447': await email(page, 'aanya@example.com'); await click(page, 'Forgot password?'); return 'exact state';
    case '1:3459': await email(page, 'aanya@example.com'); await click(page, 'Forgot password?'); await click(page, 'Send Reset Link'); return 'exact state';
    case '1:3472': await email(page, 'new.creator@example.com', 'weak123'); await click(page, 'Create Account'); return 'implemented state';
    case '1:3492': await email(page, 'aanya@example.com', 'badpass'); await click(page, 'Log In'); return 'implemented state';
    case '1:3512': await click(page, 'Use Mobile Number'); await page.getByPlaceholder('+91 00000 00000').fill('9876543210'); await click(page, 'Send Code'); await page.getByLabel('Digit 1').fill('482916'); await click(page, 'Verify'); return 'implemented state';
    case '1:3540': await profile(page); await click(page, 'Continue'); return 'implemented state';
    case '1:3572': await page.getByPlaceholder('you@email.com').fill('aanya.kapoor'); await click(page, 'Continue with Email'); return 'implemented state';
    case '1:3628': await calls(page); return 'exact state';
    case '1:3907': await calls(page); await click(page, 'View details'); return 'implemented state';
    case '1:4229': await calls(page); await click(page, 'Decline'); await page.getByText('Other', { exact: true }).click(); await click(page, 'Decline request'); return 'implemented state';
    case '1:4503': await calls(page); await click(page, 'Decline'); return 'implemented state';
    case '1:4803': await calls(page); await page.getByRole('button', { name: 'More Kabir Singh' }).click(); return 'implemented state';
    case '1:5051': case '1:5333': await calls(page); await page.clock.fastForward(id === '1:5051' ? 7620000 : 8220000); await page.getByRole('button', { name: 'Dismiss call notification' }).click(); return 'implemented state';
    case '1:5615': case '1:5730': await signed(page); await page.clock.fastForward(id === '1:5615' ? 7500000 : 8220000); await page.locator('.booking-call-notification').waitFor(); return 'implemented state';
    case '1:5849': await copy(page); return 'implemented state';
    case '1:6096': await hours(page); await markDirty(page); return 'implemented state';
    case '1:6338': await signed(page); return 'exact state';
    case '1:6470': await hours(page); return 'exact state';
    case '1:6700': await copy(page); await click(page, 'Copy to 4 days'); await page.locator('.availability-copy').nth(1).click(); return 'implemented state';
    case '1:6958': await hours(page); await commitHours(page); await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000); await click(page, 'Save availability'); return 'implemented state';
    case '1:7171': await hours(page); await commitHours(page); await click(page, 'Save availability'); await page.locator('.booking-toast.availability-saved').waitFor(); return 'implemented state';
    case '1:7380': await hours(page); await commitHours(page); await click(page, 'Bookings'); return 'implemented state';
    case '1:7616': await hours(page); await commitHours(page); await click(page, 'Pricing'); return 'implemented state';
    case '1:7926': await hours(page); await click(page, 'Add unavailable days'); await page.getByRole('button',{name:'October 20, 2026'}).click(); await page.getByRole('button',{name:'October 22, 2026'}).click(); await page.getByPlaceholder('e.g. Goa shoot').fill('Goa shoot'); return 'implemented state';
    default: return 'missing, no reachable state';
  }
}

const results = [];
try {
  for (const frame of frames) {
    if (wanted && !wanted.includes(frame.id.replace(':', '-'))) continue;
    const filename = frame.id.replace(':', '-') + '.png';
    const row = { ...frame, file: filename, capture: 'missing', bounds: null, comparison: 'no authentic Figma export supplied' };
    if (frame.status === 'Missing' && !['1:2490','1:2614','1:5615','1:5730','1:7616'].includes(frame.id)) { results.push(row); continue; }
    const context = await browser.newContext({ viewport: { width: frame.width, height: frame.height }, reducedMotion: 'reduce', deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    try {
      await page.clock.install({ time: new Date('2026-10-05T08:15:00Z') });
      await page.goto(new URL(frame.id === '1:2490' ? '/' : frame.id === '1:2795' ? '/setup' : '/auth', url).toString(), { waitUntil: 'networkidle' });
      row.capture = await reach(page, frame.id);
      if (!row.capture.startsWith('missing')) {
        await ready(page);
        await page.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;caret-color:transparent!important}' });
        await page.screenshot({ path: path.join(out, filename), animations: 'disabled' });
        const section = audit.split(`### [${frame.id}]`)[1];
        const match = section?.match(/\*\*Bounds\*\* · ([^`]+) `([\d.,]+)`/);
        const selectorById = {
          '1:3628': '.booking-dashboard-body', '1:3907': '.booking-details', '1:4229': '.booking-toast',
          '1:4503': '.booking-decline', '1:4803': '.booking-more-menu', '1:5051': '.booking-next',
          '1:5333': '.booking-next', '1:5849': '.availability-copy-popover', '1:6096': '.availability-time-inputs > button',
          '1:5615': '.booking-call-notification', '1:5730': '.booking-call-notification',
          '1:6338': '.booking-hero', '1:6470': '.availability-weekly', '1:6700': '.availability-copy-popover',
          '1:6958': '.availability-save.saving', '1:7171': '.booking-toast',
          '1:7380': '.availability-unsaved-modal', '1:7616': '.availability-unsaved-modal', '1:7926': '.availability-calendar-modal', '1:2614': '.crop-dialog', '1:3392': '.crop-dialog',
          '1:2490': '.landing-nav', '1:2795': '.website-chrome',
        };
        const selector = selectorById[frame.id] || (+frame.id.split(':')[1] < 3600 ? '.login' : null);
        if (match && selector) {
          row.bounds = await page.locator(selector).first().evaluate(el => {
            const r = el.getBoundingClientRect(), s = getComputedStyle(el);
            return { x: r.x, y: r.y, width: r.width, height: r.height, font: s.font, color: s.color, background: s.backgroundColor, border: s.border, radius: s.borderRadius, shadow: s.boxShadow };
          });
          row.figmaBounds = match[2].split(',').map(Number);
          const measured = [row.bounds.x, row.bounds.y, row.bounds.width, row.bounds.height];
          row.boundsDelta = measured.map((value, i) => Math.round((value - row.figmaBounds[i]) * 10) / 10);
        }
        const detailSelectors = {
          '1:3907': [
            ['Drawer', '.booking-details', [940,0,500,1024]],
            ['Avatar', '.booking-details-avatar', [968,28,52,52]],
            ['Head', '.booking-details-head', [968,28,444,72]],
            ['Call row', '.booking-detail-row', [968,141,444,36]],
            ['Message', '.booking-details-message', [968,352,444,92]],
            ['Footer', '.booking-details-footer', [968,937,444,59]],
          ],
          '1:4229': [
            ['Metrics', '.booking-metrics', [300,111,1093,158]],
            ['Dashboard body', '.booking-dashboard-body', [300,293,1100,576]],
            ['Remaining request', '.booking-request', [300,360,736,197]],
            ['Upcoming list', '.booking-upcoming', [300,607,736,262]],
            ['Right stats', '.booking-post-stats', [1060,293,340,277]],
            ['Next call', '.booking-next', [1060,586,340,191]],
            ['AI banner', '.booking-agent', [1060,793,340,60]],
            ['Refund toast', '.booking-toast', [535,951,370,41]],
          ],
          '1:4503': [
            ['Modal', '.booking-decline', [440,245,560,542]],
            ['Head', '.booking-decline-head', [468,273,504,45]],
            ['Reason', '.booking-reason', [468,336,504,99]],
            ['Message', '.booking-decline-message', [468,453,504,137]],
            ['Link', '.booking-send-link', [468,608,504,36]],
            ['Refund', '.booking-refund', [468,662,504,37]],
            ['Actions', '.booking-decline-actions', [468,717,504,42]],
          ],
          '1:4803': [['More menu', '.booking-more-menu', null]],
          '1:5051': [['Next call', '.booking-next', [1060,309,340,191]], ['Join button', '.booking-next button', [1080,419,300,33]]],
          '1:5333': [['Next call', '.booking-next', [1060,309,340,191]], ['Join button', '.booking-next button', [1080,419,300,33]]],
          '1:5615': [['Upcoming notification', '.booking-call-notification', [1056,24,360,137]], ['Avatar', '.booking-notification-avatar', [1073,41,40,40]], ['Actions', '.booking-notification-actions', [1073,109,326,35]]],
          '1:5730': [['Live notification', '.booking-call-notification', [1056,24,360,157]], ['Avatar', '.booking-notification-avatar', [1073,41,40,40]], ['Actions', '.booking-notification-actions', [1073,129,326,35]]],
          '1:5849': [['Copy popover', '.availability-copy-popover', [711,336,280,363]]],
          '1:6096': [['Weekly card', '.availability-weekly', [300,148,716,649]], ['Start time', '.availability-time-inputs > button', [483,309,92,34]], ['Time menu', '.availability-time-menu', [483,388,190,247]]],
          '1:6470': [['Weekly card', '.availability-weekly', [300,148,716,599]], ['Unavailable card', '.unavailable-card', [1040,148,360,220]], ['Rules card', '.rules-card', [1040,384,360,257]], ['Barter card', '.barter-card', [1040,657,360,189]]],
          '1:6700': [['Repeat popover', '.availability-copy-popover', [711,394,280,421]]],
          '1:6958': [['Saving button', '.availability-save', [1308,76.5,92,40]]],
          '1:7171': [['Saved toast', '.booking-toast.availability-saved', [529,951,382,41]]],
          '1:7380': [['Leave dialog', '.availability-unsaved-modal', [500,405,440,214]]],
          '1:7616': [['Tab dialog', '.availability-unsaved-modal', [500,405,440,214]]],
          '1:7926': [['Calendar modal', '.availability-calendar-modal', [440,60,560,793]], ['Calendar', '.availability-calendar', [468,153,504,312]], ['Conflict panel', '.availability-calendar-conflicts', null]],
          '1:6338': [
            ['Sidebar', '.booking-sidebar', [0,0,266,1024]],
            ['Brand mark', '.booking-brand-mark', [20,24,24,24]],
            ['Intro header', '.booking-intro-head', [306,40,1094,78]],
            ['Hero', '.booking-hero', [306,118,1094,404]],
            ['Hero art', '.booking-hero-art', [984,170,360,300]],
            ['Booking card', '.booking-art-card', [1018.3,240,265.3,122.5]],
            ['Decline action', '.booking-art-actions span:first-child', null],
            ['Accept action', '.booking-art-actions span:last-child', null],
            ['Nike notice', '.booking-art-notice', [1134,380,162,26]],
            ['Outer orbit', '.booking-orbit-one', [1004,110,420,420]],
            ['Progress', '.booking-progress', [1236,567,60,4]],
            ['Sidebar active row', '.booking-nav-row.active', [21,251,224,44]],
            ['Account', '.booking-account', [21,936,224,63]],
            ['Steps', '.booking-steps', [306,542,1094,257]],
          ],
          '1:3628': [
            ['Sidebar', '.booking-sidebar', [0,0,266,1024]],
            ['Brand mark', '.booking-brand-mark', [20,24,24,24]],
            ['Header', '.booking-dashboard-head', [300,32,1100,87]],
            ['Metrics', '.booking-metrics', [300,119,1093,158]],
            ['First metric', '.booking-metric', [300,119,255.25,134]],
            ['Dashboard body', '.booking-dashboard-body', [300,309,1100,770]],
            ['First request', '.booking-request', [300,381,736,200]],
            ['Second request', '.booking-request:nth-child(2)', [300,593,736,170]],
            ['Upcoming heading', '.booking-upcoming-head', [300,787,736,30]],
            ['Request avatar', '.booking-request .booking-portrait', null],
            ['Upcoming', '.booking-upcoming', [300,817,736,262]],
            ['Upcoming row', '.booking-call-row', null],
            ['Next call', '.booking-next', [1060,309,340,191]],
            ['AI banner', '.booking-agent', [1060,516,340,60]],
            ['Sidebar active row', '.booking-nav-row.active', [21,251,224,44]],
            ['Account', '.booking-account', [21,936,224,63]],
          ],
          '1:2490': [
            ['Logo', '.landing-logo', [24,20.5,110,24]],
            ['Nav links', '.landing-links', [416.7,24,250,17]],
            ['Hero', '.landing-hero', [0,65,1440,1331]],
            ['Eyebrow', '.landing-eyebrow', [615,161,210,15]],
            ['Headline', '.landing-hero h1', [340,196,760,116]],
            ['Description', '.landing-description', [440,332,560,44]],
            ['Actions', '.landing-actions', [588,396,264,43]],
            ['Media', '.landing-media', [220,459,1000,460]],
          ],
          '1:2795': [
            ['Heading', '.website-setup > h1', [0,40,1440,36]],
            ['Intro', '.website-setup-intro', [0,80,1440,18]],
            ['Browser chrome', '.website-chrome', [48,140,800,763]],
            ['Chrome bar', '.website-chrome-bar', [48,140,800,44]],
            ['Preview navigation', '.website-site-nav', [48,184,791,39.55]],
            ['Profile card', '.website-profile-card', [91.94,251.02,210.93,341.67]],
            ['Highlights', '.website-highlights', [91.94,606.42,210.93,79.32]],
            ['Post filters', '.website-filters', [315.51,251.02,152.16,20.87]],
            ['Event banner', '.website-event', [630.26,251.02,164.79,153.81]],
            ['Customize panel', '.website-customize', [871,144,512,574]],
            ['Customize title', '.website-customize h2', [900,173,132,24]],
            ['Color options', '.website-themes', [900,301,240,67]],
            ['Font options', '.website-fonts', [900,432,454,209]],
            ['Benefits panel', '.website-benefits', [871,731,512,172]],
            ['Actions', '.website-setup-actions', [48,945,512,64]],
          ],
        };
        if (detailSelectors[frame.id]) {
          row.details = [];
          for (const [name, detailSelector, expected] of detailSelectors[frame.id]) {
            const actual = await page.locator(detailSelector).first().evaluate(el => {
              const r = el.getBoundingClientRect(), s = getComputedStyle(el);
              return { x:r.x, y:r.y, width:r.width, height:r.height, font:s.font, color:s.color, background:s.backgroundColor };
            });
            row.details.push({ name, expected, actual, delta: expected ? [actual.x,actual.y,actual.width,actual.height].map((n,i) => Math.round((n-expected[i])*10)/10) : null });
          }
        }
        if (referenceDir) {
          const original = path.join(referenceDir, filename);
          try { await fs.access(original); row.comparison = 'authentic export available, pixel comparison pending'; } catch {}
        }
      }
    } catch (error) { row.capture = 'failed'; row.error = error.message.slice(0, 400); }
    finally { await context.close(); }
    results.push(row);
    console.log(`${frame.id} ${row.capture}`);
  }
} finally { await browser.close(); }
await fs.writeFile(path.join(out, 'results.json'), JSON.stringify(results, null, 2) + '\n');
console.log('Captures', results.filter(r => r.capture !== 'missing' && r.capture !== 'failed').length, 'missing', results.filter(r => r.capture === 'missing').length, 'failed', results.filter(r => r.capture === 'failed').length);
if (flags.has('--strict') && results.some(r => r.capture === 'failed')) process.exitCode = 1;
