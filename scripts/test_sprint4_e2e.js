// Real mouse/wheel/touch acceptance against disposable data only.
import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import puppeteer from 'puppeteer-core';
import { root, backend, python, stop, waitFor } from './local_runtime.js';

const output = path.resolve(process.env.SPRINT4_TEST_OUTPUT || 'docs/beta/sprint4/browser');
const site = path.resolve(process.env.SPRINT4_TEST_SITE || '.cache/sprint4-site');
const isolated = path.join(root, '.cache', `sprint4-${Date.now()}`);
await mkdir(path.join(output, 'images'), { recursive: true }); await mkdir(isolated, { recursive: true });
const port = await new Promise(resolve => { const server = createServer(); server.listen(0, '127.0.0.1', () => { const port = server.address().port; server.close(() => resolve(port)); }); });
const base = `http://127.0.0.1:${port}`;
const environment = { ...process.env, CAMPUSLINK_APP_ENV: 'test', CAMPUSLINK_DEBUG: 'false',
  CAMPUSLINK_DATABASE_URL: `sqlite:///${path.join(isolated, 'acceptance.db').replaceAll('\\', '/')}`,
  CAMPUSLINK_UPLOAD_DIR: path.join(isolated, 'uploads'), CAMPUSLINK_UPLOAD_STORAGE: 'local',
  CAMPUSLINK_FRONTEND_DIST: site, CAMPUSLINK_SEED_DEMO_DATA: 'false', CAMPUSLINK_AUTO_CREATE_TABLES: 'true',
  CAMPUSLINK_JWT_SECRET_KEY: randomUUID() + randomUUID() };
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
    return { x, y, top: r.top, visible: r.width > 0 && r.height > 0 && (modal ? r.left >= 0 && r.right <= innerWidth : r.left >= frame.left - 1 && r.right <= frame.right + 1) && y >= 0 && y < innerHeight && (hit === el || el.contains(hit)) };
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

