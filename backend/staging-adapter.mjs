// Cloudflare staging only: same-origin requests, no Firebase SDK or fallback.
const fail=()=>{throw new Error('Staging: دا عملیات لا نه دي فعال سوي؛ د معلوماتو لیکل بند دي.')};
const api=async(path,options={})=>{const r=await fetch(path,{...options,credentials:'same-origin',cache:'no-store',redirect:'error'});if(!r.ok)throw new Error('Cloudflare HTTP '+r.status);return r.json()};
export const initializeApp=()=>({}),getFirestore=()=>({}),getAuth=()=>({currentUser:null});
export const GoogleAuthProvider=class{setCustomParameters(){}};
export const signInWithEmailAndPassword=async()=>fail(),signInWithPopup=async()=>fail(),signInWithRedirect=async()=>fail(),getRedirectResult=async()=>null,updateProfile=async()=>fail();
export const signOut=async()=>location.assign('/cdn-cgi/access/logout');
export function onAuthStateChanged(auth,fn,onError){setTimeout(async()=>{try{const s=await api('/v1/admin/session');if(s.authentication!=='access_verified'||s.draftWrites!==false)throw Error('Staging security check failed');auth.currentUser={email:s.email,uid:'Cloudflare Access',displayName:'',providerData:[{providerId:'cloudflare-access'}],accessVerified:true,getIdToken:async()=>fail()};await fn(auth.currentUser)}catch(e){onError?.(e)}},0);return ()=>{}}
export const collection=(base,...parts)=>({path:[...(base?.path||[]),...parts]}),collectionGroup=()=>({path:['unsupported']}),doc=(base,...parts)=>({path:[...(base?.path||[]),...parts]}),query=(ref,...args)=>ref,orderBy=(...args)=>args,limit=n=>n,serverTimestamp=()=>new Date().toISOString(),deleteField=()=>fail();
const snapshot=rows=>{const docs=rows.map(r=>({id:r.code,ref:{path:'herbs/'+r.code},data:()=>r}));return {docs,size:docs.length,empty:!docs.length,forEach:fn=>docs.forEach(fn)}};
export async function getDocs(ref){if(ref?.path?.join('/')!=='herbs')return fail();const rows=[];let after='';for(;;){const x=await api('/v1/admin/entries?after='+encodeURIComponent(after));rows.push(...x.records);if(!x.next)break;if(x.next<=after)throw Error('Invalid cursor');after=x.next;}return snapshot(rows)}
export async function getDoc(ref){if(ref?.path?.length!==2||ref.path[0]!=='herbs')return fail();const x=await api('/v1/admin/entry?code='+encodeURIComponent(ref.path[1]));return {id:ref.path[1],exists:()=>!!x.record,data:()=>x.record}}
export const setDoc=async()=>fail(),deleteDoc=async()=>fail(),addDoc=async()=>fail(),writeBatch=()=>({set:fail,update:fail,delete:fail,commit:async()=>fail()});
