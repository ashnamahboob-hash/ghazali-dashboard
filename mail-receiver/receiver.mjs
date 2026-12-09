import PostalMime from 'postal-mime';
const recipient='info@ghazalikhazana.com';
const MAX=10*1024*1024;
const clip=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'';
const emailOk=x=>typeof x==='string'&&x.length<=254&&/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(x);
export async function receive(message,env){
 if(message.to?.toLowerCase()!==recipient){message.setReject('Unknown recipient');return;}
 if(!Number.isSafeInteger(message.rawSize)||message.rawSize<1||message.rawSize>MAX){message.setReject('Message exceeds 10 MB limit');return;}
 const raw=await new Response(message.raw).arrayBuffer();
 if(raw.byteLength>MAX){message.setReject('Message exceeds 10 MB limit');return;}
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),x=>x.toString(16).padStart(2,'0')).join('');
 if(await env.DB.prepare('SELECT mail_id FROM official_mail_raw WHERE digest=?').bind(digest).first())return;
 const parsed=await PostalMime.parse(raw);
 const sender=emailOk(parsed.from?.address)?parsed.from.address:message.from;
 if(!emailOk(sender)){message.setReject('Invalid sender');return;}
 const subject=clip(parsed.subject,160).replace(/[\r\n]+/g,' ')||'(No subject)';
 const body=clip(parsed.text,8000)||(parsed.html?'HTML message — download the original email to read it.':'(No text content)');
 const id=crypto.randomUUID(),key='mail/'+digest+'.eml';
 await env.MAIL_RAW.put(key,raw,{httpMetadata:{contentType:'application/octet-stream'}});
 try{
  await env.DB.batch([
   env.DB.prepare("INSERT INTO official_mail(id,direction,state,sender,recipient,subject,body) VALUES (?,'in','new',?,?,?,?)").bind(id,sender,recipient,subject,body),
   env.DB.prepare('INSERT INTO official_mail_raw(mail_id,digest,object_key,attachment_count,raw_size) VALUES (?,?,?,?,?)').bind(id,digest,key,parsed.attachments?.length||0,raw.byteLength)
  ]);
 }catch(e){if(!await env.DB.prepare('SELECT mail_id FROM official_mail_raw WHERE digest=?').bind(digest).first())throw e;}
}
export default {fetch(){return new Response('Not found',{status:404})},email:receive};
