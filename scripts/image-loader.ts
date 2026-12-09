import type { ImageLoaderProps } from 'next/image';
export default function staticImageLoader({src,width}:ImageLoaderProps){
  if(src.startsWith('/images/')&&src.endsWith('.webp'))return src.replace('.webp',`-${width}.webp`);
  return src;
}
