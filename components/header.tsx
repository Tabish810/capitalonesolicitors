'use client';
import {useState,useEffect} from 'react';
import Image from 'next/image';
import {usePathname} from 'next/navigation';
import {MapPin,ChevronDown,Menu,X,ShieldCheck} from './icons';
import {site} from '@/content/site';
export type ServiceMenu={label:string;title:string;slug:string;overviewLabel?:string;description?:string;items:{title:string;slug:string}[]};
export function Header({menus}:{menus:ServiceMenu[]}){
 const [open,setOpen]=useState(false);const pathname=usePathname();
 useEffect(()=>{setOpen(false);document.querySelectorAll<HTMLDetailsElement>('.nav-dropdown').forEach(d=>d.open=false)},[pathname]);
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);document.querySelectorAll<HTMLDetailsElement>('.nav-dropdown').forEach(d=>d.open=false)}};const outside=(e:MouseEvent)=>{document.querySelectorAll<HTMLDetailsElement>('.nav-dropdown').forEach(d=>{if(!d.contains(e.target as Node))d.open=false})};document.addEventListener('keydown',close);document.addEventListener('click',outside);return()=>{document.removeEventListener('keydown',close);document.removeEventListener('click',outside)}},[]);
 return <><div className="topbar"><div className="container topbar-inner"><span><MapPin size={13}/> Supporting clients in East London, Central London & across London.</span><div className="topbar-links"><a href="/about-us/">About us</a><a href={site.sra} target="_blank" rel="noreferrer"><ShieldCheck size={13}/> SRA regulated · 662798</a></div></div></div>
 <header className="site-header"><div className="container header-inner"><a href="/" aria-label="Capital One Solicitors home" className="logo"><Image src="/logo.png" alt="Capital One Solicitors" width={230} height={57} priority/></a>
 <button className="menu-toggle" type="button" aria-expanded={open} aria-controls="main-navigation" aria-label={open?'Close navigation':'Open navigation'} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
 <nav id="main-navigation" aria-label="Main navigation" className={open?'navigation is-open':'navigation'}>
 {menus.map(menu=>menu.items.length?<details className="nav-dropdown" key={menu.slug}><summary>{menu.label}<ChevronDown size={13}/></summary><div className="dropdown-panel service-dropdown"><div className="service-dropdown-heading"><span>{menu.title}</span><a href={`/${menu.slug}/`}>{menu.overviewLabel||`View ${menu.title.toLowerCase()} overview`}</a></div>{menu.description&&<p className="navigation-note">{menu.description}</p>}<div className="service-dropdown-list">{menu.items.map(item=><a href={`/${item.slug}/`} key={item.slug} aria-current={pathname===`/${item.slug}/`?'page':undefined}>{item.title}</a>)}</div></div></details>:<a key={menu.slug} href={`/${menu.slug}/`} aria-current={pathname===`/${menu.slug}/`?'page':undefined}>{menu.label}</a>)}
 <a href="/blog/" aria-current={pathname.startsWith('/blog')?'page':undefined}>Blogs</a>
 <div className="mobile-secondary-links"><a href="/about-us/">About us</a><a href="/motoring-offence-solicitors/">Motoring offences</a></div>
 <a href="/contact-us/" className="button button-small">Book a consultation</a></nav>
 </div></header></>
}
