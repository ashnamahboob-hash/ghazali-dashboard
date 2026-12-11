import {privatePage} from './public-seo.mjs';
import responsiveAssets from './responsive-assets.mjs';
import {performanceHelpers} from './performance.mjs';
import {servePlantEntry} from "./plant-detail.mjs";
import {serveCatalogue} from "./library-catalogue.mjs";
import {serveLibraryEntry} from "./library-detail.mjs";
import font_assets_default from "./font-assets.mjs";
import emerald_assets_default from "./emerald-assets.mjs";
import pages_default from "./pages.mjs";
import {serveSitemap} from "./sitemap.mjs";
// Use the same verified page on the homepage, contact page, and localized footers.
const socialFacebookHref = "https://www.facebook.com/profile.php?id=61581061088704";
for (const [socialPath, socialHtml] of Object.entries(pages_default)) {
  if (!socialPath.endsWith(".html")) continue;
  pages_default[socialPath] = socialHtml.replace(/<a\b[^>]*\bdata-social="facebook"[^>]*>/g,
    '<a class="gk-social-icon" data-social="facebook" href="' + socialFacebookHref + '" aria-label="Facebook" title="Facebook">');
}
pages_default["/website-i18n.css"] = pages_default["/website-i18n.css"].replace(
  ".gk-footer .gk-social-pending:not([href]){display:none!important}",
  ".gk-footer .gk-social-pending:not([href]){display:inline-grid;border-style:dashed;opacity:.73}"
);
// Contact pages already have the full social group in their shared footer.
for (const localizedContact of ["/contact/index.html", "/ps/contact/index.html", "/fa/contact/index.html", "/ur/contact/index.html"]) {
  pages_default[localizedContact] = pages_default[localizedContact].replace(
    /<section class="gk-contact-panel gk-contact-social">[\s\S]*?<\/section>/, ""
  );
}
const perf=performanceHelpers(pages_default);
const webAssets={...emerald_assets_default,...responsiveAssets};
var app = "https://app.ghazalikhazana.com";
var types = { html: "text/html; charset=utf-8", js: "application/javascript; charset=utf-8", css: "text/css; charset=utf-8", xml: "application/xml; charset=utf-8", txt: "text/plain; charset=utf-8" };
var worker_default = { async fetch(request, env) {
  const u = new URL(request.url), p = u.pathname;
  if (p === "/sitemap.xml") return serveSitemap(request, env, pages_default["/sitemap.xml"]);
  if (["GET","HEAD"].includes(request.method)) {
    const asset=await perf.textResponse(request,p,types[p.split(".").pop()]);
    if(asset)return asset;
    const proxied=await perf.proxyStatic(request,env,p);
    if(proxied)return proxied;
  }
  if (Object.hasOwn(font_assets_default, p)) {
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    const bytes = request.method === "HEAD" ? null : Uint8Array.from(atob(font_assets_default[p]), (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { "Content-Type": "font/woff2", "Cache-Control": "public,max-age=31536000,immutable", "X-Content-Type-Options": "nosniff" } });
  }
  if (p === "/en" || p.startsWith("/en/")) return Response.redirect(new URL((p.slice(3) || "/") + u.search, u), 302);
  if (Object.hasOwn(webAssets, p)) {
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    const bytes = request.method === "HEAD" ? null : Uint8Array.from(atob(webAssets[p]), (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { "Content-Type": "image/webp", "Cache-Control": Object.hasOwn(responsiveAssets,p)?"public,max-age=31536000,immutable":"public,max-age=86400", "X-Content-Type-Options": "nosniff" } });
  }
  if (p === "/products" || p === "/products/" || p === "/products/index.html") return Response.redirect(new URL("/library/", u), 301);
  if (p === "/library-catalog.json") return serveCatalogue(request, env);
  if (p.startsWith("/v1/")) return env.APP.fetch(request);
  const plantRoute = p.match(/^\/(?:((?:ps|fa|ur))\/)?herbs\/([A-Za-z0-9][A-Za-z0-9_-]{0,99})\/?$/);
  if (plantRoute) return servePlantEntry(request, env, await perf.detailPages((plantRoute[1]?"/"+plantRoute[1]:"")+"/herbs/index.html"), plantRoute);
  const entryRoute = p.match(/^\/(?:((?:ps|fa|ur))\/)?library\/([A-Za-z0-9][A-Za-z0-9_-]{0,127})\/?$/);
  if (entryRoute) return serveLibraryEntry(request, env, await perf.detailPages((entryRoute[1]?"/"+entryRoute[1]:"")+"/library/index.html"), entryRoute);
  if (p === "/app" || p === "/app.html") return Response.redirect(app + "/app" + u.search, 302);
  if (p === "/sw.js" || p === "/manifest.webmanifest" || p === "/ghazali-logo.png" || p === "/ghazali_all_100_plants_final.json" || p.startsWith("/hero-scenes/") || p.startsWith("/css/") || p.startsWith("/js/") || p.startsWith("/data/") || p.startsWith("/mufrad-aza/") || /^\/icon-.*\.png$/.test(p)) return env.APP.fetch(request);
  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
  if (p.endsWith("/index.html") && Object.hasOwn(pages_default,p)) {
    const target=p.slice(0,-"index.html".length);
    const r=Response.redirect(new URL(target+u.search,u),301);
    if(!privatePage(p))return r;
    return new Response(null,{status:301,headers:{Location:r.headers.get("Location"),"X-Robots-Tag":"noindex, follow","Cache-Control":"private, no-store"}});
  }
  let k = p === "/" ? "/index.html" : p.endsWith("/") ? p + "index.html" : p;
  if (!Object.hasOwn(pages_default, k) && Object.hasOwn(pages_default, p + "/index.html")) {
    const r=Response.redirect(new URL(p + "/" + u.search, u), 301);
    if(!privatePage(p+"/index.html"))return r;
    return new Response(null,{status:301,headers:{Location:r.headers.get("Location"),"X-Robots-Tag":"noindex, follow","Cache-Control":"private, no-store"}});
  }
  if (!Object.hasOwn(pages_default, k)) return env.APP.fetch(request);
  return new Response(request.method === "HEAD" ? null : k.endsWith(".html") ? await perf.page(k) : pages_default[k], { headers: { "Content-Type": types[k.split(".").pop()] || "text/plain", "Cache-Control": privatePage(k) ? "private, no-store" : "no-cache", ...(privatePage(k)?{"X-Robots-Tag":"noindex, follow"}:{}), "X-Content-Type-Options": "nosniff" } });
} };

