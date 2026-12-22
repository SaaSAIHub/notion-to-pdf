import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { supported, safeLink, validateDocument } from '../src/core.js';
import { normalizeSettings, DEFAULT_SETTINGS, SCALE_OPTIONS } from '../src/settings.js';
import { renderDocument } from '../src/render.js';
import { languages, resolveLanguage, languageMode, promotionUrl } from '../src/languages.js';
import { strings } from '../src/i18n.js';

test('Chrome metadata covers every popup locale with a translated name, summary and tooltip', async () => {
  const manifest = JSON.parse(await readFile('public/manifest.json', 'utf8'));
  assert.equal(manifest.default_locale, 'en');
  assert.equal(manifest.name, '__MSG_name__');
  assert.equal(manifest.description, '__MSG_description__');
  assert.equal(manifest.action.default_title, '__MSG_settings__');
  const locales = languages.map(({tag}) => tag.replaceAll('-', '_'));
  assert.deepEqual((await readdir('public/_locales')).sort(), locales.sort());
  const seen = {name: new Set(), description: new Set(), settings: new Set()};
  for (const locale of locales) {
    const messages = JSON.parse(await readFile(`public/_locales/${locale}/messages.json`, 'utf8'));
    for (const [key, values] of Object.entries(seen)) {
      const value = messages[key]?.message;
      assert.ok(typeof value === 'string' && value.trim(), `${locale} missing ${key}`);
      assert.ok(!values.has(value), `${locale} duplicate ${key}`);
      values.add(value);
    }
    assert.ok(messages.name.message.startsWith('Notion to PDF - '), locale);
    assert.ok(messages.name.message.length <= 75, locale);
    assert.ok(messages.description.message.length <= 132, locale);
  }
});

test('all nine locales are complete and browser fallback and external URLs stay bounded',()=>{
  assert.equal(languages.length,9);
  for(const {code} of languages){
    assert.deepEqual(Object.keys(strings[code]).sort(),Object.keys(strings.en).sort());
    for(const text of Object.values(strings[code]))assert.ok(typeof text==='string'&&text.trim());
    const url=new URL(promotionUrl(code));assert.equal(url.origin,'https://pdftranslator.org');
    assert.equal(url.pathname,code==='en'?'/':'/'+code);assert.equal(url.searchParams.get('utm_source'),'notion-to-pdf');
    assert.equal(url.searchParams.get('utm_content'),'popup_footer');
  }
  for(const [input,expected] of [['zh-TW','zh'],['pt_PT','pt-BR'],['ja-JP','ja'],['de-DE','de'],['ar','en'],[undefined,'en']])assert.equal(resolveLanguage(input),expected);
  assert.equal(languageMode('invalid'),'auto');assert.equal(languageMode('zh'),'zh');
  assert.equal(new URL(promotionUrl('https://evil.test')).pathname,'/');
});
test('site boundaries reject impersonation and non-HTTPS schemes', () => {
  for (const url of ['https://www.notion.so/page','https://team.notion.site/page','https://app.notion.com/p/page']) assert.equal(supported(url),true);
  for (const url of ['https://notion.so.evil.test','https://evilnotion.so','https://app.notion.com.evil.test','https://www.notion.com','http://notion.so','javascript:alert(1)','https://notion.so@evil.test']) assert.equal(supported(url),false);
});
test('safe links and persisted settings reject invalid input', () => {
  assert.equal(safeLink('javascript:alert(1)'), '');assert.equal(safeLink('https://example.com/'),'https://example.com/');
  for(const value of [undefined,null,{},'bad',{avoidImageCut:'false',expandToggles:1,printScale:'50'},{printScale:Infinity}])assert.deepEqual(normalizeSettings(value),DEFAULT_SETTINGS);
  for(const printScale of SCALE_OPTIONS)assert.deepEqual(normalizeSettings({avoidImageCut:false,expandToggles:true,printScale}),{avoidImageCut:false,expandToggles:true,printScale});
});
test('renderer treats text as text and blocks active markup and remote images', () => {
  const document = new JSDOM('<article></article>').window.document;
  const container = document.querySelector('article');
  const doc = tree => ({version:1,title:'<img onerror=alert(1)>',blocks:[{id:'a',tree}],warnings:[]});
  renderDocument(doc({tag:'a',href:'javascript:alert(1)',children:[{text:'<script>attack()</script>'}]}),container);
  assert.equal(container.querySelectorAll('script,img').length,0); assert.equal(container.querySelector('a').hasAttribute('href'),false);
  assert.throws(()=>renderDocument(doc({tag:'script',children:[]}),container));
  assert.throws(()=>renderDocument(doc({tag:'img',src:'https://tracker.test/a.png'}),container));
  assert.throws(()=>validateDocument({version:1,blocks:[],warnings:[]}));
});
