import {gkNaskhWoff2,gkNaskhLicense} from './naskh-font.mjs';
import {gkGulzarWoff2,gkGulzarLicense} from './urdu-gulzar.mjs';
import {privatePage} from './public-seo.mjs';
import responsiveAssets from './responsive-assets.mjs';
import {performanceHelpers} from './performance.mjs';
import {servePlantEntry} from "./plant-detail.mjs";
import {serveCatalogue,serveFeatured} from "./library-catalogue.mjs";
import {serveLibraryEntry} from "./library-detail.mjs";
import font_assets_default from "./font-assets.mjs";
import emerald_assets_default from "./emerald-assets.mjs";
import pages_default from "./pages.mjs";
import {serveSitemap} from "./sitemap.mjs";
// Use the same verified page on the homepage, contact page, and localized footers.
const socialFacebookHref = "https://www.facebook.com/profile.php?id=61581061088704";
for (const [socialPath, socialHtml] of Object.entries(pages_default)) {
  if (!socialPath.endsWith(".html")) continue;
  pages_default[socialPath] = socialHtml.replace(/<a\b[^>]*\bdata-social="facebook"[^>]*>/g,
    '<a class="gk-social-icon" data-social="facebook" href="' + socialFacebookHref + '" aria-label="Facebook" title="Facebook">');
}
pages_default["/website-i18n.css"] = pages_default["/website-i18n.css"].replace(
  ".gk-footer .gk-social-pending:not([href]){display:none!important}",
  ".gk-footer .gk-social-pending:not([href]){display:inline-grid;border-style:dashed;opacity:.73}"
);
// Contact pages already have the full social group in their shared footer.
for (const localizedContact of ["/contact/index.html", "/ps/contact/index.html", "/fa/contact/index.html", "/ur/contact/index.html"]) {
  pages_default[localizedContact] = pages_default[localizedContact].replace(
    /<section class="gk-contact-panel gk-contact-social">[\s\S]*?<\/section>/, ""
  );
}
// Compact source lists are shared by all localized library detail pages.
pages_default["/website-library-detail.css"] += "\n\n.gk-compact-references{margin-block:8px 0;padding-block:5px 0;min-width:0;border-top:1px solid var(--bk-border,#dce4d5)}\n.gk-compact-references h4{font-size:13px;line-height:1.45;font-weight:700;margin:0 0 3px;color:inherit}\n.gk-compact-ref-list{display:block;list-style:none!important;margin:0!important;padding:0!important;min-width:0;max-width:100%;font-size:13px;line-height:1.55;text-align:start}\n.gk-compact-ref-list li{margin:0!important;padding:3px 0!important;min-width:0;max-width:100%;overflow-wrap:anywhere;word-break:normal;white-space:normal;border:0}\n.gk-compact-ref-list a.gk-ref-link{color:var(--bk-green,#064e3b);font-size:inherit;line-height:inherit;font-weight:500;text-decoration:underline;text-decoration-thickness:from-font;text-underline-offset:2px;white-space:normal;overflow-wrap:anywhere}\n.gk-compact-ref-list a.gk-ref-link:focus-visible{outline:2px solid currentColor;outline-offset:2px}\n.gk-ref-extra{display:inline-block;margin-inline-start:5px;font-size:.9em}\n[lang=\"ur\"] .gk-compact-ref-list{line-height:1.85}\n@media(max-width:480px){.gk-compact-ref-list{font-size:12px;line-height:1.65}.gk-compact-references h4{font-size:12px}}\n\n.gk-entry-ref-section,.gk-entry-section.gk-entry-source{padding-block:9px 4px}\n.gk-entry-ref-section h2,.gk-entry-section.gk-entry-source h2{font-size:16px!important;margin:0 0 5px}\n.gk-entry-source .gk-entry-facts{gap:4px;margin:0 0 4px}\n.gk-entry-source .gk-entry-facts div{padding:4px 7px;display:flex;align-items:baseline;gap:5px;flex-wrap:wrap}\n.gk-entry-source .gk-entry-facts dt,.gk-entry-source .gk-entry-facts dd{margin:0;font-size:12px;line-height:1.55}\n.gk-entry-source .gk-source-link{font-size:13px;margin-top:3px}\n.gk-entry-article .gk-compact-references h4{color:#064e3b}\n";
pages_default["/website-library-detail.css"] += "\n/* Distinguish editorial marginalia from the historical translation. */\n.gk-entry-page .gk-entry-section.gk-entry-marginal-note{margin-block:12px 14px;padding:14px 17px;background:#f4f0e5;border:1px solid #ded5c0;border-inline-start:3px solid #a48b51;border-radius:10px;min-width:0}\n.gk-entry-page .gk-entry-marginal-note>h2{padding-block-end:8px;margin-block-end:10px;border-bottom:1px solid #ded5c0;color:#064e3b}\n.gk-entry-page .gk-entry-marginal-note .gk-entry-text{margin-block-end:8px}\n.gk-entry-page .gk-entry-section,.gk-entry-page #entry-source{scroll-margin-top:110px}\n@media(min-width:761px){.gk-entry-page .gk-entry-toc{top:100px;max-height:calc(100vh - 116px)}}\n@media(max-width:760px){.gk-entry-page .gk-entry-section.gk-entry-marginal-note{padding:12px 11px;margin-block:10px 12px}}\n";
pages_default["/website-library-detail.css"] += "\n.gk-entry-marginal-note .gk-note-heading{font-weight:700}\n";
pages_default["/website-library-detail.css"] += "\n.gk-entry-page .gk-entry-section.gk-original-arabic{border:1px solid #dce4d5;border-radius:10px;background:#f8f7f0;margin-block:10px 12px;padding:0 14px;min-width:0}\n.gk-original-arabic>details>summary{cursor:pointer;font-weight:700;color:#064e3b;font-size:17px;padding:12px 0}\n.gk-original-arabic>details[open]>summary{border-bottom:1px solid #dce4d5}\n.gk-original-arabic .gk-arabic-body{font-family:\"Noto Naskh Arabic\",\"Amiri\",serif;font-size:19px;line-height:1.95;color:#263e33;white-space:pre-wrap;overflow-wrap:anywhere;text-align:right;padding:13px 0}\n@media(max-width:760px){.gk-original-arabic .gk-arabic-body{font-size:17px}}\n";
pages_default["/website-library-detail.css"] += "\n/* One closed source card for Ibn entries: research citations and book reference. */\n.gk-entry-page .gk-entry-section.gk-closed-references{margin-block:10px 12px;padding:0 14px;border:1px solid #ded5c0;background:#f4f0e5;border-radius:10px;min-width:0}\n.gk-closed-references>details>summary{cursor:pointer;font-size:15px;font-weight:700;color:#064e3b;line-height:1.6;padding:10px 0}\n.gk-closed-references>details[open]>summary{border-bottom:1px solid #ded5c0}\n.gk-closed-references .gk-reference-body{padding:8px 0 10px;scroll-margin-top:110px}\n.gk-closed-references .gk-compact-references{border:0;margin:0 0 7px;padding:0}\n.gk-closed-references .gk-compact-ref-list{font-size:12px;line-height:1.65}\n.gk-closed-references .gk-compact-ref-list li{padding:2px 0!important}\n.gk-closed-references .gk-book-reference{border-top:1px solid #ded5c0;padding-top:6px;margin-top:6px}\n.gk-closed-references .gk-entry-facts{margin-block:3px 5px}\n";
pages_default["/website-library-detail.css"] += "\n/* Responsive, bounded catalogue pages. */\n.gk-library #catalog-results{scroll-margin-top:104px}\n.gk-library .gk-catalog-pagination{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 12px;margin:16px auto 0}\n.gk-library .gk-catalog-pagination[hidden],.gk-library #catalog-previous[hidden]{display:none!important}\n.gk-library .gk-catalog-pagination #catalog-more,.gk-library .gk-catalog-pagination #catalog-previous{display:inline-flex;align-items:center;justify-content:center;margin:0;padding:5px 13px;min-height:40px;min-width:78px;border:1px solid #8dab99;color:#064e3b;background:#fffdf8;border-radius:8px;font-size:14px}\n.gk-library .gk-catalog-pagination button:disabled{opacity:.45;cursor:default}\n.gk-library .gk-page-info{color:#426756;font-size:13px;line-height:1.5;text-align:center;font-variant-numeric:tabular-nums}\n@media(max-width:440px){.gk-library .gk-catalog-pagination{gap:6px}.gk-library .gk-catalog-pagination #catalog-more,.gk-library .gk-catalog-pagination #catalog-previous{min-width:64px;padding-inline:9px;font-size:13px}.gk-library .gk-page-info{font-size:12px}}\n";
pages_default["/website-library-detail.css"] += "\n/* The alphabet occupies one compact row until explicitly opened. */\n.gk-library details.gk-alpha{border:1px solid #cbdacb;background:#edf3e9;border-radius:10px;padding:0;margin:9px 0 0;min-width:0;overflow:hidden}\n.gk-library .gk-alpha summary{list-style:none;display:flex;align-items:center;gap:5px;cursor:pointer;min-height:38px;padding:5px 11px;font-size:14px;font-weight:600;color:#064e3b;line-height:1.5;box-sizing:border-box}\n.gk-library .gk-alpha summary::-webkit-details-marker{display:none}\n.gk-library .gk-alpha summary:focus-visible{outline:2px solid #8e7738;outline-offset:-2px}\n.gk-library .gk-alpha-arrow{margin-inline-start:auto;font-size:17px;line-height:1}\n.gk-library .gk-alpha[open] .gk-alpha-arrow{transform:rotate(180deg)}\n.gk-library details.gk-alpha:not([open]) #catalog-alphabet{display:none!important}\n.gk-library .gk-alpha[open] #catalog-alphabet{padding:7px;max-height:min(34vh,220px);overflow-y:auto;overscroll-behavior:contain;border-top:1px solid #d3dfd1}\n.gk-library .gk-alpha .gk-letter{min-width:32px;min-height:36px;padding:3px 7px;font-size:14px;line-height:1.4}\n.gk-library #catalog-results{margin-top:10px}\n@media(max-width:650px){\n .gk-library .gk-books-header{padding:9px 10px;margin-bottom:9px}\n .gk-library .gk-books-top{margin-bottom:7px;gap:6px}\n .gk-library .gk-book-choice{min-height:46px;padding:5px 8px}\n .gk-library .gk-book-grid{gap:5px}\n .gk-library .gk-book-icon{width:27px;height:32px}\n .gk-library .gk-catalog-count{min-height:38px;padding:4px 8px;gap:8px;margin-bottom:8px}\n .gk-library .gk-catalog-count #catalog-heading,html[lang=ps] .gk-library .gk-catalog-count #catalog-heading{font-size:15px;line-height:1.5}\n .gk-library .gk-catalog-count output{font-size:17px;min-height:28px;min-width:38px;padding:3px 8px}\n .gk-library .preview-controls{padding:8px;gap:6px}\n .gk-library .preview-controls label,html[lang=ps] .gk-library .preview-controls label{font-size:13px;line-height:1.5;min-width:0}\n .gk-library .preview-controls input,.gk-library .preview-controls select,.gk-library .preview-controls .btn{min-height:40px;font-size:14px;max-width:100%}\n .gk-library .preview-controls .btn{padding-inline:13px}\n .gk-library #catalog-results .gk-record-link{padding:10px;gap:5px;min-height:124px}\n .gk-library .gk-record-cta{padding-top:6px}\n .gk-library details.gk-alpha{margin-top:7px}\n .gk-library .gk-alpha[open] #catalog-alphabet{gap:4px}\n}\n";
font_assets_default["/site-fonts/gulzar-urdu-v14.woff2"] = gkGulzarWoff2;
pages_default["/site-fonts/gulzar-OFL.txt"] = gkGulzarLicense;
pages_default["/website-urdu.css"] = "/* Urdu typography only. Jameel is used only if already installed on the reader's device. */\n@font-face{font-family:\"Gulzar\";src:url(\"/site-fonts/gulzar-urdu-v14.woff2\") format(\"woff2\");font-style:normal;font-weight:400;font-display:swap;unicode-range:U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC, U+102E0-102FB, U+10E60-10E7E, U+10EC2-10EC7, U+10EC9-10EEE, U+10EF0-10EFF, U+1EE00-1EE03, U+1EE05-1EE1F, U+1EE21-1EE22, U+1EE24, U+1EE27, U+1EE29-1EE32, U+1EE34-1EE37, U+1EE39, U+1EE3B, U+1EE42, U+1EE47, U+1EE49, U+1EE4B, U+1EE4D-1EE4F, U+1EE51-1EE52, U+1EE54, U+1EE57, U+1EE59, U+1EE5B, U+1EE5D, U+1EE5F, U+1EE61-1EE62, U+1EE64, U+1EE67-1EE6A, U+1EE6C-1EE72, U+1EE74-1EE77, U+1EE79-1EE7C, U+1EE7E, U+1EE80-1EE89, U+1EE8B-1EE9B, U+1EEA1-1EEA3, U+1EEA5-1EEA9, U+1EEAB-1EEBB, U+1EEF0-1EEF1}\nhtml[lang=ur]{--site-type:\"Jameel Noori Nastaleeq\",\"Gulzar\",\"Noto Nastaliq Urdu\",\"Noto Sans Arabic\",\"Noto Sans\",serif}\nhtml[lang=ur] [lang=ur]:not(html){font-family:var(--site-type)}\nhtml[lang=ur] .gk-header .gk-lang-toggle{line-height:1.55}\nhtml[lang=ur] .gk-entry-section .gk-entry-text{line-height:2.2}\n";
for(const urPath of Object.keys(pages_default)){
 if(/^\/ur\/.*index\.html$/.test(urPath)) pages_default[urPath]=pages_default[urPath].replace("</head>",'<link rel="stylesheet" href="/website-urdu.css"></head>');
}
font_assets_default["/site-fonts/noto-naskh-arabic-v44.woff2"] = gkNaskhWoff2;
pages_default["/site-fonts/noto-naskh-arabic-OFL.txt"] = gkNaskhLicense;
pages_default["/website-rtl-naskh.css"] = "/* One script typeface for the three right-to-left versions. */\n@font-face{font-family:\"Ghazali Naskh\";src:url(\"/site-fonts/noto-naskh-arabic-v44.woff2\") format(\"woff2\");font-style:normal;font-weight:400 700;font-display:swap;unicode-range:U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC, U+102E0-102FB, U+10E60-10E7E, U+10EC2-10EC7, U+10EC9-10EEE, U+10EF0-10EFF, U+1EE00-1EE03, U+1EE05-1EE1F, U+1EE21-1EE22, U+1EE24, U+1EE27, U+1EE29-1EE32, U+1EE34-1EE37, U+1EE39, U+1EE3B, U+1EE42, U+1EE47, U+1EE49, U+1EE4B, U+1EE4D-1EE4F, U+1EE51-1EE52, U+1EE54, U+1EE57, U+1EE59, U+1EE5B, U+1EE5D, U+1EE5F, U+1EE61-1EE62, U+1EE64, U+1EE67-1EE6A, U+1EE6C-1EE72, U+1EE74-1EE77, U+1EE79-1EE7C, U+1EE7E, U+1EE80-1EE89, U+1EE8B-1EE9B, U+1EEA1-1EEA3, U+1EEA5-1EEA9, U+1EEAB-1EEBB, U+1EEF0-1EEF1}\nhtml:is([lang=ps],[lang=fa],[lang=ur]){--site-type:\"Ghazali Naskh\",\"Noto Sans Arabic\",\"Noto Sans\",serif}\nhtml:is([lang=ps],[lang=fa],[lang=ur]) :is([lang=ps],[lang=fa],[lang=ur]):not(html){font-family:var(--site-type)}\n";
for(const rtlPath of Object.keys(pages_default)){
 if(!/^\/(?:ps|fa|ur)\/.*index\.html$/.test(rtlPath)) continue;
 pages_default[rtlPath]=pages_default[rtlPath].replace('<link rel="stylesheet" href="/website-urdu.css">','').replace("</head>",'<link rel="stylesheet" href="/website-rtl-naskh.css"></head>');
}
// Keep the two existing Pashto subtitle phrases on two lines on handheld screens.
pages_default["/website-rtl-naskh.css"] += `\n@media (max-width:767px){
 html[lang=ps] .gk-home .gk-hero .gk-intro.gk-intro-two-lines{font-size:clamp(15px,4.6vw,19px);max-width:100%;width:100%;line-height:1.75}
 html[lang=ps] .gk-home .gk-hero .gk-intro-two-lines>span{display:block;text-wrap:wrap}
}\n`;
// Compact published photographs for library cards and entry introductions.
pages_default["/website-catalog.js"]=pages_default["/website-catalog.js"].replace(
 "anchor.append(title);",
 "const summary=el('div','','gk-record-summary');const copy=el('div','','gk-record-copy');copy.append(title);summary.append(copy);if(r.thumbnail){const img=el('img','','gk-record-thumb');img.src=r.thumbnail;img.alt='';img.loading='lazy';img.decoding='async';img.width=144;img.height=120;const thumb=el('div','','gk-record-photo');thumb.append(img);img.addEventListener('error',()=>thumb.remove(),{once:true});anchor.append(thumb);}anchor.append(summary);"
).replace("anchor.append(p);}","copy.append(p);}").replace("if(meta)anchor.append(el('span',meta,'gk-record-meta'));","if(meta)copy.append(el('span',meta,'gk-record-meta'));");
pages_default["/website-library-detail.css"] += `

.gk-entry-intro{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start;margin-bottom:8px;padding-bottom:14px;border-bottom:1px solid #e3e7dc}
.gk-entry-intro #field-names{min-width:0;padding:0!important;border:0}
.gk-entry-intro .gk-entry-gallery{grid-template-columns:minmax(0,1fr);margin:0;gap:8px;min-width:0}
.gk-entry-gallery:has(>figure:only-child){grid-template-columns:minmax(0,1fr)}
.gk-entry-article>.gk-entry-gallery{max-width:460px;margin-inline:auto}
.gk-entry-gallery img{display:block;width:100%;height:auto;max-height:300px;object-fit:contain}
.gk-record-summary{display:flex;align-items:flex-start;gap:10px;min-width:0}
.gk-record-copy{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}
.gk-library #catalog-results .gk-record-link:has(.gk-record-photo){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,40%);grid-template-rows:auto 1fr auto;column-gap:10px;row-gap:5px;align-items:start}
.gk-record-link:has(.gk-record-photo) .gk-record-top{grid-column:1;grid-row:1;flex-wrap:wrap;gap:2px 6px}
.gk-record-link:has(.gk-record-photo) .gk-record-summary{grid-column:1;grid-row:2}
.gk-record-link:has(.gk-record-photo) .gk-record-cta{grid-column:1/-1;grid-row:3}
.gk-record-photo{grid-column:2;grid-row:1/3;align-self:stretch;position:relative;min-width:0;min-height:0;max-width:150px;justify-self:stretch;border-radius:9px;overflow:hidden;background:#eef2e8}
.gk-record-thumb{display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.gk-entry-gallery .gk-photo-open{display:block;position:relative;cursor:zoom-in;overflow:hidden}
.gk-photo-open:focus-visible{outline:2px solid #8e7738;outline-offset:-3px}
.gk-photo-dialog{box-sizing:border-box;border:0;border-radius:14px;padding:12px;background:#fffdf8;color:#17372c;width:min(720px,calc(100% - 24px));max-width:none;max-height:92vh;max-height:92dvh;overflow:auto;box-shadow:0 18px 65px #0006}
.gk-photo-dialog:not([open]){display:none}
.gk-photo-dialog::backdrop{background:rgba(3,24,20,.83)}
.gk-photo-dialog form{display:flex;justify-content:flex-end;margin:0 0 8px}
.gk-photo-close{display:grid;place-items:center;width:38px;height:38px;padding:0;border:1px solid #d3dfd1;border-radius:50%;background:#eef2e8;color:#064e3b;font-size:26px;line-height:1;cursor:pointer}
.gk-photo-frame{position:relative;display:grid;place-items:center;overflow:hidden;border-radius:9px;background:#f0f0e9}
.gk-photo-large{display:block;width:auto;height:auto;max-width:100%;max-height:65vh;max-height:65dvh;object-fit:contain}
.gk-photo-dialog form{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 8px}
.gk-photo-close{margin-inline-start:auto;flex:none}
.gk-photo-download{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:38px;padding:6px 12px;border-radius:8px;background:#064e3b;color:#fffdf8!important;font-size:14px;font-weight:600;text-decoration:none!important}
.gk-photo-dialog [hidden]{display:none!important}
.gk-photo-status{font-size:14px;text-align:center;margin:14px 4px;color:#315d49}
.gk-photo-credit{font-size:13px;line-height:1.6;overflow-wrap:anywhere;margin:9px 2px 1px;text-align:start}
@media(max-width:760px){.gk-entry-intro{gap:12px;grid-template-columns:minmax(0,1fr) minmax(0,.85fr)}}
@media(max-width:440px){.gk-entry-intro{grid-template-columns:minmax(0,1fr)}.gk-entry-intro .gk-entry-gallery{grid-row:1;max-width:300px;width:100%;margin-inline:auto}.gk-library #catalog-results .gk-record-link:has(.gk-record-photo){grid-template-columns:minmax(0,1fr) minmax(0,38%);gap:5px 8px}.gk-photo-dialog{padding:8px}}
`;

