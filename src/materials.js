import * as T from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import floorRGB from '../assets/concrete_floor_worn_001_diff_2k.jpg';
import floorN from '../assets/concrete_floor_worn_001_nor_gl_2k.jpg';
import floorR from '../assets/concrete_floor_worn_001_rough_2k.jpg';
import gravel from '../assets/gravel_stones_diff_1k.jpg';
import gravelN from '../assets/gravel_stones_nor_gl_1k.jpg';
import iron from '../assets/corrugated_iron_diff_1k.jpg';
import ironN from '../assets/corrugated_iron_nor_gl_1k.jpg';
import hdr from '../assets/qwantani_sunrise_puresky_2k.hdr';
import irradianceData from '../assets/bounce.bin';
import {GRID,SUN,length,seed} from './spec.js';

const asphaltSize=5.6;
function defects(){
  // R pores; G long streaks; B chipped coating. Periodic, hand-scaled frequencies.
  const N=512, data=new Uint8Array(N*N*4), rand=seed(823);
  const layers=[4,12,32,72,144,256,512].map(n=>{
    const field=Float32Array.from({length:n*n},rand);
    return (u,v)=>{
      const fx=u*n,fy=v*n,x=Math.floor(fx),y=Math.floor(fy);
      const a=fx-x,b=fy-y;
      const at=(i,j)=>field[i%n+(j%n)*n];
      return T.MathUtils.lerp(T.MathUtils.lerp(at(x,y),at(x+1,y),a),T.MathUtils.lerp(at(x,y+1),at(x+1,y+1),a),b);
    };
  });
  for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k+=4){
    const u=i/N,v=j/N;
    const a=layers[0](u,v), b=layers[1](u,v), c=layers[2](u,v), d=layers[3](u,v), e=layers[4](u,v), f=rand();
    data[k]=255*(.14*a+.14*b+.11*c+.10*d+.11*e+.4*f);
    data[k+1]=255*(.28*layers[1](u*6,v)+.23*layers[2](u*7,v)+.31*a+.18*d);
    data[k+2]=255*(.3*c+.24*d+.18*e+.28*f);
    data[k+3]=255;
  }
  const tex=new T.DataTexture(data,N,N);tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}
export function skyMap(){
  const decoded=new HDRLoader().parse(hdr.buffer);
  const map=new T.DataTexture(decoded.data,decoded.width,decoded.height,T.RGBAFormat,decoded.type);
  map.flipY=true;map.colorSpace=T.LinearSRGBColorSpace;map.magFilter=map.minFilter=T.LinearFilter;map.wrapS=T.RepeatWrapping;map.needsUpdate=true;
  return map;
}
const bounceReady=irradianceData.byteLength===GRID.x*GRID.y*GRID.z*6*4;
const gi=new T.Data3DTexture(bounceReady?irradianceData:new Uint8Array(4),bounceReady?GRID.x*6:1,bounceReady?GRID.y:1,bounceReady?GRID.z:1);
gi.minFilter=gi.magFilter=T.LinearFilter;gi.needsUpdate=true;
export const settings={
  uGrid:{value:gi},uDefects:{value:defects()},uFinish:{value:1},uGI:{value:+bounceReady},
  uClay:{value:0},uNose:{value:-120},uSun:{value:SUN},uMist:{value:1},uDirect:{value:1}
};
export const hasBake=bounceReady;

