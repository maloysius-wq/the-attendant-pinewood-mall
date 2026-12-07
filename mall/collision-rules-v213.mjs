/** Shared physical source for rendered basin and collision footprint. */
export const FOUNTAIN_V213=Object.freeze({x:0,z:-71,rimRadius:5.1,rimTube:.47,baseRadius:4.75});
export function fountainCollidersV213(){
 const f=FOUNTAIN_V213,r=f.rimRadius+f.rimTube,boxes=[],n=24;
 // A filled disk, conservatively approximated by narrow strips. The basin
 // is not a walking surface. Strip corners overhang the circular rim only
 // slightly; the square surrounding circulation remains available.
 for(let i=0;i<n;i++){
  const lo=-r+2*r*i/n,hi=-r+2*r*(i+1)/n,nearest=lo<=0&&hi>=0?0:Math.min(Math.abs(lo),Math.abs(hi)),half=Math.sqrt(Math.max(0,r*r-nearest*nearest));
  boxes.push({id:'atrium_fountain_v213_'+i,kind:'fountain-basin',minX:f.x-half,maxX:f.x+half,minZ:f.z+lo-.004,maxZ:f.z+hi+.004});
 }
 return boxes;
}
export const physicalV213=c=>!c.disabled&&c.physicalBlock!==false;
const inside=(x,z,c,r)=>x>c.minX-r&&x<c.maxX+r&&z>c.minZ-r&&z<c.maxZ+r;
const depth=(x,z,c,r)=>Math.min(x-c.minX+r,c.maxX+r-x,z-c.minZ+r,c.maxZ+r-z);
export function sweepBlockedV213(colliders,a,b,r=.24){
 if(![a.x,a.z,b.x,b.z,r].every(Number.isFinite))return true;
 const dx=b.x-a.x,dz=b.z-a.z;if(Math.abs(dx)+Math.abs(dz)<1e-8)return false;
 for(const c of colliders){
  if(!physicalV213(c))continue;
  if(Math.max(a.x,b.x)<c.minX-r||Math.min(a.x,b.x)>c.maxX+r||Math.max(a.z,b.z)<c.minZ-r||Math.min(a.z,b.z)>c.maxZ+r)continue;
  // An existing legacy overlap must permit an escape, not trap the actor.
  if(inside(a.x,a.z,c,r)){if(!inside(b.x,b.z,c,r)||depth(b.x,b.z,c,r)<=depth(a.x,a.z,c,r)+1e-7)continue;return true;}
  let enter=0,leave=1;
  for(const [p,d,lo,hi] of [[a.x,dx,c.minX-r,c.maxX+r],[a.z,dz,c.minZ-r,c.maxZ+r]]){
   if(Math.abs(d)<1e-9){if(p<=lo||p>=hi){enter=1;leave=0;break;}continue;}
   const t1=(lo-p)/d,t2=(hi-p)/d;enter=Math.max(enter,Math.min(t1,t2));leave=Math.min(leave,Math.max(t1,t2));if(enter>=leave)break;
  }
  if(enter<leave)return true;
 }
 return false;
}
export function installPlayerSweepV213(game){
 if(game.playerSweepV213)return;
 const original=game.tryMove;
 game.tryMove=function(dx,dz){
  if(!Number.isFinite(dx)||!Number.isFinite(dz))return;
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.075));if(count>512)return;
  let result;
  for(let i=0;i<count;i++){
   const p=this.controls.yaw.position,a={x:p.x,z:p.z},floor=this.mallLayoutV70;
   result=original.call(this,dx/count,dz/count);
   // Keep the original scripted elevator and stair handoffs authoritative.
   if(floor!==this.mallLayoutV70)continue;
   if(sweepBlockedV213(this.world.colliders,a,{x:p.x,z:p.z},.23)){p.x=a.x;p.z=a.z;}
  }
  return result;
 };
 game.playerSweepV213=true;
}
export function guardAttendantTravelV213(game,actor,before,wasVisible,wasAwake,wasState,dt){
 const p=actor.root.position,d=Math.hypot(p.x-before.x,p.z-before.z);
 // First reveal and scripted stalking relocation are deliberate teleports,
 // not traversals. Regular hunt, search and patrol motion is swept.
 if(!wasVisible||!wasAwake||!actor.root.visible||!actor.awake||d<1e-7)return false;
 if((actor.state==='stalk'||wasState==='stalk')&&d>Math.max(.45,dt*9))return false;
 if(Math.abs(p.y-before.y)>.3)return false;
 if(!sweepBlockedV213(game.world.colliders,before,p,.28))return false;
 p.x=before.x;p.z=before.z;actor.path=[];actor.pathIndex=0;actor.repath=0;actor.prevPos?.copy(p);return true;
}
