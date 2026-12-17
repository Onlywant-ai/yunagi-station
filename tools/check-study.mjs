import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {existsSync,mkdirSync,readFileSync} from 'node:fs';
mkdirSync('.work',{recursive:true});
const list=JSON.parse(readFileSync('study/measurements.json','utf8'));
const browser=await chromium.launch({channel:process.env.STUDY_BROWSER||'chrome',headless:true});
const p=await browser.newPage({viewport:{width:1440,height:860},reducedMotion:'reduce'});
const issues=[];
p.on('pageerror',e=>issues.push(e.message));
p.on('console',m=>{if(m.type()==='error')issues.push(m.text())});
p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())});
const shot=async name=>p.screenshot({path:'.work/report-'+name+'.png'});
try{
  await p.context().setOffline(true);
  await p.goto(pathToFileURL(resolve('study/index.html')).href);
  assert.deepEqual(await p.evaluate(()=>window.stationTests),list.tests);
  const links=await p.evaluate(()=>[...document.querySelectorAll('a,link,img,video,script,source')].flatMap(n=>[n.href,n.poster,n.src].filter(x=>typeof x==='string'&&x.startsWith('file:'))));
  for(const target of links)assert(existsSync(fileURLToPath(target)),target);
  await shot('home');
  await p.locator('#start').click();
  await p.waitForFunction(()=>document.querySelector('video').currentTime>.18,null,{timeout:10000});
  const meta=await p.locator('#tour').evaluate(v=>{v.pause();return [v.videoWidth,v.videoHeight,v.duration]});
  assert.deepEqual(meta,[1920,1080,30]);
  await p.click('a.cta');
  await p.waitForFunction(()=>Math.abs(document.getElementById('compare').getBoundingClientRect().top)<2);
  await shot('experiment');
  const t=p.locator('#topics button');
  assert.equal(await t.count(),8);
  for(let i=0;i<8;i++){
    await t.nth(i).click();
    await p.evaluate(()=>Promise.all(['variant','finished'].map(id=>document.getElementById(id).decode())));
    assert.equal(await t.nth(i).getAttribute('aria-pressed'),'true');
    assert((await p.locator('#finding').textContent()).length>4);
    const link=await p.locator('#try').evaluate(a=>a.href);
    if(link.startsWith('file:'))assert(existsSync(fileURLToPath(link)));
    else assert.equal(link,'https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi-4K.png');
    const rect=await p.locator('#wipe').boundingBox();
    const y=rect.y+.5*rect.height;
    await p.mouse.move(rect.x+.47*rect.width,y);await p.mouse.down();
    await p.mouse.move(rect.x+.26*rect.width,y,{steps:4});await p.mouse.up();
    const v=Number(await p.inputValue('#wipe'));
    assert(v>=24&&v<=28);
    await p.keyboard.press('ArrowRight');
    assert(Math.abs(+await p.inputValue('#wipe')-v-2)<.01);
    if(i<6){
      await p.click('#mark');assert(await p.isVisible('#region'));
      if(i===0)await shot('box');
      await p.click('#mark');assert(!(await p.isVisible('#region')));
    }else assert(!(await p.isVisible('#mark')));
  }
  await t.first().click();
  assert.equal(await p.textContent('#extent'),'3.96 m');
  await p.click('[data-angle="45"]');assert.equal(await p.textContent('#extent'),'1.00 m');
  await p.click('[data-angle="14.65"]');assert.equal(await p.textContent('#extent'),'3.83 m');
  for(const [width,height] of [[1920,1080],[1280,720],[1024,768],[820,1180],[390,844],[320,568]]){
    await p.setViewportSize({width,height});
    await p.evaluate(()=>window.scrollTo(0,0));
    if(width===390)await shot('portrait');
    const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert(overflow<1,'Article overflow at '+width);
    await p.locator('#compare').evaluate(e=>e.scrollIntoView());
    if(width===390)await shot('portrait-compare');
    if(width===1280)await shot('compact-compare');
    assert(await p.locator('#frame').isVisible());
  }
  assert.deepEqual(issues,[]);
  console.log('Study passed offline. Local links',links.length,'experiments 8, video',meta,'viewports 6.');
}finally{await browser.close()}
