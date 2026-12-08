(() => {
  'use strict';
  const form=document.getElementById('catalog-form'), q=document.getElementById('catalog-search'), lang=document.getElementById('catalog-language'), list=document.getElementById('catalog-results'), status=document.getElementById('catalog-status'), more=document.getElementById('catalog-more');
  if(!form||!q||!lang||!list||!status||!more)return;
  const names=['ps','fa','ur','en'], labels={
    ps:{mhy:'ماهیت',origin:'د پیدایښت ځای',mzj:'طبي مزاج',mzr:'زیانونه او احتیاط',chem:'کیمیاوي اجزا',refs:'حوالې',other:'نور نومونه',index:'یوازې فهرست',open:'تفصیل ولولئ',pages:'مخونه'},
    fa:{mhy:'ماهیت',origin:'خاستگاه',mzj:'مزاج',mzr:'زیان‌ها و احتیاط',chem:'ترکیبات کیمیایی',refs:'مراجع',other:'نام‌های دیگر',index:'فقط فهرست',open:'مطالعهٔ جزئیات',pages:'صفحه‌ها'},
    ur:{mhy:'ماہیت',origin:'مقام پیدائش',mzj:'مزاج',mzr:'مضر اثرات اور احتیاط',chem:'کیمیائی اجزا',refs:'حوالے',other:'دیگر نام',index:'صرف فہرست',open:'تفصیل پڑھیں',pages:'صفحات'},
    en:{mhy:'Identity',origin:'Origin',mzj:'Traditional temperament',mzr:'Adverse effects and precautions',chem:'Constituents',refs:'References',other:'Other names',index:'Index only',open:'Read details',pages:'Pages'}
  };
  const books={taj:'تاج المفردات',qanun:'القانون في الطب',saghir:'قانونچه',ibn_baytar:'ابن البیطار'};
  const value=x=>typeof x==='string'?x.trim():'';
  const normalize=x=>value(x).normalize('NFKD').toLowerCase().replace(/[\p{M}\u0640\u200c\u200d]/gu,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/\s+/g,' ');
  const el=(tag,t,c)=>{const n=document.createElement(tag);if(t)n.textContent=t;if(c)n.className=c;return n;};
  const records=new Map(), api='/v1/entries';
  let after='',done=false,busy=false,failed=false,query='',visible=18;
  const num=n=>new Intl.NumberFormat('ps-AF').format(n);
  function matches(r){
    if(!query)return true;
    const d=r.data, f=[r.code,d.scientific,...names.map(l=>d.names?.[l]),...names.map(l=>d.otherNames?.[l])];
    return f.some(v=>normalize(v).includes(query));
  }
  function row(r, l){
    const d=r.data, text=labels[l], card=el('article','','entry');
    const matched=names.find(k=>k===l&&value(d.names?.[k]))||names.find(k=>value(d.names?.[k]));
    const title=el('h3');const titleText=el('bdi',value(d.names?.[matched])||r.code);if(matched)titleText.lang=matched;title.append(titleText);card.append(title);
    if(value(d.scientific)){const p=el('p');const sci=el('bdi',d.scientific);sci.dir='ltr';p.append(sci);card.append(p);}
    const meta=[(Object.hasOwn(books,d.sourceBook)?books[d.sourceBook]:value(d.sourceBook)),value(d.pages)&&text.pages+' '+d.pages,r.kind==='index'?text.index:''].filter(Boolean).join(' · ');
    if(meta)card.append(el('small',meta,'meta'));
    const code=el('bdi',r.code,'meta');code.dir='ltr';card.append(document.createElement('br'),code);
    if(r.kind!=='full')return card;
    const fields=d.fields?.[l]||{}, other=value(d.otherNames?.[l]);
    const pfields=['mhy','origin','mzj','mzr','chem','refs'].map(k=>[text[k],value(fields[k])]).filter(x=>x[1]);if(other)pfields.splice(1,0,[text.other,other]);
    if(!pfields.length)return card;
    const detail=el('details');detail.lang=l;detail.dir=l==='en'?'ltr':'rtl';detail.append(el('summary',text.open));card.append(detail);
    detail.addEventListener('toggle',()=>{if(!detail.open||detail.children.length!==1)return;for(const [label,val] of pfields){detail.append(el('h4',label),el('p',val,'field'));}});
    return card;
  }
  function render(){
    const l=Object.hasOwn(labels,lang.value)?lang.value:'ps',hits=[...records.values()].filter(matches);
    const shown=hits.slice(0,visible);
    list.replaceChildren(...shown.map(r=>row(r,l)));
    status.textContent=busy?'خپاره ثبتونه را اخیستل کېږي…':failed?'اړیکه پرې سوه. بیا هڅه وکړئ.':done&&!hits.length?'سمون لرونکی ثبت ونه موندل سو.':!done&&!hits.length&&query?'په کتلو سویو ثبتونو کې ونه موندل سو؛ د لټون دوام وټاکئ.':num(shown.length)+' ثبتونه ښکاري'+(done?'؛ ټول سمونونه: '+num(hits.length)+'.':'. نور ثبتونه هم سته.');
    form.querySelector('[type=submit]').disabled=busy;more.disabled=busy;more.hidden=busy||(!failed&&done&&hits.length<=visible);
    more.textContent=failed?'بیا هڅه وکړئ':hits.length>visible?'نورې پایلې':query?'لټون ته دوام ورکړئ':'نور مفردات';
    list.setAttribute('aria-busy',String(busy));
  }
  async function load(pages){
    if(busy||done)return;busy=true;failed=false;render();
    try{
      for(let i=0;i<pages&&!done;i++){
        const u=new URL(api,location.origin);u.searchParams.set('limit',query?'65':'25');if(after)u.searchParams.set('after',after);
        const reply=await fetch(u,{headers:{Accept:'application/json'},credentials:'omit',signal:AbortSignal.timeout(12000)});
        if(!reply.ok)throw Error('catalog request');
        const d=await reply.json();if(!Array.isArray(d.entries)||!(d.next===null||typeof d.next==='string'&&d.next>after))throw Error('catalog pagination');
        for(const r of d.entries){if(!r||!['full','index'].includes(r.kind)||!r.data||typeof r.data!=='object'||typeof r.code!=='string'||!r.code)continue;records.set(r.code,r);}
        after=d.next;done=after===null;
        if(query&&[...records.values()].filter(matches).length>=visible)break;
      }
    }catch{failed=true;}finally{busy=false;render();}
  }
  form.addEventListener('submit',e=>{e.preventDefault();query=normalize(q.value);visible=18;render();if(!done&&query)load(4);});
  lang.addEventListener('change',render);
  more.addEventListener('click',()=>{if(failed){load(query?4:1);return;}if([...records.values()].filter(matches).length>visible){visible+=18;render();}else if(!done){visible+=18;load(query?4:1);}});
  load(1);
})();
