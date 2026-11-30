import {processTranslation} from "./jobs.mjs";
import {languages} from "./core.mjs";
import {randomUUID} from "node:crypto";

// Durable state, one task per invocation. Invoke tick from a server scheduler.
// A pause prevents new claims; an already-running translation may finish.
export function createQueue({db,storage,provider}){
 const jobs=db.collection("medical_translation_jobs");
 const ref=id=>jobs.doc(id);
 async function start(ids,actor){
  if(!Array.isArray(ids)||!ids.length||ids.length>100||!actor)throw Error("Invalid job");
  const unique=[...new Set(ids)];
  if(unique.some(id=>typeof id!=="string"||!/^(qanun|sabir)-\d{2}-\d{3}$/.test(id)))throw Error("Invalid recipe ID");
  const id=randomUUID();
  const tasks=unique.flatMap(id=>languages.map(lang=>({id,lang,state:"pending",attempts:0})));
  await ref(id).create({actor,state:"running",tasks,createdAt:Date.now(),updatedAt:Date.now()});
  return id;
 }
 async function control(id,action){
  if(!["pause","resume"].includes(action))throw Error("Invalid action");
  return db.runTransaction(async tx=>{
   const s=await tx.get(ref(id));if(!s.exists)throw Error("Job not found");
   const j=s.data();if(["complete","complete_with_errors"].includes(j.state))return j.state;
   const state=action==="pause"?"paused":"running";
   tx.update(ref(id),{state,updatedAt:Date.now()});return state;
  });
 }
 async function status(id){
  const s=await ref(id).get();if(!s.exists)throw Error("Job not found");
  const j=s.data(),total=j.tasks.length;
  const done=j.tasks.filter(t=>["needs_human_review","skipped","failed"].includes(t.state)).length;
  return {state:j.state,total,done,percent:Math.floor(100*done/total),tasks:j.tasks};
 }
 async function tick(id){
  const token=randomUUID();
  const claim=await db.runTransaction(async tx=>{
   const s=await tx.get(ref(id));if(!s.exists||s.data().state!=="running")return null;
   const j=s.data(),tasks=j.tasks,now=Date.now();
   // Only one active claim per job; a crashed worker can be retried after lease expiry.
   if(tasks.some(t=>t.state==="processing"&&t.leaseUntil>now))return null;
   for(const t of tasks)if(t.state==="processing"&&t.leaseUntil<=now){t.state=t.attempts>=3?"failed":"pending";delete t.token;delete t.leaseUntil;}
   const i=tasks.findIndex(t=>t.state==="pending");
   if(i<0){tx.update(ref(id),{tasks,state:tasks.some(t=>t.state==="failed")?"complete_with_errors":"complete",updatedAt:now});return null;}
   tasks[i]={...tasks[i],state:"processing",attempts:tasks[i].attempts+1,token,leaseUntil:now+300000};
   tx.update(ref(id),{tasks,updatedAt:now});return {i,...tasks[i]};
  });
  if(!claim)return false;
  let outcome;
  try{outcome=await processTranslation({id:claim.id,lang:claim.lang,storage,provider});}
  catch{outcome={state:claim.attempts>=3?"failed":"pending"};}
  await db.runTransaction(async tx=>{
   const s=await tx.get(ref(id));if(!s.exists)return;
   const j=s.data(),tasks=j.tasks,t=tasks[claim.i];if(t.token!==token)return;
   tasks[claim.i]={id:t.id,lang:t.lang,attempts:t.attempts,state:outcome.state};
   const finished=tasks.every(t=>["needs_human_review","skipped","failed"].includes(t.state));
   tx.update(ref(id),{tasks,state:finished?(tasks.some(t=>t.state==="failed")?"complete_with_errors":"complete"):j.state,updatedAt:Date.now()});
  });
  return true;
 }
 return {start,control,status,tick};
}
