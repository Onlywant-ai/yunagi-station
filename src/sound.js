import {seed,TAU,carLength,carCount} from './spec.js';

// Generate a short stereo loop locally. This is a designed soundscape, with no sampled station recording.
export function soundscape(rate=48000,seconds=35){
  const count=Math.round(rate*seconds);
  const stereo=[new Float32Array(count),new Float32Array(count)];
  const noise=seed(2387);
  const sin=Math.sin;
  const clamp=v=>Math.min(1,Math.max(0,v));
  const fall=(t,tau)=>Math.exp(-Math.max(0,t)/tau);
  for(let ch=0;ch<2;ch++){
    const data=stereo[ch];
    let lo=0,mid=0,slow=0,wind=0;
    const L=carLength*carCount;
    const s=ch===0?-1:1;
    const axlePositions=[];
    for(let i=0;i<carCount;i++)for(const bogie of [3.23,15.97])for(const wheel of [-.94,.94])
      axlePositions.push((130+4.52+carLength*i+bogie+wheel)/14.25);
    const leftEnd=(130+4.52)/14.25;
    for(let i=0;i<count;i++){
      const t=i/rate;
      const n=noise()*2-1;
      mid+=.19*(n-mid);lo+=.028*(n-lo);slow+=.0067*(n-slow);
      wind+=.017*(mid-wind);
      const pos=(t-leftEnd)*14.25;
      const nearest=Math.max(-pos,pos-L,0);
      const body=1/Math.sqrt(1+(nearest/14)**2);
      const leading=1/Math.sqrt(1+(pos/6.8)**2);
      const following=1/Math.sqrt(1+((pos-L)/7.4)**2);
      const wheelPhase=(pos/carLength);
      const pulse=sin(TAU*wheelPhase);
      const gain=body*(1+.069*pulse)*(.88+s*.18);
      const passing=.051*(leading+following);
      // Keep wheel rumble below the bell. No sustained broadband air layer.
      const rush=.24*slow+.032*lo;
      const local=(.83+.17*sin(t*1.29+s*.32));
      const base=wind*.025*local+.012*slow;
      const drone=.0027*sin(TAU*(100*t+.058*sin(1.3*t)))+.0013*sin(TAU*199.41*t)+.0005*sin(TAU*313.32*t);
      const phase=TAU*(t*78.8+.64*sin(wheelPhase*TAU)+.46*sin(t*1.03));
      const motor=.022*sin(phase)+.008*sin(phase*2.019)+.0038*sin(phase*4.394)+.00093*sin(phase*8.8);
      const flange=.0013*sin(TAU*(612*t+.48*sin(t*3.013)+.003*s))*(leading+following);
      const wash=gain*(rush+motor)+passing*(.012*mid+.15*lo);
      data[i]=(base+drone+wash+flange)*clamp(t/.45)*clamp((seconds-t)/.6);
    }
    for(const when of axlePositions){
      const stereoDelay=ch===0?.003:.0007;
      const start=(when+stereoDelay)*rate|0;
      for(let i=start;i<Math.min(count,start+rate*.32);i++){
        const t=(i-start)/rate;
        const n=noise()*2-1;
        const clack=.064*sin(TAU*t*146)*fall(t,.064)+.028*sin(TAU*t*361)*fall(t,.034)+n*.003*fall(t,.011);
        data[i]+=clack*clamp(480*t)*(.94+s*.125);
      }
    }
    // Original bell phrase from the far platform. Attack and inharmonic partials fade separately.
    for(const [at,f] of [[2.34,659.255],[2.782,830.61],[3.225,987.77],[3.661,1244.5],[4.49,987.77],[5.321,739.989],[5.759,830.61],[6.36,659.255]]){
      for(let echo=0;echo<3;echo++){
        const st=((at+echo*.127+ch*.0047)*rate)|0;
        for(let i=st;i<Math.min(count,st+rate*2.5);i++){
          const t=(i-st)/rate;
          const sound=sin(TAU*t*f)*fall(t,.517)+.52*sin(TAU*t*f*2.016)*fall(t,.226)+.147*sin(TAU*t*f*3.432)*fall(t,.13);
          data[i]+=sound*clamp(t*102)*(.024-.006*s)*Math.pow(.3,echo);
        }
      }
    }
    for(const at of [1.05,1.239,19.76,20.034,22.182,25.749,25.943,27.2,30.7,32.5]){
      const st=(at*rate)|0;
      const duration=.108+.051*sin(at*4);
      for(let i=st;i<Math.min(count,st+duration*rate);i++){
        const t=(i-st)/rate;
        data[i]+=.0034*sin(TAU*(2764*t-3376*t*t+.38*sin(t*173)))*sin(Math.PI*t/duration)**2;
      }
    }
    for(let i=0;i<count;i++)data[i]=.859*Math.tanh(1.317*data[i]);
  }
  return stereo;
}
export function playback(){
  let context,buffer,source,output;
  let enabled=false,paused=false;
  const sync=t=>{
    if(source){source.stop();source.disconnect();source=null;}
    if(!enabled||paused)return;
    source=context.createBufferSource();
    source.buffer=buffer;source.loop=true;
    source.connect(output);source.start(0,t%35);
  };
  return {
    get enabled(){return enabled;},
    async toggle(t){
      if(!context){
        context=new AudioContext();
        output=context.createGain();output.gain.value=.66;output.connect(context.destination);
        const rate=24000;
        buffer=context.createBuffer(2,rate*35,rate);
        const wave=soundscape(rate);
        for(let i=0;i<2;i++)buffer.copyToChannel(wave[i],i);
      }
      await context.resume();
      enabled=!enabled;sync(t);
      return enabled;
    },
    pause(on,t){paused=on;sync(t);},sync
  };
}
