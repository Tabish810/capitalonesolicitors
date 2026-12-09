import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import AdmZip from 'adm-zip';
import { load } from 'cheerio';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const folders = ['familycases', 'fwblogs', 'fwforwebsite', 'fwarticles'];
const docs = [];
for (const folder of folders) for (const filename of fs.readdirSync(folder)) {
  const source = `${folder}/${filename}`;
  if (!filename.endsWith('.odt')) { docs.push({source, error:'Unsupported source: manual review required'}); continue; }
  try {
    const xml = new AdmZip(source).readAsText('content.xml');
    const $ = load(xml, {xmlMode:true});
    const blocks = $('text\\:h, text\\:p').map((_,el)=>$(el).text().trim()).get().filter(Boolean);
    const text = blocks.join('\n\n');
    docs.push({source, blocks, text, words:text.split(/\s+/).length, hash:crypto.createHash('sha256').update(text.toLowerCase().replace(/\W/g,'')).digest('hex')});
  } catch(e) { docs.push({source,error:e.message}); }
}
fs.writeFileSync('audit/source-documents.json', JSON.stringify(docs,null,2));
const pdfPath = fs.existsSync('keywords/planner.pdf') ? 'keywords/planner.pdf' : 'Google Keyword Planner PDF.pdf';
const pdf = await getDocument({data:new Uint8Array(fs.readFileSync(pdfPath)),useSystemFonts:true}).promise;
let pages=[];
for(let i=1;i<=pdf.numPages;i++) {
  const page=await pdf.getPage(i); const content=await page.getTextContent();
  const lines=new Map();
  for(const item of content.items) if(item.str) {const y=Math.round(item.transform[5]); if(!lines.has(y))lines.set(y,[]);lines.get(y).push({x:item.transform[4],text:item.str});}
  pages.push([...lines.entries()].sort((a,b)=>b[0]-a[0]).map(([,v])=>v.sort((a,b)=>a.x-b.x).map(x=>x.text).join(' | ')).join('\n'));
}
fs.writeFileSync('audit/keyword-planner.txt',pages.map((p,i)=>`PAGE ${i+1}\n${p}`).join('\n\n'));
console.log(JSON.stringify({documents:docs.map(({source,words,hash,error})=>({source,words,hash,error})),pdfPath,pdfPages:pdf.numPages},null,2));
