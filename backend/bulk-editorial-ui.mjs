function clientBulkEditorial(){
 const selected=new Map();
 let book='',busy=false;
 const labels={incomplete:'نیمګړی',unavailable:'د تایید وړ نه دی',changed:'له ټاکلو وروسته بدل سوی',already:'له مخکې تایید سوی'};
 const vigente=h=>Boolean(h?.editorialApproval)&&h.editorialApproval.version===(h.version??0);
 const make=(tag,value)=>{const x=document.createElement(tag);if(value!==undefined)x.textContent=value;return x;};
 async function request(route,rows){
  const response=await fetch('/v1/admin/editorial-'+route,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',redirect:'error',body:JSON.stringify(rows)});
  if(!response.ok)throw Error('editorial_request_failed');
  return response.json();
 }
 function draw(){
  const shell=$('#app'),list=$('#list'),table=list?.querySelector('.pl-table');
  if(libraryBook!==book){selected.clear();book=libraryBook;}
  if(!book||!table||!shell.classList.contains('pro-library'))return;
  const bar=make('div');bar.className='pl-page-controls';
  bar.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px 0';
  const mode=make('button','ډله‌ییز تایید');mode.type='button';mode.disabled=!canWrite()||busy;
  mode.setAttribute('aria-expanded',String(active));
  const all=make('button','د دې پاڼې وړ مدخلونه وټاکه');
  const clear=make('button','ټاکنه پاکه کړه');
  const prepare=make('button','وګوره او تایید کړه');prepare.className='p';
  for(const b of [all,clear,prepare])b.type='button';
  const count=make('span');count.setAttribute('aria-live','polite');
  const boxes=[];
  const refresh=()=>{
   mode.setAttribute('aria-expanded',String(active));
   all.hidden=clear.hidden=prepare.hidden=count.hidden=!active;
   all.disabled=busy||selected.size>=25||!boxes.some(x=>!x.disabled&&!x.checked);
   clear.disabled=prepare.disabled=busy||!selected.size;
   count.textContent=selected.size+' / 25 ټاکل سوي · یوازې داخلي تایید';
  };
  const th=make('th','ټاکنه');th.hidden=!active;table.tHead?.rows[0]?.prepend(th);
  for(const tr of table.querySelectorAll('tbody tr[data-c]')){
   const code=tr.dataset.c,h=DB[code];
   const name=tr.cells[0];if(vigente(h)){
    const badge=make('small','✓ داخلي تایید');badge.className='pl-status pl-reviewed';name?.append(' ',badge);
   }
   const td=make('td'),box=make('input');td.hidden=!active;
   box.type='checkbox';box.style.width='auto';
   box.setAttribute('aria-label','دا مدخل وټاکه: '+(nm(h)||code));
   box.disabled=busy||!canWrite()||vigente(h)||!['draft','reviewed'].includes(h?.status);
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
  mode.onclick=()=>{active=!active;if(!active)selected.clear();renderList();};
  all.onclick=()=>{for(const box of boxes){if(selected.size>=25)break;if(!box.disabled&&!box.checked){box.checked=true;box.dispatchEvent(new Event('change'));}}refresh();};
  clear.onclick=()=>{selected.clear();for(const box of boxes)box.checked=false;refresh();};
  prepare.onclick=async()=>{
   if(busy||dirty||!canWrite()){if(dirty)toast('لومړی روان بدلونونه ذخیره کړئ.');return;}
   busy=true;refresh();mode.disabled=true;boxes.forEach(x=>x.disabled=true);
   const items=[...selected].map(([code,expectedVersion])=>({code,expectedVersion}));
   const describe=rows=>rows.filter(x=>labels[x.state]).map(x=>x.code+' · '+labels[x.state]+(x.missing?.length?' ('+x.missing.length+')':'')).join('\n');
   try{
    const preview=await request('preview',items);
    const eligible=new Set(preview.rows.filter(x=>x.state==='eligible').map(x=>x.code));
    const ready=items.filter(x=>eligible.has(x.code));
    const ok=await gkNotice({title:'د ډله‌ییز تایید کتنه',description:'دا تایید یوازې په ډشبورډ کې ثبتېږي. هېڅ مدخل په عامه اپ کې نه خپرېږي.',stats:[['د تایید وړ',ready.length,'good'],['پرېښودل سوي',items.length-ready.length,'warn']],detail:describe(preview.rows),kind:ready.length?'info':'warning',action:ready.length?'یوازې داخلي تایید ثبت کړه':'بندول',cancel:ready.length?'لغوه کول':''}).result;
    if(!ok||!ready.length)return;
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
  bar.append(mode,all,clear,prepare,count);list.prepend(bar);refresh();
 }
 let active=false;
 return {draw};
}

export function withBulkEditorial(markup){
 const table='function plTable(rows){',hook=' plUpdate();if(!cur)';
 if(markup.split(table).length!==2||markup.split(hook).length!==2||!markup.includes('function gkNotice('))throw Error('Bulk editorial dashboard boundary changed');
 return markup.replace(table,'const gkBulkEditorial=('+clientBulkEditorial.toString()+')();\n'+table)
  .replace(hook,' plUpdate();gkBulkEditorial.draw();if(!cur)');
}
