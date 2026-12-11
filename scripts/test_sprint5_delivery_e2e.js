// Real mouse/wheel/touch acceptance against disposable data only.
import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import puppeteer from 'puppeteer-core';
import { root, backend, python, stop, waitFor } from './local_runtime.js';

const output = path.resolve(process.env.SPRINT5_DELIVERY_OUTPUT || 'docs/beta/sprint5/delivery/ui');
const site = path.resolve(process.env.SPRINT5_TEST_SITE || '.cache/sprint5-site');
const isolated = path.join(root, '.cache', `sprint5-${Date.now()}`);
await mkdir(path.join(output, 'images'), { recursive: true }); await mkdir(isolated, { recursive: true });
const port = await new Promise(resolve => { const server = createServer(); server.listen(0, '127.0.0.1', () => { const port = server.address().port; server.close(() => resolve(port)); }); });
const base=process.env.SPRINT5_DELIVERY_BASE;if(!base)throw new Error('An isolated extracted delivery URL is required.');
const environment = { ...process.env, CAMPUSLINK_APP_ENV: 'test', CAMPUSLINK_DEBUG: 'false',
  CAMPUSLINK_DATABASE_URL: `sqlite:///${path.join(isolated, 'acceptance.db').replaceAll('\\', '/')}`,
  CAMPUSLINK_UPLOAD_DIR: path.join(isolated, 'uploads'), CAMPUSLINK_UPLOAD_STORAGE: 'local',
  CAMPUSLINK_FRONTEND_DIST: site, CAMPUSLINK_SEED_DEMO_DATA: 'false', CAMPUSLINK_AUTO_CREATE_TABLES: 'true',
  CAMPUSLINK_ADMIN_USER_IDS: '3,4', CAMPUSLINK_JWT_SECRET_KEY: randomUUID() + randomUUID() };
const records = [], runtimeErrors = [], profileChecks = [];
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
    const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); const modal = Boolean(el.closest("dialog"));
    const clip=document.querySelector('.app-scroll-viewport').getBoundingClientRect();
    return { x, y, top: r.top, visible: r.width > 0 && r.height > 0 && (modal ? r.left >= 0 && r.right <= innerWidth && r.top>=0 && r.bottom<=innerHeight : r.left >= frame.left - 1 && r.right <= frame.right + 1 && r.top>=clip.top-1 && r.bottom<=clip.bottom+1) && y >= 0 && y < innerHeight && (hit === el || el.contains(hit)) };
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

