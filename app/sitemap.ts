import type {MetadataRoute} from 'next';
import {site,practices} from '@/content/site';
import {services} from '@/content/services';
import {locations} from '@/content/locations';
import {articles} from '@/content/articles';
import {legalPages} from '@/content/legal';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap {return ['','about-us','contact-us','services','areas-we-serve','blog',...practices.map(x=>x.slug),...services.map(x=>x.slug),...locations.map(x=>x.slug),...legalPages.map(x=>x.slug),...articles.map(x=>'blog/'+x.slug)].map(slug=>({url:site.url+(slug?`/${slug}/`:'/')}));}
