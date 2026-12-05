const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(request.method!=='GET')return json({error:'method_not_allowed'},405);
 try{
 if(url.pathname==='/v1/health'){const db=await env.DB.prepare('SELECT MAX(version) AS version FROM schema_migrations').first(); await env.MEDIA.list({limit:1});return json({ok:true,environment:'staging',schema:db.version,storage:'ok'});}
 if(url.pathname==='/v1/entries'){const raw=url.searchParams.get('limit')||'50';if(!/^\d+$/.test(raw)||+raw<1||+raw>100)return json({error:'invalid_limit'},400);const after=url.searchParams.get('after')||'';if(after.length>128)return json({error:'invalid_cursor'},400);const result=await env.DB.prepare('SELECT code,publication_kind,payload_json FROM public_entries WHERE code > ? ORDER BY code LIMIT ?').bind(after,+raw+1).all();const rows=result.results.slice(0,+raw);return json({entries:rows.map(r=>({code:r.code,kind:r.publication_kind,data:JSON.parse(r.payload_json)})),next:result.results.length>+raw?rows[rows.length-1].code:null});}
 return json({error:'not_found'},404);
 }catch(e){return json({error:'service_unavailable'},503);}
}};