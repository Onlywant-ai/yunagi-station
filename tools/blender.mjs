import {launch} from './browser.mjs';
import {writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {SUN,KEY,views} from '../src/spec.js';
import {tourAt,duration,shots} from '../src/tour.js';

const dir='.work/export';
mkdirSync(dir+'/labels',{recursive:true});mkdirSync('outputs',{recursive:true});
const fps=30;
const pathData={
  fps,cuts:shots.map(([start])=>1+Math.round(start*fps)),
  samples:Array.from({length:fps*duration+1},(_,i)=>tourAt(i/fps))
};
writeFileSync(dir+'/tour.json',JSON.stringify(pathData));
if(!process.argv.includes('--reuse')){
  execFileSync(process.execPath,['tools/build.mjs'],{stdio:'inherit'});
  const {browser,page}=await launch(1024,576,'?extract');
  try{
    const payload=await page.evaluate(()=>{
      const mats={},geos={},batches=[],labels={};
      for(const {geom,mat,items} of kit.layers.values()){
        if(!(mat.id in mats)){
          const printed=mat.map?.image instanceof HTMLCanvasElement;
          if(printed)labels[mat.id]=mat.map.image.toDataURL().split(',')[1];
          mats[mat.id]={name:mat.name,albedo:mat.color.toArray(),metal:mat.metalness,rough:mat.roughness,
            opacity:mat.opacity,clip:mat.alphaTest,emission:mat.emissive.toArray(),power:mat.emissiveIntensity,
            printed,uvScale:mat.map?.repeat.toArray(),normalScale:mat.normalScale.x,kind:mat.userData.style};
        }
        if(!(geom.id in geos)){
          const geo={name:geom.type};
          for(const attr of ['position','normal','uv'])geo[attr]=Array.from(geom.attributes[attr].array);
          geo.indices=geom.index?Array.from(geom.index.array):null;
          geos[geom.id]=geo;
        }
        batches.push({geometry:geom.id,material:mat.id,items:items.map(i=>[i.group,i.part,i.c.toArray(),i.m.elements])});
      }
      return {mats,geos,batches,labels};
    });
    for(const [id,png] of Object.entries(payload.labels))
      writeFileSync(dir+'/labels/'+id+'.png',Buffer.from(png,'base64'));
    console.log('Label images',Object.keys(payload.labels).length,'materials',Object.keys(payload.mats).length,'batches',payload.batches.length);
    delete payload.labels;
    writeFileSync(dir+'/scene.json',JSON.stringify({...payload,sun:SUN.toArray(),power:KEY.toArray(),views}));
  }finally{await browser.close()}
}
if(!process.argv.includes('--extract')){
  const executable=process.env.BLENDER||'blender';
  execFileSync(executable,['--background','--factory-startup','-noaudio','--python-exit-code','1','--python','tools/assemble.py','--',...process.argv.slice(2)],{stdio:'inherit'});
  if(!existsSync('outputs/Yunagi.blend'))throw new Error('Blender file missing');
}
