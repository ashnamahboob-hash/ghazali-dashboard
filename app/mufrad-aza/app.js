(function(){
  "use strict";
  const d=window.GhazaliMufradAzaData;
  if(!d)return;
  const el=id=>document.getElementById(id);
  let chapter=1, selected=d.records[0].id;
  const norm=s=>String(s||"").toLocaleLowerCase().replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/[\u064B-\u065F]/g,"").trim();
  const pt=n=>String(n).replace(/[0-9]/g,x=>"۰۱۲۳۴۵۶۷۸۹"[Number(x)]);
  const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
  function chooseChapter(id){chapter=id;selected=(d.records.find(r=>r.chapter===chapter)||{}).id||"";el("recipe-search").value="";render();}
  function showDetail(r){
    el("recipe-title").textContent=r?r.title:"په دې باب کې تر اوسه نمونه نسته";
    el("recipe-source").textContent=r?"چاپي مخ "+pt(r.printedPage)+" · د ورکړل سوي PDF مخ "+pt(r.pdfPage)+" · د کتاب نوم: "+d.title:"د نوملړ د بشپړېدو په تمه";
    el("original-title").textContent=r?r.title:"—";
    el("recipe-note").textContent=r?r.note:"په دې باب کې به وروسته د کتاب اصلي نسخې ثبت سي.";
    el("original-text").textContent="لا نه دی ډیجیټل سوی؛ د اصل سکین له مخې به بیاکتنه کېږي.";
    el("translation").textContent="تر استخراج او علمي تصحیح وروسته به ثبت سي.";
    el("review-status").textContent=r?"سرلیک تایید سوی؛ د نسخې بشپړ متن لا نه دی تایید سوی":"د راتلونکي کار لپاره تش باب";
  }
  function renderChapters(){
    const c=el("chapters");c.replaceChildren();
    d.chapters.forEach(x=>{
      const b=node("button","chapter");b.type="button";b.setAttribute("aria-pressed",String(x.id===chapter));
      b.append(node("strong","",pt(x.id)+" — "+x.title));
      b.append(node("small","", "له چاپي مخ "+pt(x.start)+(x.end?" تر "+pt(x.end):" وروسته")));
      b.addEventListener("click",()=>chooseChapter(x.id));c.append(b);
    });
  }
  function renderList(){
    const c=el("recipe-list");c.replaceChildren();
    const q=norm(el("recipe-search").value);
    const list=d.records.filter(r=>r.chapter===chapter && (!q||norm(r.title).includes(q)||norm(pt(r.printedPage)).includes(q)||String(r.printedPage).includes(q)));
    if(!list.some(x=>x.id===selected))selected=list[0]?.id||"";
    el("result-count").textContent=pt(list.length)+" نمونې";
    el("list-title").textContent=d.chapters.find(c=>c.id===chapter).title;
    if(!list.length){c.append(node("p","empty",q?"د لټون لپاره نتیجه ونه موندل سوه.":"د دې باب نسخې به په راتلونکي پړاو کې ثبت سي."));showDetail(null);return;}
    list.forEach(r=>{
      const b=node("button","recipe");b.type="button";b.setAttribute("aria-pressed",String(r.id===selected));
      const main=node("span");main.append(node("strong","",r.title),node("small","",r.id));
      b.append(main,node("span","tag","مخ "+pt(r.printedPage)));
      b.addEventListener("click",()=>{selected=r.id;renderList();});
      c.append(b);
    });
    showDetail(list.find(x=>x.id===selected));
  }
  function renderTopics(){
    const c=el("topic-list");c.replaceChildren();
    d.topics.forEach(t=>{
      const box=node("article","topic");
      box.append(node("h3","",t.title),node("p","",t.description),node("p","", "د کتاب چاپي مخ: "+pt(t.printedPage)));
      c.append(box);
    });
  }
  function render(){renderChapters();renderList();}
  function selectSection(which){
    const recipes=which==="recipes";
    el("recipes-panel").hidden=!recipes;el("topics-panel").hidden=recipes;
    el("recipes-tab").classList.toggle("active",recipes);el("topics-tab").classList.toggle("active",!recipes);
    el("recipes-tab").setAttribute("aria-pressed",String(recipes));el("topics-tab").setAttribute("aria-pressed",String(!recipes));
  }
  el("recipe-search").addEventListener("input",renderList);
  el("recipes-tab").addEventListener("click",()=>selectSection("recipes"));
  el("topics-tab").addEventListener("click",()=>selectSection("topics"));
  render();renderTopics();
})();
