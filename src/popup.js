import { readLanguageMode, localize, strings } from './i18n.js';
import { languages, browserLanguage, promotionUrl } from './languages.js';
import { readSettings, SCALE_OPTIONS } from './settings.js';
import { createIcon } from './icons.js';
for (const slot of document.querySelectorAll('[data-icon]')) slot.replaceChildren(createIcon(slot.dataset.icon));
const languageSelect=document.querySelector('#language'), avoid=document.querySelector('#avoid-image-cut'), expand=document.querySelector('#expand-toggles'), scale=document.querySelector('#print-scale'), status=document.querySelector('#status');
let mode='auto',lang=browserLanguage(), queue=Promise.resolve(), revision=0;
languageSelect.replaceChildren(new Option(strings[lang].auto,'auto'));
for(const item of languages)languageSelect.add(new Option(item.name,item.code));
for(const value of SCALE_OPTIONS)scale.add(new Option(value+'%',String(value)));
document.querySelector('#version').textContent='v'+chrome.runtime.getManifest().version;
function translate(){
  localize(lang);languageSelect.value=mode;
  languageSelect.options[0].textContent=strings[lang].auto;
  languageSelect.setAttribute('aria-label',strings[lang].chooseLanguage);
  document.querySelector('#promo').href=promotionUrl(lang);
}
translate();
try{
  const [savedMode,settings]=await Promise.all([readLanguageMode(),readSettings()]);
  mode=savedMode;lang=mode==='auto'?browserLanguage():mode;translate();avoid.checked=settings.avoidImageCut;expand.checked=settings.expandToggles;scale.value=String(settings.printScale);
  document.querySelector('fieldset').disabled=false;languageSelect.disabled=false;
  showStatus('saved','saved');
}catch{showStatus('loadFailed','error');}
function showStatus(key,state) {
  status.textContent=strings[lang][key];
  status.parentElement.dataset.state=state;
  document.querySelector('.status-icon').replaceChildren(createIcon(state==='error'?'error':state==='saving'?'loader':'check'));
}
function save(values){
  const current=++revision;showStatus('saving','saving');
  queue=queue.then(()=>chrome.storage.local.set(values)).then(()=>{if(current===revision)showStatus('saved','saved');}).catch(()=>{if(current===revision)showStatus('saveFailed','error');});
}
languageSelect.addEventListener('change',()=>{mode=languageSelect.value;lang=mode==='auto'?browserLanguage():mode;translate();save({language:mode});});
for(const control of [avoid,expand,scale])control.addEventListener('change',()=>save({printSettings:{avoidImageCut:avoid.checked,expandToggles:expand.checked,printScale:Number(scale.value)}}));
