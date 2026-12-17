import * as T from 'three';

export const SUN=new T.Vector3(.525,.253,-.813).normalize();
export const KEY=new T.Color(13.6,8.25,4.54);
export const GRID={x:28,y:12,z:172,step:.5,base:[-6.75,-.75,-42.75]};
export const PI=Math.PI, TAU=2*PI, HALF=PI/2;
export function seed(value){
  return ()=>{value=(Math.imul(1664525,value)+1013904223)>>>0;return value/4294967296};
}
export const carLength=19.2, carCount=6, length=carLength*carCount;
export const eyeHeight=1.595;
export const views=[
  {name:'역명판',x:2.36,y:eyeHeight,z:13.72,yaw:-.037,pitch:-.024,fov:59},
  {name:'자판기',x:1.85,y:1.35,z:7.93,yaw:.806,pitch:-.108,fov:58},
  {name:'승차 위치',x:1.83,y:1.42,z:1.32,yaw:-.42,pitch:-.125,fov:57},
  {name:'통과 열차',x:1.44,y:1.438,z:3.83,yaw:-.575,pitch:.012,fov:57},
  {name:'출구',x:2.01,y:eyeHeight,z:-9.38,yaw:.273,pitch:-.039,fov:56},
  {name:'맞은편',x:-1.03,y:1.54,z:10.74,yaw:1.12,pitch:.004,fov:54},
  {name:'점자블록',x:2.91,y:.38,z:5.28,yaw:-.137,pitch:-.166,fov:53}
];
export function trainPosition(t){
  // Travelling along +Z. The nose stays outside the visible corridor at the wrap.
  return -130+((t%35+35)%35)*14.25;
}
