// Real mouse/wheel/touch acceptance against disposable data only.
import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import puppeteer from 'puppeteer-core';
import { root, backend, python, stop, waitFor } from './local_runtime.js';

const output = path.resolve(process.env.SPRINT3_TEST_OUTPUT || 'docs/beta/sprint3/browser');
const site = path.resolve(process.env.SPRINT3_TEST_SITE || '.cache/sprint3-site');
const isolated = path.join(root, '.cache', `sprint3-${Date.now()}`);
await mkdir(path.join(output, 'images'), { recursive: true }); await mkdir(isolated, { recursive: true });
const port = await new Promise(resolve => { const server = createServer(); server.listen(0, '127.0.0.1', () => { const port = server.address().port; server.close(() => resolve(port)); }); });
const base = `http://127.0.0.1:${port}`;
const environment = { ...process.env, CAMPUSLINK_APP_ENV: 'test', CAMPUSLINK_DEBUG: 'false',
  CAMPUSLINK_DATABASE_URL: `sqlite:///${path.join(isolated, 'acceptance.db').replaceAll('\\', '/')}`,
  CAMPUSLINK_UPLOAD_DIR: path.join(isolated, 'uploads'), CAMPUSLINK_UPLOAD_STORAGE: 'local',
  CAMPUSLINK_FRONTEND_DIST: site, CAMPUSLINK_SEED_DEMO_DATA: 'false', CAMPUSLINK_AUTO_CREATE_TABLES: 'true',
  CAMPUSLINK_JWT_SECRET_KEY: randomUUID() + randomUUID() };