const preamble=`
varying vec3 platformPoint;
uniform highp sampler3D uGrid;
uniform sampler2D uDefects;
uniform float uFinish, uClay, uGI, uNose, uMist, uDirect;
uniform vec3 uSun;
vec3 lobe(vec3 q,float i){
  q.x=(q.x+i)/6.;
  vec3 a=texture(uGrid,q).rgb;
  return a*a*3.0;
}
vec3 indirectAt(vec3 n){
  vec3 worldN=normalize(n*mat3(viewMatrix));
  vec3 ext=vec3(${GRID.x}.,${GRID.y}.,${GRID.z}.);
  vec3 v=(platformPoint+worldN*.245-vec3(${GRID.base.join(',')}))/${GRID.step};
  vec3 q=(clamp(v,vec3(0.),ext-1.)+.5)/ext;
  vec3 weight=worldN*worldN;
  vec3 result=lobe(q,worldN.x<0.?1.:0.)*weight.x
            +lobe(q,worldN.y<0.?3.:2.)*weight.y
            +lobe(q,worldN.z<0.?5.:4.)*weight.z;
  vec3 exterior=mix(vec3(.145,.117,.096),vec3(.35,.41,.535),.5+.5*worldN.y);
  vec3 falloff=abs(2.*v/ext-1.);
  float outside=smoothstep(.80,1.04,max(falloff.x,max(falloff.y,falloff.z)));
  // A neutral inspection light reveals plane changes in the clay comparison.
  if(uClay>.5){
    float overhead=max(0.,dot(worldN,normalize(vec3(.2,1.,.34))));
    float windowSide=.5+.5*dot(worldN,normalize(vec3(.79,.12,.64)));
    return 3.14159265*vec3(.052+.183*overhead+.136*windowSide);
  }
  vec3 greyFill=vec3(.217,.213,.211);
  return 3.14159265*mix(greyFill,mix(result*1.08,exterior,outside),uGI);
}
float trainShade(){
  float t=(4.56-platformPoint.x)/uSun.x;
  vec2 proj=platformPoint.yz+t*uSun.yz;
  float z=uNose-proj.y;
  float overlap=smoothstep(-.04,.04,z)*(1.-smoothstep(${length-.1},${length+.1},z));
  float blocker=(1.-smoothstep(2.82,2.94,proj.x))*smoothstep(-1.,-.85,proj.x);
  return 1.-.995*blocker*overlap*step(.0,t);
}
`;

