/* Parcel Map offline support.
   - The page itself: network first, so updates arrive as soon as there is signal; the last copy opens without it.
   - Map tiles: kept once seen (or saved ahead with "Save this area"), served from the phone first.
   - ArcGIS queries and images: network first, the last answer when offline.
   - Parcel queries the phone has never seen: answered from the parcels saved for offline use. */
const SHELL = 'pm-shell-1', TILES = 'pm-tiles-1', DATA = 'pm-data-1';
const MAX_TILES = 8000, MAX_DATA = 600;
const LEAFLET = ['https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css', 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];

// The app's code files, the same list index.html loads (keep the two in step), so the app opens offline from the first visit.
const APP = ['core', 'permits', 'lookups', 'zoning', 'tax', 'overlays', 'ui', 'parcel', 'tools', 'search', 'saved', 'news', 'export', 'cad', 'location', 'mail', 'finder', 'checklist', 'entitlement', 'fees', 'start'].map(n => 'js/' + n + '.js');

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL).then(c => Promise.all(['./', ...APP, ...LEAFLET].map(u => c.add(u).catch(() => {})))));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  const keep = [SHELL, TILES, DATA];
  for (const k of await caches.keys()) if (k.startsWith('pm-') && !keep.includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

const isTile = u => /\/tile\/\d+\/\d+\/\d+$/.test(u.pathname);
const isArc = u => /\/rest\/services\//.test(u.pathname) && /\/(query|export)$/.test(u.pathname);

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.searchParams.has('check')) return;                       // the page's version check: always the network
  if (u.origin === location.origin) return e.respondWith(networkFirst(r, SHELL, true));
  if (LEAFLET.includes(u.href)) return e.respondWith(cacheFirst(r, SHELL));
  if (isTile(u)) return e.respondWith(cacheFirst(r, TILES, MAX_TILES));
  if (isArc(u)) return e.respondWith(networkFirst(r, DATA, false, u));
});

// Ask for a CORS copy so the stored tile is readable (and small); fall back to the page's own request.
async function fetchReadable(r) {
  try { const res = await fetch(r.url, { mode: 'cors', credentials: 'omit' }); if (res.ok) return res; } catch (e) {}
  return fetch(r);
}
let puts = 0;
async function trim(name, max) {
  const c = await caches.open(name), keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);   // oldest first
}
async function cacheFirst(r, name, max) {
  const c = await caches.open(name), hit = await c.match(r.url);
  if (hit) return hit;
  const res = await fetchReadable(r);
  if (res.ok && res.type !== 'opaque') { c.put(r.url, res.clone()); if (max && ++puts % 100 === 0) trim(name, max); }
  return res;
}
async function networkFirst(r, name, ignoreSearch, u) {
  const c = await caches.open(name);
  try {
    const res = await fetch(r);
    if (res.ok && res.type !== 'opaque') { c.put(ignoreSearch ? r.url.split('?')[0] : r, res.clone()); if (!ignoreSearch && ++puts % 50 === 0) trim(name, MAX_DATA); }
    return res;
  } catch (err) {
    const hit = await c.match(r, { ignoreSearch });
    if (hit) return hit;
    if (u && /\/Parcels\/MapServer\/0\/query$/.test(u.pathname)) return offlineParcels(u);
    if (ignoreSearch && r.mode === 'navigate') { const home = await c.match('./', { ignoreSearch: true }); if (home) return home; }
    throw err;
  }
}

/* ---------- parcel queries answered from the saved areas ---------- */
const json = o => new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json' } });
function openDB() {
  return new Promise((res, rej) => {
    const q = indexedDB.open('parcelmap-offline', 1);
    q.onupgradeneeded = () => { const db = q.result; db.createObjectStore('parcels', { keyPath: 'k' }); db.createObjectStore('areas', { keyPath: 'id' }); };
    q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
  });
}
async function allParcels() {
  const db = await openDB();
  return new Promise((res, rej) => { const t = db.transaction('parcels').objectStore('parcels').getAll(); t.onsuccess = () => res(t.result); t.onerror = () => rej(t.error); });
}
function pip(x, y, rings) {
  let ins = false;
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
  }
  return ins;
}
// The handful of WHERE forms the app sends: APN = / IN, field = 'x', LIKE patterns, 1=1. Anything else is "not available offline".
function whereTest(where) {
  if (!where || /^\s*1\s*=\s*1\s*$/.test(where)) return () => true;
  const tests = [];
  for (const part of where.split(/\s+AND\s+/i)) {
    let m;
    if ((m = /^\s*(\w+)\s*=\s*'([^']*)'\s*$/.exec(part))) { const [, f, v] = m; tests.push(a => String(a[f] ?? '').trim() === v); }
    else if ((m = /^\s*(\w+)\s+IN\s*\(([^)]*)\)\s*$/i.exec(part))) { const f = m[1], vs = m[2].split(',').map(s => s.trim().replace(/^'|'$/g, '')); tests.push(a => vs.includes(String(a[f] ?? '').trim())); }
    else if ((m = /^\s*(\w+)\s+LIKE\s+'([^']*)'\s*$/i.exec(part))) {
      const f = m[1], re = new RegExp('^' + m[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i');
      tests.push(a => re.test(String(a[f] ?? '')));
    }
    else return null;
  }
  return a => tests.every(t => t(a));
}
async function offlineParcels(u) {
  const p = u.searchParams, sr = p.get('outSR');
  if (sr && sr !== '4326') return json({ error: { code: 503, message: 'Not available offline' } });
  const test = whereTest(p.get('where'));
  if (!test) return json({ error: { code: 503, message: 'Not available offline' } });
  let list;
  try { list = await allParcels(); } catch (e) { return json({ error: { code: 503, message: 'Offline' } }); }
  const gt = p.get('geometryType'), g = p.get('geometry');
  if (g && gt === 'esriGeometryEnvelope') {
    const e = JSON.parse(g);
    list = list.filter(x => x.bbox[0] <= e.xmax && x.bbox[2] >= e.xmin && x.bbox[1] <= e.ymax && x.bbox[3] >= e.ymin);
  } else if (g && gt === 'esriGeometryPoint') {
    const [x, y] = g.split(',').map(Number), d = (+p.get('distance') || 0) / 111000;
    list = list.filter(o => o.bbox[0] - d <= x && o.bbox[2] + d >= x && o.bbox[1] - d <= y && o.bbox[3] + d >= y && (d > 0 || pip(x, y, o.f.geometry.rings)));
  }
  let fs = list.map(o => o.f).filter(f => test(f.attributes));
  // The map's lot lines: first which parcels are in view, then shapes for the ones it hasn't drawn yet.
  if (p.get('returnIdsOnly') === 'true') return json({ objectIdFieldName: 'OBJECTID', objectIds: fs.map(f => f.attributes.OBJECTID) });
  if (p.get('objectIds')) { const want = new Set(p.get('objectIds').split(',').map(Number)); fs = fs.filter(f => want.has(f.attributes.OBJECTID)); }
  const off = +p.get('resultOffset') || 0, n = +p.get('resultRecordCount') || 1000;
  fs = fs.slice(off, off + n);
  if (p.get('returnGeometry') === 'false') fs = fs.map(f => ({ attributes: f.attributes }));
  return json({ features: fs, exceededTransferLimit: false, offline: true });
}
