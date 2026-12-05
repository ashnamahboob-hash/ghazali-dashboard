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
export async function getDocs(ref){if(ref?.path?.length===3&&ref.path[0]==='herbs'&&ref.path[2]==='images')return snapshot((await api('/v1/admin/images?code='+encodeURIComponent(ref.path[1]))).images);if(ref?.path?.join('/')!=='herbs')return fail();const rows=[];let after='';for(;;){const x=await api('/v1/admin/entries?after='+encodeURIComponent(after));rows.push(...x.records);if(!x.next)break;if(x.next<=after)throw Error('Invalid cursor');after=x.next;}return snapshot(rows)}
export async function getDoc(ref){if(ref?.path?.length!==2||ref.path[0]!=='herbs')return fail();const x=await api('/v1/admin/entry?code='+encodeURIComponent(ref.path[1]));return {id:ref.path[1],exists:()=>!!x.record,data:()=>x.record}}
const imageRef=(r,n)=>r?.path?.length===n&&r.path[0]==='herbs'&&r.path[2]==='images';
export const setDoc=async(r,patch)=>{if(!writable||!imageRef(r,4))return fail();return post('image-update',{code:r.path[1],id:r.path[3],patch})};
export const deleteDoc=async r=>{if(!writable||!imageRef(r,4))return fail();return post('image-archive',{code:r.path[1],id:r.path[3]})};
export const addDoc=async(r,image)=>{if(!writable||!imageRef(r,3))return fail();return post('image-upload',{code:r.path[1],image})};
export const writeBatch=()=>({set:fail,update:fail,delete:fail,commit:async()=>fail()});

export const archiveDraft=(code,expectedVersion)=>{if(!writable)return fail();return post('archive-draft',{code,expectedVersion})};

export const changePublication=(code,expectedVersion,status)=>{if(!writable)return fail();return post('publication',{code,expectedVersion,status})};

export const previewCompletion=rows=>post('complete-preview',rows);
export const importCompletion=rows=>{if(!writable)return fail();return post('complete-import',rows)};

export const previewIndex=rows=>post('index-preview',rows);
export const publishIndex=rows=>{if(!writable)return fail();return post('index-publish',rows)};
