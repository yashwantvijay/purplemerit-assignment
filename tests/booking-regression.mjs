import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const url = process.env.URL || 'http://localhost:5173';
const output = path.join(import.meta.dirname, 'visual', 'output', 'booking');
await fs.mkdir(output, { recursive: true });
let checks = 0;
function check(value, message) { assert.ok(value, message); checks++; }
async function login(page) {
  await page.goto(new URL('/auth', url).toString());
  await page.getByPlaceholder('you@email.com').fill('demo@example.com');
  await page.getByRole('button', { name: 'Continue with Email' }).click();
  await page.getByPlaceholder('Enter your password').fill('Creator@123');
  await page.getByRole('button', { name: 'Log In' }).click();
}
async function bounds(page, selector) { return page.locator(selector).first().evaluate(el => { const r=el.getBoundingClientRect(); return [r.x,r.y,r.width,r.height]; }); }
function near(actual, expected, label) { check(actual.every((value,i)=>Math.abs(value-expected[i])<=2), `${label}: ${actual.join(',')} expected ${expected.join(',')}`); }

try {
  const page = await browser.newPage({ viewport: { width:1440,height:1024 }, reducedMotion:'reduce' });
  page.setDefaultTimeout(7000);
  await login(page);
  check(await page.getByRole('heading',{name:'Get paid for your time, and let brands come to you'}).count()===1,'first-time intro');
  near(await bounds(page,'.booking-hero'),[306,118,1094,404],'hero');
  near(await bounds(page,'.booking-steps'),[306,542,1094,257],'steps');
  near(await bounds(page,'.booking-hero-art'),[984,170,360,300],'art');
  check(await page.locator('.booking-progress span').count()===2,'two progress indicators');
  check(await page.locator('.booking-art-avatar').innerText()==='P','illustration avatar');
  await page.screenshot({path:path.join(output,'intro-1440x1024.png')});
  await page.getByRole('button',{name:'Set up bookings'}).click();
  check(await page.getByRole('heading',{name:'Availability'}).count()===1,'intro setup opens availability');
  await page.getByRole('button',{name:'Bookings',exact:true}).first().click();
  check(await page.getByRole('heading',{name:'Bookings'}).count()===1,'availability back');
  await page.getByRole('button',{name:'Bookings',exact:true}).first().click();
  near(await bounds(page,'.booking-dashboard-body'),[300,309,1100,770],'dashboard body');
  near(await bounds(page,'.booking-request'),[300,381,736,200],'first request');
  near(await bounds(page,'.booking-request:nth-child(2)'),[300,593,736,170],'second request');
  near(await bounds(page,'.booking-upcoming'),[300,817,736,262],'upcoming');
  near(await bounds(page,'.booking-next'),[1060,309,340,191],'next call');
  check(await page.locator('.booking-sidebar').evaluate(el=>el.scrollHeight<=el.clientHeight),'sidebar fits at 1024 high');
  await page.screenshot({path:path.join(output,'dashboard-1440x1024.png')});
  await page.getByRole('button',{name:'View details'}).first().click();
  check(await page.getByRole('dialog',{name:'Priya Sharma request details'}).count()===1,'request details');
  await page.keyboard.press('Escape');
  check(await page.getByRole('dialog').count()===0,'Escape closes details');
  await page.getByRole('button',{name:'Accept',exact:true}).first().click();
  check(await page.locator('.booking-request').count()===1,'accept removes pending request');
  check(await page.locator('.booking-call-row').count()===4,'accept adds upcoming call');
  await page.reload();
  await page.getByRole('button',{name:'Bookings',exact:true}).first().click();
  check(await page.locator('.booking-call-row').count()===4,'call persists after refresh');
  await page.getByRole('button',{name:'Decline',exact:true}).first().click();
  await page.getByText('Other',{exact:true}).click();
  await page.getByRole('button',{name:'Decline request'}).click();
  check(await page.getByText('You’re all caught up.').count()===1,'decline removes second request');
  await page.getByRole('button',{name:'Account options for Karina Dang'}).click();
  await page.getByRole('dialog',{name:'Sign out'}).getByRole('button',{name:'Sign out'}).click();
  check(new URL(page.url()).pathname==='/' ,'sign out');
  await page.close();

  const legacy=await browser.newPage({viewport:{width:1440,height:1024}});
  await legacy.addInitScript(()=>{localStorage.hours='{"hours":[],"rules":[],"blocks":[],"zone":"Asia/Kolkata (IST)"}';localStorage.pending='[0,1]';localStorage.calls=JSON.stringify([["Kabir Singh","TODAY","5","4:00 – 4:30 PM","Video · 30 min · ₹1,500"]]);});
  await login(legacy);
  check(await legacy.locator('.booking-request').count()===2,'legacy pending migration');
  check(await legacy.locator('.booking-call-row').count()===1,'legacy calls migration');
  await legacy.close();

  for (const [width,height] of [[1920,1080],[1536,864],[1366,768],[1280,720],[1024,768],[768,1024],[390,844],[375,812]]) {
    const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
    const view=await context.newPage();
    await login(view);
    if (width<=1050) {
      await view.getByRole('button',{name:'Menu'}).click();
      check(await view.locator('.booking-sidebar').evaluate(el=>el.getBoundingClientRect().left>=0),`mobile menu opens ${width}`);
      await view.locator('.booking-sidebar-close').click();
      check(await view.getByRole('button',{name:'Menu'}).getAttribute('aria-expanded')==='false',`mobile menu closes ${width}`);
      check(await view.evaluate(()=>document.activeElement?.getAttribute('aria-label')==='Menu'),`mobile menu restores focus ${width}`);
      await view.getByRole('button',{name:'Menu'}).click();
    }
    await view.getByRole('button',{name:'Bookings',exact:true}).first().click();
    check(await view.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`no overflow ${width}`);
    check(await view.getByRole('button',{name:'Accept',exact:true}).first().isVisible(),`accept visible ${width}`);
    check(await view.getByRole('button',{name:'Account options for Karina Dang'}).count()===1,`account reachable ${width}`);
    if (height===768 && width>1050) {
      await view.getByRole('button',{name:'Learn & Earn'}).scrollIntoViewIfNeeded();
      check(await view.getByRole('button',{name:'Learn & Earn'}).isVisible(),`short sidebar navigation scrolls ${width}`);
      check(await view.getByRole('button',{name:'Account options for Karina Dang'}).isVisible(),`short sidebar account stays visible ${width}`);
    }
    if (width===390) await view.screenshot({path:path.join(output,'dashboard-390x844.png'),fullPage:true});
    if (width===1366) await view.screenshot({path:path.join(output,'dashboard-1366x768.png')});
    await context.close();
  }
  const zoom=await browser.newPage({viewport:{width:1440,height:1024}});
  await login(zoom); await zoom.getByRole('button',{name:'Bookings',exact:true}).first().click();
  await zoom.setViewportSize({width:1152,height:819});
  check(await zoom.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'125% effective CSS viewport has no horizontal overflow');
  await zoom.close();
  console.log(`PASS ${checks} booking checks`);
} finally { await browser.close(); }
