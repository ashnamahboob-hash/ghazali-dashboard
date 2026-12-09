import pathlib, json, re, base64, subprocess, gzip, os
from PIL import Image
root=pathlib.Path(__file__).resolve().parent.parent
out=root/'website-live-source'
old=(out/'backup'/'pages.js').read_text(encoding='utf-8-sig').strip()
pages=json.loads(re.sub(r';\s*$','',re.sub(r'^export default\s*','',old)))
original=dict(pages)
home=pages['/index.html']
cards=re.search(r'<div class="spring-sample-grid">([\s\S]*?)</div>',home).group(1)
credits=re.search(r'<details class="spring-credit">[\s\S]*?</details>',home).group(0)
def svg(p):
    return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'
leaf=svg('<path d="M12 22v-9m0 4C5 17 3 13 3 8c5 0 9 2 9 9Zm0-3c0-6 3-10 9-11 0 6-3 11-9 11Z"/>')
book=svg('<path d="M12 6c-3-2.5-6-3-9-2v15c3-1 6-.5 9 2 3-2.5 6-3 9-2V4c-3-1-6-.5-9 2Zm0 0v15"/>')
stack=svg('<path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>')
compass=svg('<circle cx="12" cy="12" r="9"/><path d="m15 9-2 4-4 2 2-4 4-2Z"/>')
arrow=svg('<path d="M19 12H5m6-6-6 6 6 6"/>')
menu=svg('<path d="M4 6h16M4 12h16M4 18h16"/>')
wa=svg('<path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3 21l1.6-4.9A8.5 8.5 0 1 1 20.5 11.8Z"/><path d="M9 8c-1 0-1 2 0 4 1 2 4 4 6 3l1-1-2-2-1 1c-1 0-3-2-3-3l1-1-1-2Z"/>')
nav=[('/','کور'),('/library/','علمي کتابتون'),('/herbs/','د افغانستان بوټي'),('/research/','علمي سرچینې'),('/about/','زموږ په اړه'),('/contact/','اړیکې')]
navhtml=''.join(f'<a href="{u}"'+(' aria-current="page"' if u=='/' else '')+f'>{t}</a>' for u,t in nav)
logo='<img src="/ghazali-logo-128-v1.webp" alt="" width="64" height="64">'
cta=lambda u,t:f'<a class="gk-cta" href="{u}">{t}{arrow}</a>'
footer='''<footer id="install" class="gk-footer" dir="rtl"><div class="gk-foot-grid">
<div class="gk-foot-brand"><a class="gk-brand" href="/">'''+logo+'''<strong>غزالي خزانه</strong></a><p>د طبیعت، طبي مفرداتو او علمي میراث کتابتون.</p><div class="gk-social" role="group" aria-label="Social media" dir="ltr"><a class="gk-social-icon gk-social-pending" data-social="facebook" role="link" aria-disabled="true" aria-label="Facebook (link pending)" title="Facebook - link pending"><svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true" focusable="false"><path d="M14.2 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.6V3.7c-.3 0-1.3-.2-2.4-.2-2.5 0-4.2 1.5-4.2 4.3v2.1H8v3.1h2.8v8z"/></svg></a><a class="gk-social-icon gk-social-pending" data-social="instagram" role="link" aria-disabled="true" aria-label="Instagram (link pending)" title="Instagram - link pending"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.1" stroke="currentColor" stroke-width="1.8"/><circle cx="17.4" cy="6.7" r="1.1" fill="currentColor"/></svg></a><a class="gk-social-icon gk-social-pending" data-social="youtube" role="link" aria-disabled="true" aria-label="YouTube (link pending)" title="YouTube - link pending"><svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true" focusable="false"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path fill="#052e29" d="m10 9 5 3-5 3z"/></svg></a><a class="gk-social-icon gk-social-pending" data-social="tiktok" role="link" aria-disabled="true" aria-label="TikTok (link pending)" title="TikTok - link pending"><svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true" focusable="false"><path d="M15.6 3c.3 2.5 1.8 4.2 4.4 4.5v3.1c-1.6 0-3.2-.5-4.4-1.5v6.5a5.5 5.5 0 1 1-5.5-5.5c.4 0 .7 0 1.1.1v3.2a2.4 2.4 0 1 0 1.3 2.2V3z"/></svg></a><a class="gk-social-icon gk-social-pending" data-social="telegram" role="link" aria-disabled="true" aria-label="Telegram (link pending)" title="Telegram - link pending"><svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true" focusable="false"><path d="M21 3.6 2.7 10.7c-.9.4-.9.9-.2 1.1l4.7 1.5 1.9 5.6c.2.5.4.7.8.7.4 0 .6-.2.9-.4l2.6-2.5 5.1 3.7c.9.5 1.4.2 1.6-.8l3.1-14.7c.3-1.2-.4-1.7-1.2-1.3ZM8.1 13l11-6.8c.5-.3.9-.1.5.2l-9 8.1-.4 3.7Z"/></svg></a><a class="gk-social-icon" data-social="whatsapp" href="https://wa.me/93704689338" aria-label="WhatsApp" title="WhatsApp"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3 21l1.6-4.9A8.5 8.5 0 1 1 20.5 11.8Z"/><path d="M9 8c-1 0-1 2 0 4 1 2 4 4 6 3l1-1-2-2-1 1c-1 0-3-2-3-3l1-1-1-2Z"/></svg></a><a class="gk-social-icon gk-social-pending" data-social="x" role="link" aria-disabled="true" aria-label="X / Twitter (link pending)" title="X / Twitter - link pending"><svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true" focusable="false"><path d="M3 3h4.7l5.4 7.2L19.5 3H22l-7.7 9 7.7 9h-4.7l-6-7.9L4.5 21H2l8-9.6Zm3 1.8 12.1 14.4h1.8L7.1 4.8Z"/></svg></a></div></div>
<nav aria-label="علمي برخې"><h3>علمي برخې</h3><a href="/library/">علمي کتابتون</a><a href="/herbs/">د افغانستان بوټي</a><a href="/research/">علمي سرچینې</a></nav>
<nav aria-label="زموږ په اړه"><h3>زموږ په اړه</h3><a href="/about/">پېژندنه</a><a href="/quality/">علمي اعتبار</a><a href="/contact/">اړیکې</a></nav>
<div class="gk-foot-app"><h3>د غزالي ایپ</h3><p>کتابتون په خپل موبایل کي ولولئ.</p><a class="gk-install" href="https://app.ghazalikhazana.com/#install"><img src="/icon-192.png" width="34" height="34" alt="">ایپ انسټال کړئ'''+arrow+'''</a></div></div><div class="gk-foot-bottom" lang="en" dir="ltr">© 2026 Ghazali Khazana. All rights reserved.</div></footer>'''
ribbon=''.join(f'<a href="{u}">{i}<span>{t}</span></a>' for u,i,t in [('/herbs/',leaf,'درملیز بوټي<br>او طبیعي مفردات'),('/research/',stack,'باوري او معتبرې<br>سرچینې'),('/library/',book,'د سنتي طب<br>علمي میراث'),('/features/',compass,'اسانه لټون<br>او مطالعه')])
steps=''.join('<li>'+t+'</li>' for t in ['کټګوري وټاکئ','مفرد وپلټئ','نومونه وګورئ','تاریخي معلومات ولولئ','سرچینې پرتله کړئ'])
resources=''.join(f'<a href="{u}">{i}<span>{t}</span>{arrow}</a>' for u,i,t in [('/herbs/',leaf,'د بوټو پېژندنه'),('/library/',book,'طبي مفردات'),('/research/',stack,'تاریخي سرچینې'),('/quality/',compass,'علمي اعتبار')])
head=re.search(r'<head>[\s\S]*?</head>',home).group()
head=re.sub(r'<style>[\s\S]*?</style>','',head)
head=re.sub(r'<link rel="stylesheet" href="/website-(?:blend|spring)\.css">','',head)
head=head.replace('#315f36','#052E29').replace('</head>','<link rel="stylesheet" href="/website-emerald.css"><link rel="stylesheet" href="/website-emerald-home.css"><link rel="preload" as="image" href="/emerald-assets/hero-rtl.webp"></head>')
pages['/index.html']='''<!doctype html><html lang="ps" dir="rtl">'''+head+'''
<body class="gk-home"><a class="gk-skip" href="#main">منځپانګې ته لاړ شئ</a>
<div class="gk-hero-wrap"><header class="gk-header"><div class="gk-header-inner"><a class="gk-brand" href="/" aria-current="page">'''+logo+'''<strong>غزالي خزانه</strong></a><nav class="gk-desktop-nav" aria-label="اصلي مېنو">'''+navhtml+'''</nav><details class="gk-mobile-menu"><summary>'''+menu+'''<span>مېنو</span></summary><nav aria-label="د موبایل مېنو">'''+navhtml+'''</nav></details></div></header>
<section class="gk-hero" aria-labelledby="gk-title"><picture class="gk-hero-art"><img src="/emerald-assets/hero-rtl.webp" alt="طبي کتابونه، بوټي او ښیښه‌يي لوښی" width="1774" height="887" fetchpriority="high"></picture><div class="gk-hero-copy"><p class="gk-eyebrow">غزالي د طبیعت خزانه</p><h1 id="gk-title">طبیعي مفردات،<br>بوټي او تاریخي حکمت</h1><p class="gk-intro">د یوناني او اسلامي طب له تاریخي سرچینو څخه د بوټو او طبیعي مفرداتو علمي معلومات ولولئ.</p>'''+cta('/library/','مفردات وپلټئ')+'''</div></section></div>
<main id="main" tabindex="-1"><nav class="gk-ribbon" aria-label="علمي برخې">'''+ribbon+'''</nav>
<section class="gk-library" aria-labelledby="gk-library-title"><div class="gk-leaf-photo"><img src="/emerald-assets/botanical-leaves.webp" alt="شنې پاڼې او د اوبو څاڅکي" width="1341" height="1173" loading="lazy"></div><div class="gk-library-copy"><p class="gk-eyebrow">د مفرداتو علمي کتابتون</p><h2 id="gk-library-title">خپل علمي سفر<br>پیل کړئ</h2><p>د بوټو، طبیعي موادو او طبي مفرداتو منظم کتابتون، د یوناني او اسلامي طب د معتبرو سرچینو پر بنسټ.</p>'''+cta('/library/','کتابتون ته ننوځئ')+'''</div><div class="gk-oil"><img src="/emerald-assets/herbal-oil.webp" alt="طبیعي روغنیات او درملیز مفردات" width="1133" height="1388" loading="lazy"></div><ol class="gk-steps">'''+steps+'''</ol></section>
<section class="gk-featured" aria-labelledby="gk-featured-title"><div class="gk-featured-head"><p class="gk-eyebrow">ځانګړې ټولګه</p><h2 id="gk-featured-title">د افغانستان<br>ځانګړي بوټي</h2><p>د بوټو علمي پېژندنه او معتبر معلومات.</p>'''+cta('/herbs/','ټول بوټي وګورئ')+'''</div><div class="gk-featured-content"><div class="gk-cards">'''+cards+'''</div>'''+credits+'''</div></section>
<section class="gk-resources" aria-labelledby="gk-resources-title"><div class="gk-books-photo"><img src="/emerald-assets/historical-library.webp" alt="تاریخي طبي کتابونه او د بوټو خطي نسخه" width="1500" height="844" loading="lazy"></div><div class="gk-resources-copy"><p class="gk-eyebrow">لارښودونه او علمي سرچینې</p><h2 id="gk-resources-title">خپل بوټي او معلومات<br>په اسانۍ ومومئ</h2><p>د بوټو پېژندنې، تاریخي مطالبو او معتبرو علمي سرچینو ته منظم لاسرسی.</p>'''+cta('/research/','سرچینې وګورئ')+'''</div><nav class="gk-resource-links" aria-label="علمي لارښودونه">'''+resources+'''</nav></section></main>'''+footer+'''</body></html>'''
for k,v in list(pages.items()):
    if k!='/index.html' and k.endswith('.html') and '<footer' in v:
        v=re.sub(r'<footer\b[\s\S]*?</footer>',lambda _:footer,v,count=1,flags=re.I)
        v=re.sub(r'<a\b[^>]*href="https://app\.ghazalikhazana\.com/#install"[^>]*>[\s\S]*?</a>',lambda m:m.group(0) if 'gk-install' in m.group(0) else '',v)
        if k=='/contact/index.html':
            v=v.replace('href="https://wa.me/93704689338" rel="noopener noreferrer"','href="#install"')
        pages[k]=v.replace('</head>','<link rel="stylesheet" href="/website-emerald.css"></head>')
