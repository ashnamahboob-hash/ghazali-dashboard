(function(){
  "use strict";
  const books={qanun:window.GhazaliMufradAzaData,sabir:window.GhazaliSabirData};
  if(!books.qanun||!books.sabir)return;
  const el=id=>document.getElementById(id);
  const node=(tag,cls,value)=>{
    const e=document.createElement(tag);
    if(cls)e.className=cls;
    if(value!==undefined)e.textContent=value;
    return e;
  };
  const pt=n=>String(n??"").replace(/[0-9]/g,x=>"۰۱۲۳۴۵۶۷۸۹"[Number(x)]);
  const norm=s=>String(s??"").toLocaleLowerCase().replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/[\u064B-\u065F]/g,"").trim();
  let book="qanun",chapter=null,selected="",section="recipes",view="chapters";
  function current(){return books[book];}
  try{
    const theme=localStorage.getItem("gk_th")||"green";
    if(["green","night","light","sand"].includes(theme))document.documentElement.dataset.theme=theme;
  }catch(err){}
  function chooseBook(next){
    if(!books[next]||next===book)return;
    book=next;chapter=null;selected="";view="chapters";el("recipe-search").value="";
    document.querySelectorAll(".book-tab").forEach(button=>{
      const active=button.dataset.book===book;
      button.classList.toggle("active",active);
      button.setAttribute("aria-pressed",String(active));
    });
    render();renderTopics();
  }
  function chooseChapter(id){
    chapter=id;selected="";view="list";
    el("recipe-search").value="";
    render();
    el("chapter-view").scrollIntoView({behavior:"smooth",block:"start"});
  }
  function showDetail(record){
    const data=current();
    el("recipe-title").textContent=record?record.title:"په دې باب کې تر اوسه د نسخو سرلیک نه دی ثبت سوی";
    el("original-title").textContent=record?(record.originalTitle||record.title):"—";
    if(!record){
      el("recipe-source").textContent=data.title;
      el("recipe-note").textContent="د کتاب د نورو سرلیکونو ثبت ته اړتیا سته.";
      el("original-text").textContent="لا نه دی ثبت سوی.";
      el("translation").textContent="لا نه ده تایید سوې.";
      el("review-status").textContent="د سرچینې د بشپړولو په تمه";
      return;
    }
    if(record&&record.cloudApproved){
      el("recipe-source").textContent=record.source+" · "+(record.page?"مخ "+pt(record.page)+" · ":"")+"تایید سوې نسخه";
      el("recipe-note").textContent=record.note||"د کتاب له اصلي نسخې ثبت سوی متن.";
      el("original-text").textContent=record.originalUrdu||"اصلي متن نه دی ثبت سوی.";
      el("translation").textContent=record.pashto||"پښتو ژباړه نه ده ثبت سوې.";
      el("review-status").textContent="په ډیشبورډ کې تایید او خپره سوې";
      return;
    }
    if(book==="sabir"){
      el("recipe-source").textContent="مجربات صابر · د لومړي باب Word فایل · ډله "+pt(chapter)+" · نسخه "+pt(record.number);
      el("recipe-note").textContent=record.note||"د Word متن د اصلي سرلیک له مخې ثبت سوی دی.";
      el("original-text").textContent="اصلي اردو کتاب په Word بڼه موجود دی؛ دلته اوس یوازې د نسخې سرلیک ثبت سوی دی.";
      el("translation").textContent="پښتو علمي ژباړه لا نه ده ثبت سوې.";
      el("review-status").textContent="سرلیک له Word سرچینې اخیستل سوی؛ بشپړ متن او ژباړه نه دي تایید سوي";
    }else{
      el("recipe-source").textContent="تشریح فارماکوپیا بالمفرد اعضاء · چاپي مخ "+pt(record.printedPage)+(record.pdfPage?" · PDF مخ "+pt(record.pdfPage):"");
      el("recipe-note").textContent=record.note||"د کتاب د سرلیک لړلیک.";
      el("original-text").textContent="اصلي اردو متن لا نه دی ډیجیټل سوی.";
      el("translation").textContent="پښتو علمي ژباړه لا نه ده ثبت سوې.";
      el("review-status").textContent="سرلیک تایید سوی؛ د نسخې بشپړ متن لا نه دی تایید سوی";
    }
  }
  function renderChapters(){
    const data=current(),root=el("chapters");
    root.replaceChildren();
    el("chapters-count").textContent=pt(data.chapters.length)+" څپرکي";
    data.chapters.forEach(c=>{
      const button=node("button","chapter");button.type="button";
      button.setAttribute("aria-pressed",String(c.id===chapter&&view!=="chapters"));
      button.append(node("span","chapter-index",pt(c.id)));
      button.append(node("strong","",c.title));
      let summary="";
      if(book==="sabir"){
        summary=pt(c.count)+" نسخې · د Word له مخ "+pt(c.start);
      }else{
        summary="له چاپي مخ "+pt(c.start)+(c.end?" تر "+pt(c.end):" وروسته");
      }
      button.append(node("small","",summary));
      button.addEventListener("click",()=>chooseChapter(c.id));root.append(button);
    });
  }
  function renderList(){
    if(chapter===null)return;
    const data=current(),root=el("recipe-list");
    root.replaceChildren();
    const q=norm(el("recipe-search").value);
    const records=data.records.filter(r=>
      r.chapter===chapter &&
      (!q||norm(r.title).includes(q)||norm(r.id).includes(q)||
        (r.printedPage!==undefined&&String(r.printedPage).includes(q))||
        (r.number!==undefined&&String(r.number).includes(q)))
    );
    if(!records.some(r=>r.id===selected))selected="";
    const category=data.chapters.find(c=>c.id===chapter);
    el("list-title").textContent=category?category.title:data.title;
    el("result-count").textContent=pt(records.length)+" نسخې";
    if(!records.length){
      root.append(node("p","empty",q?"د لټون لپاره نتیجه ونه موندل سوه.":"د دې باب لړلیک لا نه دی بشپړ سوی."));
      showDetail(null);return;
    }
    records.forEach(r=>{
      const button=node("button","recipe");button.type="button";
      button.setAttribute("aria-pressed",String(r.id===selected));
      const main=node("span");
      main.append(node("strong","",r.title),node("small","",r.id));
      button.append(main,node("span","tag",book==="sabir"?"نسخه "+pt(r.number):"مخ "+pt(r.printedPage)));
      button.addEventListener("click",()=>{
        selected=r.id;view="detail";renderList();updateViews();
        el("chapter-view").scrollIntoView({behavior:"smooth",block:"start"});
      });
      root.append(button);
    });
    showDetail(records.find(r=>r.id===selected));
  }
  function renderTopics(){
    const data=current(),root=el("topic-list");root.replaceChildren();
    (data.topics||[]).forEach(t=>{
      const article=node("article","topic");
      article.append(node("h3","",t.title));
      article.append(node("p","",t.description||""));
      if(t.printedPage!==undefined)article.append(node("p","",book==="sabir"?"د Word مخ "+pt(t.printedPage):"د کتاب چاپي مخ "+pt(t.printedPage)));
      root.append(article);
    });
    if(!root.children.length)root.append(node("p","empty","د دې کتاب د علمي اصولو فهرست لا نه دی ثبت سوی."));
  }
  function updateViews(){
    const overview=view==="chapters";
    el("chapters-view").hidden=!overview;
    el("chapter-view").hidden=overview;
    el("list-panel").hidden=view!=="list";
    el("recipe-detail").hidden=view!=="detail";
    const category=current().chapters.find(c=>c.id===chapter);
    el("chapter-title").textContent=category?category.title:"";
  }
  function render(){renderChapters();renderList();updateViews();}
  function selectSection(which){
    section=which;const isRecipes=which==="recipes";
    if(isRecipes&&el("recipes-panel").hidden){
      chapter=null;selected="";view="chapters";el("recipe-search").value="";
      render();
    }
    el("recipes-panel").hidden=!isRecipes;
    el("topics-panel").hidden=isRecipes;
    el("recipes-tab").classList.toggle("active",isRecipes);
    el("topics-tab").classList.toggle("active",!isRecipes);
    el("recipes-tab").setAttribute("aria-pressed",String(isRecipes));
    el("topics-tab").setAttribute("aria-pressed",String(!isRecipes));
  }
  el("recipe-search").addEventListener("input",renderList);
  el("chapter-back").addEventListener("click",()=>{
    chapter=null;selected="";view="chapters";el("recipe-search").value="";
    render();el("chapters-view").scrollIntoView({behavior:"smooth",block:"start"});
  });
  el("recipe-back").addEventListener("click",()=>{
    selected="";view="list";renderList();updateViews();
    el("chapter-view").scrollIntoView({behavior:"smooth",block:"start"});
  });
  el("recipes-tab").addEventListener("click",()=>selectSection("recipes"));
  el("topics-tab").addEventListener("click",()=>selectSection("topics"));
  document.querySelectorAll(".book-tab").forEach(button=>button.addEventListener("click",()=>chooseBook(button.dataset.book)));
  render();renderTopics();selectSection(section);
  /* Load ONLY approved records; the original index remains available offline. */
  (async()=>{
    try{
      const [{initializeApp,getApps,getApp},{getFirestore,collection,query,where,getDocs}]=await Promise.all([
        import("https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js"),
        import("https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js")
      ]);
      const config={apiKey:"AIzaSyAhBekjZhte7rhP2Tbu7h4cEcIsCk5nigY",authDomain:"ghazali-herbs.firebaseapp.com",projectId:"ghazali-herbs"};
      const firebase=getApps().find(x=>x.name==="ghazali-mufrad")||initializeApp(config,"ghazali-mufrad");
      const q=query(collection(getFirestore(firebase),"mufrad_aza_recipes"),where("status","==","approved"));
      const snap=await getDocs(q);
      const overrides={qanun:[],sabir:[]};
      snap.forEach(doc=>{
        const r=doc.data();
        if(!overrides[r.book]||!Number.isInteger(r.chapter)||r.chapter<1||r.chapter>6)return;
        overrides[r.book].push({
          ...r,id:doc.id,cloudApproved:true,printedPage:r.page||undefined
        });
      });
      for(const b of Object.keys(overrides)){
        const old=books[b];
        const combined=[...old.records];
        for(const r of overrides[b]){
          const index=combined.findIndex(x=>Number(x.chapter)===r.chapter&&(
            (x.number!==undefined&&Number(x.number)===r.number)||
            (x.id==="MA-"+String(r.chapter).padStart(2,"0")+"-"+String(r.number).padStart(3,"0"))
          ));
          if(index>=0)combined[index]=r;else combined.push(r);
        }
        books[b]={...old,records:combined};
      }
      render();
    }catch(error){console.warn("Mufrad Aza approved records unavailable, retaining local index:",error);}
  })();
})();