pages_default["/website-library-detail.css"] += ".gk-entry-intro{grid-template-columns:minmax(0,.88fr) minmax(0,1.12fr)}\n.gk-entry-intro .gk-entry-gallery img{max-height:390px}\n.gk-entry-article>.gk-entry-gallery{max-width:540px}\n.gk-entry-article>.gk-entry-gallery img{max-height:390px}\n.gk-names-body{min-width:0;overflow-wrap:anywhere}\n.gk-names-capped .gk-names-body{overflow:hidden}\n.gk-names-capped.gk-names-expanded .gk-names-body{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#9ab19e transparent}\n.gk-names-more{display:inline-flex;align-items:center;gap:6px;margin-block-start:6px;padding:3px 9px;border:1px solid #d3dfd1;border-radius:6px;background:#eef2e8;color:#064e3b;font:inherit;font-size:13px;line-height:1.5;cursor:pointer}\n.gk-names-more[hidden]{display:none!important}\n.gk-names-more[aria-expanded=\"true\"] span{transform:rotate(180deg)}\n@media(max-width:760px){.gk-entry-intro{grid-template-columns:minmax(0,.88fr) minmax(0,1.12fr)}.gk-entry-intro .gk-entry-gallery img{max-height:340px}}\n@media(max-width:440px){.gk-entry-intro{grid-template-columns:minmax(0,1fr)}.gk-entry-intro .gk-entry-gallery{max-width:360px}.gk-entry-intro .gk-entry-gallery img{max-height:330px}}\n";

