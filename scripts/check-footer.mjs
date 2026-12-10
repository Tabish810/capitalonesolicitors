import fs from 'node:fs';
import path from 'node:path';
import {load} from 'cheerio';
import {chromium} from '@playwright/test';

const badgeUrl='https://cdn.yoshki.com/iframe/55845r.html';
const register='https://www.sra.org.uk/consumers/register/organisation/?sraNumber=662798';
const base=process.env.PREVIEW_URL||'http://localhost:3100';
const failures=[],checks=[];
let exportedPages=0;
for(const file of fs.readdirSync('out',{recursive:true}).filter(file=>file.endsWith('.html'))){
 const $=load(fs.readFileSync(path.join('out',file),'utf8'));
 const headerLogo=$('header .logo img'),footerLogo=$('footer .footer-logo img'),frame=$('footer .sra-badge iframe');
 if(headerLogo.attr('src')!==footerLogo.attr('src')||footerLogo.attr('src')!=='/logo.png')failures.push(`${file}: footer company logo differs from header`);
 if(frame.length!==1||frame.attr('src')!==badgeUrl||frame.attr('width')!=='275'||frame.attr('height')!=='163'||!frame.attr('title'))failures.push(`${file}: official titled SRA iframe missing or altered`);
 if(frame.attr('loading')!=='lazy'||!$('footer a.regulated').attr('href')?.startsWith(register))failures.push(`${file}: badge loading or register link incorrect`);
 exportedPages++;
}
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage();
 for(const width of [360,390,768,1024,1440]){
  await page.setViewportSize({width,height:950});
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});
  await page.locator('.footer-logo').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>{const image=document.querySelector('.footer-logo img');return image?.complete&&image.naturalWidth>0;});
  const check=await page.evaluate(()=>{
   const frame=document.querySelector('.sra-badge iframe');const rect=frame.getBoundingClientRect();
   const logo=document.querySelector('.footer-logo img');
   return {overflow:document.documentElement.scrollWidth>innerWidth,badgeWidth:rect.width,badgeHeight:rect.height,logoLoaded:logo.complete&&logo.naturalWidth>0,logoWidth:logo.getBoundingClientRect().width,frameUrl:frame.src};
  });
  checks.push({width,...check});
  if(check.overflow||check.badgeWidth!==275||check.badgeHeight!==163||!check.logoLoaded||check.frameUrl!==badgeUrl)failures.push({width,...check});
  if(width===390||width===1440){
   await page.locator('footer').screenshot({path:`audit/footer-${width}.png`});
  }
 }
 const frame=page.frames().find(frame=>frame.url()===badgeUrl);
 const provider=frame?await frame.evaluate(()=>({url:location.href,loaded:true,verificationLinks:[...document.querySelectorAll('a[href*="validate.aspx"]')].map(link=>link.href)})).catch(()=>({loaded:false})):{loaded:false};
 const report={checked:'2026-12-10',exportedPages,checks,provider,note:'Exact provider iframe retained. Verification is domain-bound; localhost is not the registered production domain. No date, badge image or successful local verification has been fabricated.',sources:['https://capitalonesolicitors.co.uk/','https://www.yoshki.com/sra/','https://www.sra.org.uk/solicitors/resources/fees/clickable-logo/'],failures};
 fs.writeFileSync('audit/footer-badge-check.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
if(failures.length)process.exitCode=1;
