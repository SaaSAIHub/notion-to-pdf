import { safeLink, validateDocument } from './core.js';
const tags = new Set('p div span h1 h2 h3 h4 h5 h6 ul ol li blockquote pre code strong b em i u s del a br hr table thead tbody tr td th sup sub img'.split(' '));
export function renderDocument(doc, container) {
  validateDocument(doc); container.replaceChildren();
  const document = container.ownerDocument;
  const title = document.createElement('h1'); title.textContent = doc.title; container.append(title);
  let count = 0;
  function make(node, depth = 0) {
    if (!node || depth > 64 || ++count > 100000) throw new Error('INVALID_DOCUMENT');
    if (typeof node.text === 'string') return document.createTextNode(node.text);
    if (!tags.has(node.tag)) throw new Error('INVALID_NODE');
    const el = document.createElement(node.tag);
    if (['task', 'task-marker', 'task-body'].includes(node.kind)) el.className = node.kind;
    if (node.tag === 'img') {
      if (typeof node.src !== 'string' || !/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(node.src)) throw new Error('INVALID_IMAGE');
      el.src = node.src; el.alt = String(node.alt || '');
      if (Number.isInteger(node.width) && node.width > 0 && node.width <= 2000) el.style.width = node.width + 'px';
    }
    if (node.tag === 'a' && safeLink(node.href)) { el.href = safeLink(node.href); el.target = '_blank'; el.rel = 'noreferrer noopener'; }
    if (['td','th'].includes(node.tag)) for (const key of ['colspan','rowspan']) if (Number.isInteger(node[key]) && node[key] > 0 && node[key] <= 100) el.setAttribute(key, node[key]);
    for (const child of node.children || []) el.append(make(child, depth + 1));
    return el;
  }
  for (const block of doc.blocks) { const section = document.createElement('section'); section.className = 'block'; section.append(make(block.tree)); container.append(section); }
}
