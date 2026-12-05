const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const parse=s=>JSON.parse(new TextDecoder().decode(decode(s)));
export async function authenticate(request,env,diagnostic={}){
 try{
 const token=request.headers.get('Cf-Access-Jwt-Assertion');
 if(!token){diagnostic.stage='missing_assertion';return null;} if(token.length>16384||!env.ACCESS_ISSUER||!env.ACCESS_AUD||!env.ADMIN_EMAIL){diagnostic.stage='configuration_or_length';return null;} diagnostic.stage='token_format';
 const parts=token.split('.');if(parts.length!==3)return null;
 const [h,p,s]=parts,header=parse(h),claims=parse(p),now=Math.floor(Date.now()/1000);
 diagnostic.stage='claims';
 if(header.alg!=='RS256'||typeof header.kid!=='string'||claims.iss!==env.ACCESS_ISSUER||!Array.isArray(claims.aud)||!claims.aud.includes(env.ACCESS_AUD)||!Number.isFinite(claims.exp)||claims.exp<=now||!Number.isFinite(claims.iat)||claims.iat>now+60||(claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>now))||typeof claims.sub!=='string'||!claims.sub||typeof claims.email!=='string'||claims.email.toLowerCase()!==env.ADMIN_EMAIL.toLowerCase())return null;
 diagnostic.stage='key_fetch';
 const response=await fetch(env.ACCESS_ISSUER+'/cdn-cgi/access/certs',{redirect:'error'});if(!response.ok)return null;
 diagnostic.stage='key_selection';
 const keys=await response.json();const jwk=keys.keys?.find(k=>k.kid===header.kid&&k.kty==='RSA');if(!jwk)return null;
 diagnostic.stage='signature';
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(s),new TextEncoder().encode(h+'.'+p)))return null;
 return {id:claims.sub};
 }catch{return null;}
}