function bind(m,style){
  m.customProgramCacheKey=()=>style;
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,settings);
    shader.vertexShader='varying vec3 platformPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec4 wp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wp=instanceMatrix*wp;
      #endif
      platformPoint=(modelMatrix*wp).xyz;`);
    const maps=T.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );','iblIrradiance += indirectAt(geometryNormal)*.55;');
    const light=T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',`
      getDirectionalLightInfo( directionalLight, directLight );
      directLight.color *= uDirect*trainShade()*${style==='drink'?'.146':'1.'};`);
    shader.fragmentShader=preamble+shader.fragmentShader
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 P=platformPoint, N=nonPerturbedNormal*mat3(viewMatrix);
        vec3 an=abs(N);
        vec2 plane=an.y>.58?P.xz:vec2(an.x>an.z?P.z:P.x,P.y);
        vec3 mark=texture2D(uDefects,plane*.593).rgb;
        vec3 grit=texture2D(uDefects,plane*2.65+vec2(.15,.33)).rgb;
        float age=(mark.r-.5)*.24+(grit.r-.5)*.32+(mark.g-.5)*.12;
        float dirt=(1.-smoothstep(0.,.36,P.y))*(.08+mark.g*.3);
        float fade=uFinish*(1.-uClay);
        normal=normalize(mix(nonPerturbedNormal,normal,fade));
        ${wear(style)}
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.49,.465,.435),uClay);
        roughnessFactor=mix(roughnessFactor,.86,uClay);
        metalnessFactor*=1.-uClay;`)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        totalEmissiveRadiance*=1.-uClay;`)
      .replace('#include <lights_fragment_begin>',light)
      .replace('#include <lights_fragment_maps>','irradiance+=indirectAt(geometryNormal);\n'+maps)
      .replace('#include <fog_fragment>',`
        vec3 delta=P-cameraPosition;
        float depth=length(delta);
        float sunSide=pow(max(dot(normalize(delta),uSun),0.),6.);
        float haze=(.0017+.0031*sunSide)*depth+.000037*depth*depth;
        vec3 air=mix(vec3(.50,.55,.665),vec3(1.01,.695,.432),sunSide);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,air,uMist*(1.-exp(-haze)));`);
  };
  return m;
}
function wear(style){
  if(style==='floor')return `
    vec2 joint=P.xz/.6; vec2 edge=abs(fract(joint+.5)-.5);
    vec2 aa=max(fwidth(joint),vec2(.0001));
    vec2 line=1.-smoothstep(vec2(.002),vec2(.006)+aa,edge);
    float seam=max(line.x*min(1.,.012/aa.x),line.y*min(1.,.012/aa.y));
    float variant=texture2D(uDefects,(floor(joint)+.5)*.198).b-.5;
    float wear=.28*smoothstep(3.4,4.1,abs(P.x))+.1*exp(-abs(P.x)*3.);
    vec3 stone=diffuseColor.rgb*vec3(1.50,1.40,1.36)*(1.+age+variant*.44-wear-.58*seam);
    diffuseColor.rgb=mix(vec3(.14,.133,.123),stone,fade);
    roughnessFactor=mix(.78,clamp(roughnessFactor+.18+.12*grit.r+.22*seam,.36,1.),fade);
    normal=normalize(normal+fade*vec3((line.x*.11)*sign(fract(joint.x+.5)-.5),line.y*.09*sign(fract(joint.y+.5)-.5),0.));
  `;
  if(style==='roof'||style==='gravel')return `
    diffuseColor.rgb=mix(${style==='roof'?'vec3(.28,.31,.32)':'vec3(.105)'},diffuseColor.rgb*(1.+age),fade);
  `;
  if(style==='paint'||style==='metal')return `
    float streak=smoothstep(.63,.95,mark.g+.13*grit.b)*.25;
    float pits=smoothstep(.746,.9,grit.b+.073*mark.r);
    diffuseColor.rgb*=1.+fade*(age-dirt-streak-pits*.4);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.122,.061,.036),pits*fade*.32);
    roughnessFactor=clamp(roughnessFactor+fade*(age*.68+dirt*.42+streak*.37+pits*.24),.118,1.);
  `;
  if(style==='leaf')return `
    float lit=pow(max(0.,dot(normalize(P-cameraPosition),uSun)),4.);
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.67,.52,.25)*(.28+lit);
  `;
  return '';
}

export async function makeMaterials(){
  const tex=new T.TextureLoader();
  const result={};
  const basic=(name,r,m,style='paint',extra={})=>{
    const mat=bind(new T.MeshStandardMaterial({roughness:r,metalness:m,...extra}),style);
    mat.name=name;mat.userData.style=style;result[name]=mat;
    return mat;
  };
  basic('coat',.55,.08);
  basic('enamel',.31,.19);
  basic('alloy',.318,.74,'metal');
  basic('chrome',.19,.91,'metal');
  basic('rubber',.83,0);
  basic('cement',.915,.02);
  basic('clean',.48,.05,'clean');
  basic('glass',.085,.50,'clean',{transparent:true,opacity:.161,depthWrite:false,side:T.DoubleSide});
  basic('pane',.173,.53,'clean');
  basic('displayGlass',.076,.48,'clean',{transparent:true,opacity:.052,depthWrite:false,side:T.DoubleSide});
  basic('displayInterior',.71,.03,'drink');
  basic('tint',.23,.33,'clean',{transparent:true,opacity:.41,depthWrite:false,side:T.DoubleSide});
  const lamp=(name,col,power)=>{
    basic(name,.32,.1,'clean',{emissive:col,emissiveIntensity:power}).userData.noShadow=true;
  };
  lamp('tube',0xfff5e6,4.2);lamp('white',0xe1f5ff,1.58);lamp('warm',0xffba77,2.18);
  lamp('go',0x66ffe2,3.9);lamp('stop',0xff3416,4.3);lamp('headlamp',0xfff4de,25);
  const load=async(url,name,tileX,tileY,rgb)=>{
    const map=await tex.loadAsync(url);
    map.name=name;
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.repeat.set(tileX,tileY);map.anisotropy=8;
    if(rgb)map.colorSpace=T.SRGBColorSpace;
    return map;
  };
  const stack=async(name,prefix,base,norm,rough,x,y,scale,metal,roughness)=>{
    const [map,normalMap,roughnessMap]=await Promise.all([load(base,prefix+'-color',x,y,true),load(norm,prefix+'-normal',x,y),rough?load(rough,prefix+'-rough',x,y):null]);
    basic(name,roughness,metal,name,{map,normalMap,roughnessMap,normalScale:new T.Vector2(scale,scale)});
  };
  await Promise.all([stack('floor','slab',floorRGB,floorN,floorR,8.4/asphaltSize,84/asphaltSize,.46,.03,.98),
    stack('gravel','gravel',gravel,gravelN,null,2.18,84,.91,.017,.87),
    stack('roof','zinc',iron,ironN,null,2.5,44,.75,.40,.62)]);
  result.print=(name,canvas,glow=0,alpha=false,style='print')=>{
    const map=new T.CanvasTexture(canvas);
    map.name=name;map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
    const m=basic(name,.51,.025,style,{map,emissive:glow?0xffffff:0,emissiveMap:glow?map:null,emissiveIntensity:glow,alphaTest:alpha?.42:0});
    if(style==='leaf')m.side=T.DoubleSide;
    else m.userData.noShadow=true;
    return m;
  };
  return result;
}