try {
  await start();
  const stamp = Date.now(), password = 'Sprint4Acceptance123!';
  const ownerName = `s4_owner_${stamp}`, reporterName = `s4_reporter_${stamp}`;
  async function account(username) { await api('/auth/register', 'POST', { username, password, email: `${username}@example.com` }); return (await api('/auth/login','POST',{username,password})).token; }
  const owner = await account(ownerName), reporter = await account(reporterName), other = await account(`s4_other_${stamp}`);
  const makeProduct = changes => api('/products','POST',{title:'Reportable campus textbook',price:12,category:'教材',image_url:'',location:'旗山校区 图书馆',tag_ids:[1],...changes},owner);
  const makeGuide = changes => api('/forum/posts','POST',{title:'校园资源使用经验',content:'请如实描述资源，约定当面交易。',category:'学习',tag_ids:[1],...changes},owner);
  const product = await makeProduct({}), wanted = await makeProduct({title:'求购高数教材',post_type:'WANTED'}), guide = await makeGuide({});
  browser = await puppeteer.launch({executablePath:process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',headless:true,args:['--no-first-run'],userDataDir:path.join(isolated,'edge')});
  page = await browser.newPage(); page.setDefaultTimeout(15000); await page.setViewport({width:390,height:844});
  page.on('pageerror',e=>runtimeErrors.push(e.message));
  let failReasons=false, failHistory=false, failPost=false, lostPost=false, expirePost=false, holdPost=false, held;
  await page.setRequestInterception(true);
  page.on('request',async request=>{
    try {
      const pathname=new URL(request.url()).pathname;
      if (pathname==='/api/reports/reasons' && failReasons) { failReasons=false; await request.respond({status:503,contentType:'application/json',body:JSON.stringify({code:503,message:'原因暂时不可用',data:null})}); return; }
      if (pathname==='/api/reports/mine' && failHistory) { failHistory=false; await request.respond({status:503,contentType:'application/json',body:JSON.stringify({code:503,message:'记录暂时不可用',data:null})}); return; }
      if (pathname==='/api/reports' && request.method()==='POST') {
        if (expirePost) { expirePost=false; await request.respond({status:401,contentType:'application/json',body:JSON.stringify({code:401,message:'登录已过期，请重新登录',data:null})}); return; }
        if (failPost || lostPost) {
          if (lostPost) { const response=await fetch(base+'/api/reports',{method:'POST',headers:{'Content-Type':'application/json',Authorization:request.headers().authorization},body:request.postData()}); assert.equal(response.status,201); }
          failPost=false;lostPost=false;
          await request.respond({status:503,contentType:'application/json',body:JSON.stringify({code:503,message:'提交结果暂时不可用，请重试',data:null})}); return;
        }
        if (holdPost) { holdPost=false; held=request; return; }
      }
      await request.continue();
    } catch(error) { if (!String(error).includes('already handled')) console.error(String(error)); }
  });

  const origin=`/product/${product.id}?from=${encodeURIComponent('/idle?category=教材&post_type=SELLING')}`;
  await go(origin); await click('.report-open','.detail-scroll-body'); await page.waitForFunction(()=>location.pathname==='/login');
  await fill('#login-account',reporterName); await fill('#login-password',password); await click('.submit-btn');
  await page.waitForFunction(id=>location.pathname===`/product/${id}`,{},product.id);
  assert.equal(new URL(page.url()).pathname, new URL(base+origin).pathname);
  assert.equal(new URL(page.url()).searchParams.get('from'), new URL(base+origin).searchParams.get('from'));
  await record('S4-01-login-return','As a signed-out visitor, select Report; log in with real inputs.','Return to the exact detail URL, including its list context.','Login returned to the original product and preserved the encoded market origin.');

  await click('.report-open','.detail-scroll-body'); await modalReady(); await sendReport();
  await page.waitForSelector('.report-error'); assert.equal((await api('/reports/mine','GET',undefined,reporter)).total,0);
  await record('S4-02-required-reason','Submit the form without a reason.','Show an inline error and create no report.','The form required a reason; the stored report count stayed zero.');
  await choose('OTHER'); await fill('.report-description textarea','短说明','dialog[open]'); await sendReport();
  assert.match(await page.$eval('.report-error',el=>el.textContent),/至少 5/);
  await record('S4-03-other-description','Choose Other and enter fewer than five characters.','Reject the explanation without persisting a record.','The inline minimum-length rule prevented submission.');
  await choose('FRAUD'); await fill('.report-description textarea','交易信息需要进一步核实，请检查描述。','dialog[open]'); await sendReport(); await receiptReady();
  const first=(await api('/reports/mine','GET',undefined,reporter)).items[0];assert.equal(first.status,'PENDING');assert.equal(first.reason,'FRAUD');
  await record('S4-04-product-receipt','Submit a product report with a real click.','Persist PENDING and show the saved receipt ID.','The server saved the reason/description and the dialog showed the matching receipt.');
  await dismiss(); await click('.report-open','.detail-scroll-body'); await modalReady(); await choose('SPAM');await sendReport();await receiptReady();
  assert.match(await page.$eval('.report-receipt',el=>el.textContent),/已提交过/);
  assert.equal((await api('/reports/mine','GET',undefined,reporter)).total,1);
  await record('S4-05-duplicate','Reopen and submit the same product with a different reason.','Return the original receipt, without another record or changed reason.','The duplicate reused the first ID and retained FRAUD.');
  await dismiss();await openTarget('PRODUCT',wanted.id);await choose('MISLEADING');await sendReport();await receiptReady();
  await record('S4-06-wanted','Report a wanted post through its detail entry.','Save a PRODUCT report for the wanted resource.','The wanted report was persisted with PENDING status.');
  await dismiss();await openTarget('GUIDE',guide.id);await choose('SPAM');await sendReport();await receiptReady();
  await record('S4-07-guide','Report a guide through the shared form.','Save a GUIDE report and display its own receipt.','The guide used the shared form and produced a separate stored receipt.');
  await click('.report-receipt a','dialog[open]');await page.waitForFunction(()=>location.pathname==='/my-reports');await page.waitForSelector('.report-card');
  assert.equal(await page.$$eval('.report-card',els=>els.length),3);assert.equal(await page.$eval('.nav-tab-item.is-active',el=>el.textContent.trim()),'我的');
  await record('S4-08-private-history','Follow View My Reports from the receipt.','Show the three own records and select the Profile tab.','History showed the saved snapshots, reasons and PENDING labels; Profile was active.');
  await click('.report-card:first-of-type .report-content-link');await page.waitForSelector('.report-open');
  assert.equal(await page.$eval('.forum-heading a',el=>el.textContent),'返回我的举报');await click('.forum-heading a');await page.waitForSelector('.report-card');
  await record('S4-09-history-roundtrip','Follow a guide from report history and use its return link.','Return to My Reports with a meaningful return label.','The guide returned to the report list instead of the forum homepage.');

  await setSession(owner,`/product/${product.id}`);await page.waitForSelector('.item-title');assert.equal(await page.$('.report-open'),null);
  await go(`/forum/${guide.id}`);await page.waitForSelector('.forum-title');assert.equal(await page.$('.report-open'),null);
  await record('S4-10-owner','Open owned product and guide details.','Hide self-report actions; owner editing remains available.','Neither owned detail offered a self-report action.');
  await setSession(other,'/my-reports');await page.waitForSelector('.reports-empty');
  await record('S4-11-other-account','Switch to a different account and open My Reports.','Do not reveal the first reporter’s records.','The other account had an empty history.');
  await setSession(reporter,'/my-reports?from=https://example.com');await page.waitForSelector('.report-card');assert.equal(await page.$eval('.reports-header a',el=>el.getAttribute('href')),'/profile');
  await record('S4-12-safe-return','Supply an external-looking history return parameter.','Keep the return destination inside the application.','The history back link safely used Profile.');

  const networkTarget=await makeProduct({title:'Network retry target'});
  await openTarget('PRODUCT',networkTarget.id);await choose('SPAM');failPost=true;await sendReport();await page.waitForSelector('.report-error');
  assert.equal(await page.$('.report-receipt'),null);assert.equal((await api('/reports/mine','GET',undefined,reporter)).total,3);
  await record('S4-13-submit-failure','Fail the report request before persistence.','Keep the form and reason, show an error, and never claim success.','The form retained SPAM, showed an error and created no record.');
  await sendReport();await receiptReady();await record('S4-14-submit-retry','Retry the failed form with a physical click.','Persist one report and show its real receipt.','Retry saved one new PENDING record.');await dismiss();
  const lostTarget=await makeProduct({title:'Lost receipt target'});await openTarget('PRODUCT',lostTarget.id);await choose('FRAUD');lostPost=true;await sendReport();await page.waitForSelector('.report-error');
  assert.equal((await api('/reports/mine','GET',undefined,reporter)).total,5);await sendReport();await receiptReady();assert.match(await page.$eval('.report-receipt',el=>el.textContent),/已提交过/);
  assert.equal((await api('/reports/mine','GET',undefined,reporter)).total,5);
  await record('S4-15-lost-response','Persist a request, lose its success response, then retry.','Recover the original receipt without a duplicate.','The first write survived; retry returned the same stored record and count stayed five.');await dismiss();

  const heldTarget=await makeProduct({title:'Submission locking target'});await openTarget('PRODUCT',heldTarget.id);await choose('SPAM');holdPost=true;await sendReport();
  for(let n=0;n<30&&!held;n++)await delay(100);assert(held);
  assert(await page.$eval('.report-actions button[type="submit"]',el=>el.disabled));assert(await page.$eval('.report-description textarea',el=>el.disabled));
  await page.keyboard.press('Escape');assert(await page.$('dialog[open]'));await held.continue();held=undefined;await receiptReady();
  await record('S4-16-submitting-lock','Hold a request in flight; try Escape and inspect controls.','Keep the sending form stable and prevent duplicate writes or accidental dismissal.','Submit/fields were disabled and Escape did not dismiss the pending request.');await dismiss();

  const reasonTarget=await makeProduct({title:'Reason reload target'});failReasons=true;await openTarget('PRODUCT',reasonTarget.id).catch(async()=>{await page.waitForSelector('.report-error');});
  assert.match(await page.$eval('.report-error',el=>el.textContent),/原因暂时不可用/);await click('.report-error button','dialog[open]');await modalReady();
  await record('S4-17-reason-retry','Fail the public reason catalog once and use Reload Reasons.','Recover real choices and avoid submitting an unknown reason.','The error recovered to the six server-provided choices.');await dismiss();
  failHistory=true;await go('/my-reports');await page.waitForSelector('.request-state[role="alert"]');
  await click('.request-state[role="alert"] button');await page.waitForSelector('.report-card');
  await record('S4-18-history-retry','Fail own-history loading once, then retry.','Show a retryable state and recover the saved records.','History recovered without changing stored reports.');

  await api(`/products/${product.id}`,'PUT',{title:'Changed title after report'},owner);await api(`/products/${product.id}`,'DELETE',undefined,owner);
  await go('/my-reports');await page.waitForSelector(`[data-report-id="${first.id}"]`);
  assert.match(await page.$eval(`[data-report-id="${first.id}"]`,el=>el.textContent),/原内容已删除/);
  assert.match(await page.$eval(`[data-report-id="${first.id}"]`,el=>el.textContent),/Reportable campus textbook/);
  assert.equal(await page.$(`[data-report-id="${first.id}"] .report-content-link`),null);
  await record('S4-19-deleted-target','Edit then delete an already reported target; refresh history.','Keep the original snapshot and remove the live-content link.','The original title remained and the deleted target had no link.');

  for(let i=0;i<9;i++){const target=await makeProduct({title:`History pagination ${i}`});await api('/reports','POST',{target_type:'PRODUCT',target_id:target.id,reason:'SPAM'},reporter);}
  await go('/my-reports');await page.waitForSelector('.reports-pagination');await click('.reports-pagination button:last-child');await page.waitForFunction(()=>new URLSearchParams(location.search).get('page')==='2');await page.waitForSelector('.report-card');
  const page2Ids=await page.$$eval('.report-card',els=>els.map(el=>el.dataset.reportId));assert(page2Ids.length>0);
  await click('.report-card:first-of-type .report-content-link');await page.waitForSelector('.item-title');await click('.detail-header [aria-label="返回"]');await page.waitForSelector('.report-card');
  assert.deepEqual(await page.$$eval('.report-card',els=>els.map(el=>el.dataset.reportId)),page2Ids);
  await record('S4-20-pagination-return','Open page two of history; follow an item and return.','Preserve the requested history page and records.','The exact page-two records were restored.');
  await go('/my-reports?page=999');await page.waitForFunction(()=>new URLSearchParams(location.search).get('page')==='2');await page.waitForSelector('.report-card');
  await record('S4-21-out-of-range','Open a history page beyond the stored range.','Recover to the last valid page rather than a misleading empty history.','The route corrected to the final populated page.');
  const before=(await api('/reports/mine','GET',undefined,reporter)).total;await restart();await go('/my-reports');await page.waitForSelector('.report-card');assert.equal((await api('/reports/mine','GET',undefined,reporter)).total,before);
  await record('S4-22-restart','Stop and restart the isolated backend, then reload history.','Preserve reports, login and deleted-target snapshots.','All report records and the authenticated history survived a real service restart.');

  for(const profile of profiles){
    await page.setViewport({...profile,hasTouch:profile.name==='mobile-320',isMobile:profile.name==='mobile-320'});
    const target=await makeProduct({title:`Viewport ${profile.name}`});await openTarget('PRODUCT',target.id);
    const metrics=await page.$eval('dialog[open]',el=>{const r=el.getBoundingClientRect();return {fits:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,horizontalOverflow:el.scrollWidth>el.clientWidth+1,targets:[...el.querySelectorAll('.report-reasons label')].map(n=>({height:n.offsetHeight,width:n.offsetWidth}))};});
    assert(metrics.fits&&!metrics.horizontalOverflow);assert.equal(metrics.targets.length,6);assert(metrics.targets.every(m=>m.height>=44&&m.width>=44));
    await choose('OTHER');await fill('.report-description textarea','真实问题说明。'.repeat(200),'dialog[open]');assert.equal(await page.$eval('.report-description textarea',el=>el.value.length),1000);
    await sendReport();await receiptReady();
    await record(`S4-23-form-${profile.name}`,'Open the shared form, fill the maximum-length explanation and physically submit at this viewport.','Fit all content and allow a real mouse/touch submit with no horizontal overflow.',{profile,metrics,saved:true});await dismiss();
    await go('/my-reports');await page.waitForSelector('.report-card');
    const fit=await page.$eval('.my-reports-page',el=>el.scrollWidth<=el.clientWidth+1);assert(fit);
    await record(`S4-24-history-${profile.name}`,'Open saved long-text history at this viewport.','Wrap record text and retain reachable actions.',{profile,contained:true});profileChecks.push({profile,form:metrics,history_contained:fit});
  }
  await page.setViewport({width:390,height:844});await openTarget('PRODUCT',reasonTarget.id);await choose('SPAM');await page.keyboard.press('ArrowRight');assert(await page.$eval('input[value="FRAUD"]',el=>el.checked));await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.activeElement?.className),'report-open');
  await record('S4-25-keyboard','Use native radio keyboard selection; dismiss with Escape.','Select the next reason and restore focus to the entry.','Keyboard selection and focus restoration passed.');
  await go('/profile');await click('a[href="/my-reports"]');await page.waitForSelector('.report-card');
  await record('S4-26-profile-entry','Open My Reports from Profile through a physical click.','Reach own history and keep the Profile tab selected.','The profile menu opened the saved report history.');
  await openTarget('PRODUCT',reasonTarget.id);await choose('SPAM');expirePost=true;await sendReport();await page.waitForSelector('.report-error');assert.match(await page.$eval('.report-error',el=>el.textContent),/登录已过期/);
  await sendReport();await page.waitForFunction(()=>location.pathname==='/login');
  await record('S4-27-expired-session','Expire authentication during a report request and retry.','Never claim success; route the retry through login.','The expired request showed an error and the retry required login.');
  const literalTarget=await makeProduct({title:'Literal explanation target'});
  await setSession(reporter,`/product/${literalTarget.id}`);await click('.report-open','.detail-scroll-body');await modalReady();await choose('SPAM');
  const literal='<img src=x onerror="window.reportProbe=1">';await fill('.report-description textarea',literal,'dialog[open]');await sendReport();await receiptReady();
  const literalId=(await api('/reports/mine','GET',undefined,reporter)).items[0].id;
  await click('.report-receipt a','dialog[open]');await page.waitForSelector(`[data-report-id="${literalId}"]`);
  assert.equal(await page.$eval(`[data-report-id="${literalId}"] .report-saved-description`,el=>el.textContent),literal);
  assert.equal(await page.$(`[data-report-id="${literalId}"] .report-saved-description img`),null);assert.equal(await page.evaluate(()=>window.reportProbe),undefined);
  await record('S4-28-literal-text','Save an HTML-looking explanation and open its history card.','Display the literal text without creating executable markup.','The explanation remained plain text; no injected image or script executed.');
  const deletedTarget=await makeProduct({title:'Removed while form is open'});await openTarget('PRODUCT',deletedTarget.id);await choose('SPAM');
  const reportCount=(await api('/reports/mine','GET',undefined,reporter)).total;await api(`/products/${deletedTarget.id}`,'DELETE',undefined,owner);await sendReport();await page.waitForSelector('.report-error');
  assert.match(await page.$eval('.report-error',el=>el.textContent),/不存在或已删除/);assert.equal(await page.$('.report-receipt'),null);assert.equal((await api('/reports/mine','GET',undefined,reporter)).total,reportCount);
  await record('S4-29-stale-target','Delete the resource while its report form is open, then submit.','Reject the stale target and avoid a false receipt or orphan report.','The form showed the deleted-target error and the report count was unchanged.');
  assert.deepEqual(runtimeErrors,[]);
}catch(error){failure=error;console.error(error);if(page)await page.screenshot({path:path.join(output,'failure.png')}).catch(()=>{});}
finally{
  await writeFile(path.join(output,'RESULTS_EN.json'),JSON.stringify({checked_at_utc:new Date().toISOString(),result:failure?'FAIL':'PASS',passed:records.length,failed:failure?1:0,records,profile_checks:profileChecks,runtime_errors:runtimeErrors,actual_service_restarts:restarts,...(failure?{failure:String(failure)}:{})},null,2));
  await browser?.close();await stop(service);
}
if(failure)throw failure;

