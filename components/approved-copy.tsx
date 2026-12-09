import pages from '@/content/approved-pages.json';

type Block={type:string;text?:string;parts?:{text:string;href?:string}[];items?:string[]};

export function ApprovedCopy({page}:{page:keyof typeof pages}){
 return <>{pages[page].blocks.map((block:Block,index)=>{
  if(block.type==='heading')return <h2 key={index}>{block.text}</h2>;
  if(block.type==='list')return <ul key={index}>{block.items?.map((item,i)=><li key={i}>{item}</li>)}</ul>;
  return <p key={index}>{block.parts?.map((part,i)=>part.href?<a key={i} href={part.href}>{part.text}</a>:part.text)}</p>;
 })}</>;
}
