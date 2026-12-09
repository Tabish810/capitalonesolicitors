import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import fs from 'node:fs';
fs.mkdirSync('audit/lighthouse',{recursive:true});
const chrome=await launch({chromePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',chromeFlags:['--headless','--disable-gpu','--no-first-run']});
const summary=[];
try{for(const [name,route] of [['home','/'],['service','/spouse-visa-solicitors/'],['contact','/contact-us/']]){
 const result=await lighthouse('http://localhost:3000'+route,{port:chrome.port,output:['json','html'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']});
 fs.writeFileSync(`audit/lighthouse/${name}.json`,result.report[0]);fs.writeFileSync(`audit/lighthouse/${name}.html`,result.report[1]);
 const lhr=result.lhr;summary.push({page:route,device:'Mobile (Lighthouse default simulated throttling)',scores:Object.fromEntries(Object.entries(lhr.categories).map(([k,v])=>[k,Math.round(v.score*100)])),metrics:Object.fromEntries(['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index'].map(k=>[k,lhr.audits[k]?.displayValue])),failedAudits:Object.values(lhr.audits).filter(a=>a.score!==null&&a.score<1&&a.details).map(a=>({id:a.id,title:a.title,score:a.score}))});
 console.log(JSON.stringify(summary.at(-1),null,2));
}}finally{await chrome.kill();fs.writeFileSync('audit/lighthouse-summary.json',JSON.stringify({checked:'2026-12-09',note:'Local static preview. SEO intentionally loses indexing points because development pages use noindex. INP requires real interaction or field data; TBT is not INP.',pages:summary},null,2));}
