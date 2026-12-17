const origin='https://app.ghazalikhazana.com';
export const googleCallback=origin+'/v1/account/google/callback';
const name='__Host-gk_google';
const te=new TextEncoder();
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const un64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),v=>v.charCodeAt(0));
const json=s=>JSON.parse(new TextDecoder().decode(un64(s)));
const rnd=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
const cookie=(value,age)=>name+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age;
const redirect=(target,cookies=[])=>{const h=new Headers({Location:target,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});for(const c of cookies)h.append('Set-Cookie',c);return new Response(null,{status:303,headers:h})};
const result=(key,sessionCookie)=>redirect(origin+'/app?account='+key,[cookie('',0),...(sessionCookie?[sessionCookie]:[])]);
const enabled=env=>typeof env.GOOGLE_ACCOUNT_CLIENT_ID==='string'&&/^[0-9]+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(env.GOOGLE_ACCOUNT_CLIENT_ID)&&!!env.GOOGLE_ACCOUNT_CLIENT_SECRET;
const oauthValue=/^[A-Za-z0-9_-]{43}$/;
async function verifyToken(token,client,nonce){
 if(typeof token!=='string'||token.length>12000)throw Error('token');
 const parts=token.split('.');if(parts.length!==3)throw Error('token');
 const [h,p,s]=parts,head=json(h),claims=json(p);
 const now=Math.floor(Date.now()/1000);
 if(head.alg!=='RS256'||typeof head.kid!=='string'||!['https://accounts.google.com','accounts.google.com'].includes(claims.iss)||claims.aud!==client||
    (claims.azp!==undefined&&claims.azp!==client)||claims.nonce!==nonce||!Number.isInteger(claims.exp)||claims.exp<=now||!Number.isInteger(claims.iat)||claims.iat>now+60||
    typeof claims.sub!=='string'||!/^[A-Za-z0-9_-]{1,255}$/.test(claims.sub)||claims.email_verified!==true||
    typeof claims.email!=='string'||claims.email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(claims.email))throw Error('claims');
 const response=await fetch('https://www.googleapis.com/oauth2/v3/certs',{signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error('keys');
 const jwk=(await response.json()).keys?.find(k=>k.kid===head.kid&&k.kty==='RSA'&&k.alg==='RS256');if(!jwk)throw Error('key');
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,un64(s),te.encode(h+'.'+p)))throw Error('signature');
 return claims;
}
export async function googleAccount(request,env,{throttle,issueSession}){
 const u=new URL(request.url);
 if(request.method!=='GET'||u.origin!==origin)return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
 const live=enabled(env);
 if(u.pathname.endsWith('/status'))return Response.json({enabled:live},{headers:{'Cache-Control':'no-store'}});
 if(!live)return result('google_unavailable');
 if(!await throttle(env,request,'google-oauth','',20,900))return result('google_failed');
 try{
  if(u.pathname.endsWith('/start')){
   const state=rnd(),verifier=rnd(),nonce=rnd();
   const challenge=b64(await crypto.subtle.digest('SHA-256',te.encode(verifier)));
   const to=new URL('https://accounts.google.com/o/oauth2/v2/auth');
   to.search=new URLSearchParams({client_id:env.GOOGLE_ACCOUNT_CLIENT_ID,redirect_uri:googleCallback,response_type:'code',scope:'openid email profile',state,nonce,code_challenge:challenge,code_challenge_method:'S256',prompt:'select_account'});
   return redirect(to.href,[cookie([state,verifier,nonce].join('.'),600)]);
  }
  if(u.pathname!==new URL(googleCallback).pathname)return new Response(null,{status:404});
  const saved=request.headers.get('Cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1).split('.');
  if(!saved||saved.length!==3||!saved.every(s=>oauthValue.test(s))||u.searchParams.get('state')!==saved[0])return result('google_failed');
  if(u.searchParams.has('error'))return result('google_cancelled');
  const code=u.searchParams.get('code');if(!code||code.length>2048)return result('google_failed');
  const answer=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({code,client_id:env.GOOGLE_ACCOUNT_CLIENT_ID,client_secret:env.GOOGLE_ACCOUNT_CLIENT_SECRET,redirect_uri:googleCallback,code_verifier:saved[1],grant_type:'authorization_code'}),signal:AbortSignal.timeout(8000)});
  if(!answer.ok)return result('google_failed');
  const token=await verifyToken((await answer.json()).id_token,env.GOOGLE_ACCOUNT_CLIENT_ID,saved[2]);
  const email=token.email.trim().toLowerCase(),subject=token.sub,display=(typeof token.name==='string'?token.name.trim():'').slice(0,60);
  const lookup=()=>env.DB.prepare('SELECT a.id,a.email,a.display_name,a.email_verified,a.legacy_uid,a.disabled FROM app_google_accounts g JOIN app_accounts a ON a.id=g.account_id WHERE g.subject=?').bind(subject).first();
  let acct=await lookup();
  if(!acct){
   const occupied=await env.DB.prepare('SELECT id FROM app_accounts WHERE email=?').bind(email).first();
   if(occupied)return result('google_existing');
   const id=crypto.randomUUID();
   try{await env.DB.batch([
    env.DB.prepare('INSERT INTO app_accounts(id,email,display_name,email_verified) VALUES (?,?,?,1)').bind(id,email,display),
    env.DB.prepare('INSERT INTO app_google_accounts(subject,account_id) VALUES (?,?)').bind(subject,id)
   ]);}catch(e){acct=await lookup();if(!acct){const another=await env.DB.prepare('SELECT id FROM app_accounts WHERE email=?').bind(email).first();if(another)return result('google_existing');throw e;}}
   acct||=await lookup();
  }
  if(!acct||acct.disabled||!acct.email_verified)return result('google_failed');
  const sessionResponse=await issueSession(env,acct,request);
  const sessionCookie=sessionResponse.headers.get('Set-Cookie');
  if(!sessionCookie)return result('google_failed');
  return result('google_ok',sessionCookie);
 }catch{return result('google_failed');}
}
