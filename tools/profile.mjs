import {launch} from './browser.mjs';
import {shots} from '../src/tour.js';
import {writeFileSync} from 'node:fs';
const {browser,page,errors}=await launch(1920,1080);
try{
  const ranges=shots.map(([a,b])=>[a,b]);
  const results=await page.evaluate(ranges=>{
    const gl=probe.r.getContext();
    const pixel=new Uint8Array(4);
    const finish=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
    const render=t=>probe.snap(0,t,{tour:true});
    const batches=[];
    const frameCount=48,repeats=3;
    for(const [a,b] of ranges){
      const at=k=>a+(b-a)*(k+.5)/frameCount;
      for(let k=0;k<frameCount;k+=4)render(at(k));
      finish();
      const results=[];
      for(let run=0;run<repeats;run++){
        const start=performance.now();
        for(let i=0;i<frameCount;i++)render(at(i));
        finish();
        if(gl.getError()||gl.isContextLost())throw Error('WebGL error during timing.');
        results.push(+((performance.now()-start)/frameCount).toFixed(3));
      }
      batches.push({seconds:[a,b],meanMs:results,medianMs:[...results].sort((a,b)=>a-b)[1]});
    }
    return {method:'WebGL 2. Mean milliseconds per frame for each batch. Each sample renders frames in succession with one synchronous 1-pixel readback at the end. No UI, audio, input, frame cap, encoding or display sync. Not a direct FPS reading.',resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],samples:4,shadowMap:probe.lights.sun.shadow.mapSize.toArray(),geometry:probe.world.counts,frameCount,repeats,batches};
  },ranges);
  await page.goto(page.url().replace('?test','?qa'));
  await page.waitForFunction(()=>document.body.dataset.ready==='1');
  results.playback=await page.evaluate(async()=>{
    const get=()=>probe.ui.state();
    const ticks=[];
    const start=performance.now();
    let previous=0,rendererFrame=probe.r.info.render.frame;
    probe.ui.setTour(true);
    await new Promise((resolve,reject)=>{
      const sample=()=>{
        if(performance.now()-start>42000)return reject(Error('Tour did not finish.'));
        const {touring,t,selected}=get();
        if(!touring){
          if(selected===0&&previous>29.5)return resolve();
          return reject(Error('Tour ended early.'));
        }
        const frame=probe.r.info.render.frame;
        if(frame!==rendererFrame&&t>previous){
          ticks.push((t-previous)*1000);previous=t;rendererFrame=frame;
        }
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    const elapsed=(performance.now()-start)/1000;
    ticks.sort((a,b)=>a-b);
    return {method:'Normal UI, auto walk in headless Chrome at 1920x1080, sound off. Frame intervals from the animation clock when the renderer counter advanced. Display and GPU dependent.',
      seconds:+elapsed.toFixed(2),frames:ticks.length,meanFPS:+(ticks.length/elapsed).toFixed(2),
      medianIntervalMs:+ticks[Math.floor(.5*ticks.length)].toFixed(2),p95IntervalMs:+ticks[Math.floor(.95*ticks.length)].toFixed(2)};
  });
  console.log(results.playback);
  if(errors.length)throw Error(errors.join('\n'));
  results.engine='Chrome '+browser.version();
  writeFileSync('study/performance.json',JSON.stringify(results,null,2)+'\n');
  console.table(results.batches);
}finally{await browser.close()}
