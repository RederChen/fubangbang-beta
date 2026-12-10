// Real mouse/wheel/touch acceptance against disposable data only.
import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import puppeteer from 'puppeteer-core';
import { root, backend, python, stop, waitFor } from './local_runtime.js';

const output = path.resolve(process.env.SPRINT5_TEST_OUTPUT || 'docs/beta/sprint5/browser');
const site = path.resolve(process.env.SPRINT5_TEST_SITE || '.cache/sprint5-site');
const isolated = path.join(root, '.cache', `sprint5-${Date.now()}`);
await mkdir(path.join(output, 'images'), { recursive: true }); await mkdir(isolated, { recursive: true });
const port = await new Promise(resolve => { const server = createServer(); server.listen(0, '127.0.0.1', () => { const port = server.address().port; server.close(() => resolve(port)); }); });
const base = `http://127.0.0.1:${port}`;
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
async function reviewed(status) { await page.waitForFunction(s=>document.querySelector('.moderation-card .status')?.textContent===s&&!document.querySelector('form:has([name="decision"])'),{},status); }
try {
  await start();
  const stamp=Date.now(),password='Sprint5Acceptance123!';
  async function account(label){const username=`s5_${label}_${stamp}`;await api('/auth/register','POST',{username,email:username+'@example.com',password});const result=await api('/auth/login','POST',{username,password});return {...result,username};}
  const owner=await account('owner'),reporter=await account('reporter'),admin=await account('admin'),admin2=await account('admin2'),other=await account('other');
  assert.equal(admin.user.id,3);assert.equal(admin2.user.id,4);
  const product=changes=>api('/products','POST',{title:'S5 report textbook',price:15,category:'教材',location:'旗山校区 图书馆',tag_ids:[1],image_url:'',...changes},owner.token);
  const guide=changes=>api('/forum/posts','POST',{title:'S5 report guide',content:'请如实描述校园资源。',category:'学习',tag_ids:[1],...changes},owner.token);
  const item=await product({}),post=await guide({}),dismissPost=await guide({title:'S5 normal guide'}),wanted=await product({title:'S5 wanted',post_type:'WANTED',price:0});
  const report=async(kind,id,token=reporter.token)=>(await api('/reports','POST',{target_type:kind,target_id:id,reason:'SPAM',description:'重复广告测试说明'},token)).report;
  const first=await report('PRODUCT',item.id),second=await report('GUIDE',post.id),dismissed=await report('GUIDE',dismissPost.id),wantedReport=await report('PRODUCT',wanted.id);
  browser=await puppeteer.launch({executablePath:process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',headless:true,args:['--no-first-run'],userDataDir:path.join(isolated,'edge')});
  page=await browser.newPage();page.setDefaultTimeout(15000);await page.setViewport({width:390,height:844});page.on('pageerror',e=>runtimeErrors.push(e.message));
  let failList=false,loseReview=false,holdReview=false,heldRequest;
  await page.setRequestInterception(true);
  page.on('request',async request=>{try{
    const pathname=new URL(request.url()).pathname;
    if(pathname==='/api/moderation/reports'&&failList){failList=false;await request.respond({status:503,contentType:'application/json',body:JSON.stringify({code:503,message:'审核列表暂时不可用',data:null})});return;}
    if(/^\/api\/moderation\/reports\/\d+\/review$/.test(pathname)&&request.method()==='POST'){
      if(loseReview){loseReview=false;const response=await fetch(base+pathname,{method:'POST',headers:{'Content-Type':'application/json',Authorization:request.headers().authorization},body:request.postData()});assert.equal(response.status,200);await request.respond({status:503,contentType:'application/json',body:JSON.stringify({code:503,message:'保存结果暂不可用，请重试',data:null})});return;}
      if(holdReview){holdReview=false;heldRequest=request;return;}
    }
    await request.continue();
  }catch(e){console.error(String(e));}});
  await setSession(null,'/admin/reports');await page.waitForFunction(()=>location.pathname==='/login');
  await fill('#login-account',reporter.username);await fill('#login-password',password);await click('.submit-btn');
  await page.waitForFunction(()=>document.body.textContent.includes('仅平台管理员'));
  await record('S5-01-ordinary-access','Open the admin route anonymously, then log in as an ordinary reporter.','Require login and deny admin data.','Login returned to the requested route, which denied the ordinary account.');
  await go('/profile');await page.waitForSelector('.menu-container');assert.equal(await page.$('a[href="/admin/reports"]'),null);
  const denied=await fetch(base+'/api/moderation/reports',{headers:{Authorization:'Bearer '+reporter.token}});assert.equal(denied.status,403);
  await record('S5-02-server-permission','Inspect ordinary profile and directly request the admin API.','Hide the admin entry and return 403.','No admin menu appeared; the protected endpoint denied the request.');
  await setSession(admin.token,'/profile');await page.waitForSelector('a[href="/admin/reports"]');await click('a[href="/admin/reports"]');await page.waitForSelector('.moderation-card[data-report-id]');
  assert.equal(await page.$$eval('.moderation-card[data-report-id]',n=>n.length),4);
  assert.equal(await page.$eval('.nav-tab-item.is-active',n=>n.textContent.trim()),'我的');
  await record('S5-03-admin-entry','Sign in as the configured reviewer and open Profile > Report review.','Show the pending queue and Profile navigation state.','The reviewer saw four pending records and the correct bottom tab.');
  await page.select('.moderation-filters label:nth-child(2) select','GUIDE');await click('.moderation-filters button');await page.waitForFunction(()=>new URL(location.href).searchParams.get('target_type')==='GUIDE');
  await page.waitForFunction(()=>document.querySelectorAll('.moderation-card[data-report-id]').length===2);
  await record('S5-04-filter','Filter the pending queue to guides.','Show only the two guide reports.','Status and target filters returned the expected guide records.');
  await click(`article[data-report-id="${second.id}"] a`);await page.waitForSelector('.moderation-card .heading');await click('.moderation-page header a');
  await page.waitForSelector('.moderation-filters');assert.equal(new URL(page.url()).searchParams.get('target_type'),'GUIDE');
  await record('S5-05-list-return','Open a guide review detail and return.','Retain list filters.','The GUIDE filter survived the detail round trip.');
  await adminDetail(first.id);await saveReview();assert.match(await page.$eval('form [role=alert]',n=>n.textContent),/请选择审核/);
  await record('S5-06-required-decision','Attempt saving without choosing a decision.','Show validation and keep the report pending.','A required-decision message appeared without a saved review.');
  await reviewForm('UPHELD','太短',true);await saveReview();assert.match(await page.$eval('form [role=alert]',n=>n.textContent),/至少 5/);
  await record('S5-07-required-explanation','Choose upheld and hide but enter fewer than five characters.','Reject the short processing note.','The processing note was required before a review could be saved.');
  await fill('textarea[aria-label="处理说明"]','核对后确认广告重复，暂时下架处理。');await saveReview();await reviewed('举报成立');
  let state=await api('/moderation/reports/'+first.id,'GET',undefined,admin.token);assert.equal(state.target_hidden,true);assert.equal(state.audit.length,1);
  await record('S5-08-uphold-hide','Submit an upheld decision with hide through real inputs.','Save one decision, hide the target and show audit history.','The saved review, content state and single audit event agreed.');
  await setSession(reporter.token,'/my-reports');await page.waitForSelector(`article[data-report-id="${first.id}"] .report-result`);
  assert.match(await page.$eval(`article[data-report-id="${first.id}"]`,n=>n.textContent),/举报成立[\s\S]*核对后确认广告重复/);assert.equal(await page.$(`article[data-report-id="${first.id}"] a`),null);
  await record('S5-09-reporter-result','Open My Reports as the reporter after review.','Show the decision, processing explanation and unavailable original-content state.','Private history displayed the upheld result and retained the original report.');
  await go('/notifications');await page.waitForSelector('.notification-card .forum-button.primary');await click('.notification-card .forum-button.primary');await page.waitForSelector('.report-result');
  await record('S5-10-result-notification','Open the review notification.','Navigate to the reporter’s own history.','The saved review notification opened My Reports.');
  await setSession(owner.token,'/my-reports');await page.waitForSelector('.reports-empty');
  await record('S5-11-private-isolation','Switch to the content owner and view report history.','Do not expose the reporter’s records.','The owner’s private report list was empty.');
  await setSession(null,'/idle');await page.waitForSelector('.product-card');assert.equal(await page.$(`a[href="/product/${item.id}"]`),null);
  assert(!(await api('/products?keyword=S5')).some(p=>p.id===item.id));assert.equal((await api('/forum/posts/'+post.id+'/related-products')).some(p=>p.id===item.id),false);
  await record('S5-12-hidden-surfaces','Inspect market/search API and the matching guide’s related products.','Exclude the hidden item on each surface.','List, keyword discovery and association all excluded the same hidden resource.');
  await go('/product/'+item.id);await page.waitForFunction(()=>document.body.textContent.includes('内容已下架'));assert.equal(await page.$('.report-open'),null);
  await record('S5-13-hidden-direct-route','Open the hidden item by its saved URL.','Show unavailable feedback, without an editable or reportable substitute.','The direct detail refused access and did not fall back to mock content.');
  await setSession(admin.token,'/admin/reports/'+second.id);await page.waitForSelector('.moderation-card .heading');await reviewForm('UPHELD','核对攻略广告内容，执行下架保留记录。',true);await saveReview();await reviewed('举报成立');
  assert.equal((await api('/products/'+wanted.id+'/related-guides')).some(p=>p.id===post.id),false);
  const guideDirect=await fetch(base+'/api/forum/posts/'+post.id);assert.equal(guideDirect.status,404);
  await record('S5-14-guide-hide','Review a guide as upheld with hide.','Hide its public detail and related-guide entries.','The guide disappeared consistently while its report and audit remained.');
  await adminDetail(dismissed.id);await reviewForm('DISMISSED','核对后未发现违规，保留原有内容。');await saveReview();await reviewed('已驳回');
  assert.equal((await api('/forum/posts/'+dismissPost.id)).id,dismissPost.id);
  await record('S5-15-dismiss','Dismiss a separate guide report with an explanation.','Retain the original guide and save the rejection result.','The guide remained public and the report was marked dismissed.');
  await setSession(reporter.token,'/forum/'+dismissPost.id);await click('.report-open');await modalReady();await choose('SPAM');await sendReport();await receiptReady();
  assert.match(await page.$eval('.report-receipt',n=>n.textContent),/已驳回/);await dismiss();
  await record('S5-16-reviewed-duplicate','Repeat the already dismissed guide report.','Return its existing processed receipt and current status.','The duplicate receipt displayed the saved dismissed status instead of Pending.');
  await setSession(admin.token,'/admin/reports/'+first.id);await page.waitForSelector('textarea[aria-label="恢复说明"]');await click('form:has([aria-label="恢复说明"]) button');assert.match(await page.$eval('form:has([aria-label="恢复说明"]) [role=alert]',n=>n.textContent),/至少 5/);
  await record('S5-17-restore-validation','Try restoring without a sufficient note.','Keep content hidden and require a restoration explanation.','The restore action required a meaningful explanation.');
  await fill('textarea[aria-label="恢复说明"]','复核内容已修正，恢复对外展示。');await click('form:has([aria-label="恢复说明"]) button');await page.waitForFunction(()=>document.querySelectorAll('.audit').length===2&&!document.querySelector('[aria-label="恢复说明"]'));
  state=await api('/moderation/reports/'+first.id,'GET',undefined,admin.token);assert.equal(state.target_hidden,false);assert.equal(state.status,'UPHELD');assert.equal((await api('/products/'+item.id)).title,item.title);
  await record('S5-18-restore','Restore the hidden item with a corrective explanation.','Restore visibility without rewriting the original decision.','The item reappeared; the upheld decision and both audit events were retained.');
  const race=await product({title:'S5 stale review'}),raceReport=await report('PRODUCT',race.id);
  await adminDetail(raceReport.id);await reviewForm('DISMISSED','当前页面原计划驳回，请与最新记录核对。');
  await api('/moderation/reports/'+raceReport.id+'/review','POST',{decision:'UPHELD',action:'KEEP',note:'另一位管理员已经完成核对。',expected_version:0},admin2.token);
  await saveReview();await page.waitForFunction(()=>document.querySelector('form [role=alert]')?.textContent.includes('已由其他操作处理'));
  assert.equal((await api('/moderation/reports/'+raceReport.id,'GET',undefined,admin.token)).audit.length,1);
  await record('S5-19-stale-admin','Save from an old tab after another administrator has completed the review.','Reject the stale operation without overwriting the first decision.','A conflict message preserved the other administrator’s single decision.');
  await click('.moderation-page header button');await reviewed('举报成立');
  const lost=await product({title:'S5 lost response'}),lostReport=await report('PRODUCT',lost.id);
  await adminDetail(lostReport.id);await reviewForm('UPHELD','响应中断后重试应保留同一处理记录。',true);loseReview=true;await saveReview();await page.waitForFunction(()=>document.querySelector('form [role=alert]')?.textContent.includes('保存结果暂不可用'));
  assert.equal(await page.$eval('textarea[aria-label="处理说明"]',n=>n.value),'响应中断后重试应保留同一处理记录。');await saveReview();await reviewed('举报成立');assert.equal((await api('/moderation/reports/'+lostReport.id,'GET',undefined,admin.token)).audit.length,1);
  await record('S5-20-lost-response','Lose the first review response after it is saved, then retry the same form.','Recover the original decision with no second action.','The retained input recovered one saved review and one audit event.');
  const locked=await product({title:'S5 pending request'}),lockReport=await report('PRODUCT',locked.id);
  await adminDetail(lockReport.id);await reviewForm('DISMISSED','提交过程中应锁定操作和输入。');holdReview=true;await saveReview();
  await page.waitForFunction(()=>document.querySelector('form:has([name=decision]) textarea')?.disabled);
  assert.equal(await page.$eval('form:has([name=decision]) button[type=submit]',n=>n.disabled),true);assert.equal(await page.$eval('fieldset',n=>n.disabled),true);
  await record('S5-21-saving-lock','Hold a review request in flight.','Disable repeat submission and changing the decision or note.','The real request locked inputs and the save button.');
  await heldRequest.continue();await reviewed('已驳回');
  failList=true;await go('/admin/reports');await page.waitForFunction(()=>document.body.textContent.includes('审核列表暂时不可用'));await click('.request-state button');await page.waitForSelector('.moderation-card[data-report-id]');
  await record('S5-22-list-retry','Fail the queue load once and use the visible retry action.','Show failure without old data and recover the current queue.','The queue recovered after its retry button was pressed.');
  for(let i=0;i<11;i++){const extra=await product({title:'S5 page item '+i});await report('PRODUCT',extra.id);}
  await go('/admin/reports?status=PENDING&target_type=PRODUCT');await page.waitForSelector('.pagination');await click('.pagination button:last-child');await page.waitForFunction(()=>new URL(location.href).searchParams.get('page')==='2');await page.waitForSelector('.moderation-card[data-report-id]');await click('.moderation-card[data-report-id] a');await page.waitForSelector('.moderation-card .heading');await click('.moderation-page header a');await page.waitForSelector('.pagination');assert.equal(new URL(page.url()).searchParams.get('page'),'2');
  await record('S5-23-pagination-return','Visit page two, open a detail and return.','Preserve status/type/page together.','The filtered second-page queue was restored.');
  await go('/admin/reports?status=PENDING&page=9999');await page.waitForFunction(()=>new URL(location.href).searchParams.get('page')==='2');await page.waitForSelector('.moderation-card[data-report-id]');
  await record('S5-24-out-of-range','Open a queue page beyond its last result.','Clamp to the last populated page.','The queue recovered to its last valid page.');
  for(const profile of profiles){
    await page.setViewport({...profile,isMobile:profile.name.startsWith('mobile'),hasTouch:profile.name.startsWith('mobile')});
    await adminDetail(wantedReport.id);await reviewForm('UPHELD','长屏和短屏均应保留可操作的审核按钮。');
    const submit='form:has([name="decision"]) button[type=submit]';const point=await reach(submit);
    assert(point.visible);assert(await page.$eval(submit,n=>n.offsetHeight>=44));
    assert.equal(await page.$eval('#app-mobile-frame',n=>n.scrollWidth>n.clientWidth),false);
    await record('S5-25-review-'+profile.name,'Use real scrolling to reach review fields and save control at '+profile.name+'.','No clipping; the action remains reachable and at least 44 CSS px tall.','The review form was reachable at '+profile.width+'x'+profile.height+'.');
    await adminDetail(second.id);const restoreButton='form:has([aria-label="恢复说明"]) button';await reach(restoreButton);assert.equal(await page.$eval('#app-mobile-frame',n=>n.scrollWidth>n.clientWidth),false);
    await record('S5-26-restore-'+profile.name,'Reach restoration controls on a processed guide at '+profile.name+'.','Keep restoration and its explanation reachable.','The restoration control fit within the tested frame.');
  }
  await page.setViewport({width:390,height:844});await adminDetail(wantedReport.id);await reviewForm('UPHELD','<img src=x onerror=alert(1)> 审核说明按文本保存');await saveReview();await reviewed('举报成立');assert.match(await page.$eval('.moderation-card',n=>n.textContent),/<img src=x/);assert.equal(await page.$('.moderation-card p img'),null);
  await record('S5-27-literal-note','Save an explanation containing HTML-like characters.','Render it as literal text.','The explanation remained text and did not create an injected image.');
  const historyBefore=await api('/reports/mine','GET',undefined,reporter.token);const auditBefore=(await api('/moderation/reports/'+first.id,'GET',undefined,admin.token)).audit;
  await restart();await adminDetail(first.id);assert.deepEqual((await api('/moderation/reports/'+first.id,'GET',undefined,admin.token)).audit,auditBefore);assert.deepEqual(await api('/reports/mine','GET',undefined,reporter.token),historyBefore);
  await record('S5-28-restart','Restart the actual backend and reopen results with existing tokens.','Retain decisions, explanations, audit events and restored visibility.','The saved history and audit were byte-equivalent after one service restart.');
  const keyboardItem=await product({title:'S5 keyboard review'}),keyboardReport=await report('PRODUCT',keyboardItem.id);
  await adminDetail(keyboardReport.id);await click('label:has(input[value="UPHELD"])');await page.keyboard.press('ArrowRight');
  assert.equal(await page.$eval('input[value="DISMISSED"]',n=>n.checked),true);
  await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('aria-label')),'处理说明');
  await page.keyboard.type('键盘操作完成审核，保留处理说明。');await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement?.getAttribute('type')),'submit');await page.keyboard.press('Enter');await reviewed('已驳回');
  await record('S5-29-keyboard-review','Select the decision with arrow keys, Tab to the explanation and submit with Enter.','Complete review without a mouse-only action.','Native radio selection, keyboard focus order and Enter submission saved the review.');
  assert.deepEqual(runtimeErrors,[]);
}catch(error){failure=error;console.error(error.stack||error);if(page)await page.screenshot({path:path.join(output,'failure.png')}).catch(()=>{});}
finally{
 await writeFile(path.join(output,'RESULTS_EN.json'),JSON.stringify({result:failure?'FAIL':'PASS',passed:records.length,failed:failure?1:0,cases:records,runtime_errors:runtimeErrors,service_restarts:restarts,...(failure?{failure:String(failure)}:{})},null,2));
 if(browser)await browser.close();await stop(service);
}
if(failure)process.exitCode=1;
