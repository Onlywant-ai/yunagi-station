import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {HALF,PI} from './spec.js';

const V=T.Vector3, up=new V(0,1,0);
const unitBox=new T.BoxGeometry(), card=new T.PlaneGeometry();
const ball=new T.SphereGeometry(.5,12,8);
const shapes=new Map();
const keyShape=(key,build)=>{
  if(!shapes.has(key))shapes.set(key,build());
  return shapes.get(key);
};
const rotation=v=>{
  if(v?.isQuaternion)return v;
  const [rx,ry,rz]=typeof v==='number'?[0,v,0]:v||[0,0,0];
  return new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
};
const matrix=(x,y,z,w,h,d,r)=>new T.Matrix4().compose(new V(x,y,z),rotation(r),new V(w,h,d));

/** Build at metre scale. Keep semantic parts for the bake and .blend.
 *  Only the interactive renderer collapses them into instanced batches. */
export class Kit {
  constructor(materials){
    this.mat=materials;
    this.layers=new Map();
    this.obstacles=[];
    this.stack=new T.Matrix4();
    this.section('01 Platform','slab');
  }
  section(collection,component,detail=false){
    this.collection=collection;this.component=component;this.detail=detail;
    this.train=collection.startsWith('08');
    this.back=collection.startsWith('09')||collection.startsWith('10');
  }
  block(x,z,w,d){this.obstacles.push([x,z,w*.5,d*.5]);}
  local(x,y,z,r,fn){
    const old=this.stack;
    this.stack=old.clone().multiply(matrix(x,y,z,1,1,1,r)); fn(); this.stack=old;
  }
  add(geom,material,color,matrixLocal){
    const mat=typeof material==='string'?this.mat[material]:material;
    if(!mat)throw new Error('Missing material '+material);
    const c=color?.isColor?color:new T.Color(color??0xffffff);
    const m=matrixLocal.premultiply(this.stack);
    const id=[geom.id,mat.id,this.detail?1:0,this.train?1:0,this.back?1:0].join('/');
    if(!this.layers.has(id))this.layers.set(id,{geom,mat,detail:this.detail,train:this.train,back:this.back,items:[]});
    this.layers.get(id).items.push({m,c,group:this.collection,part:this.component});
  }
  box(mat,c,x,y,z,w,h,d,r){this.add(unitBox,mat,c,matrix(x,y,z,w,h,d,r));}
  soft(mat,c,x,y,z,w,h,d,bevel=.01,r){
    const geom=keyShape([w,h,d,bevel].join(','),()=>new RoundedBoxGeometry(w,h,d,1,bevel));
    this.add(geom,mat,c,matrix(x,y,z,1,1,1,r));
  }
  plane(mat,x,y,z,w,h,r=0,color){this.add(card,mat,color,matrix(x,y,z,w,h,1,r));}
  orb(mat,c,x,y,z,sx,sy=sx,sz=sx,r){this.add(ball,mat,c,matrix(x,y,z,sx,sy,sz,r));}
  tube(mat,c,x,y,z,radius,h,r,n=12,ratio=1,open=false){
    const geom=keyShape('c'+[n,ratio,open].join(','),()=>new T.CylinderGeometry(ratio,1,1,n,1,open));
    this.add(geom,mat,c,matrix(x,y,z,radius,h,radius,r));
  }
  beam(mat,c,a,b,radius,n=8,ratio=1){
    const delta=new V().subVectors(b,a);
    if(delta.lengthSq()<=1e-10)return;
    const rot=new T.Quaternion().setFromUnitVectors(up,delta.clone().normalize());
    this.tube(mat,c,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,radius,delta.length(),rot,n,ratio);
  }
  pipe(mat,c,pts,radius,n=7,sections=0){
    let points=pts.map(p=>new V(...p));
    if(sections)points=new T.CatmullRomCurve3(points).getPoints(sections);
    for(let i=1;i<points.length;i++)this.beam(mat,c,points[i-1],points[i],radius,n);
  }
  disc(mat,c,x,y,z,rad,depth,along='z',n=24){
    this.tube(mat,c,x,y,z,rad,depth,along==='z'?[HALF,0,0]:[0,0,-HALF],n);
  }
  ring(mat,c,x,y,z,rad,width,r=0,n=32){
    const geom=keyShape('t'+[rad,width,n].join(','),()=>new T.TorusGeometry(rad,width,6,n));
    this.add(geom,mat,c,matrix(x,y,z,1,1,1,r));
  }
  custom(geom,mat,c,x=0,y=0,z=0,r=0,scale=[1,1,1]){
    this.add(geom,mat,c,matrix(x,y,z,...scale,r));
  }
  assemble(){
    const scene=new T.Scene(), train=new T.Group(),details=[];
    scene.add(train);
    let pieces=0,faces=0;
    for(const {geom,mat,items,detail,train:isTrain,back} of this.layers.values()){
      const count=items.length, mesh=new T.InstancedMesh(geom,mat,count);
      mesh.name=items[0].part;
      for(let i=0;i<count;i++){mesh.setMatrixAt(i,items[i].m);mesh.setColorAt(i,items[i].c);}
      mesh.castShadow=!isTrain&&!mat.transparent&&!mat.userData.noShadow;
      mesh.receiveShadow=true;
      mesh.computeBoundingSphere();
      if(detail)details.push(mesh);
      mesh.userData.back=back;
      (isTrain?train:scene).add(mesh);
      pieces+=count; faces+=(geom.index?.count??geom.attributes.position.count)/3*count;
    }
    return {scene,train,details,obstacles:this.obstacles,counts:{pieces,faces,draws:this.layers.size}};
  }
}
export function curveProfile(pts,width){
  // Cross-section in XY; the part is extruded along the track.
  const outline=new T.Shape(pts.map(p=>new T.Vector2(...p)));
  const g=new T.ExtrudeGeometry(outline,{depth:width,bevelEnabled:true,bevelSegments:2,bevelSize:.009,bevelThickness:.009,curveSegments:12});
  return g.translate(0,0,-width*.5);
}
