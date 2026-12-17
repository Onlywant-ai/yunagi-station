import {PI,HALF,seed,carLength,carCount} from './spec.js';
import {art} from './graphics.js';

const sea=0x008881,sunset=0xd95737,black=0x1a2022,rubber=0x2c2d2d,al=0xc0c4c2,base=0xded9ca,trim=0x737b7c;
function stationside(k,g,side,index){
  const z=index*4.8;
  const note=(name,fine=false)=>k.section('05 Platform doors',(side>0?'East ':'West ')+(index+9)+' · '+name,fine);
  note('Cabinet');
  k.local(side*3.987,0,z,-side*HALF,()=>{
    // All passenger-facing details have positive local Z on either side.
    const body=0xd6d6c9;
    for(const t of [-1,1]){
      const x=1.509*t;
      k.soft('coat',body,x,.669,0,.921,1.211,.319,.024);
      k.box('alloy',trim,x,.093,0,.898,.15,.31);
      k.box('rubber',black,x,.039,.01,.976,.075,.356);
      k.soft('alloy',al,x,1.278,0,.965,.085,.368,.023);
      k.box('rubber',0x43443f,x,1.217,.161,.912,.027,.012);
      k.box('enamel',sunset,x,1.105,.163,.922,.155,.013);
      k.box('coat',0xe48b54,x,1.009,.163,.915,.013,.009);
      k.box('alloy',0x414b4e,t*1.04,.667,.009,.081,1.189,.342);
      k.box('glass',0x85c1c2,t*.53,.677,-.038,.936,.788,.016);
      for(const h of [.261,1.093])k.box('alloy',0x949fa2,t*.533,h,-.031,1.06,.065,.069);
      k.box('enamel',sunset,t*.524,1.028,-.031,1.023,.081,.052);
      k.box('alloy',trim,t*.036,.673,-.031,.051,.83,.067);
      k.box('rubber',black,t*.008,.68,-.031,.011,.804,.052);
      k.box('rubber',rubber,t*.528,.22,-.024,1.035,.024,.064);
    }
    for(const x of [-2.189,2.189]){
      for(const h of [.225,1.148])k.box('alloy',trim,x,h,0,.416,.067,.116);
      for(let b=-1;b<=1;b++)k.box('alloy',0xbfc5bc,x+b*.136,.654,.003,.032,.785,.057);
      k.box('enamel',sunset,x,1.058,.018,.411,.098,.047);
    }
    // An open railing panel casts thin stripes through alternate bays.
    if((index+9)%2===0){
      for(const h of [.295,.993])k.box('alloy',0xa8ada6,.537,h,.045,.942,.037,.051);
      for(let a=0;a<9;a++)k.box('alloy',al,.133+a*.101,.639,.044,.026,.696,.032);
    }
    note('Service hatches',true);
    for(const t of [-1,1]){
      const x=t*1.513;
      k.box('rubber',0x34383a,t*1.257,1.251,.19,.336,.047,.026);
      k.box('go',0x6cffe8,t*1.257,1.251,.205,.272,.018,.012);
      k.box('rubber',0x555854,x,.567,.161,.815,.835,.008);
      k.box('coat',0xc6c6b9,x,.569,.167,.807,.824,.008);
      k.box('rubber',black,t*1.294,.688,.179,.047,.125,.018);
      k.box('alloy',al,t*1.294,.697,.195,.015,.093,.018);
      for(const h of [.253,.842])k.box('alloy',al,t*1.859,h,.18,.045,.083,.022);
      for(const xx of [1.142,1.891])for(const h of [.186,.942])k.disc('alloy',trim,t*xx,h,.177,.009,.009,'z',8);
      for(let j=0;j<5;j++)k.box('rubber',0x464d4c,t*1.504,.242+j*.018,.173,.205,.008,.005);
      k.box('alloy',0x333a39,t*.983,.631,-.032,.043,.868,.068);
      k.box('rubber',0x283434,t*1.116,.668,.178,.054,.09,.017);
      k.box('enamel',0xfdc334,t*1.11,.92,.174,.068,.057,.021);
      k.box('alloy',0xccbd8b,t*1.712,.867,.176,.143,.054,.012);
    }
    k.plane(g.gateNo[(index+16)%8],-1.516,1.102,.176,.606,.142);
    k.plane(g.gateNo[(index+16)%8],1.551,1.102,.176,.606,.142);
    k.box('alloy',0x918a7e,0,.008,0,2.038,.025,.355);
    for(let j=0;j<8;j++)k.box('rubber',0x424242,0,.0215,j*.034-.123,2.03,.003,.006);
  });
}
function rails(k){
  k.section('06 Track','Elevated guideway');
  for(const side of [-1,1]){
    const x=side*5.985;
    k.box('cement',0x868582,x,-1.77,0,3.99,.94,165);
    k.plane('gravel',x,-1.291,0,3.8,164,[-HALF,0,0]);
    for(const s of [-1,1]){
      const a=x+s*.562;
      k.box('alloy',0x754c32,a,-1.121,0,.153,.036,164);
      k.box('alloy',0x72452c,a,-1.062,0,.043,.117,164);
      k.box('alloy',0x93928d,a,-.986,0,.075,.06,164);
      k.box('chrome',al,a,-.953,0,.066,.009,164);
    }
    k.section('06 Track','Fastenings',true);
    for(let j=-100;j<=100;j++){
      const z=j*.659;
      k.box('cement',j%2?0x9b9788:0x9a9282,x,-1.231,z,2.257,.187,.217);
      for(const t of [-1,1]){
        k.box('alloy',0x594734,x+t*.56,-1.135,z,.299,.044,.166);
        for(const d of [-.115,.115])k.tube('alloy',0x76523d,x+t*.56+d,-1.093,z,.027,.065,0,6);
      }
    }
    k.section('06 Track','Viaduct parapet');
    k.box('cement',0x99958a,side*7.89,-.949,0,.278,1.45,164);
    k.box('alloy',0x8e9294,side*7.891,-.192,0,.307,.077,164);
    for(const y of [-.137,.193])k.tube('alloy',trim,side*7.94,y,0,.03,164,[HALF,0,0]);
    for(let i=-39;i<=39;i++)k.box('coat',0x777e77,side*7.94,.026,i*2,.04,.608,.041);
  }
}
function power(k){
  for(const s of [1,-1]){
    for(let j=-4;j<=4;j++){
      const z=j*15.5+2.58,x=8.143*s;
      k.section('06 Track','Overhead mast '+j);
      k.tube('cement',0x99998e,x,.059,z,.146,13.5,0,14,.677);
      k.box('cement',0x777973,x,-.407,z,.465,1.17,.496);
      for(const y of [.04,1.66,3.716,5.906,6.26,6.56])k.tube('alloy',0x565f61,x,y,z,.141,.078);
      k.box('alloy',0x687274,s*6.39,5.923,z,4.055,.12,.091);
      k.box('alloy',0x5f6768,s*6.39,5.792,z,4.027,.089,.079);
      k.pipe('alloy',trim,[[x,4.504,z],[s*6.527,5.771,z]],.047);
      k.pipe('alloy',trim,[[x,6.462,z],[s*4.45,5.923,z]],.025);
      k.pipe('alloy',trim,[[x,4.882,z],[s*5.744,4.323,z],[s*5.92,4.172,z]],.023);
      k.tube('alloy',trim,s*5.945,5.673,z,.046,.344);
      k.tube('coat',0x3b4144,s*5.945,5.405,z,.046,.365);
      for(let t=0;t<6;t++)k.tube('enamel',0xaeb2a3,s*5.945,5.546-.052*t,z,.109,.025);
      k.section('06 Track','Catenary '+j,true);
      for(const cable of [[5.93,4.17,.024,.016],[5.93,5.24,.196,.014],[8.419,6.38,.397,.021],[8.713,5.844,.324,.016],[8.141,3.135,.416,.025],[8.36,2.98,.40,.018],[8.01,3.264,.409,.013],[8.18,2.31,.215,.014]]){
        const [dx,y,sag,thick]=cable, path=[];
        for(let i=0;i<=10;i++){
          const t=i/10;path.push([dx*s,y-4*t*(1-t)*sag,z+t*15.5]);
        }
        k.pipe('rubber',0x21282a,path,thick,6);
      }
      for(let t=0;t<4;t++)k.tube('alloy',0x353a39,5.93*s,4.626,z+3.875*t,.008,.937,0,6);
      for(const h of [6.34,5.826,3.143,2.343]){
        k.box('alloy',trim,x,h,z,1.515,.077,.088);
        for(const dx of [8.71,8.43])k.tube('enamel',0xb0b4a4,dx*s,h+.074,z,.061,.135);
      }
      if(j%2===0){
        k.box('alloy',trim,x,3.254,z,.67,.13,1.692);
        for(const t of [-1,1]){
          k.tube('coat',0x787b74,x,3.765,z+t*.508,.257,.894,0,18);
          for(const y of [3.368,4.112,4.252])k.tube('alloy',0x656863,x,y,z+t*.508,.28,.054);
          k.tube('alloy',0x44443d,x,4.367,z+t*.518,.065,.208);
          k.pipe('rubber',black,[[x,4.449,z+t*.518],[x-.26,4.774,z+t*.612],[x-.312,5.79,z+.02]],.018,6,6);
        }
      }
    }
  }
}
function opposite(k,g){
  k.section('06 Track','Island across the line');
  k.box('cement',0x848578,-11.564,-.632,0,7.078,1.264,87);
  k.box('coat',0xb09547,-8.739,.004,0,.32,.008,86.82);
  k.box('coat',0x617e7f,-11.641,3.878,0,7.802,.229,81.316);
  k.box('coat',0x8ab2af,-7.746,3.82,0,.163,.418,81.393);
  for(let j=-6;j<=6;j++){
    const z=j*6;
    k.box('coat',0xd9d5c3,-10.79,1.815,z,.487,3.626,.501);
    k.box('coat',0x42726f,-10.79,1.231,z,.5,.156,.517);
    k.box('coat',0x83989a,-11.4,3.588,z,7.52,.361,.216);
    k.box('tube',0xefeee3,-8.575,3.429,z+.786,.122,.072,4.967);
    k.plane(g.post,-10.535,1.925,z,.313,1.424,HALF);
    if(j%2===0){
      k.box('alloy',0x515a5b,-9.671,2.604,z+2.578,.142,1.016,2.823);
      k.plane(g.station[1],-9.59,2.604,z+2.578,2.739,.944,HALF);
      for(const t of [-1,1])k.box('coat',trim,-9.671,3.367,z+2.578+t,.044,.642,.046);
    }else{
      k.box('alloy',trim,-10.9,1.489,z+2.76,.252,1.894,3.59);
      k.plane(g.map,-10.762,1.505,z+3.432,2.093,1.361,HALF);
      k.plane(g.ad[1],-10.762,1.505,z+1.773,1.108,1.523,HALF);
    }
  }
  for(let j=-8;j<=8;j++){
    const z=j*4.8;
    k.box('coat',base,-8.302,.619,z,.332,1.237,2.57);
    k.box('enamel',sunset,-8.126,1.022,z,.023,.165,2.571);
    k.box('alloy',al,-8.302,1.247,z,.364,.077,2.61);
    for(const y of [.265,1.084])k.box('coat',trim,-8.32,y,z+2.4,.083,.074,2.247);
    for(const d of [-.06,.06])k.box('alloy',trim,-8.312,.664,z+2.4+d,.073,.768,.048);
    k.box('glass',0x9fdada,-8.307,.682,z+2.4,.033,.691,2.23);
  }
}

