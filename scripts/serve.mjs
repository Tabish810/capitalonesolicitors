import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
const root=path.resolve('out');const port=Number(process.env.PORT||3000);
const compressed=new Map();
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.ico':'image/x-icon','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain','.woff2':'font/woff2'};
http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');let decoded;try{decoded=decodeURIComponent(url.pathname)}catch{res.writeHead(400);res.end();return}
 const redirects=fs.existsSync('seo/redirects.json')?JSON.parse(fs.readFileSync('seo/redirects.json','utf8')):{};
 if(redirects[decoded]){res.writeHead(301,{Location:redirects[decoded]+url.search});res.end();return}
 let file=path.resolve(root,'.'+decoded);if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
 try{if(fs.statSync(file).isDirectory()){if(!url.pathname.endsWith('/')){res.writeHead(301,{Location:url.pathname+'/'+url.search});res.end();return}file=path.join(file,'index.html')}}catch{}
 let status=200;if(!fs.existsSync(file)||!fs.statSync(file).isFile()){file=path.join(root,'404.html');status=404}
 const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'SAMEORIGIN','Cache-Control':file.includes(path.sep+'_next'+path.sep)?'public, max-age=31536000, immutable':'no-cache'};
 if(/\.(html|css|js|json|xml|txt)$/.test(file)&&req.headers['accept-encoding']?.includes('gzip')){const stamp=fs.statSync(file).mtimeMs;let item=compressed.get(file);if(!item||item.stamp!==stamp){item={stamp,body:gzipSync(fs.readFileSync(file))};compressed.set(file,item)}res.writeHead(status,{...headers,'Content-Encoding':'gzip','Vary':'Accept-Encoding'});res.end(item.body)}else{res.writeHead(status,headers);fs.createReadStream(file).pipe(res)}
}).listen(port,'0.0.0.0',()=>console.log(`Static export preview: http://localhost:${port}`));
