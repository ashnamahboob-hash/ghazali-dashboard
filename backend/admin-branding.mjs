// Use the same canonical logo as the public app; allow only this image path in the dashboard CSP.
export const ADMIN_LOGO_URL = 'https://ghazali-herbs.ghazalikhazana.workers.dev/ghazali-logo.png?v=20261208';

export function brandAdminHtml(markup) {
  // Keep SVG and IMG alternatives separate: an IMG must never consume a later SVG.
  markup = markup
    .replace(/(<div id="login">)(?:<svg\b[^>]*>[\s\S]*?<\/svg>|<img\b[^>]*>)/,
      '$1<img src="' + ADMIN_LOGO_URL + '" alt="" width="84" height="94" style="display:block;margin:0 auto 16px;object-fit:contain">')
    .replace(/(<header id="top"><div class="brand">)(?:<svg\b[^>]*>[\s\S]*?<\/svg>|<img\b[^>]*>)/,
      '$1<img src="' + ADMIN_LOGO_URL + '" alt="" width="52" height="58" style="display:block;object-fit:contain;flex:none">')
    .replace(/href="\/?(?:app\/)?(?:icon-192|ghazali-logo)\.png(?:\?[^"<>]*)?"/g,
      'href="' + ADMIN_LOGO_URL + '"');

  if (!markup.includes('id="gk-admin-branding"')) {
    markup = markup.replace('</head>', `<style id="gk-admin-branding">
/* Keep the original logo colors readable on dark surfaces. */
#login>img:first-child,#top .brand>img:first-child{box-sizing:border-box;background:#fff;border-radius:8px;padding:4px}
:root.pro-dark #login{background:var(--pro-card,#192c29);color:var(--pro-text,#edf8f4);border-color:var(--pro-edge,#3d5952);border-top-color:#b58e42}
:root.pro-dark #login h2{color:var(--pro-text,#edf8f4)}
:root.pro-dark #login .tg,:root.pro-dark #login::before{color:#d9bc73}
:root.pro-dark #login input{background:var(--pro-bg,#102320);color:var(--pro-text,#edf8f4);border-color:var(--pro-edge,#3d5952)}
@media(min-width:1101px){
  #sec::before,.pro-compact #sec::before{content:"";display:block;flex:none;box-sizing:border-box;width:56px;max-width:100%;height:63px;margin:0 auto 18px;padding:0;border:0;border-radius:8px;background:#fff url("${ADMIN_LOGO_URL}") center/90% auto no-repeat}
  .pro-compact #sec::after{display:none}
}
</style></head>`);
  }
  return markup;
}

