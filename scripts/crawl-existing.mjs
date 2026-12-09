import fs from 'node:fs';
import {load} from 'cheerio';
const origin='https://capitalonesolicitors.co.uk';
fs.mkdirSync('audit/existing',{recursive:true});
const previous=fs.existsSync('audit/existing-url-inventory.json')?JSON.parse(fs.readFileSync('audit/existing-url-inventory.json','utf8')):[];
const queue=new Set([origin+'/',...previous.flatMap(p=>[p.url,...p.links])]); const done=new Map(previous.map(p=>[p.url,p])); const sitemapLog=[];
async function get(url) {try {const r=await fetch(url,{signal:AbortSignal.timeout(25000)});return {url,status:r.status,body:await r.text()};}catch(e){return {url,status:0,error:e.message,body:''};}}
for(const suffix of ['/robots.txt','/sitemap_index.xml','/wp-sitemap.xml','/sitemap.xml']) {
 const r=await get(origin+suffix);sitemapLog.push(r);
 if(r.status===200 && /xml/.test(suffix)) {
  const $=load(r.body,{xmlMode:true});
  for(const el of $('loc').toArray()) {const u=$(el).text();if(u.endsWith('.xml')){const s=await get(u);sitemapLog.push(s);const x=load(s.body,{xmlMode:true});x('loc').each((_,e)=>{const v=x(e).text();if(v.startsWith(origin))queue.add(v);});}else if(u.startsWith(origin))queue.add(u);}
 }
}
while([...queue].some(u=>!done.has(u)) && done.size<1000) {
 const batch=[...queue].filter(u=>!done.has(u)).slice(0,6);
 for(const r of await Promise.all(batch.map(get))) {
  const $=load(r.body); $('script,style,noscript,svg').remove();
  const row={url:r.url,status:r.status,title:$('title').text(),description:$('meta[name="description"]').attr('content')||'',canonical:$('link[rel="canonical"]').attr('href')||'',headings:$('h1,h2,h3').map((_,e)=>$(e).text()).get(),content:$('main').text().replace(/\s+/g,' ').trim()||$('body').text().replace(/\s+/g,' ').trim(),links:[]};
  $('a[href]').each((_,e)=>{try{const u=new URL($(e).attr('href'),r.url);if(u.origin===origin&&!/\.(jpg|png|jpeg|webp|pdf|zip|xml)$/i.test(u.pathname)&&!u.pathname.startsWith('/wp-')&&!u.search){u.hash='';const url=u.href;queue.add(url);row.links.push(url);}}catch{}});
  const name=new URL(r.url).pathname.replace(/[^a-z0-9]/gi,'_')||'home';fs.writeFileSync(`audit/existing/${name}.json`,JSON.stringify(row,null,2));done.set(r.url,row);
 }
 console.log(`Crawled ${done.size}; discovered ${queue.size}`);
}
fs.writeFileSync('audit/existing-url-inventory.json',JSON.stringify([...done.values()],null,2));
fs.writeFileSync('audit/existing-sitemaps.json',JSON.stringify(sitemapLog,null,2));
fs.writeFileSync('audit/crawl-summary.json',JSON.stringify({crawled:done.size,discovered:queue.size,unvisited:[...queue].filter(u=>!done.has(u)),sitemapEndpoints:sitemapLog.map(({url,status})=>({url,status})),checked:'2026-12-09'},null,2));
console.log('Crawl complete');
