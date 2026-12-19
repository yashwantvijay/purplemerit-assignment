import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
const base=process.env.URL||'http://localhost:5173';
const fixed=new Date('2026-10-05T08:15:00Z');
let checks=0;
function check(value,label){assert.ok(value,label);checks++;}
async function page(width=1440,height=1024){const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});const p=await context.newPage();p.setDefaultTimeout(8000);await p.clock.install({time:fixed});return {p,context};}
async function login(p,email='demo@example.com'){await p.goto(new URL('/auth',base).toString());await p.getByPlaceholder('you@email.com').fill(email);await p.getByRole('button',{name:'Continue with Email'}).click();await p.getByPlaceholder('Enter your password').fill('Creator@123');await p.getByRole('button',{name:'Log In'}).click();}
async function calls(p,email){await login(p,email);if(p.viewportSize()?.width<=1050)await p.getByRole('button',{name:'Menu'}).click();await p.getByRole('button',{name:'Bookings',exact:true}).first().click();}
async function rect(p,selector){return p.locator(selector).first().evaluate(el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});}
function near(actual,expected,label){check(actual.every((v,i)=>Math.abs(v-expected[i])<=2),`${label}: ${actual} expected ${expected}`);}
async function dialog(p){return p.getByRole('dialog',{name:/Decline .* request/});}

