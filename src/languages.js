export const languages = [
  {code:'en',tag:'en',name:'English'}, {code:'zh',tag:'zh-CN',name:'简体中文'},
  {code:'ja',tag:'ja',name:'日本語'}, {code:'ko',tag:'ko',name:'한국어'},
  {code:'de',tag:'de',name:'Deutsch'}, {code:'fr',tag:'fr',name:'Français'},
  {code:'es',tag:'es',name:'Español'}, {code:'vi',tag:'vi',name:'Tiếng Việt'},
  {code:'pt-BR',tag:'pt-BR',name:'Português (Brasil)'}
];
export function resolveLanguage(value) {
  const base=String(value||'').replaceAll('_','-').toLowerCase().split('-')[0];
  return languages.find(item=>item.code.toLowerCase().split('-')[0]===base)?.code||'en';
}
export function browserLanguage(){return resolveLanguage(globalThis.chrome?.i18n?.getUILanguage?.()||globalThis.navigator?.language);}
export function languageMode(value){return languages.some(item=>item.code===value)?value:'auto';}
export function promotionUrl(language){
  const path=languages.some(item=>item.code===language)&&language!=='en'?language:'';
  const url=new URL('https://pdftranslator.org/'+path);
  url.search=new URLSearchParams({utm_source:'notion-to-pdf',utm_medium:'extension',utm_campaign:'pdf_translation',utm_content:'popup_footer'}).toString();
  return url.href;
}
