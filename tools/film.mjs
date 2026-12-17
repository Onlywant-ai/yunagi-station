import {launch} from './browser.mjs';
import {soundscape} from '../src/sound.js';
import {duration,shots} from '../src/tour.js';
import {mkdirSync,writeFileSync,existsSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';

const dir='.work/frames',audio='.work/station.f32le',out='outputs/Yunagi.mp4';
const fps=60,n=duration*fps,rate=48000,w=2560,h=1440;
const invoke=(cmd,args,opts={})=>execFileSync(cmd,args,{stdio:'inherit',...opts});
invoke('ffmpeg',['-version'],{stdio:'ignore'});
mkdirSync(dir,{recursive:true});mkdirSync('outputs',{recursive:true});
const signature=createHash('sha256').update(readFileSync('index.html')).update(readFileSync(new URL(import.meta.url))).digest('hex');
const canResume=process.argv.includes('--resume')&&existsSync(dir+'/id')&&readFileSync(dir+'/id','utf8')===signature;
const frameName=i=>dir+'/'+String(i).padStart(4,'0')+'.jpg';
const start=performance.now();

if(!process.argv.includes('--encode-only')){
  const {browser,page,errors}=await launch(w,h);
  try{
    if(!await page.evaluate(()=>probe.hasBake))throw Error('Run npm run bake first.');
    const first=canResume?Array.from({length:n},(_,i)=>i).find(i=>!existsSync(frameName(i)))??n:0;
    writeFileSync(dir+'/id',signature);
    // Camera motion and the train are rendered at distinct sub-frame times.
    // At each hard cut, every temporal tap stays inside the new shot.
    await page.evaluate(()=>{
      const src=document.querySelector('#frame');
      const film=document.createElement('canvas');
      film.width=src.width;film.height=src.height;
      const ctx=film.getContext('2d',{alpha:false});
      window.exposeFrame=(t,taps,fps)=>{
        for(let s=0;s<taps;s++){
          const dt=(s+.5)*.53/(fps*taps);
          probe.snap(0,t+dt,{tour:true});
          ctx.globalAlpha=1/(s+1);
          ctx.drawImage(src,0,0);
        }
        if(probe.r.getContext().isContextLost())throw Error('WebGL context was lost.');
        return film.toDataURL('image/jpeg',.995).split(',')[1];
      };
    });
    for(let i=first;i<n;i++){
      const t=i/fps;
      const taps=(t>=8.1&&t<12.1)||(t>=15.4&&t<17.8)?8:3;
      const data=await page.evaluate(args=>window.exposeFrame(...args),[t,taps,fps]);
      if(!data||data.length<20000||errors.length)throw Error('Invalid frame '+i+' '+errors.join('\n'));
      writeFileSync(frameName(i),Buffer.from(data,'base64'));
      if(i%60===0||i===n-1)console.log('Frame',i+1,'/',n,'elapsed',Math.round((performance.now()-start)/1000),'s');
    }
  }finally{await browser.close()}
}

const [a,b]=soundscape(rate,duration);
const interleaved=new Float32Array(a.length*2);
for(let i=0;i<a.length;i++){interleaved[2*i]=a[i];interleaved[2*i+1]=b[i];}
writeFileSync(audio,Buffer.from(interleaved.buffer));
for(let i=0;i<n;i++)if(!existsSync(frameName(i)))throw Error('Missing frame '+i);
invoke('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-y','-framerate',String(fps),'-start_number','0','-i',dir+'/%04d.jpg',
  '-f','f32le','-ar',String(rate),'-ac','2','-i',audio,'-map','0:v','-map','1:a',
  '-vf','scale=1920:1080:flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,fade=t=out:st=29.22:d=0.77',
  '-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
  '-c:v','libx264','-preset','slow','-crf','15.5','-profile:v','high',
  '-force_key_frames',shots.map(s=>s[0]).join(','),'-bf','3','-g','120',
  '-c:a','aac','-b:a','224k','-ar',String(rate),'-af','afade=t=out:st=29:d=1',
  '-metadata','title=유나기역 夕凪 | 17:45','-metadata','comment=Yūnagi Station | A study in late-afternoon light.',
  '-movflags','+faststart','-t',String(duration),out]);
console.log('Completed',out,'in',Math.round((performance.now()-start)/1000),'s');