const featureWords={"en":["From the library","Daily featured entries","Explore illustrated entries from the library.","Browse the library","View details","Image sources and licenses","Loading illustrated entries…","No illustrated entries are available.","Entries temporarily unavailable. Browse the library."],"ps":["د کتابتون ټولګه","د ورځي ځانګړي مفردات","د کتابتون عکس لرونکي مفردات وګورئ.","ټول مفردات وګورئ","تفصیل وګورئ","د عکسونو سرچینې او جوازونه","مفردات را اخیستل کېږي…","عکس لرونکي مفردات نسته.","مفردات اوس نه را خلاصیږي. کتابتون وګورئ."],"fa":["مجموعۀ کتابخانه","مفردات ویژۀ روز","مفردات تصویری کتابخانه را ببینید.","مشاهدۀ همۀ مفردات","مشاهدۀ جزئیات","منابع و جوازهای تصاویر","در حال دریافت مفردات…","مفردات تصویری موجود نیست.","دسترسی موقتاً ممکن نیست. به کتابخانه بروید."],"ur":["کتب خانے کا مجموعہ","آج کے خصوصی مفردات","کتب خانے کے تصویری مفردات دیکھیے۔","تمام مفردات دیکھیں","تفصیل دیکھیں","تصاویر کے ماخذ اور لائسنس","مفردات حاصل ہو رہے ہیں…","تصویری مفردات موجود نہیں ہیں۔","مفردات عارضی طور پر دستیاب نہیں۔ کتب خانہ دیکھیں۔"]};
for(const l of ['en','ps','fa','ur']){
 const prefix=l==='en'?'':'/'+l,k=prefix+'/index.html',w=featureWords[l];
 const h=pages_default[k];
 if(!h)continue;
 pages_default[k]=h.replace(/<section class="gk-featured"[\s\S]*?<\/section>/,old=>{
  const svg=old.match(/<svg\b[\s\S]*?<\/svg>/)?.[0]||'';
  return '<section class="gk-featured" aria-labelledby="gk-featured-title"><div class="gk-featured-head"><p class="gk-eyebrow">'+w[0]+'</p><h2 id="gk-featured-title">'+w[1]+'</h2><p>'+w[2]+'</p><a class="gk-cta" href="'+prefix+'/library/">'+w[3]+svg+'</a></div><div class="gk-featured-content"><div class="gk-cards gk-daily-cards" aria-busy="true"><p class="gk-daily-status" role="status">'+w[6]+'</p></div></div></section><script>(()=>{const w='+JSON.stringify(w)+',prefix='+JSON.stringify(prefix)+',lang='+JSON.stringify(l)+';const grid=document.querySelector(".gk-daily-cards");function status(s){const p=document.createElement("p");p.className="gk-daily-status";p.setAttribute("role","status");p.textContent=s;grid.replaceChildren(p)}function el(tag,text){const n=document.createElement(tag);if(text)n.textContent=text;return n}async function run(){try{const response=await fetch("/library-featured.json",{credentials:"omit",cache:"no-store"});if(!response.ok)throw Error("feature");const data=await response.json();if(!Array.isArray(data.entries))throw Error("feature");grid.replaceChildren();for(const item of data.entries){const name=item.names?.[lang]||item.names?.ps||item.names?.ur||item.names?.en||item.names?.ar||item.code;const a=el("a");a.className="spring-card";a.href=prefix+"/library/"+encodeURIComponent(item.code)+"/";const img=el("img");img.src=item.thumbnail;img.alt=name;img.width=390;img.height=260;img.loading="lazy";img.decoding="async";const strong=el("strong",name),sci=el("bdi",item.scientific||"");sci.lang="la";const link=el("span",w[4]);link.className="spring-card-link";a.append(img,strong);if(String(item.scientific||"").trim())a.append(sci);a.append(link);grid.append(a)}if(!data.entries.length)status(w[7]);}catch(_){status(w[8])}finally{grid.setAttribute("aria-busy","false")}}if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();run()}},{rootMargin:"300px"});observer.observe(grid)}else run()})();</script>';
 });
}
pages_default["/website-i18n.css"]+="\n.gk-daily-cards .gk-daily-status{grid-column:1/-1;min-height:100px;display:grid;place-items:center;color:#fff5e6;margin:0;font-size:15px;text-align:center}.gk-home .gk-featured .gk-daily-cards .spring-card{padding-block-end:5px;height:auto;gap:0}.gk-home .gk-featured .gk-daily-cards strong{margin:0;padding:7px 10px 3px;line-height:1.4;font-size:clamp(16px,1.35vw,22px)}.gk-home .gk-featured .gk-daily-cards bdi{min-height:0;margin:0;padding:0 10px 3px;line-height:1.35}.gk-home .gk-featured .gk-daily-cards .spring-card-link{min-height:0;margin:auto 10px 0;padding:5px 0 2px;line-height:1.45}@media(max-width:767px){.gk-home .gk-featured .gk-daily-cards strong{font-size:16px;padding:5px 8px 2px}.gk-home .gk-featured .gk-daily-cards bdi{padding:0 8px 2px;font-size:11px}.gk-home .gk-featured .gk-daily-cards .spring-card-link{margin-inline:8px;padding:4px 0 1px}}\n";


