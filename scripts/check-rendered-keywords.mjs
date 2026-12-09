import fs from 'node:fs';
import path from 'node:path';
import {load} from 'cheerio';

const keywords=JSON.parse(fs.readFileSync('seo/keyword-map.json','utf8')).filter(k=>k.source.startsWith('Supplied PDF'));
const clean=value=>String(value||'').toLowerCase().replace(/\s+/g,' ').trim();
const pages=[];
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())walk(file);else if(entry.name==='index.html'){const $=load(fs.readFileSync(file,'utf8'));$('header,footer,.side-contact,.breadcrumbs,script,style').remove();pages.push({url:'/'+path.relative('out',file).replaceAll('\\','/').replace('index.html',''),body:clean($('main').text()),title:clean($('title').text()),description:clean($('meta[name=description]').attr('content')),headings:clean($('main h1, main h2, main h3').text())});}}}
walk('out');
const failures=[];
const rows=keywords.map(k=>{
 const keyword=clean(k.keyword);const target=pages.find(page=>page.url===k.targetUrl);const matches=pages.filter(page=>page.body.includes(keyword)).map(page=>page.url);
 const bodyPresent=Boolean(target?.body.includes(keyword));
 const status=!k.targetUrl?'Not targeted — confirmation required':bodyPresent?'Rendered on target page':'Missing from target body';
 if(k.targetUrl&&!bodyPresent)failures.push(k.keyword+' -> '+k.targetUrl);
 const start=target?.body.indexOf(keyword)??-1;
 return {keyword:k.keyword,source:k.source,targetUrl:k.targetUrl,status,bodyPresent,titlePresent:Boolean(target?.title.includes(keyword)),descriptionPresent:Boolean(target?.description.includes(keyword)),headingsPresent:Boolean(target?.headings.includes(keyword)),renderedPages:matches.join('; '),bodyExcerpt:start>=0?target.body.slice(Math.max(0,start-55),start+keyword.length+145):'',notes:k.targetUrl?'Actual main-page text checked; header, footer, side contact panel, scripts and metadata do not count as body coverage.':k.priority};
});
const summary={pdfKeywords:rows.length,targeted:rows.filter(r=>r.targetUrl).length,renderedOnTarget:rows.filter(r=>r.bodyPresent).length,notTargeted:rows.filter(r=>!r.targetUrl).length,failures,method:'Case-insensitive exact phrase matching against exported main content, with shared navigation/footer/side panels removed. This checks actual rendered text, not just a mapping file. Phrase coverage is not a ranking guarantee.'};
const csv=rows=>rows.map(row=>row.map(value=>'"'+String(value??'').replaceAll('"','""')+'"').join(',')).join('\n');
fs.writeFileSync('seo/rendered-keyword-check.csv',csv([Object.keys(rows[0]),...rows.map(Object.values)]));
fs.writeFileSync('seo/rendered-keyword-check.json',JSON.stringify({summary,rows},null,2));
console.log(JSON.stringify(summary,null,2));if(failures.length)process.exitCode=1;
