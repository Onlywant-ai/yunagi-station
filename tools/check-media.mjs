import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
const ff=(args)=>execFileSync('ffmpeg',['-v','error','-xerror','-nostdin',...args],{maxBuffer:32*1024*1024});
const meta=p=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',p],{encoding:'utf8'})).streams;
const movie='outputs/Yunagi.mp4';
const [v,a]=meta(movie);
assert.equal(v.codec_name,'h264');
assert.equal(v.width,1920);assert.equal(v.height,1080);
assert.equal(v.avg_frame_rate,'60/1');assert.equal(+v.nb_frames,1800);
assert.equal(v.pix_fmt,'yuv420p');
assert.equal(a.channels,2);assert.equal(a.codec_name,'aac');assert.equal(+a.sample_rate,48000);
assert.equal(+a.duration,30);assert.equal(+v.duration,30);
// Decode all frames and look for substantial hard cuts, near-black renders or prolonged freezes.
const w=96,h=54,step=w*h;
const frames=ff(['-i',movie,'-an','-vf','scale=96:54,format=gray','-f','rawvideo','pipe:1']);
assert.equal(frames.length,step*1800);
let stillRun=0,worstStill=0;const detected=[];
for(let i=0;i<1800;i++){
  let brightness=0,change=0;
  for(let j=0;j<step;j++){
    const idx=i*step+j;brightness+=frames[idx];
    if(i)change+=Math.abs(frames[idx]-frames[idx-step]);
  }
  if(i<1750)assert(brightness/step>25&&brightness/step<238,'Suspect brightness at '+i);
  if(change/step>20)detected.push(i);
  if(change/step<.015)stillRun++;else stillRun=0;
  worstStill=Math.max(stillRun,worstStill);
}
assert(worstStill<5,'More than four consecutive repeated frames.');
for(const sec of [5.3,8.1,12.1,15.4,19.6,24.2])assert(detected.includes(Math.round(sec*60)),'No cut at '+sec);
const raw=ff(['-i',movie,'-vn','-f','f32le','-ac','2','-ar','48000','pipe:1']);
let peak=0,station=0,pass=0;
for(let i=0;i<raw.length;i+=4){
  const val=raw.readFloatLE(i);peak=Math.max(peak,Math.abs(val));
  const t=i/(4*48000*2);
  if(t>=1&&t<2)station+=val*val;
  if(t>=11&&t<12)pass+=val*val;
}
assert(peak<1&&peak>.05&&station>0&&pass>station);
console.log('MP4',v.nb_frames,'frames,',detected.length,'hard cuts, worst still run',worstStill,', audio sample peak',peak.toFixed(3));
for(const [label,w] of [['Yunagi-4K',3840],['Vending',2560],['Paving',2560],['Express',2560]]){
  const path='outputs/'+label+'.png';
  const [im]=meta(path);
  assert.equal(im.width,w);assert.equal(im.height,w*9/16);
  ff(['-i',path,'-f','null','-']);
}
assert(statSync('outputs/Yunagi.blend').size>25000000);
console.log('All four PNGs decoded. Use tools/render.py -- verify for Blender contents.');
