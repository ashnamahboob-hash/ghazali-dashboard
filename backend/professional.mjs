import {session} from './accounts.mjs';
const response=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Vary':'Cookie'}});
export async function professionalRequest(request,env){
 if(request.method!=='GET')return response({error:'method_not_allowed'},405);
 const user=await session(env,request);
 if(!user)return response({error:'sign_in_required'},401);
 if(!user.email_verified)return response({error:'email_verification_required'},403);
 const grant=await env.DB.prepare("SELECT status FROM app_professional_access WHERE account_id=?").bind(user.id).first();
 if(grant?.status!=='approved')return response({error:'professional_access_required',status:grant?.status||'not_requested'},403);
 const after=new URL(request.url).searchParams.get('after')||'';
 if(after.length>100)return response({error:'invalid_cursor'},400);
 const rows=await env.DB.prepare("SELECT id,record_json FROM section_records WHERE section='mufrad_aza_recipes' AND archived=0 AND id>? AND json_extract(record_json,'$.status')='approved' AND json_extract(record_json,'$.professionalApproved')=1 ORDER BY id LIMIT 26").bind(after).all();
 const records=[];let size=0;
 for(const row of rows.results.slice(0,25)){
 const n=new TextEncoder().encode(row.record_json).length;if(records.length&&size+n>650000)break;size+=n;
 const r=JSON.parse(row.record_json);
 // Never expose administrative metadata or drafts.
 const data={id:row.id,book:r.book,chapter:r.chapter,number:r.number,title:r.title,page:r.page,titles:r.titles,fields:r.fields,originalUrdu:r.originalUrdu,translations:r.translations,note:r.note,ingredientSafety:r.ingredientSafety};
 records.push(data);
 }
 return response({records,next:rows.results.length>records.length?records.at(-1).id:null});
}