const gkCategoryLabels={"ps":{"heading":"طبقه وټاکئ","all":"ټولې طبقې","plant":"نباتي مفردات","fungi":"نباتي او فنګسي","animal":"حیواني مفردات","mineral":"معدني مفردات","oil":"روغنیات","other":"مصنوعات","food":"غذایي مفردات","industrial":"صنعتي مفردات","unknown":"بې طبقه"},"en":{"heading":"Choose a category","all":"All categories","plant":"Plant substances","fungi":"Plants and fungi","animal":"Animal substances","mineral":"Mineral substances","oil":"Oils","other":"Preparations","food":"Foods","industrial":"Industrial substances","unknown":"Uncategorized"},"fa":{"heading":"انتخاب دسته","all":"همه دسته‌ها","plant":"مفردات گیاهی","fungi":"گیاهی و قارچی","animal":"مفردات حیوانی","mineral":"مفردات معدنی","oil":"روغنیات","other":"مصنوعات","food":"مواد غذایی","industrial":"مواد صنعتی","unknown":"بدون دسته"},"ur":{"heading":"قسم منتخب کریں","all":"تمام اقسام","plant":"نباتاتی مفردات","fungi":"نباتاتی اور فنگسی","animal":"حیوانی مفردات","mineral":"معدنی مفردات","oil":"روغنیات","other":"مصنوعات","food":"غذائی مفردات","industrial":"صنعتی مفردات","unknown":"غیر درجہ بند"}};
const gkCategoryIcons={
 all:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 plant:'<path d="M20 4C8 3 3 8 4 15c1 6 14 6 16-11ZM4 21 15 10"/>',
 animal:'<circle cx="5" cy="10" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="15" cy="6" r="2"/><circle cx="20" cy="10" r="2"/><path d="M6 17c1-3 4-5 6-5s5 2 6 5c1 5-5 3-6 3s-7 2-6-3Z"/>',
 mineral:'<path d="M6 3h12l4 6-10 12L2 9l4-6ZM2 9h20M6 3l6 18 6-18"/>',
 oil:'<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z"/>',
 other:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 5V3h8v2M8 12h8M12 9v6"/>',
 food:'<path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M18 3c-3 4-3 8 0 10v8"/>',
 industrial:'<path d="m3 21 0-12 6 4V8l6 4V3h4l2 18Z"/>',
 unknown:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 1-1 2-1 3M12 18h.01"/>'
};
const gkCategoryModule=String.raw`
  const classText=GKCATEGORYLABELS[uiLang]||GKCATEGORYLABELS.en;
  const classIcons=GKCATEGORYICONS;
  const classKeys=['all','plant','animal','mineral','oil','other','food','industrial','unknown'];
  const allowedClasses={taj:['plant','animal','mineral','oil','other'],ibn:['plant','animal','mineral','oil','food','industrial'],modern:['plant','animal','mineral','oil'],all:['plant','animal','mineral','oil','other','food','industrial']};
  let chosenClass='all';
  const classPanel=el('div','','gk-class-filters');classPanel.setAttribute('role','group');classPanel.setAttribute('aria-label',classText.heading);
  form.before(classPanel);
  const categoryOf=r=>classKeys.includes(r.category)&&r.category!=='all'?r.category:'unknown';
  function renderClasses(){
   const visible=allowedClasses[chosenBook]||allowedClasses.all;
   const counts=Object.fromEntries(classKeys.map(k=>[k,0]));
   for(const r of records.values())if(chosenBook==='all'||bookOf(r)===chosenBook){counts.all++;counts[categoryOf(r)]++}
   const keys=['all',...visible,...classKeys.filter(k=>k!=='all'&&!visible.includes(k)&&counts[k]>0)];
   if(!keys.includes(chosenClass))chosenClass='all';
   const key=JSON.stringify([keys,counts,chosenClass,loaded,chosenBook]);if(classPanel.dataset.key===key)return;classPanel.dataset.key=key;
   const buttons=keys.map(k=>{const b=el('button','','gk-class-card');b.type='button';b.dataset.category=k;b.setAttribute('aria-pressed',String(k===chosenClass));
    const icon=el('span','','gk-class-icon');icon.setAttribute('aria-hidden','true');icon.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+classIcons[k]+'</svg>';
    const label=el('span',k==='plant'&&chosenBook==='ibn'?classText.fungi:classText[k],'gk-class-label'),count=el('span',loaded?num(counts[k]):'—','gk-class-count');b.append(icon,label,count);b.addEventListener('click',()=>{chosenClass=k;letter='';page=1;closeAlpha();remember();render();classPanel.querySelector('[data-category="'+k+'"]')?.focus({preventScroll:true})});return b});
   classPanel.replaceChildren(...buttons);
  }
`.replace('GKCATEGORYLABELS',JSON.stringify(gkCategoryLabels)).replace('GKCATEGORYICONS',JSON.stringify(gkCategoryIcons));
{
 let script=pages_default["/website-catalog.js"];
 const apply=(a,b)=>{if(!script.includes(a))throw Error('catalogue category patch anchor: '+a);script=script.replace(a,b)};
 apply("const api='/library-catalog.json';",gkCategoryModule+"\n  const api='/library-catalog.json';");
 apply("letter=(params.get('letter')||'').slice(0,4);","if(classKeys.includes(params.get('category')))chosenClass=params.get('category');letter=(params.get('letter')||'').slice(0,4);");
 apply("u.searchParams.set('book',chosenBook);","u.searchParams.set('book',chosenBook);if(chosenClass!=='all')u.searchParams.set('category',chosenClass);else u.searchParams.delete('category');");
 apply("if(chosenBook!=='all'&&bookOf(r)!==chosenBook)return false;if(!query)return true;","if(chosenBook!=='all'&&bookOf(r)!==chosenBook)return false;if(chosenClass!=='all'&&categoryOf(r)!==chosenClass)return false;if(!query)return true;");
 apply("function renderControls(l){const counts=","function renderControls(l){renderClasses();const counts=");
 apply("const selectedTotal=chosenBook==='all'?records.size:[...records.values()].filter(r=>bookOf(r)===chosenBook).length;","const selectedTotal=[...records.values()].filter(r=>(chosenBook==='all'||bookOf(r)===chosenBook)&&(chosenClass==='all'||categoryOf(r)===chosenClass)).length;");
 apply("chosenBook=b.dataset.book;letter='';","chosenBook=b.dataset.book;chosenClass='all';letter='';");
 pages_default["/website-catalog.js"]=script;
}
pages_default["/website-library-detail.css"]+=`\n.gk-class-filters{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(145px,1fr);grid-template-columns:none;gap:7px;margin:9px 0 8px;min-width:0;max-width:100%;overflow-x:auto;overflow-y:hidden;overscroll-behavior-inline:contain;scrollbar-width:thin;scrollbar-color:#adc5b1 transparent;padding:2px 0 4px}.gk-class-card{display:flex;align-items:center;justify-content:flex-start;gap:7px;min-width:0;min-height:45px;padding:7px 9px;border:1px solid #cbdacb;border-radius:9px;background:#f1f4ec;color:#064e3b;font:inherit;cursor:pointer;text-align:start}.gk-class-card[aria-pressed="true"]{background:#064e3b;color:#fffdf5;border-color:#064e3b}.gk-class-card:focus-visible{outline:2px solid #a68b48;outline-offset:2px}.gk-class-icon{display:grid;place-items:center;flex:none}.gk-class-label{flex:1;min-width:0;overflow-wrap:anywhere;font-size:14px;font-weight:600;line-height:1.4}.gk-class-count{flex:none;display:inline-grid;place-items:center;min-width:24px;min-height:23px;padding:2px 5px;border-radius:6px;background:#dce7d9;color:#064e3b;font-size:12px;font-variant-numeric:tabular-nums}.gk-class-card[aria-pressed="true"] .gk-class-count{background:#fffdf5;color:#064e3b}@media(max-width:650px){.gk-class-filters{grid-auto-columns:minmax(128px,max-content);gap:5px;margin:7px 0}.gk-class-card{min-height:40px;padding:5px 6px;gap:5px}.gk-class-label{font-size:12px}.gk-class-icon svg{width:16px;height:16px}.gk-class-count{font-size:11px;min-width:20px;min-height:20px}}\n`;

