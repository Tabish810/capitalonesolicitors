import fs from 'node:fs';
import {services} from '../content/services.ts';
import {locations} from '../content/locations.ts';
import {articles} from '../content/articles.ts';
const docs=JSON.parse(fs.readFileSync('audit/source-documents.json','utf8'));
const csv=rows=>rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');
const familyMap={'Child Arrangement':'child-arrangements-orders','Divorce and Children':'children-and-divorce','Divorce and Family':'family-businesses-and-divorce','Divorce Lawyers':'divorce-solicitors-for-men','Divorcing a parent':'divorce-and-stay-at-home-mothers','Financial Settlement':'financial-settlement-divorce','High Net Worth':'high-net-worth-divorce','How to Respond':'responding-to-a-divorce-application','International Divorce':'international-divorce','No Fault':'no-fault-divorce','Parents':'parents-guide-child-arrangements','What Are Occupation':'occupation-orders','What Is a Non':'non-molestation-orders','What is a Post':'postnuptial-agreements','What is a Pre':'prenuptial-agreements','Your Assets':'protecting-assets-in-divorce'};
const shingles=text=>new Set(text.toLowerCase().replace(/[^a-z ]/g,' ').split(/\s+/).filter(Boolean).map((_,i,a)=>a.slice(i,i+5).join(' ')));
const sets=docs.map(d=>shingles(d.text||''));const similar=[];
for(let i=0;i<docs.length;i++)for(let j=i+1;j<docs.length;j++){let overlap=0;for(const s of sets[i])if(sets[j].has(s))overlap++;const score=overlap/Math.min(sets[i].size,sets[j].size);if(score>.35)similar.push({first:docs[i].source,second:docs[j].source,overlap:Number(score.toFixed(3))});}
fs.writeFileSync('audit/duplicate-content.json',JSON.stringify({method:'Shared five-word shingles divided by shorter document shingle count; local source comparison only. Not an external plagiarism certification.',pairs:similar},null,2));
const inventory=docs.map(d=>{
 let type='reference-only',url='',area='',place='',notes='';const file=d.source.split('/').pop();
 if(d.source.startsWith('familycases/')){type='service';area='Family Law';url='/'+Object.entries(familyMap).find(([k])=>file.startsWith(k))?.[1]+'/';}
 const article=articles.filter(a=>a.originals.includes(d.source)).at(-1);if(article){type='legal article';url='/blog/'+article.slug+'/';area=article.category;notes=article.originals.length>1?'Consolidated with overlapping source documents; all originals retained in audit/source-documents.json.':'';}
 if(file==='Civil.odt'){type='practice area';url='/civil-litigation-solicitors/';area='Civil Litigation';}
 if(file==='Immigration.odt'){type='practice area';url='/immigration-solicitors/';area='Immigration Law';}
 if(file.startsWith('Divorce Solicitor in ')){type='location landing page';area='Family Law';place=file.replace('Divorce Solicitor in ','').replace('.odt','').replace('West drayton','West Drayton');url='/divorce-solicitors-in-'+place.toLowerCase().replaceAll(' ','-')+'/';}
 if(file.startsWith('Immigration solicitor in ')){type='location landing page';area='Immigration Law';place='Windsor';url='/solicitors-in-windsor/';notes=file.includes('London')?'Ambiguous: filename says London, heading says Slough, body says Windsor. Body mapped to Windsor; client must confirm intent.':'Windsor body retained; Slough mention in source corrected.';}
 if(file==='Keywords.odt'){notes='Keyword instructions used as a reference; not a public page. Search volumes not supplied in this document.';area=d.source.startsWith('fwblogs')?'Immigration / sponsor licences':'Immigration / family and private life';}
 if(file==='Financial Settlement 1.odt')notes+=' Source includes copied citations, AI drafting residue, inconsistent contact details and unverified case outcomes; these were excluded.';
 if(file==='How to Respond to a Divorce Petition 1.odt')notes+=' Historic petition terminology and unverified eight-day deadline replaced; no response deadline asserted.';
 if(file==='Divorce and Children 2 1.odt')notes+=' Alternate version merged into children-and-divorce service.';
 const location=locations.find(l=>l.sourceFiles?.includes(d.source));if(location){type='location-specific article';url='/'+location.slug+'/';place=location.place;area='Immigration Law';notes='Separate root-level location article. Same-location duplicate drafts share this page.';}
 const matches=similar.filter(p=>p.first===d.source||p.second===d.source);
 return {filename:file,folder:d.source.split('/')[0],actualSubject:d.blocks?.find(b=>!b.startsWith('This information'))||'Unreadable',type,area,place,url,duplicateStatus:matches.length?`Overlaps ${matches.map(x=>x.first===d.source?x.second:x.first).join('; ')}`:'No high-overlap match in local source comparison',review:'Solicitor review and client approval required. '+notes};
});
fs.writeFileSync('audit/content-inventory.json',JSON.stringify(inventory,null,2));
fs.writeFileSync('audit/content-inventory.csv',csv([Object.keys(inventory[0]),...inventory.map(Object.values)]));
const keywords=[];
const add=(keyword,volume,intent,classification,service,url,priority,competition='',bid='',source='Supplied PDF')=>keywords.push({keyword,searchVolume:volume,competition,searchIntent:intent,classification,service,targetUrl:url,priority,bidRangePKR:bid,source});
add('solicitors','100–1K','Commercial','Primary; commercial intent','Firm','/','High','Low (Google Ads; broad term only)');
add('solicitors near me','10–100','Local commercial','Local SEO; secondary','Firm','/solicitors-in-east-london/','High','','592–2,142');
for(const [keyword,url,bid,status] of [['Personal injury solicitor','','10,417–18,366','Client scope approval required'],['No win no fee solicitors','','3,102–14,454','Charging arrangement unverified'],['Medical negligence solicitors','','3,402–9,636','Client scope approval required'],['Family lawyer near me','/family-solicitors/','4,354–14,551','High'],['Divorce solicitors','/no-fault-divorce/','1,223–25,603','High'],['Conveyancing solicitors','','4,008–6,938','Client scope approval required'],['Employment solicitors','','1,907–7,911','Client scope approval required']])add(keyword,'10–100','Commercial','Service-specific; commercial intent',keyword,url,status,'',bid);
for(const [terms,url,service] of [
 [['family law solicitors','family solicitors near me'],'/family-solicitors/','Family'],[['divorce solicitors near me'],'/no-fault-divorce/','Divorce'],[['conveyancing solicitors near me','conveyancing quotes'],'','Conveyancing (not approved)'],[['employment law solicitors','employment lawyers near me'],'','Employment (not approved)'],[['criminal solicitors','criminal solicitors near me'],'','General criminal (not approved)'],[['immigration lawyer near me'],'/immigration-solicitors/','Immigration'],[['legal aid immigration solicitors'],'','Legal aid (not claimed)'],[['wills and probate solicitors'],'/wills-and-probate-solicitors/','Wills & probate'],[['no win no fee'],'','Unverified charging arrangement']])for(const keyword of terms)add(keyword,'10–100','Commercial','Secondary; service-specific',service,url,url?'High':'Do not target without approval');
