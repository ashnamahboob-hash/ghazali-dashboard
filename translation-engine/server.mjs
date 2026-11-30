import {createServer} from "node:http";
import {initializeApp,applicationDefault} from "firebase-admin/app";
import {getFirestore} from "firebase-admin/firestore";
import {getAuth} from "firebase-admin/auth";
import {createStorage} from "./firestore.mjs";
import {createProvider} from "./provider.mjs";
import {createQueue} from "./queue.mjs";
import {createGlossary} from "./glossary.mjs";
import {createTranslationAPI} from "./api.mjs";

const required=name=>{const v=process.env[name];if(!v)throw Error("Missing "+name);return v};
const app=initializeApp({credential:applicationDefault(),projectId:"ghazali-herbs"});
const db=getFirestore(app);
const auth=getAuth(app);
const provider=createProvider({endpoint:required("TRANSLATION_PROVIDER_URL"),apiKey:required("TRANSLATION_PROVIDER_KEY"),model:required("TRANSLATION_MODEL")});
const queue=createQueue({db,storage:createStorage(db),provider});
const api=createTranslationAPI({auth,queue,glossary:createGlossary(db),adminUids:required("TRANSLATION_ADMIN_UIDS").split(",").map(s=>s.trim()).filter(Boolean),origin:required("DASHBOARD_ORIGIN")});
let ticking=false;
async function tick(){
 if(ticking)return;
 ticking=true;
 try{
  const snap=await db.collection("medical_translation_jobs").where("state","==","running").limit(10).get();
  for(const job of snap.docs)await queue.tick(job.id);
 }catch(e){console.error("Translation scheduler failed",e.name);}
 finally{ticking=false;}
}
const server=createServer(async(req,res)=>{
 try{
  const chunks=[];let size=0;
  for await(const chunk of req){size+=chunk.length;if(size>16000){res.writeHead(413);res.end();return}chunks.push(chunk);}
  const request=new Request("http://localhost"+req.url,{method:req.method,headers:req.headers,...(["GET","HEAD"].includes(req.method)?{}:{body:Buffer.concat(chunks)})});
  const response=await api(request);
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
 }catch{res.writeHead(500);res.end();}
});
server.listen(Number(process.env.PORT||8080),"0.0.0.0");
const timer=setInterval(tick,5000);
process.on("SIGTERM",()=>{clearInterval(timer);server.close();});
