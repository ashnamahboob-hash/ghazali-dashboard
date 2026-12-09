// Use the same canonical logo as the public app; allow only this image path in the dashboard CSP.
const BRAND_ORIGIN = 'https://ghazalikhazana.com/';
export const ADMIN_LOGO_URL = BRAND_ORIGIN + 'ghazali-logo-128-v1.webp';
const ADMIN_LOGIN_LOGO_URL = BRAND_ORIGIN + 'ghazali-logo-256-v1.webp';
const ADMIN_ICON_URL = BRAND_ORIGIN + 'icon-192.png?v=20261208-brand';

export function brandAdminHtml(markup) {
  // Keep SVG and IMG alternatives separate: an IMG must never consume a later SVG.
  markup = markup
    .replace(/(<div id="login">)(?:<svg\b[^>]*>[\s\S]*?<\/svg>|<img\b[^>]*>)/,
      '$1<img src="' + ADMIN_LOGIN_LOGO_URL + '" alt="" width="84" height="94" style="display:block;margin:0 auto 16px;object-fit:contain">')
    .replace(/(<header id="top"><div class="brand">)(?:<svg\b[^>]*>[\s\S]*?<\/svg>|<img\b[^>]*>)/,
      '$1<img src="' + ADMIN_LOGO_URL + '" alt="" width="52" height="58" style="display:block;object-fit:contain;flex:none">')
    .replace(/href="\/?(?:app\/)?(?:icon-64|icon-192|ghazali-logo)\.png(?:\?[^"<>]*)?"/g,
      'href="' + ADMIN_ICON_URL + '"');

  if (!markup.includes('id="gk-admin-branding"')) {
    markup = markup.replace('</head>', `<style id="gk-admin-branding">
:root.pro-dark #login>img:first-child,:root.pro-dark #top .brand>img:first-child{box-sizing:border-box;background-color:#fff;border-radius:8px;padding:4px}
@media(min-width:1101px){
  #sec::before,.pro-compact #sec::before{content:"";display:block;flex:none;box-sizing:border-box;width:56px;max-width:100%;height:63px;margin:0 auto 18px;padding:0;border:0;border-radius:0;background:transparent url("${ADMIN_LOGO_URL}") center/contain no-repeat}
  :root.pro-dark #sec::before,:root.pro-dark.pro-compact #sec::before{background-color:#fff;background-size:85% auto;border-radius:8px}
  .pro-compact #sec::after{display:none}
}
</style></head>`);
  }
  return markup;
}
