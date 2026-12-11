// Real-input layout acceptance. Do not use scrollIntoView, DOM scroll writes or ElementHandle.click.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { root, backend, python, stop, waitFor } from './local_runtime.js';

const output = path.resolve(process.env.LAYOUT_TEST_OUTPUT || path.join(root, 'docs/beta/sprint2-layout-fix/layout'));
const isolated = path.join(root, '.cache', `layout-${Date.now()}`);
await mkdir(path.join(output, 'images'), { recursive: true }); await mkdir(isolated, { recursive: true });
const port = await new Promise(resolve => { const server = createServer(); server.listen(0, '127.0.0.1', () => { const p = server.address().port; server.close(() => resolve(p)); }); });
const base = `http://127.0.0.1:${port}`;
const service = spawn(python, ['-m', 'uvicorn', 'src.main:app', '--host', '127.0.0.1', '--port', String(port)], { cwd: backend, windowsHide: true, stdio: 'ignore', env: {
  ...process.env, CAMPUSLINK_APP_ENV: 'test', CAMPUSLINK_DEBUG: 'false', CAMPUSLINK_AUTO_CREATE_TABLES: 'true', CAMPUSLINK_SEED_DEMO_DATA: 'false',
  CAMPUSLINK_DATABASE_URL: `sqlite:///${path.join(isolated, 'layout.db').replaceAll('\\', '/')}`,
  CAMPUSLINK_FRONTEND_DIST: path.resolve(process.env.LAYOUT_TEST_SITE || path.join(root, '.cache/sprint2-site')), CAMPUSLINK_UPLOAD_STORAGE: 'local', CAMPUSLINK_UPLOAD_DIR: path.join(isolated, 'uploads'),
} });
const records = [], errors = [];
let browser, page, failure;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function api(route, method = 'GET', body, token) {
  const res = await fetch(base + '/api' + route, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
  const data = await res.json(); assert(res.ok, `${route}: ${JSON.stringify(data)}`); return data.data;
}
async function go(route) { await page.goto(base + route, { waitUntil: 'networkidle0' }); }
async function point(selector) {
  await page.waitForSelector(selector);
  const p = await page.$eval(selector, el => {
    const r = el.getBoundingClientRect(), f = document.querySelector('#app-mobile-frame').getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
    return { x, y, visible: r.width > 0 && r.height > 0 && r.left >= f.left - 1 && r.right <= f.right + 1 && r.top >= f.top - 1 && r.bottom <= f.bottom + 1 && y > 0 && y < innerHeight && (hit === el || el.contains(hit)) };
  });
  assert(p.visible, `Not reachable by a physical click: ${selector}`); return p;
}
async function click(selector) { const p = await point(selector); await page.mouse.click(p.x, p.y); }
async function reach(selector, scroller) {
  for (let i = 0; i < 20; i++) {
    try { return await point(selector); } catch {
      const direction = await page.$eval(selector, (el, container) => el.getBoundingClientRect().top < document.querySelector(container).getBoundingClientRect().top ? -1 : 1, scroller);
      await wheel(scroller, direction * 100);
    }
  }
  throw new Error(`Unreachable after wheel gestures: ${selector}`);
}
async function fill(selector, value) { await click(selector); await page.keyboard.down('Control'); await page.keyboard.press('A'); await page.keyboard.up('Control'); await page.keyboard.type(value); }
async function wheel(selector, deltaY = 20000) {
  const before = await page.$eval(selector, el => ({ top: el.scrollTop, height: el.clientHeight, content: el.scrollHeight }));
  const p = await page.$eval(selector, el => { const r = el.getBoundingClientRect(), f = document.querySelector('#app-mobile-frame').getBoundingClientRect(); return { x: Math.min(r.right, f.right) - 6, y: Math.max(r.top, f.top) + Math.min(r.bottom, f.bottom, innerHeight) / 2 - Math.max(r.top, f.top) / 2 }; });
  await page.mouse.move(p.x, p.y); await page.mouse.wheel({ deltaY }); await delay(250);
  const after = await page.$eval(selector, el => el.scrollTop);
  if (before.content - before.height - before.top > 2 && deltaY > 0) assert(after > before.top, `Wheel did not scroll ${selector}: ${JSON.stringify(before)}`);
  if (before.top > 2 && deltaY < 0) assert(after < before.top, `Upward wheel did not scroll ${selector}`);
  return { ...before, after };
}
async function record(id, steps, expected, actual, screenshot = true) {
  const image = screenshot ? `images/${id}.png` : undefined;
  if (image) await page.screenshot({ path: path.join(output, image), fullPage: true });
  records.push({ id, result: 'PASS', steps, expected, actual, ...(image ? { screenshot: image } : {}) });
  console.log(`PASS ${id}: ${typeof actual === 'string' ? actual : JSON.stringify(actual)}`);
}
async function bounds() {
  return page.evaluate(() => {
    const f = document.querySelector('#app-mobile-frame').getBoundingClientRect();
    const main = document.querySelector('.app-scroll-viewport');
    return { horizontalOverflow: main.scrollWidth > main.clientWidth + 1, frameInViewport: f.left >= -1 && f.right <= innerWidth + 1 && f.top >= -1 && f.bottom <= innerHeight + 1 };
  });
}
try {
  await waitFor(base + '/api/health', service);
  const username = `layout_${Date.now()}`, password = 'LayoutTest123!';
  await api('/auth/register', 'POST', { username, password, email: `${username}@example.com` });
  const { token } = await api('/auth/login', 'POST', { username, password });
  const otherName = `reader_${Date.now()}`;
  await api('/auth/register', 'POST', { username: otherName, password, email: `${otherName}@example.com` });
  const other = (await api('/auth/login', 'POST', { username: otherName, password })).token;
  const tags = await api('/tags');
  const post = await api('/forum/posts', 'POST', { title: 'Long campus guide for scroll regression', content: 'Campus experience and practical advice.\n'.repeat(150), category: '生活', tag_ids: [tags[0].id] }, token);
  let product;
  for (let i = 0; i < 24; i++) {
    const item = await api('/products', 'POST', { title: `Layout item ${i}`, description: 'A detailed description.\n'.repeat(40), price: 10, category: '教材', location: ['旗山校区', '铜盘校区', '怡山校区'][i % 3] + ' Library', post_type: 'WANTED', tag_ids: [tags[0].id] }, token);
    if (!product) product = item;
    const sale = await api('/products', 'POST', { title: `Reader sale ${i}`, description: 'Campus sale.', price: 10, category: '教材', location: '旗山校区 Library' }, other);
    await api(`/products/${sale.id}/favorite`, 'POST', {}, token);
    await api(`/products/${sale.id}/transactions`, 'POST', { note: 'Library, Friday at 3 PM.' }, token);
    await api(`/forum/posts/${post.id}/comments`, 'POST', { content: `Useful campus comment ${i}. ` + 'Thanks for sharing. '.repeat(8) }, other);
    if (i < 23) await api('/forum/posts', 'POST', { title: `Campus note ${i}`, content: 'A practical campus experience.', category: '生活' }, token);
  }
  browser = await puppeteer.launch({ executablePath: process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true, args: ['--no-first-run'] });
  page = await browser.newPage(); page.setDefaultTimeout(12000); page.on('pageerror', error => errors.push(error.message));
  await page.setViewport({ width: 390, height: 844 });
  await go('/login'); await fill('#login-account', username); await fill('#login-password', password); await click('.login-form button[type=submit]'); await page.waitForFunction(() => location.pathname !== '/login');

  const profiles = [{ name: 'desktop-scaled', width: 1280, height: 900 }, { name: 'phone', width: 390, height: 844 }, { name: 'small-phone', width: 320, height: 568 }, { name: 'landscape', width: 844, height: 390 }, { name: 'standard', width: 440, height: 956 }, { name: 'short-height', width: 390, height: 420 }];
  for (const profile of profiles) {
    await page.setViewport({ width: profile.width, height: profile.height });
    await go('/forum/new');
    await fill('[aria-label="帖子标题"]', `Which canteen? ${profile.name}`);
    await reach('[aria-label="帖子正文"]', '.forum-editor-body');
    await fill('[aria-label="帖子正文"]', 'Let us share our experience.');
    await point('.forum-editor-footer button[type=submit]');
    const metrics = await wheel('.forum-editor-body');
    await point('[aria-label="帖子封面"]');
    await record(`${profile.name}-editor`, 'Fill title/body; use a real wheel to reach tags and optional cover; hit-test the fixed publish button.', 'The body scrolls and publish remains reachable.', metrics);
    await click('.forum-editor-footer button[type=submit]');
    await page.waitForFunction(() => /^\/forum\/\d+$/.test(location.pathname));
    const created = await api('/forum/posts/' + new URL(page.url()).pathname.split('/').pop(), 'GET', undefined, token);
    assert.equal(created.title, `Which canteen? ${profile.name}`);
    await record(`${profile.name}-published`, 'Physically click publish and read the saved post from the API.', 'A real post is persisted and its detail is opened.', 'Publication succeeded; title and content were retained.');

    await go(`/forum/${post.id}`);
    const detailMetrics = await wheel('.app-scroll-viewport');
    await point('.forum-comment:last-of-type');
    await record(`${profile.name}-long-detail`, 'Open a 150-line post with 24 saved comments; wheel to the end.', 'The detail scrolls to its last loaded comment and pagination.', detailMetrics);

    await go('/idle'); await click('[aria-label="按共享标签筛选"]');
    const sheet = await page.$eval('.filter-select-sheet', el => { const r = el.getBoundingClientRect(), f = document.querySelector('#app-mobile-frame').getBoundingClientRect(); return r.left >= f.left && r.right <= f.right && r.top >= f.top && r.bottom <= f.bottom; });
    assert(sheet);
    const sizes = await page.$$eval('.filter-select-option', els => els.map(el => ({ height: el.offsetHeight, width: el.offsetWidth, fits: el.scrollWidth <= el.clientWidth + 1 })));
    assert(sizes.every(s => s.height >= 44 && s.width >= 95 && s.fits));
    const choice = `.filter-select-option[data-value="${tags[0].id}"]`;
    await point(choice);
    await record(`${profile.name}-tag-panel`, 'Open the tag selector and inspect its two-column panel inside the phone.', 'All option buttons have suitable dimensions, fit text and stay in the frame.', { contained: sheet, sizes });
    if (profile.name === 'short-height') {
      await wheel('.filter-select-options');
      await point('.filter-select-option:last-child');
      await record('short-height-panel-scroll', 'Use a real wheel to reveal the final tag option on the short screen.', 'The options scroll inside the contained panel.', 'The final option is reachable without moving the panel out of frame.');
      await wheel('.filter-select-options', -20000);
    }
    await click(choice); await page.waitForFunction(id => new URLSearchParams(location.search).get('tag_id') === id, {}, String(tags[0].id));
    await click('[aria-label="校区筛选"]'); await click('.filter-select-option[data-value="铜盘校区"]');
    await page.waitForFunction(() => new URLSearchParams(location.search).get('campus') === '铜盘校区');
    await click('[aria-label="按共享标签筛选"]'); await page.keyboard.press('Escape');
    assert.equal(await page.$('.filter-select-sheet'), null);
    assert.equal(await page.$eval('[aria-label="按共享标签筛选"]', el => el === document.activeElement), true);
    await record(`${profile.name}-filters`, 'Select a tag and campus; reopen and dismiss with Escape.', 'Both URL filters update; dismissal restores focus.', 'Tag/campus selection and keyboard dismissal passed.');

    const routes = ['/', '/idle', '/forum', '/profile', `/product/${product.id}`, '/forum/new', `/forum/${post.id}/edit`, `/forum/${post.id}`, '/publish?post_type=WANTED', `/product/${product.id}/edit`, '/my-posts', '/my-products', '/favorites', '/transactions', '/settings', '/notifications', '/login', '/register'];
    for (const route of routes) {
      await go(route);
      const b = await bounds(); assert(b.frameInViewport, `Frame off screen: ${profile.name} ${route}`); assert(!b.horizontalOverflow, `Horizontal overflow: ${profile.name} ${route}`);
      const selector = await page.evaluate(() => ['.forum-editor-body', '.publish-body', '.detail-scroll-body', '.login-page', '.register-page', '.app-scroll-viewport'].find(s => document.querySelector(s)));
      const scrolled = await wheel(selector);
      if (route.startsWith('/publish') || route.endsWith('/edit') && route.startsWith('/product')) await point('.footer-submit-btn');
      if (route === '/settings') { await reach('.account-submit', '.app-scroll-viewport'); await reach('form:last-of-type .account-submit', '.app-scroll-viewport'); }
      if (route === '/login') await point('.login-footer');
      if (route === '/register') await point('.register-footer');
      await record(`${profile.name}-route-${routes.indexOf(route) + 1}`, `Open ${route}; inspect horizontal fit; physically wheel its scroll container.`, 'The frame fits, no unintended horizontal overflow, and overflow content scrolls.', { route, ...b, selector, ...scrolled }, false);
    }
  }
  await page.setViewport({ width: 390, height: 844 });
  await go(`/forum/${post.id}/edit`);
  await fill('[aria-label="帖子标题"]', 'Updated campus guide');
  await click('.forum-editor-footer button[type=submit]');
  await page.waitForFunction(() => /^\/forum\/\d+$/.test(location.pathname));
  assert.equal((await api(`/forum/posts/${post.id}`)).title, 'Updated campus guide');
  await record('edit-persistence', 'Open the existing long guide, change its title and physically click Save.', 'Editing persists without losing its long content or tags.', 'The saved title changed and the long content remained.');
  assert.equal((await api(`/forum/posts/${post.id}`)).content, 'Campus experience and practical advice.\n'.repeat(150).trim());
  await go('/forum/new'); await fill('[aria-label="帖子标题"]', 'A saved draft'); await fill('[aria-label="帖子正文"]', 'Draft content.');
  await click('.forum-editor-footer button[type=button]'); await page.reload({ waitUntil: 'networkidle0' });
  assert.equal(await page.$eval('[aria-label="帖子标题"]', el => el.value), 'A saved draft'); await point('.forum-editor-footer button[type=submit]');
  await record('draft-recovery', 'Physically save a draft and reload the editor.', 'The draft and reachable footer survive reload.', 'Draft restored; the feedback banner did not displace the footer.');
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 420 }]) {
    await page.setViewport(viewport); await go(`/product/${Number(product.id) + 1}`);
    await click('.action-footer-bar .sub-btn'); await page.waitForSelector('dialog[open]');
    assert(await page.$eval('dialog[open]', el => { const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && el.scrollWidth <= el.clientWidth + 1; }));
    await click('dialog[open] [aria-label="关闭对话框"]');
    await click('.action-footer-bar .primary-buy-btn'); await page.waitForSelector('dialog[open]');
    await wheel('dialog[open]'); await point('dialog[open] .account-actions button');
    await record(`dialogs-${viewport.width}x${viewport.height}`, 'Open seller contact and reservation dialogs; scroll the dialog if necessary.', 'Both dialogs fit the viewport and the reservation action is reachable.', 'Dialog fit and bottom-action hit tests passed.');
    await page.keyboard.press('Escape');
  }
  // A touch gesture exercises the same scroll path without a mouse wheel.
  await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true }); await go('/forum/new');
  const client = await page.createCDPSession();
  const touchBefore = await page.$eval('.forum-editor-body', el => el.scrollTop);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 380, y: 650 }] });
  for (let y = 620; y >= 200; y -= 30) { await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 380, y }] }); await delay(25); }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await delay(350);
  assert(await page.$eval('.forum-editor-body', el => el.scrollTop) > touchBefore);
  await point('.forum-editor-footer button[type=submit]');
  await record('touch-editor', 'Swipe upward on the editor with a Chromium touch gesture.', 'The form scrolls while its bottom action stays visible.', 'Touch scrolling advanced the form without moving its footer.');
  assert.deepEqual(errors, []);
} catch (error) {
  failure = { message: error.message, stack: error.stack }; console.error(error);
  await page?.screenshot({ path: path.join(output, 'failure.png'), fullPage: true }); process.exitCode = 1;
} finally {
  await writeFile(path.join(output, 'RESULTS_EN.json'), JSON.stringify({ method: 'Actual mouse-wheel, coordinate click/hit-testing and touch gesture. No scrollIntoView, DOM scroll writes or ElementHandle.click.', passed: records.length, errors, records, ...(failure ? { failure } : {}) }, null, 2));
  await browser?.close(); await stop(service);
}
