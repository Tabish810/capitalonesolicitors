import fs from 'node:fs';
const redirects=JSON.parse(fs.readFileSync('seo/redirects.json','utf8'));const failures=[];let tested=0;
const pages=JSON.parse(fs.readFileSync('audit/export-check.json','utf8')).pageInventory;
for(const {route} of pages){const response=await fetch('http://localhost:3000'+route,{redirect:'manual'});if(response.status!==200)failures.push({route,status:response.status});}
for(const [from,to] of Object.entries(redirects)){
 const response=await fetch('http://localhost:3000'+from,{redirect:'manual'});
 if(response.status!==301||response.headers.get('location')!==to)failures.push({from,to,status:response.status,location:response.headers.get('location')});
 const target=await fetch('http://localhost:3000'+to,{redirect:'manual'});if(target.status!==200)failures.push({from,to,targetStatus:target.status});tested++;
}
const result={checked:'2026-12-09',tested,httpPages:pages.length,failures,note:'Local preview server and exported targets only. The selected production host must apply the supplied exact-match rules and be re-tested before launch.'};fs.writeFileSync('audit/redirect-check.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