function train(k,g){
  const id=k.mat.print('Train numbers',art(450,140,({tx})=>tx('N  7 0 2 4',225,76,74,'#163139',800)),0,true);
  const dark=0x172b31;
  for(let i=0;i<carCount;i++){
    const z=-carLength*(i+.5);
    k.local(5.984,0,z,0,()=>{
      k.section('08 Express','Car '+(i+1));
      k.soft('alloy',0xcdd1cc,0,.478,0,2.844,1.39,18.998,.093);
      k.soft('alloy',0xced5cc,0,2.522,0,2.824,.841,18.994,.145);
      k.box('coat',0xa0aaa6,0,2.252,0,2.701,.135,18.85);
      k.box('rubber',rubber,0,-.307,0,2.468,.258,18.687);
      k.box('coat',0x636d70,0,3.025,0,1.724,.25,7.934);
      if(i>0)k.box('rubber',black,0,1.186,carLength/2,2.544,2.692,.237);
      for(const s of [-1,1]){
        k.box('rubber',dark,s*1.399,1.158,0,.033,.085,18.978);
        k.box('enamel',sea,s*1.427,.807,0,.018,.356,18.854);
        k.box('enamel',sunset,s*1.428,.573,0,.02,.066,18.824);
        k.box('enamel',sea,s*1.387,2.643,0,.062,.181,18.792);
        k.box('alloy',0x737c79,s*1.393,2.248,0,.067,.163,18.884);
        k.box('alloy',0x98a7ac,s*1.388,1.622,-9.189,.076,1.201,.601);
        k.box('alloy',0x98a7ac,s*1.388,1.622,9.189,.076,1.201,.601);
        k.box('tube',0xfaf4da,s*.729,2.154,0,.127,.055,18.48);
        k.box('coat',0x446a71,s*1.009,.612,0,.492,.504,18.342);
        k.box('rubber',0x3f636c,s*1.133,.924,0,.225,.414,18.319);
        for(let q=-1.5;q<=1.5;q++){
          const a=q*4.8;
          k.box('coat',0x818a8a,s*1.395,1.218,a,.084,2.395,1.607);
          for(const t of [-1,1]){
            k.box('alloy',0xc6c8bc,s*1.443,1.205,a+t*.377,.047,2.325,.738);
            k.soft('rubber',rubber,s*1.465,1.632,a+t*.377,.031,.856,.518,.013);
            k.box('pane',0x2a4149,s*1.484,1.632,a+t*.377,.012,.797,.443);
            k.box('enamel',sea,s*1.469,.806,a+t*.377,.012,.358,.738);
            k.box('enamel',sunset,s*1.47,.574,a+t*.377,.017,.063,.738);
            k.box('alloy',al,s*1.482,1.204,a+t*.051,.037,2.143,.017);
          }
          k.box('rubber',black,s*1.47,1.223,a,.022,2.39,.018);
        }
        for(let q=-2;q<=2;q++){
          const size=Math.abs(q)===2?1.039:2.925;
          const a=q*(size===1.039?4.198:4.8);
          k.box('tint',0x476678,s*1.382,1.657,a,.03,.99,size);
          for(const t of [-1,1]){
            k.box('coat',0xbfc3bd,s*1.399,1.662,a+t*(size*.5+.068),.063,1.127,.156);
            k.box('rubber',black,s*1.403,1.662,a+t*(size*.5-.017),.045,1.044,.041);
          }
          if(!q)k.plane(g.logo,s*1.44,.357,.12,.847,.254,s*HALF);
          k.box('rubber',rubber,s*1.406,1.65,a,.035,.979,.046);
          k.box('alloy',trim,s*1.416,1.93,a,.016,.042,size);
        }
        k.plane(g.dest,s*1.431,2.412,4.72,1.207,.232,s*HALF);
        k.plane(id,s*1.421,.321,-4.67,.867,.265,s*HALF);
      }
      k.section('08 Express','Interior '+(i+1),true);
      for(let q=-7;q<=7;q++){
        k.tube('chrome',al,0,1.316,q*1.167,.022,1.98,0,8);
        for(const a of [-.774,.774]){
          k.tube('coat',base,a,2.003,q*1.097,.013,.292,0,6);
          k.ring('coat',base,a,1.831,q*1.097,.066,.013,HALF,12);
        }
      }
      for(const p of [-6.425,6.425]){
        k.box('rubber',rubber,0,-.57,p,2.143,.59,3.15);
        for(const dz of [-.95,.95])for(const s of [-1,1])k.disc('alloy',0x494843,s*.607,-.57,p+dz,.396,.165,'x');
      }
    });
  }
  for(const dir of [1,-1]){
    k.section('08 Express','Driving cab');
    k.local(5.984,0,dir>0?-.027:-carCount*carLength+.027,dir>0?0:PI,()=>{
      k.soft('enamel',0xe3e6df,0,1.34,-.145,2.884,3.067,.389,.167);
      k.soft('pane',dark,0,1.826,.044,2.606,1.758,.179,.087);
      k.box('enamel',sea,0,.732,.061,2.749,.407,.056);
      k.box('enamel',sunset,0,.437,.06,2.736,.066,.049);
      k.plane(g.dest,0,2.47,.139,1.52,.293);
      for(const t of [-1,1]){
        k.box('pane',0x314d56,.636*t,1.72,.148,1.193,1.065,.019);
        k.box('rubber',0x0c1d21,.632*t,1.19,.166,1.178,.081,.031);
        k.pipe('rubber',rubber,[[.197*t,1.137,.191],[.856*t,1.467,.203]],.023);
        k.pipe('rubber',black,[[.527*t,1.334,.216],[1.174*t,1.617,.229]],.017);
        k.box('rubber',black,t*.97,.807,.102,.597,.265,.058);
        k.box(dir>0?'headlamp':'stop',0xffffff,t*.97,.838,.136,.493,.116,.024);
      }
      k.box('rubber',0x363d3b,0,.068,.077,1.1,.324,.22);
    });
  }
}
export function railway(k,g){
  for(const side of [-1,1])for(let index=-8;index<=8;index++)stationside(k,g,side,index);
  rails(k);power(k);opposite(k,g);train(k,g);
}
