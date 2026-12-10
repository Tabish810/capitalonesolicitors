'use client';

import {useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,Star} from 'lucide-react';
import content from '@/content/reviews.json';

function Stars({count=5}:{count?:number}){
 return <span className="review-stars" role="img" aria-label={`${count} out of 5 stars`}>{Array.from({length:count},(_,i)=><Star key={i} size={17} fill="currentColor" strokeWidth={0} aria-hidden="true"/>)}</span>;
}

export function ClientReviews(){
 const track=useRef<HTMLDivElement>(null);
 const [position,setPosition]=useState({start:true,end:false});
 const [expanded,setExpanded]=useState<string[]>([]);
 useEffect(()=>{
  const element=track.current;if(!element)return;
  const update=()=>setPosition({start:element.scrollLeft<2,end:element.scrollLeft+element.clientWidth>=element.scrollWidth-2});
  update();element.addEventListener('scroll',update,{passive:true});
  const observer=new ResizeObserver(update);observer.observe(element);
  return()=>{element.removeEventListener('scroll',update);observer.disconnect();};
 },[]);
 function scroll(direction:number){
  const element=track.current;if(!element)return;
  const card=element.querySelector<HTMLElement>('.client-review');if(!card)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gap=parseFloat(getComputedStyle(element).columnGap)||0;
  element.scrollBy({left:direction*(card.offsetWidth+gap),behavior:reduced?'instant':'smooth'});
 }
 return <section className="section client-stories" id="success-stories" aria-labelledby="client-stories-heading">
  <div className="container">
   <div className="section-heading">
    <div><p className="eyebrow"><span/>Success stories</p><h2 id="client-stories-heading">In our clients’ own words.</h2></div>
    <div className="review-navigation" aria-label="Browse client reviews">
     <button type="button" onClick={()=>scroll(-1)} disabled={position.start} aria-label="Previous client review" aria-controls="client-review-track"><ChevronLeft size={20}/></button>
     <button type="button" onClick={()=>scroll(1)} disabled={position.end} aria-label="Next client review" aria-controls="client-review-track"><ChevronRight size={20}/></button>
    </div>
   </div>
   <div className="client-stories-grid">
    <div className="review-summary">
     <div className="review-summary-score"><h3>{content.summary}</h3><Stars/></div>
     <p>Based on <strong>{content.totalReviews} reviews</strong></p>
     <span className="review-platform">Google<span>Client reviews</span></span>
     <a className="underlined" href={content.googleUrl} target="_blank" rel="noreferrer">Find us on Google</a>
    </div>
    <div ref={track} className="client-review-track" id="client-review-track" tabIndex={0} role="region" aria-label="Client reviews from Google">
     {content.reviews.map(review=>{
      const open=expanded.includes(review.id);
      const initials=review.author.split(' ').filter(Boolean).map(word=>word[0]).filter((_,i,a)=>i===0||i===a.length-1).join('').toUpperCase();
      return <article className="client-review" key={review.id} aria-label={`Review by ${review.author}`}>
       <div className="review-author"><span className="review-avatar" aria-hidden="true">{initials}</span><div><h3>{review.author}</h3><time dateTime={review.date}>{new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(review.date+'T12:00:00Z'))}</time></div></div>
       <Stars count={review.stars}/>
       <blockquote><p id={`review-${review.id}`} className={open||review.text.length<=190?'':'review-collapsed'}>{review.text}</p></blockquote>
       {review.text.length>190&&<button type="button" className="review-read-more" aria-expanded={open} aria-controls={`review-${review.id}`} onClick={()=>setExpanded(previous=>open?previous.filter(id=>id!==review.id):[...previous,review.id])}>{open?'Show less':'Read full review'}</button>}
       <span className="review-source">Posted on Google</span>
      </article>;
     })}
    </div>
   </div>
  </div>
 </section>;
}
