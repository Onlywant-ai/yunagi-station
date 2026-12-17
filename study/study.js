'use strict';
const $=id=>document.getElementById(id);
const video=$('tour'),start=$('start');
video.controls=false;start.hidden=false;
function play(){
  video.controls=true;start.hidden=true;
  video.play().catch(()=>{start.hidden=false});
}
start.addEventListener('click',play);
video.addEventListener('click',()=>{if(!video.controls)play()});
video.addEventListener('ended',()=>{
  video.currentTime=0;video.controls=false;start.hidden=false;
});
const demo=[
  {title:'그림자',sample:'shadeFloor',left:'직사광 그림자 끔',view:'01 역명판',
   finding:'긴 그림자로 통로의 깊이가 보인다',
   reason:'왼쪽 기둥 아래에서 시작해 바닥을 가로지르는 경계를 따라가 보세요. 바닥재는 같은데 그늘과 햇빛이 나뉘면서 기둥과 난간 사이의 거리가 읽힙니다.',
   region:'바닥의 명암 폭',field:'spread',
   meaning:'밝기 분포의 폭이 약 3.6배로 커졌습니다. 같은 영역의 평균 밝기는 134.07에서 96.58로 낮아졌습니다.',
   caution:'태양의 직접 조명에 적용한 정적 그림자만 바꿨습니다. 저장된 간접광과 반사는 그대로입니다.'},
  {title:'간접광',sample:'giPier',left:'균일한 주변광',view:'01 역명판',
   finding:'그늘에도 위치와 색이 있다',
   reason:'왼쪽 기둥 아래와 천장 보를 살펴보세요. 모든 방향에 같은 빛을 넣으면 가려진 면까지 뜹니다. 실제 배치에 따라 계산한 빛은 기둥 밑을 어둡고 따뜻하게 만듭니다.',
   region:'기둥 아래의 평균 밝기',field:'meanY',
   meaning:'같은 영역에서 빨강과 파랑의 평균값 차이는 12.9에서 22.9로 커졌습니다.',
   caution:'균일한 빛의 세기는 이 실습에서 정한 기준입니다. 밝기 차이에는 기준값 선택도 영향을 줍니다.'},
  {title:'재질',sample:'surfaceFloor',left:'표면 변화 끔',view:'07 점자블록',
   finding:'가까이에서 보이는 바닥의 결',
   reason:'노란 블록 왼쪽의 타일 줄눈과 얼룩, 승강장 문 아랫부분을 보세요. 잘게 갈라진 반사와 때가 밴 경계가 표면의 크기와 사용감을 알려 줍니다.',
   region:'바닥의 평균 색차',value:d=>d.rgbMAE.toFixed(2)+' / 255',
   meaning:'넓은 명암 폭은 41에서 42로 거의 같습니다. 차이는 표면의 작은 무늬와 반사에 집중됩니다.',
   caution:'질감 사진, 줄눈, 거칠기, 미세 요철과 마모를 함께 바꿨습니다. 점자 돌기의 형상은 두 화면 모두 같습니다.'},
  {title:'소품',sample:'propsShelf',left:'세부 부품 숨김',view:'02 자판기',
   finding:'익숙한 크기가 기준이 된다',
   reason:'진열대 세 줄의 가격표, 병뚜껑, 음료 캔을 살펴보세요. 손에 쥘 수 있는 물건의 크기를 알면 기계의 깊이와 카메라의 높이도 짐작할 수 있습니다.',
   region:'진열대에서 달라진 픽셀',value:d=>d.changedPercent.toFixed(1)+'%',
   meaning:'진열대 안에서는 변화가 크지만 자판기 시점 전체로 넓히면 약 24.5%입니다.',
   caution:'일부 부품과 이들이 만드는 그림자가 함께 바뀝니다. 간접광과 환경 반사는 완성본으로 고정했습니다.'},
  {title:'대기와 빛',sample:'lensCity',left:'대기·후처리 끔',view:'01 역명판',
   finding:'먼 건물은 덜 선명하게',
   reason:'오른쪽 전신주 뒤의 건물을 보세요. 멀리 있는 건물의 색과 명암이 하늘에 가까워지면서, 눈앞의 문과 전선이 먼저 보입니다.',
   region:'먼 건물 주변의 명암 폭',field:'spread',
   meaning:'바닥과 반대로 원경의 명암 폭이 줄어듭니다. 작은 전선까지 지워지면 효과가 지나친지 확인하세요.',
   caution:'대기, 접촉 음영, 빛 번짐, 주변부 감광, 입자를 함께 비교합니다. 기본 색 변환은 양쪽에 유지했습니다.'},
  {title:'열차 통과',sample:'trainSun',left:'열차가 가릴 때',right:'선로가 빌 때',view:'07 점자블록',
   finding:'열차가 지나가면 빛이 돌아온다',
   reason:'오른쪽의 차체가 가린 햇빛은 화면 왼쪽 보행로까지 닿지 못합니다. 열차가 사라지면 의자 아래의 가느다란 그림자부터 다시 보입니다.',
   region:'의자 앞 통로의 명암 폭',field:'spread',
   meaning:'같은 카메라에서 열차 위치가 달라질 때 통로의 모습이 얼마나 바뀌는지 보여 줍니다.',
   caution:'왼쪽은 14초, 오른쪽은 열차 진입 전 0초입니다. 움직이는 차체의 직사광 차단은 근사하며 간접광은 고정했습니다.'},
  {title:'렌더 방식',before:'hero',after:'cycles',left:'실시간 WebGL',right:'Blender Cycles',view:'01 역명판',
   finding:'같은 역, 다른 빛 계산',
   reason:'역명판 밑의 기둥, 나뭇잎 사이, 문 위의 반사와 먼 도시를 보세요. 웹은 미리 저장한 빛과 화면 효과로, Cycles는 카메라에서 광선을 추적하는 방식으로 그렸습니다.',
   region:'같은 형상과 카메라',value:()=> '실시간  ↔  오프라인',
   meaning:'왼쪽은 걸으면서 볼 수 있는 결과입니다. 오른쪽은 4K 렌더를 줄인 이미지입니다. 두 방식에서 어느 특징이 유지되는지 비교해 보세요.',
   caution:'셰이더, 대기, 색 변환과 해상도도 다릅니다. 렌더러 하나만 바꾼 통제 실험은 아닙니다.'},
  {title:'형태',before:'clay',after:'hero',left:'무채색 모형',view:'01 역명판',
   finding:'색을 빼도 통로가 보이는가',
   reason:'왼쪽 기둥과 오른쪽 문, 지붕 보, 바닥의 반복을 따라가 보세요. 멀어질수록 간격이 좁아지고 앞의 물체가 뒤를 가려 깊이가 생깁니다.',
   region:'형태를 읽는 세 가지 기준',value:()=> '간격 · 겹침 · 높이',
   meaning:'이 상태에서 시선이 막히면 장식을 더하기 전에 큰 물체와 카메라 위치부터 고칩니다.',
   caution:'재질, 발광, 조명과 화면 효과를 함께 단순화했습니다. 여러 요인이 바뀌므로 수치 비교에서 제외했습니다.'}
];
let selected=0,highlight=false;
const wipe=$('wipe');
function move(){
  $('frame').style.setProperty('--split',wipe.value+'%');
  wipe.setAttribute('aria-valuetext','왼쪽 '+Math.round(wipe.value)+'%, 오른쪽 '+Math.round(100-wipe.value)+'%');
}
wipe.addEventListener('input',move);
wipe.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();wipe.value=+wipe.value+(e.key==='ArrowLeft'?-2:2);move();
  }
});
function drawRegion(){
  const data=window.stationTests[demo[selected].sample];
  $('region').hidden=!data||!highlight;
  $('mark').hidden=!data;
  $('mark').textContent=highlight?'측정 영역 숨기기':'측정 영역 표시';
  $('mark').setAttribute('aria-pressed',String(highlight));
  if(data){
    const [x,y,r,b]=data.box;
    Object.assign($('region').style,{left:x/19.2+'%',top:y/10.8+'%',width:(r-x)/19.2+'%',height:(b-y)/10.8+'%'});
  }
}
$('mark').onclick=()=>{highlight=!highlight;drawRegion()};
function view(i){
  selected=i;
  const entry=demo[i], d=window.stationTests[entry.sample];
  for(const key of ['finding','reason','left','meaning','caution'])$(key).textContent=entry[key];
  $('viewName').textContent='시점 '+entry.view;
  $('right').textContent=entry.right||'완성본';
  $('where').textContent=entry.region;
  $('numbers').textContent=entry.value?entry.value(d):[d.before[entry.field],d.final[entry.field]].join('  →  ');
  $('variant').src='img/'+(entry.before||d.prior)+'.jpg';
  $('finished').src='img/'+(entry.after||d.after)+'.jpg';
  $('variant').alt=entry.view+' · '+entry.left;
  $('finished').alt=entry.view+' · '+$('right').textContent;
  [...$('topics').children].forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
  const modes=['shade','gi','surface','props','lens',null,null,'clay'];
  const link=$('try');
  link.href=entry.after==='cycles'?'https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi-4K.png':
    '../index.html#view='+parseInt(entry.view,10)+(modes[i]?'&compare='+modes[i]:'&at=14');
  link.textContent=entry.after==='cycles'?'Blender 4K 렌더 열기 ↗':
    modes[i]?'같은 시점에서 3D 비교하기 ↗':'열차가 지나가는 순간 보기 ↗';
  wipe.value=47;move();drawRegion();
}
demo.forEach(({title},i)=>{
  const b=document.createElement('button');b.textContent=title;
  b.onclick=()=>view(i);$('topics').appendChild(b);
});
view(0);
const elevation=$('elevation');
const buttons=[...document.querySelectorAll('[data-angle]')];
for(let i=0;i<6;i++){
  const x=115+82*i;
  $('ticks').insertAdjacentHTML('beforeend','<path d="M'+x+' 65V193" stroke="#d8e4dc" stroke-opacity=".17" stroke-dasharray="3 3"/><text x="'+x+'" y="209" text-anchor="middle" class="tick">'+i+'</text>');
}
function redraw(){
  const angle=+elevation.value, radians=angle*Math.PI/180;
  const meters=1/Math.tan(radians);
  const x=115+82*meters;
  const sx=115-82*Math.cos(radians),sy=105-82*Math.sin(radians);
  $('shadow').setAttribute('d','M115 187H'+x);
  $('ray').setAttribute('d','M'+sx+' '+sy+'L115 105L'+x+' 187');
  $('star').setAttribute('cx',sx);$('star').setAttribute('cy',sy);
  $('dot').setAttribute('cx',x);
  $('extent').setAttribute('x',(115+x)/2);
  $('extent').textContent=meters.toFixed(2)+' m';
  $('angle').textContent=angle.toFixed(2)+'°';
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.angle===angle)));
}
elevation.addEventListener('input',redraw);
for(const b of buttons)b.onclick=()=>{elevation.value=b.dataset.angle;redraw()};
redraw();
