// Preserve the real-wheel failure in the earlier compiled Sprint 2 delivery.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { root, backend, python, stop, waitFor } from './local_runtime.js';

const output = path.join(root, 'docs/beta/sprint2-layout-fix/before');
await mkdir(output, { recursive: true });
const fixture = path.join(root, '.cache', `layout-before-${Date.now()}`);
await mkdir(fixture, { recursive: true });
const latest = JSON.parse(await readFile(path.join(root, '.releases/latest.json'), 'utf8'));
const port = await new Promise(resolve => { const server = createServer(); server.listen(0, '127.0.0.1', () => { const p = server.address().port; server.close(() => resolve(p)); }); });
const base = `http://127.0.0.1:${port}`;
const service = spawn(python, ['-m', 'uvicorn', 'src.main:app', '--host', '127.0.0.1', '--port', String(port)], { cwd: backend, windowsHide: true, stdio: 'ignore', env: {
  ...process.env, CAMPUSLINK_APP_ENV: 'test', CAMPUSLINK_DEBUG: 'false', CAMPUSLINK_AUTO_CREATE_TABLES: 'true', CAMPUSLINK_SEED_DEMO_DATA: 'false',
  CAMPUSLINK_DATABASE_URL: `sqlite:///${path.join(fixture, 'before.db').replaceAll('\\', '/')}`,
  CAMPUSLINK_FRONTEND_DIST: path.join(root, '.releases', latest.directory, 'site'),
  CAMPUSLINK_UPLOAD_STORAGE: 'local', CAMPUSLINK_UPLOAD_DIR: path.join(fixture, 'uploads'),
} });
let browser;
const observed = [];
async function api(route, body, token) {
  const response = await fetch(base + '/api' + route, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  assert(response.ok); return (await response.json()).data;
}
try {
  await waitFor(base + '/api/health', service);
  const username = `repro_${Date.now()}`, password = 'LayoutRepro123!';
  await api('/auth/register', { username, password, email: `${username}@example.com` });
  const { token } = await api('/auth/login', { username, password });
  const post = await api('/forum/posts', { title: 'Long layout reproduction', content: 'A long campus experience note.\n'.repeat(150), category: '生活' }, token);
  browser = await puppeteer.launch({ executablePath: process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true, args: ['--no-first-run'] });
  const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 900 });
  await page.goto(base + '/login', { waitUntil: 'networkidle0' });
  await page.type('#login-account', username); await page.type('#login-password', password); await page.click('.login-form button[type=submit]');
  await page.waitForFunction(() => location.pathname !== '/login');
  for (const [name, route] of [['post-editor', '/forum/new'], ['long-post-detail', `/forum/${post.id}`]]) {
    await page.goto(base + route, { waitUntil: 'networkidle0' });
    if (name === 'post-editor') {
      await page.type('[aria-label="帖子标题"]', '哪家食堂比较好吃'); await page.type('[aria-label="帖子正文"]', '大家来聊聊吧');
    }
    const initial = await page.$eval('.app-scroll-viewport', el => ({ top: el.scrollTop, height: el.clientHeight, content: el.scrollHeight, overflow: getComputedStyle(el).overflowY }));
    const rect = await page.$eval('.app-scroll-viewport', el => { const r = el.getBoundingClientRect(); return { x: r.right - 8, y: r.top + r.height / 2 }; });
    await page.mouse.move(rect.x, rect.y); await page.mouse.wheel({ deltaY: 1200 }); await new Promise(resolve => setTimeout(resolve, 350));
    const after = await page.$eval('.app-scroll-viewport', el => ({ top: el.scrollTop, height: el.clientHeight, content: el.scrollHeight, overflow: getComputedStyle(el).overflowY }));
    const submit = name === 'post-editor' ? await page.$eval('button[type="submit"]', el => { const r = el.getBoundingClientRect(), frame = document.querySelector('#app-mobile-frame').getBoundingClientRect(); return { visibleInFrame: r.top >= frame.top && r.bottom <= frame.bottom, top: r.top, bottom: r.bottom, frameBottom: frame.bottom }; }) : undefined;
    await page.screenshot({ path: path.join(output, `${name}.png`), fullPage: true });
    observed.push({ page: name, initial, after, ...(submit ? { submit } : {}), screenshot: `${name}.png` });
    console.log(JSON.stringify(observed.at(-1)));
  }
  assert(observed[0].initial.content > observed[0].initial.height);
  assert.equal(observed[0].after.top, observed[0].initial.top);
  assert.equal(observed[0].submit.visibleInFrame, false);
  await writeFile(path.join(output, 'REPRODUCTION_EN.json'), JSON.stringify({ method: 'Actual mouse wheel; no scrollIntoView or scripted scrolling.', release: latest.directory, observed }, null, 2));
} finally { await browser?.close(); await stop(service); }
