import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { randomUUID } from 'node:crypto';
import puppeteer from 'puppeteer-core';
import { root, python, waitFor, stop } from './local_runtime.js';

const workspace = path.resolve(process.env.HOME_TEST_ROOT || root);
const baseline = process.env.HOME_TEST_BASELINE === 'true';
const output = path.resolve(process.env.HOME_TEST_OUTPUT || path.join(root, '.cache/home-products'));
const runtime = path.join(root, '.cache', 'home-products-' + Date.now());
await mkdir(runtime, { recursive: true });
await mkdir(path.join(output, 'images'), { recursive: true });
const latest = JSON.parse(await readFile(path.join(workspace, '.releases/latest.json'), 'utf8'));
const port = await new Promise(resolve => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); }); });
const base = `http://127.0.0.1:${port}`;
const env = { ...process.env, CAMPUSLINK_APP_ENV: 'test', CAMPUSLINK_DEBUG: 'false', CAMPUSLINK_SEED_DEMO_DATA: 'false', CAMPUSLINK_AUTO_CREATE_TABLES: 'true', CAMPUSLINK_UPLOAD_STORAGE: 'local', CAMPUSLINK_JWT_SECRET_KEY: randomUUID() + randomUUID(), CAMPUSLINK_DATABASE_URL: 'sqlite:///' + path.join(runtime, 'test.db').replaceAll('\\', '/'), CAMPUSLINK_UPLOAD_DIR: path.join(runtime, 'uploads'), CAMPUSLINK_FRONTEND_DIST: path.join(workspace, '.releases', latest.directory, 'site') };
let service, browser, page, token;
const records = [], errors = [];
async function api(route, method = 'GET', body) {
  const r = await fetch(base + '/api' + route, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  assert(r.ok, await r.clone().text()); return (await r.json()).data;
}
async function go(route = '/') { await page.goto(base + route, { waitUntil: 'networkidle0' }); }
async function record(id, actual) { records.push({ id, status: 'PASS', actual }); console.log('PASS ' + id); }
async function snap(name) { await (await page.$('#app-mobile-frame')).screenshot({ path: path.join(output, 'images', name + '.png') }); }
async function metrics() {
  return page.evaluate(() => {
    const main = document.querySelector('.app-scroll-viewport'), list = document.querySelector('.products-list');
    const cards = [...document.querySelectorAll('.product-section .product-card')].map(n => {
      const r = n.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, overflow: n.scrollWidth > n.clientWidth + 1 };
    });
    const bounds = list.getBoundingClientRect();
    return { mainOverflow: main.scrollWidth > main.clientWidth + 1, listOverflow: list.scrollWidth > list.clientWidth + 1, columns: getComputedStyle(list).gridTemplateColumns, bounds: { left: bounds.left, right: bounds.right }, cards };
  });
}
try {
  service = spawn(python, ['-m', 'uvicorn', 'src.main:app', '--host', '127.0.0.1', '--port', String(port)], { cwd: path.join(workspace, 'backend'), env, windowsHide: true, stdio: 'ignore' });
  await waitFor(base + '/api/health', service);
  await api('/auth/register', 'POST', { username: 'home_tester', email: 'home@example.com', password: 'HomeTest123!' });
  token = (await api('/auth/login', 'POST', { username: 'home_tester', password: 'HomeTest123!' })).token;
  browser = await puppeteer.launch({ executablePath: process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true, args: ['--no-first-run'] });
  page = await browser.newPage(); page.on('pageerror', e => errors.push(e.message));
  await page.setViewport({ width: 390, height: 844 }); await go();
  assert.equal(await page.$('.product-section'), null);
  assert(await page.evaluate(() => document.body.innerText.includes('暂时没有闲置')));
  await record('HP01-empty', 'An empty database shows the existing empty state.');
  const data = new FormData(); data.append('file', new Blob([await readFile(path.join(workspace, 'public/assets/images/goods_math_book.png'))], { type: 'image/png' }), 'book.png');
  const upload = await fetch(base + '/api/uploads', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: data });
  assert(upload.ok); const image = (await upload.json()).data.image_url;
  for (let i = 0; i < 8; i++) {
    await api('/products', 'POST', { title: i === 7 ? '最长标题边界'.repeat(5) : `首页验收商品${i + 1}`, description: '课程演示商品，验证多条数据时首页排版。', price: i === 6 ? 0 : 30 + i, category: '教材', post_type: i === 6 ? 'WANTED' : 'SELLING', ...(i === 6 ? {} : { image_url: image, image_urls: [image] }) });
    if ([0, 2].includes(i) && !baseline) {
      await go();
      const m = await metrics(); assert.equal(m.cards.length, i + 1); assert(!m.mainOverflow && !m.listOverflow);
      await record(i === 0 ? 'HP02-one' : 'HP03-three', m);
    }
  }
  await go(); await page.waitForSelector('.product-section .product-card');
  if (baseline) {
    const m = await metrics(); await snap('before-six-horizontal');
    await writeFile(path.join(output, 'BASELINE_EN.json'), JSON.stringify({ source: 'Previous compiled release, real local API with eight isolated test products', metrics: m }, null, 2));
  } else {
    const expected = (await api('/products?page_size=6')).map(p => p.title);
    for (const [width, height] of [[320, 568], [390, 844], [440, 956], [844, 390], [1366, 768]]) {
      await page.setViewport({ width, height }); await go();
      const m = await metrics();
      assert.equal(m.cards.length, 6); assert.equal(m.columns.split(' ').length, 2);
      assert(!m.mainOverflow && !m.listOverflow, JSON.stringify(m));
      assert(m.cards.every(c => c.left >= m.bounds.left - 1 && c.right <= m.bounds.right + 1 && !c.overflow), JSON.stringify(m));
      assert(Math.abs(m.cards[0].top - m.cards[1].top) < 1 && m.cards[2].top >= m.cards[0].bottom - 1);
      assert.deepEqual(await page.$$eval('.product-section .product-title', ns => ns.map(n => n.textContent.trim())), expected);
      // Use a real vertical wheel to reach the final row, including in scaled desktop previews.
      const frame = await page.$('#app-mobile-frame'), box = await frame.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      for (let i = 0; i < 8; i++) await page.mouse.wheel({ deltaY: 450 });
      await page.waitForFunction(() => { const n = document.querySelectorAll('.product-section .product-card')[5], r = n.getBoundingClientRect(), main = document.querySelector('.app-scroll-viewport').getBoundingClientRect(); return r.top >= main.top - 1 && r.bottom <= main.bottom + 1; });
      const reachable = await page.$eval('.product-section .product-card:last-child', n => { const r = n.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return n === hit || n.contains(hit); });
      assert(reachable); await snap('HP04-grid-' + width); await record('HP04-grid-' + width, { ...m, lastCardReachableWithVerticalWheel: true });
    }
    await page.setViewport({ width: 390, height: 844 }); await go(); await snap('after-six-grid');
    await page.$eval('.product-section .header-right', n => n.scrollIntoView({ block: 'center' }));
    await (await page.$('.product-section .header-right')).focus(); await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.pathname === '/idle'); await page.waitForFunction(() => document.querySelectorAll('.product-card').length === 8);
    await record('HP05-more', 'Keyboard activation of View more opens the full list of eight products.');
    await go(); const sixth = (await page.$$('.product-section .product-card'))[5];
    await sixth.evaluate(n => n.scrollIntoView({ block: 'center' })); await sixth.click();
    await page.waitForFunction(() => /^\/product\/\d+$/.test(location.pathname));
    assert(await page.evaluate(value => document.body.innerText.includes(value), expected[5]));
    await record('HP06-detail', 'The last preview card opens the correct saved product detail.');
    assert.deepEqual(errors, []);
    await writeFile(path.join(output, 'RESULTS_EN.json'), JSON.stringify({ result: 'PASS', passed: records.length, errors, production_data_touched: false, data: 'Eight products in isolated SQLite; real API, compiled frontend, Edge browser', records }, null, 2));
  }
} catch (error) {
  if (page) await page.screenshot({ path: path.join(output, 'failure.png') });
  await writeFile(path.join(output, 'RESULTS_EN.json'), JSON.stringify({ result: 'FAIL', error: String(error), records, errors }, null, 2)); throw error;
} finally { if (browser) await browser.close(); await stop(service); }

