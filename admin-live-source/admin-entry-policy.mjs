import {secureAdminIdentity,nativeAdminIdentity,secureAdminApi,renderSecureLogin,staffAllowed} from './admin-secure-login.mjs';
export const ADMIN_HOST='admin.ghazalikhazana.com';
export const RECOVERY_HOST='ghazali-admin-staging.ghazalikhazana.workers.dev';
const ownerPaths=new Set(['/owner-account','/v1/admin/owner-account']);
const deny=()=>Response.json({error:'unauthorized'},{status:401,headers:{'Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff'}});
const notFound=()=>Response.json({error:'not_found'},{status:404,headers:{'Cache-Control':'private,no-store'}});
const redirect=(url)=>new Response(null,{status:302,headers:{Location:url,'Cache-Control':'private,no-store'}});
export async function adminEntrance(req,env,ctx,source){
 const u=new URL(req.url),p=u.pathname,main=u.hostname===ADMIN_HOST,recovery=u.hostname===RECOVERY_HOST;
 if(u.protocol!=='https:'||(!main&&!recovery))return notFound();
 const get=req.method==='GET';
 // Lax cookies permit top-level launches only; all unsafe admin requests must originate here.
 if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.headers.get('Origin')!==u.origin)return Response.json({error:'origin_not_allowed'},{status:403,headers:{'Cache-Control':'private,no-store'}});
 if(main&&get&&p==='/dashboard.webmanifest')return null;
 if(main&&req.headers.get('Sec-Fetch-Site')==='cross-site'&&!['/','/dashboard','/admin-invite'].includes(p))return deny();
 if(p==='/admin-recovery'||p==='/v1/admin/secure-recovery'||ownerPaths.has(p)){
  if(!await nativeAdminIdentity(env,ctx))return deny();
  if(p==='/v1/admin/secure-recovery')return secureAdminApi(req,env,ctx);
  if(ownerPaths.has(p))return null;
  if(!get)return notFound();
  return renderSecureLogin(source,env,ctx,u.searchParams.get('mode')==='enroll'?'enroll':'recover');
 }
 if(recovery){
  if(!await nativeAdminIdentity(env,ctx))return deny();
  if(p==='/v1/admin/secure-login')return secureAdminApi(req,env,ctx);
  if(get&&p==='/dashboard'&&u.searchParams.has('secure-login'))return redirect('https://'+ADMIN_HOST+'/dashboard');
  if(get&&p==='/dashboard'&&(u.searchParams.has('admin-security')||u.searchParams.has('admin-recover')))return redirect(u.origin+'/admin-recovery?mode='+(u.searchParams.has('admin-security')?'enroll':'recover'));
  return null;
 }
 if(p==='/v1/admin/secure-login')return secureAdminApi(req,env,ctx);
 if((get&&p==='/admin-invite')||p==='/v1/admin/staff-enroll')return null;
 if(get&&p==='/dashboard'&&(u.searchParams.has('admin-security')||u.searchParams.has('admin-recover')))return redirect(u.origin+'/admin-recovery?mode='+(u.searchParams.has('admin-security')?'enroll':'recover'));
 if(p==='/v1/admin/independent-login')return deny();
 const who=await secureAdminIdentity(req,env);
 if(!who){
  if(get&&(p==='/'||p==='/dashboard'))return renderSecureLogin(source,env,ctx,'login',u.searchParams.has('ready'));
  return deny();
 }
 if(who.role==='editor'&&!staffAllowed(req,who))return Response.json({error:'permission_denied'},{status:403,headers:{'Cache-Control':'private,no-store'}});
 if(get&&(p==='/'||(p==='/dashboard'&&['admin-login','admin-session','secure-login','secure-session'].some(k=>u.searchParams.has(k)))))return redirect(u.origin+'/dashboard');
 return null;
}
