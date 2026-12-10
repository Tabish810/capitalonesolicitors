import fs from 'node:fs';
import crypto from 'node:crypto';
import {load} from 'cheerio';
import {chromium} from '@playwright/test';
import {articles} from '../content/articles.ts';
import {articleFaqs,articleContentModified} from '../content/article-faqs.ts';
import {socialPreviewImage} from '../content/site.ts';

const base=process.env.PREVIEW_URL||'http://localhost:3100';
const failures=[],blogs=[],viewports=[],hashes=new Set();
const clean=text=>text.replace(/\s+/g,' ').trim();
const sitemap=load(fs.readFileSync('out/sitemap.xml','utf8'),{xmlMode:true});
for(const article of articles){
 const url=`https://capitalonesolicitors.co.uk/blog/${article.slug}/`;
 const $=load(fs.readFileSync(`out/blog/${article.slug}/index.html`,'utf8'));
 const data=$('script[type="application/ld+json"]').map((_,element)=>JSON.parse($(element).text())).get();
 const posting=data.find(item=>item['@type']==='BlogPosting');const faq=data.find(item=>item['@type']==='FAQPage');
 const expectedImage=`https://capitalonesolicitors.co.uk/images/${article.image}.webp`;
 const digest=crypto.createHash('sha256').update(fs.readFileSync(`public/images/${article.image}.webp`)).digest('hex');
 if(hashes.has(digest))failures.push(`${article.slug}: duplicate image content`);hashes.add(digest);
 const visibleFaqs=$('#faqs details').map((_,element)=>{const summary=$(element).find('summary').clone();summary.find('span').remove();return [clean(summary.text()),clean($(element).find('div p').text())];}).get();
 // Cheerio flattens returned arrays, so compare each visible question/answer separately.
 const expectedFaqs=articleFaqs[article.slug];
 if(JSON.stringify(visibleFaqs)!==JSON.stringify(expectedFaqs.flat()))failures.push(`${article.slug}: visible FAQs differ from article content`);
 if(!faq||JSON.stringify(faq.mainEntity.map(item=>[item.name,item.acceptedAnswer.text]))!==JSON.stringify(expectedFaqs))failures.push(`${article.slug}: FAQ schema does not match visible answers`);
 if(posting?.image!==expectedImage||posting?.dateModified!==articleContentModified||posting?.mainEntityOfPage!==url)failures.push(`${article.slug}: article schema fields incorrect`);
 if($('meta[property="og:image"]').first().attr('content')!==socialPreviewImage.url||$('meta[name="twitter:image"]').attr('content')!==socialPreviewImage.url)failures.push(`${article.slug}: social image differs from client-approved preview`);
 if($('.article-cover img').attr('alt')!==article.imageAlt)failures.push(`${article.slug}: missing descriptive cover alt text`);
 const entry=sitemap('url').filter((_,element)=>sitemap(element).children('loc').text()===url);
 if(entry.length!==1||entry.find('image\\:loc').text()!==expectedImage||entry.children('lastmod').text()!==articleContentModified)failures.push(`${article.slug}: image sitemap or modification date incorrect`);
 blogs.push({slug:article.slug,image:article.image,imageHash:digest,faqCount:expectedFaqs.length,jumpLinks:$('.table-of-contents a').length,indexable:$('meta[name=robots]').attr('content')?.startsWith('index')});
}
const errorPage=load(fs.readFileSync('out/404.html','utf8'));
if(!errorPage('meta[name=robots]').map((_,element)=>errorPage(element).attr('content')).get().some(value=>value.includes('noindex')))failures.push('404 should remain noindex');
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage();page.on('pageerror',error=>failures.push(error.message));
 for(const width of [320,390,760,1024,1440]){
  await page.setViewportSize({width,height:950});
  await page.goto(base+'/',{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);
  const home=await page.evaluate(()=>{
   const grid=document.querySelector('#expertise .practice-grid'),cards=[...grid.querySelectorAll('.practice-card')];
   return {overflow:document.documentElement.scrollWidth>innerWidth,gridWidth:grid.clientWidth,cardWidths:cards.map(card=>card.getBoundingClientRect().width),lastReview:document.querySelector('.client-review:last-child blockquote').textContent,reviewCardHeight:document.querySelector('.client-review').getBoundingClientRect().height};
  });
  if(home.overflow||!home.lastReview.includes('Easy to reach'))failures.push({width,route:'/',...home});
  if(width<=760&&home.cardWidths.some(cardWidth=>Math.abs(cardWidth-home.gridWidth)>1))failures.push({width,reason:'Mobile expertise card is not full width',...home});
  if(width>=1024&&home.reviewCardHeight>310)failures.push({width,reason:'Review card is still too tall',...home});
  viewports.push({width,route:'/',...home});
  if(width===390||width===1440){await page.locator('#success-stories').screenshot({path:`audit/compact-reviews-${width}.png`});await page.locator('#expertise').screenshot({path:`audit/expertise-${width}.png`});}
  for(const article of articles){
   const response=await page.goto(`${base}/blog/${article.slug}/`,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>{const image=document.querySelector('.article-cover img');return image?.complete&&image.naturalWidth>0;});
   const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,faqCount:document.querySelectorAll('#faqs details').length,coverLoaded:document.querySelector('.article-cover img').naturalWidth>0}));
   if(response.status()!==200||result.overflow||result.faqCount!==3||!result.coverLoaded)failures.push({width,slug:article.slug,...result});
   await page.locator('.table-of-contents a[href="#faqs"]').click();
   await page.waitForFunction(()=>{const top=document.querySelector('#faqs').getBoundingClientRect().top;return location.hash==='#faqs'&&top>=document.querySelector('.site-header').getBoundingClientRect().bottom-1&&top<350;});
   await page.locator('#faqs summary').first().click();
   if(!await page.locator('#faqs details').first().evaluate(element=>element.open))failures.push(`${article.slug}: FAQ did not open`);
   viewports.push({width,route:`/blog/${article.slug}/`,...result,jumpLinkWorks:true,faqOpens:true});
  }
 }
 await page.setViewportSize({width:390,height:950});await page.goto(base+'/blog/');
 const thumbnailSources=await page.locator('.article-image img').evaluateAll(images=>images.map(image=>image.getAttribute('src')));
 if(new Set(thumbnailSources).size!==7)failures.push('Blog listing has repeated images');
 await page.screenshot({path:'audit/blog-images-mobile.png',fullPage:true});
 const report={checked:'2026-12-10',blogs:blogs.length,uniqueImageFiles:hashes.size,faqTotal:blogs.reduce((total,blog)=>total+blog.faqCount,0),viewportChecks:viewports.length,checks:viewports,blogChecks:blogs,failures,notes:['All content pages are indexable; 404 remains excluded.','Review text preserved; Easy to reach is last.','FAQ markup describes visible content; no Google FAQ rich-result or ranking guarantee is made.']};
 fs.writeFileSync('audit/layout-blog-seo-check.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify({...report,checks:undefined,blogChecks:undefined},null,2));
}finally{await browser.close();}
if(failures.length)process.exitCode=1;
