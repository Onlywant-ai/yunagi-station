import {execFileSync} from 'node:child_process';
import {mkdirSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const wide=process.argv.includes('--wide'),dir='.work/steps'+(wide?'-wide':'');
const name='outputs/Yunagi-Process-'+(wide?'Wide':'Shorts')+'.mp4';
mkdirSync('outputs',{recursive:true});
if(!process.argv.includes('--check')&&!process.argv.includes('--encode-only')){
  execFileSync(process.env.BLENDER||'blender',['--background','--factory-startup','outputs/Yunagi.blend','--python-exit-code','1','--python','tools/progress.py','--',wide?'wide':'vertical'],{stdio:'inherit'});
}
if(!process.argv.includes('--check'))for(let i=0;i<13;i++)assert(existsSync(dir+'/'+String(i).padStart(2,'0')+'.png'));
if(!process.argv.includes('--check'))execFileSync('ffmpeg',['-v','error','-y','-framerate','1','-start_number','0','-i',dir+'/%02d.png','-an','-vf','fps=30,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1','-c:v','libx264','-preset','medium','-crf','14','-g','30','-keyint_min','30','-sc_threshold','0','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',name],{stdio:'inherit'});
const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',name],{encoding:'utf8'}));
assert.equal(streams.length,1);
const [v]=streams;assert.equal(v.width,wide?1920:1080);assert.equal(v.height,wide?1080:1920);
assert.equal(v.avg_frame_rate,'30/1');assert.equal(+v.nb_frames,390);assert.equal(+v.duration,13);
const N=90*160;
const data=execFileSync('ffmpeg',['-v','error','-xerror','-i',name,'-vf','scale='+(wide?'160:90':'90:160')+',format=gray','-f','rawvideo','pipe:1'],{maxBuffer:N*400});
assert.equal(data.length,390*N);
const cuts=[];let maxIn=0;
for(let i=1;i<390;i++){
  let delta=0;for(let j=0;j<N;j++)delta+=Math.abs(data[i*N+j]-data[(i-1)*N+j]);
  delta/=N;
  if(i%30===0)cuts.push(+delta.toFixed(3));
  else maxIn=Math.max(maxIn,delta);
}
assert(Math.min(...cuts)>maxIn,'Inspect the sequence.');
console.log({name,size:[v.width,v.height],silent:streams.length===1,duration:v.duration,cuts,maxIn});
