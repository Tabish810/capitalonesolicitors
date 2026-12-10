import lighthouse from 'lighthouse';
import {launch} from 'chrome-launcher';
import fs from 'node:fs';
fs.mkdirSync('audit/lighthouse',{recursive:true});
const chrome=await launch({chromePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',chromeFlags:['--headless','--disable-gpu','--no-first-run']});
const summary=[];
const base=process.env.PREVIEW_URL||'http://localhost:3000';
const homepageOnly=process.argv.includes('--homepage');
const routes=homepageOnly?[['home','/']]:[['home','/'],['service','/spouse-visa-solicitors/'],['contact','/contact-us/']];
try{for(const [name,route] of routes){
 const result=await lighthouse(base+route,{port:chrome.port,output:['json','html'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']});
 fs.writeFileSync(`audit/lighthouse/${name}.json`,result.report[0]);fs.writeFileSync(`audit/lighthouse/${name}.html`,result.report[1]);
 const lhr=result.lhr;const seoIds=new Set(lhr.categories.seo.auditRefs.map(a=>a.id));summary.push({page:route,checked:'2026-12-10',device:'Mobile (Lighthouse default simulated throttling)',scores:Object.fromEntries(Object.entries(lhr.categories).map(([k,v])=>[k,Math.round(v.score*100)])),metrics:Object.fromEntries(['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index'].map(k=>[k,lhr.audits[k]?.displayValue])),seoAudits:Object.values(lhr.audits).filter(a=>seoIds.has(a.id)).map(a=>({id:a.id,title:a.title,score:a.score,mode:a.scoreDisplayMode})),failedAudits:Object.values(lhr.audits).filter(a=>a.score!==null&&a.score<1&&a.details).map(a=>({id:a.id,title:a.title,score:a.score}))});
 console.log(JSON.stringify(summary.at(-1),null,2));
}}finally{
 await chrome.kill();
 const previous=fs.existsSync('audit/lighthouse-summary.json')?JSON.parse(fs.readFileSync('audit/lighthouse-summary.json','utf8')):{pages:[]};
 const pages=homepageOnly?[...summary,...previous.pages.filter(page=>page.page!=='/').map(page=>({...page,checked:page.checked||previous.checked}))]:summary;
 const result={checked:'2026-12-10',note:'Local production static export. All content pages are indexable at the client request; error pages remain noindex. Each page records its own measurement date. INP requires real interaction or field data; TBT is not INP.',pages};
 fs.writeFileSync('audit/lighthouse-summary.json',JSON.stringify(result,null,2));
 if(homepageOnly)fs.writeFileSync('audit/lighthouse-homepage-summary.json',JSON.stringify({...result,pages:summary},null,2));
}
