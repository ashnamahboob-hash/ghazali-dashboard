import worker from './worker.mjs';
import pages from './pages.mjs';
import fonts from './font-assets.mjs';
const env={APP:{fetch:()=>new Response('app fallback',{status:404})}};
let n=0;
const errors=[];
for(const k of Object.keys(pages).filter(k=>k.endsWith('/index.html')&&!k.startsWith('/products/'))){
 const route=k.replace(/index\.html$/,'');
 const r=await worker.fetch(new Request('https://ghazalikhazana.com'+route),env);
 if(r.status!==200)errors.push(route+' '+r.status);
 const h=await r.text();
 const lang=h.match(/<html lang="(.*?)"/)?.[1];
 if(!lang||!h.includes('class="gk-lang"'))errors.push(route+' language selector');
 const matches=[...h.matchAll(/href="(\/(?:ps\/|fa\/|ur\/)?[^"?#]*)[^"]*"/g)];
 for(const m of matches){const href=m[1];if(href.endsWith('/')&&!Object.hasOwn(pages,href+'index.html'))errors.push(route+' missing '+href)}
 n++;
}
for(const k of Object.keys(fonts)){const r=await worker.fetch(new Request('https://ghazalikhazana.com'+k),env);const b=new Uint8Array(await r.arrayBuffer());if(r.status!==200||r.headers.get('Content-Type')!=='font/woff2'||String.fromCharCode(...b.slice(0,4))!=='wOF2')errors.push(k)}
console.log({pages:n,fonts:Object.keys(fonts).length,errors});
if(errors.length)process.exit(1);
