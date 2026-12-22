// Lightweight projection of existing public API. No private or draft records.
const value=x=>typeof x==='string'?x:'';
function thumbnail(r){if(r.kind!=='full'||!Array.isArray(r.images))return '';for(const x of r.images){if(!x||!value(x.license)||!value(x.url))continue;try{const u=new URL(x.url,'https://ghazalikhazana.com');if(u.origin==='https://ghazalikhazana.com'&&u.pathname==='/v1/media'&&u.searchParams.get('code')===r.code&&/^[a-f0-9-]{36}$/.test(u.searchParams.get('id')||''))return u.pathname+u.search}catch{}}return '';}
const names=x=>Object.fromEntries(['ps','fa','ur','en','ar'].filter(l=>typeof x?.[l]==='string').map(l=>[l,x[l]]));

// Follow the existing app and editor taxonomy, keeping Taj preparations distinct from Ibn foods.
export function catalogueCategory(r){
 const code=value(r?.code),d=r?.data||{},book=d.sourceBook;
 const tm=/^TM-(PL|AN|MN|OL|MF)-\d+$/.exec(code);
 if(tm)return {PL:'plant',AN:'animal',MN:'mineral',OL:'oil',MF:'other'}[tm[1]];
 if(book==='ibn'||book==='ibn_baytar'||/^IB(?:-[TAMOFS])?\d+$/.test(code)){
  const key=/^IB-([TAMOFS])\d+$/.exec(code)?.[1]||[d.category,d.type].find(v=>['T','A','M','O','F','S'].includes(v));
  return ({T:'plant',A:'animal',M:'mineral',O:'oil',F:'food',S:'industrial'})[key]||'unknown';
 }
 const key=/^([TAMO])\d+$/.exec(code)?.[1]||[d.category,d.type].find(v=>['T','A','M','O','F'].includes(v));
 return ({T:'plant',A:'animal',M:'mineral',O:'oil',F:'other'})[key]||'unknown';
}

export async function serveCatalogue(request,env){
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 const url=new URL(request.url),after=url.searchParams.get('after')||'';
 if(after.length>128)return Response.json({error:'invalid_cursor'},{status:400});
 const api=new URL('/v1/library-catalogue',url);api.searchParams.set('limit','100');if(after)api.searchParams.set('after',after);
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 try{
  const r=await env.APP.fetch(new Request(api,{headers:{Accept:'application/json'}}));
  if(!r.ok)throw Error('public API');
  const d=await r.json();if(!Array.isArray(d.entries)||!(d.next===null||typeof d.next==='string'&&d.next>after))throw Error('invalid page');
  const entries=d.entries.filter(x=>x&&['full','index'].includes(x.kind)&&typeof x.code==='string'&&x.data&&typeof x.data==='object').map(x=>({code:x.code,kind:x.kind,category:catalogueCategory(x),thumbnail:thumbnail(x),data:{names:names(x.data.names),otherNames:names(x.data.otherNames),scientific:value(x.data.scientific),sourceBook:value(x.data.sourceBook),pages:String(x.data.pages??'')}}));
  return request.method==='HEAD'?new Response(null,{headers}):Response.json({entries,next:d.next},{headers});
 }catch{return Response.json({error:'service_unavailable'},{status:503,headers});}
}

const dayNumber=now=>Math.floor((now+16200000)/86400000);
let featureMemo=null;
export function chooseDailyPhotos(records,day){
 const list=[...records].sort((a,b)=>a.code<b.code?-1:a.code>b.code?1:0);
 const count=list.length;
 return {day,count,entries:Array.from({length:Math.min(4,count)},(_,i)=>list[((day*4)%count+i)%count])};
}
async function readDailyPhotos(env,day){
 const u=new URL('/v1/library-featured','https://ghazalikhazana.com');
 u.searchParams.set('day',String(day));
 const r=await env.APP.fetch(new Request(u,{headers:{Accept:'application/json'}}));
 if(!r.ok)throw Error('public entries unavailable');
 const d=await r.json();
 if(d?.day!==day||!Number.isSafeInteger(d.count)||d.count<0||!Array.isArray(d.entries)||d.entries.length!==Math.min(4,d.count))throw Error('invalid featured response');
 const seen=new Set();
 for(const x of d.entries){
  if(!x||typeof x.code!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(x.code)||seen.has(x.code)||!x.names||typeof x.names!=='object'||Array.isArray(x.names)||typeof x.scientific!=='string'||typeof x.license!=='string'||!x.license||typeof x.author!=='string')throw Error('invalid featured card');
  if(thumbnail({code:x.code,kind:'full',images:[{url:x.thumbnail,license:x.license}]})!==x.thumbnail||!x.thumbnail)throw Error('invalid featured image');
  seen.add(x.code);
 }
 return d;
}
export async function serveFeatured(request,env,ctx){
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 const day=dayNumber(Date.now()),key=new Request('https://ghazalikhazana.com/library-featured.json?day='+day);
 try{
  let data=featureMemo?.day===day&&featureMemo.until>Date.now()?featureMemo.data:null;
  if(!data&&ctx&&typeof caches!=='undefined')try{const hit=await caches.default.match(key);if(hit)data=await hit.json()}catch{}
  if(!data){
   data=await readDailyPhotos(env,day);
   featureMemo={day,until:Date.now()+900000,data};
   if(ctx&&typeof caches!=='undefined')try{ctx.waitUntil(caches.default.put(key,Response.json(data,{headers:{'Cache-Control':'public,max-age=900'}})).catch(()=>{}))}catch{}
  }
  return request.method==='HEAD'?new Response(null,{headers}):Response.json(data,{headers});
 }catch{return Response.json({error:'service_unavailable'},{status:503,headers});}
}

