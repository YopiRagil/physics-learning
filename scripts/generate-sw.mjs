// Runs after `next build`: writes out/sw.js from scripts/sw.template.js.
// PRECACHE lists every file of the exported site (out/) except the service worker itself, source maps and the
// 6.5 MiB WebLLM library (cached at runtime after the learner opts in). CACHE_VERSION is a hash of the file list and
// of every file's content, so returning visitors get new files exactly when something changed.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = join(root, 'out');
// Files that only the hosting platform needs. A host may not serve some of them (dot files are often dropped), and one URL that
// returns 404 makes the whole service worker install fail, so none of them may be in the precache list.
const EXCLUDED = new Set(['sw.js', 'vendor/web-llm/index.js', 'CNAME', '_headers', 'robots.txt']);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const files = walk(outDir)
  .map((path) => relative(outDir, path).split(sep).join('/'))
  .filter((file) => !EXCLUDED.has(file) && !file.split('/').some((part) => part.startsWith('.')) && !file.endsWith('.map'))
  .sort();

// URLs to cache: every file by its own URL, and each page (dir/index.html) also by its directory URL, which is what
// the browser requests when someone opens /modules/gravity/ (and, for the home page, /).
const urls = new Set();
for (const file of files) {
  urls.add(`/${encodeURI(file)}`);
  if (file === 'index.html') urls.add('/');
  else if (file.endsWith('/index.html')) urls.add(`/${encodeURI(file.slice(0, -'index.html'.length))}`);
}

const hash = createHash('sha256');
for (const file of files) hash.update(file).update(readFileSync(join(outDir, file)));
const version = `physic-${hash.digest('hex').slice(0, 10)}`;

const template = readFileSync(join(root, 'scripts', 'sw.template.js'), 'utf8');
const output = template
  .replace('__CACHE_VERSION__', version)
  .replace('__PRECACHE__', JSON.stringify([...urls].sort(), null, 2));
writeFileSync(join(outDir, 'sw.js'), output);
console.log(`sw.js written: ${urls.size} URLs from ${files.length} files, cache ${version}`);
