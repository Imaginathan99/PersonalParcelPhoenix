// Smoke tests: the main flows still work end to end against the live county and city map services.
import {test, expect} from '@playwright/test';

// Errors that are about the test setup, not the app: the USGS elevation service blocks fetch from localhost (the app falls back to JSONP).
const IGNORE = [/elevation\.nationalmap\.gov/, /Failed to load resource/];

// Fail a test if the page throws or logs an error that isn't on the ignore list.
test.beforeEach(async ({page}, info) => {
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !IGNORE.some(r => r.test(m.text()))) errors.push('console: ' + m.text()); });
  info.errors = errors;
});
test.afterEach(async ({}, info) => { expect(info.errors, 'errors on the page').toEqual([]); });

const sheet = page => page.locator('#info');

test('loads every script and draws parcels', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('#vnum')).toHaveText(/^\d{4}-\d{2}-\d{2}[a-z]?$/);
  // start.js is last in the load list, so a defined openCheck (checklist.js) and a map mean the chain ran.
  await page.waitForFunction(() => typeof map !== 'undefined' && typeof openCheck === 'function' && typeof taxAreaAt === 'function');
  await page.evaluate(() => map.setView([33.5152, -112.079], 17));
  await page.waitForFunction(() => parcelLines.size > 50, null, {timeout: 60000});
});

test('?apn= opens the parcel sheet with a tax estimate that matches the Treasurer', async ({page}) => {
  await page.goto('/?apn=16227012A');   // 318 W Georgia Ave: the Treasurer's 2026 bill is $1,366.04
  await expect(sheet(page).locator('h2, [role=heading]').first()).toContainText('318 W GEORGIA AVE');
  // Phoenix's zoning server is sometimes down; then the tile shows a dash. Either way it must stop waiting.
  await expect(page.locator('#tZone')).not.toHaveClass(/wait/, {timeout: 45000});
  await expect(page.locator('#tTax')).toHaveText('$1,366', {timeout: 45000});
  await expect(page.locator('#sum-tax')).toContainText('about $1,366 a year');
  await expect(page.locator('#taxZ')).toContainText('2026: about $1,366', {timeout: 45000});
  await expect(page.locator('#taxZ')).toContainText('Tax area 381300');
});

test('homeowner credit applies to an owner-occupied home', async ({page}) => {
  await page.goto('/?apn=17325832A');   // Scottsdale, class 3: the Treasurer's 2026 bill is $1,773.34
  await expect(page.locator('#taxZ')).toContainText('2026: about $1,773', {timeout: 45000});
  await expect(page.locator('#taxZ')).toContainText('homeowner credit');
});

test('the Property section links the recorded plat and the deed at the County Recorder', async ({page}) => {
  await page.goto('/?apn=17325832A');   // Sunrise Villas, MCR 162-15; warranty deed 2022-0740357 recorded 9-28-2022
  const plat = page.locator('#platLk a'), deed = page.locator('#deedLk a');
  await expect(plat).toHaveText('Book 162, page 15');
  await expect(plat).toHaveAttribute('href', 'https://recorder.maricopa.gov/recording/map-results.html?book=162&page=15');
  await expect(deed).toHaveText('Recording 2022-0740357');
  const u = new URL(await deed.getAttribute('href'));
  expect(u.origin + u.pathname).toBe('https://recorder.maricopa.gov/recording/document-search-results.html');
  expect(Object.fromEntries(u.searchParams)).toEqual({businessNames: 'DALE E KENNEY TRUST', beginDate: '2022-09-28', endDate: '2022-09-28'});
});

test('address search opens the parcel', async ({page}) => {
  await page.goto('/');
  await page.waitForFunction(() => typeof map !== 'undefined');
  await page.fill('#q', '318 W Georgia Ave');
  await page.press('#q', 'Enter');
  await expect(sheet(page)).toContainText('162-27-012A', {timeout: 45000});
});

test('lot finder returns matches in a neighborhood', async ({page}) => {
  await page.goto('/');
  await page.waitForFunction(() => typeof map !== 'undefined' && typeof findLots === 'function');
  await page.evaluate(() => map.setView([33.5125, -112.0795], 17));
  await page.click('#findBtn');
  await page.selectOption('#fUnder', 'small');
  await page.click('#fGo');
  await expect(page.locator('#fOut')).toContainText(/\d+ lots? match/, {timeout: 90000});
  await expect(page.locator('#fList .sale').first()).toContainText('% of lot');
});

test('tax table: every tax area has three positive rates and a 6-digit code', async ({page}) => {
  await page.goto('/');
  await page.waitForFunction(() => typeof TAX_AREAS !== 'undefined');
  const bad = await page.evaluate(() => Object.entries(TAX_AREAS)
    .filter(([k, [code, p, r, s]]) => !/^\d+\|[A-Z]/.test(k) || !/^\d{6}$/.test(code) || !(p > 0 && r > 0 && r <= p && s >= 0)).map(([k]) => k));
  expect(bad).toEqual([]);
});

