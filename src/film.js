import * as T from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {SUN,length} from './spec.js';
import {settings,hasBake} from './materials.js';

const vert=`varying vec2 uv0;
void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const common=`
  varying vec2 uv0;
  uniform vec2 unit, frustum;
  uniform sampler2D depthTex;
  uniform vec2 clips;
  float rand(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
  float depthAt(vec2 xy){
    float d=textureLod(depthTex,xy,0.).r;
    return clips.x*clips.y/max(.00001,clips.y-d*(clips.y-clips.x));
  }
  vec3 point(vec2 pos){return vec3((pos*2.-1.)*frustum,-1.)*depthAt(pos);}
`;
const occlusion=common+`
  uniform mat4 camWorld,lightVP;
  uniform highp sampler2DShadow depthsToLight;
  uniform vec3 sunlight;
  uniform float trainZ;
  float localShade(vec2 st,vec3 p,float noise){
    if(p.z< -42.)return 1.;
    vec2 x=vec2(unit.x,0.),y=vec2(0.,unit.y);
    vec3 a=point(st+x)-p, b=p-point(st-x);
    vec3 c=point(st+y)-p, d=p-point(st-y);
    vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
    float size=min(152.,.31/(-2.*frustum.y*p.z*unit.y));
    float sum=0.;
    vec2 v=vec2(cos(noise*6.283),sin(noise*6.283));
    for(int i=0;i<18;i++){
      float t=(float(i)+.77)/18.;
      vec2 at=st+v*unit*max(1.5,size*t*t);
      vec3 diff=point(at)-p;
      float dist=length(diff);
      float factor=smoothstep(.001,.019,dist)*(1.-smoothstep(.04,.46,dist));
      sum+=max(dot(n,diff)/max(.001,dist)-.088,0.)*factor;
      v=mat2(-.73737,.67549,-.67549,-.73737)*v;
    }
    return clamp(1.-sum*.128,.27,1.);
  }
  void main(){
    float jitter=rand(gl_FragCoord.xy);
    vec3 p=point(uv0),r=normalize(mat3(camWorld)*p);
    float ao=localShade(uv0,p,jitter);
    vec3 eye=camWorld[3].xyz;
    float distanceRay=min(38.,length(p));
    vec3 start=(lightVP*vec4(eye,1.)).xyz;
    vec3 stepD=mat3(lightVP)*(r*(distanceRay/24.));
    float lit=0.;
    for(int j=0;j<24;j++){
      float t=float(j)+jitter;
      vec3 uvz=start+stepD*t;
      vec3 testPoint=eye+r*(t*distanceRay/24.);
      float s=(4.56-testPoint.x)/sunlight.x;
      vec3 onRail=testPoint+sunlight*s;
      float clock=trainZ-onRail.z;
      float opaque=step(0.,s)*step(onRail.y,2.91)*step(0.,clock)*step(clock,${length});
      lit+=textureLod(depthsToLight,uvz,0.)*(1.-opaque);
    }
    float mu=max(0.,dot(r,sunlight));
    float haze=(lit/24.)*distanceRay*(.00051+.00047/(1.046-mu));
    gl_FragColor=vec4(ao,haze,-p.z,1.);
  }`;
const down=`
  varying vec2 uv0;
  uniform vec2 unit;
  uniform sampler2D source;
  uniform float first;
  vec3 sampleTap(vec2 offset){return min(vec3(15.),texture2D(source,uv0+offset*unit).rgb);}
  void main(){
    vec3 a=sampleTap(vec2(0.))*.20;
    a+=.14*(sampleTap(vec2(1.,1.))+sampleTap(vec2(-1.,1.))+sampleTap(vec2(1.,-1.))+sampleTap(vec2(-1.,-1.)));
    a+=.06*(sampleTap(vec2(-2.,0.))+sampleTap(vec2(2.,0.))+sampleTap(vec2(0.,2.))+sampleTap(vec2(0.,-2.)));
    float peak=max(max(a.r,a.g),a.b);
    if(first>.5)a*=smoothstep(.39,2.1,peak);
    gl_FragColor=vec4(a,1.);
  }`;
const finalPass=common+`
  uniform sampler2D base,lighting,halo1,halo2,halo3,halo4,halo5;
  uniform vec3 sunUV;
  uniform float film, grainTime, exposure;
  vec2 jointFilter(vec2 st,float dz){
    vec2 sum=vec2(0.);
    float weights=0.;
    for(int y=-1;y<=1;y++){
      for(int x=-1;x<=1;x++){
        vec3 a=texture2D(lighting,st+unit*vec2(float(x),float(y))*1.7).rgb;
        float w=1./((1.+float(x*x+y*y))*(1.+110.*abs(a.z-dz)/max(.08,dz)));
        sum+=a.rg*w;
        weights+=w;
      }
    }
    return sum/max(.00001,weights);
  }
  vec3 optics(vec2 uv){
    vec3 glow=texture2D(halo1,uv).rgb*.026+texture2D(halo2,uv).rgb*.041
          +texture2D(halo3,uv).rgb*.065+texture2D(halo4,uv).rgb*.081+texture2D(halo5,uv).rgb*.134;
    if(sunUV.z<=0.||any(lessThan(sunUV.xy,vec2(.0)))||any(greaterThan(sunUV.xy,vec2(1.))))return glow;
    float disk=0.;
    for(int i=0;i<9;i++){
      vec2 tap=vec2(cos(float(i)*2.4),sin(float(i)*2.4))*sqrt(float(i))*.00184;
      disk+=smoothstep(.99991,.999992,textureLod(depthTex,sunUV.xy+tap,0.).r)/9.;
    }
    vec2 offset=(uv-sunUV.xy)*vec2(unit.y/unit.x,1.);
    float rad=length(offset);
    float az=atan(offset.y,offset.x);
    float diffraction=pow(abs(sin(az*6.+.33)),44.)*exp(-42.*rad);
    vec3 flare=vec3(1.,.546,.21)*(.023/(rad+.022)*exp(-3.16*rad)+diffraction*1.38);
    vec2 ghost=uv-.5+(sunUV.xy-.5)*.73;ghost.x*=unit.y/unit.x;
    float g=length(ghost);
    flare+=vec3(.08,.21,.19)*(.072*(1.-smoothstep(.026,.029,g))+.033*(1.-smoothstep(.075,.084,g)));
    float edge=min(min(sunUV.x,1.-sunUV.x),min(sunUV.y,1.-sunUV.y));
    return glow+flare*disk*smoothstep(0.,.095,edge);
  }
  // A smooth highlight shoulder, with saturation gently rolled off near white.
  vec3 grade(vec3 q){
    q=max(vec3(0.),q*exposure);
    float luma=dot(q,vec3(.2126,.7152,.0722));
    q=mix(vec3(luma),q,.988-.17*smoothstep(1.33,4.6,luma));
    vec3 a=q*(2.17*q+.18),b=q*(2.08*q+.86)+.185;
    q=a/b;
    q+=vec3(.005,.0075,.012)*(1.-smoothstep(.0,.245,luma));
    return clamp(q,vec3(0.),vec3(1.));
  }
  void main(){
    vec2 st=uv0;
    vec2 middle=st-.5;
    float r2=dot(middle,middle);
    vec2 pos=st;
    vec3 col=texture2D(base,pos).rgb;
    if(film<0.){
      float contact=jointFilter(pos,depthAt(pos)).x;
      col*=contact*contact;
    }else if(film>0.){
      vec2 ao=jointFilter(pos,depthAt(pos));
      col*=mix(.985,ao.x,.91);
      col+=ao.y*vec3(1.,.618,.273);
      col+=optics(st)*.457;
      col*=1.-.53*r2;
    }
    col=grade(col);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=max(0.,film)*(rand(gl_FragCoord.xy+fract(grainTime*.728)*854.)-.5)*.0087;
  }`;

const U=value=>({value});
function shader(code,uniforms){
  return new FullScreenQuad(new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:code,depthWrite:false,depthTest:false}));
}
export const conditions=['final','clay','shade','gi','surface','props','lens'];
export function makeFilm(renderer,world,camera,lights,small=false){
  const main=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:small?2:4,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
  const target=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
  const ao=target(),glow=[target(),target(),target(),target(),target()];
  const shared={
    clips:U(new T.Vector2(camera.near,camera.far)),unit:U(new T.Vector2()),frustum:U(new T.Vector2()),
    depthTex:U(main.depthTexture)
  };
  const shadow=lights.sun.shadow;
  const detailPass=shader(occlusion,{...shared,lightVP:U(shadow.matrix),sunlight:U(SUN),trainZ:settings.uNose,depthsToLight:U(shadow.map.depthTexture),camWorld:U(camera.matrixWorld)});
  const blur=shader(down,{source:U(null),first:U(0),unit:U(new T.Vector2())});
  const opts={...shared,base:U(main.texture),lighting:U(ao.texture),
    sunUV:U(new T.Vector3()),film:U(1),grainTime:U(0),exposure:U(1.035)};
  glow.forEach((t,i)=>opts['halo'+(i+1)]=U(t.texture));
  const combine=shader(finalPass,opts);
  const draw=(pass,to)=>{
    renderer.setRenderTarget(to);pass.render(renderer);
  };
  let current='final';
  function mode(name){
    if(!conditions.includes(name))name='final';
    current=name;
    const clay=name==='clay',shadowless=name==='shade';
    settings.uClay.value=+clay;
    settings.uFinish.value=+(name!=='surface');
    settings.uGI.value=+(hasBake&&name!=='gi'&&!clay);
    settings.uMist.value=+(name!=='lens'&&!clay);
    settings.uDirect.value=1;
    if(world.details[0].visible===(name==='props'))renderer.shadowMap.needsUpdate=true;
    for(const m of world.details)m.visible=name!=='props';
    opts.film.value=clay?-1:+(name!=='lens');
    shadow.intensity=shadowless?0:1;
  }
  function resize(w,h){
    main.setSize(w,h);shared.unit.value.set(1/w,1/h);
    ao.setSize(Math.max(1,w>>1),Math.max(1,h>>1));
    glow.forEach((t,i)=>t.setSize(Math.max(1,w>>(i+1)),Math.max(1,h>>(i+1))));
  }
  function render(t){
    camera.updateMatrixWorld(true);
    const v=Math.tan(camera.fov*Math.PI/360);
    shared.frustum.value.set(v*camera.aspect,v);
    const p=opts.sunUV.value.copy(SUN).transformDirection(camera.matrixWorldInverse);
    const front=-p.z;
    p.applyMatrix4(camera.projectionMatrix);
    p.set(p.x*.5+.5,p.y*.5+.5,front);
    opts.grainTime.value=t;
    renderer.setRenderTarget(main);
    renderer.render(world.scene,camera);
    detailPass.material.uniforms.depthsToLight.value=shadow.map.depthTexture;
    if(opts.film.value){
      draw(detailPass,ao);
      let previous=main;
      for(let i=0;opts.film.value>0&&i<glow.length;i++){
        const u=blur.material.uniforms;
        u.first.value=+(i===0);u.source.value=previous.texture;
        u.unit.value.set(1/previous.width,1/previous.height);
        draw(blur,glow[i]);previous=glow[i];
      }
    }
    draw(combine,null);
  }
  mode('final');
  return {resize,render,mode,opts,get current(){return current}};
}
