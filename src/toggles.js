// Only disclosure controls inside the captured Notion document are operated.
// No editor text, checkbox state, database control or page navigation is changed.
const ownerSelector = '.notion-toggle-block,.notion-header-block,.notion-header_2-block,.notion-header_3-block';
export function isNotionDisclosure(el, expectedOwner) {
  if (!el.matches('[role="button"],button')) return false;
  const owner = el.closest(ownerSelector);
  return !!owner && (!expectedOwner || owner === expectedOwner) &&
    el.closest('[data-block-id]') === owner.closest('[data-block-id]');
}
export function createToggleSession(root, { check, limit = 1000 }) {
  const originalUrl = location.href;
  const opened = [];
  const visited = new WeakSet();
  const controls = () => [...root.querySelectorAll('details:not([open]),[role="button"][aria-expanded="false"],button[aria-expanded="false"]')].filter(el => {
    if (el.tagName !== 'DETAILS') {
      // A database/menu inside a toggle is not the toggle's disclosure control.
      if (!isNotionDisclosure(el)) return false;
    }
    return el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
  });
  const isOpen = el => !!el && (el.tagName === 'DETAILS' ? el.open : el.getAttribute('aria-expanded') === 'true');
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  async function expand() {
    let changed = false;
    for (;;) {
      check();
      const el = controls().find(control => !visited.has(control));
      if (!el) return changed;
      if (opened.length >= limit) throw new Error('TOGGLE_LIMIT');
      visited.add(el);
      const block = el.closest('[data-block-id]');
      const record = { el, blockId: block?.getAttribute('data-block-id'), details: el.tagName === 'DETAILS' };
      opened.push(record);
      if (record.details) el.open = true; else el.click();
      const deadline = Date.now() + 1500;
      while (!isOpen(resolve(record)) && Date.now() < deadline) { await pause(40); check(); }
      check();
      if (!isOpen(resolve(record))) throw new Error('TOGGLE_EXPAND_FAILED');
      changed = true;
      // Allow lazy children and nested disclosures to mount before the next scan.
      await pause(180);
    }
  }
  function resolve(record) {
    if (record.el.isConnected && root.contains(record.el)) return record.el;
    if (!record.blockId) return null;
    const block = root.querySelector(`[data-block-id="${CSS.escape(record.blockId)}"]`);
    if (!block) return null;
    return [...block.querySelectorAll(record.details ? 'details' : '[role="button"][aria-expanded],button[aria-expanded]')]
      .find(el => el.closest('[data-block-id]') === block) || null;
  }
  async function restore() {
    const deadline = Date.now() + 3000;
    let failed = false;
    for (const record of opened.reverse()) {
      if (location.href !== originalUrl || !root.isConnected) break;
      const el = resolve(record);
      if (!el || !isOpen(el)) continue;
      if (record.details) el.open = false; else el.click();
      while (isOpen(resolve(record)) && Date.now() < deadline) await pause(40);
      if (isOpen(resolve(record))) failed = true;
    }
    opened.length = 0;
    if (failed) throw new Error('TOGGLE_RESTORE_FAILED');
  }
  return { expand, restore };
}
