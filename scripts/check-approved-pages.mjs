import fs from 'node:fs';
import * as cheerio from 'cheerio';
import {spawn} from 'node:child_process';
import {chromium} from '@playwright/test';

const normalise=text=>text.replace(/\s+/g,' ').trim();
fs.mkdirSync('audit/screenshots',{recursive:true});
const report={checked:'2026-12-09',sourceChecks:[],viewportChecks:[],failures:[]};
for(const slug of ['privacy-policy','about-us']){
 const $=cheerio.load(fs.readFileSync(`audit/approved-source-pages/${slug}.html`,'utf8'));
 $('br').replaceWith(' ');
 const columns=$('.wpb_text_column');
 let elements=columns.first().find('.wpb_wrapper').first().children();
 if(slug==='privacy-policy')elements=elements.add(columns.eq(1).find('.wpb_wrapper').first().children());
 else elements=elements.slice(1).add($('li').filter((_,li)=>normalise($(li).text())==='Who is the prospective defendant?').first().parent());
 let expected=normalise(elements.map((_,element)=>element.name==='ul'?$(element).children('li').map((_,li)=>$(li).text()).get().join(' '):$(element).text()).get().join(' '));
 expected=expected.replace(/Fax:\s*03333443735\s*/,'').replace('With offices based in Slough and Hayes','With an office based in Slough and a virtual office in Hayes');
 const rendered=cheerio.load(fs.readFileSync(`out/${slug}/index.html`,'utf8'));
 const actual=normalise(rendered('[data-approved-copy]').children().map((_,element)=>element.name==='ul'?rendered(element).children('li').map((_,li)=>rendered(li).text()).get().join(' '):rendered(element).text()).get().join(' '));
 const match=actual===normalise(expected);
 if(!match)report.failures.push(`${slug}: rendered copy differs from the approved source beyond documented adjustments`);
 if(rendered('main .approval-note').length)report.failures.push(`${slug}: obsolete draft approval warning remains`);
 if(slug==='about-us'&&rendered('[data-approved-copy] li').length!==13)report.failures.push('About Us checklist is incomplete');
 if(slug==='privacy-policy'&&(!rendered('[data-approved-copy] a[href="mailto:info@capitalonesolicitors.co.uk"]').length||!rendered('[data-approved-copy] a[href="tel:07577002478"]').length))report.failures.push('Privacy contact links missing or malformed');
 report.sourceChecks.push({slug,fullSourceCopyMatches:match,listItems:rendered('[data-approved-copy] li').length,headings:rendered('[data-approved-copy] h2').length});
}
const server=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:'3100'},windowsHide:true,stdio:['ignore','pipe','pipe']});
let browser;
try{
 await new Promise((resolve,reject)=>{server.stdout.once('data',resolve);server.once('error',reject);server.once('exit',code=>reject(new Error(`Preview exited ${code}`)));});
 browser=await chromium.launch({channel:'chrome',headless:true});
 const page=await browser.newPage();
 page.on('pageerror',error=>report.failures.push(error.message));
 for(const width of [390,768,1440]){
  await page.setViewportSize({width,height:950});
  for(const slug of ['privacy-policy','about-us']){
   const response=await page.goto(`http://localhost:3100/${slug}/`);await page.evaluate(()=>document.fonts.ready);
   const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,h1:document.querySelectorAll('h1').length,copyVisible:!!document.querySelector('[data-approved-copy]')?.getBoundingClientRect().width}));
   report.viewportChecks.push({slug,width,status:response.status(),...result});
   if(response.status()!==200||result.overflow||result.h1!==1||!result.copyVisible)report.failures.push({slug,width,...result});
   if(width!==768)await page.screenshot({path:`audit/screenshots/${slug}-${width}.png`,fullPage:true});
  }
 }
}finally{
 await browser?.close();server.kill();
}
fs.writeFileSync('audit/approved-pages-check.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
if(report.failures.length)process.exitCode=1;
