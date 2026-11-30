// Server-only API. Mount behind HTTPS; never expose provider credentials.
export function createTranslationAPI({auth,queue,adminUids,origin,glossary}){
 const admins=new Set(adminUids);
 return async function handle(req){
  const cors={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"Authorization, Content-Type","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Cache-Control":"no-store","Vary":"Origin"};
  const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json"}});
  if(req.headers.get("Origin")&&req.headers.get("Origin")!==origin)return json({error:"Forbidden origin"},403);
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
  let user;
  try{const token=req.headers.get("Authorization")?.match(/^Bearer (.+)$/)?.[1];if(!token)throw Error();user=await auth.verifyIdToken(token,true);}catch{return json({error:"Unauthorized"},401);}
  if(!admins.has(user.uid))return json({error:"Forbidden"},403);
  const path=new URL(req.url).pathname.replace(/\/$/,"");
  try{
   if(path==="/translation/glossary"&&req.method==="GET")return json({entries:await glossary.list()});
   if(path==="/translation/glossary"&&req.method==="POST"){
    const raw=await req.text();if(raw.length>16000)return json({error:"Request too large"},413);
    return json({id:await glossary.save(JSON.parse(raw),user.uid)},201);
   }
   if(path==="/translation/jobs"&&req.method==="POST"){
    const raw=await req.text();if(raw.length>16000)return json({error:"Request too large"},413);
    const body=JSON.parse(raw);
    return json({id:await queue.start(body.ids,user.uid)},201);
   }
   const m=path.match(/^\/translation\/jobs\/([0-9a-f-]{36})(?:\/(pause|resume))?$/);
   if(m&&req.method==="GET"&&!m[2])return json(await queue.status(m[1]));
   if(m&&req.method==="POST"&&m[2])return json({state:await queue.control(m[1],m[2])});
   return json({error:"Not found"},404);
  }catch(e){return json({error:"Translation request failed"},400);}
 };
}
