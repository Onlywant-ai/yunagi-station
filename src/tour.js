import {views} from './spec.js';

const first=views[0];
const point=(x,y,z,yaw,pitch,fov)=>({x,y,z,yaw,pitch,fov});
export const shots=[
  [0,5.3,first,point(2.02,1.552,8.877,.063,-.128,58),.73],
  [5.3,8.1,point(1.807,1.311,7.876,.821,-.066,54),point(1.414,1.27,6.768,.992,-.072,52),.27],
  [8.1,12.1,point(1.697,1.491,4.348,-.396,.026,58),point(1.463,1.509,3.036,-.797,.008,54),.22],
  [12.1,15.4,point(2.451,1.595,2.177,.941,-.055,55),point(2.237,1.585,-.722,.639,-.038,54),.53],
  [15.4,19.6,point(2.877,.321,6.068,-.176,-.147,53),point(2.932,.385,4.115,-.139,-.087,53),0],
  [19.6,24.2,point(1.943,1.506,-.875,.543,-.013,54),point(1.769,1.626,-4.12,.191,.006,57),.59],
  [24.2,30,point(2.22,1.49,9.05,-.04,-.1,58),point(2.226,1.61,4.055,-.43,.024,57),.58]
];
export const duration=shots.at(-1)[1];
// Reserve room for the full hanging sign on narrow screens. Apply the offset
// when entering a preset so manual steering and the view always agree.
function opening(p,aspect,weight=1){
  const fit=Math.max(0,Math.min(1,(1.14-aspect)/.65))*weight;
  p.yaw+=.312*fit;
  p.z+=.85*fit;
  return p;
}
export function preset(index,aspect=16/9){
  const p={...views[index]};
  return index===0?opening(p,aspect):p;
}
export function tourAt(time,aspect=16/9){
  const i=shots.findIndex(([,b])=>time<b);
  const [a,b,start,end,walking]=shots[i<0?shots.length-1:i];
  const f=Math.max(0,Math.min(1,(time-a)/(b-a)));
  const t=f*.49+.51*f*f*(3-2*f);
  const pose={};
  for(const key of ['x','y','z','yaw','pitch','fov'])pose[key]=start[key]+(end[key]-start[key])*t;
  const s=(time-a)*4.635;
  pose.x+=walking*.019*Math.sin(s);
  pose.y+=walking*.016*Math.sin(s*2);
  pose.pitch+=walking*.0023*Math.sin(s*2-.2);
  pose.yaw+=walking*.002*Math.sin(s+.23);
  return i===0?opening(pose,aspect,1-t):pose;
}
export function collision(p,boxes){
  const r=.239;
  p.x=Math.max(-3.514,Math.min(3.514,p.x));p.z=Math.max(-41.346,Math.min(41.346,p.z));
  for(let loop=0;loop<2;loop++)for(const [x,z,w,d] of boxes){
    const dx=p.x-x,dz=p.z-z;
    const a=Math.max(-w,Math.min(w,dx)),b=Math.max(-d,Math.min(d,dz));
    const gap=Math.hypot(dx-a,dz-b);
    if(gap>=r)continue;
    if(gap>1e-6){
      p.x+=(dx-a)*(r/gap-1);p.z+=(dz-b)*(r/gap-1);
    }else if(w-Math.abs(dx)<d-Math.abs(dz))p.x=x+Math.sign(dx||1)*(w+r);
    else p.z=z+Math.sign(dz||1)*(d+r);
  }
  return p;
}
