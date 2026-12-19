import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
const base=process.env.URL||'http://localhost:5173';
let count=0;
const check=(value,label)=>{assert.ok(value,label);count++;};
const near=(actual,expected,label)=>check(actual.every((value,index)=>Math.abs(value-expected[index])<=2),`${label}: ${actual} expected ${expected}`);
async function rect(page,selector){return page.locator(selector).first().evaluate(element=>{const box=element.getBoundingClientRect();return [box.x,box.y,box.width,box.height]});}
async function start(width=1440,height=1024,email='demo@example.com'){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  const page=await context.newPage();page.setDefaultTimeout(8000);page.setDefaultNavigationTimeout(30000);
  await page.clock.install({time:new Date('2026-10-05T08:15:00Z')});
  await page.goto(new URL('/auth',base).toString(),{waitUntil:'domcontentloaded'});
  await page.getByPlaceholder('you@email.com').fill(email);
  await page.getByRole('button',{name:'Continue with Email'}).click();
  await page.getByPlaceholder('Enter your password').fill('Creator@123');
  await page.getByRole('button',{name:'Log In'}).click();
  await page.getByRole('button',{name:'Set up bookings'}).click();
  return {context,page};
}
async function addMonday(page){await page.getByRole('button',{name:'Add Monday'}).click();}
async function confirmMonday(page){await page.getByRole('button',{name:'Confirm Monday hours'}).click();}

