import {StrideV200,cinematicStepLengthV200} from '../mall/stride-v200.mjs';
/** V178 deterministic storm field and walking cadence. V249 doubles vertical rain speed only. */
export function rngV178(seed=178){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export function rainFieldV178(count=1500,seed=178){
 const rand=rngV178(seed),drops=Array.from({length:count},()=>({x:0,y:0,z:0,speed:0,drift:0,length:0,tint:0}));
 const respawn=(d,initial=false)=>{d.x=-57+rand()*114;d.z=-19+rand()*89;d.y=initial?.15+rand()*15:15+rand()*4;
  d.speed=(6+rand()*9)*2;d.drift=.15+rand()*1.45;d.length=.12+rand()*.31;d.tint=.35+rand()*.45;};
 for(const d of drops)respawn(d,true);
 let time=0;
 return {drops,advance(dt){dt=Math.max(0,Math.min(.12,dt));time+=dt;const gust=1+.42*Math.sin(time*.61)+.22*Math.sin(time*1.81);
  for(const d of drops){d.y-=d.speed*dt;d.x+=d.drift*gust*dt;d.z+=d.drift*.25*dt;if(d.y<.06||d.x>57||d.z>70)respawn(d);}
 },get time(){return time;}};
}
// Retained compatibility for previous review tools; world resolution never changes by cue.
export function detailProfileV178(base){return base;}
export class StepCadenceV178{
 constructor(){this.stride=new StrideV200();this.count=0;}
 update({distance=0,speed=0,walking=false,inside=false,scrubbing=false,contacts=null}={}){
  if(scrubbing||!walking||speed<.18||!Number.isFinite(distance)){this.stride.reset();return null;}
  const length=cinematicStepLengthV200(speed);
  const count=contacts??this.stride.advance(Math.min(distance,length),length,.016,{moving:true}).contacts;
  if(!count)return null;
  return {index:this.count++%4,rate:Math.max(.86,Math.min(1.13,.91+speed*.075)),gain:Math.max(.08,Math.min(.23,.085+speed*.065)),surface:inside?'tile':'wet asphalt'};
 }
}
