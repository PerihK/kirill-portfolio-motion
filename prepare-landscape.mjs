import { readFile, writeFile } from 'node:fs/promises';

// Edit this URL and run node prepare-landscape.mjs to regenerate both direct links.
const wholesaleDemo = new URL('https://perihk.github.io/ryzhiki-demo/');
if (wholesaleDemo.protocol !== 'https:') throw new Error('The demo URL must use HTTPS.');

const page = new URL('./dist/landscape/index.html', import.meta.url);
const html = await readFile(page, 'utf8');
const escapedUrl = wholesaleDemo.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
let links = 0;
const updated = html.replace(/(<a\b[^>]*\bdata-demo="wholesale"[^>]*\bhref=")[^"]*(")/g, (_, before, after) => {
  links += 1;
  return before + escapedUrl + after;
});

if (links !== 2) throw new Error('Expected two direct wholesale demo links.');
if (updated !== html) await writeFile(page, updated);
