import {chromium} from '@playwright/test';
import fs from 'node:fs';
const base=process.env.PREVIEW_URL||'http://localhost:3000';
fs.mkdirSync('audit/screenshots',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext();const page=await context.newPage();const failures=[],checks=[],errors=[];
page.on('pageerror',e=>errors.push(e.message));
for(const width of [360,390,768,1024,1440]) {
 await page.setViewportSize({width,height:950});
 for(const route of ['/','/spouse-visa-solicitors/','/solicitors-in-east-london/','/contact-us/','/blog/']){
  const response=await page.goto(base+route);await page.evaluate(()=>document.fonts.ready);const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,h1:document.querySelectorAll('h1').length,loaded:[...document.images].filter(i=>i.loading!=='lazy').every(i=>i.complete&&i.naturalWidth>0),fonts:[...document.fonts].every(f=>f.status==='loaded'||f.status==='unloaded')}));
  if(response.status()!==200||result.overflow||result.h1!==1||!result.loaded||!result.fonts)failures.push({width,route,status:response.status(),...result});checks.push({width,route,...result});
 }
}
await page.setViewportSize({width:390,height:844});await page.goto(base+'/');
await page.getByRole('button',{name:'Open navigation'}).click();if(!await page.getByRole('navigation',{name:'Main navigation'}).isVisible())failures.push('Mobile navigation did not open');await page.locator('#main-navigation').getByText('Immigration',{exact:true}).click();await page.locator('#main-navigation').getByRole('link',{name:'View immigration law overview',exact:true}).click();await page.waitForURL('**/immigration-solicitors/');
if(await page.getByRole('button',{name:'Close navigation'}).count())failures.push('Mobile navigation stayed open after navigating');
await page.goto(base+'/');await page.getByRole('button',{name:'Open navigation'}).click();await page.keyboard.press('Escape');if(await page.getByRole('button',{name:'Open navigation'}).getAttribute('aria-expanded')!=='false')failures.push('Escape did not close menu');
await page.locator('.faqs summary').first().click();if(!await page.locator('.faqs details').first().evaluate(el=>el.open))failures.push('FAQ did not expand');
await page.goto(base+'/contact-us/');await page.getByRole('button',{name:'Prepare my enquiry'}).click();if(await page.locator('.draft-result').count())failures.push('Invalid form produced draft');
await page.getByLabel('Full name').fill('Review User');await page.getByLabel('Email address').fill('review@example.com');await page.getByLabel('Phone number').fill('07123 456789');await page.getByLabel('Legal service required').selectOption('Family law');await page.getByLabel('Brief description').fill('Please contact me to discuss an appointment about family arrangements.');await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Prepare my enquiry'}).click();const draft=await page.getByRole('link',{name:'Open draft in email app'}).getAttribute('href');if(!draft.startsWith('mailto:info@capitalonesolicitors.co.uk?')||!decodeURIComponent(draft).includes('Review User'))failures.push('Email draft incorrect');
await page.getByLabel('Full name').fill('Changed Name');if(await page.locator('.draft-result').count())failures.push('Stale draft remained after edit');
await page.goto(base+'/blog/');await page.getByRole('button',{name:'Family Law',exact:true}).click();if(await page.locator('.article-card').count()!==1)failures.push('Category filter failed');await page.getByRole('searchbox',{name:'Search blogs'}).fill('zzzz-no-result');if(!await page.getByText('No blogs match your search.').isVisible())failures.push('Empty search state missing');await page.getByRole('button',{name:'clear the filters'}).click();if(await page.locator('.article-card').count()!==7)failures.push('Reset filter failed');
const invalid=await page.goto(base+'/this-page-does-not-exist/');if(invalid.status()!==404)failures.push('Unknown URL did not return 404');
await page.goto(base+'/');await page.screenshot({path:'audit/screenshots/home-mobile.png',fullPage:true});await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:'audit/screenshots/home-desktop.png',fullPage:true});
const storage=await page.evaluate(()=>({cookies:document.cookie,local:localStorage.length,session:sessionStorage.length}));if(storage.cookies||storage.local||storage.session)failures.push('Unexpected browser storage');
if(errors.length)failures.push(...errors);const report={checked:'2026-12-09',viewportChecks:checks.length,interactionChecks:['mobile navigation','service dropdown','Escape to close','FAQ expansion','required form fields','email draft generation','stale draft clearing','category filter','empty search','reset filters','genuine 404','no browser storage'],failures,checks,storage};fs.writeFileSync('audit/browser-check.json',JSON.stringify(report,null,2));console.log(JSON.stringify({...report,checks:undefined},null,2));await browser.close();if(failures.length)process.exitCode=1;