for(const k of ['/library/index.html','/ps/library/index.html','/fa/library/index.html','/ur/library/index.html']){
 const h=pages_default[k];
 if(h)pages_default[k]=h.replace(/<div class="gk-catalog-count">[\s\S]*?<\/div>/,'').replace('aria-labelledby="catalog-heading"','aria-labelledby="title"');
}
pages_default["/website-library-detail.css"] += "\n/* Mobile quick navigation directly below the entry photograph. */\n.gk-entry-page .gk-entry-toc-mobile{display:none}\n@media(max-width:760px){\n .gk-entry-page .gk-entry-toc-desktop{display:none}\n .gk-entry-page .gk-entry-toc-mobile{display:block;position:static;order:initial;box-sizing:border-box;width:100%;min-width:0;max-height:210px;margin:0 0 10px;overflow:auto}\n .gk-entry-page .gk-entry-intro{grid-template-columns:minmax(0,1fr);gap:10px}\n .gk-entry-page .gk-entry-intro .gk-entry-gallery{grid-column:1;grid-row:1;width:100%;max-width:540px;margin-inline:auto}\n .gk-entry-page .gk-entry-intro .gk-entry-toc-mobile{grid-column:1;grid-row:2;margin:0}\n .gk-entry-page .gk-entry-intro #field-names{grid-column:1;grid-row:3}\n .gk-entry-page .gk-entry-article>.gk-entry-gallery{margin-bottom:10px}\n}\n";
// Close header navigation dropdowns on outside clicks and Escape.
const gkLanguageDismiss='<script id="gk-language-dismiss">(()=>{const menus=[...document.querySelectorAll("details.gk-lang,details.gk-mobile-menu,details.menu")];if(!menus.length)return;document.addEventListener("click",e=>{for(const menu of menus)if(menu.open&&!menu.contains(e.target))menu.open=false},true);document.addEventListener("keydown",e=>{if(e.key!=="Escape"||e.defaultPrevented)return;for(const menu of menus)if(menu.open){menu.open=false;menu.querySelector("summary")?.focus({preventScroll:true});e.preventDefault()}});for(const menu of menus)menu.addEventListener("click",e=>{if(e.target.closest("nav a"))menu.open=false});window.addEventListener("pageshow",()=>{for(const menu of menus)menu.open=false})})();</script>';
for(const [key,html] of Object.entries(pages_default)){
 if(key.endsWith(".html")&&typeof html==="string"&&html.includes('class="gk-lang"'))pages_default[key]=html.replace("</body>",gkLanguageDismiss+"</body>");
}
pages_default["/website-i18n.css"] += "\n/* Keep the entire original logo visible inside the header badge. */\nbody .gk-header .gk-brand img,body.gk-home .gk-header .gk-brand img,body .site>header .brand img{box-sizing:border-box;object-fit:contain!important;object-position:center;padding:6px!important;border-radius:10px;flex-shrink:0;clip-path:none}\n";
const perf=performanceHelpers(pages_default);
const webAssets={...emerald_assets_default,...responsiveAssets};
var app = "https://app.ghazalikhazana.com";
var types = { html: "text/html; charset=utf-8", js: "application/javascript; charset=utf-8", css: "text/css; charset=utf-8", xml: "application/xml; charset=utf-8", txt: "text/plain; charset=utf-8" };
var worker_default = { async fetch(request, env, ctx) {
  const u = new URL(request.url), p = u.pathname;
  if (p === "/sitemap.xml") return serveSitemap(request, env, pages_default["/sitemap.xml"]);
  if (["GET","HEAD"].includes(request.method)) {
    const asset=await perf.textResponse(request,p,types[p.split(".").pop()]);
    if(asset)return asset;
    const proxied=await perf.proxyStatic(request,env,p);
    if(proxied)return proxied;
  }
  if (Object.hasOwn(font_assets_default, p)) {
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    const bytes = request.method === "HEAD" ? null : Uint8Array.from(atob(font_assets_default[p]), (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { "Content-Type": "font/woff2", "Cache-Control": "public,max-age=31536000,immutable", "X-Content-Type-Options": "nosniff" } });
  }
  if (p === "/en" || p.startsWith("/en/")) return Response.redirect(new URL((p.slice(3) || "/") + u.search, u), 302);
  if (Object.hasOwn(webAssets, p)) {
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    const bytes = request.method === "HEAD" ? null : Uint8Array.from(atob(webAssets[p]), (c) => c.charCodeAt(0));
    return new Response(bytes, { headers: { "Content-Type": "image/webp", "Cache-Control": Object.hasOwn(responsiveAssets,p)?"public,max-age=31536000,immutable":"public,max-age=86400", "X-Content-Type-Options": "nosniff" } });
  }
  if (p === "/products" || p === "/products/" || p === "/products/index.html") return Response.redirect(new URL("/library/", u), 301);
  if (p === "/library-catalog.json") return serveCatalogue(request, env);
  if (p === "/library-featured.json") return serveFeatured(request,env,ctx);
  if (p.startsWith("/v1/")) return env.APP.fetch(request);
  const plantRoute = p.match(/^\/(?:((?:ps|fa|ur))\/)?herbs\/([A-Za-z0-9][A-Za-z0-9_-]{0,99})\/?$/);
  if (plantRoute) return servePlantEntry(request, env, await perf.detailPages((plantRoute[1]?"/"+plantRoute[1]:"")+"/herbs/index.html"), plantRoute);
  const entryRoute = p.match(/^\/(?:((?:ps|fa|ur))\/)?library\/([A-Za-z0-9][A-Za-z0-9_-]{0,127})\/?$/);
  if (entryRoute) return serveLibraryEntry(request, env, await perf.detailPages((entryRoute[1]?"/"+entryRoute[1]:"")+"/library/index.html"), entryRoute);
  if (p === "/app" || p === "/app.html") return Response.redirect(app + "/app" + u.search, 302);
  if (p === "/sw.js" || p === "/manifest.webmanifest" || p === "/ghazali-logo.png" || p === "/ghazali_all_100_plants_final.json" || p.startsWith("/hero-scenes/") || p.startsWith("/css/") || p.startsWith("/js/") || p.startsWith("/data/") || p.startsWith("/mufrad-aza/") || /^\/icon-.*\.png$/.test(p)) return env.APP.fetch(request);
  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
  if (p.endsWith("/index.html") && Object.hasOwn(pages_default,p)) {
    const target=p.slice(0,-"index.html".length);
    const r=Response.redirect(new URL(target+u.search,u),301);
    if(!privatePage(p))return r;
    return new Response(null,{status:301,headers:{Location:r.headers.get("Location"),"X-Robots-Tag":"noindex, follow","Cache-Control":"private, no-store"}});
  }
  let k = p === "/" ? "/index.html" : p.endsWith("/") ? p + "index.html" : p;
  if (!Object.hasOwn(pages_default, k) && Object.hasOwn(pages_default, p + "/index.html")) {
    const r=Response.redirect(new URL(p + "/" + u.search, u), 301);
    if(!privatePage(p+"/index.html"))return r;
    return new Response(null,{status:301,headers:{Location:r.headers.get("Location"),"X-Robots-Tag":"noindex, follow","Cache-Control":"private, no-store"}});
  }
  if (!Object.hasOwn(pages_default, k)) return env.APP.fetch(request);
  return new Response(request.method === "HEAD" ? null : k.endsWith(".html") ? await perf.page(k) : pages_default[k], { headers: { "Content-Type": types[k.split(".").pop()] || "text/plain", "Cache-Control": privatePage(k) ? "private, no-store" : "no-cache", ...(privatePage(k)?{"X-Robots-Tag":"noindex, follow"}:{}), "X-Content-Type-Options": "nosniff" } });
} };

