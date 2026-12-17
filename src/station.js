import * as T from 'three';
import {art} from './graphics.js';
import {PI,HALF,seed} from './spec.js';
import {curveProfile} from './kit.js';

const steel=0xbcc5c6,white=0xe6e5d9,black=0x1b2326,charcoal=0x343d40,blue=0x235281,red=0xc44731;
function drinks(k){
  const recipes=[
    ['#1d2b32','#fada93','港','BLACK',0],['#be3927','#ffeacf','港','珈 琲',0],
    ['#f4e6c4','#563d30','LATTE','カフェ',0],['#e59723','#fff6de','蜜柑','みかん',1],
    ['#c7d97a','#15452c','緑 茶','伊吹園',1],['#15804f','#ffefb7','茶','深 蒸 し',1],
    ['#8ed3eb','#f4fbfa','水','MINERAL',1],['#225297','#ebf4ff','空','SODA',0],
    ['#ad3b26','#fffdf8','Cola','ORIGINAL',1],['#faf2de','#4987be','雲','MILK',0],
    ['#eccc45','#2e765c','檸檬','LEMON',1],['#4098b5','#fffdeb','海風','SPORTS',1],
    ['#e2a366','#4b3023','麦茶','むぎ茶',1],['#f5dfd6','#952a40','桃','MOMO',0],
  ];
  const label=recipes.map(([bg,fg,title,sub,bottle],i)=>{
    const texture=art(252,308,({rect,tx,g,dot,path})=>{
      rect(bg,0,0,252,308);
      for(let a=-6;a<=7;a++){
        if(i%3===0)path(fg+'33',[[a*45,0],[a*45+75,75],[a*45+18,128],[a*45+96,239],[a*45+43,308]],6);
        else if(i%3===1)rect(fg+'30',a*40,0,7,308);
        else if(a===0)dot(fg+'20',134,120,64);
      }
      rect(fg,0,13,252,5);rect(fg,0,284,252,5);
      tx('Y Ū N A G I',126,57,19,fg,700,'center','Arial');
      tx(title,126,133,title.length>2?61:98,fg,900,'center',undefined,184);
      tx(sub,126,218,32,fg,800,'center',undefined,170);
      tx(bottle?'500 ml':'190 g',126,260,15,fg,600,'center','Arial');
    });
    return {mat:k.mat.print('Drink '+title+' '+i,texture,.61,false,'drink'),bg:new T.Color(bg),bottle};
  });
  const price=Array.from({length:4},(_,i)=>k.mat.print('Price '+i,art(190,65,({rect,tx})=>{
    rect('#f7fbf8',0,0,190,65);rect(i===0?'#bf3324':'#199cca',0,0,40,65);
    tx(i===0?'温':'冷',20,34,30,'white');
    tx('¥ '+[140,150,160,170][i],115,34,47,'#19333e',800,'center','Arial');
  }),.74,false,'drink'));
  const brand=k.mat.print('Machine banner',art(1230,124,({rect,tx,path,dot})=>{
    rect('#eff8f5',0,0,1230,124);dot('#eb973d',71,54,32);
    for(let i=0;i<3;i++)path('#089d9d',[[13,66+i*14],[70,53+i*14],[123,66+i*14]],9);
    tx('nagi',265,56,109,'#118f9e',900,'center','Arial');
    tx('海と暮らす、駅のドリンク。',905,67,40,'#33636e',700);
  }),.91,false,'drink');
  const ad=k.mat.print('Machine art',art(1072,386,({rect,tx,path,dot,gradient})=>{
    rect(gradient('#0e4884','#158ea1'),0,0,1072,386);
    dot('#ef9c40',223,152,106);
    for(let j=0;j<7;j++)path(j%2?'#3689a6':'#004c75',[[0,154+j*35],[126,128+j*35],[241,154+j*35],[350,129+j*35],[512,163+j*35],[624,143+j*35],[824,162+j*35],[1072,120+j*35]],25);
    tx('渇きに、海風を。',656,97,68,'white',700);
    tx('NAGI / MINERAL WATER',679,239,39,'white',800,'center','Arial');
  }),.18);
  const coin=k.mat.print('IC terminal',art(330,238,({rect,tx})=>{
    rect('#092734',0,0,330,238);rect('#206977',10,10,310,218,20);
    tx('IC',165,97,119,'#d3ffff',900,'center','Arial');tx('タッチ',165,185,36,'white',700);
  }),.72);
  const random=seed(833);
  const wrapper=new T.CylinderGeometry(1,1,1,16,1,true,-PI*.64,PI*1.28);
  function machine(z,n,side){
    const primary=n?0x1b6983:0xe8e7de;
    const title='Machine '+z;
    k.block(.096*side,z,.906,1.205);
    k.local(.096*side,0,z,side*HALF,()=>{
      k.section('07 Furnishings',title);
      k.soft('enamel',primary,0,.995,0,1.152,1.823,.78,.036);
      k.box('rubber',charcoal,0,.092,0,1.073,.12,.715);
      for(const s of [-1,1]){
        k.box('cement',0x99978d,s*.44,.06,.034,.148,.12,.91);
        k.box('alloy',0x636e70,s*.448,.125,.415,.071,.092,.096);
        k.box('enamel',primary,s*.537,1.343,.446,.079,1.062,.142);
        k.plane(gfx[n?'ad':'coffee'],s*.579,1.112,-.021,.709,1.302,s*HALF);
      }
      k.box('displayInterior',0xbac1c1,0,1.353,.391,1.011,.927,.044);
      k.box('alloy',0xbec5c1,0,.825,.431,1.1,.126,.147);
      k.box('enamel',primary,0,1.854,.44,1.144,.1,.139);
      k.plane(brand,0,1.85,.517,1.022,.094);
      k.box('rubber',black,-.102,.348,.406,.783,.188,.042);
      k.soft('alloy',0x4a5154,-.102,.347,.431,.73,.14,.018,.008);
      k.box('alloy',0x8a9896,-.102,.423,.439,.725,.012,.015);
      k.plane(ad,-.114,.622,.398,.799,.257);
      k.section('07 Furnishings',title+' · display',true);
      k.box('displayGlass',0xcaf5fa,0,1.342,.517,.992,.901,.003);
      k.soft('rubber',black,.418,.612,.436,.255,.426,.076,.018);
      k.plane(coin,.418,.717,.478,.189,.139);
      k.disc('alloy',steel,.475,.558,.488,.051,.024);
      k.box('rubber',black,.478,.561,.506,.009,.061,.014);
      k.disc('enamel',0xf7a01e,.353,.534,.505,.042,.056);
      k.box('alloy',steel,.425,.413,.487,.157,.027,.025);
      k.box('rubber',black,.418,.323,.427,.169,.115,.046);
      k.box('alloy',steel,.418,.323,.453,.14,.079,.026);
      for(let i=0;i<8;i++)k.box('rubber',black,-.11,.15+i*.009,.397,.776,.004,.009);
      for(let j=0;j<3;j++){
        const bottom=.923+j*.297;
        k.box('alloy',steel,0,bottom-.018,.448,1,.031,.131);
        k.box('displayInterior',0xe9efee,0,bottom-.038,.504,.998,.057,.021);
        k.tube('white',white,0,bottom+.243,.437,.009,.992,[0,0,HALF],8);
        for(let i=0;i<11;i++){
          const x=(i-5)*.089;
          const ind=j===0?(i<6?[0,0,1,2,1,2][i]:(i+4+n)%14):((i>>1)+n*4+j*3)%14;
          const {mat,bg,bottle}=label[ind];
          const h=bottle?.162:.134,rad=bottle?.031:.033;
          const y=bottom+h*.5+.003;
          k.tube('displayInterior',bg,x,y,.46,rad,h,0,14);
          k.custom(wrapper,mat,0xffffff,x,y,.46,0,[rad+.00075,h*.967,rad+.00075]);
          if(bottle){
            k.tube('clean',0xd0e5e1,x,bottom+h+.021,.46,rad,.037,0,12,.51);
            k.tube('enamel',random()>.56?0xf4fafc:0x237397,x,bottom+h+.052,.46,.017,.026,0,12);
          }else{
            for(const s of [-1,1])k.tube('alloy',steel,x,y+s*h*.5,.46,rad+.0006,.007,0,14);
          }
          k.plane(price[j===0&&i<6?0:1+ind%3],x,bottom-.023,.518,.086,.029);
          k.orb(j===0&&i<6?'stop':'white',0xdffcfa,x,bottom-.059,.528,.042,.012,.011);
        }
      }
    });
  }
  const gfx={coffee:null,ad:null};
  return (g,z,side=1)=>{gfx.coffee=g.coffee;gfx.ad=g.ad[0];machine(z,0,side);machine(z-1.219,1,side)};
}
function recycle(k,g,z,side){
  k.section('07 Furnishings','Recycling '+z);
  k.block(.28*side,z,.653,.562);
  k.local(.28*side,0,z,side*HALF,()=>{
    k.soft('coat',charcoal,0,.492,0,.557,.942,.596,.036);
    k.soft('alloy',0x878883,0,.883,.086,.57,.344,.472,.044);
    k.box('rubber',black,0,.093,.012,.551,.144,.628);
    k.box('alloy',0x6b7372,0,.768,.334,.553,.035,.025);
    for(const x of [-.133,.133]){
      k.disc('rubber',0x13181a,x,.914,.329,.092,.017);
      k.ring('alloy',steel,x,.914,.339,.087,.012);
    }
    for(const s of [-1,1])k.plane(g.recycle,s*.283,.56,-.041,.233,.24,s*HALF);
    k.plane(g.recycle,0,.499,.306,.237,.242);
  });
}
function seats(k){
  const seat=curveProfile([[-.261,1.013],[-.233,1.02],[-.125,.619],[-.099,.565],[-.036,.51],[.101,.483],[.312,.515],[.378,.505],[.401,.475],[.403,.427],[.355,.412],[.31,.449],[.108,.417],[-.056,.446],[-.147,.494],[-.185,.568],[-.243,.805]],.491);
  return (z,side,count)=>{
    k.section('07 Furnishings','Moulded seats '+z);
    k.block(.102*side,z,.802,count*.583);
    k.local(.061*side,0,z,side===1?0:PI,()=>{
      k.box('alloy',0x464e4e,.047,.319,0,.221,.124,count*.583-.046);
      for(const s of [-1,1]){
        const a=s*(count*.583/2-.412);
        k.box('alloy',charcoal,.035,.192,a,.092,.377,.13);
        k.soft('alloy',0x5d6461,.066,.048,a,.625,.077,.158,.021);
        for(const x of [-.184,.319])k.tube('alloy',steel,x,.092,a,.024,.026,0,6);
      }
      for(let i=0;i<count;i++){
        const a=(i-(count-1)*.5)*.583;
        k.custom(seat,'enamel',[0xd87532,0xe39842,0xe4a14d,0xd57c41,0xb95d37][i%5],0,0,a);
        k.box('alloy',0x777876,.036,.398,a,.269,.051,.34);
        for(const t of [-1,1])k.disc('alloy',0x998b70,-.183,.862,a+t*.176,.013,.022,'x',8);
        if(i===0||i%2===0||i===count-1){
          const h=a+(i===count-1?.273:-.273);
          k.pipe('chrome',steel,[[-.04,.328,h],[-.038,.598,h],[.023,.667,h],[.276,.64,h],[.307,.573,h],[.206,.351,h]],.022,12,14);
          k.soft('rubber',0x4b4134,.143,.675,h,.267,.027,.057,.009,[0,0,-.102]);
        }
      }
    });
  };
}
function adBoard(k,g,z){
  k.section('07 Furnishings','Information '+z);
  k.block(0,z,.344,2.861);
  k.box('coat',0x727775,0,1.435,z,.173,1.51,2.797);
  for(const t of [-1,1]){
    k.box('alloy',steel,0,1.104,z+t*1.399,.233,2.21,.082);
    k.box('alloy',0x74797b,0,.078,z+t*1.399,.41,.154,.216);
    k.plane(g.map,t*.096,1.435,z-t*.471,1.761,1.187,t*HALF);
    k.plane(g.ad[t>0?1:0],t*.096,1.435,z+t*.909,.89,1.21,t*HALF);
    k.box('glass',0xcedadc,t*.106,1.435,z,.006,1.43,2.745);
    k.box('coat',black,0,2.201,z,.267,.104,2.86);
  }
}
function umbrella(k,z){
  k.section('07 Furnishings','Lost umbrella',true);
  k.local(.361,.032,z,[0,0,.095],()=>{
    k.tube('alloy',0x928a77,0,.412,0,.011,.823);
    k.tube('coat',0x283858,0,.421,0,.025,.622,0,9,1.96);
    for(let i=0;i<7;i++){
      const t=i*2*PI/7,x=Math.sin(t),q=Math.cos(t);
      k.pipe('coat',0x354767,[[x*.021,.11,q*.021],[x*.052,.718,q*.052]],.006);
    }
    k.tube('rubber',0x221c25,0,.506,0,.041,.041);
    k.pipe('rubber',0x392424,[[0,.803,0],[0,.907,0],[.046,.943,0],[.098,.922,0],[.106,.863,0]],.013,10,12);
  });
}
export function furnishings(k,g){
  const pair=drinks(k);
  pair(g,6.446);recycle(k,g,7.36,1);
  pair(g,30.42,-1);recycle(k,g,31.36,-1);
  pair(g,-24.177);recycle(k,g,-23.285,1);
  const row=seats(k);
  row(-.6,1,5);row(17.164,-1,6);row(-30.87,-1,5);row(-7.77,1,5);row(24.56,1,3);
  adBoard(k,g,-36.38);adBoard(k,g,21.872);
  k.local(-1.414,0,0,0,()=>umbrella(k,8.206));
}
