function clientBulkEditorial(){
 const selected=new Map();
 let book='',busy=false,active='';
 const publicCodes=new Set();
 const labels={incomplete:'نیمګړی',unavailable:'د تایید وړ نه دی',changed:'له ټاکلو وروسته بدل سوی',already:'له مخکې تایید سوی',not_public:'اوس په عامه اپ کې نسته'};
 const vigente=h=>Boolean(h?.editorialApproval)&&h.editorialApproval.version===(h.version??0);
 const make=(tag,value)=>{const x=document.createElement(tag);if(value!==undefined)x.textContent=value;return x;};
 async function request(route,rows){
  const response=await fetch('/v1/admin/editorial-'+route,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',redirect:'error',body:JSON.stringify(rows)});
  if(!response.ok)throw Error('editorial_request_failed');
  return response.json();
 }
 function draw(){
  const shell=$('#app'),list=$('#list'),table=list?.querySelector('.pl-table');
  if(libraryBook!==book){selected.clear();publicCodes.clear();active='';book=libraryBook;}
  if(!book||!table||!shell.classList.contains('pro-library'))return;
  const bar=make('div');bar.className='pl-page-controls';
  bar.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px 0';
  const mode=make('button','ډله‌ییز تایید');mode.type='button';mode.disabled=!canWrite()||busy;
  const unpublish=make('button',active==='unpublish'?'د خپرو مدخلونو لېست وتړه':'خپاره مدخلونه مسودې ته واړوه');
  unpublish.type='button';unpublish.disabled=!canWrite()||busy;
  const all=make('button','د دې پاڼې وړ مدخلونه وټاکه');
  const clear=make('button','ټاکنه پاکه کړه');
  const prepare=make('button',active==='unpublish'?'ټاکلي خپاره مدخلونه وګوره':'وګوره او تایید کړه');prepare.className='p';
  for(const b of [all,clear,prepare])b.type='button';
  const count=make('span');count.setAttribute('aria-live','polite');
  const boxes=[];
  const refresh=()=>{
   mode.setAttribute('aria-expanded',String(active==='review'));
   unpublish.setAttribute('aria-expanded',String(active==='unpublish'));
   all.hidden=clear.hidden=prepare.hidden=count.hidden=!active;
   all.disabled=busy||selected.size>=25||!boxes.some(x=>!x.disabled&&!x.checked);
   clear.disabled=prepare.disabled=busy||!selected.size;
   count.textContent=(active==='unpublish'?'خپاره سوي: '+publicCodes.size+' · ':'')+selected.size+' / 25 ټاکل سوي';
  };
  const th=make('th','ټاکنه');th.hidden=!active;table.tHead?.rows[0]?.prepend(th);
  for(const tr of table.querySelectorAll('tbody tr[data-c]')){
   const code=tr.dataset.c,h=DB[code];
   const name=tr.cells[0];if(vigente(h)){
    const badge=make('small','✓ داخلي تایید');badge.className='pl-status pl-reviewed';name?.append(' ',badge);
   }
   if(active==='unpublish'&&publicCodes.has(code)){
    const badge=make('small','په عامه اپ کې خپور دی');badge.className='pl-status pl-approved';name?.append(' ',badge);
   }
   const td=make('td'),box=make('input');td.hidden=!active;td.setAttribute('data-pl-select','');
   box.type='checkbox';box.style.width='auto';
   box.setAttribute('aria-label','دا مدخل وټاکه: '+(nm(h)||code));
   box.disabled=busy||!canWrite()||(active==='unpublish'?!publicCodes.has(code):!['draft','reviewed'].includes(h?.status));
   box.checked=selected.has(code)&&!box.disabled;
   box.addEventListener('click',e=>e.stopPropagation());
   box.addEventListener('change',()=>{
    if(box.checked&&selected.size>=25){box.checked=false;toast('په هر ځل کې تر ۲۵ مدخلونو پورې ټاکل کېدای سي.');}
    else if(box.checked)selected.set(code,h.version??0);
    else selected.delete(code);
    refresh();
   });
   td.append(box);tr.prepend(td);boxes.push(box);
  }
  mode.onclick=()=>{active=active==='review'?'':'review';selected.clear();plPage=1;renderList();};
  unpublish.onclick=async()=>{
   if(busy||!canWrite())return;
   if(active==='unpublish'){active='';selected.clear();plPage=1;renderList();return;}
   if(dirty){toast('لومړی روان بدلونونه ذخیره کړئ.');return;}
   const originBook=book;busy=true;mode.disabled=unpublish.disabled=true;
   boxes.forEach(x=>x.disabled=true);refresh();
   try{
    const codes=Object.entries(DB).filter(([code,h])=>selectedBook(code,h)).map(([code])=>code);
    const result=new Set();
    for(let i=0;i<codes.length;i+=300){
     const r=await request('unpublish-list',codes.slice(i,i+300));for(const code of r.codes)result.add(code);
    }
    if(originBook!==libraryBook)return;
    publicCodes.clear();for(const code of result)publicCodes.add(code);
    selected.clear();active='unpublish';flt.st='all';plPage=1;
   }catch{await gkNotice({title:'د خپرو مدخلونو لېست خلاص نه سو',description:'پاڼه تازه کړه او بیا هڅه وکړه.',kind:'error'}).result;}
   finally{busy=false;renderList();}
  };
  all.onclick=()=>{for(const box of boxes){if(selected.size>=25)break;if(!box.disabled&&!box.checked){box.checked=true;box.dispatchEvent(new Event('change'));}}refresh();};
  clear.onclick=()=>{selected.clear();for(const box of boxes)box.checked=false;refresh();};
  prepare.onclick=async()=>{
   if(busy||dirty||!canWrite()){if(dirty)toast('لومړی روان بدلونونه ذخیره کړئ.');return;}
   busy=true;refresh();mode.disabled=unpublish.disabled=true;boxes.forEach(x=>x.disabled=true);
   const items=[...selected].map(([code,expectedVersion])=>({code,expectedVersion}));
   const describe=rows=>rows.filter(x=>labels[x.state]).map(x=>x.code+' · '+labels[x.state]+(x.missing?.length?' ('+x.missing.length+')':'')).join('\n');
   try{
    if(active==='unpublish'){
     const preview=await request('unpublish-preview',items);
     const readyByCode=new Map(preview.rows.filter(x=>x.state==='ready').map(x=>[x.code,x]));
     const ready=items.filter(x=>readyByCode.has(x.code)).map(x=>({...x,publicToken:readyByCode.get(x.code).publicToken}));
     const names=ready.map(({code})=>code+' · '+(DB[code]?nm(DB[code])||code:code)+' · '+(readyByCode.get(code).kind==='index'?'عامه فهرست':'بشپړ مدخل')).join('\n');
     const detail=[names,describe(preview.rows)].filter(Boolean).join('\n\n');
     const confirmed=await gkNotice({title:'له عامه اپه د لرې کولو وروستی تایید',description:'ټاکلي مدخلونه به عامو کاروونکو ته نور نه ښکاري. کوډونه، متن، عکسونه او تاریخچه په ډشبورډ کې د مسودې په توګه پاتې کېږي.',stats:[['مسودې ته اوړي',ready.length,'warn'],['پرېښودل سوي',items.length-ready.length]],detail,kind:'warning',action:ready.length?'هو، له عامه اپه یې لرې کړه او مسودې ته یې واړوه':'بندول',cancel:ready.length?'لغوه کول':''}).result;
     if(confirmed!==true||!ready.length)return;
     const out=await request('unpublish',{confirm:true,items:ready});
     for(const row of out.rows)if(row.state==='draft'){
      publicCodes.delete(row.code);
      const change={status:'draft',version:row.version,updatedAt:row.at,updatedBy:auth.currentUser?.email??'',approvedAt:null,approvedBy:null};
      if(DB[row.code])Object.assign(DB[row.code],change);
      if(cur?.code===row.code)Object.assign(cur,change);
     }
     selected.clear();
     await gkNotice({title:out.converted?'ټاکلي مدخلونه مسودې ته واوښتل':'هېڅ مدخل مسودې ته وانه وښت',description:'اصلي مدخلونه نه دي حذف سوي. د متن د اصلاح لپاره د خپرو مدخلونو لېست وتړه او مسودې خلاصې کړه.',stats:[['مسودې ته اوښتي',out.converted,'good'],['پرېښودل سوي',items.length-out.converted,'warn']],detail:describe(out.rows),kind:out.converted?'success':'warning'}).result;
     return;
    }
    const preview=await request('preview',items);
    const eligible=new Set(preview.rows.filter(x=>x.state==='eligible').map(x=>x.code));
    const ready=items.filter(x=>eligible.has(x.code));
    const choice=await gkNotice({title:'د ډله‌ییز تایید کتنه',description:'داخلي تایید یوازې په ډشبورډ کې ثبتېږي. د ټولو کاروونکو د لیدلو لپاره «عامه اپ ته خپرول» وټاکه.',stats:[['د داخلي تایید وړ',ready.length,'good'],['پرېښودل سوي',items.length-ready.length,'warn']],detail:describe(preview.rows),kind:'info',action:ready.length?'یوازې داخلي تایید ثبت کړه':'بندول',alternate:'عامه اپ ته خپرول',cancel:'لغوه کول'}).result;
    if(choice==='alternate'){
     const publicPreview=await request('public-preview',items);
     const publicCodes=new Set(publicPreview.rows.filter(x=>x.state==='eligible').map(x=>x.code));
     const publicReady=items.filter(x=>publicCodes.has(x.code));
     const names=publicReady.map(({code})=>code+' · '+(DB[code]?nm(DB[code])||code:code)).join('\n');
     const detail=[names,describe(publicPreview.rows)].filter(Boolean).join('\n\n');
     const confirmed=await gkNotice({title:'په ژوندي اپ کې د خپرولو وروستی تایید',description:'دا مدخلونه به د ژوندي اپ په عامه کتابتون کې د ټولو کاروونکو لپاره ښکاره سي.',stats:[['خپرېدو ته چمتو',publicReady.length,'good'],['پرېښودل سوي',items.length-publicReady.length,'warn']],detail,kind:'warning',action:publicReady.length?'هو، په ژوندي اپ کې یې خپاره کړه':'بندول',cancel:publicReady.length?'لغوه کول':''}).result;
     if(!confirmed||!publicReady.length)return;
     const out=await request('publish',{confirm:true,items:publicReady});
     for(const row of out.rows)if(row.state==='published'&&DB[row.code]){
      const change={status:'approved',version:row.version,approvedAt:row.at,approvedBy:auth.currentUser?.email??''};
      Object.assign(DB[row.code],change);
      if(cur?.code===row.code)Object.assign(cur,change);
     }
     selected.clear();
     await gkNotice({title:'د عامه خپرولو پایله',description:out.published?'خپاره سوي مدخلونه د ژوندي اپ په کتابتون کې ښکاري.':'هېڅ نوی مدخل نه دی خپور سوی.',stats:[['خپاره سوي',out.published,'good'],['پرېښودل سوي',items.length-out.published,'warn']],detail:describe(out.rows),kind:out.published?'success':'warning'}).result;
     if(cur&&out.rows.some(row=>row.code===cur.code&&row.state==='published'))openHerb(cur.code);
     return;
    }
    if(!choice||!ready.length)return;
    const res=await request('approve',ready);
    for(const row of res.rows)if(row.state==='approved'&&DB[row.code]){
     Object.assign(DB[row.code],{version:row.version,editorialApproval:row.approval});
     if(cur?.code===row.code)Object.assign(cur,{version:row.version,editorialApproval:row.approval});
    }
    selected.clear();
    await gkNotice({title:'د ډله‌ییز تایید پایله',description:'عامه خپرونه نه ده سوې.',stats:[['دننه تایید سوي',res.approved,'good'],['پرېښودل سوي',ready.length-res.approved,'warn']],detail:describe(res.rows),kind:res.approved?'success':'warning'}).result;
   }catch{await gkNotice({title:'پایله تایید نه سوه',description:'پاڼه تازه کړه او د مدخلونو حالت وګوره، بیا هڅه وکړه.',kind:'error'}).result;}
   finally{busy=false;renderList();}
  };
  bar.append(mode,unpublish,all,clear,prepare,count);list.prepend(bar);refresh();
 }
 return {draw,filter:rows=>active==='unpublish'&&book===libraryBook?rows.filter(([code])=>publicCodes.has(code)):rows};
}

function clientTajPhotoReview(){
function gkCanReviewTajPhotos(){
 return auth.currentUser?.role==='owner'&&canWrite()&&libraryBook==='taj';
}
function gkWholePhotoCandidate(rows){
 const mains=(Array.isArray(rows)?rows:[]).filter(i=>i?.label==='بشپړ بوټی');
 return mains.length===1&&mains[0].pending&&/^[0-9a-f-]{36}$/.test(mains[0].id)&&mains[0].order===0?mains[0]:null;
}
async function gkTajPhotoRequest(path,data){
 const r=await fetch(path,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(25000),...(data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})});
 if(!r.ok)throw Error('photo_request_'+r.status);
 return await r.json();
}
async function gkOpenWholePhotoReview(){
 if(!gkCanReviewTajPhotos()||document.getElementById('gk-whole-review'))return;
 const d=document.createElement('dialog');d.id='gk-whole-review';d.dir='rtl';d.setAttribute('aria-labelledby','gk-whole-review-title');
 d.innerHTML='<header><h2 id="gk-whole-review-title">د بشپړو بوټو عکسونه</h2><button type="button" data-close aria-label="کړکۍ بنده کړه">×</button></header><p>جلا عکسونه او د مدخل متن نه بدلېږي.</p><p data-status role="status" aria-live="polite">عکسونه راټولېږي…</p><div data-grid></div><fieldset hidden><legend>د ټاکلو عکسونو د خپرولو اجازه</legend><p>که د یوه عکس اجازه له مخکي ثبت وي، نه بدلېږي. د بې‌سرچینې ټاکلو عکسونو لپاره لاندې معلومات یوازې هغه وخت ولیکئ چي پر ټولو یې سم وي.</p><label>د اجازې ډول<select data-kind><option value="">یوازې له مخکي ثبت سوې اجازې</option><option value="Own work">خپل عکس</option><option value="Permission">د جوړوونکي اجازه</option><option value="AI-generated (ChatGPT)">په چټ‌جي‌پي‌ټي جوړ سوی عکس</option><option value="CC BY 4.0">CC BY 4.0</option><option value="CC BY-SA 4.0">CC BY-SA 4.0</option><option value="CC0 1.0">CC0 1.0</option><option value="Public Domain">عامه ملکیت</option></select></label><label data-extra hidden>جوړوونکی<input data-author maxlength="170"></label><label data-extra hidden>سرچینه یا د اجازې سند<input data-source maxlength="500"></label><label><input type="checkbox" data-rights> تاییدوم چي د ټاکلو عکسونو د خپرولو اجازه سمه ده.</label></fieldset><footer><button type="button" class="p" data-submit disabled>ټاکلي عکسونه تایید او خپاره کړه</button></footer>';
 if(!document.getElementById('gk-taj-photo-style')){
  const css=document.createElement('style');css.id='gk-taj-photo-style';css.textContent=`
#gk-whole-review{width:min(94vw,780px);max-height:90vh;overflow:auto;border:1px solid #b0c6bb;border-radius:16px;padding:16px;background:#fff;color:#16382e}
#gk-whole-review::backdrop{background:#0d2a25a8}
#gk-whole-review header{display:flex;justify-content:space-between;align-items:center;gap:12px}
#gk-whole-review h2{margin:0;font-size:1.2rem}
#gk-whole-review [data-close]{font-size:1.4rem;min-width:42px;min-height:42px}
#gk-whole-review [data-status]{font-weight:700}
#gk-whole-review [data-grid]{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
#gk-whole-review [data-grid] label{display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center;padding:8px;border:1px solid #d3e1da;border-radius:10px;cursor:pointer}
#gk-whole-review [data-grid] input{grid-column:2;grid-row:2;min-width:20px;height:20px;margin:0}
#gk-whole-review [data-grid] img{grid-column:1/-1;grid-row:1;width:100%;aspect-ratio:8/5;object-fit:contain;background:#f3f7f4}
#gk-whole-review [data-grid] small{grid-column:1/-1}
#gk-whole-review fieldset{display:grid;gap:10px;margin:14px 0;padding:12px;border:1px solid #b0c6bb;border-radius:12px}
#gk-whole-review select,#gk-whole-review input:not([type=checkbox]){display:block;width:100%;margin-top:4px}
#gk-whole-review footer{display:flex;justify-content:flex-end;position:sticky;bottom:0;padding:6px 0;background:white}
#gk-whole-review [hidden],#gk-taj-photo-review[hidden]{display:none!important}
`;document.head.append(css);
 }
 document.body.append(d);d.showModal();
 const q=k=>d.querySelector(k),say=t=>{q('[data-status]').textContent=t},grid=q('[data-grid]'),send=q('[data-submit]'),kind=q('[data-kind]'),rights=q('[data-rights]');let busy=false;
 const close=()=>{if(!busy)d.close()};q('[data-close]').onclick=close;d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});d.addEventListener('close',()=>d.remove(),{once:true});
 const rows=[], selected=new Set();
 const buttonState=()=>{send.disabled=busy||!selected.size||!rights.checked;send.textContent=selected.size?'ټاکلي عکسونه تایید او خپاره کړه ('+selected.size+')':'ټاکلي عکسونه تایید او خپاره کړه'};
 kind.onchange=()=>{const v=kind.value;q('[data-author]').parentElement.hidden=!v||v===GK_AI_PHOTO.name;q('[data-source]').parentElement.hidden=!v||v==='Own work'||v===GK_AI_PHOTO.name;rights.checked=false;buttonState()};
 rights.onchange=buttonState;
 for(const input of [q('[data-author]'),q('[data-source]')])input.oninput=()=>{rights.checked=false;buttonState()};
 function credit(){
  const name=kind.value;
  if(!name)return null;
  if(name===GK_AI_PHOTO.name)return {...GK_AI_PHOTO,url:'',via:'ai-generated'};
  return {name,author:q('[data-author]').value.trim(),source:name==='Own work'?'':q('[data-source]').value.trim(),url:'',via:'manual'};
 }
 function item(row){
  const l=document.createElement('label'),c=document.createElement('input'),img=document.createElement('img'),name=document.createElement('span'),status=document.createElement('small');
  c.type='checkbox';img.loading='lazy';img.decoding='async';img.alt='';img.src='/v1/admin/image?code='+encodeURIComponent(row.code)+'&id='+encodeURIComponent(row.id);
  name.textContent=(nm(DB[row.code])||row.code)+' · '+row.code;status.textContent=gkPhotoLicenseReady(row.lic)?'اجازه ثبت ده':'اجازه نه ده ثبت سوې';
  l.append(c,img,name,status);row.checkbox=c;row.caption=status;
  c.onchange=()=>{if(c.checked)selected.add(row);else selected.delete(row);rights.checked=false;buttonState()};
  return l;
 }
 send.onclick=async()=>{
  if(!gkCanReviewTajPhotos()||busy||!selected.size||!rights.checked)return;
  const picked=[...selected],newCredit=credit();
  if(picked.some(x=>!gkPhotoLicenseReady(x.lic)&&x.lic?.name)){say('ځیني عکسونه نیمګړې سرچینه لري؛ لومړی یې په خپل مدخل کي سمه کړئ.');return;}
  if(picked.some(x=>!gkPhotoLicenseReady(x.lic)&&!gkPhotoLicenseReady(newCredit))){say('د بې‌اجازې ټاکلو عکسونو معتبره سرچینه او اجازه ولیکئ.');return;}
  if(!confirm('یوازې دغه ټاکلي '+picked.length+' بشپړ عکسونه به په عام ایپ کي ښکاره سي. خپاره سي؟'))return;
  busy=true;d.querySelectorAll('input,select').forEach(e=>e.disabled=true);buttonState();let done=0;const failed=[];
  try{
   for(const row of picked){
    try{
     const latest=gkWholePhotoCandidate((await gkTajPhotoRequest('/v1/admin/images?code='+encodeURIComponent(row.code))).images);
     if(!latest||latest.id!==row.id||JSON.stringify(latest.lic||{})!==JSON.stringify(row.lic||{}))throw Error('photo_changed');
     if(!gkPhotoLicenseReady(row.lic)){
      await gkTajPhotoRequest('/v1/admin/image-update',{code:row.code,id:row.id,patch:{lic:newCredit}});
      row.lic=newCredit;
     }
     await gkPublishSavedPhoto(row.code,row.id);selected.delete(row);row.checkbox.closest('label').remove();done++;
    }catch(_){failed.push(row.code);row.caption.textContent='خپور نه سو؛ بیا یې وګورئ';}
    say('خپاره سوي: '+done+' / '+picked.length);
   }
   say('خپاره سوي: '+done+(failed.length?' · پاته: '+failed.join('، '):''));
  }finally{busy=false;d.querySelectorAll('input,select').forEach(e=>e.disabled=false);rights.checked=false;buttonState();gkRefreshPhotos();}
 };
 try{
  const {photoStatus}=await gkTajPhotoRequest('/v1/admin/entries?view=photo-status');
  const codes=Object.keys(photoStatus||{}).filter(c=>/^TM-PL-\d{4}$/.test(c)&&DB[c]?.status==='approved'&&Number(photoStatus[c]?.pending)>0).sort();
  let skipped=0,failed=0;
  for(let i=0;i<codes.length&&d.open;i+=6){
   const chunk=await Promise.all(codes.slice(i,i+6).map(async code=>{
    try{const {images}=await gkTajPhotoRequest('/v1/admin/images?code='+encodeURIComponent(code)),x=gkWholePhotoCandidate(images);
     if(!x){if(images?.filter(img=>img.label==='بشپړ بوټی').length>1)skipped++;return null}
     return {...x,code}
    }catch(_){failed++;return null}
   }));
   if(!d.open)return;
   for(const row of chunk.filter(Boolean)){rows.push(row);grid.append(item(row))}
   say('کتل سوي مدخلونه: '+Math.min(i+6,codes.length)+' / '+codes.length);
  }
  q('fieldset').hidden=!rows.length;send.hidden=!rows.length;
  say((rows.length?'د تایید لپاره '+rows.length+' بشپړ عکسونه':'د ګډ تایید لپاره بشپړ عکس نسته')+(skipped?' · '+skipped+' مدخلونه له څو بشپړو عکسونو سره؛ جلا کتنه غواړي.':'')+(failed?' · '+failed+' مدخلونه ونه لوستل سول.':''));
 }catch(_){say('عکسونه ونه لوستل سول؛ کړکۍ بنده او بیا خلاصه کړئ.')}
}


 return {draw(){
  const header=document.querySelector('#app.pro-library .pl-heading .row2');
  if(!header)return;
  let button=header.querySelector('#gk-taj-photo-review');
  if(!button&&gkCanReviewTajPhotos()){
   button=document.createElement('button');button.id='gk-taj-photo-review';button.type='button';
   button.textContent='د بشپړو عکسونو تایید';button.onclick=gkOpenWholePhotoReview;header.prepend(button);
  }
  if(button)button.hidden=!gkCanReviewTajPhotos();
 }};
}

export function withBulkEditorial(markup){
 const table='function plTable(rows){',hook=' plUpdate();if(!cur)',pagination=' const visibleRows=plPaginate(a);';
 const args="action='بندول',cancel='',progress=null",button="yes.onclick=()=>finish(true);foot.append(yes);";
 if([table,hook,pagination,args,button].some(anchor=>markup.split(anchor).length!==2)||!markup.includes('function gkNotice('))throw Error('Bulk editorial dashboard boundary changed');
 return markup.replace(args,"action='بندول',cancel='',alternate='',progress=null")
  .replace(button,"yes.onclick=()=>finish(true);if(alternate){const other=make('button','gkn-cancel',alternate);other.type='button';other.onclick=()=>finish('alternate');foot.append(other)}foot.append(yes);")
  .replace(table,'const gkBulkEditorial=('+clientBulkEditorial.toString()+')();\nconst gkTajPhotoReview=('+clientTajPhotoReview.toString()+')();\n'+table)
  .replace(hook,' plUpdate();gkBulkEditorial.draw();gkTajPhotoReview.draw();if(!cur)')
  .replace(pagination,' const visibleRows=plPaginate(gkBulkEditorial.filter(a));');
}
