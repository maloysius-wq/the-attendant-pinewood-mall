/** Add actual local CC0 cabinets to collision-checked retail bays in Chapter 1.
 * Geometry, interaction and navigation share the same measured instance.
 * Do not touch private Builder previews or closed staff areas. */
import * as THREE from '../vendor/three/build/three.module.js';
import {buildGameplayLayoutV70} from './gameplay-layout-v70.mjs';
import {applyAuthoredCollidersV111} from './authored-colliders-v111.mjs';
const STORES=['west_anchor','cassette_castle','sunburst_arcade','east_original_anchor','video_planet','food_court'];
const boxOf=o=>new THREE.Box3().setFromObject(o);
const centre=b=>b.getCenter(new THREE.Vector3());
const overlap=(a,b,p=.15)=>a.minX<b.maxX+p&&a.maxX>b.minX-p&&a.minZ<b.maxZ+p&&a.maxZ>b.minZ-p;
const near=(a,x,z,p)=>x>a.minX-p&&x<a.maxX+p&&z>a.minZ-p&&z<a.maxZ+p;
const range=(lo,hi)=>Array.from({length:Math.max(0,Math.floor((hi-lo)/.5)+1)},(_,i)=>lo+i*.5);
function connectedApproach(layout,room,approach){
 const inside=(x,z)=>x>=room.x1-.4&&x<=room.x2+.4&&z>=room.z1-.4&&z<=room.z2+.4;
 const goals=layout.shell.portals.filter(p=>p.type==='doorway'&&!p.locked&&[p.from,p.to].includes(room.id)).map(p=>p.axis==='x'?{x:p.at,z:(p.start+p.end)/2}:{x:(p.start+p.end)/2,z:p.at});
 const start={x:Math.round(approach.x),z:Math.round(approach.z)};
 if(!goals.length||!layout.canStand(start.x,start.z))return false;
 const queue=[start],seen=new Set([start.x+','+start.z]);
 for(let i=0;i<queue.length;i++){
  const p=queue[i];if(goals.some(g=>Math.hypot(p.x-g.x,p.z-g.z)<2.2))return true;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,z=p.z+dz,k=x+','+z;if(seen.has(k)||!inside(x,z)||!layout.canStand(x,z))continue;seen.add(k);queue.push({x,z});}
 }
 return false;
}
export function mountRetailHidingV186(building,chapter){
 if(chapter!==1||building.authored?.source!=='published')return [];
 const root=building.group,source=root.getObjectByName('furnished_fallow_display',true);
 if(!source||source.userData?.role!=='cabinet')throw Error('V186 missing genuine existing cabinet');
 const layout=applyAuthoredCollidersV111(buildGameplayLayoutV70({chapter}),building.authored),entries=[];
 root.updateMatrixWorld(true);
 const originalBox=boxOf(source),originalCentre=centre(originalBox),l=source.getObjectByName('doorLeft',true),r=source.getObjectByName('doorRight',true);
 if(!l||!r)throw Error('V186 original cabinet doors missing');
 const doorCentre=centre(boxOf(l)).add(centre(boxOf(r))).multiplyScalar(.5).sub(originalCentre);
 const front=Math.abs(doorCentre.x)>Math.abs(doorCentre.z)?new THREE.Vector3(Math.sign(doorCentre.x),0,0):new THREE.Vector3(0,0,Math.sign(doorCentre.z));
 if(front.lengthSq()!==1)throw Error('V186 cabinet face cannot be measured');
 const baseYaw=source.rotation.y,frontYaw=Math.atan2(front.x,front.z);
 const reserve=[...(layout.storyAnchors||[]),{x:40,z:-70},{x:35,z:-65},{x:-42,z:-77.4}];
 for(const id of STORES){
  const room=layout.rooms.find(r=>r.id===id);if(!room)continue;
  const cabinet=source.clone(true);cabinet.name='furnished_v186_hiding_'+id;root.add(cabinet);
  let chosen=null;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   cabinet.rotation.y=baseYaw+Math.atan2(dx,dz)-frontYaw;cabinet.position.set(0,0,0);cabinet.updateMatrixWorld(true);
   const size=boxOf(cabinet).getSize(new THREE.Vector3()),hx=size.x/2,hz=size.z/2;
   const coords=[];
   for(const offset of [.42,.92,1.42,1.92,2.42,2.92]){
    if(dx)for(const z of range(room.z1+hz+.55,room.z2-hz-.55))coords.push({x:dx>0?room.x1+hx+offset:room.x2-hx-offset,z,offset});
    else for(const x of range(room.x1+hx+.55,room.x2-hx-.55))coords.push({x,z:dz>0?room.z1+hz+offset:room.z2-hz-offset,offset});
   }
   for(const p of coords){
    const bounds={minX:p.x-hx-.03,maxX:p.x+hx+.03,minZ:p.z-hz-.03,maxZ:p.z+hz+.03,id:'v186_hiding_'+id,kind:'retail-hiding-v186'};
    if(layout.colliders.some(c=>overlap(bounds,c))||reserve.some(a=>near(bounds,a.x,a.z,1.05)))continue;
    const reach=(dx?hx:hz)+.85,approach={x:p.x+dx*reach,z:p.z+dz*reach};
    if(!layout.canStand(approach.x,approach.z)||!layout.canStand(approach.x+dx*.45,approach.z+dz*.45))continue;
    layout.colliders.push(bounds);const accessible=connectedApproach(layout,room,approach);layout.colliders.pop();if(!accessible)continue;
    const score=p.offset+.002*Math.hypot(p.x-(room.x1+room.x2)/2,p.z-(room.z1+room.z2)/2);
    if(!chosen||score<chosen.score)chosen={p,bounds,approach,dx,dz,score,yaw:cabinet.rotation.y};
    break;
   }
  }
  if(!chosen){cabinet.removeFromParent();continue;}
  const {p,bounds,approach,dx,dz,yaw}=chosen;
  cabinet.rotation.y=yaw;cabinet.position.set(0,0,0);cabinet.updateMatrixWorld(true);
  const b=boxOf(cabinet),c=centre(b);cabinet.position.set(p.x-c.x,-b.min.y,p.z-c.z);cabinet.updateMatrixWorld(true);
  cabinet.userData={...cabinet.userData,fixtureId:bounds.id,roomId:id,role:'cabinet',type:'cabinet',v186:true};
  layout.colliders.push(bounds);entries.push({id:bounds.id,room:id,model:cabinet,bounds,approach,center:{x:p.x,z:p.z},yaw,front:{x:dx,z:dz}});
 }
 building.authored.retailHidingV186=entries;
 return entries;
}
