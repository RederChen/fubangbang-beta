import assert from 'node:assert/strict';
import path from 'node:path';
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:net';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import puppeteer from 'puppeteer-core';
import {root,backend,python,stop,waitFor} from './local_runtime.js';

const output=path.resolve(process.env.TYPOGRAPHY_TEST_OUTPUT||path.join(root,'.cache/typography'));
const isolated=path.join(root,'.cache','typography-'+Date.now());
const latest=JSON.parse(await readFile(path.join(root,'.releases/latest.json'),'utf8'));
const site=path.join(root,'.releases',latest.directory,'site');
await mkdir(isolated,{recursive:true});await mkdir(path.join(output,'images'),{recursive:true});
const port=await new Promise(resolve=>{const s=createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});
const base=`http://127.0.0.1:${port}`;
const service=spawn(python,['-m','uvicorn','src.main:app','--host','127.0.0.1','--port',String(port)],{cwd:backend,windowsHide:true,stdio:'ignore',env:{...process.env,CAMPUSLINK_APP_ENV:'test',CAMPUSLINK_DEBUG:'false',CAMPUSLINK_SEED_DEMO_DATA:'false',CAMPUSLINK_AUTO_CREATE_TABLES:'true',CAMPUSLINK_DATABASE_URL:'sqlite:///'+path.join(isolated,'test.db').replaceAll('\\','/'),CAMPUSLINK_UPLOAD_DIR:path.join(isolated,'uploads'),CAMPUSLINK_UPLOAD_STORAGE:'local',CAMPUSLINK_JWT_SECRET_KEY:randomUUID()+randomUUID(),CAMPUSLINK_FRONTEND_DIST:site}});
let browser,page,token,failure;const records=[],errors=[];
async function api(route,method='GET',body){const r=await fetch(base+'/api'+route,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});assert(r.ok,route+': '+await r.clone().text());return (await r.json()).data;}
try{
 await waitFor(base+'/api/health',service);
 await api('/auth/register','POST',{username:'样式检查账号',email:'typography@example.com',password:'TestPass123!'});
 token=(await api('/auth/login','POST',{username:'样式检查账号',password:'TestPass123!'})).token;
 const names=(await readdir(path.join(root,'public/assets/images'))).filter(n=>/\.(png|jpg|webp)$/.test(n)).slice(0,3);
 const images=names.map(n=>'/assets/images/'+n);assert.equal(images.length,3);
 const item=await api('/products','POST',{title:'高等数学教材及配套学习资料',description:'教材保存完好，适合新学期使用，可在校区内当面交接。',price:25,category:'教材',image_urls:images,location:'福州大学旗山校区 图书馆',tag_ids:[1,6,7]});
 const guide=await api('/forum/posts','POST',{title:'新学期教材选购与校园学习经验',content:'分享课程学习和教材选购经验。\n先确认课程版本，再与同学约定交接地点。',category:'学习',image_url:images[0],tag_ids:[1,6,7]});
 browser=await puppeteer.launch({executablePath:process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',headless:true,args:['--no-first-run']});
 page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base);await page.evaluate(t=>localStorage.setItem('token',t),token);
 const routes=[['home','/',null],['market','/idle',['.page-main-title',18]],['forum','/forum',['h1',18]],['product','/product/'+item.id,['.header-title',18]],['guide','/forum/'+guide.id,['.forum-title',22]],['profile','/profile',['.menu-title',14]],['settings','/settings',['.account-field input',14]],['photos','/product/'+item.id+'/edit',['.header-title',18]]];
 for(const [width,height] of [[320,568],[390,844],[440,956],[844,390]]){
  await page.setViewport({width,height});
  for(const [name,route,heading] of routes){
   await page.goto(base+route,{waitUntil:'networkidle0'});if(heading)await page.waitForSelector(heading[0]);
   const metrics=await page.evaluate(()=>{
    const main=document.querySelector('.app-scroll-viewport'),style=getComputedStyle(document.body);
    const allowed=[12,14,16,18,22,26,40],unexpected=[];
    for(const el of document.querySelectorAll('#app-mobile-frame *')){
     if(!el.getBoundingClientRect().width||!Array.from(el.childNodes).some(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim()))continue;
     const cs=getComputedStyle(el),size=parseFloat(cs.fontSize);if(!allowed.includes(size))unexpected.push({tag:el.tagName,classes:el.className,size});
    }
    return {baseSize:parseFloat(style.fontSize),family:style.fontFamily,horizontalOverflow:main.scrollWidth>main.clientWidth+1,unexpected};
   });
   assert.equal(metrics.baseSize,14);assert.equal(metrics.horizontalOverflow,false,route);assert.deepEqual(metrics.unexpected,[],route);
   if(heading)assert.equal(await page.$eval(heading[0],n=>parseFloat(getComputedStyle(n).fontSize)),heading[1],route);
   if(name==='photos'){
    await page.waitForFunction(()=>document.querySelectorAll('.photo-img').length===3);
    const cards=await page.$$eval('.photo-slot.filled',nodes=>nodes.map(n=>{const p=n.querySelector('.photo-preview').getBoundingClientRect(),b=n.querySelector('.set-cover-btn,.current-cover').getBoundingClientRect(),d=n.querySelector('.remove-photo-btn');return {separate:b.top>=p.bottom-1,buttonHeight:n.querySelector('.set-cover-btn,.current-cover').offsetHeight,deleteWidth:d.offsetWidth,deleteHeight:d.offsetHeight};}));
    assert(cards.every(c=>c.separate&&c.buttonHeight>=44&&c.deleteWidth>=44&&c.deleteHeight>=44));
    await page.$eval('#secPhotos',n=>n.scrollIntoView({block:'start'}));metrics.photoCards=cards;
   }
   const image=`images/${width}-${name}.png`;if(width===390||width===320&&['photos','market','settings'].includes(name))await (await page.$('#app-mobile-frame')).screenshot({path:path.join(output,image)});
   records.push({width,height,route,...metrics,...(width===390||width===320&&['photos','market','settings'].includes(name)?{image}:{})});
  }
  console.log('PASS typography and layout '+width+'x'+height);
 }
 assert.deepEqual(errors,[]);
}catch(e){failure=String(e);if(page)await page.screenshot({path:path.join(output,'failure.png')});throw e;}
finally{await writeFile(path.join(output,'RESULTS_EN.json'),JSON.stringify({result:failure?'FAIL':'PASS',passed:records.length,errors,...(failure?{failure}:{}),production_data_touched:false,records},null,2));if(browser)await browser.close();await stop(service);}
