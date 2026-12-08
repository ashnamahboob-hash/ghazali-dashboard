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
@media(min-width:1101px){
  #sec::before,.pro-compact #sec::before{content:"";display:block;flex:none;box-sizing:border-box;width:56px;max-width:100%;height:63px;margin:0 auto 18px;padding:0;border:0;background:url("${ADMIN_LOGO_URL}") center/contain no-repeat}
  .pro-compact #sec::after{display:none}
}
</style></head>`);
  }
  return markup;
}

