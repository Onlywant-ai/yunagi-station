import {seed,TAU,PI} from './spec.js';

const ink='#1a2b34',sea='#007d78',teal='#005159',paper='#fffcf1',sun='#ed7339',night='#131e23';
export const jp='"Yu Gothic","Noto Sans JP","Hiragino Kaku Gothic ProN","Malgun Gothic",sans-serif';
const latin='"Arial","Helvetica",sans-serif';
export function art(w,h,draw){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const g=canvas.getContext('2d');
  const rect=(c,x,y,w,h,r=0)=>{
    g.fillStyle=c;
    if(!r)g.fillRect(x,y,w,h);
    else {g.beginPath();g.roundRect(x,y,w,h,r);g.fill();}
  };
  const dot=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  const tx=(s,x,y,size,c=ink,weight=700,align='center',font=jp,max=w)=>{
    g.fillStyle=c;g.font=`${weight} ${size}px ${font}`;g.textAlign=align;g.textBaseline='middle';
    g.fillText(s,x,y,max);
  };
  const path=(color,pts,stroke=0)=>{
    g.beginPath(); for(const [x,y] of pts)g.lineTo(x,y);
    if(stroke){g.lineWidth=stroke;g.strokeStyle=color;g.stroke();}
    else{g.fillStyle=color;g.closePath();g.fill();}
  };
  const gradient=(a,b,height=h)=>{const q=g.createLinearGradient(0,0,0,height);q.addColorStop(0,a);q.addColorStop(1,b);return q;};
  draw({g,rect,dot,tx,path,gradient,w,h});
  return canvas;
}
function stationPanel(rev){
  return art(1728,576,({g,rect,dot,tx,path,gradient,w,h})=>{
    rect(gradient('#edf2f1','#fffcf2'),0,0,w,h);
    rect(sea,82,72,186,186,47);rect(paper,99,89,152,152,31);
    tx('N',175,130,57,sea,900,'center',latin);
    tx('07',175,196,83,ink,800,'center',latin);
    tx('夕　凪',864,144,183,ink,700);
    tx('ゆ う な ぎ',864,268,48,ink,600);
    dot(sun,1538,143,56);
    for(let i=0;i<3;i++){
      const off=i*19;
      path(teal,[[1430,170+off],[1485,154+off],[1540,170+off],[1595,154+off],[1650,170+off],[1650,182+off],[1595,166+off],[1540,182+off],[1485,166+off],[1430,182+off]]);
    }
    tx('凪浜電鉄',1541,254,38,teal,700);
    g.save();if(rev){g.translate(w,0);g.scale(-1,1);}
    path(sea,[[0,323],[1594,323],[1594,301],[1708,366],[1594,430],[1594,406],[0,406]]);
    rect(sun,774,323,184,83);rect(paper,806,353,120,20,6);
    g.restore();
    tx('Yūnagi',864,491,104,ink,700,'center',latin);
    const neighbor=(left,code,ja,en)=>{
      const x=left?104:1624, label=left?188:1540, alignment=left?'left':'right';
      rect(sea,x-57,435,114,106,24);rect(paper,x-47,445,94,86,16);
      tx(code,x,490,47,ink,800,'center',latin);
      tx(ja,label,462,49,ink,700,alignment);
      tx(en,label,521,46,ink,600,alignment,latin);
    };
    neighbor(!rev,'06','浦　風','Urakaze');neighbor(rev,'08','白　浜','Shirahama');
    const edge=g.createLinearGradient(0,0,w,0);
    edge.addColorStop(0,'#161d2740');edge.addColorStop(.04,'#1d243004');edge.addColorStop(.96,'#1d243004');edge.addColorStop(1,'#161d2740');
    rect(edge,0,0,w,h);
  });
}
function departure(left){
  return art(1680,484,({g,rect,tx,dot,w,h})=>{
    rect('#171b1d',0,0,w,h);rect('#2a3032',6,6,w-12,h-12);
    rect(sea,26,16,115,102,2);tx(left?'1':'2',84,72,86,paper,800,'center',latin);
    tx('凪浜線',171,69,53,paper,700,'left');tx(left?'浦風・中央方面':'白浜・海岸通り方面',418,69,44,paper,600,'left');
    tx('Train departures',1625,71,42,paper,500,'right',latin);
    for(let i=0;i<2;i++){
      const y=137+i*160;
      rect('#0a1010',26,y,1628,148,5);
      const b=left?['17:51','17:58']:['17:48','17:54'];
      tx(i?'快 速':'普 通',197,y+77,86,i?'#ff6338':'#ffb444');
      tx(b[i],540,y+80,96,'#ffb442',700,'center','Consolas,monospace');
      tx(left?(i?'中　央':'浦　風'):(i?'海 岸 通 り':'白　浜'),1010,y+79,91,'#ffb442');
      tx(i?'8 両':'6 両',1475,y+80,74,'#80ea88');
      for(let j=32;j<1656;j+=8)rect('#0d120f9c',j,y,2,148);
      for(let j=0;j<148;j+=8)rect('#0d120f88',26,y+j,1628,2);
    }
  });
}
function exitSign(){
  return art(1140,276,({g,rect,path,tx})=>{
    rect('#ffcc25',0,0,1140,276);rect('#121416',19,18,244,240,12);
    path('#ffce37',[[117,51],[165,51],[165,139],[209,97],[234,129],[141,222],[47,129],[77,97],[117,139]]);
    tx('出　口',470,107,112,'#131713',800);tx('改 札 口',811,91,56);
    tx('Exit',468,218,66,ink,800,'center',latin);tx('Ticket gates',810,177,40,ink,600,'center',latin);
    rect(ink,967,69,133,137,10);
    path(paper,[[987,182],[1015,182],[1015,151],[1044,151],[1044,120],[1076,120],[1076,90]],12);
  });
}
function clockFace(){
  return art(512,512,({g,dot,path,tx})=>{
    dot('#def0d6',256,256,254);dot('#f5f4ce',256,256,239);
    for(let i=0;i<60;i++){
      g.save();g.translate(256,256);g.rotate(i*PI/30);
      path(ink,[[0,-231],[0,i%5?-214:-195]],i%5?5:13);g.restore();
    }
    for(let i=1;i<=12;i++)tx(i,256+162*Math.sin(i*PI/6),259-162*Math.cos(i*PI/6),42,ink,700,'center',latin);
    tx('NAGIHAMA',256,190,17,teal,700,'center',latin);
    for(const [r,l,s,c] of [[5.75*PI/6,120,20,ink],[45*PI/30,192,13,ink],[18*PI/30,204,5,'#d44321']]){
      g.save();g.translate(256,256);g.rotate(r);path(c,[[0,39],[0,-l]],s);g.restore();
    }
    dot(ink,256,256,18);dot(sun,256,256,9);
  });
}
function travel(print){
  return art(768,1080,({g,rect,path,tx,dot,gradient})=>{
    rect(gradient(print?'#142947':'#12658a',print?'#ec7852':'#f0daba',790),0,0,768,1080);
    dot(print?'#f9b73b':'#ffedd2',print?405:534,365,149);
    rect(print?'#143855':'#367882',0,538,768,542);
    const rnd=seed(849);
    for(let i=0;i<600;i++){
      const y=rnd()*541;
      rect(i%3?'#f6e1ad48':'#fffac65c',rnd()*768,540+y,2+rnd()*54,1+rnd()*3);
    }
    for(let i=0;i<135;i++){
      const y=rnd()*395;rect('#ffec9980',(print?405:517)+(.5-rnd())*(y*.39+100),540+y,18+rnd()*52,1+rnd()*6);
    }
    const hills=[[0,470],[88,511],[149,476],[230,513],[330,504],[481,554],[688,438],[741,418],[768,408],[768,592],[0,592]];
    path(print?'#413b4c':'#5d8895',hills);
    path('#112c3b',[[0,346],[79,399],[146,521],[211,544],[268,623],[335,637],[378,687],[0,732]]);
    path('#082330',[[768,503],[615,544],[584,577],[551,611],[625,654],[768,669]]);
    for(const [x,y,s] of [[436,450,1],[553,419,.7],[342,405,.65]]){
      g.save();g.translate(x,y);g.scale(s,s);path(paper,[[-43,-15],[-15,-12],[0,0],[12,-18],[38,-25],[15,-12],[0,7],[-18,-6]]);g.restore();
    }
    tx(print?'海と、暮らす。':'夏 の 白 浜',384,122,83,paper,700);
    tx(print?'LIFE   BY   THE   SEA':'S H I R A H A M A    /    2 0 2 6',387,228,30,paper,500,'center',latin);
    rect(paper,0,948,768,132);
    tx(print?'夕凪海岸   14 min.':'休日おでかけきっぷ',52,1008,42,ink,700,'left');
    tx('凪浜電鉄',725,1008,38,sea,800,'right');
  });
}
function coffee(){
  return art(640,1080,({g,rect,path,tx,dot,gradient})=>{
    rect(gradient('#641428','#e73e24',880),0,0,640,1080);
    dot('#ffa655',331,437,245);
    for(let j=0;j<7;j++)rect('#ca371d',22,516+j*29,605,6+j*3);
    g.save();g.translate(333,526);g.rotate(-.215);
    const grad=g.createLinearGradient(-148,0,148,0);
    ['#121b20','#42444a','#15191a','#252c31','#090c0e'].forEach((c,i)=>grad.addColorStop(i/4,c));
    rect(grad,-148,-242,296,489,46);
    for(const y of [-248,228])rect('#b9b4a7',-135,y,270,20,10);
    tx('港',0,-123,95,'#efd09c',800);
    tx('MINATO',0,-35,53,'#ffe6aa',900,'center',latin);
    tx('BLACK',0,36,73,'#f0eaeb',900,'center',latin);
    tx('深 煎 り 珈 琲',0,145,28,'#ebc49e',600);
    g.restore();
    tx('今日の、ひと息。',320,93,50,paper,600);
    rect('#141c1f',0,933,640,147);tx('MINATO  COFFEE',320,1011,52,paper,900,'center',latin);
  });
}
function mapPanel(){
  return art(1320,850,({rect,tx,dot,path})=>{
    rect('#e2e2db',0,0,1320,850);rect(teal,0,0,1320,121);
    tx('路線図',52,64,60,paper,700,'left');tx('Railway network',1265,64,46,paper,600,'right',latin);
    for(const [x,y,w,h] of [[62,171,1170,316],[60,538,600,244],[690,538,546,244]])rect('#faf8f0',x,y,w,h);
    const names=['中央','朝日町','漁港','海田','桜橋','浦風','夕凪','白浜','汐入','松原','海岸通り'];
    path(sea,[[96,351],[1197,351]],24);
    path('#d76b3d',[[167,434],[286,434],[401,351],[543,351],[663,234],[806,234]],13);
    path('#6189b1',[[926,429],[926,288],[1048,202],[1140,202]],12);
    names.forEach((label,i)=>{
      const x=110+i*107;dot(i===6?sun:teal,x,351,i===6?26:16);dot(paper,x,351,9);
      tx(label,x,i%2?405:291,24,ink,700,'center',jp,100);
    });
    tx('現在地',751,422,28,sun);
    for(let i=0;i<2;i++){
      const x=92+i*628;
      tx(i?'白浜方面':'浦風方面',x,580,31,ink,700,'left');
      for(let j=0;j<8;j++)rect(j%2?'#604f3f90':'#a29990',x,618+j*18,456+(j%3)*25,4);
    }
  });
}
function wornMark(){
  return art(768,216,({rect,tx,path,g})=>{
    rect('#fcf4e4',0,0,768,216,17);rect('#b74e2e',9,9,750,198,14);
    tx('乗 車 口',384,84,84,'#fff6db');tx('BOARDING',384,164,39,'#fff6db',600,'center',latin);
    for(const x of [94,674])path(paper,[[x,45],[x+55,110],[x+23,110],[x+23,162],[x-23,162],[x-23,110],[x-55,110]]);
    const rnd=seed(364);g.globalCompositeOperation='destination-out';
    for(let i=0;i<5900;i++)rect('#090905a0',rnd()*768,rnd()*216,rnd()**4*10,rnd()*3);
  });
}
export function graphics(mat){
  const make=(name,w,h,draw,b=0,alpha=false)=>mat.print(name,art(w,h,draw),b,alpha);
  const graph={};
  graph.station=[false,true].map((v,i)=>mat.print('Yunagi '+i,stationPanel(v),.78));
  graph.depart=[true,false].map((v,i)=>mat.print('Timetable '+i,departure(v),1.28));
  graph.exit=mat.print('Exit',exitSign(),.58);
  graph.clock=mat.print('Clock',clockFace(),.42,true);
  graph.ad=[0,1].map(v=>mat.print('Seaside poster '+v,travel(v),.09));
  graph.coffee=mat.print('Minato coffee',coffee(),.13);
  graph.map=mat.print('Network',mapPanel(),.16);
  graph.paint=mat.print('Floor marking',wornMark(),0,true);
  graph.post=make('Vertical plate',256,1100,({rect,tx})=>{
    rect(paper,0,0,256,1100);rect(sea,0,0,256,207);
    tx('N',128,53,58,paper,700,'center',latin);tx('07',128,139,95,paper,800,'center',latin);
    [...'ゆうなぎ'].forEach((s,i)=>tx(s,128,310+i*172,137));
    rect(sea,0,942,256,158);tx('夕凪',128,1024,74,paper);
  },.08);
  graph.alert=make('Emergency',400,470,({rect,tx,dot})=>{
    rect('#ba1e17',0,0,400,470);rect(paper,14,14,372,442);rect('#bd231e',26,26,348,141);
    tx('S O S',200,96,90,paper,900);tx('非常停止',200,226,65,'#b5151b');tx('ボタン',200,316,61,'#b5151b');tx('Emergency',200,398,42,ink,700,'center',latin);
  });
  graph.stripe=make('Hazard stripes',640,120,({rect,path})=>{
    rect('#f4ead4',0,0,640,120);
    for(let i=-110;i<640;i+=128)path('#b84934',[[i,120],[i+78,0],[i+139,0],[i+61,120]]);
  });
  graph.gateNo=Array.from({length:8},(_,j)=>make('Gate '+j,640,148,({rect,tx})=>{
    rect('#f4f1da',0,0,640,148);rect('#bec7bf',0,0,6,148);
    tx((j>>2)+3,80,78,118,ink,800,'center',latin);tx('号車',200,82,48);
    tx(j%4+1,330,78,118,ink,800,'center',latin);tx('番ドア',495,82,46);
    rect(sea,0,132,640,16);
  }));
  graph.platform=[1,2].map(i=>make('Track '+i,896,300,({rect,tx})=>{
    rect(paper,0,0,896,300);rect('#1b2e3e',0,0,284,300);
    tx(i,141,163,253,paper,800,'center',latin);rect(sea,284,0,612,43);
    tx(i===1?'浦風・中央方面':'白浜・海岸通り方面',590,131,56,ink,700,'center',jp,564);
    tx(i===1?'for Urakaze & Chūō':'for Shirahama & Kaigan-dōri',590,221,36,ink,700,'center',latin,554);
  },.58));
  graph.recycle=make('Recycling',500,525,({rect,tx})=>{
    rect(paper,0,0,500,525);rect('#216c58',13,13,474,499);
    tx('リサイクル',250,87,60,paper);tx('♻',250,259,221,paper,500,'center','"Segoe UI Symbol",sans-serif');
    tx('缶 ・ びん',250,418,64,paper);tx('CANS   /   GLASS',250,476,26,paper,600,'center',latin);
  });
  graph.dest=make('Express',970,187,({rect,tx})=>{
    rect('#101a18',0,0,970,187);rect('#bf3222',17,13,283,161);tx('快 速',158,96,92,paper);tx('海岸通り',632,95,110,'#ffe4ac');
  },1.12);
  graph.logo=make('Rail mark',620,180,({rect,tx,dot,path})=>{
    dot(sun,80,67,40);
    for(let i=0;i<3;i++)path(teal,[[8,85+i*19],[80,71+i*19],[152,85+i*19]],12);
    tx('凪 浜 電 鉄',395,71,71,teal);tx('NAGIHAMA RAILWAY',394,140,33,teal,700,'center',latin);
  },0,true);
  return graph;
}
