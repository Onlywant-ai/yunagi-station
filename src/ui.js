import {views,eyeHeight} from './spec.js';
import {duration,tourAt,collision,preset} from './tour.js';
import {lessons} from './lessons.js';
import {playback} from './sound.js';

const el=id=>document.getElementById(id);
const icon=(id,name)=>el(id).querySelector('use').setAttribute('href','#'+name);
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));

export function interfaceFor({canvas,resize,renderView,obstacles}){
  const hud=el('hud'),before=el('before'),guide=el('guide'),menu=el('places');
  const audio=playback();
  let pose=preset(0,innerWidth/innerHeight),selected=0,t=0,touring=false,compare=false,lesson=0,split=50;
  let last=performance.now(),drag=null,dirty=true,bob=0,manual=false;
  const held=new Set(),stick={x:0,y:0};
  const keys=['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyC','ShiftLeft','ShiftRight'];
  function pressState(node,on){node.setAttribute('aria-pressed',String(on))}
  function showControls(on){
    if(compare)return;
    hud.hidden=!on;el('restore').hidden=on;
    if(!on)toggleMenu(false);
  }
  function toggleMenu(open){
    menu.hidden=!open;el('vantage').setAttribute('aria-expanded',String(open));
  }
  function clearKeys(){
    held.clear();drag=null;
    stick.x=stick.y=0;el('joystick').firstElementChild.style.transform='';
  }
  function updateSelect(){
    el('vantage').querySelector('span').textContent=selected<0?'자유 시점':views[selected].name;
    Array.from(menu.children).forEach((b,i)=>pressState(b,i===selected));
  }
  function setTour(on){
    if(on&&compare)endComparison();
    touring=on;
    clearKeys();toggleMenu(false);manual=false;
    el('tourTrack').hidden=!on;
    pressState(el('walk'),on);
    el('walk').querySelector('span').textContent=on?'산책 중지':'자동 산책';
    icon('walk',on?'pause':'play');
    if(on){t=0;audio.sync(t);pose=tourAt(0,innerWidth/innerHeight);selected=-1;updateSelect();}
    dirty=true;
  }
  function free(walking=false){
    if(touring)setTour(false);
    if(selected!==-1){selected=-1;updateSelect()}
    if(walking)manual=true;dirty=true;
  }
  function choose(i){
    if(touring)setTour(false);
    clearKeys();manual=false;
    selected=(i+views.length)%views.length;
    pose=preset(selected,innerWidth/innerHeight);
    if(selected===3)t=compare?9.047:8.21;
    else if(!compare||selected===0)t=0;
    updateSelect();toggleMenu(false);
    if(compare)refreshComparison();else audio.sync(t);
    dirty=true;
  }
  function previous(){choose(selected<=0?views.length-1:selected-1)}
  function next(){choose(selected+1)}
  views.forEach(({name},i)=>{
    const b=document.createElement('button');
    b.innerHTML='<span>0'+(i+1)+'</span>'+name;
    b.onclick=()=>choose(i);menu.appendChild(b);
  });
  function range(x){
    split=clamp(x,0,100);
    document.documentElement.style.setProperty('--split',split+'%');
    el('divider').setAttribute('aria-valuenow',Math.round(split));
  }
  function refreshComparison(){
    const entry=lessons[lesson];
    const left=before.getContext('2d',{alpha:false});
    before.width=canvas.width;before.height=canvas.height;
    renderView(pose,t,entry.key);
    left.drawImage(canvas,0,0);
    renderView(pose,t,'final');
    el('leftLabel').textContent=entry.left;
    el('explanation').querySelector('strong').textContent=entry.title;
    el('explanation').querySelector('p').textContent=entry.body;
    Array.from(el('tabs').children).forEach((b,i)=>pressState(b,i===lesson));
  }
  function startComparison(){
    if(touring)setTour(false);
    showControls(true);compare=true;
    toggleMenu(false);clearKeys();
    audio.pause(true,t);range(50);
    document.body.classList.add('comparing');
    el('learn').hidden=false;before.hidden=false;
    refreshComparison();
  }
  function endComparison(){
    compare=false;el('learn').hidden=true;
    before.hidden=true;toggleMenu(false);
    document.body.classList.remove('comparing');
    clearKeys();audio.pause(document.hidden,t);dirty=true;
  }
  lessons.forEach((v,i)=>{
    const b=document.createElement('button');b.textContent=v.name;
    b.onclick=()=>{lesson=i;refreshComparison()};
    el('tabs').appendChild(b);
  });
  const onPointerDown=e=>{
    if(e.button!==0||drag)return;
    toggleMenu(false);
    if(compare)range(100*e.clientX/innerWidth);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,target:e.currentTarget};
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(compare){range(100*e.clientX/innerWidth);return;}
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!dx&&!dy)return;
    const scale=(e.pointerType==='touch'?.0045:.0033)*pose.fov/57;
    pose.yaw-=dx*scale;pose.pitch=clamp(pose.pitch-dy*scale,-1.39,1.38);
    drag.x=e.clientX;drag.y=e.clientY;
    if(touring){
      const prev=drag;setTour(false);drag=prev;
    }
    free();
  };
  for(const target of [canvas,el('divider')]){
    target.addEventListener('pointerdown',onPointerDown);
    target.addEventListener('pointermove',onPointerMove);
    for(const type of ['pointercancel','pointerup','lostpointercapture'])
      target.addEventListener(type,e=>{if(drag?.id===e.pointerId)drag=null});
  }
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    if(compare)return;
    free();pose.fov=clamp(pose.fov+e.deltaY*.027,34,77);
  },{passive:false});
  const joy=el('joystick');
  let stickId;
  function stickTo(e){
    if(e.pointerId!==stickId)return;
    const box=joy.getBoundingClientRect();
    const x=e.clientX-box.x-box.width*.5,y=e.clientY-box.y-box.height*.5;
    const r=Math.max(Math.hypot(x,y),34);
    stick.x=x/r;stick.y=y/r;
    joy.firstElementChild.style.transform='translate('+stick.x*31+'px,'+stick.y*31+'px)';
  }
  joy.onpointerdown=e=>{free(true);stickId=e.pointerId;joy.setPointerCapture(stickId);stickTo(e)};
  joy.onpointermove=stickTo;
  joy.onlostpointercapture=()=>{stickId=null;stick.x=stick.y=0;joy.firstElementChild.style.transform=''};
  function hideGuide(){guide.close();}
  function showGuide(){
    if(compare)return;
    clearKeys();toggleMenu(false);guide.showModal();audio.pause(true,t);
  }
  guide.onclose=()=>{audio.pause(document.hidden||compare,t);last=performance.now()};
  guide.addEventListener('click',e=>{if(e.target===guide){
    const rect=guide.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)hideGuide();
  }});
  async function toggleAudio(){
    const sound=el('sound');
    if(sound.disabled)return;
    sound.disabled=true;
    try{
      const enabled=await audio.toggle(t);pressState(sound,enabled);
      const label=enabled?'소리 끄기':'소리 켜기';
      sound.setAttribute('aria-label',label);sound.title=label+' (M)';
      icon('sound',enabled?'volume':'mute');
    }catch{sound.title='오디오를 사용할 수 없습니다.'}
    finally{sound.disabled=false}
  }
  function fullscreen(){
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    else if(document.fullscreenEnabled)document.documentElement.requestFullscreen().catch(()=>{});
  }
  el('walk').onclick=()=>setTour(!touring);
  el('contrast').onclick=startComparison;
  el('dismiss').onclick=endComparison;
  el('prev').onclick=previous;el('nextView').onclick=next;
  el('vantage').onclick=()=>toggleMenu(menu.hidden);
  el('sound').onclick=toggleAudio;el('hide').onclick=()=>showControls(false);
  el('restore').onclick=()=>showControls(true);
  el('expand').disabled=!document.fullscreenEnabled;el('expand').onclick=fullscreen;
  el('info').onclick=showGuide;
  el('goBack').onclick=el('closeInfo').onclick=hideGuide;
  // A recent drag can suppress the next synthesized mouse click on touch
  // devices. Dispatch a stationary button tap once, leaving scrolling intact.
  let tap=null;
  document.addEventListener('touchstart',e=>{
    const button=e.target.closest('button');
    tap=button&&e.touches.length===1?{button,point:e.touches[0]}:null;
  },{passive:true});
  document.addEventListener('touchcancel',()=>{tap=null},{passive:true});
  document.addEventListener('touchmove',e=>{
    if(!tap)return;
    const p=e.touches[0];
    if(Math.hypot(p.clientX-tap.point.clientX,p.clientY-tap.point.clientY)>10)tap=null;
  },{passive:true});
  document.addEventListener('touchend',e=>{
    const b=tap?.button,pt=e.changedTouches[0];
    tap=null;
    if(b&&e.cancelable&&pt&&b.contains(document.elementFromPoint(pt.clientX,pt.clientY))){
      e.preventDefault();b.click();
    }
  },{passive:false});
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.sceneSelect'))toggleMenu(false);
  });
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||guide.open)return;
    if(e.code==='Escape'){
      if(!menu.hidden)toggleMenu(false);
      else if(compare)endComparison();
      else if(touring)setTour(false);
      else showControls(true);
      return;
    }
    if(e.code==='Space'&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
    if(compare&&['ArrowRight','ArrowLeft','Home','End'].includes(e.code)){
      e.preventDefault();
      range(e.code==='Home'?0:e.code==='End'?100:split+(e.code==='ArrowLeft'?-2:2));return;
    }
    if(!compare&&keys.includes(e.code)){
      if(e.code==='ShiftLeft'||e.code==='ShiftRight'){held.add(e.code);return}
      free(!e.code.startsWith('Arrow'));held.add(e.code);e.preventDefault();return;
    }
    if(e.repeat)return;
    if(/^Digit[1-7]$/.test(e.code)){choose(+e.code.at(-1)-1);return;}
    switch(e.code){
      case 'KeyH':showControls(hud.hidden);break;
      case 'KeyB':compare?endComparison():startComparison();break;
      case 'KeyR':choose(0);break;
      case 'Space':e.preventDefault();setTour(!touring);break;
      case 'KeyF':fullscreen();break;
      case 'KeyM':toggleAudio();break;
      case 'Slash':showGuide();break;
    }
  });
  window.addEventListener('keyup',e=>held.delete(e.code));
  window.addEventListener('blur',clearKeys);
  window.addEventListener('resize',()=>{resize();if(selected>=0)pose=preset(selected,innerWidth/innerHeight);if(compare)refreshComparison();dirty=true});
  document.addEventListener('visibilitychange',()=>{
    last=performance.now();audio.pause(guide.open||document.hidden||compare,t);
  });
  function walk(dt){
    const key=c=>+held.has(c);
    const turn=(key('ArrowLeft')-key('ArrowRight'))*dt*1.31;
    const tilt=(key('ArrowUp')-key('ArrowDown'))*dt*1.09;
    pose.yaw+=turn;pose.pitch=clamp(pose.pitch+tilt,-1.39,1.38);
    const side=key('KeyD')-key('KeyA')+stick.x;
    const forward=key('KeyW')-key('KeyS')-stick.y;
    const speed=key('KeyC')?.853:(key('ShiftLeft')||key('ShiftRight'))?3.74:1.747;
    const step=dt*speed/Math.max(1,Math.hypot(forward,side));
    const x=pose.x,z=pose.z;
    pose.x+=step*(Math.cos(pose.yaw)*side-Math.sin(pose.yaw)*forward);
    pose.z-=step*(Math.sin(pose.yaw)*side+Math.cos(pose.yaw)*forward);
    collision(pose,obstacles);
    const dist=Math.hypot(x-pose.x,z-pose.z);
    bob+=dist*5.6;
    const target=!manual?pose.y:key('KeyC')?.974:eyeHeight;
    const dy=(target+Math.sin(bob*2)*Math.min(.014,dist*.7)-pose.y)*(1-Math.exp(-dt*11));
    pose.y+=dy;
    return !!(dist>.0001||Math.abs(dy)>.00001||turn||tilt);
  }
  function animate(now){
    requestAnimationFrame(animate);
    const elapsed=(now-last)/1000;
    // At 144 Hz, two refresh intervals are 13.89 ms. Let both through as a pair.
    if(elapsed<.012&&!dirty)return;
    last=now;
    if(guide.open||document.hidden||compare)return;
    const dt=clamp(elapsed,0,.09);
    t=(t+elapsed)%35;
    if(touring){
      if(t>=duration){setTour(false);choose(0)}
      else{pose=tourAt(t,innerWidth/innerHeight);el('tourTrack').firstElementChild.style.width=100*t/duration+'%'}
    }
    const changed=(manual||held.size>0)&&walk(dt);
    // With a fixed sun and no nearby train, a stationary view can retain its last frame.
    if(changed||dirty||touring||t<.2||t>2.2&&t<23.5){
      renderView(pose,t);dirty=false;
    }
  }
  hud.hidden=false;updateSelect();
  // Study links can open a chosen station view and experiment, including offline.
  const bookmark=new URLSearchParams(location.hash.substring(1));
  const number=Number(bookmark.get('view'));
  if(Number.isInteger(number)&&number>0&&number<=views.length)choose(number-1);
  if(bookmark.get('at')==='14')t=14;
  const entry=lessons.findIndex(l=>l.key===bookmark.get('compare'));
  if(entry!==-1){lesson=entry;startComparison()}
  requestAnimationFrame(animate);
  return {choose,startComparison,endComparison,setTour,range,
    state:()=>({pose:{...pose},selected,t,touring,compare,lesson,split,menu:!menu.hidden,muted:!audio.enabled})};
}
