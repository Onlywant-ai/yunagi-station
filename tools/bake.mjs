import {launch} from './browser.mjs';
import {execFileSync} from 'node:child_process';
import {existsSync,writeFileSync,readFileSync,renameSync,mkdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {GRID,SUN,KEY} from '../src/spec.js';

mkdirSync('.work',{recursive:true});
const invoke=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit'});
if(!existsSync('assets/bounce.bin'))writeFileSync('assets/bounce.bin',Buffer.alloc(1));
invoke(process.execPath,['tools/build.mjs']);
const {browser,page}=await launch(768,432,'?extract');
let binary;
try{
  binary=await page.evaluate(()=>{
    const out=[];
    const g=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
    g.canvas.width=g.canvas.height=16;
    for(const {geom,mat,items,train,detail,back} of kit.layers.values()){
      if(train||mat.transparent||mat.alphaTest||mat.userData.style==='leaf')continue;
      const pos=geom.attributes.position.array,ix=geom.index?.array;
      const mult=[1,1,1];
      if(mat.map){
        g.clearRect(0,0,16,16);g.drawImage(mat.map.image,0,0,16,16);
        const data=g.getImageData(0,0,16,16).data;
        for(let c=0;c<3;c++){
          let sum=0;for(let b=c;b<data.length;b+=4)sum+=Math.pow(data[b]/255,2.2);
          mult[c]=sum/256*(mat.name==='floor'?1.45:1);
        }
      }
      const glow=mat.emissive.toArray().map((v,i)=>v*mat.emissiveIntensity*mult[i]);
      const active=glow.some(v=>v>.02);
      if(detail&&!active&&geom.type!=='BoxGeometry')continue;
      for(const item of items){
        const m=item.m.elements;
        if(back&&(Math.abs(m[12])>40||Math.abs(m[14])>66))continue;
        if(geom.type==='BoxGeometry'){
          const d=[0,4,8].map(a=>Math.hypot(m[a],m[a+1],m[a+2])).sort((a,b)=>b-a);
          if(!active&&d[0]*d[1]<(back?.28:.008))continue;
        }
        const col=item.c.toArray().map((v,i)=>Math.min(.84,v*mult[i]*(1-.65*mat.metalness)));
        const coords=[];
        for(let a=0;a<pos.length;a+=3)for(let c=0;c<3;c++)
          coords.push(m[c]*pos[a]+m[c+4]*pos[a+1]+m[c+8]*pos[a+2]+m[c+12]);
        const count=ix?ix.length:pos.length/3;
        for(let p=0;p<count;p+=3){
          const a=3*(ix?ix[p]:p),b=3*(ix?ix[p+1]:p+1),c=3*(ix?ix[p+2]:p+2);
          const ux=coords[b]-coords[a],uy=coords[b+1]-coords[a+1],uz=coords[b+2]-coords[a+2];
          const vx=coords[c]-coords[a],vy=coords[c+1]-coords[a+1],vz=coords[c+2]-coords[a+2];
          const area=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);
          if(area<(active?.0005:back?.24:.005))continue;
          out.push(coords[a],coords[a+1],coords[a+2],ux,uy,uz,vx,vy,vz,...col,...glow);
        }
      }
    }
    const arr=new Uint8Array(new Float32Array(out).buffer);
    let s='';for(let a=0;a<arr.length;a+=16384)s+=String.fromCharCode(...arr.subarray(a,a+16384));
    return btoa(s);
  });
}finally{await browser.close()}
const sceneData=Buffer.from(binary,'base64');
const samples=Number(process.argv[2]||2048);
const header=[GRID.x,GRID.y,GRID.z,GRID.step,...GRID.base,...SUN.toArray(),...KEY.toArray(),samples,sceneData.length/60];
writeFileSync('.work/scene.bin',Buffer.concat([Buffer.from(new Float32Array(header).buffer),sceneData]));

const win=process.platform==='win32',target=resolve('.work',win?'bounce.exe':'bounce');
const vs=join(process.env['ProgramFiles(x86)']||'','Microsoft Visual Studio/Installer/vswhere.exe');
if(win&&existsSync(vs)){
  const tools=execFileSync(vs,['-latest','-products','*','-requires','Microsoft.VisualStudio.Component.VC.Tools.x86.x64','-property','installationPath'],{encoding:'utf8'}).trim();
  const setup=join(tools,'VC/Auxiliary/Build/vcvars64.bat');
  process.env.PATH=join(vs,'..')+';'+process.env.PATH;
  writeFileSync('.work/compile.cmd',`@echo off\r\ncall "${setup}" > nul\r\ncl /nologo /std:c++17 /EHsc /fp:fast /openmp /O2 /arch:AVX2 /Fo.work/bounce.obj /Fe.work/bounce.exe tools/bounce.cpp\r\n`);
  invoke('cmd.exe',['/d','/c','.work\\compile.cmd']);
}else{
  invoke('g++',['-std=c++14','-O3','-march=native','-fopenmp','tools/bounce.cpp','-o',target]);
}
invoke(target,['.work/scene.bin','.work/new.bin']);
const b=readFileSync('.work/new.bin');
if(b.length!==GRID.x*GRID.y*GRID.z*24)throw Error('Incomplete radiance file.');
renameSync('.work/new.bin','assets/bounce.bin');
invoke(process.execPath,['tools/build.mjs']);