pages['/website-emerald.css']=(out/'emerald.css').read_text(encoding='utf-8-sig')
pages['/website-emerald-home.css']=(out/'emerald-home.css').read_text(encoding='utf-8-sig')
assets={}
assetdir=out/'assets';assetdir.mkdir(exist_ok=True)
for name,width,q in [('hero-rtl',1774,84),('hero-ltr',1774,84),('botanical-leaves',1341,83),('herbal-oil',1133,85),('historical-library',1500,83),('botanical-background',1440,78)]:
    im=Image.open(root/(name+'.png')).convert('RGBA' if name=='herbal-oil' else 'RGB')
    if im.width>width:im=im.resize((width,round(im.height*width/im.width)),Image.Resampling.LANCZOS)
    im.save(assetdir/(name+'.webp'),'WEBP',quality=q,method=6)
    b=(assetdir/(name+'.webp')).read_bytes()
    assets['/emerald-assets/'+name+'.webp']=base64.b64encode(b).decode('ascii')
    print('Asset',name,len(b),flush=True)
worker=(out/'backup'/'worker.js').read_text(encoding='utf-8-sig')
worker='import emeraldAssets from "./emerald-assets.js";\n'+worker
marker='const u=new URL(request.url),p=u.pathname;'
assert marker in worker
worker=worker.replace(marker,marker+'''
if(Object.hasOwn(emeraldAssets,p)){
 if(request.method!=="GET"&&request.method!=="HEAD")return new Response("Method not allowed",{status:405});
 const bytes=request.method==="HEAD"?null:Uint8Array.from(atob(emeraldAssets[p]),c=>c.charCodeAt(0));
 return new Response(bytes,{headers:{"Content-Type":"image/webp","Cache-Control":"public,max-age=86400","X-Content-Type-Options":"nosniff"}});
}
''',1)
files={'worker.mjs':worker.replace('"./pages.js"','"./pages.mjs"').replace('"./emerald-assets.js"','"./emerald-assets.mjs"'),'pages.mjs':'export default '+json.dumps(pages,ensure_ascii=False,separators=(',',':'))+';\n','emerald-assets.mjs':'export default '+json.dumps(assets,separators=(',',':'))+';\n'}
for n,s in files.items():
    (out/n).write_text(s,encoding='utf-8')
    subprocess.run(['node','--check',str(out/n)],check=True)
for k in pages:
    if k.endswith('.html') and 'gk-footer' in pages[k]:
        assert pages[k].count('https://app.ghazalikhazana.com/#install')==1,k
        assert pages[k].count('https://wa.me/93704689338')==1,k
for k in ['/website-library.js','/website-catalog.js','/plant-gallery.js','/sitemap.xml','/robots.txt']:assert pages[k]==original[k]
config={'name':'ghazali-website','main':'worker.mjs','compatibility_date':'2026-11-01','account_id':'7e8f28d892ac2c12c27d7a87318df276','services':[{'binding':'APP','service':'ghazali-herbs'}]}
(out/'wrangler.jsonc').write_text(json.dumps(config,indent=2),encoding='utf-8')
(out/'homepage.html').write_text(pages['/index.html'],encoding='utf-8')
(out/'rollback-version.txt').write_text('5aa33a89-a718-4fc3-a901-8d5b165bc3a9\n',encoding='utf-8')
print('READY. Gzip bytes:',len(gzip.compress(''.join(files.values()).encode())),flush=True)
