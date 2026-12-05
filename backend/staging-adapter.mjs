// Cloudflare staging only: same-origin requests, no Firebase SDK or fallback.
const fail=()=>{throw new Error('Staging: دا عملیات لا نه دي فعال سوي؛ د معلوماتو لیکل بند دي.')};
const api=async(path,options={})=>{const r=await fetch(path,{...options,credentials:'same-origin',cache:'no-store',redirect:'error'});const data=await r.json();if(!r.ok)throw new Error(data.error||'Cloudflare HTTP '+r.status);return data};
let writable=false;
export const canWrite=()=>writable;
const post=(route,body)=>api('/v1/admin/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
export const createDraft=record=>{if(!writable)return fail();return post('drafts',record)};
export const updateDraft=(record,expectedVersion)=>{if(!writable)return fail();return post('draft-update',{record,expectedVersion})};
export const validateBatch=rows=>post('validate',rows);
export const importBatch=rows=>{if(!writable)return fail();return post('import',rows)};
export async function getHistory(code){const x=await api('/v1/admin/history?code='+encodeURIComponent(code));return x.events}

export const initializeApp=()=>({}),getFirestore=()=>({}),getAuth=()=>({currentUser:null});
export const GoogleAuthProvider=class{setCustomParameters(){}};
export const signInWithEmailAndPassword=async()=>fail(),signInWithPopup=async()=>fail(),signInWithRedirect=async()=>fail(),getRedirectResult=async()=>null,updateProfile=async()=>fail();
export const signOut=async()=>location.assign('/cdn-cgi/access/logout');
export function onAuthStateChanged(auth,fn,onError){setTimeout(async()=>{try{const s=await api('/v1/admin/session');if(s.authentication!=='access_verified'||typeof s.draftWrites!=='boolean')throw Error('Staging security check failed');writable=s.draftWrites;auth.currentUser={email:s.email,uid:'Cloudflare Access',displayName:'',providerData:[{providerId:'cloudflare-access'}],accessVerified:true,getIdToken:async()=>fail()};await fn(auth.currentUser)}catch(e){onError?.(e)}},0);return ()=>{}}
export const collection=(base,...parts)=>({path:[...(base?.path||[]),...parts]}),collectionGroup=()=>({path:['unsupported']}),doc=(base,...parts)=>({path:[...(base?.path||[]),...parts]}),query=(ref,...args)=>ref,orderBy=(...args)=>args,limit=n=>n,serverTimestamp=()=>new Date().toISOString(),deleteField=()=>fail();
const snapshot=rows=>{const docs=rows.map(r=>({id:r.id||r.code,ref:{path:'herbs/'+(r.id||r.code)},data:()=>r}));return {docs,size:docs.length,empty:!docs.length,forEach:fn=>docs.forEach(fn)}};

const sectionNames=new Set(['afghan_plants','mufrad_aza_recipes']);
const sectionRef=(r,n)=>r?.path?.length===n&&sectionNames.has(r.path[0]);
const sectionUrl=(r,id=false)=>'/v1/admin/sections?section='+encodeURIComponent(r.path[0])+(id?'&id='+encodeURIComponent(r.path[1]):'');
const sectionGet=async r=>(await api(sectionUrl(r,true))).record;
const sectionDoc=(r,row)=>({id:r.path[1],ref:r,exists:()=>!!row,data:()=>row?.data});
function mergeFields(old,patch){
 const out=structuredClone(old||{});
 for(const [key,v] of Object.entries(patch||{})){
  const path=key.split('.');if(path.some(k=>['__proto__','prototype','constructor'].includes(k)))throw Error('unsafe_key');
  let dest=out;for(const k of path.slice(0,-1)){if(!dest[k]||typeof dest[k]!=='object'||Array.isArray(dest[k]))dest[k]={};dest=dest[k]}dest[path.at(-1)]=v;
 }
 return out;
}
async function sectionWrite(r,data,options={},prior=undefined){
 if(!writable||!sectionRef(r,2))return fail();
 const old=prior===undefined?await sectionGet(r):prior;
 const next=options.merge?mergeFields(old?.data,data):data;
 return post('sections',{operations:[{section:r.path[0],id:r.path[1],action:'set',expectedVersion:old?.version??0,data:next}]});
}
export async function runTransaction(db,fn){
 let ref=null,prior=null,pending=null;
 const tx={get:async r=>{if(ref||!sectionRef(r,2))return fail();ref=r;prior=await sectionGet(r);return sectionDoc(r,prior)},set:(r,data)=>{if(!ref||r.path.join('/')!==ref.path.join('/')||pending)fail();pending={data,merge:false}},update:(r,data)=>{if(!ref||r.path.join('/')!==ref.path.join('/')||!prior||pending)fail();pending={data,merge:true}}};
 const result=await fn(tx);if(pending)await sectionWrite(ref,pending.data,{merge:pending.merge},prior);return result;
}

export async function getDocs(ref){if(sectionRef(ref,1)){const rows=[];let after='';for(;;){const x=await api(sectionUrl(ref)+'&after='+encodeURIComponent(after));rows.push(...x.records);if(!x.next)break;if(x.next<=after)throw Error('Invalid cursor');after=x.next}const docs=rows.map(row=>sectionDoc(doc(ref,row.id),row));return {docs,size:docs.length,empty:!docs.length,forEach:fn=>docs.forEach(fn)}}if(ref?.path?.length===3&&ref.path[0]==='herbs'&&ref.path[2]==='images')return snapshot((await api('/v1/admin/images?code='+encodeURIComponent(ref.path[1]))).images);if(ref?.path?.join('/')!=='herbs')return fail();const rows=[];let after='';for(;;){const x=await api('/v1/admin/entries?after='+encodeURIComponent(after));rows.push(...x.records);if(!x.next)break;if(x.next<=after)throw Error('Invalid cursor');after=x.next;}return snapshot(rows)}
export async function getDoc(ref){if(sectionRef(ref,2))return sectionDoc(ref,await sectionGet(ref));if(ref?.path?.length!==2||ref.path[0]!=='herbs')return fail();const x=await api('/v1/admin/entry?code='+encodeURIComponent(ref.path[1]));return {id:ref.path[1],exists:()=>!!x.record,data:()=>x.record}}
const imageRef=(r,n)=>r?.path?.length===n&&r.path[0]==='herbs'&&r.path[2]==='images';
export const setDoc=async(r,patch,options={})=>{if(sectionRef(r,2))return sectionWrite(r,patch,options);if(!writable||!imageRef(r,4))return fail();return post('image-update',{code:r.path[1],id:r.path[3],patch})};
export const deleteDoc=async r=>{if(sectionRef(r,2)){if(!writable)return fail();const old=await sectionGet(r);if(!old)return;return post('sections',{operations:[{section:r.path[0],id:r.path[1],action:'archive',expectedVersion:old.version}]})}if(!writable||!imageRef(r,4))return fail();return post('image-archive',{code:r.path[1],id:r.path[3]})};
export const addDoc=async(r,image)=>{if(!writable||!imageRef(r,3))return fail();return post('image-upload',{code:r.path[1],image})};
export const writeBatch=()=>{const queued=[];const add=(r,data,options={})=>{if(!sectionRef(r,2))return fail();queued.push({r,data,options})};return {set:add,update:(r,data)=>add(r,data,{merge:true}),delete:fail,commit:async()=>{if(!writable)return fail();for(let i=0;i<queued.length;i+=25){const operations=[];for(const {r,data,options} of queued.slice(i,i+25)){const old=await sectionGet(r);operations.push({section:r.path[0],id:r.path[1],action:'set',expectedVersion:old?.version??0,data:options.merge?mergeFields(old?.data,data):data})}await post('sections',{operations})}}}};

export const archiveDraft=(code,expectedVersion)=>{if(!writable)return fail();return post('archive-draft',{code,expectedVersion})};

export const changePublication=(code,expectedVersion,status)=>{if(!writable)return fail();return post('publication',{code,expectedVersion,status})};

export const previewCompletion=rows=>post('complete-preview',rows);
export const importCompletion=rows=>{if(!writable)return fail();return post('complete-import',rows)};

export const previewIndex=rows=>post('index-preview',rows);
export const publishIndex=rows=>{if(!writable)return fail();return post('index-publish',rows)};
