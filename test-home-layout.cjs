const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const workerSource = fs.readFileSync(path.join(__dirname, 'backend/worker.js'), 'utf8');
const app = path.join(__dirname, 'app');
const origin = 'https://app.ghazalikhazana.com';

// Use the checked-in Worker to exercise the release overlay, not the legacy
// raw assets. All test reads are local. No D1, R2, or deployed Worker is called.
const ASSETS = {async fetch(req) {
  const pathname = new URL(req.url).pathname;
  const name = pathname === '/app' || pathname === '/app.html' ? 'app.html' : pathname.slice(1);
  const full = path.join(app, name);
  if (!fs.existsSync(full)) return new Response(null, {status:404});
  const ext = path.extname(full);
  const type = ext === '.html' ? 'text/html' : 'text/javascript; charset=utf-8';
  return new Response(req.method === 'HEAD' ? null : fs.readFileSync(full), {headers:{'Content-Type':type}});
}};
global.HTMLRewriter = class {
  constructor(){this.handlers=[];}
  on(selector,h){this.handlers.push([selector,h]);return this;}
  transform(response) {
    const rules=this.handlers;
    return new Response(new ReadableStream({async start(controller){
      try {
        let html=await response.text();
        for(const [selector,h] of rules) {
          if(selector.startsWith('script[')){
            const from=selector.match(/src="([^"]+)"/)[1];
            html=html.replace('src="'+from+'"',original=>{
              let replaced=original;
              h.element({setAttribute(k,v){assert.equal(k,'src');replaced='src="'+v+'"';}});
              return replaced;
            });
          }else{
            h.element({prepend(s){html=html.replace(new RegExp('<'+selector+'\\b[^>]*>','i'),x=>x+s);},
              append(s){html=html.replace(new RegExp('</'+selector+'>','i'),x=>s+x);},
              setAttribute(){},getAttribute(){return null;}});
          }
        }
        controller.enqueue(new TextEncoder().encode(html));controller.close();
      } catch(e){controller.error(e);}
    }}),{status:response.status,headers:response.headers});
  }
};

(async()=>{
  const imports = 'import { WorkerEntrypoint } from "cloudflare:workers";';
  assert(workerSource.includes(imports));
  const inProcess = workerSource.replace(imports, 'class WorkerEntrypoint {}');
  const mod=await import('data:text/javascript;base64,'+Buffer.from(inProcess).toString('base64'));
  const request=route=>mod.default.fetch(new Request(origin+route),{ASSETS},{});
  const response=await request('/app');
  assert.equal(response.status,200);
  const html=await response.text();
  for(const route of ['/v1/app-core?v=176','/v1/app-catalogue?v=172','/v1/app-reader?v=171']){
    assert(html.includes(route),route+' is referenced by the app');
    const js=await request(route);
    assert.equal(js.status,200,route+' is served');
    assert.match(js.headers.get('content-type')||'',/javascript/);
    assert((await js.text()).length>2000);
  }
  const core=await (await request('/v1/app-core?v=176')).text();
  assert(core.includes('بوټي او خواړه'));
  assert(core.includes('unaniHistory'));
  const sw=await (await request('/sw.js')).text();
  assert.match(sw,/gk-shell-v176-history-v3/);
  assert.match(sw,/app-catalogue\?v=172/);
  const recover=await request('/v1/app-refresh?view=history');
  assert.equal(recover.status,200);
  assert.match(recover.headers.get('Cache-Control')||'',/no-store/);
  assert.match(await recover.text(),/history\.replaceState/);
  console.log('Passed: app Worker builds Home, History recovery, incremental catalogue and v176 service worker locally.');
})().catch(e=>{console.error(e);process.exitCode=1;});
