// Offline-readiness check (run `npm run build` and `npm start` first, in another terminal):
// 1. every URL in out/sw.js PRECACHE can be downloaded (one failure would make the service worker install fail), and
// 2. every JS/CSS file that a page references is in PRECACHE.
// Usage: node scripts/check-precache.mjs [baseUrl]   (default http://127.0.0.1:8080)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const base = process.argv[2] ?? 'http://127.0.0.1:8080';
const sw = readFileSync(fileURLToPath(new URL('../out/sw.js', import.meta.url)), 'utf8');
const urls = JSON.parse(sw.match(/const PRECACHE = (\[[\s\S]*?\]);/)[1]);
const set = new Set(urls);

let failures = 0;
for (const url of urls) {
  const response = await fetch(base + url, { cache: 'no-store' });
  if (!response.ok) {
    failures += 1;
    console.log('FAIL', response.status, url);
  }
  await response.arrayBuffer();
}
console.log(`precache URLs fetched: ${urls.length}, failures: ${failures}`);

const pages = urls.filter((url) => url === '/' || url.endsWith('/'));
const missing = new Set();
for (const page of pages) {
  const html = await (await fetch(base + page)).text();
  for (const m of html.matchAll(/(?:src|href)="(\/[^"#?]+)/g)) if (!set.has(m[1]) && !set.has(`${m[1]}/`)) missing.add(m[1]);
  for (const m of html.matchAll(/\/_next\/static\/[^"\\ ]+\.(?:js|css)/g)) if (!set.has(m[0])) missing.add(m[0]);
}
console.log(`pages scanned: ${pages.length}, referenced but not precached: ${JSON.stringify([...missing])}`);
console.log(`web-llm index excluded: ${!set.has('/vendor/web-llm/index.js')}, sw.js not self-cached: ${!set.has('/sw.js')}`);
process.exit(failures || missing.size ? 1 : 0);
