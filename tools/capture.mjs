import {launch} from './browser.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import {views,SUN} from '../src/spec.js';

const dir='study/img',width=1920,height=1080;
mkdirSync(dir,{recursive:true});
const {browser,page,errors}=await launch(width,height);
try{
  const meta=await page.evaluate(()=>{
    if(!probe.hasBake)throw Error('Bake is missing.');
    const frame=document.getElementById('frame');
    const c=document.createElement('canvas');
    c.width=frame.width;c.height=frame.height;
    const ctx=c.getContext('2d',{willReadFrequently:true,alpha:false});
    const images=new Map();
    window.record=(key,id,time=0,mode='final')=>{
      probe.snap(id,time,{mode});
      ctx.drawImage(frame,0,0);
      images.set(key,ctx.getImageData(0,0,c.width,c.height).data);
      return c.toDataURL('image/jpeg',.965).split(',')[1];
    };
    window.compareFrames=(prior,after,area)=>{
      const [x0,y0,x1,y1]=area.map((n,i)=>Math.round(n*(i%2?c.height:c.width)));
      const buffers=[images.get(prior),images.get(after)];
      const stats=buffers.map(()=>({y:0,r:0,g:0,b:0,dist:new Uint32Array(256)}));
      let n=0,delta=0,changed=0;
      const round=x=>+x.toFixed(2);
      for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
        const i=4*(y*c.width+x);
        n++;
        for(let k=0;k<2;k++){
          const a=buffers[k],s=stats[k];
          const luma=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];
          s.y+=luma;s.r+=a[i];s.g+=a[i+1];s.b+=a[i+2];s.dist[Math.round(luma)]++;
        }
        const [a,b]=buffers;
        const d=(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3;
        delta+=d;
        if(d>=10)changed++;
      }
      const summary=stats.map(s=>{
        const quantile=q=>{
          let count=0;
          for(let i=0;i<256;i++){count+=s.dist[i];if(count>=q*n)return i;}
        };
        const p10=quantile(.1),p90=quantile(.9);
        return {meanY:round(s.y/n),meanRGB:[round(s.r/n),round(s.g/n),round(s.b/n)],p10,p90,spread:p90-p10};
      });
      return {prior,after,box:[x0,y0,x1,y1],pixels:n,before:summary[0],final:summary[1],rgbMAE:round(delta/n),changedPercent:round(100*changed/n)};
    };
    return {...probe.world.counts,shadowMap:probe.lights.sun.shadow.mapSize.toArray(),baked:probe.hasBake};
  });
  const frames=[
    ['hero',0],['shade',0,0,'shade'],['gi',0,0,'gi'],['lens',0,0,'lens'],['clay',0,0,'clay'],
    ['vending',1],['props',1,0,'props'],['paving',6],['surface',6,0,'surface'],
    ['train',3,9.047],['passing',6,14],['exit',4],['gate',2],['opposite',5],
    ['wideProps',0,0,'props'],['repeated',0]
  ];
  const info={};
  for(const args of frames){
    const [key,id,time=0,mode='final']=args;
    const img=await page.evaluate(list=>window.record(...list),args);
    if(key!=='wideProps'&&key!=='repeated')writeFileSync(dir+'/'+key+'.jpg',Buffer.from(img,'base64'));
    info[key]={view:id+1,pose:views[id],seconds:time,mode};
  }
  const regions={
    shadeFloor:['shade','hero',[.237,.77,.458,.98]],
    giCeiling:['gi','hero',[.282,.009,.482,.116]],
    giPier:['gi','hero',[.114,.538,.152,.677]],
    surfaceFloor:['surface','paving',[.08,.635,.383,.841]],
    propsShelf:['props','vending',[.45,.23,.725,.569]],
    propsWide:['wideProps','hero',[0,0,1,1]],
    propsClose:['props','vending',[0,0,1,1]],
    lensCity:['lens','hero',[.598,.27,.715,.394]],
    trainSun:['passing','paving',[.037,.441,.419,.583]],
    repeatability:['repeated','hero',[0,0,1,1]]
  };
  const tests=await page.evaluate(r=>Object.fromEntries(Object.entries(r).map(([name,params])=>[name,window.compareFrames(...params)])),regions);
  if(errors.length)throw Error(errors.join('\n'));
  const data={width,height,meta,sunDegrees:Math.asin(SUN.y)*180/Math.PI,
    method:"8-bit RGB before JPEG. Origin top left. box=[left, top, right exclusive, bottom exclusive] in pixels. Y'=.2126R+.7152G+.0722B. spread=P90-P10 on rounded Y'. changedPercent is share with mean absolute RGB difference >=10. All time=0 unless specified. This measures screen response, not image quality.",
    frames:info,tests};
  writeFileSync('study/measurements.json',JSON.stringify(data,null,2)+'\n');
  // file:// cannot fetch the adjacent JSON in all browsers.
  writeFileSync('study/data.js','window.stationTests='+JSON.stringify(tests)+';\n');
  console.table(Object.entries(tests).map(([test,d])=>({test,oldY:d.before.meanY,newY:d.final.meanY,oldSpread:d.before.spread,newSpread:d.final.spread,delta:d.rgbMAE,percent:d.changedPercent})));
}finally{await browser.close()}
