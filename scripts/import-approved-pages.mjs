import fs from 'node:fs';
import * as cheerio from 'cheerio';

// Explicitly run only when importing client-approved copy; never a runtime fetch.
const directory='audit/approved-source-pages';
fs.mkdirSync(directory,{recursive:true});
const normalise=text=>text.replace(/\s+/g,' ').trim();
function inline($,element){
 const result=[];
 function visit(node){
  if(node.type==='text')result.push({text:node.data});
  else if(node.name==='br')result.push({text:' '});
  else if(node.name==='a'){
   const href=$(node).attr('href')||'';
   result.push({text:$(node).text(),...(/^(https?:|mailto:|tel:)/.test(href)?{href:href.replace(/^(tel:[\d+]+)\.$/,'$1')}:{})});
  }else for(const child of node.children||[])visit(child);
 }
 for(const child of element.children||[])visit(child);
 return result.map(part=>({...part,text:part.text.replace(/\s+/g,' ')}));
}
function extract($,elements){
 const blocks=[];
 elements.each((_,element)=>{
  if(/^h[2-6]$/.test(element.name))blocks.push({type:'heading',text:normalise($(element).text())});
  else if(element.name==='p')blocks.push({type:'paragraph',parts:inline($,element)});
  else if(element.name==='ul')blocks.push({type:'list',items:$(element).children('li').map((_,li)=>normalise($(li).text())).get()});
 });
 return blocks;
}
const pages={};
for(const slug of ['privacy-policy','about-us']){
 const sourceUrl=`https://capitalonesolicitors.co.uk/${slug}/`;
 const response=await fetch(sourceUrl);if(!response.ok)throw new Error(`${sourceUrl}: ${response.status}`);
 const html=await response.text();fs.writeFileSync(`${directory}/${slug}.html`,html);
 const $=cheerio.load(html);
 const columns=$('.wpb_text_column');
 let blocks=extract($,columns.first().find('.wpb_wrapper').first().children());
 const adjustments=[];
 if(slug==='privacy-policy'){
  blocks.push(...extract($,columns.eq(1).find('.wpb_wrapper').first().children()));
  // The client previously requested that fax numbers not appear on the redesign.
  blocks[0].parts=blocks[0].parts.map(part=>({...part,text:part.text.replace(/Fax:\s*/,'').replace(/03333443735\s*/,'')})).filter(part=>part.text);
  const use=blocks.find(block=>block.type==='paragraph'&&normalise(block.parts.map(p=>p.text).join(''))==='How we use your information?');
  Object.assign(use,{type:'heading',text:'How we use your information?'});delete use.parts;
  adjustments.push('Fax label and number omitted in accordance with the prior no-fax instruction.','Existing subsection label promoted to a semantic heading; inline styling removed; telephone URI punctuation corrected.');
 }else{
  if(normalise(blocks[0].parts.map(p=>p.text).join(''))!=='About Us')throw new Error('Unexpected About Us opening');
  blocks.shift(); // The existing page title is already rendered as the H1.
  const list=$('li').filter((_,li)=>normalise($(li).text())==='Who is the prospective defendant?').first().parent();
  if(list.children('li').length!==13)throw new Error('About Us checklist incomplete');
  blocks.push(...extract($,list));
  const office=blocks.find(block=>block.type==='paragraph'&&block.parts.some(part=>part.text.includes('With offices based in Slough and Hayes')));
  office.parts=office.parts.map(part=>({...part,text:part.text.replace('With offices based in Slough and Hayes','With an office based in Slough and a virtual office in Hayes')}));
  adjustments.push('Repeated About Us label omitted because the page already has that H1.','Hayes described as a virtual office, consistent with the source website contact navigation; Slough remains the physical office.','Old success-stories CTA omitted: no approved local success statistics or stories have been supplied.');
 }
 pages[slug]={title:slug==='privacy-policy'?'Privacy Policy':'About Us',sourceUrl,approvedBy:'Client instruction in this conversation',approvedOn:'2026-12-09',adjustments,blocks};
}
fs.writeFileSync('content/approved-pages.json',JSON.stringify(pages,null,2)+'\n');
fs.writeFileSync(`${directory}/provenance.json`,JSON.stringify(Object.fromEntries(Object.entries(pages).map(([slug,{blocks,...page}])=>[slug,{...page,blocks:blocks.length} ])),null,2)+'\n');
console.log('Imported client-approved Privacy Policy and About Us into local static content.');
