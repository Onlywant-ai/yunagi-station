import * as T from 'three';
import {createKit} from './scene.js';
import {views,trainPosition} from './spec.js';
import {settings,hasBake} from './materials.js';
import {illuminate} from './lighting.js';
import {makeFilm} from './film.js';
import {tourAt,duration,preset} from './tour.js';
import {interfaceFor} from './ui.js';
const params=new URLSearchParams(location.search);

async function main(){
  const kit=await createKit();
  if(params.has('extract')){globalThis.kit=kit;document.body.dataset.ready='1';return}
  const test=params.has('test');
  const canvas=document.querySelector('#frame');
  const r=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,preserveDrawingBuffer:true});
  if(!r.extensions.has('EXT_color_buffer_float'))throw Error('HDR 렌더링을 지원하는 WebGL 2 환경이 필요합니다.');
  const small=!test&&(matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4);
  const world=kit.assemble();
  const camera=new T.PerspectiveCamera(57,innerWidth/innerHeight,.053,320);
  const lights=illuminate(r,world,small);
  const film=makeFilm(r,world,camera,lights,small);
  function resize(){
    const pixelCount=innerWidth*innerHeight;
    const ratio=test?1:Math.min(devicePixelRatio,1.65,Math.sqrt((small?1250000:4200000)/pixelCount));
    const w=Math.max(2,Math.round(innerWidth*ratio)),h=Math.max(2,Math.round(innerHeight*ratio));
    r.setSize(w,h,false);film.resize(w,h);
    camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  function renderView(pose,time,mode='final'){
    const {x,y,z,yaw,pitch,fov}=pose;
    camera.position.set(x,y,z);
    const a=camera.aspect;
    // Portrait screens need a little more horizontal field to read the scene.
    const correction=a<1.3?Math.min(21,Math.max(0,(1.3-a)*29)):0;
    camera.rotation.set(pitch,yaw,0,'YXZ');
    camera.fov=fov+correction;camera.updateProjectionMatrix();
    settings.uNose.value=world.train.position.z=trainPosition(time);
    if(film.current!==mode)film.mode(mode);
    film.render(time);
  }
  function snap(id=0,time=0,opt={}){
    const pose=opt.tour?tourAt(time,camera.aspect):{...preset(id,camera.aspect),...opt};
    renderView(pose,time,opt.mode||'final');
    return world.counts;
  }
  resize();snap();
  if(test){
    globalThis.probe={snap,world,r,lights,kit,settings,camera,film,duration,hasBake,views};
    console.log(JSON.stringify(world.counts));
  }else{
    const ui=interfaceFor({canvas,resize,renderView,obstacles:world.obstacles});
    if(params.has('qa'))globalThis.probe={ui,world,r,lights,settings,camera,film,hasBake};
  }
  document.querySelector('#loader').hidden=true;document.body.dataset.ready='1';
}
main().catch(err=>{
  console.error(err.stack);
  document.body.dataset.ready='error';
  document.querySelector('#loader').innerHTML='<h1>화면을 열지 못했습니다.</h1><p>최신 Chrome 또는 Edge에서 그래픽 가속을 켜고 다시 열어 주세요.<br><a href="https://onlywant-ai.github.io/yunagi-station/study/media/walk.mp4">30초 산책 영상 보기</a></p>';
});
