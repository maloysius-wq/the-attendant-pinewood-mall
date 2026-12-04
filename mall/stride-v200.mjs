/** Physical distance per foot contact, not per two-foot gait cycle. */
export const GAME_STEP_LENGTH_V200=Object.freeze({walk:1.35,sprint:1.24,quiet:1.28});
export function cinematicStepLengthV200(speed){return Math.max(.60,Math.min(.94,.60+Math.max(0,speed)*.15));}
export class StrideV200{
 constructor(){this.phase=0;this.contacts=0;this.envelope=0;}
 reset(){this.phase=0;this.contacts=0;this.envelope=0;}
 advance(distance,length,dt,{moving=true,amplitude=.018}={}){
  const active=moving&&Number.isFinite(distance)&&distance>1e-7;
  let contacts=0;
  if(active){this.phase+=distance/length;contacts=Math.floor(this.phase+1e-9);this.phase=Math.max(0,this.phase-contacts);this.contacts+=contacts;}
  else this.phase=0;
  this.envelope+=(Number(active)-this.envelope)*(1-Math.exp(-Math.max(0,dt)*12));
  const angle=2*Math.PI*this.phase;
  return {contacts,phase:this.phase,offset:-Math.cos(angle)*amplitude*this.envelope,envelope:this.envelope};
 }
}
export function updatePlayerStrideV200(game,distance,dt,sprint,holding,moving,reduced=false){
 const state=game.strideV200??=new StrideV200();
 const mode=holding?'quiet':sprint?'sprint':'walk';
 const sample=state.advance(distance,GAME_STEP_LENGTH_V200[mode],dt,{moving,amplitude:holding?.009:sprint?.025:.017});
 // The camera moves locally; the physical yaw root, collision, speed and
 // floor height are unchanged. Restore previous local offset before adding.
 const camera=game.camera;
 camera.position.y-=game.strideOffsetV200??0;
 game.strideOffsetV200=reduced?0:sample.offset;
 camera.position.y+=game.strideOffsetV200;
 return sample.contacts;
}
export function resetPlayerStrideV200(game){
 if(game.camera)game.camera.position.y-=game.strideOffsetV200??0;
 game.strideOffsetV200=0;game.strideV200?.reset();
}
// Late source patch preserves immutable bundle and established input logic.
export function patchStrideSourceV200(source){
 const before="this.tryMove((f.x*mf+r.x*mr)*speed*dt,(f.z*mf+r.z*mr)*speed*dt);this.stepTravel+=speed*dt;const stepLen=sprint?.94:holding?1.28:1.12;while(this.stepTravel>=stepLen){this.stepTravel-=stepLen;audio.step(sprint,holding);const loud=holding?.11:sprint?.72:.32;this.emitSound(p,loud,'step');}}else this.stepTravel=0;";
 const after="const strideX=p.x,strideZ=p.z;this.tryMove((f.x*mf+r.x*mr)*speed*dt,(f.z*mf+r.z*mr)*speed*dt);const strideDistance=Math.min(Math.hypot(p.x-strideX,p.z-strideZ),speed*dt);const strideContacts=window.__PINEWOOD_V70_BRIDGE__.updatePlayerStrideV200(this,strideDistance,dt,sprint,holding,true);for(let i=0;i<strideContacts;i++){audio.step(sprint,holding);const loud=holding?.11:sprint?.72:.32;this.emitSound(p,loud,'step');}}else window.__PINEWOOD_V70_BRIDGE__.updatePlayerStrideV200(this,0,dt,false,holding,false);";
 const reset="resetState(){this.running=false;";
 const one=(a,b)=>{const i=source.indexOf(a);if(i<0||source.indexOf(a,i+a.length)>=0)throw Error('V200 exact runtime stride marker missing or ambiguous: '+a.slice(0,70));source=source.slice(0,i)+b+source.slice(i+a.length);};
 one(before,after);one(reset,"resetState(){window.__PINEWOOD_V70_BRIDGE__.resetPlayerStrideV200(this);this.running=false;");return source;
}
