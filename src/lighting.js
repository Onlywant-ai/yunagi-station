import * as T from 'three';
import {SUN,KEY} from './spec.js';
import {skyMap} from './materials.js';

function atmosphere(){
  const material=new T.ShaderMaterial({
    uniforms:{pano:{value:skyMap()},sun:{value:SUN}},
    side:T.BackSide,depthWrite:false,depthTest:true,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      uniform sampler2D pano;
      uniform vec3 sun;
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        float azi=atan(d.z,d.x)-atan(sun.z,sun.x);
        float alt=asin(d.y);
        float up=asin(sun.y)-.039;
        vec2 uv=vec2(.6003+azi/6.2831853,.5+(alt-up*(1.-smoothstep(.3,1.55,alt)))/3.14159265);
        vec3 scanned=max(texture2D(pano,uv).rgb,vec3(0.));
        vec3 high=vec3(.225,.395,.698)*.68+.32*vec3(.31,.44,.69)*min(scanned,vec3(2.4));
        vec3 haze=mix(vec3(1.24,.813,.486),vec3(.341,.62,.96),smoothstep(-.025,.413,alt));
        float angle=length(d-sun);
        vec3 sky=mix(haze,high,smoothstep(.163,.58,alt));
        sky+=min(scanned,vec3(4.5))*vec3(.108,.071,.032)*smoothstep(.04,.38,alt);
        sky+=vec3(1.,.488,.147)*(.033/(angle*angle+.012)+54.*(1.-smoothstep(.005,.0085,angle)));
        gl_FragColor=vec4(sky,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const shell=new T.Mesh(new T.SphereGeometry(1,36,20),material);
  shell.frustumCulled=false;shell.renderOrder=500;
  return shell;
}
export function illuminate(renderer,world,small=false){
  const {scene,train}=world;
  const sky=atmosphere();
  const sun=new T.DirectionalLight(KEY,1);
  sun.castShadow=true;sun.position.copy(SUN).multiplyScalar(127);
  const cap=Math.min(renderer.capabilities.maxTextureSize,small?4096:8192);
  sun.shadow.mapSize.set(cap,cap/2);
  const shadow=sun.shadow;
  Object.assign(shadow.camera,{left:-34,right:34,bottom:-16,top:18,near:10,far:220});
  shadow.camera.updateProjectionMatrix();
  shadow.bias=-.000011;
  shadow.normalBias=.0065;
  shadow.radius=1.62;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  scene.add(sky,sun,sun.target);
  const atlas=new T.WebGLCubeRenderTarget(small?192:384,{type:T.HalfFloatType});
  const capture=new T.CubeCamera(.075,350,atlas);
  capture.position.set(2.08,1.53,9.43);
  train.visible=false;
  capture.update(renderer,scene);
  train.visible=true;
  const pmrem=new T.PMREMGenerator(renderer);
  const env=pmrem.fromCubemap(atlas.texture);
  scene.environment=env.texture;scene.environmentIntensity=.93;
  pmrem.dispose();atlas.dispose();
  return {sky,sun,env};
}
