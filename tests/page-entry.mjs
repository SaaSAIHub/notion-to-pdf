import { chromium } from 'playwright';
import { mkdtemp, mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { languages, promotionUrl, resolveLanguage } from '../src/languages.js';
import { strings } from '../src/i18n.js';

const artifacts=resolve('artifacts');await mkdir(artifacts,{recursive:true});
const profile=await mkdtemp(join(tmpdir(),'notion-page-entry-'));
const extension=resolve('dist');
// Load the exact release manifest: this flow must not need fixture host grants.
const context=await chromium.launchPersistentContext(profile,{channel:'chromium',headless:true,locale:'zh-CN',viewport:{width:1280,height:900},args:[`--disable-extensions-except=${extension}`,`--load-extension=${extension}`]});
let extensionId;
const png=(await readFile('tests/fixtures/sample.png')).toString('base64');
const header='<header><div class="notion-topbar" style="height:44px"><div style="display:contents"><div style="display:flex;align-items:center;justify-content:space-between;height:44px"><div>Breadcrumb</div><div class="notion-topbar-action-buttons" style="display:flex;align-items:center;height:44px"><button>Share</button><button>Actions</button><span>Print Notion</span></div></div></div></div></header>';
const body='<h1 class="notion-page-block">页面按钮验收</h1><div class="notion-page-content"><div data-block-id="text" class="notion-text-block">PAGE_PRINT_MARKER 中文内容 <a href="https://example.com/reference">Reference</a></div><div data-block-id="task" class="notion-to_do-block"><div class="notion-list-item-box-left"><input type="checkbox"></div><div>待办 <div class="notion-inline-code-container" style="display:inline">CODE</div> 同行</div><div class="notion-to_do-block" data-block-id="task"></div></div><div data-block-id="image" class="notion-image-block"><img width="120" src="data:image/png;base64,'+png+'"></div></div>';
const fixture=extra=>`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>页面按钮验收 | Notion</title><style>@page{size:auto;margin:20mm 0}html,body{position:relative;height:100%;overflow:hidden}body{margin:0;font:16px Arial}.scroller{height:620px;overflow:auto;padding:28px}</style></head><body><div id="notion-app">${header}<main class="scroller">${extra??body}</main></div></body></html>`;
let html=fixture();
await context.route('https://app.notion.com/**',route=>route.fulfill({contentType:'text/html;charset=utf-8',body:html}));
const page=await context.newPage();const cdp=await context.newCDPSession(page);let worlds=[];
cdp.on('Runtime.executionContextCreated',({context})=>worlds.push(context));
await cdp.send('Runtime.enable');
const results=[];
const errors=[];context.on('page',p=>p.on('pageerror',error=>errors.push(error.message)));
let settingsPage;
async function openSettings(){
  if(!settingsPage||settingsPage.isClosed())settingsPage=await context.newPage();
  await settingsPage.goto(`chrome-extension://${extensionId}/popup.html`);
  await settingsPage.waitForFunction(()=>!document.querySelector('fieldset').disabled);
  return settingsPage;
}
async function settings({avoidImageCut=true,expandToggles=false,printScale=100}={}){
  const p=await openSettings();
  await p.locator('#avoid-image-cut').setChecked(avoidImageCut);
  await p.locator('#expand-toggles').setChecked(expandToggles);
  await p.locator('#print-scale').selectOption(String(printScale));
  await p.waitForFunction(async expected=>{
    const value=(await chrome.storage.local.get('printSettings')).printSettings||{avoidImageCut:true,expandToggles:false,printScale:100};
    return Object.entries(expected).every(([k,v])=>value[k]===v);
  },{avoidImageCut,expandToggles,printScale});
}
async function printReady(){await page.locator('#local-notion-pdf-entry button').click();await page.waitForFunction(()=>document.documentElement.dataset.testNativePrint==='called');}
const toggleBody=`<h1 class="notion-page-block">Toggle fixture</h1><div class="notion-page-content"><div class="notion-toggle-block" data-block-id="outer"><div class="notion-list-item-box-left"><button aria-expanded="false">Outer</button></div><div>Outer heading</div><div class="children" hidden></div></div><div data-block-id="details" class="notion-text-block"><details><summary>Details</summary>DETAILS_MARKER</details><details open><summary>Already open</summary>OPEN_MARKER</details></div></div>`;
async function loadToggles(){
  await load(toggleBody);
  await page.evaluate(()=>{
    const outer=document.querySelector('[data-block-id="outer"]');
    outer.querySelector('button').addEventListener('click',event=>{
      const open=event.currentTarget.getAttribute('aria-expanded')!=='true';event.currentTarget.setAttribute('aria-expanded',String(open));
      const children=outer.querySelector('.children');children.hidden=!open;
      if(open&&!children.childNodes.length)setTimeout(()=>{
        children.innerHTML='<div class="notion-toggle-block" data-block-id="nested"><button aria-expanded="false">Nested</button><div>NESTED_HEADING</div><div class="nested-content" hidden>NESTED_MARKER</div></div><div data-block-id="non-toggle" class="notion-text-block"><button aria-expanded="false">Unrelated menu</button><p>Ordinary nested block</p></div>';
        children.querySelector('button').addEventListener('click',event=>{const open=event.currentTarget.getAttribute('aria-expanded')!=='true';event.currentTarget.setAttribute('aria-expanded',String(open));children.querySelector('.nested-content').hidden=!open;});
      },100);
    });
  });
}
async function load(content=body){
  html=fixture(content);worlds=[];await page.goto('https://app.notion.com/p/test');
  await page.locator('#local-notion-pdf-entry button').waitFor();
  let world;
  for(let n=0;n<40&&!world;n++){
    world=worlds.find(w=>/^[a-p]{32}$/.test(w.name)||w.origin.startsWith('chrome-extension://'));
    if(!world)await new Promise(r=>setTimeout(r,50));
  }
  assert.ok(world,JSON.stringify(worlds));
  extensionId=/^[a-p]{32}$/.test(world.name)?world.name:new URL(world.origin).host;
  // Native print UI is unavailable headlessly. Intercept only window.print in
  // this disposable extension world; all capture/render code is release code.
  await cdp.send('Runtime.evaluate',{contextId:world.id,expression:"window.print = () => {document.documentElement.dataset.testNativePrint = 'called';};"});
}
async function check(name,fn){try{await fn();results.push({name,status:'passed'});console.log('PASS '+name);}catch(error){results.push({name,status:'failed',error:error.message});throw error;}}
async function finish(){await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.locator('#local-notion-pdf-print-surface').waitFor({state:'detached'});}
try {
  await check('release content script adds one button and survives toolbar replacement',async()=>{
    await load();assert.equal(await page.locator('#local-notion-pdf-entry button').textContent(),'导出 PDF');
    const position=await page.locator('#local-notion-pdf-entry').boundingBox();
    assert.ok(position.x>1100 && position.y<44 && position.y+position.height<=44,JSON.stringify(position));
    assert.equal(await page.locator('.notion-topbar-action-buttons > #local-notion-pdf-entry').count(),1);
    await page.screenshot({path:join(artifacts,'page-button.png')});
    await page.evaluate(header=>{document.querySelector('header').outerHTML=header;},header);
    await page.locator('header #local-notion-pdf-entry button').waitFor();assert.equal(await page.locator('#local-notion-pdf-entry').count(),1);
    await page.evaluate(()=>document.querySelector('main').replaceChildren());
    await page.locator('#local-notion-pdf-entry').waitFor({state:'detached'});
    await page.evaluate(body=>{history.pushState({},'', '/p/next');document.querySelector('main').innerHTML=body;},body);
    await page.locator('#local-notion-pdf-entry button').waitFor();
  });
  await check('same-page loading leads to native print without opening a workspace',async()=>{
    await load();const pages=context.pages().length;const original=await page.locator('.notion-page-content').innerHTML();
    await page.locator('#local-notion-pdf-entry button').click();
    await page.getByRole('heading',{name:'加载中…',exact:true}).waitFor();
    await page.screenshot({path:join(artifacts,'page-loading.png')});
    await page.waitForFunction(()=>document.documentElement.dataset.testNativePrint==='called');
    assert.equal(context.pages().length,pages);assert.equal(await page.locator('#local-notion-pdf-loading').count(),0);
    assert.equal(await page.locator('#local-notion-pdf-entry button').isDisabled(),true);
    // Playwright's screenshot caret handling may leave an empty style attribute.
    assert.ok((await page.locator('.notion-page-content').innerHTML()).replaceAll(' style=""','')===original.replaceAll(' style=""',''),'Source content changed');
    const file=join(artifacts,'page-button-print.pdf');
    await page.pdf({path:file,format:'A4',margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'},printBackground:true});
    const pdf=await getDocument({data:new Uint8Array(await readFile(file)),useSystemFonts:true}).promise;
    let text='';for(let i=1;i<=pdf.numPages;i++)text+=(await(await pdf.getPage(i)).getTextContent()).items.map(x=>x.str).join(' ');
    assert.match(text,/PAGE_PRINT_MARKER/);assert.match(text,/中文内容/);assert.doesNotMatch(text,/Share|Actions|导出 PDF|加载中/);assert.equal((text.match(/☐/g)||[]).length,1);
    const first=await pdf.getPage(1);assert.ok((await first.getOperatorList()).fnArray.includes(OPS.paintImageXObject));assert.ok((await first.getAnnotations()).some(a=>a.url==='https://example.com/reference'));
    await pdf.destroy();await finish();assert.equal(await page.locator('#local-notion-pdf-entry button').isEnabled(),true);
  });
  await check('Notion print styles and trailing empty rows do not remove margins or add blank pages',async()=>{
    const emptyRows=Array.from({length:100},(_,i)=>`<div data-block-id="empty-${i}" class="notion-text-block"><div contenteditable="true"><br></div></div>`).join('');
    await load(body+emptyRows);
    // Keep empty editor rows inside the captured page, as in a real document.
    await page.evaluate(()=>{
      document.querySelectorAll('[data-block-id^="empty-"]').forEach(el=>document.querySelector('.notion-page-content').append(el));
      const foreign=document.createElement('div');foreign.textContent='FOREIGN_ROOT_OVERLAY';foreign.style.height='2000px';document.documentElement.append(foreign);
    });
    await page.locator('#local-notion-pdf-entry button').click();await page.waitForFunction(()=>document.documentElement.dataset.testNativePrint==='called');
    assert.ok((await page.locator('#document > .block').last().textContent()).trim() || await page.locator('#document > .block').last().locator('img,hr,table,.task').count());
    const file=join(artifacts,'page-native-layout.pdf');await page.pdf({path:file,format:'A4',printBackground:true});
    const pdf=await getDocument({data:new Uint8Array(await readFile(file)),useSystemFonts:true}).promise;
    assert.equal(pdf.numPages,1,'Unexpected blank final page');
    const items=(await(await pdf.getPage(1)).getTextContent()).items.filter(x=>x.str.trim());
    assert.doesNotMatch(items.map(x=>x.str).join(' '),/FOREIGN_ROOT_OVERLAY/);
    assert.ok(items.every(x=>x.transform[4]>=40),'Source @page removed horizontal margins');
    await pdf.destroy();await finish();
  });
  await check('synthetic page clicks cannot start printing',async()=>{
    await load();await page.evaluate(()=>document.querySelector('#local-notion-pdf-entry').shadowRoot.querySelector('button').click());
    assert.equal(await page.locator('#local-notion-pdf-loading').count(),0);assert.equal(await page.locator('#local-notion-pdf-print-surface').count(),0);
  });
  await check('loading cancellation restores source and allows retry',async()=>{
    await load();await page.locator('#local-notion-pdf-entry button').click();await page.getByRole('button',{name:'取消',exact:true}).click();
    await page.locator('#local-notion-pdf-loading').waitFor({state:'detached'});assert.equal(await page.locator('#local-notion-pdf-entry button').isEnabled(),true);
    assert.equal(await page.locator('#local-notion-pdf-print-surface').count(),0);
    await page.locator('#local-notion-pdf-entry button').click();await page.waitForFunction(()=>document.documentElement.dataset.testNativePrint==='called');await finish();
  });
  await check('missing content requires review before native print',async()=>{
    await load(body.replace('PAGE_PRINT_MARKER','<details><summary>Folded</summary>HIDDEN_CONTENT</details> PAGE_PRINT_MARKER'));
    await page.locator('#local-notion-pdf-entry button').click();await page.getByRole('heading',{name:'部分内容可能未包含'}).waitFor();
    assert.equal(await page.locator('#local-notion-pdf-print-surface').count(),0);
    await page.getByRole('button',{name:'继续打印'}).click();await page.waitForFunction(()=>document.documentElement.dataset.testNativePrint==='called');
    assert.doesNotMatch(await page.locator('#local-notion-pdf-print-surface').textContent(),/HIDDEN_CONTENT/);await finish();
  });
  await check('SPA navigation cancels preparation and cleans print content',async()=>{
    await load();await page.locator('#local-notion-pdf-entry button').click();
    await page.evaluate(()=>{history.pushState({},'', '/p/changed');document.querySelector('h1').textContent='Changed page';});
    await page.waitForFunction(()=>!document.querySelector('#local-notion-pdf-entry').shadowRoot.querySelector('button').disabled);
    assert.equal(await page.locator('#local-notion-pdf-print-surface').count(),0);assert.equal(await page.evaluate(()=>document.documentElement.dataset.testNativePrint),undefined);
  });
  await check('Chromium resolves extension metadata from the packaged language resources',async()=>{
    const p=await openSettings();
    const metadata=await p.evaluate(()=>{
      const {name,description,action}=chrome.runtime.getManifest();
      return {name,description,settings:action.default_title};
    });
    const catalogs=await Promise.all(languages.map(async ({tag})=>{
      const path=join('dist','_locales',tag.replaceAll('-','_'),'messages.json');
      return JSON.parse(await readFile(path,'utf8'));
    }));
    assert.ok(catalogs.some(catalog=>Object.entries(metadata).every(([key,value])=>catalog[key].message===value)),JSON.stringify(metadata));
  });
  await check('release removes workspace, background worker and privileged export permissions',async()=>{
    const manifest=JSON.parse(await readFile('dist/manifest.json'));
    assert.deepEqual(manifest.permissions,['storage']);assert.equal(manifest.background,undefined);assert.equal(manifest.host_permissions,undefined);
    const files=await readdir('dist');for(const name of ['workspace.html','workspace.js','background.js','print.css'])assert.ok(!files.includes(name));
    for(const name of ['popup.js','page-entry.js'])assert.doesNotMatch(await readFile(join('dist',name),'utf8'),/chrome\.(debugger|downloads|scripting)|chrome\.tabs\.create/);
  });
  await check('popup keeps its intrinsic width during narrow startup and all locales remain readable',async()=>{
    const p=await openSettings();await p.setViewportSize({width:150,height:600});
    const initial=await p.evaluate(()=>({root:document.documentElement.getBoundingClientRect().width,body:document.body.getBoundingClientRect().width,copy:document.querySelector('.setting-copy').getBoundingClientRect().width}));
    assert.equal(initial.root,340,JSON.stringify(initial));assert.equal(initial.body,340,JSON.stringify(initial));assert.ok(initial.copy>=120,JSON.stringify(initial));
    await p.setViewportSize({width:340,height:600});
    for(const scheme of ['light','dark']){
      await p.emulateMedia({colorScheme:scheme});
      for(const {code} of languages){
        await p.locator('#language').selectOption(code);await p.getByText(strings[code].saved,{exact:true}).waitFor();
        const geometry=await p.evaluate(()=>{
          const rect=selector=>document.querySelector(selector).getBoundingClientRect();
          return {width:document.documentElement.scrollWidth,titleHeight:rect('h1').height,languageHeight:rect('.language-row').height,
            copyWidths:[...document.querySelectorAll('.setting-copy')].map(el=>el.getBoundingClientRect().width),
            rowHeights:[...document.querySelectorAll('.setting')].map(el=>el.getBoundingClientRect().height),
            overflow:[...document.querySelectorAll('.setting-copy,.language-row label,.hint p,.promo-copy,.help')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className)};
        });
        assert.ok(geometry.width<=340,code+JSON.stringify(geometry));assert.ok(geometry.titleHeight<30,code+JSON.stringify(geometry));
        assert.ok(geometry.languageHeight<65,code+JSON.stringify(geometry));assert.ok(geometry.copyWidths.every(w=>w>=120),code+JSON.stringify(geometry));
        assert.ok(geometry.rowHeights.every(h=>h<160),code+JSON.stringify(geometry));assert.deepEqual(geometry.overflow,[],code);
        await p.locator('body').screenshot({path:join(artifacts,`layout-${code}-${scheme}.png`)});
        await p.locator('summary').click();await p.locator('#promo').scrollIntoViewIfNeeded();
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=340),true,'Expanded help: '+code);
        await p.locator('summary').click();
      }
    }
    await p.emulateMedia({colorScheme:'light'});await p.locator('#language').selectOption('zh');await p.getByText(strings.zh.saved,{exact:true}).waitFor();
  });
  await check('settings popup defaults, persistence, language and help work without capture action',async()=>{
    const p=await openSettings();await p.setViewportSize({width:340,height:430});
    assert.equal(await p.locator('#avoid-image-cut').isChecked(),true);assert.equal(await p.locator('#expand-toggles').isChecked(),false);
    assert.deepEqual(await p.locator('#print-scale option').allTextContents(),['100%','95%','90%','85%','80%','75%','70%','60%','50%']);
    assert.equal(await p.locator('#start').count(),0);assert.doesNotMatch(await p.locator('body').innerText(),/P0|捕获当前|技术样机/);
    await p.locator('body').screenshot({path:join(artifacts,'settings-popup-zh.png')});
    await settings({avoidImageCut:false,expandToggles:true,printScale:75});await p.close();await openSettings();
    assert.equal(await settingsPage.locator('#avoid-image-cut').isChecked(),false);assert.equal(await settingsPage.locator('#expand-toggles').isChecked(),true);assert.equal(await settingsPage.locator('#print-scale').inputValue(),'75');
    await settingsPage.locator('#language').selectOption('en');await settingsPage.getByText('Settings saved',{exact:true}).waitFor();
    await settingsPage.locator('body').screenshot({path:join(artifacts,'settings-popup-en.png')});
    await settingsPage.locator('summary').click();await settingsPage.getByText(/This scale adjusts/).waitFor();
    await settingsPage.locator('#language').selectOption('zh');await settingsPage.getByText('设置已保存',{exact:true}).waitFor();
    await settings();
  });
  await check('nine languages and browser mode update popup, page button, warnings and localized footer links',async()=>{
    await load();const p=await openSettings();await p.setViewportSize({width:340,height:620});
    assert.deepEqual(await p.locator('#language option').evaluateAll(els=>els.map(el=>el.value)),['auto',...languages.map(x=>x.code)]);
    for(const {code,tag} of languages){
      await p.locator('#language').selectOption(code);await p.getByText(strings[code].saved,{exact:true}).waitFor();
      assert.equal(await p.locator('html').getAttribute('lang'),tag);
      assert.equal(await p.locator('legend').textContent(),strings[code].options);
      assert.equal(await p.locator('#promo').getAttribute('href'),promotionUrl(code));
      assert.equal(await p.locator('#promo strong span').first().textContent(),strings[code].promoAction);
      assert.equal(await p.locator('#promo').getAttribute('target'),'_blank');
      assert.match(await p.locator('#promo').getAttribute('rel'),/noopener/);assert.match(await p.locator('#promo').getAttribute('rel'),/noreferrer/);
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=340),true,'Horizontal overflow: '+code);
      await page.getByRole('button',{name:strings[code].export,exact:true}).waitFor();
      await p.locator('body').screenshot({path:join(artifacts,`popup-${code}.png`)});
    }
    // Exercise the external navigation through a local route: no document data
    // is sent and the test does not rely on the external service being online.
    await context.route('https://pdftranslator.org/**',route=>route.fulfill({contentType:'text/html',body:'<h1>External link fixture</h1>'}));
    const opened=context.waitForEvent('page');await p.locator('#promo').click();const external=await opened;
    await external.waitForURL(promotionUrl('pt-BR'));assert.equal(await external.evaluate(()=>window.opener===null),true);await external.close();
    await p.reload();await p.waitForFunction(()=>!document.querySelector('fieldset').disabled);assert.equal(await p.locator('#language').inputValue(),'pt-BR');
    await load(body.replace('PAGE_PRINT_MARKER','<details><summary>Folded</summary>HIDDEN</details> PAGE_PRINT_MARKER'));
    await page.getByRole('button',{name:strings['pt-BR'].export,exact:true}).click();
    await page.getByRole('heading',{name:strings['pt-BR'].loading,exact:true}).waitFor();
    await page.getByRole('heading',{name:strings['pt-BR'].warning,exact:true}).waitFor();
    await page.getByRole('button',{name:strings['pt-BR'].cancel,exact:true}).click();await page.locator('#local-notion-pdf-loading').waitFor({state:'detached'});
    const browserCode=resolveLanguage(await p.evaluate(()=>chrome.i18n.getUILanguage()||navigator.language));
    await p.locator('#language').selectOption('auto');await p.getByText(strings[browserCode].saved,{exact:true}).waitFor();
    assert.equal(await p.locator('#language').inputValue(),'auto');assert.equal(await p.locator('#promo').getAttribute('href'),promotionUrl(browserCode));
    await p.reload();await p.waitForFunction(()=>!document.querySelector('fieldset').disabled);assert.equal(await p.locator('#language').inputValue(),'auto');
    await p.locator('#language').selectOption('zh');await p.getByText(strings.zh.saved,{exact:true}).waitFor();
  });
  await check('print scale changes actual PDF text size and image option changes print rules',async()=>{
    const sizes=[];
    for(const printScale of [100,50]){
      await settings({printScale,avoidImageCut:printScale===100});await load();await printReady();
      await page.emulateMedia({media:'print'});
      assert.equal(await page.locator('#document img').evaluate(el=>getComputedStyle(el).breakInside),printScale===100?'avoid':'auto');
      const file=join(artifacts,`settings-scale-${printScale}.pdf`);await page.pdf({path:file,format:'A4'});
      const pdf=await getDocument({data:new Uint8Array(await readFile(file)),useSystemFonts:true}).promise;
      const items=(await(await pdf.getPage(1)).getTextContent()).items;
      sizes.push(items.find(x=>x.str.includes('PAGE_PRINT_MARKER')).transform[0]);await pdf.destroy();
      await page.emulateMedia({media:null});await finish();
    }
    assert.ok(Math.abs(sizes[1]/sizes[0]-.5)<.02,JSON.stringify(sizes));await settings();
  });
  await check('automatic expansion captures lazy nested toggles and restores original disclosure states',async()=>{
    await settings({expandToggles:true});await loadToggles();await printReady();
    const text=await page.locator('#document').textContent();assert.match(text,/NESTED_MARKER/);assert.match(text,/DETAILS_MARKER/);assert.match(text,/OPEN_MARKER/);
    assert.equal(await page.locator('[data-block-id="outer"] button').first().getAttribute('aria-expanded'),'false');
    assert.equal(await page.locator('[data-block-id="nested"] button').getAttribute('aria-expanded'),'false');
    assert.equal(await page.locator('[data-block-id="non-toggle"] button').getAttribute('aria-expanded'),'false');
    assert.deepEqual(await page.locator('.notion-page-content details').evaluateAll(els=>els.map(el=>el.open)),[false,true]);
    await finish();await settings();
  });
  await check('cancelling expansion restores controls before a new export is allowed',async()=>{
    await settings({expandToggles:true});await loadToggles();await page.locator('#local-notion-pdf-entry button').click();
    await page.locator('[data-block-id="outer"] button[aria-expanded="true"]').first().waitFor();
    await page.getByRole('button',{name:'取消',exact:true}).click();
    await page.waitForFunction(()=>!document.querySelector('#local-notion-pdf-entry').shadowRoot.querySelector('button').disabled);
    assert.equal(await page.locator('[data-block-id="outer"] button').first().getAttribute('aria-expanded'),'false');
    assert.equal(await page.locator('#local-notion-pdf-print-surface').count(),0);
    await printReady();await finish();await settings();
  });
  await check('capture failure restores expanded toggles and does not print truncated documents',async()=>{
    await settings({expandToggles:true});await loadToggles();
    await page.evaluate(()=>{const root=document.querySelector('.notion-page-content');for(let i=0;i<1001;i++){const el=document.createElement('div');el.dataset.blockId='limit-'+i;el.textContent='X';el.style.display='inline';root.append(el);}});
    await page.locator('#local-notion-pdf-entry button').click();await page.getByText(/BLOCK_LIMIT/).waitFor();
    assert.equal(await page.locator('[data-block-id="outer"] button').first().getAttribute('aria-expanded'),'false');
    assert.equal(await page.locator('#local-notion-pdf-print-surface').count(),0);await settings();
  });
  await check('failed restoration is reported even when the user cancels',async()=>{
    await settings({expandToggles:true});await load(toggleBody);
    await page.evaluate(()=>document.querySelector('[data-block-id="outer"] button').addEventListener('click',event=>event.currentTarget.setAttribute('aria-expanded','true')));
    await page.locator('#local-notion-pdf-entry button').click();await page.locator('[data-block-id="outer"] button[aria-expanded="true"]').waitFor();
    await page.getByRole('button',{name:'取消',exact:true}).click();await page.getByText(/TOGGLE_RESTORE_FAILED/).waitFor();
    assert.equal(await page.locator('#local-notion-pdf-entry button').isEnabled(),true);assert.equal(await page.locator('#local-notion-pdf-print-surface').count(),0);await settings();
  });
  await check('long documents and appended lazy blocks survive native print preparation',async()=>{
    const blocks=Array.from({length:80},(_,i)=>`<div data-block-id="row-${i}" class="notion-text-block"><p>ROW_${i} Printable milestone and supporting project details.</p></div>`).join('');
    await load(`<h1 class="notion-page-block">Long page</h1><div class="notion-page-content">${blocks}</div>`);
    await page.evaluate(()=>document.querySelector('.scroller').addEventListener('scroll',()=>{if(!document.querySelector('[data-block-id="lazy"]')){const el=document.createElement('div');el.dataset.blockId='lazy';el.textContent='LAZY_END_MARKER';document.querySelector('.notion-page-content').append(el);}},{once:true}));
    await printReady();const file=join(artifacts,'native-long-page.pdf');await page.pdf({path:file,format:'A4'});
    const pdf=await getDocument({data:new Uint8Array(await readFile(file)),useSystemFonts:true}).promise;assert.ok(pdf.numPages>1);
    let text='';for(let i=1;i<=pdf.numPages;i++)text+=(await(await pdf.getPage(i)).getTextContent()).items.map(x=>x.str).join(' ');
    for(let i=0;i<80;i++)assert.match(text,new RegExp(`ROW_${i}\\b`));assert.match(text,/LAZY_END_MARKER/);await pdf.destroy();await finish();
  });
  await check('same-page edits during capture stop export',async()=>{
    const blocks=Array.from({length:60},(_,i)=>`<div data-block-id="edit-${i}" class="notion-text-block"><p>Original ${i}</p></div>`).join('');
    await load(`<h1 class="notion-page-block">Edit fixture</h1><div class="notion-page-content">${blocks}</div>`);await page.locator('#local-notion-pdf-entry button').click();
    await page.waitForFunction(()=>document.querySelector('.scroller').scrollTop>0);
    await page.locator('[data-block-id="edit-0"]').evaluate(el=>el.textContent='Changed');await page.getByText(/CONTENT_CHANGED/).waitFor();
    assert.equal(await page.locator('#local-notion-pdf-print-surface').count(),0);
  });
  await check('active side peek is refused but empty and hidden peek containers are harmless',async()=>{
    for(const peek of ['<div class="notion-peek-renderer" style="height:400px"></div>','<div class="notion-peek-renderer" hidden><div class="notion-page-content">HIDDEN_PEEK</div></div>']){
      await load(body+peek);await printReady();assert.doesNotMatch(await page.locator('#document').textContent(),/HIDDEN_PEEK/);await finish();
    }
    await load(body+'<div class="notion-peek-renderer"><div class="notion-page-content">Visible peek</div></div>');
    await page.locator('#local-notion-pdf-entry button').click();await page.getByText(/SIDE_PEEK_UNSUPPORTED/).waitFor();
  });
  assert.deepEqual(errors,[]);
} finally {
  await writeFile(join(artifacts,'page-entry-results.json'),JSON.stringify({results,pageErrors:errors,releaseManifestUnmodified:true,nativeDialogIntercepted:true},null,2));
  await context.close();
}
