'use client';

import {useEffect,useState} from 'react';

const issues = [
  {title:'Immigration & Expired Visas',first:'Immigration &',last:'Expired Visas',description:'Visa expiry, overstaying, visa refusals, spouse visa problems and risk of removal.',url:'/uk-immigration-applications/'},
  {title:'Domestic Abuse & Legal Protection',first:'Domestic Abuse &',last:'Legal Protection',description:'Domestic violence, threats, non-molestation orders and emergency protection.',url:'/non-molestation-orders/'},
  {title:'Divorce & Separation',first:'Divorce &',last:'Separation',description:'Divorce proceedings, financial settlements and separation disputes.',url:'/no-fault-divorce/'},
  {title:'Spouse & Partner Visas',first:'Spouse &',last:'Partner Visas',description:'UK spouse visas, unmarried partner visas, visa extensions and refusals.',url:'/spouse-visa-solicitors/'},
  {title:'Child Arrangements & Custody',first:'Child Arrangements',last:'& Custody',description:'Child contact, custody disputes and parental responsibility.',url:'/child-arrangements-orders/'},
];

export function HeroIssues(){
  const [active,setActive]=useState(0);
  const [paused,setPaused]=useState(false);
  const [reducedMotion,setReducedMotion]=useState(false);
  const [hovered,setHovered]=useState(false);
  const [focused,setFocused]=useState(false);
  const [pageHidden,setPageHidden]=useState(false);

  useEffect(()=>{
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion=()=>setReducedMotion(preference.matches);
    const updateVisibility=()=>setPageHidden(document.hidden);
    updateMotion();updateVisibility();
    preference.addEventListener('change',updateMotion);
    document.addEventListener('visibilitychange',updateVisibility);
    return()=>{preference.removeEventListener('change',updateMotion);document.removeEventListener('visibilitychange',updateVisibility)};
  },[]);

  useEffect(()=>{
    if(paused||reducedMotion||hovered||focused||pageHidden)return;
    const timer=window.setInterval(()=>setActive(current=>(current+1)%issues.length),2500);
    return()=>window.clearInterval(timer);
  },[paused,reducedMotion,hovered,focused,pageHidden]);

  return <div className="hero-issues" role="region" aria-roledescription="carousel" aria-label="Legal issues we can help with" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false)}}>
    <h1 className="hero-issue-heading" aria-live="off">{issues.map((issue,i)=><span key={issue.title} data-active={i===active} aria-hidden={i!==active} className="hero-issue-topic"><span>{issue.first}</span><em>{issue.last}</em></span>)}</h1>
    <div className="hero-issue-descriptions">{issues.map((issue,i)=><p key={issue.title} data-active={i===active} aria-hidden={i!==active} className="hero-description">{issue.description}</p>)}</div>
    <div className="hero-issue-controls">
      <div className="hero-issue-dots" role="group" aria-label="Choose a legal issue">{issues.map((issue,i)=><button key={issue.title} type="button" aria-label={`Show ${issue.title}`} aria-pressed={active===i} onClick={()=>setActive(i)}><span/></button>)}</div>
      {!reducedMotion&&<button className="hero-rotation-toggle" type="button" aria-pressed={paused} onClick={()=>setPaused(value=>!value)}>{paused?'Resume rotation':'Pause rotation'}</button>}
      <a className="hero-issue-service" href={issues[active].url}>Explore this service</a>
    </div>
  </div>;
}
