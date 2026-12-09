// Lightweight projection of existing public API. No private or draft records.
const value=x=>typeof x==='string'?x:'';
const names=x=>Object.fromEntries(['ps','fa','ur','en','ar'].filter(l=>typeof x?.[l]==='string').map(l=>[l,x[l]]));
export async function serveCatalogue(request,env){
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 const url=new URL(request.url),after=url.searchParams.get('after')||'';
 if(after.length>128)return Response.json({error:'invalid_cursor'},{status:400});
 const api=new URL('/v1/entries',url);api.searchParams.set('limit','100');if(after)api.searchParams.set('after',after);
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 try{
  const r=await env.APP.fetch(new Request(api,{headers:{Accept:'application/json'}}));
  if(!r.ok)throw Error('public API');
  const d=await r.json();if(!Array.isArray(d.entries)||!(d.next===null||typeof d.next==='string'&&d.next>after))throw Error('invalid page');
  const entries=d.entries.filter(x=>x&&['full','index'].includes(x.kind)&&typeof x.code==='string'&&x.data&&typeof x.data==='object').map(x=>({code:x.code,kind:x.kind,data:{names:names(x.data.names),otherNames:names(x.data.otherNames),scientific:value(x.data.scientific),sourceBook:value(x.data.sourceBook),pages:String(x.data.pages??'')}}));
  return request.method==='HEAD'?new Response(null,{headers}):Response.json({entries,next:d.next},{headers});
 }catch{return Response.json({error:'service_unavailable'},{status:503,headers});}
}
