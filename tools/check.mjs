import {launch} from './browser.mjs';
import {tourAt,collision,preset,duration} from '../src/tour.js';
import {views,GRID,trainPosition} from '../src/spec.js';
import {lessons} from '../src/lessons.js';
import {copyFileSync,statSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

assert.equal(statSync('assets/bounce.bin').size,GRID.x*GRID.y*GRID.z*24);
assert.equal(trainPosition(0),trainPosition(35));
assert.equal(views.length,7);
assert.equal(lessons.length,6);
const {browser,page,errors}=await launch(1440,810,'?qa');
const stats={};
const read=()=>page.evaluate(()=>probe.ui.state());
const press=key=>page.keyboard.press(key);
const wait=async fn=>page.waitForFunction(fn,null,{timeout:12000});
const shots=(p,key)=>p.screenshot({path:'.work/'+key+'.png'});
const checkGL=async p=>assert.equal(await p.evaluate(()=>{
  const gl=probe.r.getContext();
  return !gl.isContextLost()&&gl.getError()===gl.NO_ERROR&&probe.hasBake;
}),true);
const checkBounds=async p=>{
  const outside=await p.evaluate(()=>[...document.querySelectorAll('button:not([hidden])')].filter(b=>{
    if(!b.offsetWidth)return false;
    const rect=b.getBoundingClientRect();
    return rect.left<-.2||rect.right>innerWidth+.2||rect.top<-.2||rect.bottom>innerHeight+.2;
  }).map(n=>n.id||n.textContent));
  assert.deepEqual(outside,[]);
};
try{
  const boxes=await page.evaluate(()=>probe.world.obstacles);
  stats.mesh=await page.evaluate(()=>probe.world.counts);
  assert(stats.mesh.faces>1000000);
  assert(boxes.length>15);
  for(const aspect of [16/9,4/3,9/16,390/844]){
    const verify=(p,t)=>{
      assert(Object.values(p).every(a=>typeof a==='string'||Number.isFinite(a)));
      const b=collision({...p},boxes);
      assert(Math.hypot(p.x-b.x,p.z-b.z)<1e-5,'Camera meets an obstacle at '+t+' / '+aspect);
    };
    for(let i=0;i<duration*60;i++)verify(tourAt(i/60,aspect),i/60);
    views.forEach((_,id)=>verify(preset(id,aspect),'#'+(id+1)));
  }
  stats.tourSamples=duration*60*4;
  await checkGL(page);await checkBounds(page);
  assert((await read()).muted);await press('1');await shots(page,'ui');
  await page.click('#vantage');assert((await read()).menu);
  await page.click('#places button:nth-child(2)');assert.equal((await read()).selected,1);
  await page.click('#nextView');assert.equal((await read()).selected,2);
  await page.click('#prev');assert.equal((await read()).selected,1);
  for(let i=0;i<views.length;i++){
    await press(String(i+1));
    const state=await read();
    assert.equal(state.selected,i);
    assert.equal(state.pose.name,views[i].name);
  }
  await page.mouse.move(624,382);await page.mouse.down();await page.mouse.move(690,347,{steps:5});await page.mouse.up();
  assert.equal((await read()).selected,-1);assert((await read()).pose.yaw<views[6].yaw);
  await page.mouse.wheel(0,-167);await wait(()=>probe.ui.state().pose.fov<52);
  assert.equal((await read()).pose.y,views[6].y);
  await press('r');await page.keyboard.down('w');
  await wait(()=>probe.ui.state().pose.z<13.57);await page.keyboard.up('w');
  await page.keyboard.down('c');await wait(()=>probe.ui.state().pose.y<1.22);
  await page.keyboard.up('c');await wait(()=>probe.ui.state().pose.y>1.5);
  await press('r');await press('b');await wait(()=>probe.ui.state().compare);
  const a=await read();
  await shots(page,'slider');
  assert(a.compare);assert.equal(a.split,50);
  await checkBounds(page);
  await page.mouse.move(720,375);await page.mouse.down();
  await page.mouse.move(1008,375,{steps:5});await page.mouse.up();
  assert(Math.abs((await read()).split-70)<.1);
  await press('ArrowLeft');assert.equal((await read()).split,68);
  await press('Home');assert.equal((await read()).split,0);
  await press('End');assert.equal((await read()).split,100);
  await page.mouse.click(720,366);assert.equal((await read()).split,50);
  for(const [i,v] of lessons.entries()){
    await page.locator('#tabs button').nth(i).click();
    assert.equal(await page.locator('#leftLabel').textContent(),v.left);
    assert.equal((await read()).lesson,i);
    assert.equal((await read()).t,a.t);
    if(i===1)await shots(page,'slider-gi');
    const diff=await page.evaluate(()=>{
      const sampled=['#before','#frame'].map(s=>{
        const c=document.createElement('canvas');c.width=240;c.height=135;
        const ctx=c.getContext('2d');ctx.drawImage(document.querySelector(s),0,0,240,135);
        return ctx.getImageData(0,0,240,135).data;
      });
      return sampled[0].reduce((sum,v,i)=>sum+Math.abs(v-sampled[1][i]),0)/(240*135*3);
    });
    assert(diff>.1,v.name+' has no effect');
    stats[v.key]=+diff.toFixed(3);
  }
  await press('4');assert.equal((await read()).t,9.047);
  await page.setViewportSize({width:1120,height:740});
  await wait(()=>document.getElementById('before').width===1120);
  await press('Escape');assert(!(await read()).compare);
  await press('h');assert(await page.locator('#hud').isHidden());
  await page.click('#restore');assert(await page.locator('#hud').isVisible());
  await page.click('#info');await shots(page,'help');assert(await page.locator('dialog').isVisible());
  await page.click('#goBack');await page.click('#sound');await wait(()=>!probe.ui.state().muted);
  await press('m');await wait(()=>probe.ui.state().muted);
  await page.click('#walk');await wait(()=>probe.ui.state().touring&&probe.ui.state().t>.13);
  await page.click('#contrast');assert(!(await read()).touring&&(await read()).compare);
  await page.click('#dismiss');
  await page.focus('#frame');await press('Space');assert((await read()).touring);
  await press('Escape');assert(!(await read()).touring);
  await checkGL(page);await page.close();

  // A copy of the single-file app must work without a server or network.
  mkdirSync('.work/standalone',{recursive:true});
  const standalone=resolve('.work/standalone/Yunagi.html');
  copyFileSync('index.html',standalone);
  const deep=await browser.newPage({viewport:{width:1120,height:630}});
  deep.on('pageerror',e=>errors.push(e.message));
  await deep.context().setOffline(true);
  await deep.goto(pathToFileURL(standalone).href+'?qa#view=2&compare=props');
  await deep.waitForFunction(()=>document.body.dataset.ready==='1');
  const entry=await deep.evaluate(()=>probe.ui.state());
  assert(entry.compare&&entry.selected===1&&entry.lesson===3);
  await deep.close();
  const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  mobile.on('pageerror',e=>errors.push(e.message));
  const external=[];
  mobile.on('request',r=>{if(/^https?:/i.test(r.url()))external.push(r.url())});
  await mobile.context().setOffline(true);
  await mobile.goto(pathToFileURL(standalone).href+'?qa');
  await mobile.waitForFunction(()=>document.body.dataset.ready==='1');
  await checkBounds(mobile);await checkGL(mobile);
  await shots(mobile,'mobile');
  await mobile.tap('#contrast');await mobile.tap('#tabs button:nth-child(4)');
  await shots(mobile,'mobile2');await checkBounds(mobile);
  await mobile.tap('#dismiss');await mobile.tap('#nextView');
  assert.equal(await mobile.evaluate(()=>probe.ui.state().selected),1);
  await mobile.tap('#prev');
  const cd=await mobile.context().newCDPSession(mobile);
  const touch=(type,touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints});
  const box=await mobile.locator('#joystick').boundingBox();
  const finger={x:box.x+box.width/2,y:box.y+box.height/2};
  const z=await mobile.evaluate(()=>probe.ui.state().pose.z);
  await touch('touchStart',[finger]);await touch('touchMove',[{...finger,y:finger.y-38}]);
  await mobile.waitForFunction(init=>probe.ui.state().pose.z<init-.07,z);
  await touch('touchEnd',[]);
  await touch('touchStart',[{x:166,y:310}]);await touch('touchMove',[{x:229,y:264}]);await touch('touchEnd',[]);
  assert(await mobile.evaluate(()=>probe.ui.state().pose.yaw<.1));
  await cd.detach();
  for(const [width,height] of [[320,568],[375,667],[412,841],[844,390]]){
    await mobile.setViewportSize({width,height});
    await mobile.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h&&document.querySelector('#frame').width===w,[width,height]);
    await mobile.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
    await checkBounds(mobile);await mobile.tap('#contrast');
    await shots(mobile,'compare-'+width);
    assert(await mobile.isVisible('#dismiss'),'Comparison should open at '+width);
    await checkBounds(mobile);await mobile.tap('#dismiss');
    assert(!await mobile.isVisible('#dismiss'),'Comparison should close at '+width);
  }
  await checkGL(mobile);await mobile.close();
  assert.deepEqual(external,[]);
  stats.offline=true;
  assert.deepEqual(errors,[]);
  writeFileSync('.work/check.json',JSON.stringify(stats,null,2)+'\n');
  console.log('PASS',stats);
}finally{await browser.close()}
