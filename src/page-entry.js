import { capturePage } from './capture.js';
import { LIMITS, supported } from './core.js';
import { renderDocument } from './render.js';
import { language, strings as words } from './i18n.js';
import { browserLanguage } from './languages.js';
import { readSettings } from './settings.js';
import documentStyles from '../public/document.css';
import themeStyles from '../public/theme.css';
import pageStyles from '../public/page-ui.css';
import { createIcon } from './icons.js';

// Isolated content script: no window-message bridge or privileged background commands.
const entryId = 'local-notion-pdf-entry';
const surfaceId = 'local-notion-pdf-print-surface';
const overlayId = 'local-notion-pdf-loading';
let t = words[browserLanguage()];
let host, button, observer, scheduled, active;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function updateButton(text, busy = false) {
  button.replaceChildren(createIcon(busy ? 'loader' : 'download'),document.createTextNode(text));
  button.setAttribute('aria-busy',String(busy));
}

function toolbar() {
  if (!supported(location.href) || !document.querySelector('.notion-page-content')) return null;
  // Prefer the actual action row; the outer header also contains breadcrumbs
  // and is a block container in current Notion, not the horizontal toolbar.
  for (const selector of ['.notion-topbar-action-buttons', '.notion-topbar', '#notion-app header', '#notion-app [role="banner"]']) {
    const target = Array.from(document.querySelectorAll(selector)).find(el => !el.closest('.notion-peek-renderer, [data-testid="peek-renderer"]'));
    if (target) return target;
  }
  return null;
}
function refreshEntry() {
  scheduled = null;
  if (active && active.url !== location.href) active.cancel();
  const target = toolbar();
  if (!target) { host?.remove(); return; }
  if (!host) {
    host = document.createElement('span'); host.id = entryId;
    host.style.cssText = 'display:inline-flex;align-items:center;flex:0 0 auto;margin-inline:8px;';
    const shadow = host.attachShadow({ mode:'open' });
    const style = document.createElement('style');
    style.textContent = themeStyles + pageStyles;
    button = document.createElement('button'); button.type = 'button';
    button.className = 'export-button';updateButton(t.export);button.title = 'Notion to PDF';
    button.addEventListener('click', event => { if (event.isTrusted) void printPage(); });
    shadow.append(style,button);
  }
  if (host.parentElement !== target) target.append(host);
}
function schedule() {
  if (!scheduled) scheduled = setTimeout(refreshEntry,150);
}
function showPanel(title, detail, actions, kind = 'loading') {
  document.getElementById(overlayId)?.remove();
  const overlay = document.createElement('div'); overlay.id = overlayId;
  overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483646;';
  const shadow = overlay.attachShadow({mode:'open'});
  const style = document.createElement('style');
  style.textContent = themeStyles + pageStyles;
  const backdrop = document.createElement('div'); backdrop.className = 'backdrop';
  const panel = document.createElement('section'); panel.className = 'panel'; panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true');
  panel.dataset.kind = kind;
  const icon = document.createElement('div');icon.className = 'panel-icon';icon.append(createIcon(kind==='loading'?'loader':kind));
  const heading = document.createElement('h2'); heading.id='heading'; heading.textContent=title; panel.setAttribute('aria-labelledby','heading');
  const message = document.createElement('p'); message.textContent=detail; message.setAttribute('role','status');
  message.id='panel-detail';panel.setAttribute('aria-describedby',message.id);
  const row = document.createElement('div'); row.className='actions';
  for (const [label,action,primary] of actions) {
    const control=document.createElement('button');control.type='button';control.textContent=label;if(primary)control.className='primary';
    control.addEventListener('click',event=>{if(event.isTrusted)action();});row.append(control);
  }
  panel.append(icon,heading,message,row);backdrop.append(panel);shadow.append(style,backdrop);document.body.append(overlay);
  row.querySelector('button')?.focus();
  return overlay;
}
async function printPage() {
  if (active) return;
  if (!chrome.runtime?.id) { showPanel(t.failed,t.expired,[[t.close,()=>document.getElementById(overlayId)?.remove()]],'error');return; }
  const job = {id:crypto.randomUUID(),url:location.href,cancelled:false};
  const call = (op,extra={}) => capturePage({op,id:job.id,limits:LIMITS,...extra});
  let rejectPending;
  job.cancel = () => {job.cancelled=true;void call('cancel');rejectPending?.(new Error('CANCELLED'));if(job.printing)void clean();};
  const check = () => {if(job.cancelled)throw new Error('CANCELLED');if(location.href!==job.url)throw new Error('PAGE_CHANGED');};
  const clean = async () => {
    const released = await call('release');document.getElementById(surfaceId)?.remove();document.getElementById(overlayId)?.remove();
    window.removeEventListener('afterprint',afterPrint);window.removeEventListener('pagehide',job.cancel);
    if(active===job)active=null;
    button.disabled=false;updateButton(t.export);
    return released?.error === 'TOGGLE_RESTORE_FAILED' ? new Error(released.error) : null;
  };
  const afterPrint = () => {void clean();};
  active=job;button.disabled=true;updateButton(t.loading,true);
  window.addEventListener('pagehide',job.cancel,{once:true});
  showPanel(t.loading,t.preparing,[[t.cancel,job.cancel]]);
  try {
    const settings = await readSettings(); check();
    let state=call('start',{expandToggles:settings.expandToggles});
    while(state.status==='capturing'){await delay(150);check();state=call('poll');}
    if(state.status!=='ready')throw new Error(state.error||'CAPTURE_FAILED');
    let json='';for(let index=0;index<state.chunks;index++){check();json+=call('chunk',{index}).text;}
    const doc=JSON.parse(json);await call('release');check();
    if(doc.warnings.length){
      await new Promise((resolve,reject)=>{rejectPending=reject;showPanel(t.warning,t.missing,[[t.cancel,job.cancel],[t.proceed,resolve,true]],'warning');});
      rejectPending=null;check();showPanel(t.loading,t.preparing,[[t.cancel,job.cancel]]);
    }
    const surface=document.createElement('div');surface.id=surfaceId;
    const style=document.createElement('style');
    // Notion supplies @page margin:20mm 0, which otherwise removes horizontal
    // margins. Supply a readable default while retaining native print controls.
    style.textContent=`#${surfaceId}{display:none!important}@media print{@page{size:auto;margin:15mm}html,body{display:block!important;position:static!important;width:auto!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;margin:0!important;padding:0!important;background:white!important}html> :not(head):not(body),body>*:not(#${surfaceId}){display:none!important}#${surfaceId}{display:flow-root!important}${documentStyles.replaceAll('#document',`#${surfaceId} #document`)}}`;
    const article=document.createElement('article');article.id='document';renderDocument(doc,article);surface.append(style,article);document.body.append(surface);
    style.textContent += `@media print{#${surfaceId} #document{zoom:${settings.printScale / 100}}#${surfaceId} #document img{break-inside:${settings.avoidImageCut?'avoid':'auto'};max-height:${settings.avoidImageCut?'240mm':'none'}}}`;
    // Empty editable rows at the end of a Notion page have no printable
    // content but their block margins can create a completely blank last page.
    while (article.lastElementChild?.classList.contains('block') &&
      !article.lastElementChild.textContent.trim() &&
      !article.lastElementChild.querySelector('img,hr,table,.task')) article.lastElementChild.remove();
    let timer;
    try {await Promise.race([Promise.all([document.fonts.ready,...Array.from(article.querySelectorAll('img')).map(img=>img.decode())]),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('RENDER_TIMEOUT')),15000);})]);}
    finally{clearTimeout(timer);}
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));check();
    document.getElementById(overlayId)?.remove();updateButton(t.printing,true);
    job.printing=true;
    window.addEventListener('afterprint',afterPrint,{once:true});
    window.print();
    // afterprint covers Save and Cancel; neither is reported as a confirmed download.
  } catch(error) {
    error = await clean() || error;
    if(error.message!=='CANCELLED')showPanel(t.failed,error.message==='BUSY'?t.busy:`${t.failed}\n${error.message}`,[[t.close,()=>document.getElementById(overlayId)?.remove()]],'error');
  }
}

if(window.top===window && supported(location.href)){
  void language().then(lang=>{t=words[lang];if(button&&!active)updateButton(t.export);}).catch(()=>{});
  refreshEntry();
  observer=new MutationObserver(records=>{if(records.some(r=>![entryId,overlayId,surfaceId].some(id=>r.target instanceof Element&&r.target.closest('#'+id))))schedule();});
  observer.observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('popstate',schedule);
  chrome.storage.onChanged.addListener((changes,area)=>{
    if(area==='local'&&changes.language)void language().then(lang=>{t=words[lang];if(button&&!active)updateButton(t.export);});
  });
}
