import {chromium} from '@playwright/test';
import fs from 'node:fs';

const base=process.env.PREVIEW_URL||'http://localhost:3100';
fs.mkdirSync('audit/screenshots',{recursive:true});
const titles=['Immigration & Expired Visas','Domestic Abuse & Legal Protection','Divorce & Separation','Spouse & Partner Visas','Child Arrangements & Custody'];
const browser=await chromium.launch({channel:'chrome',headless:true});
const failures=[];const checks=[];
try{
 const page=await browser.newPage();
 page.on('pageerror',error=>failures.push(error.message));
 for(const width of [360,390,768,1024,1440]){
  await page.setViewportSize({width,height:1000});
  await page.goto(base+'/');await page.evaluate(()=>document.fonts.ready);
  await page.getByRole('button',{name:'Pause rotation',exact:true}).click();
  let actionY;
  for(const title of titles){
   await page.getByRole('button',{name:`Show ${title}`,exact:true}).click();
   const state=await page.evaluate(()=>{
    const heading=document.querySelector('.hero-issue-heading').getBoundingClientRect();
    const text=document.querySelector('.hero-issue-topic[data-active=true]').getBoundingClientRect();
    return {overflow:document.documentElement.scrollWidth>innerWidth,textBottom:text.bottom,headingBottom:heading.bottom,actionY:document.querySelector('.hero-actions').getBoundingClientRect().y,heading:document.querySelector('h1').innerText.replace(/\s+/g,' ').trim()};
   });
   actionY??=state.actionY;
   if(state.overflow||state.textBottom>state.headingBottom+6||Math.abs(state.actionY-actionY)>1||state.heading!==title)failures.push({width,title,...state});
   checks.push({width,title,...state});
  }
  if(width===1440){await page.getByRole('button',{name:`Show ${titles[0]}`,exact:true}).click();await page.waitForTimeout(350);await page.screenshot({path:'audit/screenshots/home-london-desktop.png'});}
  if(width===390)await page.screenshot({path:'audit/screenshots/home-london-mobile.png'});
 }
 await page.goto(base+'/');await page.getByRole('button',{name:'Pause rotation'}).waitFor();await page.mouse.move(0,0);
 const initial=await page.locator('.hero-issue-topic[data-active=true]').innerText();
 await page.waitForTimeout(2600);
 const second=await page.locator('.hero-issue-topic[data-active=true]').innerText();
 if(initial===second||!second.includes('Domestic Abuse'))failures.push('Automatic 2.5-second rotation did not advance to the second issue.');
 await page.getByRole('button',{name:'Pause rotation'}).click();const paused=await page.locator('.hero-issue-topic[data-active=true]').innerText();await page.mouse.move(0,0);await page.waitForTimeout(2700);if(await page.locator('.hero-issue-topic[data-active=true]').innerText()!==paused)failures.push('Pause control did not stop rotation.');
 await page.getByRole('button',{name:'Resume rotation'}).click();await page.locator('.hero-actions .button').focus();await page.mouse.move(0,0);await page.waitForTimeout(2600);if(await page.locator('.hero-issue-topic[data-active=true]').innerText()===paused)failures.push('Resume control did not restart rotation.');
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base+'/');await page.getByRole('button',{name:`Show ${titles[0]}`}).waitFor();const reduced=await page.locator('.hero-issue-topic[data-active=true]').innerText();await page.waitForTimeout(2700);if(await page.locator('.hero-issue-topic[data-active=true]').innerText()!==reduced)failures.push('Reduced-motion preference did not stop autoplay.');
 const pageChecks=await page.evaluate(()=>({headingRules:[...document.querySelectorAll('.homepage .section-heading h2')].every(el=>getComputedStyle(el,'::after').content!=='none'),locationOrder:[...document.querySelectorAll('.location-list h3')].map(el=>el.textContent),topbar:document.querySelector('.topbar-inner>span').textContent,h1Count:document.querySelectorAll('h1').length}));
 if(!pageChecks.headingRules||pageChecks.locationOrder[0]!=='East London'||pageChecks.locationOrder[1]!=='Central London'||pageChecks.h1Count!==1)failures.push(pageChecks);
 const report={viewportSlideChecks:checks.length,autoplayMilliseconds:2500,checkedBehaviours:['automatic advance','pause','resume','manual issue selection','reduced motion','stable CTA position','single H1','no horizontal overflow','heading dividers','East and Central London priority'],pageChecks,failures,checks};
 fs.writeFileSync('audit/homepage-update-check.json',JSON.stringify(report,null,2));console.log(JSON.stringify({...report,checks:undefined},null,2));
}finally{await browser.close();}
if(failures.length)process.exitCode=1;
