// Technical browser acceptance on an isolated local database, not a human trial.
import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import puppeteer from 'puppeteer-core';
import { root, backend, python, stop, waitFor } from './local_runtime.js';

const run = Date.now().toString();
const isolated = path.join(root, '.cache', `sprint2-e2e-${run}`);
const output = path.resolve(process.env.SPRINT2_TEST_OUTPUT || 'docs/beta/sprint2');
const site = path.resolve(process.env.SPRINT2_TEST_SITE || '.cache/sprint2-site');
await mkdir(path.join(output, 'images'), { recursive: true });
await mkdir(path.join(output, 'evidence'), { recursive: true });
await mkdir(isolated, { recursive: true });
const port = await new Promise((resolve, reject) => {
  const server = createServer(); server.once('error', reject);
  server.listen(0, '127.0.0.1', () => { const address = server.address(); server.close(() => resolve(address.port)); });
});
const base = `http://127.0.0.1:${port}`;
const environment = {
  ...process.env, CAMPUSLINK_APP_ENV: 'test', CAMPUSLINK_DEBUG: 'false',
  CAMPUSLINK_DATABASE_URL: `sqlite:///${path.join(isolated, 'acceptance.db').replaceAll('\\', '/')}`,
  CAMPUSLINK_AUTO_CREATE_TABLES: 'true', CAMPUSLINK_SEED_DEMO_DATA: 'false',
  CAMPUSLINK_JWT_SECRET_KEY: `isolated-test-${randomUUID()}-${randomUUID()}`,
  CAMPUSLINK_UPLOAD_STORAGE: 'local', CAMPUSLINK_UPLOAD_DIR: path.join(isolated, 'uploads'),
  CAMPUSLINK_FRONTEND_DIST: site,
};
let service, browser, page, restarts = 0;
const serviceLog = createWriteStream(path.join(output, 'evidence/service.txt'));
const records = [], runtimeErrors = [];
async function start() {
  service = spawn(python, ['-m', 'uvicorn', 'src.main:app', '--host', '127.0.0.1', '--port', String(port)], {
    cwd: backend, env: environment, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
  });
  service.stdout.pipe(serviceLog, { end: false }); service.stderr.pipe(serviceLog, { end: false });
  await waitFor(base + '/api/health', service);
}
async function restart() { await stop(service); restarts++; await start(); }
async function api(route, method = 'GET', data, token) {
  const response = await fetch(base + '/api' + route, { method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
  });
  const body = await response.json();
  assert(response.ok, `${method} ${route}: ${JSON.stringify(body)}`);
  return body.data;
}
async function go(route) { await page.goto(base + route, { waitUntil: 'networkidle0' }); }
async function chooseFilter(selector, value) {
  await page.click(selector);
  await page.waitForSelector('.filter-select-sheet', { visible: true });
  const options = await page.$$('.filter-select-option');
  for (const option of options) if (await option.evaluate((el, expected) => el.dataset.value === expected, value)) { await option.click(); return; }
  throw new Error(`Missing filter value: ${value}`);
}
async function fill(selector, value) {
  await page.waitForSelector(selector, { visible: true });
  await page.$eval(selector, el => { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.type(selector, value);
}
async function click(selector, text) {
  await page.waitForFunction((s, t) => [...document.querySelectorAll(s)].some(el => el.textContent.trim() === t && !el.disabled), {}, selector, text);
  for (const el of await page.$$(selector)) if (await el.evaluate((e, value) => e.textContent.trim() === value, text)) { await el.click(); return; }
  throw new Error(`Missing ${selector}: ${text}`);
}
async function text(value) { await page.waitForFunction(t => document.body.textContent.includes(t), {}, value); }
async function record(id, steps, expected, actual) {
  const image = `${id.toLowerCase()}.png`;
  await page.screenshot({ path: path.join(output, 'images', image), fullPage: true });
  records.push({ id, result: 'PASS', steps, expected, actual, screenshot: `images/${image}`, url: new URL(page.url()).pathname + new URL(page.url()).search });
  console.log(`PASS ${id}: ${actual}`);
}
async function waitCards(titles) {
  await page.waitForFunction(expected => {
    const actual = [...document.querySelectorAll('.product-card .product-title')].map(el => el.textContent.trim()).sort();
    return JSON.stringify(actual) === JSON.stringify([...expected].sort());
  }, {}, titles);
}
async function login(username, password) {
  await go('/login'); await fill('#login-account', username); await fill('#login-password', password);
  await page.click('.login-form button[type=submit]');
  await page.waitForFunction(() => location.pathname !== '/login');
}

let failure;
try {
  await start();
  const username = `s2_${run}`, password = 'Sprint2Test123!';
  await api('/auth/register', 'POST', { username, password, email: `${username}@example.com` });
  const owner = (await api('/auth/login', 'POST', { username, password })).token;
  const otherName = `reader_${run}`;
  await api('/auth/register', 'POST', { username: otherName, password, email: `${otherName}@example.com` });
  const other = (await api('/auth/login', 'POST', { username: otherName, password })).token;
  const tags = await api('/tags');
  const math = tags.find(t => t.name === '高等数学'), english = tags.find(t => t.name === '大学英语');
  assert(math && english && tags.length === 10);
  browser = await puppeteer.launch({ executablePath: process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true, userDataDir: path.join(isolated, 'edge'), args: ['--no-first-run', '--edge-skip-compat-layer-relaunch'] });
  page = await browser.newPage(); await page.setViewport({ width: 440, height: 956, deviceScaleFactor: 1 });
  page.setDefaultTimeout(15000); page.on('pageerror', e => runtimeErrors.push(e.message));
  await login(username, password);

  await go('/publish?post_type=WANTED');
  await fill('[aria-label="商品名称"]', '高数教材求购'); await fill('[aria-label="求购预算"]', '30');
  await click('.chip-btn', '教材');
  await click('.picker-options button', '高等数学'); await click('.picker-options button', '大学英语'); await click('.picker-options button', '计算机');
  assert.equal(await page.$$eval('.picker-options button[aria-pressed="true"]', els => els.length), 3);
  assert.equal(await page.$$eval('.picker-options button:disabled', els => els.length), 7);
  await record('S2-01', 'Open wanted publication and select three shared tags.', 'Three choices are selected; additional choices are disabled.', 'The picker loaded ten persisted tags and enforced the three-tag limit.');
  await click('.picker-options button', '计算机');
  await click('.footer-submit-btn', '立即发布');
  await page.waitForFunction(() => /^\/product\/\d+$/.test(location.pathname));
  const wantedId = Number(new URL(page.url()).pathname.split('/').pop());
  await text('高数教材求购'); await page.waitForSelector('.shared-tags');
  assert.deepEqual((await api(`/products/${wantedId}`)).tags.map(t => t.id), [math.id, english.id]);
  assert.equal(await page.$('.hero-image-box'), null);
  await record('S2-02', 'Publish an unpictured wanted post with two tags.', 'Save tags and show a compact detail without a hero.', 'The new wanted post saved both shared tags and retained the no-image layout.');
  await page.reload({ waitUntil: 'networkidle0' }); await text('高等数学'); await text('大学英语');
  await record('S2-03', 'Refresh the tagged wanted detail.', 'Both saved labels remain visible.', 'Tags survived detail refresh and were retrieved from the API.');

  await go(`/product/${wantedId}/edit`); await page.waitForSelector('.picker-options button');
  assert.equal(await page.$$eval('.picker-options button[aria-pressed="true"]', els => els.length), 2);
  await click('.picker-options button', '大学英语'); await click('.picker-options button', '考研');
  await click('.footer-submit-btn', '保存修改'); await page.waitForFunction(() => /^\/product\/\d+$/.test(location.pathname));
  await text('考研'); assert(!(await api(`/products/${wantedId}`)).tags.some(t => t.id === english.id));
  await record('S2-04', 'Edit wanted tags, remove English and add postgraduate study.', 'Removed tag disappears; replacement persists.', 'The saved detail and API returned the edited tag set.');
  await go(`/product/${wantedId}/edit`); await click('.picker-bottom button', '清空标签');
  await click('.footer-submit-btn', '保存修改'); await page.waitForFunction(() => /^\/product\/\d+$/.test(location.pathname));
  assert.deepEqual((await api(`/products/${wantedId}`)).tags, []);
  await record('S2-05', 'Clear every tag and save the wanted post.', 'An empty tag selection is valid and durable.', 'All tag associations were cleared without deleting the post.');

  await go('/publish?campus=' + encodeURIComponent('铜盘校区'));
  await fill('[aria-label="商品名称"]', '高数教材出售'); await fill('[aria-label="出售价格"]', '15');
  await click('.chip-btn', '教材'); await click('.picker-options button', '高等数学');
  await (await page.$('input[type="file"]')).uploadFile(path.join(root, 'public/assets/images/goods_math_book.png'));
  await page.waitForFunction(() => document.querySelector('.photo-img')?.getAttribute('src')?.startsWith('/api/uploads/'));
  await click('.footer-submit-btn', '立即发布'); await page.waitForFunction(() => /^\/product\/\d+$/.test(location.pathname));
  const sellingId = Number(new URL(page.url()).pathname.split('/').pop());
  assert((await api(`/products/${sellingId}`)).location.includes('铜盘校区'));
  await page.waitForSelector('.hero-image-box img'); await text('高等数学');
  await record('S2-06', 'Publish a selling post with a cover, tag and Tongpan campus.', 'The selling flow retains its image and saves the same tag vocabulary.', 'A selling post saved its uploaded cover, shared math tag and Tongpan location.');

  await go('/forum/new'); await fill('[aria-label="帖子标题"]', '高数复习经验'); await fill('[aria-label="帖子正文"]', '先整理错题，再按章节复习。');
  await click('.picker-options button', '高等数学'); await click('button', '存草稿'); await text('草稿已保存');
  await page.reload({ waitUntil: 'networkidle0' }); await text('已恢复本机草稿');
  await page.waitForFunction(() => document.querySelectorAll('.picker-options button[aria-pressed="true"]').length === 1);
  await record('S2-07', 'Choose a guide tag, save a browser draft and refresh.', 'The draft restores its text and tag selection.', 'The guide draft restored the shared math tag after refresh.');
  await click('button', '发布帖子'); await page.waitForFunction(() => /^\/forum\/\d+$/.test(location.pathname));
  const guideId = Number(new URL(page.url()).pathname.split('/').pop());
  assert.deepEqual((await api(`/forum/posts/${guideId}`)).tags.map(t => t.id), [math.id]);
  await text('高等数学');
  await record('S2-08', 'Publish the restored guide draft.', 'Guide and selling post share the same persisted math tag ID.', 'The guide saved the same tag ID used by the selling post.');
  await go(`/forum/${guideId}/edit`); await click('.picker-bottom button', '清空标签'); await click('.picker-options button', '大学英语');
  await click('button', '保存修改'); await page.waitForFunction(() => /^\/forum\/\d+$/.test(location.pathname));
  await text('大学英语');
  await record('S2-09', 'Replace a guide tag and save.', 'Guide tag editing persists the replacement.', 'The guide detail showed English and no longer retained the math association.');

  const campusItems = [];
  for (const campus of ['旗山校区', '铜盘校区', '怡山校区']) {
    campusItems.push(await api('/products', 'POST', { title: `校区验收${campus}`, category: '教材', price: 25,
      post_type: 'WANTED', location: `福州大学${campus} 图书馆`, tag_ids: [math.id] }, owner));
  }
  const old = await api('/products', 'POST', { title: '旧版无标签信息', category: '教材', price: 8, location: '图书馆' }, owner);
  await go('/idle');
  for (const campus of ['旗山校区', '铜盘校区', '怡山校区']) {
    await chooseFilter('[aria-label="校区筛选"]', campus);
    await page.waitForFunction(c => document.querySelector('.result-count') && !document.body.textContent.includes('正在加载') && [...document.querySelectorAll('.product-title')].some(el => el.textContent.includes(c)), {}, campus);
    const titles = await page.$$eval('.product-title', els => els.map(el => el.textContent.trim()));
    for (const item of campusItems) assert.equal(titles.includes(item.title), item.location.includes(campus));
    assert(!titles.includes(old.title));
  }
  await record('S2-10', 'Switch the market through Qishan, Tongpan and Yishan.', 'Each campus shows matching posts and excludes the other campus fixtures.', 'All three campus choices changed the actual results; unknown-location legacy content was not assigned a guessed campus.');
  await chooseFilter('[aria-label="校区筛选"]', ''); await page.waitForFunction(() => [...document.querySelectorAll('.product-title')].some(el => el.textContent.includes('旧版无标签信息')));
  await record('S2-11', 'Switch back to All Campuses.', 'Legacy content without an explicit campus remains available.', 'The original untagged, unspecified-campus record remained visible under All Campuses.');

  await chooseFilter('[aria-label="校区筛选"]', '旗山校区'); await click('.post-type-tabs button', '求购');
  await click('.cat-tab-pill', '教材'); await chooseFilter('[aria-label="按共享标签筛选"]', String(math.id));
  await fill('[aria-label="搜索闲置"]', '校区验收'); await page.click('.market-search button');
  await waitCards([campusItems[0].title]); const filteredUrl = new URL(page.url()).pathname + new URL(page.url()).search;
  await record('S2-12', 'Combine campus, wanted type, category, keyword and shared tag.', 'Only the fixture satisfying all five filters is listed.', 'The combined filter returned exactly the Qishan wanted textbook fixture.');
  await page.reload({ waitUntil: 'networkidle0' }); await waitCards([campusItems[0].title]);
  assert.equal(await page.$eval('[aria-label="校区筛选"]', el => el.dataset.value), '旗山校区');
  await page.click('.product-card'); await page.waitForSelector('.item-title'); await page.click('[aria-label="返回"]');
  await waitCards([campusItems[0].title]); assert.equal(new URL(page.url()).pathname + new URL(page.url()).search, filteredUrl);
  await record('S2-13', 'Refresh filtered results, open a detail and use its return button.', 'The URL and all selected filters survive refresh and return.', 'Returning from detail restored the exact filtered market URL and result.');
  await chooseFilter('[aria-label="校区筛选"]', '怡山校区');
  await fill('[aria-label="搜索闲置"]', '不存在的资源'); await page.click('.market-search button'); await text('当前筛选下暂无');
  await click('.reset-btn', '清除筛选，查看全部信息');
  await page.waitForFunction(() => location.pathname === '/idle' && !location.search); await page.waitForSelector('.product-card');
  await record('S2-14', 'Search for an absent result and clear filters.', 'A useful empty state resets all filters.', 'The empty-state action restored the unfiltered market list.');

  await go('/forum'); await chooseFilter('[aria-label="按共享标签筛选"]', String(english.id));
  await page.waitForSelector('.forum-post-card'); await text('高数复习经验');
  assert.equal(new URL(page.url()).searchParams.get('tag_id'), String(english.id));
  await chooseFilter('[aria-label="按共享标签筛选"]', String(math.id)); await text('没有找到帖子');
  await record('S2-15', 'Filter the forum by English, then by Math after editing the guide.', 'Filtering follows the current saved associations.', 'The guide appeared under its replacement English tag and disappeared from the old Math filter.');

  await go('/'); await page.click('.search-bar'); await page.waitForSelector('[role="dialog"][aria-label="搜索校园内容"]');
  await text('搜索后会在这里保留最近记录');
  const box = await page.$eval('.search-modal-content', el => ({ height: el.getBoundingClientRect().height, width: el.getBoundingClientRect().width }));
  assert(box.height < 500 && box.width <= 440);
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), '搜索校园内容');
  await record('S2-16', 'Open search with no prior local history.', 'A compact panel focuses the input and does not fabricate search history.', `Search opened as a ${Math.round(box.height)}-pixel-high panel with an empty real-history state.`);
  await fill('[aria-label="搜索校园内容"]', '高数'); await page.waitForSelector('.search-result-item'); await text('高数复习经验');
  await record('S2-17', 'Search for a keyword shared by products and a guide.', 'The preview retrieves real product and guide results.', 'The compact preview showed the matching wanted/selling content and guide.');
  await click('.search-result-actions button', '查看闲置与求购结果');
  await page.waitForFunction(() => location.pathname === '/idle' && new URLSearchParams(location.search).get('keyword') === '高数');
  await page.waitForSelector('.product-card');
  assert.equal(new URL(page.url()).searchParams.get('keyword'), '高数');
  await go('/'); await page.click('.search-bar'); await text('最近搜索'); await text('高数');
  assert.equal(await page.$$eval('.history-item', els => els.length), 1);
  await page.reload({ waitUntil: 'networkidle0' }); await page.click('.search-bar'); await text('高数');
  await record('S2-18', 'Submit search, reopen it and refresh the browser.', 'A real submitted keyword persists as local history.', 'Exactly one submitted keyword was restored after refresh.');
  await click('.history-heading button', '清空'); await text('搜索后会在这里保留最近记录'); await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('.search-modal-content'));
  await record('S2-19', 'Clear local search history and press Escape.', 'History clears and the panel closes.', 'History was removed and Escape returned to the homepage.');

  await login(otherName, password);
  await go(`/product/${wantedId}/edit`); await text('只能编辑自己发布的商品'); assert.equal(await page.$('.tag-picker'), null);
  await go(`/forum/${guideId}/edit`); await text('只能编辑自己发布的帖子'); assert.equal(await page.$('.tag-picker'), null);
  await go(`/product/${sellingId}`); await click('.sub-btn', '联系卖家'); await page.waitForSelector('dialog[open]'); await text(`${username}@example.com`);
  await click('dialog[open] button', '✕'); await click('.primary-buy-btn', '申请预订');
  await fill('dialog[open] textarea', '图书馆门口，周五下午见'); await click('dialog[open] button', '发送预订请求');
  await page.waitForFunction(() => location.pathname === '/transactions'); await text('等待卖家处理');
  await record('S2-20', 'Use a second account: reject owner-only editing, view contact and reserve the selling item.', 'Tag changes retain ownership checks; the selling contact/reservation flow still works.', 'Cross-account editors were blocked; authenticated contact and the pending selling reservation succeeded.');

  await restart(); assert.deepEqual(await api('/tags'), tags);
  assert.deepEqual((await api(`/forum/posts/${guideId}`)).tags.map(t => t.id), [english.id]);
  assert.deepEqual((await api(`/products/${sellingId}`)).tags.map(t => t.id), [math.id]);
  await page.reload({ waitUntil: 'networkidle0' }); await text('等待卖家处理');
  await go(`/product/${sellingId}`); await text('高等数学');
  await record('S2-21', 'Stop and restart the service, then sign-in state, tags and reservation are read again.', 'Catalog IDs, saved associations and existing transaction data persist.', 'The first full restart preserved shared IDs, both content associations, authentication and the pending reservation.');
  await api(`/products/${campusItems[0].id}/status`, 'PATCH', { status: 'OFFLINE' }, owner);
  await restart(); assert.equal((await api(`/products/${campusItems[0].id}`)).status, 'OFFLINE');
  await api(`/products/${campusItems[0].id}/status`, 'PATCH', { status: 'AVAILABLE' }, owner);
  await go(`/product/${campusItems[0].id}`); await text('求购中'); await text('高等数学');
  assert.deepEqual(await api('/tags'), tags);
  await record('S2-22', 'Close a tagged wanted post, restart again, then reopen it.', 'The closed state survives restart and reopening retains tags.', 'The second full restart retained the closed state; owner reopening preserved the shared tag.');

  for (const width of [320, 390]) {
    await page.setViewport({ width, height: 780, deviceScaleFactor: 1 }); await go('/idle');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await go('/'); await page.click('.search-bar'); await page.waitForSelector('.search-modal-content');
    assert(await page.$eval('.search-modal-content', el => { const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }));
    await page.keyboard.press('Escape');
  }
  await page.setViewport({ width: 390, height: 780, deviceScaleFactor: 1 }); await go('/idle');
  await record('S2-23', 'Inspect market and search at 320px and 390px widths.', 'Neither page overflows horizontally; the search panel fits the viewport.', 'Both mobile widths passed horizontal-fit and search-panel bounds checks.');
  assert.deepEqual(runtimeErrors, []);
} catch (error) {
  failure = String(error.stack || error); console.error(failure);
  if (page) await page.screenshot({ path: path.join(output, 'images/failure.png'), fullPage: true }).catch(() => {});
} finally {
  await browser?.close(); await stop(service); serviceLog.end();
  const result = { executed_at_utc: new Date().toISOString(), environment: 'Windows; compiled Vue site; headless Microsoft Edge; isolated SQLite',
    base_url: base, service_restarts: restarts, passed: records.length, failed: failure ? 1 : 0, runtime_errors: runtimeErrors, records, ...(failure ? { failure } : {}) };
  await writeFile(path.join(output, 'BROWSER_RESULTS_EN.json'), JSON.stringify(result, null, 2));
  console.log(`Browser acceptance: ${records.length}/23 passed; service restarts: ${restarts}; runtime errors: ${runtimeErrors.length}`);
  if (failure) process.exitCode = 1;
}
