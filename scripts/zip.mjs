import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { zipSync } from 'fflate';
const files = {};
async function visit(dir, prefix = '') { for (const item of await readdir(dir, { withFileTypes: true })) { const name = prefix + item.name; if (item.isDirectory()) await visit(join(dir, item.name), name + '/'); else files[name] = new Uint8Array(await readFile(join(dir, item.name))); } }
await visit('dist');
const { version } = JSON.parse(await readFile('dist/manifest.json'));
const name = `notion-to-pdf-${version}.zip`;
await writeFile(name, zipSync(files)); console.log(name);