test('parcel sheet: opens at half height, More reveals the extra actions, dragging moves between heights', async ({page}) => {
  await page.goto('/?apn=16227012A');
  const info = page.locator('#info');
  await expect(info).toHaveAttribute('data-d', 'half');
  await expect(page.locator('#moreRow')).toBeHidden();
  await page.click('#moreBtn');
  await expect(page.locator('#moreRow')).toBeVisible();
  await expect(page.locator('#moreRow')).toContainText('Assessor record');
  const drag = async dy => {const b = await page.locator('#info .grab').boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + 2);await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(b.x + b.width / 2, b.y + 2 + dy * i / 8);
    await page.mouse.up();await page.waitForTimeout(800);};
  await drag(200);
  await expect(info).toHaveAttribute('data-d', 'peek');
  await expect(page.locator('.acts')).toBeInViewport({ratio: 1});
  await drag(-120);
  await expect(info).toHaveAttribute('data-d', 'half');
  await drag(-120);
  await expect(info).toHaveAttribute('data-d', 'full');
  // Sections fold to a one-line summary
  await expect(page.locator('#sum-sales')).toHaveText(/\d+ sales?|None/, {timeout: 45000});
});

test('Back closes the open sheet, the Tools menu and an active tool instead of leaving the app', async ({page}) => {
  await page.goto('/');
  await page.waitForFunction(() => typeof showParcel === 'function' && typeof PARCELS !== 'undefined');
  const url = page.url();
  // Tools menu
  await page.click('#toolsBtn');
  await expect(page.locator('#toolsMenu')).toBeVisible();
  await expect(page.locator('#toolsMenu')).toContainText('Measure');
  await page.waitForTimeout(200);
  await page.goBack();
  await expect(page.locator('#toolsMenu')).toBeHidden();
  expect(page.url()).toBe(url);
  // Parcel sheet, then the checklist on top: Back returns to the parcel, Back again closes it
  await page.evaluate(async () => {const d = await arc(PARCELS + '/query', {where: "APN='16227012A'", outFields: '*', returnGeometry: true, outSR: 4326, geometryPrecision: 6}); showParcel(d.features[0], false);});
  await expect(page.locator('#info')).toHaveClass(/open/);
  await page.click('#moreBtn');
  await page.click('#chkBtn');
  await expect(page.locator('#chk')).toHaveClass(/open/);
  await page.waitForTimeout(200);
  await page.goBack();
  await expect(page.locator('#chk')).not.toHaveClass(/open/);
  await expect(page.locator('#info')).toHaveClass(/open/);
  await page.waitForTimeout(200);
  await page.goBack();
  await expect(page.locator('#info')).not.toHaveClass(/open/);
  expect(page.url()).toBe(url);
  // Measuring: the Tools button lights up, and Back ends the tool
  await page.click('#toolsBtn');
  await page.click('#measBtn');
  await expect(page.locator('#tool')).toBeVisible();
  await expect(page.locator('#toolsBtn')).toHaveClass(/act/);
  await page.waitForTimeout(200);
  await page.goBack();
  await expect(page.locator('#tool')).toBeHidden();
  await expect(page.locator('#toolsBtn')).not.toHaveClass(/act/);
  expect(page.url()).toBe(url);
});

test('first visit shows one hint; Got it dismisses it for good', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('#hint')).toContainText('Look up any lot');
  await page.click('#hintOk');
  await expect(page.locator('#hint')).toHaveCount(0);
  await page.reload();
  await page.waitForFunction(() => typeof map !== 'undefined');
  await page.waitForTimeout(500);
  await expect(page.locator('#hint')).toHaveCount(0);
});

test('sections name their sources, and tapping a value copies it', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/?apn=16227012A');
  await expect(page.locator('#tTax')).toHaveText('$1,366', {timeout: 45000});
  await expect(page.locator('#infoBody .src').first()).toContainText('Maricopa County Assessor');
  await page.locator('#infoBody .fact').first().click();
  await expect(page.locator('#toast')).toContainText('Copied: 0.63 ac');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('0.63 ac');
});

test('wide screens show the parcel sheet as a side panel on the left', async ({page}) => {
  await page.setViewportSize({width: 1280, height: 800});
  await page.goto('/?apn=16227012A');
  await expect(page.locator('#info')).toHaveClass(/open/);
  await page.waitForTimeout(900);
  const b = await page.locator('#info').boundingBox();
  expect(b.x).toBeLessThan(20);
  expect(b.width).toBeLessThan(420);
  expect(b.height).toBeGreaterThan(600);
});

test("what's new: items around a saved parcel that weren't seen before show up once, then count as seen", async ({page}) => {
  await page.goto('/');
  await page.waitForFunction(() => typeof checkNews === 'function' && typeof savedDB !== 'undefined');
  const r = await page.evaluate(async () => {
    const d = await arc(PARCELS + '/query', {where: "APN='16227012A'", outFields: '*', returnGeometry: true, outSR: 4326, geometryPrecision: 6});
    await savedDB.put({...recOf(d.features[0]), saved: Date.now(), note: '', photos: []});
    localStorage.removeItem('pm-news');
    await checkNews();                                   // first check: records what's already there
    const st = newsStore.get(), ids = st.seen['16227012A'] || [];
    const drop = ids.slice(0, 2); st.seen['16227012A'] = ids.slice(2); newsStore.set(st);   // pretend two arrived since
    const n = newsCount(await checkNews());
    return {around: ids.length, dropped: drop.length, n};
  });
  expect(r.around).toBeGreaterThan(2);
  expect(r.n).toBe(r.dropped);
  await page.evaluate(() => openNews(false));
  await expect(page.locator('#newsBody')).toContainText(r.n + ' new near 1 saved parcel');
  await expect(page.locator('#newsBody .tag').first()).toBeVisible();
  expect(await page.evaluate(async () => newsCount(await checkNews()))).toBe(0);
});
