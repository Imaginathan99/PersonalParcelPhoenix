// Quick checks before a push, no network needed: every script parses, and the code file lists agree.
// Usage: node tools/check.mjs
import {readFileSync, readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join, resolve} from 'node:path';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = f => readFileSync(join(root, f), 'utf8');
let failed = 0;
const fail = msg => { failed++; console.log('✗ ' + msg); };

// 1. Syntax: each file on its own (they share names at run time, so only parsing is checked here).
const files = ['sw.js', ...readdirSync(join(root, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f)];
for (const f of files) {
  try { execFileSync(process.execPath, ['--check', join(root, f)], {stdio: 'pipe'}); }
  catch (e) { fail(f + ': ' + String(e.stderr).trim().split('\n').slice(0, 4).join(' ')); }
}

// 2. The load list in index.html, the offline list in sw.js and the files in js/ must be the same set.
const listIn = (src, re) => { const m = re.exec(src); return m ? [...m[1].matchAll(/'([\w-]+)'/g)].map(x => x[1]) : null; };
const html = listIn(read('index.html'), /\[([^\]]*)\]\.forEach\(n=>\{const s=document\.createElement\('script'\)/);
const sw = listIn(read('sw.js'), /const APP = \[([^\]]*)\]/);
const disk = readdirSync(join(root, 'js')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
if (!html) fail('index.html: script list not found');
if (!sw) fail('sw.js: APP list not found');
if (html && sw) {
  if (html.join() !== sw.join()) fail('index.html and sw.js list different files or orders:\n  ' + html.join(' ') + '\n  ' + sw.join(' '));
  const missing = disk.filter(f => !html.includes(f)), extra = html.filter(f => !disk.includes(f));
  if (missing.length) fail('in js/ but not loaded: ' + missing.join(', '));
  if (extra.length) fail('loaded but not in js/: ' + extra.join(', '));
  if (html.at(-1) !== 'start') fail('start.js must load last');
}

// 3. The version must look like 2026-12-11a so phones can compare it.
const v = /<span id="vnum">([^<]+)<\/span>/.exec(read('index.html'));
if (!v || !/^\d{4}-\d{2}-\d{2}[a-z]?$/.test(v[1])) fail('version in <span id="vnum"> is missing or malformed');

console.log(failed ? `${failed} problem(s)` : `OK: ${files.length} scripts parse, file lists agree, version ${v && v[1]}`);
process.exit(failed ? 1 : 0);
