import {StepCadenceV178} from './storm-motion-v178.mjs';
const urls=Array.from({length:4},(_,i)=>new URL('../assets/audio/cc0/footstep-'+(i+1)+'.ogg',import.meta.url).href);
export class CinematicStepsV178{
 constructor(ctx){this.ctx=ctx;this.cadence=new StepCadenceV178();this.buffers=[];this.active=new Set();this.log=[];this.closed=false;
 this.ready=ctx?Promise.all(urls.map(async url=>{const r=await fetch(url,{mode:'same-origin',cache:'force-cache'});if(!r.ok)throw Error('Local footstep '+r.status);return ctx.decodeAudioData(await r.arrayBuffer());})).then(b=>{if(!this.closed)this.buffers=b;return true;}).catch(e=>{this.error=String(e);return false;}):Promise.resolve(false);}
 update(pose,{scrubbing=false,inside=false}={}){const e=this.cadence.update({distance:pose.stepDistance,speed:pose.walkSpeed,walking:pose.isWalking,inside,scrubbing,contacts:pose.stepContactsV200??null});
  if(!e||this.closed||this.ctx?.state!=='running'||!this.buffers[e.index])return;
  const source=this.ctx.createBufferSource(),gain=this.ctx.createGain(),filter=this.ctx.createBiquadFilter();source.buffer=this.buffers[e.index];source.playbackRate.value=e.rate;
  filter.type='lowpass';filter.frequency.value=inside?3100:1850;gain.gain.value=e.gain*(inside?1:.87);
  source.connect(filter);filter.connect(gain);gain.connect(this.ctx.destination);this.active.add(source);
  source.onended=()=>{this.active.delete(source);source.disconnect();filter.disconnect();gain.disconnect();};source.start();
  this.log.push({...e,cue:pose.cue,speed:pose.walkSpeed});if(this.log.length>100)this.log.shift();
 }
 destroy(){this.closed=true;for(const s of this.active){try{s.stop();}catch{}}this.active.clear();this.buffers=[];}
 get status(){return {loaded:this.buffers.length,error:this.error??null,played:[...this.log]};}
}
