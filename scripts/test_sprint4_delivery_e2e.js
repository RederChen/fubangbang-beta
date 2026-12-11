// The orchestrator must start an extracted package with a disposable database.
import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import puppeteer from 'puppeteer-core';

assert.equal(process.env.SPRINT4_FRESH_ACCEPTANCE, '1', 'Use only the disposable extracted-package acceptance environment.');
const base = process.env.SPRINT4_DELIVERY_BASE;
assert(base && new URL(base).hostname === '127.0.0.1');
const output = path.resolve(process.env.SPRINT4_DELIVERY_OUTPUT);
await mkdir(path.join(output, 'images'), { recursive: true });
const results = [], errors = [];
const browser = await puppeteer.launch({ executablePath: process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true, userDataDir: path.resolve(`.cache/fresh4-edge-${Date.now()}`), args: ['--no-first-run', '--edge-skip-compat-layer-relaunch'] });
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
  assert.equal(version.version, 'beta-sprint4-20261209');
  const username='fresh_sprint4_reporter', ownerName='fresh_sprint4_owner', password='FreshSprint4Test123!';
  async function account(name){await api('/auth/register','POST',{username:name,password,email:name+'@example.com'});return (await api('/auth/login','POST',{username:name,password})).token;}
  const owner=await account(ownerName), reporter=await account(username);
  const item=await api('/products','POST',{title:'Fresh Sprint4 wanted',post_type:'WANTED',price:18,image_url:'',category:'教材',tag_ids:[1]},owner);
  const guide=await api('/forum/posts','POST',{title:'Fresh Sprint4 guide',content:'Guide from the extracted reporting delivery.',category:'学习',tag_ids:[1]},owner);
  fixture={username,item_id:item.id,guide_id:guide.id};
  await go('/product/'+item.id);await click('.report-open','.detail-scroll-body');await page.waitForFunction(()=>location.pathname==='/login');
  await record('ZIP4-01-version-entry','Open the compiled wanted detail and select Report while signed out.','Serve the Sprint 4 identity and require login.','The extracted build identified Sprint 4 and opened login from the report entry.');
  await click('#login-account');await page.keyboard.type(username);await click('#login-password');await page.keyboard.type(password);await click('.login-form button[type=submit]');await page.waitForFunction(id=>location.pathname===`/product/${id}`,{},item.id);
  await record('ZIP4-02-login-return','Sign in using real form inputs.','Return to the original wanted detail.','Login restored the requested report source.');
  await click('.report-open','.detail-scroll-body');await page.waitForSelector('dialog[open] .report-reasons');await click('dialog[open] label:has(input[value="OTHER"])','dialog[open]');await click('.report-description textarea','dialog[open]');await page.keyboard.type('Report acceptance from a fresh extraction.');await click('.report-actions button[type=submit]','dialog[open]');await page.waitForSelector('.report-receipt');
  const first=(await api('/reports/mine','GET',undefined,reporter)).items[0];fixture.report_id=first.id;assert.equal(first.status,'PENDING');
  await record('ZIP4-03-wanted-report','Submit a wanted report through the shared form at 320px.','Persist the reason/explanation and show a real pending receipt.','The fresh backend returned the saved receipt and pending status.');
  await page.keyboard.press('Escape');await go('/forum/'+guide.id);await click('.report-open');await page.waitForSelector('dialog[open] .report-reasons');await click('dialog[open] label:has(input[value="FRAUD"])','dialog[open]');await click('.report-actions button[type=submit]','dialog[open]');await page.waitForSelector('.report-receipt');
  await record('ZIP4-04-guide-report','Submit a guide report through a physical click.','Save a separate guide receipt.','The extracted package saved both target types.');
  await page.keyboard.press('Escape');await go('/product/'+item.id);await click('.report-open','.detail-scroll-body');await page.waitForSelector('dialog[open] .report-reasons');await click('dialog[open] label:has(input[value="SPAM"])','dialog[open]');await click('.report-actions button[type=submit]','dialog[open]');await page.waitForSelector('.report-receipt');assert.match(await page.$eval('.report-receipt',e=>e.textContent),/已提交过/);assert.equal((await api('/reports/mine','GET',undefined,reporter)).total,2);
  await record('ZIP4-05-duplicate','Resubmit the same wanted resource with a different reason.','Keep the original receipt and total.','The duplicate reused the saved record; the count remained two.');
  await click('.report-receipt a','dialog[open]');await page.waitForSelector('.report-card');assert.equal(await page.$$eval('.report-card',els=>els.length),2);assert.equal(await page.$eval('.nav-tab-item.is-active',el=>el.textContent.trim()),'我的');
  await record('ZIP4-06-own-history','Open My Reports from the saved receipt.','Show the reporter’s two records and select Profile.','The private history and its navigation were present in the extracted build.');
  await go('/forum/new'); await click('[aria-label="帖子标题"]', '.forum-editor-body'); await page.keyboard.type('Fresh Sprint4 visible publish');
  await click('[aria-label="帖子正文"]', '.forum-editor-body'); await page.keyboard.type('The editor must scroll and retain its publish button.');
  await click('.picker-options button:first-child', '.forum-editor-body');
  await click('input[aria-label="帖子图片"]', '.forum-editor-body', false);
  await record('ZIP4-07-editor-scroll', 'Fill the post editor and physically wheel to the optional-cover field at 320px.', 'The form scrolls while the publish footer remains visible.', 'The bottom of the form and its fixed publish action were reachable.');
  await click('.forum-editor-footer button[type=submit]'); await page.waitForFunction(() => /^\/forum\/\d+$/.test(location.pathname));
  const publishedId = Number(new URL(page.url()).pathname.split('/').pop());
  await page.waitForSelector('.forum-title'); assert.equal((await api(`/forum/posts/${publishedId}`)).title, 'Fresh Sprint4 visible publish');
  fixture.published_id = publishedId;
  await record('ZIP4-08-editor-publish', 'Submit using the physical footer button.', 'A real post is persisted and the detail opens.', 'The newly published post was retrieved from the extracted backend.');
  assert.deepEqual(errors, []);
} catch (e) { failure = e; console.error(e); await page.screenshot({ path: path.join(output, 'failure.png') }).catch(() => {}); }
finally {
  await writeFile(path.join(output, 'RESULTS_EN.json'), JSON.stringify({ result: failure ? 'FAIL' : 'PASS', passed: results.length, records: results, fixture, runtime_errors: errors, ...(failure ? { failure: String(failure.stack || failure) } : {}) }, null, 2));
  await browser.close();
}
if (failure) process.exitCode = 1;