try{
  {
    const {p,context}=await page();await calls(p);
    const trigger=p.getByRole('button',{name:'View details'}).first();await trigger.click();
    check(await p.getByRole('dialog',{name:'Priya Sharma request details'}).count()===1,'Priya drawer opens');
    near(await rect(p,'.booking-details'),[940,0,500,1024],'drawer bounds');
    check(await p.locator('.booking-details').getByText('Fan since Aug 2026').count()===1,'fan tenure');
    check(await p.locator('.booking-details').getByText(/1 other request for this time/).count()===1,'conflict note');
    check(await p.evaluate(()=>document.body.style.overflow)==='hidden','body locked');
    await p.locator('.booking-details-close').focus();await p.keyboard.press('Shift+Tab');
    check(await p.evaluate(()=>document.activeElement?.textContent?.trim()==='Accept'),'focus wraps to last drawer action');
    await p.keyboard.press('Escape');
    check(await p.getByRole('dialog').count()===0,'Escape closes drawer');
    check(await trigger.evaluate(el=>document.activeElement===el),'focus restored to request trigger');
    await p.getByRole('button',{name:'View details'}).nth(1).click();
    check(await p.getByRole('dialog',{name:'Rohan Mehta request details'}).count()===1,'Rohan drawer opens');
    check(await p.locator('.booking-details').getByText('Booked 2 calls before').count()===1,'Rohan history');
    await p.locator('.booking-drawer-scrim').click({position:{x:20,y:20}});
    check(await p.getByRole('dialog').count()===0,'outside click closes drawer');
    await context.close();
  }
  {
    const {p,context}=await page();await calls(p);
    await p.getByRole('button',{name:'View details'}).first().click();
    await p.locator('.booking-details-footer').getByRole('button',{name:'Accept'}).click();
    check(await p.getByRole('dialog',{name:'Priya Sharma request details'}).count()===0,'drawer closes after acceptance');
    check(await p.locator('.booking-request').count()===1,'drawer acceptance removes selected request');
    check(await p.locator('.booking-call-row').count()===4,'drawer acceptance adds one call');
    await p.reload();await p.getByRole('button',{name:'Bookings',exact:true}).first().click();
    check(await p.locator('.booking-call-row').count()===4,'drawer acceptance persists');
    await context.close();
  }
  {
    const {p,context}=await page();await calls(p);
    await p.getByRole('button',{name:'View details'}).first().click();
    await p.locator('.booking-details-footer').getByRole('button',{name:'Decline'}).click();
    near(await rect(p,'.booking-decline'),[440,245,560,542],'decline modal bounds');
    check(await p.getByRole('radio',{name:'I’m not available then'}).isChecked(),'reference first reason selected');
    await p.getByRole('button',{name:'Cancel',exact:true}).click();
    check(await p.getByRole('dialog',{name:'Priya Sharma request details'}).count()===1,'cancel returns to drawer');
    await p.locator('.booking-details-footer').getByRole('button',{name:'Decline'}).click();
    await p.getByRole('radio',{name:'Other'}).check();
    await p.locator('#booking-decline-note').fill('Thanks, please try another date.');
    check(await p.getByText('32 / 300').count()===1,'live character count');
    await p.locator('.booking-send-link input').uncheck();
    await p.getByRole('button',{name:'Decline request'}).click();
    near(await rect(p,'.booking-toast'),[535,773,370,41],'refund toast at 1024');
    check(await p.locator('.booking-request').count()===1,'decline leaves Rohan');
    check(await p.locator('.booking-call-row').count()===3,'decline leaves upcoming calls');
    const data=await p.evaluate(()=>JSON.parse(localStorage.getItem('pm-booking:demo%40example.com:decisions')||'[]'));
    check(data.some(x=>x.requestId==='priya-oct-8'&&x.reason==='Other'&&x.sendLink===false&&x.note==='Thanks, please try another date.'),'decision metadata persists');
    await p.reload();await p.getByRole('button',{name:'Bookings',exact:true}).first().click();
    check(await p.locator('.booking-request').count()===1,'decline persists after refresh');
    await context.close();
  }
  {
    const {p,context}=await page(1440,1202);await calls(p);
    await p.getByRole('button',{name:'Decline',exact:true}).first().click();
    await p.getByRole('button',{name:'Decline request'}).click();
    near(await rect(p,'.booking-toast'),[535,951,370,41],'C32 toast');
    await p.getByRole('button',{name:'Undo'}).click();
    check(await p.locator('.booking-request').count()===2,'Undo restores request');
    await p.getByRole('button',{name:'Accept',exact:true}).first().evaluate(el=>{el.click();el.click()});
    check(await p.locator('.booking-call-row').count()===4,'duplicate accept prevented');
    check(await p.locator('.booking-request').count()===1,'accepted request removed');
    const call=await p.evaluate(()=>JSON.parse(localStorage.getItem('pm-booking:demo%40example.com:calls')||'[]').find(x=>x.id==='priya-oct-8'));
    check(call?.kind==='Video'&&call.minutes===30&&call.amount==='1,500'&&call.time.includes('4:00'),'accepted metadata accurate');
    await context.close();
  }
  {
    const {p,context}=await page();await login(p);
    await p.clock.fastForward(7500000);
    await p.getByRole('button',{name:'Open lobby'}).click();
    check(await p.getByRole('dialog',{name:'lobby'}).count()===1,'upcoming notification opens lobby');
    await p.keyboard.press('Escape');
    check(await p.getByRole('dialog',{name:'lobby'}).count()===0,'notification lobby closes with Escape');
    await context.close();
  }
  {
    const {p,context}=await page(1440,1202);await calls(p);
    await p.getByRole('button',{name:'More Kabir Singh'}).click();
    check(await p.getByRole('menu',{name:'More actions for Kabir Singh'}).count()===1,'context menu opens');
    const menu=await rect(p,'.booking-more-menu');check(menu[0]>=0&&menu[0]+menu[2]<=1440&&menu[1]>=0&&menu[1]+menu[3]<=1202,'menu stays in viewport');
    await p.keyboard.press('Escape');check(await p.getByRole('menu').count()===0,'menu Escape');
    check(await p.getByRole('button',{name:'More Kabir Singh'}).evaluate(el=>document.activeElement===el),'menu focus restored');
    await p.getByRole('button',{name:'More Ananya Rao'}).click();
    await p.getByRole('menuitem',{name:'Cancel call'}).click();
    check(await p.getByRole('dialog',{name:'cancel'}).count()===1,'selected call confirmation');
    await p.getByRole('button',{name:'Confirm cancellation'}).click();
    check(await p.locator('.booking-call-row').count()===2,'only one upcoming call removed');
    check(await p.getByText('Ananya Rao').count()===0,'selected Ananya removed');
    check(await p.getByText('Kabir Singh').count()>0,'Kabir preserved');
    await context.close();
  }
  {
    const {p,context}=await page();await login(p);
    await p.clock.fastForward(7499000);
    check(await p.locator('.booking-call-notification').count()===0,'before ten-minute boundary');
    await p.clock.fastForward(2000);
    check(await p.locator('.booking-call-notification').count()===1,'upcoming notification on intro');
    near(await rect(p,'.booking-call-notification'),[1056,24,360,137],'upcoming notification bounds');
    await p.getByRole('button',{name:'Remind me in 5 min'}).click();
    check(await p.locator('.booking-call-notification').count()===0,'reminder snoozes notification');
    await p.getByRole('button',{name:'Set up bookings'}).click();
    await p.clock.fastForward(300000);
    check(await p.locator('.booking-call-notification').count()===1,'reminder appears on availability');
    await p.getByRole('button',{name:'Dismiss call notification'}).click();
    await p.reload();
    check(await p.locator('.booking-call-notification').count()===0,'upcoming dismissal persists refresh');
    await p.clock.fastForward(300000);
    check(await p.locator('.booking-call-notification.live').count()===1,'live notification appears after upcoming dismissal');
    near(await rect(p,'.booking-call-notification'),[1056,24,360,157],'live notification bounds');
    check(await p.getByRole('button',{name:'Join now'}).isEnabled(),'live join enabled');
    await p.getByRole('button',{name:'Dismiss',exact:true}).click();
    await p.reload();check(await p.locator('.booking-call-notification').count()===0,'live dismissal persists');
    await context.close();
  }
  {
    const {p,context}=await page(1440,1202);await calls(p);
    await p.clock.fastForward(7620000);
    check(await p.locator('.booking-next').getByRole('button',{name:'Join call'}).isEnabled(),'C48 join window');
    check(await p.locator('.booking-call-row').first().getByText('Starts in 8 min').count()===1,'row synchronized at eight minutes');
    await p.clock.fastForward(600000);
    check(await p.locator('.booking-next.live').getByRole('button',{name:'Join now'}).isEnabled(),'C50 live card');
    check(await p.locator('.booking-call-row').first().getByRole('button',{name:'Join now'}).isEnabled(),'C50 live row');
    check(await p.locator('.booking-next').getByText('Started 2 min ago').count()===1,'elapsed label');
    await p.locator('.booking-call-row').first().getByRole('button',{name:'Join now'}).click();
    check(await p.getByRole('dialog',{name:'lobby'}).count()===1,'lobby action opens demo dialog');
    await context.close();
  }
  {
    const {p,context}=await page();await calls(p);
    await p.getByRole('button',{name:'Decline',exact:true}).first().click();await p.getByRole('button',{name:'Decline request'}).click();
    await p.getByRole('button',{name:'Account options for Karina Dang'}).click();await p.getByRole('dialog',{name:'Sign out'}).getByRole('button',{name:'Sign out'}).click();
    await login(p,'other@example.com');await p.getByRole('button',{name:'Bookings',exact:true}).first().click();
    check(await p.locator('.booking-request').count()===2,'other identity has clean requests');
    await p.getByRole('button',{name:'Account options for Karina Dang'}).click();await p.getByRole('dialog',{name:'Sign out'}).getByRole('button',{name:'Sign out'}).click();
    await calls(p);
    check(await p.locator('.booking-request').count()===1,'demo identity keeps its decision');
    await context.close();
  }
  for(const [width,height] of [[1920,1080],[1536,864],[1366,768],[1280,720],[1024,768],[768,1024],[390,844],[375,812]]){
    const {p,context}=await page(width,height);await calls(p);
    await p.getByRole('button',{name:'View details'}).first().click();
    check(await p.locator('.booking-details-footer').getByRole('button',{name:'Accept'}).isVisible(),`drawer footer ${width}`);
    check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`drawer no horizontal overflow ${width}`);
    await p.locator('.booking-details-footer').getByRole('button',{name:'Decline'}).click();
    check(await p.getByRole('button',{name:'Decline request'}).isVisible(),`decline action reachable ${width}`);
    await p.keyboard.press('Escape');check(await p.getByRole('dialog',{name:'Priya Sharma request details'}).count()===1,`decline Escape returns drawer ${width}`);
    await context.close();
  }
  console.log(`PASS ${checks} Phase 3B interaction checks`);
}finally{await browser.close();}
