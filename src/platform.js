import * as T from 'three';
import {seed,PI,HALF} from './spec.js';

const pearl=0xe4e0d2, light=0xcfcec1, rail=0xbcbebe, metal=0x848a87, teal=0x387778, dark=0x32393c, red=0xca4932, black=0x1d2322;

function deck(k,g){
  k.section('01 Platform','Island · structural slab');
  function part(x0,x1,z0,z1){
    const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;
    k.box('cement',0x97958c,x,-.56,z,w,1.104,d);
    const geo=new T.PlaneGeometry(w,d);
    const uv=geo.attributes.uv;
    for(let i=0;i<4;i++)uv.setXY(i,(x0+4.2+w*uv.getX(i))/8.4,(42-z1+d*uv.getY(i))/84);
    k.custom(geo,'floor',0xffffff,x,0,z,[-HALF,0,0]);
  }
  part(-4.2,4.2,-42,-22.6);part(-4.2,4.2,-13.6,42);
  for(const s of [-1,1])part(s===1?1.14:-4.2,s===1?4.2:-1.14,-22.6,-13.6);
  const rnd=seed(42);
  for(const s of [-1,1]){
    k.section('01 Platform','Coping and cable channels');
    k.box('cement',0x494a46,4.2*s,-.59,0,.023,.87,84);
    for(let j=0;j<70;j++){
      const z=j*1.2-41.4;
      k.box('cement',rnd()>.5?0x969184:0x8a887c,s*4.066,-.062,z,.267,.126,1.195);
      k.box('alloy',0x897e6b,s*3.778,.0004,z,.072,.005,1.198);
      k.box('rubber',0x212123,s*3.776,.003,z,.012,.002,1.198);
      for(let t=-8;t<=8;t++)k.box('rubber',dark,3.805*s,.003,z+t*.067,.019,.0018,.042);
    }
    k.section('01 Platform','Tactile path');
    // 30 cm plates, 5 x 5 raised studs. Geometry catches glancing light.
    const color=[0xf2b930,0xe9ad27,0xedb029,0xe8aa22,0xe7a525];
    for(let i=0;i<280;i++){
      const z=.3*i-41.85;
      k.box('coat',color[Math.floor(rnd()*5)],s*3.26,.004,z,.297,.009,.297);
      k.box('coat',color[i%5],s*3.075,.004,z,.058,.009,.297);
      k.box('enamel',0xeeb833,s*3.075,.01,z,.026,.006,.27);
    }
    k.section('01 Platform','Tactile relief',true);
    for(let i=0;i<280;i++){
      const z=.3*i-41.85;
      for(let j=-2;j<=2;j++)for(let l=-2;l<=2;l++)
        k.tube('enamel',0xf5bb39,s*3.26+j*.055,.011,z+l*.055,.0125,.0057,0,8,.81);
    }
    k.section('01 Platform','Door queues',true);
    for(let j=-8;j<=8;j++){
      const z=j*4.8;
      k.plane(g.paint,s*2.73,.003,z,.63,.185,[-HALF,0,-s*HALF]);
      for(const t of [-1,1]){
        for(let q=0;q<3;q++)k.box('coat',0xd6ceae,s*(2.7-q*.36),.001,z+.77*t,.302,.0025,.032);
        k.box('coat',0xeee1c7,2.49*s,.001,z+.47*t,.14,.002,.028);
      }
      k.box('cement',0x504f49,s*3.58,.0008,z+1.29,.18,.002,.33);
      k.box('alloy',0x92918c,s*3.58,.0026,z+1.29,.163,.003,.31);
      for(let i=0;i<8;i++)k.box('rubber',0x48484a,s*3.58,.0045,z+1.165+i*.036,.12,.0018,.013);
    }
    k.section('01 Platform','Direction strips');
    for(let i=0;i<10;i++){
      const x=(i+.5)*.302*s;
      k.box('coat',0xe3ac2c,x,.003,-13.05,.299,.007,.299);
      for(let j=-1.5;j<=1.5;j++)k.box('enamel',0xf0b935,x,.01,-13.05+j*.07,.26,.008,.029);
    }
  }
  k.section('01 Platform','End railings');
  for(const s of [-1,1]){
    for(let j=0;j<=20;j++)k.tube('coat',0x8e9691,(j-10)*.4,.64,s*41.81,.024,1.28,0,8);
    for(const h of [.19,.71,1.26])k.box('alloy',rail,0,h,s*41.81,8.06,.055,.06);
  }
}
function stairs(k,g){
  k.section('02 Access','Exit stair');
  k.block(0,-18.15,2.69,9.34);
  for(let j=0;j<26;j++){
    const z=-13.6-.32*(j+.5),y=-.158*(j+1);
    k.box('cement',0x999990,0,y-.157,z,2.28,.314,.32);
    k.box('alloy',rail,0,y+.001,z-.097,2.28,.006,.084);
    k.box('enamel',0xfdb32c,0,y+.004,z-.092,2.27,.004,.034);
  }
  k.box('cement',0xa59b8b,0,-1.7,-22.59,2.5,5,.1);
  k.box('tube',pearl,0,-.86,-22.515,1.85,.12,.08);
  for(const side of [-1,1]){
    k.box('cement',0xb2afa0,side*1.18,-1.74,-18.16,.14,5.06,9.18);
    k.box('coat',pearl,side*1.261,.5,-18.15,.044,.95,9.12);
    k.box('enamel',teal,side*1.286,.76,-18.15,.013,.13,9.1);
    k.box('alloy',rail,side*1.219,1.002,-18.15,.192,.062,9.14);
    k.box('alloy',dark,side*1.28,.075,-18.15,.062,.15,9.16);
    for(let j=0;j<7;j++){
      k.box('alloy',metal,side*1.287,.54,-13.63-1.5*j,.027,.89,.035);
      k.box('alloy',metal,side*1.174,1.09,-13.63-1.5*j,.034,.18,.038);
    }
    k.pipe('chrome',rail,[[side*1.174,1.17,-13.57],[side*1.174,1.17,-22.67]],.028,12);
    k.pipe('alloy',light,[[side*.976,.891,-13.33],[side*.976,.89,-13.6],[side*.976,-3.22,-21.92]],.032,14);
  }
  k.box('enamel',pearl,0,.5,-22.7,2.58,1,.15);
  k.plane(g.map,0,.52,-22.785,1.36,.87,PI);
  for(const s of [-1,1]){
    k.box('alloy',dark,0,2.548,s===1?-13.57:-22.73,2.34,.633,.149);
    k.plane(g.exit,0,2.548,s===1?-13.49:-22.81,2.26,.554,s===1?0:PI);
    k.plane(g.exit,0,2.548,s===1?-13.65:-22.65,2.26,.554,s===1?PI:0);
    for(const x of [-.92,.92])k.tube('alloy',metal,x,3.29,s===1?-13.57:-22.73,.018,.86);
  }
}
function canopy(k,g){
  const rng=seed(27);
  k.section('03 Structure','Zinc canopy');
  for(const s of [-1,1]){
    const slope=.059*s;
    k.box('roof',0xb5c2c5,s*2.22,4.126,0,4.459,.105,82.8,[0,0,slope]);
    k.box('coat',0x456567,s*4.449,4.175,0,.135,.372,82.9);
    k.box('alloy',0xc3c5be,s*4.49,3.993,0,.112,.074,82.93);
    k.box('rubber',0x444d4e,s*4.356,4.003,0,.13,.116,82.94);
    for(let j=0;j<6;j++){
      const x=(.276+j*.718)*s,h=3.88+Math.abs(x)*.059;
      k.box('coat',0x849191,x,h,0,.077,.137,82.4);
      k.box('coat',0x687674,x,h-.082,0,.129,.026,82.4);
    }
    for(const [x,h,r,c] of [[.51,3.326,.059,0x627371],[.66,3.333,.036,0x292c2e],[.787,3.324,.034,0x514f46],[2.97,3.496,.031,0x9a9c95],[3.09,3.49,.026,0x272b2c],[3.24,3.47,.037,0x20282b],[4.19,3.926,.048,0x929a94]]){
      k.tube('coat',c,x*s,h,0,r,81.26,[HALF,0,0],10);
    }
    // Cable trays, suspended strip lights, clips and service cables.
    k.section('03 Structure','Ladder trays',true);
    for(let z=-40;z<40;z+=.375)k.box('alloy',metal,s*.661,3.25,z,.45,.028,.038);
    for(const x of [.436,.884])k.box('alloy',0x938f82,s*x,3.294,0,.037,.129,81);
    for(let j=-6;j<=6;j++){
      const z=5+6*j;
      for(let q=-1;q<=1;q++){
        const h=3.399,at=z+q*1.707;
        k.box('coat',0x727f81,s*2.69,h,at,.256,.117,1.622);
        k.box('coat',pearl,s*2.69,h-.061,at,.251,.03,1.602);
        for(const d of [-.056,.056]){
          k.tube('tube',0xf7fbf2,s*2.69+d,h-.107,at,.023,1.491,[HALF,0,0],10);
          for(const t of [-1,1])k.box('rubber',0xc5c4b7,s*2.69+d,h-.098,at+t*.759,.064,.06,.035);
        }
        for(const dz of [-.553,.553])k.tube('alloy',metal,s*2.69,3.738,at+dz,.012,.584);
      }
      for(const x of [.46,.851,3.147])k.box('alloy',0x8c928d,s*x,3.585,z,.026,.61,.034);
      k.box('alloy',metal,3.15*s,3.42,z,.482,.045,.068);
      k.pipe('rubber',0x2b2824,[[s*.48,3.51,z],[s*.51,3.23,z+.138],[s*.86,3.16,z+.14],[s*1.376,3.29,z-.026],[s*2.68,3.393,z]],.012,7,12);
    }
  }
  for(let j=-7;j<=5;j++){
    const z=8+6*j;
    k.section('03 Structure','Cross frame '+(j+8));
    for(const s of [-1,1]){
      const a=s*.059, h=3.706;
      for(const y of [-.133,.129])k.box('coat',0x758787,s*2.223,h+y,z,4.51,.042,.233,[0,0,a]);
      k.box('coat',0x8c9995,s*2.223,h,z,4.5,.266,.041,[0,0,a]);
      for(const x of [.37,1.01,2.14,3.04,4.04]){
        k.box('coat',metal,x*s,3.575+x*.059,z,.038,.265,.216);
        for(const t of [-1,1])for(const y of [-.077,.077])k.disc('alloy',rail,x*s,3.575+x*.059+y,z+.114*t,.022,.02,'z',6);
      }
      k.box('coat',0x858f8e,s*1.041,3.316,z,1.672,.103,.14,[0,0,s*.297]);
      k.box('coat',metal,s*1.018,3.259,z,1.672,.023,.171,[0,0,s*.297]);
    }
    if(z<-13.28&&z>-22.95)continue;
    const offset=j===0?-1.414:0;
    k.block(offset,z,.665,.668);
    k.local(offset,0,0,0,()=>{
    k.section('03 Structure','Pier '+(j+8));
    k.box('cement',0xb6b4ab,0,.085,z,.667,.17,.667);
    k.box('alloy',0x575750,0,.186,z,.616,.048,.614);
    k.box('coat',0x454b49,0,.291,z,.539,.181,.54);
    k.soft('coat',rng()>.55?0xe0ddcb:0xdadacb,0,1.874,z,.527,3.024,.529,.013);
    for(const y of [.918,2.925])k.box('coat',0x6d928d,0,y,z,.534,.113,.536);
    k.box('coat',0x8d9691,0,3.374,z,.746,.147,.74);
    k.box('coat',0x626c67,0,3.456,z,.836,.038,.833);
    k.section('03 Structure','Pier fittings '+(j+8),true);
    for(const s of [-1,1])for(const t of [-1,1]){
      k.tube('alloy',rail,.273*s,.228,z+.272*t,.024,.056,0,6);
      k.tube('alloy',metal,.312*s,3.295,z+.302*t,.032,.055,0,6);
    }
    for(const s of [-1,1]){
      k.plane(g.post,.268*s,1.897,z,.349,1.508,s*HALF);
      k.plane(g.stripe,.268*s,3.162,z,.518,.105,s*HALF);
      k.plane(g.stripe,0,3.162,z+s*.268,.518,.105,s===1?0:PI);
      k.plane(g.post,0,1.9,z+s*.268,.30,1.3,s===1?0:PI);
    }
    for(const x of [-.178,-.219]){
      k.tube('alloy',0x808b89,x,1.894,z+.282,.014,3.33,0,9);
      for(const y of [.5,1.256,2.52,3.19])k.box('coat',metal,x,y,z+.282,.054,.023,.044);
    }
    if(j%2!==0){
      k.box('coat',0xbb271a,.304,1.395,z,.152,.361,.292);
      k.disc('enamel',0xffc821,.401,1.439,z,.093,.051,'x');
      k.disc('stop',0xb91e0c,.433,1.439,z,.051,.032,'x');
      k.plane(g.alert,.387,1.699,z,.288,.301,HALF);
    }
    });
  }
}
function hanging(k,g){
  for(const z of [33.44,9.44,-7.65,-28.4]){
    k.section('04 Signage','Station lightbox '+z);
    const x=.352,y=2.735;
    k.soft('alloy',0x424945,x,y,z,2.747,.956,.166,.024);
    for(const s of [-1,1]){
      k.plane(g.station[s===1?0:1],x,y,z+.0848*s,2.657,.883,s===1?0:PI);
      k.box('alloy',0x8f9895,x,y+.446*s,z,2.709,.015,.174);
      k.box('coat',0x777f7d,x+s*1.307,y+.502,z,.064,.064,.101);
      k.tube('coat',dark,x+s*1.18,3.529,z,.026,.698,0,10);
      k.box('alloy',metal,x+s*1.18,3.225,z,.106,.031,.139);
    }
    k.box('coat',0x414e51,x,3.852,z,2.861,.094,.124);
    k.pipe('rubber',black,[[x-1.226,3.83,z],[x-1.228,3.462,z],[x-1.08,3.32,z],[x-.74,3.277,z],[x-.692,3.192,z]],.011,6,10);
  }
  for(const z of [-34.17,-1.12,23]){
    k.section('04 Signage','Clock and timetable '+z);
    for(const s of [-1,1]){
      const x=s*1.904;
      k.box('coat',dark,x,2.71,z,2.451,.753,.249);
      for(const t of [-1,1]){
        k.plane(g.depart[s===1?1:0],x,2.71,z+t*.127,2.398,.705,t===1?0:PI);
        k.box('alloy',0x666862,x+t*1.056,3.239,z,.042,.49,.071);
      }
      k.box('coat',0x485354,x,3.467,z,2.53,.057,.119);
    }
    k.disc('coat',0x384748,0,2.703,z,.464,.234,'z',48);
    k.ring('chrome',rail,0,2.703,z+.121,.437,.021);
    for(const s of [-1,1]){
      k.plane(g.clock,0,2.703,z+s*.124,.835,.835,s===1?0:PI);
      k.box('alloy',metal,.195*s,3.41,z,.027,.633,.057);
    }
  }
  for(const z of [-24.83,15.741,-11.06,37.1]){
    k.section('04 Signage','Track signs '+z);
    for(const s of [-1,1]){
      const x=s*2.8;
      k.box('coat',0x424a4e,x,2.75,z,1.68,.595,.127);
      for(const t of [-1,1]){
        k.plane(g.platform[s===1?1:0],x,2.75,z+.066*t,1.627,.546,t===1?0:PI);
        k.box('coat',metal,x+.65*t,3.282,z,.034,.484,.061);
      }
    }
  }
}
export function structure(k,g){deck(k,g);stairs(k,g);canopy(k,g);hanging(k,g);}
