// Public search metadata. Keep visible design and scientific records unchanged.
const copy={
 en:{
  home:['Ghazali Khazana | Medicinal Plants & Materia Medica','Explore medicinal plants of Afghanistan, natural substances, classical materia medica and documented medical heritage in the Ghazali Khazana library.'],
  library:['Materia Medica & Natural Substances | Ghazali Khazana','Explore published materia medica from classical medical books. Search natural substances by their local names, scientific names and entry codes.'],
  herbs:['Medicinal Plants of Afghanistan | Ghazali Khazana','Explore published records of Afghanistan’s medicinal plants by local and scientific names, with botanical information and documented sources.'],
  research:['Botanical & Traditional Medicine References | Ghazali Khazana','Explore botanical references, the flora of Afghanistan and classical medical literature, including the works of Ibn al-Baytar.']
 },
 ps:{
  home:['غزالي خزانه | طبي بوټي او د مفرداتو علمي کتابتون','د افغانستان طبي بوټي، طبیعي مفردات، یوناني طب او پخواني طبي کتابونه د غزالي خزانې په مستند علمي کتابتون کي ولټوئ.'],
  library:['طبي مفردات او طبیعي مواد | غزالي خزانه','د پخوانیو طبي کتابونو خپاره سوي مفردات د محلي نومونو، علمي نومونو او کوډ له مخي په علمي کتابتون کي ولټوئ.'],
  herbs:['د افغانستان طبي او درملیز بوټي | غزالي خزانه','د افغانستان د درملیزو بوټو خپاره سوي علمي معلومات، محلي او علمي نومونه او مستندي سرچینې ولټوئ.'],
  research:['د بوټو او یوناني طب علمي سرچینې | غزالي خزانه','د افغانستان د بوټو، بوټپېژندني او پخوانیو طبي کتابونو علمي سرچینې، د ابن البیطار د اثارو په ګډون.']
 },
 fa:{
  home:['غزالی خزانه | گیاهان دارویی و کتابخانۀ مفردات','گیاهان دارویی افغانستان، مفردات طبیعی، طب یونانی و میراث مستند طب کلاسیک را در کتابخانۀ علمی غزالی خزانه بررسی کنید.'],
  library:['کتابخانۀ مفردات طبی و مواد طبیعی | غزالی خزانه','مفردات منتشرشدۀ کتاب‌های طبی کلاسیک را بر اساس نام محلی، نام علمی و کد ثبت در کتابخانۀ علمی جستجو کنید.'],
  herbs:['گیاهان طبی و دارویی افغانستان | غزالی خزانه','اطلاعات منتشرشدۀ گیاهان دارویی افغانستان، نام‌های محلی و علمی و منابع مستند گیاه‌شناسی را جستجو کنید.'],
  research:['منابع گیاه‌شناسی و طب سنتی | غزالی خزانه','منابع علمی گیاه‌شناسی، پوشش گیاهی افغانستان و کتاب‌های طب کلاسیک، از جمله آثار ابن بیطار.']
 },
 ur:{
  home:['غزالی خزانہ | طبی پودے اور مفردات کا علمی کتب خانہ','افغانستان کے طبی پودے، قدرتی مفردات، طب یونانی اور قدیم طبی ورثے کا مستند علمی کتب خانہ۔'],
  library:['طبی مفردات اور قدرتی مواد | غزالی خزانہ','قدیم طبی کتابوں کے شائع شدہ مفردات مقامی نام، سائنسی نام اور اندراج کے کوڈ کے مطابق تلاش کریں۔'],
  herbs:['افغانستان کے طبی اور دوائی پودے | غزالی خزانہ','افغانستان کے طبی پودوں کی شائع شدہ معلومات، مقامی اور سائنسی نام اور مستند نباتاتی حوالہ جات تلاش کریں۔'],
  research:['نباتات اور طب یونانی کے علمی مآخذ | غزالی خزانہ','افغانستان کی نباتات، علم نباتات اور قدیم طبی کتابوں کے علمی مآخذ، بشمول ابن بیطار کے آثار۔']
 }
};
const account=/^\/(?:(?:ps|fa|ur)\/)?account\/index\.html$/;
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function privatePage(k){return account.test(k);}
export function enhancePage(k,h,detail=false){
 if(detail)return h;
 // Resolve an existing redirect to its verified canonical destination.
 h=h.replace(/href="\/hero-scenes\/credits\.html(?=["#?])/g,'href="/hero-scenes/credits');
 if(account.test(k)){
  return h.replace(/(<head\b[^>]*>)([\s\S]*?)(<\/head>)/i,(_,a,b,c)=>a+b
   .replace(/<meta\b[^>]*\bname="robots"[^>]*>/gi,'')
   .replace(/<link\b[^>]*\bhreflang="[^"]*"[^>]*>/gi,'')+'<meta name="robots" content="noindex,follow">'+c);
 }
 const m=k.match(/^\/(?:(ps|fa|ur)\/)?(?:(library|herbs|research)\/)?index\.html$/);
 if(!m)return h;
 const [title,desc]=copy[m[1]||'en'][m[2]||'home'];
 return h.replace(/(<head\b[^>]*>)([\s\S]*?)(<\/head>)/i,(_,a,b,c)=>a+b
  .replace(/<title>[\s\S]*?<\/title>/i,()=>'<title>'+esc(title)+'</title>')
  .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*(")/g,(_,x,y)=>x+esc(desc)+y)
  .replace(/(<meta property="og:title" content=")[^"]*(")/g,(_,x,y)=>x+esc(title)+y)+c);
}
