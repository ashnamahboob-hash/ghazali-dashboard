/* moved to data/afghan-embed.js */
var afPlants = null, afLoading = false, afQuery = "", afCat = "all", afSelectedId = null;
var afProvExpanded = false, afLayout = "grid";
var AF_BATCH_SIZE = 10, afVisibleCount = 0, afMoreObserver = null, afLoadingMore = false;
var afFilteredBatch = [], afBatchRevision = 0, afPendingAppend = null;
function afCancelAppend() {
  afBatchRevision++;
  if (afPendingAppend !== null) {
    if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(afPendingAppend);
    else clearTimeout(afPendingAppend);
    afPendingAppend = null;
  }
  afLoadingMore = false;
}
/* The repository currently has no bundled jpg photos under /afghan-plants.
   Do not issue hundreds of guaranteed-404 requests from the offline catalogue.
   Update these IDs when real local image files are added; Firestore thumbnails still work. */
var AF_LOCAL_IMAGE_IDS = new Set();
function afHasLocalImage(id) { return AF_LOCAL_IMAGE_IDS.has(String(id)); }
function afStopObserver() { if (afMoreObserver) { afMoreObserver.disconnect(); afMoreObserver = null; } }
try { afLayout = localStorage.getItem("gk_afghan_layout") === "list" ? "list" : "grid"; } catch (e) {}

var AF_UI = {
  ps: { allProv: "ټول", search: "د بوټي نوم یا ګټه ولټوئ...", found: "بوټي وموندل شول", allCat: "ټول", mizaj: "مزاج", ben: "طبي ګټې", loc: "د پیدا کېدو سیمې", warn: "احتیاط او خبرداری", src: "سرچینې او علمي لینکونه", backList: "بېرته لېست ته", loading: "معلومات راولول کېږي..." },
  fa: { allProv: "همه ولایات", search: "جستجوی نام گیاه یا فایده...", found: "گیاه یافت شد", allCat: "همه", mizaj: "مزاج", ben: "فواید طبی", loc: "مناطق رویش", warn: "احتیاط و هشدار", src: "منابع و لینک‌های علمی", backList: "بازگشت به فهرست", loading: "در حال بارگذاری..." },
  ur: { allProv: "تمام صوبے", search: "پودے کا نام یا فائدہ تلاش کریں...", found: "پودے ملے", allCat: "سب", mizaj: "مزاج", ben: "طبی فوائد", loc: "پائے جانے کے علاقے", warn: "احتیاط اور انتباہ", src: "مآخذ اور سائنسی لنکس", backList: "فہرست پر واپس", loading: "لوڈ ہو رہا ہے..." },
  en: { allProv: "All Provinces", search: "Search plant name or benefit...", found: "plants found", allCat: "All", mizaj: "Temperament", ben: "Medicinal Benefits", loc: "Native Regions", warn: "Caution & Warning", src: "Sources & Scientific Links", backList: "Back to list", loading: "Loading..." }
};

/* Cloudflare approved records overlay the independent bundled catalogue. */
var afSource = "json", afFS = null, afPhotos = {}, afPhotoLoading = {};

