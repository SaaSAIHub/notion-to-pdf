import { createToggleSession, isNotionDisclosure } from './toggles.js';
// Runs entirely in Chrome's isolated content-script world. No page scripts or private APIs.
export function capturePage(request) {
  const key = '__notionPdfPagePrint';
  const previous = globalThis[key];
  if (request.op !== 'start') {
    if (!previous || previous.id !== request.id) return { status: 'failed', error: 'CAPTURE_LOST' };
    if (request.op === 'cancel' || request.op === 'release') {
      previous.controller.abort();
      return previous.done.then(() => {
        if (request.op === 'release' && globalThis[key] === previous) delete globalThis[key];
        const error = previous.error === 'TOGGLE_RESTORE_FAILED' ? previous.error : undefined;
        return { ok: !error, error };
      });
    }
    if (request.op === 'chunk') {
      if (previous.status !== 'ready' || !Number.isInteger(request.index) || request.index < 0 || request.index >= previous.chunks) throw new Error('INVALID_CHUNK');
      return { index: request.index, text: previous.json.slice(request.index * previous.chunkSize, (request.index + 1) * previous.chunkSize) };
    }
    return { status: previous.status, error: previous.error, count: previous.count, chunks: previous.chunks };
  }
  if (previous?.status === 'capturing') return { status: 'failed', error: 'BUSY' };
  const limits = request.limits;
  const state = { id: request.id, status: 'capturing', count: 0, controller: new AbortController(), chunkSize: limits.chunkChars };
  globalThis[key] = state;
  const signal = state.controller.signal;
  const startUrl = location.href;
  const root = document.querySelector('.notion-page-content');
  const titleNode = document.querySelector('.notion-page-block [contenteditable], .notion-page-block, h1');
  const title = (titleNode?.textContent || document.title || 'Notion page').trim().slice(0, 500);
  const warnings = [];
  let imageCount = 0, imageBytes = 0;
  const seen = new Map();
  const imageCache = new Map();
  let expired = false;
  const timeout = setTimeout(() => { expired = true; state.controller.abort(); }, limits.captureMs);
  let scrollTarget = root;
  while (scrollTarget && !(scrollTarget.scrollHeight > scrollTarget.clientHeight + 10 && /auto|scroll/.test(getComputedStyle(scrollTarget).overflowY))) scrollTarget = scrollTarget.parentElement;
  scrollTarget ||= document.scrollingElement;
  const originalScroll = scrollTarget?.scrollTop || 0;
  let userIntervened = false;
  const userScroll = event => { if (event.isTrusted) userIntervened = true; };
  window.addEventListener('wheel', userScroll, true);
  window.addEventListener('touchstart', userScroll, true);
  function check() { if (expired) throw new Error('CAPTURE_TIMEOUT'); if (signal.aborted) throw new Error('CANCELLED'); if (location.href !== startUrl) throw new Error('PAGE_CHANGED'); }
  const toggles = root && request.expandToggles ? createToggleSession(root, { check, limit: limits.blocks }) : null;
  function hasActivePeek() {
    // Notion keeps an empty, full-height renderer mounted even on a normal main page.
    // Only a visible renderer containing a document is an unsupported open peek.
    return Array.from(document.querySelectorAll('.notion-peek-renderer, [data-testid="peek-renderer"]')).some(peek => {
      if (!peek.querySelector('.notion-page-content, .notion-page-block, [data-block-id]')) return false;
      const rect = peek.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && getComputedStyle(peek).visibility !== 'hidden';
    });
  }
  function warn(code, detail = '') { if (!warnings.some(w => w.code === code && w.detail === detail)) warnings.push({ code, detail: detail.slice(0, 180) }); }
  const textSignature = el => (el.textContent || '').replace(/\s+/g, ' ').trim() + JSON.stringify(Array.from(el.querySelectorAll('img')).map(img => img.getAttribute('src')));
  const nodesNow = () => Array.from(root.querySelectorAll('[data-block-id]')).filter(el => { const parent = el.parentElement?.closest('[data-block-id]'); return !parent || !root.contains(parent); });
  function verify() {
    check();
    if (hasActivePeek()) throw new Error('SIDE_PEEK_UNSUPPORTED');
    if ((titleNode?.textContent || document.title || 'Notion page').trim().slice(0, 500) !== title) throw new Error('CONTENT_CHANGED');
    let last = -1;
    for (const el of nodesNow()) {
      const old = seen.get(el.getAttribute('data-block-id'));
      if (old) { if (old.signature !== textSignature(el)) throw new Error('CONTENT_CHANGED'); if (old.order < last) throw new Error('CONTENT_CHANGED'); last = old.order; }
    }
  }
  async function readImage(el) {
    const source = el.currentSrc || el.src;
    if (imageCache.has(source)) return imageCache.get(source);
    if (++imageCount > limits.images) { warn('IMAGE_LIMIT'); return null; }
    const controller = new AbortController();
    const abort = () => controller.abort();
    signal.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(abort, limits.imageMs);
    try {
      const url = new URL(source, location.href);
      if (!['https:', 'blob:', 'data:'].includes(url.protocol)) throw new Error('IMAGE_SCHEME');
      const response = await fetch(url.href, { signal: controller.signal, credentials: url.origin === location.origin ? 'same-origin' : 'omit' });
      if (!response.ok) throw new Error('IMAGE_HTTP');
      const type = response.headers.get('content-type')?.split(';')[0];
      if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(type)) throw new Error('IMAGE_TYPE');
      const reader = response.body.getReader(); const chunks = []; let size = 0;
      while (true) { const next = await reader.read(); if (next.done) break; size += next.value.length; if (size > limits.imageBytes || imageBytes + size > limits.totalImageBytes) { await reader.cancel(); throw new Error('IMAGE_SIZE'); } chunks.push(next.value); }
      imageBytes += size;
      const blob = new Blob(chunks, { type });
      const bitmap = await createImageBitmap(blob); bitmap.close();
      const data = await new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = reject; r.readAsDataURL(blob); });
      imageCache.set(source, data); return data;
    } catch { check(); warn('IMAGE_UNAVAILABLE', el.alt || 'Image'); imageCache.set(source, null); return null; }
    finally { clearTimeout(timer); signal.removeEventListener('abort', abort); }
  }
  async function convert(node, depth = 0) {
    check();
    if (depth > 60) throw new Error('DOCUMENT_DEPTH');
    if (node.nodeType === 3) return { text: node.textContent };
    if (node.nodeType !== 1) return null;
    const name = node.tagName.toLowerCase();
    const blockId = node.getAttribute('data-block-id');
    // Notion repeats the task's block ID on an empty child placeholder.
    if (blockId && !node.hasChildNodes() && node.parentElement?.closest('[data-block-id]')?.getAttribute('data-block-id') === blockId) return null;
    if (node.classList.contains('notion-emoji') && node.getAttribute('alt')) return { text: node.getAttribute('alt') };
    if (['script', 'style', 'button', 'input', 'textarea', 'select', 'noscript'].includes(name)) return null;
    if (node.hidden || node.getAttribute('aria-hidden') === 'true' || getComputedStyle(node).display === 'none' || getComputedStyle(node).visibility === 'hidden' || node.getAttribute('role') === 'button' || node.classList.contains('notion-list-item-box-left')) return null;
    if (['iframe', 'video', 'audio', 'canvas', 'svg', 'object', 'embed'].includes(name)) { warn('EMBED_UNSUPPORTED', node.getAttribute('title') || name); return { tag: 'p', children: [{ text: `[${name}: not included / 未包含]` }] }; }
    if (name === 'img') { const data = await readImage(node); return data ? { tag: 'img', src: data, width: Math.min(2000, Math.max(1, Math.round(node.getBoundingClientRect().width))), alt: (node.alt || '').slice(0, 300) } : { tag: 'p', children: [{ text: `[Image not included / 图片未包含: ${(node.alt || '').slice(0, 100)}]` }] }; }
    const cls = typeof node.className === 'string' ? node.className : '';
    const blockType = cls.match(/(?:^|\s)notion-([\w]+)-block(?:\s|$)/)?.[1];
    if (blockType && !['text','to_do','toggle','bulleted_list','numbered_list','header','header_2','header_3','quote','code','table','table_row','column_list','column','callout','divider','image'].includes(blockType)) warn('BLOCK_UNSUPPORTED', blockType);
    if (['toggle','header','header_2','header_3'].includes(blockType) && Array.from(node.querySelectorAll('[aria-expanded="false"]')).some(control => isNotionDisclosure(control, node))) warn('COLLAPSED_CONTENT');
    if (name === 'details' && !node.open) { warn('COLLAPSED_CONTENT'); const summary = node.querySelector('summary'); return { tag: 'p', children: [{ text: summary?.textContent || 'Collapsed / 折叠内容' }] }; }
    let tag = ['p','div','span','h1','h2','h3','h4','h5','h6','ul','ol','li','blockquote','pre','code','strong','b','em','i','u','s','del','a','br','hr','table','thead','tbody','tr','td','th','sup','sub'].includes(name) ? name : 'div';
    if (tag === 'span' && (node.style.fontWeight === 'bold' || Number(node.style.fontWeight) >= 600)) tag = 'strong';
    if (tag === 'span' && node.style.fontStyle === 'italic') tag = 'em';
    if (tag === 'span' && node.style.textDecoration.includes('line-through')) tag = 's';
    if (tag === 'span' && node.style.textDecoration.includes('underline')) tag = 'u';
    if (node.classList.contains('notion-inline-code-container')) tag = 'code';
    const heading = cls.match(/notion-header(?:_(\d))?-block/);
    if (heading) tag = heading[1] === '3' ? 'h3' : heading[1] === '2' ? 'h2' : 'h1';
    if (/notion-quote-block/.test(cls)) tag = 'blockquote';
    if (/notion-code-block/.test(cls)) tag = 'pre';
    if (/notion-bulleted_list-block/.test(cls)) tag = 'li';
    if (/notion-numbered_list-block/.test(cls)) tag = 'li';
    if (/notion-table_row-block/.test(cls)) tag = 'tr';
    if (/notion-table-block/.test(cls)) tag = 'table';
    if (node.getAttribute('role') === 'cell') tag = 'td';
    if (node.getAttribute('role') === 'columnheader') tag = 'th';
    if (node.parentElement?.classList.contains('notion-table_row-block') && name === 'div') tag = 'td';
    if (/notion-collection/.test(cls)) warn('DATABASE_PARTIAL');
    const children = [];
    for (const child of node.childNodes) { const result = await convert(child, depth + 1); if (result) children.push(result); }
    if (blockType === 'to_do') {
      const checked = Array.from(node.querySelectorAll('[aria-checked="true"], input[type="checkbox"]:checked')).some(control => control.closest('.notion-to_do-block') === node);
      return { tag: 'div', kind: 'task', children: [
        { tag: 'span', kind: 'task-marker', children: [{ text: checked ? '☑ ' : '☐ ' }] },
        { tag: 'div', kind: 'task-body', children }
      ] };
    }
    const result = { tag, children };
    if (tag === 'a') { try { const u = new URL(node.getAttribute('href'), location.href); if (['https:', 'http:', 'mailto:'].includes(u.protocol)) result.href = u.href; } catch {} }
    if (['td','th'].includes(tag)) { result.colspan = Math.min(20, Math.max(1, Number(node.getAttribute('colspan')) || 1)); result.rowspan = Math.min(100, Math.max(1, Number(node.getAttribute('rowspan')) || 1)); }
    return result;
  }
  async function run() {
    if (!root) throw new Error('NOTION_PAGE_NOT_FOUND');
    if (hasActivePeek()) throw new Error('SIDE_PEEK_UNSUPPORTED');
    const blocks = []; let stable = 0, lastHeight = 0;
    if (toggles) {
      // Complete expansion before signatures are recorded, so our own opening
      // of nested/lazy content is not mistaken for a user edit during capture.
      scrollTarget.scrollTop = 0;
      let quiet = 0, height = 0;
      while (quiet < 3) {
        await new Promise(r => setTimeout(r, 180)); check();
        if (hasActivePeek()) throw new Error('SIDE_PEEK_UNSUPPORTED');
        const changed = await toggles.expand();
        const atEnd = scrollTarget.scrollTop + scrollTarget.clientHeight >= scrollTarget.scrollHeight - 3;
        quiet = atEnd && !changed && height === scrollTarget.scrollHeight ? quiet + 1 : 0;
        height = scrollTarget.scrollHeight;
        if (!atEnd) scrollTarget.scrollTop += Math.max(300, Math.floor(scrollTarget.clientHeight * .75));
      }
    }
    scrollTarget.scrollTop = 0;
    while (true) {
      await new Promise(r => setTimeout(r, 180)); verify();
      const current = nodesNow();
      if (!current.length) throw new Error('NO_BLOCKS');
      let added = 0;
      for (const el of current) {
        check(); const id = el.getAttribute('data-block-id'); if (seen.has(id)) continue;
        if (blocks.length >= limits.blocks) throw new Error('BLOCK_LIMIT');
        const signature = textSignature(el); const tree = await convert(el);
        if (signature !== textSignature(el)) throw new Error('CONTENT_CHANGED');
        if (tree) { seen.set(id, { signature, order: blocks.length }); blocks.push({ id, tree }); added++; state.count = blocks.length; }
      }
      verify();
      const atEnd = scrollTarget.scrollTop + scrollTarget.clientHeight >= scrollTarget.scrollHeight - 3;
      stable = atEnd && !added && lastHeight === scrollTarget.scrollHeight ? stable + 1 : 0;
      lastHeight = scrollTarget.scrollHeight;
      if (stable >= 3) break;
      if (!atEnd) scrollTarget.scrollTop += Math.max(300, Math.floor(scrollTarget.clientHeight * 0.75));
    }
    verify();
    if (!blocks.length || !blocks.some(b => JSON.stringify(b.tree).includes('data:image') || seen.get(b.id)?.signature !== '[]')) throw new Error('EMPTY_DOCUMENT');
    const json = JSON.stringify({ version: 1, title, capturedAt: new Date().toISOString(), blocks, warnings, scope: 'loaded-page' });
    if (new TextEncoder().encode(json).byteLength > limits.documentChars) throw new Error('DOCUMENT_LIMIT');
    state.json = json; state.chunks = Math.ceil(json.length / limits.chunkChars);
  }
  state.done = (async () => {
    let error;
    try { await run(); } catch (cause) { error = cause; }
    finally {
      clearTimeout(timeout);
      try { await toggles?.restore(); } catch (cause) { error = cause; }
      window.removeEventListener('wheel', userScroll, true); window.removeEventListener('touchstart', userScroll, true);
      if (!userIntervened && location.href === startUrl && scrollTarget) scrollTarget.scrollTop = originalScroll;
      imageCache.clear(); seen.clear();
    }
    state.status = error ? 'failed' : 'ready'; state.error = error?.message;
  })();
  return { status: 'capturing' };
}
