import {soundscape} from '../src/sound.js';
import {duration} from '../src/tour.js';
import {writeFileSync,copyFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const source='outputs/Yunagi.mp4',next='.work/Yunagi-mix.mp4',rate=48000;
mkdirSync('.work',{recursive:true});
const [a,b]=soundscape(rate,duration),pcm=new Float32Array(a.length*2);
for(let i=0;i<a.length;i++){pcm[2*i]=a[i];pcm[2*i+1]=b[i]}
writeFileSync('.work/station.f32le',Buffer.from(pcm.buffer));
const run=(...args)=>execFileSync('ffmpeg',['-v','error','-nostdin',...args],{maxBuffer:128*1024*1024});
run('-y','-i',source,'-f','f32le','-ar','48000','-ac','2','-i','.work/station.f32le','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','224k','-af','afade=t=out:st=29:d=1','-movflags','+faststart','-t','30',next);
const video=p=>createHash('sha256').update(run('-i',p,'-map','0:v:0','-c','copy','-f','h264','pipe:1')).digest('hex');
assert.equal(video(source),video(next));
function level(p,filter){
  const raw=run('-ss','8.1','-t','9.7','-i',p,'-vn','-af',filter,'-ar','48000','-ac','2','-f','f32le','pipe:1');
  let sum=0;
  for(let i=0;i<raw.length;i+=4)sum+=raw.readFloatLE(i)**2;
  return 10*Math.log10(sum/(raw.length/4));
}
for(const f of ['anull','highpass=f=2000:p=2,highpass=f=2000:p=2']){
  const old=level(source,f),fresh=level(next,f);
  console.log(f,old.toFixed(2),fresh.toFixed(2),'Δ',(fresh-old).toFixed(2),'dB');
}
copyFileSync(next,source);console.log('Replaced audio only, bit-identical video confirmed.');
