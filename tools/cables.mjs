import {launch,frame} from './browser.mjs';
import {mkdirSync} from 'node:fs';
mkdirSync('outputs',{recursive:true});
import {execFileSync} from 'node:child_process';
const {page,browser}=await launch(1600,900);
try{
  await frame(page,'.work/with-lines.png',0,12.85,{tour:true});
  const n=await page.evaluate(()=>{
    let removed=0;
    const {world,kit,r}=probe;
    const staticParts=world.scene.children.filter(o=>o.isInstancedMesh);
    let idx=0;
    for(const layer of kit.layers.values()){
      if(layer.train)continue;
      const model=staticParts[idx++];
      if(layer.items.length!==model.count)throw Error('Layer mismatch.');
      let dest=0;
      for(const item of layer.items){
        const [x,y]=item.m.elements.slice(12,14);
        if(item.part.startsWith('Catenary ')&&x< -7.95&&y<3.35&&layer.mat.name==='rubber'){
          removed++;continue;
        }
        model.setMatrixAt(dest,item.m);model.setColorAt(dest,item.c);dest++;
      }
      model.count=dest;model.instanceMatrix.needsUpdate=true;model.instanceColor.needsUpdate=true;
    }
    r.shadowMap.needsUpdate=true;
    return removed;
  });
  console.log('Hidden wire segments',n);
  await frame(page,'.work/no-lines.png',0,12.85,{tour:true});
}finally{await browser.close()}
execFileSync('ffmpeg',['-v','error','-y','-i','.work/with-lines.png','-i','.work/no-lines.png','-filter_complex','[0:v]crop=1600:428:0:130[a];[1:v]crop=1600:428:0:130[b];[a][b]vstack=inputs=2','-frames:v','1','outputs/Cables.png']);