const gkPublicFetch=worker_default.fetch.bind(worker_default);
worker_default.fetch=async function(request,env,ctx){
 const u=new URL(request.url);
 if(request.method!=="GET"||u.pathname!=="/library-catalog.json"||request.headers.has("Authorization")||request.headers.has("Cookie")||!ctx||[...u.searchParams.keys()].some(k=>k!=="after")||u.searchParams.getAll("after").length>1)return gkPublicFetch(request,env,ctx);
 const after=u.searchParams.get("after")||"";
 if(after&&!/^[A-Za-z0-9_-]{1,128}$/.test(after))return gkPublicFetch(request,env,ctx);
 const key=new Request(request.url);
 try{const hit=await caches.default.match(key);if(hit){const h=new Headers(hit.headers);h.set("Cache-Control","no-store");return new Response(hit.body,{status:hit.status,headers:h});}}catch{}
 const r=await gkPublicFetch(request,env,ctx);
 if(r.ok&&r.headers.get("Content-Type")?.includes("application/json")&&!r.headers.has("Set-Cookie"))try{const c=r.clone();const h=new Headers(c.headers);h.set("Cache-Control","public,max-age=20");ctx.waitUntil(caches.default.put(key,new Response(c.body,{status:c.status,headers:h})).catch(()=>{}));}catch{}
 return r;
};

export {
  worker_default as default
};