const gkPublicFetch=worker_default.fetch.bind(worker_default);
worker_default.fetch=async function(request,env,ctx){
 const u=new URL(request.url);
 if(request.method!=="GET"||u.pathname!=="/library-catalog.json"||request.headers.has("Authorization")||request.headers.has("Cookie")||!ctx||[...u.searchParams.keys()].some(k=>k!=="after")||u.searchParams.getAll("after").length>1)return gkPublicFetch(request,env,ctx);
 const after=u.searchParams.get("after")||"";
 if(after&&!/^[A-Za-z0-9_-]{1,128}$/.test(after))return gkPublicFetch(request,env,ctx);
 const key=new Request(request.url);
 try{const hit=await caches.default.match(key);if(hit){const h=new Headers(hit.headers);h.set("Cache-Control","no-store");return new Response(hit.body,{status:hit.status,headers:h});}}catch{}
 const r=await gkPublicFetch(request,env,ctx);
 if(r.ok&&r.headers.get("Content-Type")?.includes("application/json")&&!r.headers.has("Set-Cookie"))try{const c=r.clone();const h=new Headers(c.headers);h.set("Cache-Control","public,max-age=20");ctx.waitUntil(caches.default.put(key,new Response(c.body,{status:c.status,headers:h})).catch(()=>{}));}catch{}
 return r;
};

export {
  worker_default as default
};
