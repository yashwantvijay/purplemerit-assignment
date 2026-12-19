import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const viewports = [[1920,1080],[1536,864],[1366,768],[1280,720],[1024,768],[768,1024],[390,844],[375,812]];
const out = path.join(import.meta.dirname, 'output', 'responsive');
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const rows = [];
const url = process.env.URL || 'http://localhost:5173';
try {
  for (const [width,height] of viewports) {
    for (const scene of ['login','intro','availability','calls']) {
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      page.setDefaultTimeout(7000);
      const result = { scene, width, height };
      try {
        await page.clock.install({ time: new Date('2026-10-05T08:15:00Z') });
        await page.goto(new URL('/auth', url).toString(), { waitUntil: 'networkidle' });
        if (scene !== 'login') {
          await page.getByPlaceholder('you@email.com').fill('demo@example.com');
          await page.getByRole('button', { name: 'Continue with Email' }).click();
          await page.getByPlaceholder('Enter your password').fill('Creator@123');
          await page.getByRole('button', { name: 'Log In' }).click();
          if (scene === 'availability') await page.getByRole('button', { name: 'Set up bookings' }).click();
          if (scene === 'calls') {
            if (width <= 1050) await page.getByRole('button', { name: 'Menu' }).click();
            await page.getByRole('button', { name: 'Bookings', exact: true }).first().click();
          }
        }
        await page.evaluate(async () => { await document.fonts.ready; await Promise.all(Array.from(document.images, img => img.decode().catch(() => {}))); });
        await page.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s!important;transition-duration:0s!important;caret-color:transparent!important}' });
        result.documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        result.horizontalOverflow = result.documentWidth > width;
        if (scene === 'availability') result.coveredControls = await page.evaluate(() => [...document.querySelectorAll('.day button')].filter(button => { const rect=button.getBoundingClientRect(), el=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2); return el?.closest('.link'); }).length);
        await page.screenshot({ path: path.join(out, `${scene}-${width}x${height}.png`), animations: 'disabled' });
      } catch (error) { result.error = error.message.slice(0,300); }
      rows.push(result);
      await context.close();
      console.log(scene, `${width}x${height}`, result.error || `overflow=${result.horizontalOverflow} covered=${result.coveredControls ?? 0}`);
    }
  }
} finally { await browser.close(); }
await fs.writeFile(path.join(out,'results.json'), JSON.stringify(rows,null,2)+'\n');
if (rows.some(row=>row.error)) process.exitCode = 1;
