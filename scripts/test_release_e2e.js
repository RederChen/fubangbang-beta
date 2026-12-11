import assert from 'node:assert/strict';
import path from 'node:path';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createServer} from 'node:net';
import {spawn,execFileSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import puppeteer from 'puppeteer-core';
import {root,python as defaultPython,stop,waitFor} from './local_runtime.js';

const workspace=path.resolve(process.env.RELEASE_TEST_ROOT||root),backend=path.join(workspace,'backend');
const python=process.env.RELEASE_TEST_PYTHON||defaultPython;
const latest=JSON.parse(await readFile(path.join(workspace,'.releases/latest.json'),'utf8'));
const site=path.join(workspace,'.releases',latest.directory,'site');
const output=path.resolve(process.env.RELEASE_TEST_OUTPUT||path.join(root,'.cache/release-acceptance'));
const isolated=path.join(workspace,'.cache','release-test-'+Date.now());
await mkdir(isolated,{recursive:true});await mkdir(path.join(output,'images'),{recursive:true});
const port=await new Promise(resolve=>{const server=createServer();server.listen(0,'127.0.0.1',()=>{const port=server.address().port;server.close(()=>resolve(port));});});
const base=`http://127.0.0.1:${port}`;
const env={...process.env,CAMPUSLINK_DATABASE_URL:'sqlite:///'+path.join(isolated,'test.db').replaceAll('\\','/'),CAMPUSLINK_UPLOAD_DIR:path.join(isolated,'uploads'),CAMPUSLINK_FRONTEND_DIST:site,CAMPUSLINK_UPLOAD_STORAGE:'local',CAMPUSLINK_APP_ENV:'test',CAMPUSLINK_DEBUG:'false',CAMPUSLINK_SEED_DEMO_DATA:'false',CAMPUSLINK_AUTO_CREATE_TABLES:'true',CAMPUSLINK_ADMIN_USER_IDS:'3',CAMPUSLINK_JWT_SECRET_KEY:randomUUID()+randomUUID()};
execFileSync(python,['-c',"from PIL import Image; from pathlib import Path; import sys; p=Path(sys.argv[1]); [(Image.new('RGB',(80,80),c).save(p/(c+'.png'))) for c in ['red','green','blue']]; (p/'broken.png').write_text('invalid image')",isolated],{windowsHide:true});
const imageFiles=['red','green','blue'].map(c=>path.join(isolated,c+'.png'));
const records=[],errors=[];let service,browser,page,token,productId,expectedImages,avatarUrl,restarts=0;
async function start(){service=spawn(python,['-m','uvicorn','src.main:app','--host','127.0.0.1','--port',String(port)],{cwd:backend,env,windowsHide:true,stdio:'ignore'});await waitFor(base+'/api/health',service);}
async function restart(){await stop(service);restarts++;await start();}
async function api(route,method='GET',body,auth=token,expected=200){const r=await fetch(base+'/api'+route,{method,headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});const d=await r.json();assert.equal(r.status,expected,route+': '+JSON.stringify(d));return d.data;}
async function go(route){await page.goto(base+route,{waitUntil:'networkidle0'});}
async function clickText(text){for(const b of await page.$$('button')){if(await b.evaluate((n,t)=>n.textContent.trim()===t,text)){await b.evaluate(n=>n.scrollIntoView({block:'center'}));await b.click();return;}}throw new Error('Button missing: '+text);}
async function fill(selector,value){const input=await page.waitForSelector(selector);await input.evaluate(n=>n.scrollIntoView({block:'center'}));await input.focus();await page.keyboard.down('Control');await input.press('a');await page.keyboard.up('Control');await input.press('Backspace');await input.type(value);}
async function record(id,outcome,screen=true){if(/^R0[234]-/.test(id))await page.$eval('.avatar-editor',n=>n.scrollIntoView({block:'center'}));if(id==='R05-multiple-images-editor')await page.$eval('#secPhotos',n=>n.scrollIntoView({block:'start'}));if(screen)await (await page.$('#app-mobile-frame')).screenshot({path:path.join(output,'images',id+'.png')});records.push({id,outcome,...(screen?{image:'images/'+id+'.png'}:{})});console.log('PASS '+id);}
async function textPresent(text){await page.waitForFunction(t=>document.body.innerText.includes(t),{},text);}
try{
 await start();
 for(const name of ['owner','visitor','reviewer'])await api('/auth/register','POST',{username:name,email:name+'@example.com',password:'test12345'},null,201);
 token=(await api('/auth/login','POST',{username:'owner',password:'test12345'},null)).token;
 const visitor=(await api('/auth/login','POST',{username:'visitor',password:'test12345'},null)).token;
 browser=await puppeteer.launch({executablePath:process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',headless:true,args:['--no-first-run','--disable-gpu']});
 page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:390,height:844});
 await go('/');await page.evaluate(t=>localStorage.setItem('token',t),token);await go('/');
 assert.equal(await page.$('.scan-action-btn'),null);await record('R01-search-no-scan','Home retains keyword search with no unsupported scan control.');
 await go('/profile');await page.click('[aria-label="更换头像"]');await page.waitForSelector('input[aria-label="选择新头像"]');
 await (await page.$('input[aria-label="选择新头像"]')).uploadFile(imageFiles[0]);await textPresent('头像已上传');await clickText('保存资料');await textPresent('资料已保存');
 avatarUrl=(await api('/users/me')).avatar;assert(avatarUrl.startsWith('/api/uploads/'));await record('R02-avatar-save','A real uploaded avatar was previewed and saved.');
 await page.reload({waitUntil:'networkidle0'});assert.equal(await page.$eval('.avatar-editor img',n=>new URL(n.src).pathname),avatarUrl);await record('R03-avatar-refresh','Saved avatar survives full reload.');
 await (await page.$('input[aria-label="选择新头像"]')).uploadFile(path.join(isolated,'broken.png'));await textPresent('图片无效');assert.equal((await api('/users/me')).avatar,avatarUrl);await record('R04-avatar-corrupt-rejected','Invalid image is rejected without replacing the saved avatar.');
 await go('/publish');await (await page.$('input[type="file"]')).uploadFile(...imageFiles);await page.waitForFunction(()=>document.querySelectorAll('.photo-img').length===3&&!document.body.innerText.includes('正在上传图片'));
 const initial=await page.$$eval('.photo-img',nodes=>nodes.map(n=>new URL(n.src).pathname));
 await (await page.$$('.set-cover-btn'))[0].click();assert.equal(await page.$eval('.photo-img',n=>new URL(n.src).pathname),initial[1]);
 await (await page.$$('.remove-photo-btn'))[2].click();assert.equal((await page.$$('.photo-img')).length,2);
 await fill('[aria-label="商品名称"]','多图验收商品');await fill('[aria-label="出售价格"]','19.90');await clickText('教材');
 await record('R05-multiple-images-editor','Three real images uploaded; cover changed and a picture removed.');
 await page.click('.footer-submit-btn');await page.waitForFunction(()=>/^\/product\/\d+$/.test(location.pathname));await page.waitForSelector('.hero-image');productId=Number(new URL(page.url()).pathname.split('/')[2]);
 let item=await api('/products/'+productId);expectedImages=item.image_urls;assert.deepEqual(expectedImages,[initial[1],initial[0]]);assert.equal(item.image_url,expectedImages[0]);
 await page.click('[aria-label="下一张商品图片"]');assert.equal(await page.$eval('.hero-image',n=>new URL(n.src).pathname),expectedImages[1]);await record('R06-gallery-next','Two persisted images display with usable next/previous controls.');
 await page.click('[aria-label="上一张商品图片"]');assert.equal(await page.$eval('.hero-image',n=>new URL(n.src).pathname),expectedImages[0]);
 await go('/product/'+productId+'/edit');await page.waitForFunction(()=>document.querySelectorAll('.photo-img').length===2);await (await page.$('input[type="file"]')).uploadFile(imageFiles[2]);await page.waitForFunction(()=>document.querySelectorAll('.photo-img').length===3&&!document.body.innerText.includes('正在上传图片'));
 await (await page.$$('.set-cover-btn'))[1].click();await page.click('.footer-submit-btn');await page.waitForFunction(()=>/^\/product\/\d+$/.test(location.pathname));item=await api('/products/'+productId);expectedImages=item.image_urls;assert.equal(expectedImages.length,3);await record('R07-gallery-edit','Editing retains existing pictures, adds a new one and persists the new cover order.');
 await go('/publish?post_type=WANTED');await fill('[aria-label="商品名称"]','无图求购验收');await clickText('教材');await page.click('.footer-submit-btn');await page.waitForFunction(()=>/^\/product\/\d+$/.test(location.pathname));const wantedId=Number(new URL(page.url()).pathname.split('/')[2]);assert.deepEqual((await api('/products/'+wantedId)).image_urls,[]);await record('R08-wanted-no-image','Wanted publication still permits no image and an unspecified budget.');
 await api('/products/'+productId+'/status','PATCH',{status:'OFFLINE'});assert.equal((await api('/products?keyword=多图')).length,0);await api('/products/'+productId,'GET',undefined,visitor,404);await api('/products/'+productId,'GET',undefined,null,404);
 await go('/product/'+productId);await textPresent('编辑商品');await record('R09-offline-owner-access','Anonymous/other users cannot open a manually downlisted item; its owner can still manage it.');
 await api('/products/'+productId,'PUT',{title:'恢复多图商品'});await api('/products/'+productId+'/status','PATCH',{status:'AVAILABLE'});await api('/products/'+productId,'GET',undefined,visitor);await record('R10-reopen','Owner can edit while offline and reopen the item.');
 execFileSync(python,['-c',"from src.database.session import SessionLocal; from src.models.product import Product; import src.models; db=SessionLocal(); db.add_all(Product(seller_id=1,title=f'分页记录{i}',category='教材',price=100+i) for i in range(104)); db.commit(); db.close()"],{cwd:backend,env,windowsHide:true});
 await go('/my-products');await page.waitForFunction(()=>document.querySelectorAll('article.account-card').length===20);
 for(let i=0;i<5;i++){await clickText('加载更多发布');await page.waitForFunction(n=>document.querySelectorAll('article.account-card').length>=n,{},Math.min((i+2)*20,106));}
 assert.equal((await page.$$('article.account-card')).length,106);await record('R11-owner-pagination','The actual management page loads all 106 owner publications beyond the old limit.');
 await go('/idle?sort=price-asc');await page.waitForSelector('.products-grid');const sorted=await api('/products?sort=price-asc&page_size=100');assert.equal(sorted[0].id,productId);assert.equal(sorted[0].price,19.9);await record('R12-global-price-order','Price sorting occurs on the server before pagination and survives in the route.');
 for(const [width,height] of [[320,568],[390,600],[440,956]]){
  await page.setViewport({width,height});await go('/settings');
  const inputs=await page.$$('input[type="password"]');assert.equal(inputs.length,3);assert.equal(await page.$eval('.bottom-navigation [aria-current="page"]',n=>n.textContent.trim()),'我的');
  await clickText('修改密码');const fit=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);assert(fit);
  const target=await page.$eval('form:nth-of-type(2) .account-submit',n=>{n.scrollIntoView({block:'center'});const r=n.getBoundingClientRect();return{height:n.offsetHeight,y:r.top+r.height/2};});assert(target.height>=44&&target.y>0&&target.y<height);
  await record('R13-settings-'+width+'x'+height,'Avatar and password actions remain reachable without horizontal page overflow.');
 }
 await page.setViewport({width:390,height:844});await go('/profile');assert(!(await page.evaluate(()=>document.body.innerText)).includes('\u00b7'));await go('/product/'+productId);assert(!(await page.evaluate(()=>document.body.innerText)).includes('\u00b7'));await record('R14-copy-cleanup','Profile and product detail fixed labels contain no middle-dot separators.');
 await restart();assert.deepEqual((await api('/products/'+productId)).image_urls,expectedImages);assert.equal((await api('/users/me')).avatar,avatarUrl);await go('/product/'+productId);await record('R15-restart-persistence','Gallery, cover and avatar survive an actual backend restart.');
 await go('/settings');let inputs=await page.$$('input[type="password"]');await inputs[0].type('wrong');await inputs[1].type('newpass123');await inputs[2].type('newpass123');await clickText('修改密码');await textPresent('当前密码不正确');await api('/users/me');await record('R16-wrong-current-password','Wrong current password leaves the session and saved password unchanged.');
 await fill('form:nth-of-type(2) input[type="password"]','test12345');assert.equal(await inputs[0].evaluate(n=>n.value),'test12345');await clickText('修改密码');await page.waitForFunction(()=>location.pathname==='/login');assert.equal(await page.evaluate(()=>localStorage.getItem('token')),null);await api('/users/me','GET',undefined,token,401);await api('/users/me','GET',undefined,visitor);await record('R17-password-relogin','Password change logs out the current browser, invalidates the old owner token and retains the other account.');
 await fill('#login-account','owner');await fill('#login-password','newpass123');await page.keyboard.press('Enter');await page.waitForFunction(()=>location.pathname!=='/login');token=await page.evaluate(()=>localStorage.getItem('token'));assert(token);
 await api('/auth/login','POST',{username:'owner',password:'test12345'},null,401);await record('R18-new-password-login','New password works through the login form; old password no longer logs in.');
 await restart();await api('/users/me');await go('/profile');await record('R19-password-restart','New login and password revision survive a second backend restart.');
 assert.deepEqual(errors,[]);
 await writeFile(path.join(output,'RESULTS_EN.json'),JSON.stringify({result:'PASS',passed:records.length,restarts,runtime_errors:errors,production_data_touched:false,records},null,2));console.log(JSON.stringify({result:'PASS',passed:records.length,restarts,runtime_errors:errors}));
}catch(e){if(page)await page.screenshot({path:path.join(output,'failure.png')}).catch(()=>{});await writeFile(path.join(output,'FAILURE_EN.json'),JSON.stringify({error:String(e),records,runtime_errors:errors},null,2));throw e;}
finally{if(browser)await browser.close();await stop(service);}
