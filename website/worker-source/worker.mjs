import {servePlantEntry} from "./plant-detail.mjs";
import {serveCatalogue} from "./library-catalogue.mjs";
import {serveLibraryEntry} from "./library-detail.mjs";
import fontAssets from "./font-assets.mjs";
import emeraldAssets from "./emerald-assets.mjs";
import pages from "./pages.mjs";
const app="https://app.ghazalikhazana.com";
const types={html:"text/html; charset=utf-8",js:"application/javascript; charset=utf-8",css:"text/css; charset=utf-8",xml:"application/xml; charset=utf-8",txt:"text/plain; charset=utf-8"};
export default {async fetch(request,env){const u=new URL(request.url),p=u.pathname;
if(Object.hasOwn(fontAssets,p)){
 if(request.method!=="GET"&&request.method!=="HEAD")return new Response("Method not allowed",{status:405});
 const bytes=request.method==="HEAD"?null:Uint8Array.from(atob(fontAssets[p]),c=>c.charCodeAt(0));return new Response(bytes,{headers:{"Content-Type":"font/woff2","Cache-Control":"public,max-age=31536000,immutable","X-Content-Type-Options":"nosniff"}});
}
if(p==="/en"||p.startsWith("/en/"))return Response.redirect(new URL((p.slice(3)||"/")+u.search,u),302);
if(Object.hasOwn(emeraldAssets,p)){
 if(request.method!=="GET"&&request.method!=="HEAD")return new Response("Method not allowed",{status:405});
 const bytes=request.method==="HEAD"?null:Uint8Array.from(atob(emeraldAssets[p]),c=>c.charCodeAt(0));
 return new Response(bytes,{headers:{"Content-Type":"image/webp","Cache-Control":"public,max-age=86400","X-Content-Type-Options":"nosniff"}});
}

if(p==="/products"||p==="/products/"||p==="/products/index.html")return Response.redirect(new URL("/library/",u),301);
if(p==="/library-catalog.json")return serveCatalogue(request,env);
if(p.startsWith("/v1/"))return env.APP.fetch(request);
const plantRoute=p.match(/^\/(?:((?:ps|fa|ur))\/)?herbs\/([A-Za-z0-9][A-Za-z0-9_-]{0,99})\/?$/);if(plantRoute)return servePlantEntry(request,env,pages,plantRoute);
const entryRoute=p.match(/^\/(?:((?:ps|fa|ur))\/)?library\/([A-Za-z0-9][A-Za-z0-9_-]{0,127})\/?$/);if(entryRoute)return serveLibraryEntry(request,env,pages,entryRoute);
if(p==="/app"||p==="/app.html")return Response.redirect(app+"/app"+u.search,302);
if(p==="/sw.js"||p==="/manifest.webmanifest"||p==="/ghazali-logo.png"||p==="/ghazali_all_100_plants_final.json"||p.startsWith("/hero-scenes/")||p.startsWith("/css/")||p.startsWith("/js/")||p.startsWith("/data/")||p.startsWith("/mufrad-aza/")||/^\/icon-.*\.png$/.test(p))return env.APP.fetch(request);
if(request.method!=="GET"&&request.method!=="HEAD")return new Response("Method not allowed",{status:405});
let k=p==="/"?"/index.html":p.endsWith("/")?p+"index.html":p;
if(!Object.hasOwn(pages,k)&&Object.hasOwn(pages,p+"/index.html"))return Response.redirect(new URL(p+"/"+u.search,u),301);
if(!Object.hasOwn(pages,k))return env.APP.fetch(request);
return new Response(request.method==="HEAD"?null:pages[k],{headers:{"Content-Type":types[k.split(".").pop()]||"text/plain","Cache-Control":"no-cache","X-Content-Type-Options":"nosniff"}});
}};