function afLoadJson() {
  afLoadCredits();
  return fetch("ghazali_all_100_plants_final.json").then(function(r) {
    if (!r.ok) throw new Error("Afghan plant backup unavailable: " + r.status);
    return r.json();
  }).then(function(list) {
    return Array.isArray(list) ? list : AF_EMBED;
  }).catch(function() { return AF_EMBED; });
}
var afCol = null;
try { afCol = new Intl.Collator(["ps", "fa", "ar"]); } catch (e) { afCol = { compare: function(a, b) { return a < b ? -1 : a > b ? 1 : 0; } }; }
function afSort(list) {
  return list.slice().sort(function(a, b) {
    if (a.no != null && b.no != null && a.no !== b.no) return a.no - b.no;
    return afCol.compare(a.name_ps || "", b.name_ps || "");
  });
}
var afRefreshLoading = false, afPendingLiveList = null, afLastScrollTime = 0;
window.addEventListener("scroll", function() { afLastScrollTime = Date.now(); }, {passive:true, capture:true});
function afInstallLiveList(list) {
  afPlants = afSort(list);
  afSource = "cloudflare";
  afPhotos = {};
  afPhotoLoading = {};
  if (afSelectedId !== null && !afPlants.some(function(p) { return String(p.id) === String(afSelectedId); })) afSelectedId = null;
}
function afScrollingNow() {
  return view === "regions" && afSelectedId === null &&
    (window.scrollY > 140 || Date.now() - afLastScrollTime < 1200);
}
async function afRefreshLiveData(){
 if(!afPlants||afRefreshLoading)return;
 afRefreshLoading=true;
 try{
  const records=[],removed=[];let after='';
  for(;;){const r=await fetch('/v1/afghan-plants?after='+encodeURIComponent(after),{cache:'no-store',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('Afghan catalogue HTTP '+r.status);const p=await r.json();if(!Array.isArray(p.plants)||!Array.isArray(p.removed))throw Error('Invalid catalogue');records.push(...p.plants);removed.push(...p.removed);if(!p.next)break;if(p.next<=after)throw Error('Invalid cursor');after=p.next;}
  const overlay=afMergePublic(records,removed);
  try{localStorage.setItem('gk_afghan_public_v1',JSON.stringify({records,removed}))}catch(e){}
  if(afSource==='cloudflare'&&afScrollingNow()){afPendingLiveList=overlay;return}
  afPendingLiveList=null;
  afInstallLiveList(overlay);if(view==='regions')render();
 }catch(e){console.warn('Cloudflare Afghan catalogue',e)}finally{
  afRefreshLoading=false;
  if(afSource==='json'&&view==='regions')render();
 }
}
function afMergePublic(records,removed){
 const map=new Map((Array.isArray(AF_EMBED)?AF_EMBED:[]).map(p=>[String(p.id),p]));
 for(const id of removed)map.delete(String(id));
 for(const p of records)if(p&&p.id&&typeof p.name_ps==='string')map.set(String(p.id),p);
 return [...map.values()];
}
window.addEventListener('online',afRefreshLiveData);
function afLoadData() {
  if (afPlants || afLoading) return;
  // The bundled catalogue is available offline: show it without waiting for
  // a Firebase connection (which previously held the screen for up to 6s).
  afPlants = afSort(Array.isArray(AF_EMBED) ? AF_EMBED : []);
  afSource = "json";
  try{const cache=JSON.parse(localStorage.getItem("gk_afghan_public_v1")||"null");if(Array.isArray(cache?.records)&&Array.isArray(cache?.removed))afInstallLiveList(afMergePublic(cache.records,cache.removed))}catch(e){}
  afLoading = false;
  afLoadCredits();
  // Refresh the approved Cloudflare catalogue without blocking the offline list.
  // Avoid replacing the visible scroll position during an active swipe.
  afRefreshLiveData();
}
function afLoadPhotos(){}
function afGalleryHtml(p) {
  if (afSource === "fs") {
    if (!(p.photoCount > 0)) return "";
    var ph = afPhotos[p.id];
    if (!ph) { afLoadPhotos(p.id); return ""; }
    if (!ph.length) return "";
    var cr = ph.map(function(x, i) {
      var parts = [x.author, x.license, x.source].filter(function(v) { return v && String(v).trim(); });
      return parts.length ? '<div class="af-credit">' + (i + 1) + ". " + esc(parts.join(" · ")) + "</div>" : "";
    }).join("");
    return '<div class="af-gallery">' + ph.map(function(x) { return '<img alt="' + esc(p.name_en || "") + '" src="' + x.data + '">'; }).join("") + "</div>" + cr;
  }
  if (!afHasLocalImage(p.id)) return "";
  return '<div class="af-gallery">' + [1, 2, 3, 4].map(function(n) { return '<img loading="lazy" decoding="async" alt="' + esc(p.name_en || "") + '" src="' + afImgUrl(p.id, n) + '" onerror="this.remove()">'; }).join("") + "</div>" + afCreditLine(p.id);
}

/* Photos: put files in app/afghan-plants/ named 001.jpg (main), 001-2.jpg, 001-3.jpg, 001-4.jpg.
   Optional credits: app/afghan-plants/credits.json  { "1": {"author":"","license":"","source":""} } */
var AF_IMG_DIR = "afghan-plants/", afCredits = {}, afCreditsLoaded = false;
function afImgUrl(id, n) {
  var s = String(id); while (s.length < 3) s = "0" + s;
  return AF_IMG_DIR + s + (n > 1 ? "-" + n : "") + ".jpg";
}
function afLoadCredits() {
  if (afCreditsLoaded) return;
  afCreditsLoaded = true;
  fetch(AF_IMG_DIR + "credits.json").then(function(r) { return r.ok ? r.json() : {}; })
    .then(function(j) { afCredits = j || {}; if (afSelectedId !== null && view === "regions") render(); })
    .catch(function() {});
}
function afCreditLine(id) {
  var c = afCredits[String(id)];
  if (!c) return "";
  var parts = [c.author, c.license, c.source].filter(function(x) { return x && String(x).trim(); });
  return parts.length ? '<div class="af-credit">' + esc(parts.join(" · ")) + '</div>' : "";
}
function afField(p, base) {
  var preferred = p[base + "_" + lang];
  if (typeof preferred === "string" && preferred.trim()) return preferred;
  if (lang === "en") {
    // Do not mislabel Pashto medical text as English; translations require review.
    // Missing warning must stay absent; never fabricate a caution section.
    if (base === "warning") return "";
    return base === "name" ? (p.name_en || p.name_ps || "") : "English translation pending";
  }
  return p[base + "_ps"] || "";
}

function afIsCold(p) {
  return (p.mizaj_ps || "").indexOf("سوړ") > -1 || (p.mizaj_fa || "").indexOf("سرد") > -1;
}

function afOpenPlant(id) { afSelectedId = id; render(); window.scrollTo(0, 0); }
function afClosePlant() { afSelectedId = null; render(); window.scrollTo(0, 0); }
function afSetProv(v) { selectedProvince = v; render(); }
function afSetQuery(v) { afQuery = v; afRenderListOnly(); }

/* Use one consistent location matcher for province counts and filtered results.
   General regional descriptions are not evidence of presence in every province. */
function afProvinceMatches(p, pr) {
  if (!pr) return true;
  var location = String(p.location_ps || "");
  var normalized = function(v) {
    return String(v).replace(/[يىې]/g, "ی").replace(/ك/g, "ک").replace(/\s+/g, " ").trim();
  };
  var text = normalized(location), name = normalized(pr);
  return text.indexOf(name) !== -1 || /(?:په )?ټول هېواد|ټول افغانستان|په ټول افغانستان/.test(text);
}
function afProvCount(pr) {
  if (!afPlants) return 0;
  return afPlants.filter(function(p) { return afProvinceMatches(p, pr); }).length;
}
function afPickProv(i) {
  selectedProvince = i < 0 ? "" : provinces[i];
  afProvExpanded = false;
  render();
}
function afToggleProvs() {
  afProvExpanded = !afProvExpanded;
  var grid = document.getElementById("af-provs-grid"), toggle = document.getElementById("af-prov-toggle");
  if (grid) grid.hidden = !afProvExpanded;
  if (toggle) toggle.setAttribute("aria-expanded", String(afProvExpanded));
}
function afSetLayout(mode) {
  afLayout = mode === "list" ? "list" : "grid";
  try { localStorage.setItem("gk_afghan_layout", afLayout); } catch (e) {}
  var list = document.getElementById("af-list");
  if (list) list.setAttribute("data-layout", afLayout);
  document.querySelectorAll(".af-layout-mode [data-af-layout]").forEach(function(b) {
    b.setAttribute("aria-pressed", String(b.dataset.afLayout === afLayout));
  });
}
function afLayoutIcon(mode) {
  return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (mode === "grid" ? '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>' : '<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>') + '</svg>';
}
/* Province display names are localized; canonical Pashto keys remain unchanged for filtering. */
var AF_PROV_NAMES = {
 en:["Badakhshan","Badghis","Baghlan","Balkh","Bamyan","Daykundi","Farah","Faryab","Ghazni","Ghor","Helmand","Herat","Jowzjan","Kabul","Kandahar","Kapisa","Khost","Kunar","Kunduz","Laghman","Logar","Nangarhar","Nimroz","Nuristan","Paktia","Paktika","Panjshir","Parwan","Samangan","Sar-e Pol","Takhar","Uruzgan","Maidan Wardak","Zabul"],
 fa:["بدخشان","بادغیس","بغلان","بلخ","بامیان","دایکندی","فراه","فاریاب","غزنی","غور","هلمند","هرات","جوزجان","کابل","قندهار","کاپیسا","خوست","کنر","کندز","لغمان","لوگر","ننگرهار","نیمروز","نورستان","پکتیا","پکتیکا","پنجشیر","پروان","سمنگان","سرپل","تخار","ارزگان","میدان وردک","زابل"],
 ur:["بدخشان","بادغیس","بغلان","بلخ","بامیان","دایکندی","فراہ","فاریاب","غزنی","غور","ہلمند","ہرات","جوزجان","کابل","قندھار","کاپیسا","خوست","کنڑ","قندوز","لغمان","لوگر","ننگرہار","نیمروز","نورستان","پکتیا","پکتیکا","پنجشیر","پروان","سمنگان","سرپل","تخار","ارزگان","میدان وردک","زابل"]
};
function afProvName(pr) {
 var i = provinces.indexOf(pr), names = AF_PROV_NAMES[lang];
 return i < 0 || !names || !names[i] ? pr : names[i];
}
function afProvChips(u) {
  var items = provinces.map(function(pr, i) { return { i: i, n: afProvCount(pr), name: afProvName(pr) }; });
  var comparator = new Intl.Collator(lang, { sensitivity: "base" });
  items.sort(function(a, b) { return comparator.compare(a.name, b.name); });
  var title = selectedProvince ? afProvName(selectedProvince) : ({ ps: "ولایتونه", fa: "ولایت‌ها", ur: "صوبے", en: "Provinces" })[lang];
  var all = '<button type="button" data-i="-1" class="' + (selectedProvince === "" ? "on" : "") +
    '" onclick="afPickProv(-1)" aria-pressed="' + (selectedProvince === "") + '">' + esc(u.allProv) + '<small>' + afPlants.length + '</small></button>';
  var cells = items.map(function(x) {
    var selected = selectedProvince === provinces[x.i];
    var cls = (selected ? "on" : "") + (x.n === 0 ? " zero" : "");
    return '<button type="button" data-i="' + x.i + '" class="' + cls.trim() + '" aria-pressed="' + selected +
      '" onclick="afPickProv(' + x.i + ')"><span>' + esc(x.name) + '</span><small>' + x.n + '</small></button>';
  }).join("");
  return '<div class="af-prov-panel"><button type="button" class="af-prov-toggle" id="af-prov-toggle" onclick="afToggleProvs()" aria-controls="af-provs-grid" aria-expanded="' +
    afProvExpanded + '"><span>' + esc(title) + '</span><span class="af-prov-chevron" aria-hidden="true">⌄</span></button>' +
    '<div class="af-provs" id="af-provs-grid"' + (afProvExpanded ? "" : " hidden") + '>' + all + cells + '</div></div>';
}
function afFilterPlants() {
  if (!afPlants) return [];
  // Normalize common Arabic/Persian letter variants in searches across all four languages.
  var normalizeSearch = function(v) {
    return String(v == null ? "" : v).toLowerCase()
      .replace(/[يىې]/g, "ی").replace(/ك/g, "ک")
      .replace(/[\u064B-\u065F\u0670]/g, "").trim();
  };
  var qv = normalizeSearch(afQuery);
  return afPlants.filter(function(p) {
    if (!afProvinceMatches(p, selectedProvince)) return false;
    if (qv) {
      var hay = normalizeSearch([p.name_ps, p.name_fa, p.name_ur, p.name_en, p.scientific_name,
        p.benefits_ps, p.benefits_fa, p.benefits_ur, p.location_ps, p.location_fa, p.location_ur,
        p.category].join(" "));
      if (hay.indexOf(qv) === -1) return false;
    }
    return true;
  });
}

function afRenderCards(list) {
  if (!list.length) return '<div class="empty">' + esc(t().none) + '</div>';
  return list.map(function(p) {
    var name = afField(p, "name"), scientific = p.scientific_name || "";
    var photo = afSource === "cloudflare" && /^p[a-z0-9]{1,60}$/.test(p.photoId || "")
      ? '<img class="af-thumb" loading="lazy" decoding="async" alt="" src="/v1/afghan-plants/' + encodeURIComponent(p.photoId) + '/photo" onerror="this.remove()">'
      : afSource === "fs"
      ? (/^data:image\//.test(p.thumb || "") ? '<img class="af-thumb" loading="lazy" decoding="async" alt="" src="' + esc(p.thumb) + '">' : "")
      : (afHasLocalImage(p.id) ? '<img class="af-thumb" loading="lazy" decoding="async" alt="" src="' + esc(afImgUrl(p.id, 1)) + '" onerror="this.remove()">' : "");
    return '<button type="button" class="af-card" data-af-id="' + esc(p.id) + '">' +
      '<span class="af-photo" aria-hidden="true">' + ic("leaf") + photo + '</span>' +
      '<span class="af-card-top"><b>' + esc(name) + '</b>' +
      (scientific ? '<i dir="ltr">' + esc(scientific) + '</i>' : '') +
      '<small class="af-loc">' + ic("pin") + esc(afField(p, "location")) + '</small></span></button>';
  }).join("");
}
document.addEventListener("click", function(event) {
  var card = event.target.closest("#af-list .af-card[data-af-id]");
  if (card) afOpenPlant(card.getAttribute("data-af-id"));
});
/* Render small batches to keep long provincial catalogues responsive on phones. */
function afAddMoreButton(total) {
  var old = document.getElementById("af-load-more");
  if (old) old.remove();
  afStopObserver();
  if (afVisibleCount >= total) return;
  var listEl = document.getElementById("af-list");
  if (!listEl) return;
  var captions = {ps:"نور بوټي وښایئ",fa:"گیاهان بیشتر",ur:"مزید پودے",en:"Show more plants"};
  var button = document.createElement("button");
  button.type = "button";
  button.id = "af-load-more";
  button.className = "af-load-more";
  button.textContent = captions[lang] || captions.ps;
  button.onclick = afLoadMoreCards;
  listEl.insertAdjacentElement("afterend", button);
  if ("IntersectionObserver" in window) {
    afMoreObserver = new IntersectionObserver(function(entries) {
      if (entries.some(function(entry) { return entry.isIntersecting; })) afLoadMoreCards();
    }, {rootMargin:"750px 0px"});
    afMoreObserver.observe(button);
  }
}
function afLoadMoreCards() {
  if (afLoadingMore || view !== "regions" || afSelectedId !== null) return;
  var listEl = document.getElementById("af-list");
  if (!listEl) return;
  var items = afFilteredBatch, revision = afBatchRevision;
  var next = items.slice(afVisibleCount, afVisibleCount + AF_BATCH_SIZE);
  if (!next.length) { afAddMoreButton(items.length); return; }
  afLoadingMore = true;
  afStopObserver();
  // Avoid parsing and inserting new cards inside an intersection or scroll
  // callback. Build the next batch when the main thread is idle instead.
  var append = function() {
    afPendingAppend = null;
    if (revision !== afBatchRevision || view !== "regions" || afSelectedId !== null ||
        document.getElementById("af-list") !== listEl) {
      afLoadingMore = false;
      return;
    }
    listEl.insertAdjacentHTML("beforeend", afRenderCards(next));
    afVisibleCount += next.length;
    afLoadingMore = false;
    afAddMoreButton(items.length);
  };
  if (typeof window.requestIdleCallback === "function")
    afPendingAppend = window.requestIdleCallback(append, {timeout: 1000});
  else afPendingAppend = setTimeout(append, 90);
}
function afRenderListOnly() {
  afStopObserver();
  afCancelAppend();
  var list = afFilterPlants(), u = AF_UI[lang] || AF_UI.ps;
  afFilteredBatch = list;
  var cEl = document.getElementById("af-count"), lEl = document.getElementById("af-list");
  if (cEl) cEl.textContent = list.length + " " + u.found;
  afVisibleCount = Math.min(AF_BATCH_SIZE, list.length);
  if (lEl) lEl.innerHTML = afRenderCards(list.slice(0, afVisibleCount));
  afAddMoreButton(list.length);
}

var afArticleStates = new Map();
var AF_ARTICLE_LABELS = {
  ps:["پېژندنه او ځانګړتیاوې","د ودې ځای","د ګل او پخېدو وخت","د موندلو سیمې","کارېدونکې برخه","خوراکي استعمال","ولسي استعمال","کیمیاوي مواد","څېړنیزې یادونې","د ساتنې حالت","سرچینې","بشپړ متن راځي…","بشپړ متن بیا راوله"],
  fa:["شناخت و ویژگی‌ها","زیستگاه","زمان گل‌دهی و رسیدن","پراکندگی","اندام‌های مورد استفاده","مصرف خوراکی","کاربرد مردمی","ترکیبات کیمیایی","یافته‌های پژوهشی","وضعیت حفاظت","منابع","متن کامل بار می‌شود…","بارگیری دوبارهٔ متن کامل"],
  ur:["پہچان اور خصوصیات","قدرتی مسکن","پھول اور پکنے کا وقت","علاقے","استعمال ہونے والے حصے","خوراکی استعمال","روایتی استعمال","کیمیائی اجزا","تحقیقی نتائج","حفاظتی حالت","ذرائع","مکمل متن آ رہا ہے…","مکمل متن دوبارہ لائیں"],
  en:["Identification and features","Habitat","Flowering and ripening","Distribution","Parts used","Food uses","Traditional uses","Chemical constituents","Research findings","Conservation","Sources","Loading full text…","Retry full text"]
};
var AF_ARTICLE_FIELDS = ["description","habitat","flowering","location","parts_used","food_use","traditional_use","chemistry","research","conservation"];
function afLoadArticle(id, retry) {
  var key = String(id); if (!/^p[a-z0-9]{1,60}$/.test(key)) return;
  if (afArticleStates.has(key) && !retry) return;
  afArticleStates.set(key, {loading:true});
  var finish = function(state) {
    afArticleStates.set(key,state);
    if (view === "regions" && String(afSelectedId) === key) {
      var pos = window.scrollY; render(); if (pos) window.scrollTo(0,pos);
    }
  };
  fetch("/v1/afghan-plants/" + encodeURIComponent(key), {cache:"no-store",signal:AbortSignal.timeout(12000)})
    .then(function(r) { if (!r.ok) throw new Error("article"); return r.json(); })
    .then(function(r) { if (!r || !r.article || r.article.id !== key) throw new Error("article"); finish({data:r.article}); })
    .catch(function() { finish({failed:true}); });
}
function afRetryArticle(){if(afSelectedId!==null){afLoadArticle(afSelectedId,true);render()}}
function afArticlePhoto(p,full) {
  if(!full||full.photo!==true)return afGalleryHtml(p);
  var src="/v1/afghan-plants/"+encodeURIComponent(full.id)+"/photo";
  var credit=typeof full.photo_credit==="string"&&full.photo_credit.trim();
  return '<figure class="af-article-photo"><img src="'+esc(src)+'" alt="'+esc(afField(p,"name"))+'" loading="lazy" decoding="async" onerror="this.parentElement.hidden=true">'+(credit?'<figcaption>'+esc(credit)+'</figcaption>':'')+'</figure>';
}
function afArticleHtml(p) {
  var l=lang, u=AF_UI[l]||AF_UI.ps, h=AF_ARTICLE_LABELS[l]||AF_ARTICLE_LABELS.ps;
  var key=String(p.id), state=afArticleStates.get(key), full=state&&state.data;
  if(!state&&/^p[a-z0-9]{1,60}$/.test(key)){afLoadArticle(key,false);state=afArticleStates.get(key)}
  function val(o,k){var x=o&&o[k+"_"+l];return typeof x==="string"?x.trim():"";}
  function paras(s){return String(s||"").trim().split(/\n\s*\n/).filter(Boolean).map(function(p){return '<p>'+esc(p).replace(/\n/g,'<br>')+'</p>'}).join("");}
  function part(heading,body){return body?'<section class="af-article-part"><h3>'+esc(heading)+'</h3>'+paras(body)+'</section>':"";}
  var messages={ps:"جلغوزي خواړه دي، خو د ونې د کنډ تارپین غوړي مه څښئ؛ زهرجن دي.",fa:"دانهٔ جلغوزه خوراکی است، اما روغن تربانتینِ صمغ را ننوشید؛ مسموم‌کننده است.",ur:"چلغوزے کھانے کے لیے ہیں، مگر رال کا تارپین نہ پئیں؛ یہ زہریلا ہے۔",en:"The nuts are food, but do not swallow resin-derived turpentine oil; it can cause poisoning."};
  var safe=key==="pafb0162"?'<p class="af-article-safety"><a href="https://medlineplus.gov/ency/article/002746.htm" target="_blank" rel="noopener noreferrer">'+esc(messages[l]||messages.ps)+'</a></p>':"";
  var body="";
  if(full)body=AF_ARTICLE_FIELDS.map(function(k,i){var html=part(h[i],val(full,k)||val(p,k));return html&&k==="traditional_use"&&safe?html.replace(/<\/section>$/,safe+'</section>'):html;}).join("");
  if(!body)body=part(u.ben,val(p,"benefits"))+safe+part(h[3],val(p,"location"))+part(u.warn,val(p,"warning"));
  var sources=Array.isArray(p.source_links)?p.source_links.filter(function(a){try{return new URL(a).protocol==="https:"}catch(e){return false}}):[];
  var sourceBody=paras(p.source)+(full?paras(full.printed_references):"")+(sources.length?'<div class="af-links">'+sources.map(function(a,i){return '<a href="'+esc(a)+'" target="_blank" rel="noopener noreferrer">'+esc(h[10]+' '+(i+1))+' ↗</a>'}).join("")+'</div>':"");
  if(sourceBody)body+='<section class="af-article-part"><h3>'+esc(h[10])+'</h3>'+sourceBody+'</section>';
  var meta=[p.scientific_name,full&&full.family].filter(Boolean).map(function(x){return '<i lang="la" dir="ltr">'+esc(x)+'</i>'}).join('<span aria-hidden="true"> · </span>');
  var pending=state&&state.loading?'<p class="af-article-state" role="status">'+esc(h[11])+'</p>':state&&state.failed?'<button class="af-article-retry" onclick="afRetryArticle()">'+esc(h[12])+'</button>':"";
  return '<div class="bar"><button class="back" onclick="afClosePlant()" aria-label="back">'+ic("back")+'</button><h2>'+esc(afField(p,"name"))+'</h2></div>'+
    '<article class="sec af-article" lang="'+esc(l)+'" dir="'+(l==="en"?"ltr":"rtl")+'">'+
      '<header class="af-article-head"><h2>'+esc(afField(p,"name"))+'</h2>'+(meta?'<div class="af-article-meta">'+meta+'</div>':"")+'</header>'+
      afArticlePhoto(p,full)+pending+body+
    '</article>';
}

var _origRegionPage = typeof regionPage === "function" ? regionPage : null;
regionPage = function(v) {
  if (v !== "regions") return _origRegionPage ? _origRegionPage(v) : "";
  if (afPendingLiveList && !afScrollingNow()) {
    var pendingList = afPendingLiveList;
    afPendingLiveList = null;
    afInstallLiveList(pendingList);
  }
  var u = AF_UI[lang] || AF_UI.ps;
  if (!afPlants) {
    afLoadData();
    if (!afPlants) return bar(regionText[lang][0]) + '<div class="empty">' + u.loading + '</div>';
  }
  // Do not count bundled offline records as published during the first online request.
  if (afSource === "json" && afRefreshLoading && navigator.onLine !== false && afSelectedId === null)
    return bar(regionText[lang][0]) + '<div class="empty">' + esc(u.loading) + '</div>';
  if (afSelectedId !== null) {
    var p = afPlants.find(function(x) { return String(x.id) === String(afSelectedId); });
    if (p) return afArticleHtml(p);
  }
  var list = afFilterPlants();
  afStopObserver();
  afCancelAppend();
  afFilteredBatch = list;
  afVisibleCount = Math.min(AF_BATCH_SIZE, list.length);
  setTimeout(function() {
    if (view === "regions" && afSelectedId === null && document.getElementById("af-list"))
      afAddMoreButton(afFilterPlants().length);
  }, 0);
  var labels = {
    ps: ["لست", "کارتونه"], fa: ["فهرست", "کارت‌ها"],
    ur: ["فہرست", "کارڈز"], en: ["List", "Grid"]
  }[lang];
  return '<div class="af-wrap"><div class="af-sticky">' + bar(regionText[lang][0]) +
    '<div class="af-controls"><span class="af-search-icon" aria-hidden="true">' + ic("search") + '</span>' +
    '<input class="af-search" type="search" value="' + esc(afQuery) + '" placeholder="' + esc(u.search) +
    '" aria-label="' + esc(u.search) + '" oninput="afSetQuery(this.value)"></div>' +
    '<div class="af-filter-row">' + afProvChips(u) +
    '<div class="af-layout-mode">' + ["list", "grid"].map(function(k, j) {
      return '<button type="button" data-af-layout="' + k + '" title="' + esc(labels[j]) +
        '" aria-label="' + esc(labels[j]) + '" aria-pressed="' + (afLayout === k) +
        '" onclick="afSetLayout(\'' + k + '\')">' + afLayoutIcon(k) + '</button>';
    }).join("") + '</div></div></div>' +
    '<div class="af-count" id="af-count" aria-live="polite">' + list.length + ' ' + esc(u.found) + '</div>' +
    '<div id="af-list" class="af-results" data-layout="' + afLayout + '">' + afRenderCards(list.slice(0, afVisibleCount)) + '</div></div>';
};