try {
  {
    const {context,page}=await start();
    near(await rect(page,'.availability-weekly'),[300,148,716,599],'C5 weekly card');
    near(await rect(page,'.unavailable-card'),[1040,148,360,220],'C5 unavailable card');
    check(await page.locator('.availability-save').isDisabled(),'unchanged save disabled');
    check(await page.locator('.availability-day').count()===7,'seven days');
    check(!(await page.getByRole('checkbox',{name:'Sunday'}).isChecked()),'Sunday initially unavailable');
    await addMonday(page);
    near(await rect(page,'.availability-time-menu'),[483,388,190,247],'C25 time menu');
    check(await page.getByRole('option',{name:/6:00 PM/}).isDisabled(),'occupied start marked in use');
    check(await page.getByRole('option',{name:'7:00 PM'}).getAttribute('aria-selected')==='true','7 PM selected');
    await page.getByRole('button',{name:'Cancel Monday hours'}).click();
    check(await page.locator('.availability-save').isDisabled(),'cancelling leaves hours unchanged');
    await addMonday(page);await confirmMonday(page);
    check(await page.locator('.availability-save').isEnabled(),'confirmed hours are dirty');
    check(await page.locator('.availability-day').first().getByText('7:00 PM – 9:00 PM').count()===1,'new block committed');
    await page.getByRole('button',{name:'7:00 PM – 9:00 PM'}).evaluate(element=>element.click());
    await page.getByRole('button',{name:'Remove Monday hours'}).click();
    check(await page.locator('.availability-save').isDisabled(),'remove restores baseline');
    await page.locator('.availability-rule select').first().selectOption('30 min');
    check(await page.locator('.availability-save').isEnabled(),'rule change dirties form');
    await page.getByRole('button',{name:'Reset to recommended'}).click();
    check(await page.locator('.availability-save').isDisabled(),'reset restores recommended rule');
    await page.getByLabel('Timezone').selectOption('UTC');
    check(await page.locator('.availability-save').isEnabled(),'timezone is editable');
    await page.getByLabel('Timezone').selectOption('Asia/Kolkata (IST)');
    await page.getByRole('button',{name:'Open'}).click();
    check(await page.getByRole('dialog',{name:'Booking page preview'}).count()===1,'preview opens');
    await page.getByRole('button',{name:'Close preview'}).click();
    await context.close();
  }
  {
    const {context,page}=await start();
    await page.locator('.availability-copy').first().click();
    near(await rect(page,'.availability-copy-popover'),[711,336,280,363],'C26 copy popover');
    check(await page.getByRole('button',{name:'Copy to 4 days'}).isEnabled(),'four initial targets');
    await page.keyboard.press('Escape');
    check(await page.locator('.availability-copy-popover').count()===0,'copy Escape');
    await page.locator('.availability-copy').first().click();await page.getByRole('button',{name:'Copy to 4 days'}).click();
    await page.locator('.availability-copy').nth(1).click();
    near(await rect(page,'.availability-copy-popover'),[711,394,280,421],'C26b repeat popover');
    for(const day of ['Monday','Wednesday','Thursday','Friday'])check(await page.locator('.availability-copy-popover').getByLabel(day).isDisabled(),`${day} matching disabled`);
    check(await page.getByRole('button',{name:'Copy to Saturday'}).isEnabled(),'Saturday only actionable target');
    await page.locator('.availability-copy-popover').getByLabel('Saturday').uncheck();
    check(await page.getByRole('button',{name:'Copy to 0 days'}).isDisabled(),'no actionable targets disables copy');
    await page.locator('.availability-copy-popover').getByLabel('Sunday').check();
    check(await page.getByRole('button',{name:'Copy to Sunday'}).isEnabled(),'Sunday independently selectable');
    await page.getByRole('button',{name:'Copy to Sunday'}).click();
    check(await page.getByRole('checkbox',{name:'Sunday'}).isChecked(),'copy turns Sunday on');
    await page.getByRole('button',{name:'Save availability'}).click();
    await page.getByText('Availability saved · Your booked calls stay as they are').waitFor();
    near(await rect(page,'.booking-toast.availability-saved'),[529,951,382,41],'C40b saved toast');
    await page.reload();
    await page.getByRole('button',{name:'Manage availability & Pricing'}).click();
    check(await page.getByRole('checkbox',{name:'Sunday'}).isChecked(),'saved Sunday survives refresh');
    check(await page.locator('.availability-save').isDisabled(),'saved state clean after refresh');
    await context.close();
  }
  {
    const {context,page}=await start();
    await addMonday(page);await confirmMonday(page);
    await page.getByRole('button',{name:'Bookings',exact:true}).last().click();
    near(await rect(page,'.availability-unsaved-modal'),[500,405,440,214],'C41 leave dialog');
    await page.getByRole('button',{name:'Keep editing'}).click();
    check(await page.getByText('7:00 PM – 9:00 PM').count()===1,'keep editing preserves draft');
    await page.getByRole('button',{name:'Pricing'}).click();
    near(await rect(page,'.availability-unsaved-modal'),[500,405,440,214],'C42 tab dialog');
    await page.getByRole('button',{name:'Stay on Availability'}).click();
    check(await page.getByText('7:00 PM – 9:00 PM').count()===1,'stay preserves draft');
    await page.getByRole('button',{name:'Pricing'}).click();await page.getByRole('button',{name:'Discard'}).click();
    check(await page.getByRole('heading',{name:'Pricing'}).count()===1,'discard reaches Pricing');
    await page.getByRole('button',{name:'Back to Availability'}).click();
    check(await page.getByText('7:00 PM – 9:00 PM').count()===0,'discard restores saved hours');
    await addMonday(page);await confirmMonday(page);
    await page.getByRole('button',{name:'Pricing'}).click();await page.getByRole('button',{name:'Save availability'}).last().click();
    await page.getByRole('heading',{name:'Pricing'}).waitFor();
    check(await page.evaluate(()=>JSON.parse(localStorage.getItem('pm-booking:demo%40example.com:hours')).hours[0].length===3),'save before Pricing persists');
    await context.close();
  }
  {
    const {context,page}=await start();
    await page.getByRole('button',{name:'Add unavailable days'}).click();
    near(await rect(page,'.availability-calendar-modal'),[440,60,560,793],'C27 calendar modal');
    near(await rect(page,'.availability-calendar'),[468,153,504,312],'C27 calendar');
    check(await page.getByRole('button',{name:'October 15, 2026, unavailable'}).isDisabled(),'existing block disabled');
    await page.getByRole('button',{name:'Next month'}).click();check(await page.getByText('November 2026').count()===1,'next month');
    await page.getByRole('button',{name:'Previous month'}).click();
    await page.getByRole('button',{name:'October 20, 2026'}).click();await page.getByRole('button',{name:'October 22, 2026'}).click();
    check(await page.getByText('3 days selected').count()===1,'three day selection');
    check(await page.getByText('2 booked calls fall on these days').count()===1,'booking conflict warning');
    await page.getByPlaceholder('e.g. Goa shoot').fill('Goa shoot');
    await page.getByRole('button',{name:'Add unavailable days'}).last().click();
    check(await page.getByText('Goa shoot').count()===1,'new unavailable block added');
    await page.getByRole('button',{name:'Save availability'}).click();await page.getByText('Availability saved · Your booked calls stay as they are').waitFor();
    await page.reload();await page.getByRole('button',{name:'Manage availability & Pricing'}).click();
    check(await page.getByText('Goa shoot').count()===1,'date block persists refresh');
    await context.close();
  }
  {
    const {context,page}=await start(390,844);
    await page.getByRole('button',{name:'Add unavailable days'}).click();
    check(await page.getByRole('button',{name:'Add unavailable days'}).last().isVisible(),'mobile calendar action visible');
    check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile no horizontal overflow');
    await page.keyboard.press('Escape');
    await page.getByRole('button',{name:'Add Monday'}).click();
    check(await page.getByRole('button',{name:'Confirm Monday hours'}).isVisible(),'mobile time confirm visible');
    await context.close();
  }
  {
    const {context,page}=await start();
    await addMonday(page);await confirmMonday(page);
    await page.getByRole('button',{name:'Bookings',exact:true}).last().click();
    await page.getByRole('button',{name:'Save and leave'}).click();
    await page.getByRole('heading',{name:'Bookings'}).waitFor();
    await page.getByRole('button',{name:'Manage availability & Pricing'}).click();
    check(await page.getByText('7:00 PM – 9:00 PM').count()===1,'save and leave persists hours');
    await page.getByLabel('Timezone').selectOption('UTC');
    await page.getByRole('button',{name:'Save availability'}).click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('pm-booking:demo%40example.com:hours')||'{}').zone==='UTC');
    await page.getByRole('button',{name:'Account options for Karina Dang'}).click();
    await page.getByRole('dialog',{name:'Sign out'}).getByRole('button',{name:'Sign out'}).click();
    await page.goto(new URL('/auth',base).toString(),{waitUntil:'domcontentloaded'});
    await page.getByPlaceholder('you@email.com').fill('other@example.com');
    await page.getByRole('button',{name:'Continue with Email'}).click();
    await page.getByPlaceholder('Enter your password').fill('Creator@123');
    await page.getByRole('button',{name:'Log In'}).click();
    await page.getByRole('button',{name:'Set up bookings'}).click();
    check(await page.getByLabel('Timezone').inputValue()==='Asia/Kolkata (IST)','other identity has default timezone');
    check(await page.getByText('7:00 PM – 9:00 PM').count()===0,'other identity has separate hours');
    await page.getByRole('button',{name:'Account options for Karina Dang'}).click();
    await page.getByRole('dialog',{name:'Sign out'}).getByRole('button',{name:'Sign out'}).click();
    await page.goto(new URL('/auth',base).toString(),{waitUntil:'domcontentloaded'});
    await page.getByPlaceholder('you@email.com').fill('demo@example.com');
    await page.getByRole('button',{name:'Continue with Email'}).click();
    await page.getByPlaceholder('Enter your password').fill('Creator@123');
    await page.getByRole('button',{name:'Log In'}).click();
    await page.getByRole('button',{name:'Manage availability & Pricing'}).click();
    check(await page.getByLabel('Timezone').inputValue()==='UTC','original identity keeps timezone');
    await context.close();
  }
  console.log(`PASS ${count} availability checks`);
} finally {await browser.close();}
