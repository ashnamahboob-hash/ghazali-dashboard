async function verifyGhazaliSession(jwt,env){
 if(!/^gk\.[a-f0-9]{64}$/.test(jwt)||!env.ACCOUNT_DB)throw Error("Invalid session token");
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(jwt.slice(3)))),b=>b.toString(16).padStart(2,"0")).join("");
 const u=await env.ACCOUNT_DB.prepare("SELECT a.id,a.email, EXISTS(SELECT 1 FROM app_professional_access p WHERE p.account_id=a.id AND p.status='approved' AND p.approved_by=a.email) AS owner FROM app_service_tokens t JOIN app_accounts a ON a.id=t.account_id JOIN app_sessions s ON s.token_hash=t.session_hash AND s.account_id=a.id WHERE t.token_hash=? AND t.expires_at>unixepoch() AND s.expires_at>unixepoch() AND a.disabled=0 AND a.email_verified=1").bind(hash).first();
 if(!u)throw Error("Invalid session token");
 return {sub:u.id,isOwner:!!u.owner};
}

var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// plantnet-proxy.js
var ALLOWED = /* @__PURE__ */ new Set(["https://ashnamahboob-hash.github.io","https://ghazali-herbs.ghazalikhazana.workers.dev","https://ghazalikhazana.com","https://www.ghazalikhazana.com","https://app.ghazalikhazana.com","https://admin.ghazalikhazana.com"]);
function cors(origin) {
  return { ...ALLOWED.has(origin) ? { "Access-Control-Allow-Origin": origin } : {}, "Vary": "Origin", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type,Authorization", "Access-Control-Max-Age": "600" };
}
__name(cors, "cors");
function reply(data, status, origin) {
  return new Response(JSON.stringify(data), { status, headers: { ...cors(origin), "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
__name(reply, "reply");
var plantnet_proxy_default = { async fetch(request, env) {
  const origin = request.headers.get("Origin") || "";
  if (request.method === "OPTIONS") return ALLOWED.has(origin) ? new Response(null, { status: 204, headers: cors(origin) }) : reply({ error: "Origin not allowed" }, 403, origin);
  if (!ALLOWED.has(origin)) return reply({ error: "Origin not allowed" }, 403, origin);
  const u = new URL(request.url);
  if (u.pathname === "/health" && request.method === "GET") return reply({ ok: true, service: "ghazali-plantnet", configured: !!env.PLANTNET_API_KEY }, 200, origin);
  if (!env.PLANTNET_API_KEY) return reply({ error: "PlantNet not configured" }, 503, origin);
  if (!env.PLANTNET_RATE_LIMIT) return reply({ error: "Rate limiting not configured" }, 503, origin);
  if (!(u.pathname === "/identify" && request.method === "POST" || u.pathname === "/species" && request.method === "GET")) return reply({ error: "Not found" }, 404, origin);
  const authorization = request.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) return reply({ error: "Independent sign-in required" }, 401, origin);
  let user;
  try {
    user = await verifyGhazaliSession(authorization.slice(7),env);
    if (!user.sub) throw Error("Invalid account");
  } catch (_) {
    return reply({ error: "Invalid session token" }, 401, origin);
  }
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const key = "plantnet:" + user.sub + ":" + ip + ":" + Math.floor(Date.now() / 36e5);
  try {
    const count = Number(await env.PLANTNET_RATE_LIMIT.get(key) || 0);
    if (count >= 25) return reply({ error: "Hourly request limit reached" }, 429, origin);
    await env.PLANTNET_RATE_LIMIT.put(key, String(count + 1), { expirationTtl: 7200 });
  } catch (e) {
    console.error("rate-limit-failure", String(e));
    return reply({ error: "Rate limit service unavailable" }, 503, origin);
  }
  if (u.pathname === "/identify" && request.method === "POST") {
    if (!/^multipart\/form-data;\s*boundary=/i.test(request.headers.get("Content-Type") || "")) return reply({ error: "Multipart image required" }, 415, origin);
    if (Number(request.headers.get("content-length") || 0) > 3e6) return reply({ error: "Image too large" }, 413, origin);
    const body = await request.arrayBuffer();
    if (body.byteLength > 3e6) return reply({ error: "Image too large" }, 413, origin);
    const p = new URL("https://my-api.plantnet.org/v2/identify/all");
    p.searchParams.set("api-key", env.PLANTNET_API_KEY);
    p.searchParams.set("nb-results", "5");
    p.searchParams.set("lang", /^(en|fr|ar|fa|ur)$/.test(u.searchParams.get("lang") || "") ? u.searchParams.get("lang") : "en");
    p.searchParams.set("include-related-images", "true");
    let r;
    try {
      r = await fetch(p, { method: "POST", headers: { "Content-Type": request.headers.get("Content-Type") }, body, signal: AbortSignal.timeout(2e4) });
    } catch (_) {
      return reply({ error: "PlantNet upstream unavailable" }, 502, origin);
    }
    return new Response(r.body, { status: r.status, headers: { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
  if (u.pathname === "/species" && request.method === "GET") {
    const p = new URL("https://my-api.plantnet.org/v2/species");
    p.searchParams.set("api-key", env.PLANTNET_API_KEY);
    p.searchParams.set("prefix", (u.searchParams.get("prefix") || "").slice(0, 120));
    p.searchParams.set("page", "1");
    p.searchParams.set("pageSize", "20");
    p.searchParams.set("lang", /^(en|fr|ar|fa|ur)$/.test(u.searchParams.get("lang") || "") ? u.searchParams.get("lang") : "en");
    let r;
    try {
      r = await fetch(p, { signal: AbortSignal.timeout(12e3) });
    } catch (_) {
      return reply({ error: "PlantNet upstream unavailable" }, 502, origin);
    }
    return new Response(r.body, { status: r.status, headers: { ...cors(origin), "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
  return reply({ error: "Not found" }, 404, origin);
} };
export {
  plantnet_proxy_default as default
};