async function modalReady() { await page.waitForSelector('dialog[open] .report-reasons'); }
async function choose(value) { await click(`dialog[open] label:has(input[value="${value}"])`, 'dialog[open]'); }
async function sendReport() { await click('dialog[open] button[type="submit"]', 'dialog[open]'); }
async function receiptReady() { await page.waitForSelector('dialog[open] .report-receipt'); }
async function dismiss() { await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('dialog[open]')); }
async function openTarget(kind, id) { await go(`/${kind === 'PRODUCT' ? 'product' : 'forum'}/${id}`); await click('.report-open', kind === 'PRODUCT' ? '.detail-scroll-body' : '.app-scroll-viewport'); await modalReady(); }
async function setSession(token, destination) { await go('/'); await page.evaluate(t => { if (t) localStorage.setItem('token', t); else localStorage.removeItem('token'); }, token); await go(destination); }
async function adminDetail(id) { await go('/admin/reports/'+id); await page.waitForSelector('.moderation-card .heading'); }
async function reviewForm(value, text, hideContent=false) {
  await click(`label:has(input[value="${value}"])`);
  if(hideContent) await click('.check');
  await fill('textarea[aria-label="处理说明"]',text);
}
async function saveReview() { await click('form:has([name="decision"]) button[type=submit]'); }
async function reviewed(status) { await page.waitForFunction(s=>document.querySelector('.moderation-card .status')?.textContent===s&&!document.querySelector('form:has([name="decision"])'),{},status); }try {
  const fixture=JSON.parse(process.env.SPRINT5_DELIVERY_FIXTURE||'null');assert(fixture);
  const {owner,reporter,admin,item,guide:post}=fixture;
  browser=await puppeteer.launch({executablePath:process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',headless:true,args:['--no-first-run'],userDataDir:path.join(isolated,'edge')});
  page=await browser.newPage();page.setDefaultTimeout(15000);await page.setViewport({width:390,height:844});page.on('pageerror',e=>runtimeErrors.push(e.message));
  const version=await fetch(base+'/version.json').then(r=>r.json());assert.equal(version.version,process.env.DELIVERY_EXPECTED_VERSION||'beta-sprint5-20261210');
  await setSession(reporter.token,'/product/'+item.id);await page.waitForSelector('.report-open');
  await record('ZIP5-01-version','Open the compiled extracted package with the reporter account.','Serve the exact Sprint 5 identity and a reportable wanted detail.','The extracted compiled build exposed the current reporting flow.');
  await click('.report-open','.detail-scroll-body');await modalReady();await choose('SPAM');await fill('.report-description textarea','全新解压版本举报测试说明。','dialog[open]');await sendReport();await receiptReady();
  const first=(await api('/reports/mine','GET',undefined,reporter.token)).items[0];await dismiss();
  await record('ZIP5-02-wanted-report','Submit a wanted report through real form input.','Save a real Pending receipt.','The wanted report was saved by the extracted application.');
  await openTarget('GUIDE',post.id);await choose('MISLEADING');await sendReport();await receiptReady();const second=(await api('/reports/mine','GET',undefined,reporter.token)).items[0];await dismiss();
  await record('ZIP5-03-guide-report','Submit a separate guide report.','Save the second target type.','Both wanted and guide reports were persisted.');
  await setSession(admin.token,'/profile');await page.waitForSelector('a[href="/admin/reports"]');await click('a[href="/admin/reports"]');await page.waitForSelector('.moderation-card[data-report-id]');await click(`article[data-report-id="${first.id}"] a`);await page.waitForSelector('.moderation-card .heading');await reviewForm('UPHELD','全新交付核对后举报成立并下架。',true);await saveReview();await reviewed('举报成立');
  await record('ZIP5-04-review-hide','Use the locally configured reviewer account to uphold and hide the wanted resource.','Save one review and hide the original content.','The maintainer-configured role could perform a real moderation action.');
  await setSession(reporter.token,'/my-reports');await page.waitForSelector('.report-result');assert.match(await page.$eval(`article[data-report-id="${first.id}"]`,n=>n.textContent),/举报成立[\s\S]*下架/);
  await record('ZIP5-05-reporter-result','View the reporter’s private history.','Show the processing result and unavailable target.','The reporter saw the saved review explanation and hidden-content message.');
  await setSession(admin.token,'/admin/reports/'+second.id);await page.waitForSelector('.moderation-card .heading');await reviewForm('DISMISSED','全新交付核对后未发现违规，保留内容。');await saveReview();await reviewed('已驳回');assert.equal((await api('/forum/posts/'+post.id)).id,post.id);
  await record('ZIP5-06-dismiss','Dismiss the guide report.','Keep the guide available and save the decision.','The guide remained public with a durable dismissed report.');
  await adminDetail(first.id);await page.waitForSelector('textarea[aria-label="恢复说明"]');await fill('textarea[aria-label="恢复说明"]','全新交付复核后恢复内容展示。');await click('form:has([aria-label="恢复说明"]) button');await page.waitForFunction(()=>document.querySelectorAll('.audit').length===2&&!document.querySelector('[aria-label="恢复说明"]'));assert.equal((await api('/products/'+item.id)).id,item.id);
  await record('ZIP5-07-restore','Restore the moderated content with an explanation.','Retain the original review and add one restoration audit.','Visibility returned and both audit records remained.');
  await setSession(owner.token,'/admin/reports');await page.waitForFunction(()=>document.body.textContent.includes('仅平台管理员'));
  const denied=await fetch(base+'/api/moderation/reports',{headers:{Authorization:'Bearer '+owner.token}});assert.equal(denied.status,403);
  await record('ZIP5-08-permission','Open the admin page and API using the ordinary owner.','Deny access to reviewer data.','The fresh installation enforced page and server authorization.');
  await setSession(owner.token,'/forum/new');await page.waitForSelector('[aria-label="帖子标题"]');await fill('[aria-label="帖子标题"]','Fresh Sprint5 visible publish','.forum-editor-body');await fill('[aria-label="帖子正文"]','A fresh delivery publication with a reachable footer.','.forum-editor-body');
  await reach('[aria-label="帖子封面"]','.forum-editor-body');
  await record('ZIP5-09-editor-scroll','Fill the post editor and scroll to its footer.','Reach the real publish action.','The publish action remained reachable in the fresh package.');
  await click('.forum-editor-footer button[type=submit]');await page.waitForFunction(()=>/^\/forum\/\d+$/.test(location.pathname));await page.waitForSelector('.forum-body');assert.match(await page.$eval('.forum-body',n=>n.textContent),/fresh delivery publication/);
  const published=Number(new URL(page.url()).pathname.split('/')[2]);
  await record('ZIP5-10-editor-publish','Publish from the editor.','Open the newly persisted post detail.','The fresh compiled package published a real new guide.');
  assert.deepEqual(runtimeErrors,[]);
  await writeFile(path.join(output,'FIXTURE_IDS_EN.json'),JSON.stringify({first_report:first.id,second_report:second.id,published_id:published,item_id:item.id,guide_id:post.id},null,2));
}catch(error){failure=error;console.error(error.stack||error);if(page)await page.screenshot({path:path.join(output,'failure.png')}).catch(()=>{});}
finally{await writeFile(path.join(output,'RESULTS_EN.json'),JSON.stringify({result:failure?'FAIL':'PASS',passed:records.length,failed:failure?1:0,cases:records,runtime_errors:runtimeErrors,...(failure?{failure:String(failure)}:{})},null,2));if(browser)await browser.close();}
if(failure)process.exitCode=1;
