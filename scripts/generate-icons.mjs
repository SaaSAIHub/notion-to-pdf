import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const directory = resolve(import.meta.dirname, '../public/icons');
const source = await readFile(resolve(import.meta.dirname, '../assets/icons/notion-pdf-origami-blue.png'));
const imageUrl = `data:image/png;base64,${source.toString('base64')}`;
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ deviceScaleFactor: 4 });
  for (const size of [16, 32, 48, 128, 256]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>html,body{margin:0;background:transparent}img{display:block;width:${size}px;height:${size}px}</style><img src="${imageUrl}" alt="">`);
    await page.locator('img').evaluate(image => image.decode());
    await page.screenshot({ path: resolve(directory, `icon-${size}.png`), omitBackground: true, scale: 'css' });
  }
} finally { await browser.close(); }
console.log('Generated extension icons: 16, 32, 48, 128, 256 px');
