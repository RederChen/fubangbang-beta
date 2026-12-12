import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { spawn, execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import puppeteer from 'puppeteer-core';
import { root, python as defaultPython, waitFor, stop } from './local_runtime.js';

const workspace = path.resolve(process.env.PRODUCT_PHOTO_TEST_ROOT || root);
const python = process.env.PRODUCT_PHOTO_TEST_PYTHON || defaultPython;
const output = path.resolve(process.env.PRODUCT_PHOTO_TEST_OUTPUT || path.join(root, '.cache/product-photo-controls'));
const latest = JSON.parse(await readFile(path.join(workspace, '.releases/latest.json'), 'utf8'));
const isolated = path.join(workspace, '.cache', 'product-photo-controls-' + Date.now());
await mkdir(isolated, { recursive: true });
await mkdir(path.join(output, 'images'), { recursive: true });
const port = await new Promise(resolve => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); }); });
const base = `http://127.0.0.1:${port}`;
const env = { ...process.env, CAMPUSLINK_APP_ENV: 'test', CAMPUSLINK_DEBUG: 'false', CAMPUSLINK_SEED_DEMO_DATA: 'false', CAMPUSLINK_AUTO_CREATE_TABLES: 'true', CAMPUSLINK_UPLOAD_STORAGE: 'local', CAMPUSLINK_JWT_SECRET_KEY: randomUUID() + randomUUID(), CAMPUSLINK_DATABASE_URL: 'sqlite:///' + path.join(isolated, 'test.db').replaceAll('\\', '/'), CAMPUSLINK_UPLOAD_DIR: path.join(isolated, 'uploads'), CAMPUSLINK_FRONTEND_DIST: path.join(workspace, '.releases', latest.directory, 'site') };
execFileSync(python, ['-c', "from PIL import Image;from pathlib import Path;import sys;p=Path(sys.argv[1]);[(Image.new('RGB',(120,100),c).save(p/(c+'.png'))) for c in ['red','green','blue','yellow','purple','orange']]", isolated], { windowsHide: true });
const files = ['red', 'green', 'blue', 'yellow', 'purple', 'orange'].map(c => path.join(isolated, c + '.png'));
let service, browser, page, token;
const records = [], errors = [];
async function api(route, method = 'GET', body) {
  const r = await fetch(base + '/api' + route, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  assert(r.ok, await r.clone().text()); return (await r.json()).data;
}
async function go(route) { await page.goto(base + route, { waitUntil: 'networkidle0' }); }
async function photos(n) { await page.waitForFunction(n => document.querySelectorAll('.photo-img').length === n && !document.body.innerText.includes('正在上传图片'), {}, n); }
async function record(id, actual) {
  await page.$eval('#secPhotos', n => n.scrollIntoView({ block: 'start' }));
  await (await page.$('#app-mobile-frame')).screenshot({ path: path.join(output, 'images', id + '.png') });
  records.push({ id, actual, image: 'images/' + id + '.png' }); console.log('PASS ' + id);
}
async function select(files, keyboard = false) {
  const button = await page.$('.multi-add-btn');
  await button.evaluate(n => n.scrollIntoView({ block: 'center' }));
  const chooser = page.waitForFileChooser();
  if (keyboard) { await button.focus(); await page.keyboard.press('Enter'); }
  else await button.click();
  const dialog = await chooser; assert(dialog.isMultiple()); await dialog.accept(files);
}
async function checkGrid() {
  const m = await page.evaluate(() => {
    const grid = document.querySelector('.photo-grid'), body = document.querySelector('.publish-body');
    const cards = [...grid.children].map(n => n.getBoundingClientRect());
    const button = document.querySelector('.footer-submit-btn'), r = button.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { overflow: body.scrollWidth > body.clientWidth + 1, widthDifference: Math.max(...cards.map(r => r.width)) - Math.min(...cards.map(r => r.width)), footerReachable: hit === button || button.contains(hit), footerHit: hit?.className, footerCenter: [r.left + r.width / 2, r.top + r.height / 2], controls: [...document.querySelectorAll('.remove-photo-btn')].map(n => { const s = getComputedStyle(n, '::before'), icon = n.querySelector('svg'); return { hitWidth: n.offsetWidth, hitHeight: n.offsetHeight, dot: parseFloat(s.width), icon: icon.getBoundingClientRect().width / (n.getBoundingClientRect().width / n.offsetWidth) }; }) };
  });
  assert(!m.overflow && m.widthDifference <= 1 && m.footerReachable, JSON.stringify(m));
  assert(m.controls.every(c => c.hitWidth >= 44 && c.hitHeight >= 44 && c.dot === 22 && Math.abs(c.icon - 12) < 1), JSON.stringify(m));
}
try {
  service = spawn(python, ['-m', 'uvicorn', 'src.main:app', '--host', '127.0.0.1', '--port', String(port)], { cwd: path.join(workspace, 'backend'), env, windowsHide: true, stdio: 'ignore' });
  await waitFor(base + '/api/health', service);
  await api('/auth/register', 'POST', { username: 'photo_controls', email: 'photos@example.com', password: 'PhotoTest123!' });
  token = (await api('/auth/login', 'POST', { username: 'photo_controls', password: 'PhotoTest123!' })).token;
  browser = await puppeteer.launch({ executablePath: process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true, args: ['--no-first-run'] });
  page = await browser.newPage(); page.on('pageerror', e => errors.push(e.message));
  await page.setViewport({ width: 390, height: 844 }); await go('/'); await page.evaluate(t => localStorage.setItem('token', t), token); await go('/publish');
  assert.equal((await page.$$('.multi-add-btn')).length, 1); assert.equal(await page.$('.photo-slot.empty'), null);
  await record('PC01-one-entry-empty', 'An empty editor offers exactly one keyboard-accessible add-images button.');
  await select([files[0]]); await photos(1); await checkGrid();
  assert.equal((await page.$$('.multi-add-btn')).length, 1); await record('PC02-one-photo', 'The real chooser accepts one image; a small delete indicator replaces the large disk.');
  await page.setRequestInterception(true);
  let held;
  const intercept = request => { if (request.method() === 'POST' && request.url().includes('/api/uploads')) held = request; else request.continue(); };
  page.on('request', intercept);
  await select([files[1]]);
  await page.waitForFunction(() => document.body.innerText.includes('正在上传图片'));
  assert(await page.$eval('.multi-add-btn', n => n.disabled)); assert(await page.$eval('.remove-photo-btn', n => n.disabled));
  assert(held); await held.continue(); await photos(2); await page.setRequestInterception(false); page.off('request', intercept);
  await record('PC03-upload-lock', 'Uploading disables image addition and deletion, and normal controls return after completion.');
  await select(files.slice(2), true); await photos(6);
  assert.equal(await page.$('.multi-add-btn'), null); await record('PC04-six-photo-limit', 'The same button supports keyboard activation and multiple selection; it disappears at six images.');
  const before = await page.$$eval('.photo-img', nodes => nodes.map(n => new URL(n.src).pathname));
  await page.$eval('.remove-photo-btn', n => n.scrollIntoView({ block: 'center' })); await (await page.$('.remove-photo-btn')).focus(); await page.keyboard.press('Enter'); await photos(5);
  assert.equal(await page.$eval('.photo-img', n => new URL(n.src).pathname), before[1]); assert.equal((await page.$$('.multi-add-btn')).length, 1);
  await select([files[0]]); await photos(6); await record('PC05-delete-and-refill', 'Deleting the cover promotes the next image and restores the one add button; a replacement returns the count to six.');
  await (await page.$$('.set-cover-btn'))[1].click(); const ordered = await page.$$eval('.photo-img', nodes => nodes.map(n => new URL(n.src).pathname));
  await page.type('[aria-label="商品名称"]', '图片入口修复验收'); await page.click('.footer-draft-btn'); await go('/idle'); await go('/publish'); await photos(6);
  assert.deepEqual(await page.$$eval('.photo-img', nodes => nodes.map(n => new URL(n.src).pathname)), ordered);
  await record('PC06-draft-cover', 'Draft restoration retains all six images and the selected cover.');
  await (await page.$$('.remove-photo-btn'))[5].click(); await photos(5);
  for (const [width, height] of [[320, 568], [390, 844], [440, 956], [844, 390]]) {
    await page.setViewport({ width, height }); await page.waitForFunction(() => Boolean(document.querySelector('.is-desktop-preview')) === (innerWidth >= 768)); await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); await page.$eval('#secPhotos', n => n.scrollIntoView({ block: 'start' })); await checkGrid();
    await record('PC07-layout-' + width, 'Equal-width cards fit without horizontal overflow; delete hit areas and the fixed submit action remain usable.');
  }
  await page.setViewport({ width: 390, height: 844 }); await go('/publish?post_type=WANTED'); await photos(0);
  assert.equal((await page.$$('.multi-add-btn')).length, 1); assert(await page.$('[aria-label="添加参考图片"]'));
  await record('PC08-wanted-entry', 'Wanted publication uses the same single add control and still permits no reference image.');
  assert.deepEqual(errors, []);
  await writeFile(path.join(output, 'RESULTS_EN.json'), JSON.stringify({ result: 'PASS', passed: records.length, errors, production_data_touched: false, records }, null, 2));
} catch (error) {
  if (page) await page.screenshot({ path: path.join(output, 'failure.png') });
  await writeFile(path.join(output, 'RESULTS_EN.json'), JSON.stringify({ result: 'FAIL', error: String(error), errors, records }, null, 2)); throw error;
} finally { if (browser) await browser.close(); await stop(service); }
