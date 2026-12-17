import * as T from 'three';
import {seed,PI,HALF,TAU} from './spec.js';
import {art,jp} from './graphics.js';

const shops=[
  ['夕凪書店','BOOKS  &  MUSIC','#15717b','#f2f1e0'],
  ['白浜ホテル','SHIRAHAMA HOTEL','#eeeeec','#276388'],
  ['喫茶　波音','NAMIOTO  COFFEE','#702e22','#ffe1b7'],
  ['カラオケ','港　24 H','#bd2a23','#fff6ee'],
  ['あおい薬局','A O I  /  PHARMACY','#f0efe9','#12795e'],
  ['夕凪駅前クリニック','歯 科   ・   小 児 歯 科','#236292','#f6f6ef'],
  ['港町食堂','定 食   ・   麺 類','#e9d5b6','#752f22'],
  ['松原不動産','MATSUBARA ESTATES','#173b78','#ebece4'],
  ['白浜温泉','SHIRAHAMA ONSEN','#d15636','#f9ecd2'],
  ['やまね電器','YAMANE  ELECTRIC','#f2f1e0','#ad2e29']
];
function advertising(mat){
  return shops.map(([name,en,bg,fg],i)=>{
    const wide=mat.print('Shop horizontal '+i,art(840,210,({rect,tx})=>{
      rect(bg,0,0,840,210);
      tx(name,420,86,100,fg,800,'center',jp,752);
      tx(en,420,170,36,fg,600,'center',jp,729);
    }),.18);
    const vertical=mat.print('Shop vertical '+i,art(180,790,({rect,tx})=>{
      rect(fg,0,0,180,790);rect(bg,8,8,164,774);
      const n=name.length;
      [...name].forEach((c,j)=>tx(c,90,39+708*(j+.5)/n,Math.min(126,656/n),fg));
    }),.12);
    return [wide,vertical];
  });
}
function house(k,ads,rng,x,z,w,d,levels,number,close){
  const side=Math.sign(x),street=-6.86,floor=3.083,roof=levels*floor+street;
  const tint=[0xd4cbb4,0xbfbab1,0xba9380,0xdcdaca,0x938474,0xb8beba,0xc5bdae,0xccb294][Math.floor(rng()*8)];
  const frame=0x7d807c;
  const pick=[0x3f555f,0x4c6167,0x6e7c7e,0x283b49,0x44515a,0xa49983,0x464c4a];
  const n=Math.max(3,Math.round(w/2.25)),gap=w/n;
  const office=rng()>.55;
  const depth=d*.5;
  k.section('09 Streets','Block '+number);
  k.local(x,0,z,-side*HALF,()=>{
    k.box('cement',tint,0,(street+roof)*.5,0,w,roof-street,d);
    k.box('coat',0x959893,0,roof+.08,0,w+.19,.19,d+.21);
    k.box('cement',tint,w*.194,roof+1.22,0,3.74,2.43,3.65);
    k.box('coat',0x777a77,w*.194,roof+2.503,0,3.95,.169,3.826);
    const wall=depth+.025;
    for(let a=0;a<levels;a++){
      const y=street+a*floor+1.71;
      if(!close&&a<1)continue;
      k.box('coat',0x8e8b82,0,y-1.15,wall,w,.101,.124);
      if(office)k.box('rubber',0x37474d,0,y,wall,w-.578,1.78,.118);
      for(let i=0;i<n;i++){
        const p=gap*(i+.5)-w*.5;
        const windowWidth=gap*(office?.88:.72);
        if(!office)k.box('coat',frame,p,y,wall,windowWidth+.134,1.67,.121);
        const lit=rng()<.115;
        k.box(lit?'warm':'pane',lit?0xc8ac7b:pick[Math.floor(rng()*pick.length)],p,y,wall+.077,windowWidth,1.556,.043);
        if(close){
          k.box('alloy',0x838784,p,y,wall+.112,.05,1.556,.055);
          k.box('coat',0x656b69,p,y+.348,wall+.112,windowWidth,.035,.05);
          if(rng()<.38)k.box('coat',0xb7b6ae,p,y+.455,wall+.116,windowWidth-.082,.596,.023);
        }
        if(i%2===0){
          for(const s of [1,-1])k.box('pane',0x394848,s*(w*.5+.017),y,p*d/w,.049,1.394,d/n*.633);
        }
      }
      if(!office&&close){
        k.box('cement',0x9f9b91,0,y-1.342,wall+.51,w,.147,1.202);
        k.box('coat',tint,0,y-1.013,wall+1.033,w,.619,.118);
        k.box('alloy',0x646965,0,y-.349,wall+1.047,w,.079,.067);
        for(let i=0;i<n*3;i++)k.box('coat',0x7c8483,(i/(n*3)-.5)*w,y-.56,wall+1.046,.043,.47,.053);
      }
    }
    if(!close)return;
    k.section('09 Streets','Rooftop hardware '+number,true);
    for(let i=0;i<4;i++){
      if(i<2)k.box('coat',0x949892,0,roof+.379,depth*(i%2===0?.735:-.722),w*.83,.081,.069);
      const dx=-w*.318+i*.913;
      k.box('enamel',0xb1b2ae,dx,roof+.431,depth*.36,.81,.703,.439);
      k.disc('rubber',0x494e4d,dx,roof+.43,depth*.36+.241,.29,.06,'z',12);
      k.box('coat',0xbfbeb5,dx,roof+.432,depth*.36+.28,.54,.043,.035);
    }
    if(rng()>.44){
      for(let j=0;j<4;j++)k.box('alloy',frame,w*-.31+(j%2-.5)*1.591,roof+.95,-1.1+(Math.floor(j/2)-.5)*1.595,.11,1.94,.117);
      k.tube('coat',0xbeb7ac,-w*.31,roof+2.549,-1.1,1.208,1.963,0,14);
      for(const y of [1.646,2.583,3.49])k.tube('alloy',frame,-w*.31,roof+y,-1.1,1.224,.071,0,14);
    }
    k.tube('alloy',0x484744,w*.266,roof+2.794,1.056,.04,5.474,0,6);
    for(let j=0;j<5;j++)k.box('alloy',frame,w*.266,roof+5.126+j*.039,1.056+j*.23,1.647-j*.145,.03,.038);
    for(const t of [-1,1]){
      k.tube('coat',0x908a7e,t*(w*.5-.195),(street+roof)/2,wall+.213,.078,roof-street,0,8);
      k.box('coat',frame,t*w*.39,roof+.335,depth*.601,.077,.843,.073);
    }
    const [b,v]=ads[number%ads.length];
    const x1=-w*.5+.616,height=Math.min(roof-.72,3.395);
    k.box('coat',frame,x1,height-1.539,wall+1.457,1.17,4.63,.57);
    k.plane(v,x1,height-1.539,wall+1.752,1.034,4.54);
    const spot=number%3===0?roof+.993:height-.495;
    const width=Math.min(w*.7,7.3);
    k.box('alloy',0x625e53,.54,spot,wall+1.232,width+.134,width/4+.144,.319);
    k.plane(b,.54,spot,wall+1.4,width,width*.25);
    for(const a of [-width*.38,0,width*.38]){
      k.pipe('alloy',0x606362,[[a+.54,spot+.126,wall],[a+.54,spot+width*.13+.071,wall+1.311],[a+.54,spot+width*.13+.078,wall+1.88]],.032);
      k.box('alloy',0x353e3e,a+.54,spot+width*.13+.022,wall+1.893,.279,.112,.243,[.48,0,0]);
    }
    k.box('coat',number%2?0xc45634:0x246567,0,street+2.689,wall+1.291,w,.178,2.579,[.173,0,0]);
    k.plane(b,0,street+2.29,wall+2.593,w*.789,.569);
  });
}
function leafCluster(mat){
  const rng=seed(5520);
  const canvas=art(512,512,({g,rect,path,dot})=>{
    function twig(x,y,size,angle,depth){
      const d=size*(.86+rng()*.298),a=angle+rng()*.526-.261;
      const u=x+Math.sin(a)*d,v=y-Math.cos(a)*d;
      path('#4e462d',[[x,y],[u,v]],depth*1.097+1);
      if(depth===0||depth===1){
        for(let j=0;j<13;j++){
          const t=rng()*.793+.147;
          const size=11+20*rng();
          const col=121+Math.floor(rng()*131);
          g.save();g.translate(x+(u-x)*t+rng()*27-13,y+(v-y)*t+rng()*31-15);
          g.rotate(a+(rng()>.5?1:-1)*rng()*2.327);
          g.fillStyle=`rgb(${col},${Math.min(col+8,255)},${col*.81})`;
          g.beginPath();g.moveTo(0,4);g.bezierCurveTo(-size*.51,-size*.13,-size*.37,-size*.7,0,-size);
          g.bezierCurveTo(size*.4,-size*.7,size*.4,-size*.23,0,4);g.fill();g.restore();
        }
      }
      if(!depth)return;
      for(const da of [-.74,-.078,.62])twig(u,v,size*(.654+rng()*.135),a+da,depth-1);
    }
    twig(255,509,147,0,4);
  });
  return mat.print('Leaves',canvas,0,true,'leaf');
}
function trees(k,rng){
  const leaf=leafCluster(k.mat);
  const colors=[0x678447,0x8c9c56,0x778e51,0x5d8247,0x949d4f,0x527442,0x476234];
  for(const side of [-1,1]){
    for(let j=-9;j<=9;j++){
      const x=side*(side===1?13.3+rng()*1.635:17.445+rng()),z=j*7.231+rng()*2.419;
      const top=rng()*3.618+1.229;
      k.section('10 Trees','Plane tree '+j+' '+side);
      k.pipe('coat',0x61533c,[[x,-6.712,z],[x+.08,-2.928,z-.141],[x-.247,-1.83,z+.212],[x+.06,top-.142,z]],.154);
      for(let a=0;a<12;a++){
        const angle=a*2.395;
        const r=(2.53-.118*a)*(.682+rng()*.497),h=top-2.66+a*.253+rng()*.39;
        const tx=x+Math.sin(angle)*r,tz=z+Math.cos(angle)*r;
        k.pipe('coat',0x635941,[[x,h-2.92,z],[(x+tx)*.5,h-1.77,(z+tz)*.5],[tx,h-.809,tz]],.048,6);
        for(let b=0;b<6;b++){
          const rot=rng()*TAU;
          const tint=colors[Math.floor(rng()*(a>7?5:colors.length))];
          const scale=1.27+rng()*1.22;
          k.plane(leaf,tx+Math.sin(rot)*.467,h+rng()*.814-.423,tz+Math.cos(rot)*.485,scale,scale,[rng()*1.62-.81,rot,rng()*2.741-1.34],tint);
        }
      }
    }
  }
}
export function neighbourhood(k,g){
  const ads=advertising(k.mat), rng=seed(5522);
  k.section('09 Streets','Surrounding blocks');
  k.box('cement',0x545854,0,-7.02,0,380,.292,372);
  let index=0;
  for(const s of [1,-1]){
    for(let r=0;r<2;r++){
      let z=-100;
      while(z<100){
        const w=8+rng()*8.1,d=8+rng()*5.4;
        const center=z+w*.5, close=r===0, x=s*((close?(s>0?23:29):47)+d*.5+rng()*3.22);
        const levels=close?(center>-24&&center<18?3+Math.floor(rng()*2.98):2+Math.floor(rng()*3.91)):4+Math.floor(rng()*5.34);
        house(k,ads,rng,x,center,w,d,levels,index++,close);
        z+=w+1.344+rng()*2.032;
      }
    }
    for(let i=0;i<76;i++){
      const h=rng()*30+9,z=rng()*280-140,x=s*(66+rng()*52);
      k.box('cement',rng()>.5?0x7b8386:0xb0aca1,x,h*.5-7,z,8+rng()*11,h,14);
      k.box('cement',0x767776,x,h-6,z,6,2,5);
    }
    for(let j=-8;j<=8;j++){
      const z=j*11.084;
      k.tube('coat',0x696864,s*16.918,-1.539,z,.093,10.646,0,8,.806);
      for(const y of [1.6,2.19,3.188]){
        k.box('coat',0x504c44,s*16.918,y,z,.952,.098,.093);
        k.pipe('rubber',0x1d2020,[[s*16.918,y,z],[s*16.918,y-.397,z+5.542],[s*16.918,y,z+11.084]],.019,6,6);
      }
    }
  }
  for(const s of [-1,1])for(let j=0;j<30;j++){
    const x=(rng()-.5)*144,h=14+rng()*28,z=s*(101+rng()*58);
    k.box('cement',0x8c9195,x,h*.5-6,z,6+rng()*16,h,12);
    k.box('cement',0x6d7479,x,h-4,z,6,4,6);
  }
  trees(k,rng);
}
