import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdirSync,writeFileSync} from 'node:fs';

export async function launch(w=1440,h=810,query='?test',args={}){
  mkdirSync('.work',{recursive:true});
  const browser=await chromium.launch({
    channel:process.env.STUDY_BROWSER||'chrome',headless:true,
    args:['--enable-gpu',...(process.platform==='win32'?['--use-angle=d3d11']:[]),'--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-gpu-watchdog']
  });
  const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,...args});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  page.on('console',m=>{
    if(m.type()==='error'||m.text().includes('GL_INVALID'))errors.push(m.text());
    if(m.type()!=='debug')console.log(m.type()+': '+m.text().slice(0,2400));
  });
  const entry=pathToFileURL(resolve('index.html')).href+query;
  try{
    await page.goto(entry,{waitUntil:'load',timeout:60000});
    await page.waitForFunction(()=>!!document.body.dataset.ready,null,{timeout:60000});
    if(await page.getAttribute('body','data-ready')!=='1')throw Error(errors.join('\n')||'The WebGL scene could not start.');
    if(errors.length)throw new Error(errors.slice(0,3).join('\n'));
    return {browser,page,errors};
  }catch(e){await browser.close();throw e;}
}
export async function frame(page,file,id=0,time=0,options={}){
  const img=await page.evaluate(([id,time,opts])=>{
    window.probe.snap(id,time,opts);
    return document.querySelector('#frame').toDataURL('image/png').split(',')[1];
  },[id,time,options]);
  writeFileSync(file,Buffer.from(img,'base64'));
}
