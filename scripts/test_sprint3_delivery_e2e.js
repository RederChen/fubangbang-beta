// The orchestrator must start an extracted package with a disposable database.
import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer-core';

assert.equal(process.env.SPRINT3_FRESH_ACCEPTANCE, '1', 'Use only the disposable extracted-package acceptance environment.');
const base = process.env.SPRINT3_DELIVERY_BASE;
assert(base && new URL(base).hostname === '127.0.0.1');
const output = path.resolve(process.env.SPRINT3_DELIVERY_OUTPUT);
await mkdir(path.join(output, 'images'), { recursive: true });
const results = [], errors = [];
const browser = await puppeteer.launch({ executablePath: process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true, userDataDir: path.resolve(`.cache/fresh3-edge-${Date.now()}`), args: ['--no-first-run', '--edge-skip-compat-layer-relaunch'] });
const page = await browser.newPage(); await page.setViewport({ width: 320, height: 568 });
page.on('pageerror', e => errors.push(e.message));
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function api(route, method = 'GET', data, token) {
  const response = await fetch(base + '/api' + route, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(data === undefined ? {} : { body: JSON.stringify(data) }) });
  const body = await response.json(); assert(response.ok, `${route}: ${JSON.stringify(body)}`); return body.data;
}
async function click(selector, scroller = '.app-scroll-viewport', activate = true) {
  for (let i = 0; i < 35; i++) {
    await page.waitForSelector(selector);
    const p = await page.$eval(selector, el => { const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); return { x, y, top: r.top, ok: r.width > 0 && y > 0 && y < innerHeight && (hit === el || el.contains(hit)) }; });
    if (p.ok) { if (activate) await page.mouse.click(p.x, p.y); return; }
    const r = await page.$eval(scroller, el => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; });
    await page.mouse.move(r.right - 5, (r.top + Math.min(r.bottom, 568)) / 2);
    await page.mouse.wheel({ deltaY: p.top < r.top ? -180 : 180 }); await delay(120);
  }
  throw new Error(`Not physically reachable: ${selector}`);
}
async function record(id, steps, expected, actual) {
  await delay(200);
  const screenshot = `images/${id}.png`; await page.screenshot({ path: path.join(output, screenshot) });
  results.push({ id, steps, expected, actual, result: 'PASS', screenshot }); console.log(`PASS ${id}: ${actual}`);
}
async function go(route) { await page.goto(base + route, { waitUntil: 'networkidle0' }); }
let fixture, failure;
try {
  const response = await fetch(base + '/version.json'); const version = await response.json();
  assert.equal(version.version, 'beta-sprint3-20261207');
  const username = 'fresh_sprint3', password = 'FreshSprint3Test123!';
  await api('/auth/register', 'POST', { username, password, email: 'fresh-sprint3@example.com' });
  const { token } = await api('/auth/login', 'POST', { username, password });
  const tags = await api('/tags');
  const item = await api('/products', 'POST', { title: 'Fresh Sprint3 wanted', post_type: 'WANTED', price: 18, image_url: '', category: '教材', location: '福州大学怡山校区 图书馆', tag_ids: [tags[0].id] }, token);
  const guide = await api('/forum/posts', 'POST', { title: 'Fresh guide', content: 'Guide and resource acceptance from the extracted ZIP.', category: '学习', tag_ids: [tags[0].id] }, token);
  fixture = { username, item_id: item.id, guide_id: guide.id, tag_id: tags[0].id };
  await go('/idle');
  assert.match(await page.$eval('.campus-switch', el => el.textContent), /交易校区/);
  assert.equal(await page.$$eval('.cat-tab-pill', els => els.length), 9);
  await record('ZIP-01-version-market', 'Open the extracted compiled site and inspect its version and market.', 'The Sprint 3 identity, nine-category grid and transaction-campus label are served.', 'Version identity matched and the new market layout was present.');
  await click('.cat-tab-pill:last-child'); await page.waitForFunction(() => new URLSearchParams(location.search).get('category') === '其他');
  await record('ZIP-02-category', 'Use a physical click to select the last category at 320px.', 'The final category is reachable and updates the query.', 'Other was selected without a hidden horizontal scroller.');
  await go(`/forum/${guide.id}`); await page.waitForSelector('.related-card');
  await click('.related-card'); await page.waitForFunction(id => location.pathname === `/product/${id}`, {}, item.id);
  await page.waitForSelector('.product-detail-page .related-card');
  assert.equal(await page.$('.hero-image-box'), null);
  await record('ZIP-03-guide-to-wanted', 'Follow a related wanted card from the guide.', 'The compiled delivery opens the wanted detail and its related guides without a fake cover.', 'Guide-to-wanted navigation, reverse recommendations and the no-image layout worked.');
  await click('.related-card', '.detail-scroll-body'); await page.waitForFunction(id => location.pathname === `/forum/${id}`, {}, guide.id);
  await page.waitForSelector('.post-detail-page .related-card');
  await record('ZIP-04-wanted-to-guide', 'Physically follow the reverse related-guide link.', 'Return to the matching guide through a real card.', 'Bidirectional related-card navigation worked in the extracted package.');
  await go('/login'); await click('#login-account'); await page.keyboard.type(username); await click('#login-password'); await page.keyboard.type(password);
  await click('.login-form button[type=submit]'); await page.waitForFunction(() => location.pathname !== '/login');
  await go('/forum/new'); await click('[aria-label="帖子标题"]', '.forum-editor-body'); await page.keyboard.type('Fresh visible publish action');
  await click('[aria-label="帖子正文"]', '.forum-editor-body'); await page.keyboard.type('The editor must scroll and retain its publish button.');
  await click('.picker-options button:first-child', '.forum-editor-body');
  await click('input[aria-label="帖子图片"]', '.forum-editor-body', false);
  await record('ZIP-05-editor-scroll', 'Fill the post editor and physically wheel to the optional-cover field at 320px.', 'The form scrolls while the publish footer remains visible.', 'The bottom of the form and its fixed publish action were reachable.');
  await click('.forum-editor-footer button[type=submit]'); await page.waitForFunction(() => /^\/forum\/\d+$/.test(location.pathname));
  const publishedId = Number(new URL(page.url()).pathname.split('/').pop());
  await page.waitForSelector('.forum-title'); assert.equal((await api(`/forum/posts/${publishedId}`)).title, 'Fresh visible publish action');
  fixture.published_id = publishedId;
  await record('ZIP-06-editor-publish', 'Submit using the physical footer button.', 'A real post is persisted and the detail opens.', 'The newly published post was retrieved from the extracted backend.');
  assert.deepEqual(errors, []);
} catch (e) { failure = e; console.error(e); await page.screenshot({ path: path.join(output, 'failure.png') }).catch(() => {}); }
finally {
  await writeFile(path.join(output, 'RESULTS_EN.json'), JSON.stringify({ result: failure ? 'FAIL' : 'PASS', passed: results.length, records: results, fixture, runtime_errors: errors, ...(failure ? { failure: String(failure.stack || failure) } : {}) }, null, 2));
  await browser.close();
}
if (failure) process.exitCode = 1;
