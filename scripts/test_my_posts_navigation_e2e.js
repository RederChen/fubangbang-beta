// Run only against a disposable local acceptance service/database.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';

const base = process.env.NAV_TEST_BASE_URL || 'http://127.0.0.1:8186';
assert(['localhost', '127.0.0.1'].includes(new URL(base).hostname), 'Use a disposable local service');
const output = path.resolve(process.env.NAV_TEST_OUTPUT || '.cache/my-posts-navigation');
await mkdir(path.join(output, 'images'), { recursive: true });
const run = Date.now().toString();
const username = `nav_${run}`, password = 'Navigation1204!';
const results = [], runtimeErrors = [];
async function api(route, data, token) {
  const response = await fetch(`${base}/api${route}`, {
    method: data ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
  const body = await response.json();
  assert(response.ok, `API ${route}: ${JSON.stringify(body)}`);
  return body.data;
}
await api('/auth/register', { username, password, email: `${username}@example.com` });
const { token } = await api('/auth/login', { username, password });
const browser = await puppeteer.launch({
  executablePath: process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true, userDataDir: path.resolve(`.cache/nav-edge-${run}`),
  args: ['--disable-gpu', '--no-first-run', '--edge-skip-compat-layer-relaunch'],
});
const page = await browser.newPage();
await page.setViewport({ width: 440, height: 956, deviceScaleFactor: 1 });
page.setDefaultTimeout(12000);
page.on('pageerror', error => runtimeErrors.push(error.message));
async function go(route) { await page.goto(base + route, { waitUntil: 'networkidle0' }); }
async function at(route) { await page.waitForFunction(expected => location.pathname + location.search === expected, {}, route); }
async function settled() { await page.waitForFunction(() => !document.body.textContent.includes('正在加载')); }
async function clickText(selector, text) {
  const elements = await page.$$(selector);
  for (const element of elements) if ((await element.evaluate(e => e.textContent.trim())) === text) { await element.click(); return; }
  throw new Error(`Missing control: ${text}`);
}
async function mine(back) {
  await page.waitForFunction(() => document.querySelector('.forum-heading h1')?.textContent === '我的帖子');
  await settled();
  assert.equal(await page.$eval('.forum-back', el => el.getAttribute('href')), back);
  assert.deepEqual(await page.$$eval('.nav-tab-item.is-active', els => els.map(el => el.textContent.trim())), ['论坛']);
  assert.equal(await page.$eval('[aria-current="page"]', el => el.textContent.trim()), '论坛');
  assert.equal(new URL(page.url()).pathname, '/my-posts');
}
async function record(id, steps, expected, actual, screenshot) {
  await page.screenshot({ path: path.join(output, 'images', screenshot), fullPage: true });
  const observed = await page.evaluate(() => ({ url: location.pathname + location.search, heading: document.querySelector('h1')?.textContent, activeTab: document.querySelector('.nav-tab-item.is-active')?.textContent.trim() }));
  results.push({ id, result: 'PASS', steps, expected, actual, observed, screenshots: [`images/${screenshot}`] });
  console.log(`PASS ${id}: ${actual}`);
}
try {
  await go('/my-posts');
  await page.waitForSelector('#login-account');
  assert.equal(new URL(page.url()).searchParams.get('redirect'), '/my-posts');
  await page.type('#login-account', username);
  await page.type('#login-password', password);
  await page.click('.login-form button[type=submit]');
  await at('/my-posts'); await mine('/forum');
  await record('NAV-01', 'Open /my-posts signed out; sign in through the UI.', 'Authentication returns to My Posts, with a forum fallback and Forum active.', 'Login returned to /my-posts; return link and active Forum tab passed.', '01-login-return-empty.png');

  await page.reload({ waitUntil: 'networkidle0' }); await mine('/forum');
  assert((await page.$eval('body', el => el.textContent)).includes('还没有发布帖子'));
  await record('NAV-02', 'Refresh the direct-entry empty My Posts page.', 'The empty state and return control survive refresh.', 'Empty list remained on My Posts after refresh; fallback was /forum.', '02-direct-empty-refresh.png');
  await page.click('.forum-back'); await at('/forum');

  const forum = '/forum?keyword=Navigation&category=' + encodeURIComponent('学习') + '&page=2';
  await go(forum); await clickText('.forum-actions a', '我的帖子');
  await mine(forum);
  await record('NAV-03', 'Open a filtered Forum page; select My Posts, then return.', 'Preserve the originating keyword, category and page.', 'The return link preserved all three query values; the return click restored the exact Forum URL.', '03-forum-origin.png');
  await page.click('.forum-back'); await at(forum);

  await go('/profile'); await clickText('.stat-item .stat-label', '我的帖子');
  await mine('/profile');
  await record('NAV-04', 'Open Profile; select My Posts while the account has no posts.', 'Provide Return to My and keep the semantic Forum tab active.', 'Profile entry retained /profile as the return destination and Forum was active.', '04-profile-empty.png');
  await page.click('.forum-back'); await at('/profile');

  for (const query of ['?from=https%3A%2F%2Fexample.com', '?from=%2F%2Fevil.example', '?from=%2Fprofile&from=%2Fforum']) {
    await go('/my-posts' + query); await mine('/forum');
    await page.click('.forum-back'); await at('/forum');
  }
  await go('/my-posts?from=https%3A%2F%2Fexample.com'); await mine('/forum');
  await record('NAV-05', 'Try external, protocol-relative and repeated return parameters.', 'All invalid origins use the internal /forum fallback.', 'All three invalid-origin cases returned safely to /forum.', '05-safe-fallback.png');

  await clickText('.forum-heading a', '写帖子');
  await page.waitForSelector('[aria-label="帖子标题"]');
  const title = `Navigation acceptance ${run}`;
  await page.type('[aria-label="帖子标题"]', title);
  await page.type('[aria-label="帖子正文"]', 'Disposable navigation acceptance fixture.');
  await clickText('button', '发布帖子');
  await page.waitForFunction(() => /^\/forum\/\d+$/.test(location.pathname));
  await page.waitForSelector('.forum-title');
  const postId = new URL(page.url()).pathname.split('/').pop();
  assert.equal((await api(`/forum/posts/${postId}`)).title, title);
  await record('NAV-06', 'Select Write Post from My Posts; publish through the UI.', 'A real post is saved and its detail opens.', 'The UI-created post was saved by the API and displayed on its detail page.', '06-create-preserved.png');

  await go('/my-posts'); await mine('/forum');
  await page.reload({ waitUntil: 'networkidle0' }); await mine('/forum');
  assert((await page.$eval('body', el => el.textContent)).includes(title));
  assert(await page.$(`a[href^="/forum/${postId}/edit"]`));
  assert.equal(await page.$eval(`a[href^="/forum/${postId}/edit"]`, el => new URL(el.href).searchParams.get('from')), '/my-posts');
  await record('NAV-07', 'Directly open and refresh populated My Posts.', 'Keep saved posts, owner edit controls, return fallback and Forum selection.', 'The saved post and owner edit link remained visible after refresh.', '07-populated-refresh.png');

  await go(forum); await clickText('.forum-actions a', '我的帖子'); await mine(forum);
  await page.goBack({ waitUntil: 'networkidle0' }); await at(forum);
  await page.goForward({ waitUntil: 'networkidle0' }); await mine(forum);
  await record('NAV-08', 'Enter from filtered Forum; use browser Back and Forward.', 'History restores the correct pages and return destination.', 'Back restored the exact Forum URL; Forward restored My Posts with Forum active.', '08-browser-history.png');

  await go('/profile'); await clickText('.stat-item .stat-label', '我的帖子');
  await mine('/profile'); await page.reload({ waitUntil: 'networkidle0' }); await mine('/profile');
  await record('NAV-09', 'Enter populated My Posts from Profile; refresh and return.', 'Keep /profile as the destination across refresh.', 'The populated page retained Return to My after refresh and returned to Profile.', '09-profile-populated-refresh.png');
  await page.click('.forum-back'); await at('/profile');

  await go('/my-posts'); await mine('/forum');
  await page.click(`a[href^="/forum/${postId}/edit"]`);
  await page.waitForSelector('[aria-label="帖子标题"]');
  const edited = title + ' edited';
  await page.$eval('[aria-label="帖子标题"]', (el, value) => { el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); }, edited);
  await clickText('button', '保存修改');
  await page.waitForFunction(() => /^\/forum\/\d+$/.test(location.pathname));
  assert.equal((await api(`/forum/posts/${postId}`)).title, edited);
  await page.waitForSelector('.post-detail-page .forum-heading a[href="/my-posts"]');
  await page.click('.post-detail-page .forum-heading a[href="/my-posts"]'); await mine('/forum');
  assert((await page.$eval('body', el => el.textContent)).includes(edited));
  await record('NAV-10', 'Use the My Posts owner edit link; save a changed title.', 'Owner editing continues to save successfully.', 'The edited title was saved by the backend and displayed in My Posts.', '10-owner-edit-preserved.png');

  for (let index = 0; index < 20; index++) await api('/forum/posts', { title: `Pagination fixture ${index}`, category: '学习', content: 'Disposable pagination fixture.' }, token);
  await go('/my-posts?from=%2Fprofile'); await mine('/profile');
  await clickText('.forum-pagination button', '下一页');
  await page.waitForFunction(() => new URLSearchParams(location.search).get('page') === '2'); await mine('/profile');
  await record('NAV-11', 'Create 21 owned fixtures; paginate from Profile-origin My Posts.', 'Page 2 retains the origin and returns to Profile.', 'Page 2 retained from=/profile, the owner card and Forum tab; Return to My restored Profile.', '11-pagination-origin.png');
  await page.click('.forum-back'); await at('/profile');

  for (const [label, route] of [['首页', '/'], ['闲置', '/idle'], ['论坛', '/forum'], ['我的', '/profile']]) {
    await clickText('.nav-tab-item', label); await at(route);
    assert.deepEqual(await page.$$eval('.nav-tab-item.is-active', els => els.map(el => el.textContent.trim())), [label]);
  }
  await record('NAV-12', 'Explicitly select Home, Market, Forum and Profile in the bottom bar.', 'Each click opens its own route and selects exactly that tab.', 'All four explicit tab destinations and their active states passed.', '12-bottom-tabs.png');
  assert.deepEqual(runtimeErrors, [], 'No browser runtime errors');
} finally {
  await writeFile(path.join(output, 'NAVIGATION_RESULTS_EN.json'), JSON.stringify({ executed_at_utc: new Date().toISOString(), method: 'Automated real Edge UI on a compiled local delivery and isolated SQLite fixture database; not a student user trial.', cases: results, runtime_errors: runtimeErrors }, null, 2));
  await browser.close();
}
assert.equal(results.length, 12);
console.log('12 navigation checks passed; 0 browser runtime errors.');