const records = [], runtimeErrors = [], categoryDetails = [];
let service, browser, page, failure, restarts = 0;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function start() {
  service = spawn(python, ['-m', 'uvicorn', 'src.main:app', '--host', '127.0.0.1', '--port', String(port)], {
    cwd: backend, env: environment, windowsHide: true, stdio: 'ignore' });
  await waitFor(base + '/api/health', service);
}
async function restart() { await stop(service); restarts++; await start(); }
async function api(route, method = 'GET', body, token) {
  const response = await fetch(base + '/api' + route, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const data = await response.json(); assert(response.ok, `${route}: ${JSON.stringify(data)}`); return data.data;
}
async function go(route) { await page.goto(base + route, { waitUntil: 'networkidle0' }); }
async function loaded() { await page.waitForFunction(() => {
  const related = document.querySelector('.related-content'), segments = location.pathname.split('/');
  return related?.getAttribute('aria-busy') === 'false' && related.dataset.sourceId === segments[2] && related.dataset.kind === (segments[1] === 'product' ? 'product' : 'post');
}); }
async function locationIs(pathname) { await page.waitForFunction(p => location.pathname === p, {}, pathname); await loaded(); }
async function physicalPoint(selector) {
  await page.waitForSelector(selector);
  return page.$eval(selector, el => {
    const r = el.getBoundingClientRect(), frame = document.querySelector('#app-mobile-frame').getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
    return { x, y, top: r.top, visible: r.width > 0 && r.height > 0 && r.left >= frame.left - 1 && r.right <= frame.right + 1 && y >= 0 && y < innerHeight && (hit === el || el.contains(hit)) };
  });
}
async function wheel(scroller, deltaY) {
  const p = await page.$eval(scroller, el => {
    const r = el.getBoundingClientRect(), f = document.querySelector('#app-mobile-frame').getBoundingClientRect();
    return { x: Math.min(r.right, f.right) - 6, y: (Math.max(r.top, f.top) + Math.min(r.bottom, f.bottom, innerHeight)) / 2 };
  });
  await page.mouse.move(p.x, p.y); await page.mouse.wheel({ deltaY }); await delay(150);
}
async function reach(selector, scroller = '.app-scroll-viewport') {
  for (let i = 0; i < 35; i++) {
    const p = await physicalPoint(selector); if (p.visible) return p;
    const top = await page.$eval(scroller, el => el.getBoundingClientRect().top);
    await wheel(scroller, p.top < top + 30 ? -180 : 180);
  }
  throw new Error(`Cannot reach with a wheel: ${selector}`);
}
async function click(selector, scroller) { const p = await reach(selector, scroller); if (page.viewport()?.hasTouch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); }
async function fill(selector, value, scroller) {
  await click(selector, scroller); await page.keyboard.down('Control'); await page.keyboard.press('A'); await page.keyboard.up('Control'); await page.keyboard.type(value);
}
async function record(id, steps, expected, actual, screenshot = true) {
  await delay(200);
  const image = screenshot ? `images/${id}.png` : undefined;
  if (image) await page.screenshot({ path: path.join(output, image) });
  records.push({ id, result: 'PASS', steps, expected, actual, ...(image ? { screenshot: image } : {}) });
  console.log(`PASS ${id}: ${typeof actual === 'string' ? actual : JSON.stringify(actual)}`);
}
async function idsInRelated(prefix) {
  return page.$$eval('.related-card', (els, prefix) => els.map(el => Number(new URL(el.href).pathname.replace(prefix, ''))), prefix);
}
async function waitCards(titles) {
  await page.waitForFunction(expected => {
    const actual = [...document.querySelectorAll('.product-card .product-title')].map(el => el.textContent.trim()).sort();
    return JSON.stringify(actual) === JSON.stringify([...expected].sort());
  }, {}, titles);
}
const profiles = [
  { name: 'mobile-320', width: 320, height: 568 }, { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-440', width: 440, height: 956 }, { name: 'short-height', width: 390, height: 420 },
  { name: 'desktop', width: 1280, height: 900 }, { name: 'landscape', width: 844, height: 390 },
];

try {
  await start();
  const username = `sprint3_${Date.now()}`, password = 'Sprint3Acceptance123!';
  await api('/auth/register', 'POST', { username, password, email: `${username}@example.com` });
  const { token } = await api('/auth/login', 'POST', { username, password });
  const tags = await api('/tags');
  const makeProduct = changes => api('/products', 'POST', { title: 'Sprint3 textbook', price: 20, category: '教材', location: '福州大学旗山校区 图书馆', tag_ids: [tags[0].id], ...changes }, token);
  const makeGuide = changes => api('/forum/posts', 'POST', { title: '高数复习与教材选择', content: '整理课堂笔记，结合章节练习，选择合适的教材。', category: '学习', tag_ids: [tags[0].id], ...changes }, token);
  const wanted = await makeProduct({ title: 'Sprint3 求购高数教材', post_type: 'WANTED', image_url: '', tag_ids: [tags[0].id, tags[1].id], description: '求购一本无缺页的教材。\n'.repeat(15) });
  const sale = await makeProduct({ title: '高数教材出售', location: '福州大学铜盘校区 图书馆', image_url: '/assets/images/goods_math_book.png' });
  const computer = await makeProduct({ title: '计算机教材', tag_ids: [tags[2].id], category: '数码' });
  const closed = await makeProduct({ title: '已关闭的高数求购', post_type: 'WANTED' });
  await api(`/products/${closed.id}/status`, 'PATCH', { status: 'OFFLINE' }, token);
  const guide = await makeGuide({ tag_ids: [tags[0].id, tags[1].id] });
  const anotherGuide = await makeGuide({ title: '另一篇数学学习经验' });
  const unrelated = await makeGuide({ title: '计算机学习经验', tag_ids: [tags[2].id] });
  const untagged = await makeGuide({ title: '未设置主题的校园分享', tag_ids: [] });
  const noMatch = await makeGuide({ title: '暂时没有相关资源的分享', tag_ids: [tags[9].id] });
  const categories = ['全部', '教材', '数码', '生活用品', '毕业季物品', '代步出行', '服饰鞋包', '文体乐器', '其他'];
  for (const category of categories.slice(1)) await makeProduct({ title: `分类验收 ${category}`, category, tag_ids: [] });
  browser = await puppeteer.launch({ executablePath: process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true,
    userDataDir: path.join(isolated, 'edge'), args: ['--no-first-run', '--edge-skip-compat-layer-relaunch'] });
  page = await browser.newPage(); page.setDefaultTimeout(15000);
  await page.setViewport({ width: 390, height: 844 }); page.on('pageerror', e => runtimeErrors.push(e.message));
  await go(`/forum/${guide.id}`); await loaded();
  assert.deepEqual(await idsInRelated('/product/'), [wanted.id, sale.id]);
  await reach(`.related-card[href^="/product/${wanted.id}?"]`);
  await record('S3-01-guide-matches', 'Open a two-tag guide as a signed-out reader and scroll to related resources.', 'Wanted/selling matches are deduplicated and ranked; closed/unrelated items are absent.', 'Only the two matching available resources appeared, with the two-tag wanted post first.');
  await click(`.related-card[href^="/product/${wanted.id}?"]`); await locationIs(`/product/${wanted.id}`);
  assert.deepEqual(await idsInRelated('/forum/'), [guide.id, anotherGuide.id]);
  await reach(`.related-card[href^="/forum/${guide.id}?"]`, '.detail-scroll-body');
  await record('S3-02-product-matches', 'Follow a related wanted item and scroll to its related guides.', 'Show the matching guide first and no unrelated guide.', 'Both matching guides appeared in the defined rank order.');
  await click('.detail-header [aria-label="返回"]'); await locationIs(`/forum/${guide.id}`);
  await record('S3-03-guide-return', 'Use the product header return control after guide-to-product navigation.', 'Return to the originating guide.', 'The original guide was restored.');

  const market = '/idle?' + new URLSearchParams({ campus: '旗山校区', post_type: 'WANTED', category: '教材', tag_id: String(tags[0].id), keyword: 'Sprint3' });
  await go(market); await waitCards([wanted.title]);
  await click('.product-card'); await locationIs(`/product/${wanted.id}`);
  await click(`.related-card[href^="/forum/${guide.id}?"]`, '.detail-scroll-body'); await locationIs(`/forum/${guide.id}`);
  await page.reload({ waitUntil: 'networkidle0' }); await loaded();
  await click('.forum-heading a'); await locationIs(`/product/${wanted.id}`);
  await click('.detail-header [aria-label="返回"]');
  await page.waitForFunction(() => location.pathname === '/idle'); await waitCards([wanted.title]);
  assert.equal(new URL(page.url()).pathname + new URL(page.url()).search, market);
  await record('S3-04-filtered-roundtrip', 'Combine five market filters; follow product → guide; refresh; return twice.', 'Restore the exact market query and matching result.', 'Campus/type/category/tag/keyword and the original result survived cross-module navigation and refresh.');

  const forum = '/forum?' + new URLSearchParams({ category: '学习', tag_id: String(tags[0].id), keyword: '高数' });
  await go(forum); await click('.forum-post-card'); await locationIs(`/forum/${guide.id}`);
  await click(`.related-card[href^="/product/${sale.id}?"]`); await locationIs(`/product/${sale.id}`);
  await click('.detail-header [aria-label="返回"]'); await locationIs(`/forum/${guide.id}`);
  await click('.forum-heading a'); await page.waitForFunction(() => location.pathname === '/forum');
  assert.equal(new URL(page.url()).pathname + new URL(page.url()).search, forum);
  await record('S3-05-forum-roundtrip', 'Start from a filtered forum and follow guide → selling item → back twice.', 'Retain forum keyword/category/tag filters.', 'The original forum URL was restored exactly.');

  await go(`/forum/${untagged.id}`); await loaded();
  assert.match(await page.$eval('.related-content', el => el.textContent), /尚未添加共享标签/);
  await record('S3-06-untagged', 'Open a legacy-style untagged guide.', 'A useful empty message appears without invented recommendations.', 'No related card appeared; the empty message explained the missing tags.');
  await go(`/forum/${noMatch.id}`); await loaded();
  assert.match(await page.$eval('.related-content', el => el.textContent), /暂时没有匹配/);
  await record('S3-07-no-match', 'Open a tagged guide with no matching resources.', 'Show the no-match state and preserve the guide.', 'The guide remained readable with an explicit no-match message.');

  let failRelated = true;
  await page.setRequestInterception(true);
  const intercept = request => {
    if (request.url().endsWith(`/products/${wanted.id}/related-guides`) && failRelated) {
      void request.respond({ status: 503, contentType: 'application/json', body: JSON.stringify({ code: 503, message: 'Related service unavailable', data: null }) });
    } else void request.continue();
  };
  page.on('request', intercept);
  await go(`/product/${wanted.id}`); await loaded();
  assert.match(await page.$eval('.related-content', el => el.textContent), /Related service unavailable/);
  assert.equal(await page.$eval('.item-title', el => el.textContent), wanted.title);
  failRelated = false; await click('.related-state button', '.detail-scroll-body'); await loaded();
  assert.deepEqual(await idsInRelated('/forum/'), [guide.id, anotherGuide.id]);
  await record('S3-08-retry', 'Fail only the related-content request; keep the main detail visible; retry with a real click.', 'An independent error and retry recover the cards.', 'The product remained readable and retry recovered both guides.');
  page.off('request', intercept); await page.setRequestInterception(false);

  for (const profile of profiles) {
    await page.setViewport({ width: profile.width, height: profile.height, isMobile: profile.name === 'mobile-320', hasTouch: profile.name === 'mobile-320' });
    await go('/idle');
    const details = [];
    for (const category of categories) {
      const index = categories.indexOf(category) + 1;
      await click(`.cat-tab-pill:nth-child(${index})`);
      await page.waitForFunction(cat => (new URLSearchParams(location.search).get('category') || '全部') === cat, {}, category);
      const expected = await api('/products?' + new URLSearchParams(category === '全部' ? {} : { category }));
      await waitCards(expected.map(p => p.title));
      assert.equal(await page.$eval(`.cat-tab-pill:nth-child(${index})`, el => el.getAttribute('aria-pressed')), 'true');
      const size = await page.$eval(`.cat-tab-pill:nth-child(${index})`, el => ({ width: el.offsetWidth, height: el.offsetHeight }));
      assert(size.height >= 44 && size.width >= 44);
      details.push({ category, matching_count: expected.length, button_size: size });
    }
    const fits = await page.$eval('.category-tabs-wrapper', el => el.scrollWidth <= el.clientWidth + 1);
    assert(fits);
    categoryDetails.push({ profile, categories: details });
    await record(`S3-09-categories-${profile.name}`, 'Select every category using real wheel input and coordinate mouse clicks (touch taps at 320px).', 'All categories are discoverable, selectable and change the actual result list.', { viewport: profile, categories_checked: details.length, touch_taps: profile.name === 'mobile-320', no_horizontal_category_overflow: fits });
    await go(`/product/${wanted.id}`); await loaded();
    await click(`.related-card[href^="/forum/${guide.id}?"]`, '.detail-scroll-body'); await locationIs(`/forum/${guide.id}`);
    const contained = await page.$eval('.related-content', el => { const r = el.getBoundingClientRect(), f = document.querySelector('#app-mobile-frame').getBoundingClientRect(); return r.left >= f.left - 1 && r.right <= f.right + 1 && el.scrollWidth <= el.clientWidth + 1; });
    assert(contained);
    await click(`.related-card[href^="/product/${sale.id}?"]`); await locationIs(`/product/${sale.id}`);
    await reach(`.related-card[href^="/forum/${guide.id}?"]`, '.detail-scroll-body');
    await record(`S3-10-related-${profile.name}`, 'Scroll and physically follow related cards in both directions.', 'Cards remain within the phone frame and can be physically activated.', { viewport: profile, cross_module_clicks: 2, contained });
    assert(page.url().length < 500, 'Navigation context must not grow recursively.');
  }

  await page.setViewport({ width: 390, height: 844 });
  await go('/idle'); await click('.cat-tab-pill:first-child');
  for (let index = 1; index < categories.length; index++) {
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.textContent.trim()), categories[index]);
    await page.keyboard.press('Space');
    await page.waitForFunction(cat => new URLSearchParams(location.search).get('category') === cat, {}, categories[index]);
  }
  await record('S3-19-keyboard-categories', 'Tab through category buttons and activate each with Space.', 'Native keyboard navigation selects the intended category.', 'All eight non-default categories were keyboard selectable.');
  await go('/login'); await fill('#login-account', username); await fill('#login-password', password);
  await click('.login-form button[type=submit]'); await page.waitForFunction(() => location.pathname !== '/login');
  const editQuery = '?' + new URLSearchParams({ from: `/product/${wanted.id}`, origin: market });
  await go(`/forum/${guide.id}/edit${editQuery}`);
  await click('.picker-bottom button', '.forum-editor-body');
  const options = await page.$$('.picker-options button');
  for (let index = 0; index < options.length; index++) {
    const text = await options[index].evaluate(el => el.textContent.trim());
    if (text === tags[2].name) await click(`.picker-options button:nth-child(${index + 1})`, '.forum-editor-body');
  }
  await click('.forum-editor-footer button[type=submit]'); await locationIs(`/forum/${guide.id}`);
  assert.deepEqual(await idsInRelated('/product/'), [computer.id]);
  await reach('.related-card');
  await record('S3-11-guide-tag-edit', 'Edit a guide through the UI, clear its tags and select Computer, then save.', 'The related cards update to Computer resources only.', 'The saved guide showed the Computer item and removed the old math matches.');
  await api(`/forum/posts/${guide.id}`, 'PUT', { title: guide.title, content: guide.content, category: '学习', tag_ids: [tags[0].id, tags[1].id] }, token);
  await go(`/product/${wanted.id}/edit?` + new URLSearchParams({ from: `/forum/${guide.id}`, origin: forum }));
  await click('.publish-header [aria-label="返回"]'); await locationIs(`/product/${wanted.id}`);
  await click('.detail-header [aria-label="返回"]'); await locationIs(`/forum/${guide.id}`);
  await record('S3-12-editor-cancel-context', 'Enter a related product editor; cancel; use the detail return action.', 'Cancellation retains the originating guide context.', 'Cancel returned to the product, and its return action restored the guide.');

  await go(`/product/${wanted.id}/edit?` + new URLSearchParams({ from: `/forum/${guide.id}`, origin: forum }));
  await click('.picker-bottom button', '.publish-body');
  await click('.picker-options button:nth-child(3)', '.publish-body');
  await click('.footer-submit-btn'); await locationIs(`/product/${wanted.id}`);
  assert.deepEqual(await idsInRelated('/forum/'), [unrelated.id]);
  await reach('.related-card', '.detail-scroll-body');
  await record('S3-20-product-tag-edit', 'Edit the wanted item through its form, change its shared tag to Computer and save.', 'The product detail shows only currently matched Computer guides.', 'The saved product removed math recommendations and displayed the Computer guide.');
  await api(`/products/${wanted.id}`, 'PUT', { tag_ids: [tags[0].id, tags[1].id] }, token);

  for (const status of ['OFFLINE', 'AVAILABLE']) {
    await api(`/products/${wanted.id}/status`, 'PATCH', { status }, token);
    await go(`/forum/${guide.id}`); await loaded();
    const ids = await idsInRelated('/product/'); assert.equal(ids.includes(wanted.id), status === 'AVAILABLE');
    await record(`S3-13-status-${status.toLowerCase()}`, `Change the wanted item to ${status} and reload its related guide.`, 'Closed wanted items disappear; reopening restores the match.', { wanted_in_related: ids.includes(wanted.id), status });
  }
  await api(`/forum/posts/${anotherGuide.id}`, 'DELETE', undefined, token);
  await go(`/product/${wanted.id}`); await loaded();
  assert.deepEqual(await idsInRelated('/forum/'), [guide.id]);
  await record('S3-14-guide-delete', 'Delete a matched guide and refresh the product detail.', 'The deleted guide is absent from recommendations.', 'Only the surviving guide remained.');
  await api(`/products/${sale.id}`, 'DELETE', undefined, token);
  await go(`/forum/${guide.id}`); await loaded();
  assert.deepEqual(await idsInRelated('/product/'), [wanted.id]);
  await record('S3-15-product-delete', 'Delete a matched selling item and refresh the guide.', 'The deleted resource is absent.', 'Only the available wanted item remained.');

  await restart(); await go(`/forum/${guide.id}`); await loaded();
  assert.deepEqual(await idsInRelated('/product/'), [wanted.id]);
  assert.equal((await api('/users/me', 'GET', undefined, token)).username, username);
  await record('S3-16-restart', 'Stop and restart the isolated service, then reload the guide.', 'Stored tags, relations and the account persist.', 'The same guide/wanted match and user account survived the real service restart.');

  await go('/idle'); await click('[aria-label="校区筛选"]');
  await click('.filter-select-option[data-value="铜盘校区"]', '.filter-select-options');
  await page.waitForFunction(() => new URLSearchParams(location.search).get('campus') === '铜盘校区');
  assert.match(await page.$eval('.campus-switch', el => el.textContent), /交易校区/);
  await go('/forum');
  assert.match(await page.$eval('.forum-subtitle', el => el.textContent), /全校共享/);
  assert.equal(await page.$('[aria-label="校区筛选"]'), null);
  assert((await page.$eval('.forum-posts', el => el.textContent)).includes(guide.title));
  await record('S3-17-campus-scope', 'Select a transaction campus, then browse the forum.', 'The selector is explicitly market-only and guides remain shared.', 'Market labeling and the forum scope explanation matched the implemented behavior.');

  await go(`/product/${wanted.id}?` + new URLSearchParams({ from: '//example.com' })); await loaded();
  await click('.detail-header [aria-label="返回"]'); await page.waitForFunction(() => location.pathname === '/idle');
  assert.equal(new URL(page.url()).origin, base);
  await record('S3-18-invalid-return', 'Open a detail with an external-looking return query; use Back.', 'Fall back to the local market without leaving the app.', 'The return action stayed inside the application.');

  const longGuide = await makeGuide({ title: '长标题关联内容验收', tag_ids: [tags[8].id] });
  const longProducts = [];
  for (let i = 0; i < 7; i++) {
    longProducts.push(await makeProduct({ title: `${i} ${'运动健身器材与校园生活经验'.repeat(7)}`.slice(0, 30), description: '场地与物品详情。'.repeat(20), post_type: 'WANTED', image_url: '', tag_ids: [tags[8].id] }));
    await makeGuide({ title: `${i} ${'运动健身经验与资源选择建议'.repeat(7)}`, content: '实用经验。'.repeat(60), tag_ids: [tags[8].id] });
  }
  await page.setViewport({ width: 320, height: 568 });
  await go(`/forum/${longGuide.id}`); await loaded();
  assert.equal((await idsInRelated('/product/')).length, 6);
  await reach('.related-card:last-child');
  assert(await page.$eval('.related-content', el => el.scrollWidth <= el.clientWidth + 1));
  await record('S3-21-long-guide-cards', 'At 320px, open a guide with seven long-title matches and wheel to the last returned card.', 'Show the six-card limit, wrap long text and keep the last card reachable.', 'Six unique related resources fit the narrow frame; the final card was physically reachable.');
  await click('.related-card:last-child'); await page.waitForFunction(() => location.pathname.startsWith('/product/')); await loaded();
  assert.equal((await idsInRelated('/forum/')).length, 6);
  await reach('.related-card:last-child', '.detail-scroll-body');
  assert(await page.$eval('.related-content', el => el.scrollWidth <= el.clientWidth + 1));
  await record('S3-22-long-product-cards', 'Follow a long-title related product and wheel through its six long guide cards.', 'The inner detail scroller keeps every card reachable without horizontal overflow.', 'The final long guide card remained within the frame and could be reached with a real wheel.');
  assert.deepEqual(runtimeErrors, []);
} catch (error) {
  failure = error; console.error(error);
  if (page) await page.screenshot({ path: path.join(output, 'failure.png') }).catch(() => {});
} finally {
  await writeFile(path.join(output, 'RESULTS_EN.json'), JSON.stringify({ checked_at_utc: new Date().toISOString(), result: failure ? 'FAIL' : 'PASS',
    passed: records.length, failed: failure ? 1 : 0, records, category_matrix: categoryDetails, runtime_errors: runtimeErrors, actual_service_restarts: restarts,
    ...(failure ? { failure: String(failure.stack || failure) } : {}), environment: 'Windows / isolated SQLite / Microsoft Edge; coordinate clicks and real wheel input; not a human usability study' }, null, 2));
  await browser?.close(); await stop(service);
}
if (failure) process.exitCode = 1;
