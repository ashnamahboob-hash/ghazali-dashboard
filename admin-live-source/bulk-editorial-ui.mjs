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

export function withBulkEditorial(markup){
 const table='function plTable(rows){',hook=' plUpdate();if(!cur)',pagination=' const visibleRows=plPaginate(a);';
 const args="action='بندول',cancel='',progress=null",button="yes.onclick=()=>finish(true);foot.append(yes);";
 if([table,hook,pagination,args,button].some(anchor=>markup.split(anchor).length!==2)||!markup.includes('function gkNotice('))throw Error('Bulk editorial dashboard boundary changed');
 return markup.replace(args,"action='بندول',cancel='',alternate='',progress=null")
  .replace(button,"yes.onclick=()=>finish(true);if(alternate){const other=make('button','gkn-cancel',alternate);other.type='button';other.onclick=()=>finish('alternate');foot.append(other)}foot.append(yes);")
  .replace(table,'const gkBulkEditorial=('+clientBulkEditorial.toString()+')();\n'+table)
  .replace(hook,' plUpdate();gkBulkEditorial.draw();if(!cur)')
  .replace(pagination,' const visibleRows=plPaginate(gkBulkEditorial.filter(a));');
}