for(const [keyword,url] of [['solicitors in East London','/solicitors-in-east-london/'],['solicitors in Slough','/solicitors-in-slough/'],['solicitors in Central London','/solicitors-in-central-london/'],['divorce lawyer near me','/no-fault-divorce/'],['solicitor for spouse visa','/spouse-visa-solicitors/'],['UK visa refusal solicitor','/uk-visa-refusal-solicitors/'],['private life visa requirements','/private-family-life-visas/'],['UK sponsorship licence solicitors','/sponsor-licence-applications/'],['How do I prepare for a family law consultation?','/blog/preparing-for-family-law-advice/'],['What documents do I need for a family visa?','/blog/family-visa-documents/']])add(keyword,'Not supplied','Informational / commercial',keyword.endsWith('?')?'Question-based; informational; long-tail':'Local SEO / service-specific; secondary','Mapped topic',url,'High','','','Brief / content-derived; not measured research');
for(const d of docs.filter(d=>d.source.endsWith('Keywords.odt')))for(const keyword of d.blocks.slice(1)){if(!keyword.trim())continue;let url=/sponsor|sponsorship|skilled worker/i.test(keyword)?'/sponsor-licence-applications/':/spouse|partner|family/i.test(keyword)?'/spouse-visa-solicitors/':'/private-family-life-visas/';add(keyword.replace(/^[•]\s*/,''),'Not supplied','Commercial','Secondary; long-tail; service-specific','Immigration',url,'Supporting','','',d.source);}
const sponsorship=JSON.parse(fs.readFileSync('seo/sponsorship-keywords.json','utf8'));
for(const term of sponsorship.keywords){
 const existing=keywords.find(k=>k.keyword===term.keyword);
 if(existing){existing.targetUrl=term.targetUrl;existing.source=sponsorship.source;}
 else add(term.keyword,'Not supplied','Commercial / informational','Service-specific; natural wording variants','Employer sponsorship',term.targetUrl,'High','','',sponsorship.source);
}
keywords.find(k=>k.keyword==='solicitors in East London').source='Supplied PDF (suggested structure; volume not supplied)';
fs.writeFileSync('seo/keyword-map.csv',csv([Object.keys(keywords[0]),...keywords.map(Object.values)]));
fs.writeFileSync('seo/keyword-map.json',JSON.stringify(keywords,null,2));
const pages=[...services.map(s=>({url:`/${s.slug}/`,type:'service',title:s.title,area:s.area})),...locations.map(l=>({url:`/${l.slug}/`,type:'location',title:l.title,area:l.area})),...articles.map(a=>({url:`/blog/${a.slug}/`,type:'article',title:a.title,area:a.category}))];
fs.writeFileSync('seo/page-inventory.csv',csv([Object.keys(pages[0]),...pages.map(Object.values)]));
console.log(JSON.stringify({documents:docs.length,inventory:inventory.length,localDuplicatePairs:similar.length,keywordRows:keywords.length,services:services.length,locations:locations.length,articles:articles.length},null,2));
