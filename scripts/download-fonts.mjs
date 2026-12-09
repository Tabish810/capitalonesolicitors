import fs from 'node:fs';
fs.mkdirSync('public/fonts',{recursive:true});
const fonts=[['manrope','Manrope:wght@400..700'],['dm-serif','DM+Serif+Display'],['dm-serif-italic','DM+Serif+Display:ital@1']];
for(const [name,family] of fonts){const css=await (await fetch(`https://fonts.googleapis.com/css2?family=${family}&display=swap`,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'}})).text();const urls=[...css.matchAll(/url\((https:[^)]+)\)/g)];const url=urls.at(-1)?.[1];if(!url)throw new Error('Font URL missing '+name);const r=await fetch(url);if(!r.ok)throw new Error('Font download failed');fs.writeFileSync(`public/fonts/${name}.woff2`,Buffer.from(await r.arrayBuffer()));console.log(name,url);}
