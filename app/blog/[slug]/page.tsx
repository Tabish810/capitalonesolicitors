import type {Metadata} from 'next';
import Image from 'next/image';
import {notFound} from 'next/navigation';
import {articles} from '@/content/articles';
import {articleFaqs,articleContentModified} from '@/content/article-faqs';
import {services} from '@/content/services';
import {site,socialOpenGraph,socialPreviewImage} from '@/content/site';
import {Breadcrumbs,Eyebrow,Faqs,JsonLd,SideContact} from '@/components/shared';
export const dynamicParams=false;
export function generateStaticParams(){return articles.map(a=>({slug:a.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;const article=articles.find(article=>article.slug===slug);if(!article)return {};
 const description=article.intro.slice(0,158);
 return {title:article.title,description,alternates:{canonical:`/blog/${slug}/`},
  openGraph:{...socialOpenGraph,type:'article',title:article.title,description,url:`/blog/${slug}/`,modifiedTime:articleContentModified},
  twitter:{card:'summary_large_image',title:article.title,description,images:[socialPreviewImage]},
 };
}

export default async function ArticlePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const article=articles.find(article=>article.slug===slug);if(!article)notFound();
 const faqs=articleFaqs[slug];const url=site.url+`/blog/${slug}/`;
 return <main id="main-content">
  <div className="container"><Breadcrumbs items={[{name:'Blogs',url:'/blog/'},{name:article.title,url:`/blog/${slug}/`}]}/></div>
  <section className="page-hero article-hero"><div className="container">
   <Eyebrow>{article.category}</Eyebrow><h1>{article.title}</h1><p>{article.intro}</p>
   <div className="article-byline"><span>Capital One Solicitors</span><span>Updated <time dateTime={articleContentModified}>10 December 2026</time></span></div>
   <span className="article-meta">Editorial draft · Solicitor review pending</span>
   <div className="article-cover"><Image src={`/images/${article.image}.webp`} alt={article.imageAlt} width={1300} height={732} sizes="(max-width:760px) calc(100vw - 40px), (max-width:1352px) calc(100vw - 112px), 1240px" preload fetchPriority="high"/></div>
  </div></section>
  <section className="section"><div className="container content-grid"><article className="prose">
   <nav className="table-of-contents" id="article-contents" aria-label="In this guide"><h2>In this guide</h2>
    {article.sections.map((section,index)=><a key={section.heading} href={`#section-${index}`}>{section.heading}</a>)}
    <a href="#faqs">Frequently asked questions</a><a href="#official-information">Official information</a><a href="#related-support">Related legal support</a>
   </nav>
   {article.sections.map((section,index)=><section className="article-section" id={`section-${index}`} key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</section>)}
   <section className="article-section article-faqs" id="faqs"><h2>Frequently asked questions</h2><Faqs items={faqs}/></section>
   <div className="official-source article-section" id="official-information"><h2>Official information</h2>
    {article.sources.map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title}</a>)}
    <p>Fees and eligibility requirements should be checked against the current official guidance. Where a numerical rule is stated, its source and last-checked date appear alongside it.</p>
   </div>
   <section className="article-section" id="related-support"><h2>Related legal support</h2><div className="related-links">{article.related.map(slug=><a key={slug} href={`/${slug}/`}>{services.find(service=>service.slug===slug)?.title}</a>)}</div></section>
   <p className="editorial-note">Prepared from client-supplied materials. A reviewing solicitor and original publication date will be added only when confirmed. The update date records an editorial change, not completed legal review.</p>
   <a className="underlined" href="#article-contents">Back to the guide contents</a>
  </article><SideContact/></div></section>
  <JsonLd data={{'@context':'https://schema.org','@type':'BlogPosting','@id':url+'#article',headline:article.title,description:article.intro,mainEntityOfPage:url,image:site.url+`/images/${article.image}.webp`,dateModified:articleContentModified,inLanguage:'en-GB',articleSection:article.category,author:{'@type':'Organization',name:site.name,url:site.url+'/about-us/'},publisher:{'@id':site.url+'/#organisation'}}}/>
  <JsonLd data={{'@context':'https://schema.org','@type':'FAQPage','@id':url+'#faqs',mainEntity:faqs.map(([question,answer])=>({'@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer}}))}}/>
 </main>;
}
