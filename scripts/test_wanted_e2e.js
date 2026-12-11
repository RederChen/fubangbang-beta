import assert from 'node:assert/strict';
import path from 'node:path';

export async function testWanted({ seller, buyer, go, at, fill, clickText, bodyContains, api, run, output }) {
  const title = `求购教材 ${run}`;
  await go(seller, '/publish?post_type=WANTED');
  await bodyContains(seller, '预算（选填）');
  await fill(seller, 'input[maxlength="30"]', title);
  await fill(seller, 'textarea', '需要第七版上册，可接受笔记，图书馆面交。');
  await clickText(seller, '.chip-btn', '教材');
  await fill(seller, 'input[aria-label="具体面交地点"]', '图书馆');
  await seller.screenshot({ path: path.join(output, 'wanted-publish.png'), fullPage: true });
  await seller.click('.footer-submit-btn');
  await seller.waitForFunction(() => /^\/product\/\d+$/.test(location.pathname));
  const id = Number(new URL(seller.url()).pathname.split('/').pop());
  const saved = (await (await fetch(`${api}/products/${id}`)).json()).data;
  assert.equal(saved.post_type, 'WANTED');
  assert.equal(saved.price, 0);
  assert.equal(saved.image_url, '');
  await bodyContains(seller, '预算面议');
  await bodyContains(seller, '编辑求购');
  assert.equal(await seller.$('.hero-image-box'), null);
  console.log('PASS wanted UI publish without image/budget persists a distinct WANTED post');

  await go(buyer, '/idle');
  await clickText(buyer, '.post-type-tabs button', '求购');
  await buyer.waitForFunction(() => new URLSearchParams(location.search).get('post_type') === 'WANTED');
  await fill(buyer, '.market-search input', title);
  await buyer.click('.market-search button');
  await buyer.waitForFunction(t => document.querySelectorAll('.products-grid .product-card').length === 1 &&
    document.querySelector('.products-grid').textContent.includes(t), {}, title);
  assert.equal(await buyer.$('.products-grid .product-image'), null);
  await buyer.screenshot({ path: path.join(output, 'wanted-market.png'), fullPage: true });
  await buyer.click('.products-grid .product-card');
  await at(buyer, `/product/${id}`);
  await bodyContains(buyer, '联系求购者');
  assert.equal(await buyer.$('.hero-image-box'), null);
  assert.equal(await buyer.$('button.primary-buy-btn'), null);
  await buyer.screenshot({ path: path.join(output, 'wanted-detail.png'), fullPage: true });
  await clickText(buyer, 'button.sub-btn', '联系求购者');
  await buyer.waitForSelector('dialog[open]');
  await bodyContains(buyer, saved.seller.name + '@example.com');
  await buyer.screenshot({ path: path.join(output, 'wanted-contact.png'), fullPage: true });
  await buyer.click('dialog[open] [aria-label="关闭对话框"]');
  console.log('PASS wanted type filter, keyword search, detail and authenticated contact without reservation button');

  await go(seller, `/product/${id}/edit`);
  assert.equal(await seller.$('.photo-img'), null);
  await fill(seller, '.price-input', '35.50');
  await seller.click('.footer-submit-btn');
  await at(seller, `/product/${id}`);
  await bodyContains(seller, '预算 ¥35.5');
  await go(seller, '/my-products');
  for (const [label, status] of [['已关闭', 'OFFLINE'], ['求购中', 'AVAILABLE']]) {
    const changed = seller.waitForResponse(r => r.url().endsWith(`/api/products/${id}/status`) && r.request().method() === 'PATCH');
    await seller.evaluate((t, label) => {
      const card = [...document.querySelectorAll('.account-card')].find(c => c.textContent.includes(t));
      [...card.querySelectorAll('button')].find(b => b.textContent.trim() === label).click();
    }, title, label);
    const changeResponse = await changed;
    assert.equal(changeResponse.status(), 200);
    assert.equal((await changeResponse.json()).data.status, status);
    await seller.waitForFunction((t, label) => {
      const card = [...document.querySelectorAll('.account-card')].find(c => c.textContent.includes(t));
      return [...card.querySelectorAll('button')].some(b => b.textContent.trim() === label && b.disabled) &&
        !card.querySelector('button.danger').disabled;
    }, {}, title, label);
    const publicResponse = await fetch(`${api}/products/${id}`);
    const ownerStatus = await seller.evaluate(async id => (await (await fetch('/api/products/'+id, { headers: { Authorization: 'Bearer '+localStorage.getItem('token') } })).json()).data.status, id);
    assert.equal(ownerStatus, status);
    await buyer.reload({ waitUntil: 'networkidle0' });
    if (status === 'OFFLINE') { assert.equal(publicResponse.status, 404); await bodyContains(buyer, '商品已下架或求购已关闭'); }
    else { assert.equal(publicResponse.status, 200); await bodyContains(buyer, label); }
  }
  await seller.screenshot({ path: path.join(output, 'wanted-owner-controls.png'), fullPage: true });
  console.log('PASS wanted owner edits budget, closes privately and reopens publicly with persisted state');

  for (const width of [375, 390, 440]) {
    await buyer.setViewport({ width, height: 812 });
    await go(buyer, '/idle?post_type=WANTED');
    assert.equal(await buyer.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  }
  await seller.evaluate(t => {
    const card = [...document.querySelectorAll('.account-card')].find(c => c.textContent.includes(t));
    card.querySelector('button.danger').click();
  }, title);
  await clickText(seller, 'dialog[open] button', '确认删除');
  await seller.waitForFunction(t => !document.querySelector('.account-page').textContent.includes(t), {}, title);
  assert.equal((await fetch(`${api}/products/${id}`)).status, 404);
  console.log('PASS wanted mobile layouts at 375/390/440px and owner confirmed deletion');
}
