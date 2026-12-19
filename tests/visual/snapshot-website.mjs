import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const dir = path.join(import.meta.dirname, 'output', 'website');
await fs.mkdir(dir, { recursive: true });
const sizes = [[1440,1396],[1920,1080],[1536,864],[1366,768],[1280,720],[1024,768],[768,1024],[390,844],[375,812]];
for (const [width, height] of sizes.filter(([width]) => !process.argv[2] || process.argv[2].split(',').includes(String(width)))) {
  for (const route of ['/', '/setup']) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(new URL(route, process.env.URL || 'http://localhost:5173').toString(), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(dir, `${route === '/' ? 'landing' : 'setup'}-${width}x${height}.png`), fullPage: true });
    if (route === '/setup') console.log(width, await page.evaluate(() => Object.fromEntries(['.website-preview-position','.website-chrome','.website-customize','.website-themes'].map(selector => { const r=document.querySelector(selector).getBoundingClientRect(); return [selector,[r.x,r.y,r.width,r.height]]; }))));
    await page.close();
  }
}
await browser.close();
