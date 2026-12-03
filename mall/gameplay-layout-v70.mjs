import {lobbyCollidersV180} from './entrance-lobby-v180.mjs';
import {basementStairFloorOpeningV174} from './physical-shell-v67.mjs';
import {retailRunBoundsV174} from './retail-runs-v174.mjs';
import {freightShaftOpeningV172} from './freight-shaft-v172.mjs';
import {publicAmenitiesV163,publicAmenityBoundsV163} from './gallery-amenities-v120.mjs';
import {MALL} from './masterplan-v66.mjs';
import {constructPhysicalShell,mezzStairFloorOpeningV164,employeeExitApronV164} from './physical-shell-v67.mjs';
import {FURNISHINGS_V69} from './furnishing-plan-v69.mjs';
import {arcadeColliderBoundsV159} from './sunburst-arcade-plan-v126.mjs';
import {northstarBoundsV162} from './annex-anchor-plan-v128.mjs';
import {anchorBoundsV160} from './fallows-sources-v160.mjs';
import {VESTIBULE_HANDOFF_V112} from './vestibule-handoff-v112.mjs';

const CHAPTERS=Object.freeze([
 {level:'G',room:'service_vestibule',x:VESTIBULE_HANDOFF_V112.x,z:VESTIBULE_HANDOFF_V112.z,from:null},
 {level:'B1',room:'freight_b1',x:23,z:-110,from:'freight_lobby__freight_b1'},
 {level:'G',room:'security',x:35,z:-110,from:'b1_stair__security'},
 {level:'G',room:'annex_threshold',x:52,z:-99,from:'security__annex_threshold'},
 {level:'M1',room:'m1_stair',x:51,z:-103,from:'receiving_r12__m1_stair'},
 {level:'M1',room:'pa_control',x:75,z:-110,from:'mezz_hall__pa_control'}
]);
const ROOM=new Map(MALL.rooms.map(r=>[r.id,r]));
const LEVEL=new Map(MALL.levels.map(l=>[l.id,l]));
const cell=(x,z)=>Math.round(x)+','+Math.round(z);
const within=(v,a,b,pad=0)=>v>=a-pad&&v<=b+pad;

export function chapterRouteV70(chapter){
 if(!Number.isInteger(chapter)||chapter<1||chapter>6)throw new RangeError('Unknown Pinewood chapter: '+chapter);
 const p=CHAPTERS[chapter-1],y=LEVEL.get(p.level).y;
 return {chapter,level:p.level,room:p.room,spawn:{room:p.room,x:p.x,y:y+1.7,z:p.z},transitionFromPrevious:p.from};
}

function addWallCollision(colliders,w){
 const thick=w.thickness+.06;
 if(w.axis==='x')colliders.push({minX:w.at-thick/2,maxX:w.at+thick/2,minZ:w.start-.025,maxZ:w.end+.025,kind:w.role||'wall',id:w.id});
 else colliders.push({minX:w.start-.025,maxX:w.end+.025,minZ:w.at-thick/2,maxZ:w.at+thick/2,kind:w.role||'wall',id:w.id});
}

export function buildGameplayLayoutV70({chapter,level,skipHideCabinetsV185=false}={}){
 const canonical=chapterRouteV70(chapter);
 const activeLevel=level||canonical.level;
 if(!LEVEL.has(activeLevel))throw RangeError('Invalid gameplay floor '+activeLevel);
 const route=activeLevel===canonical.level?canonical:{...canonical,level:activeLevel,spawn:{room:'receiving_r12',x:51,y:1.7,z:-111}};
 const shell=constructPhysicalShell({level:activeLevel,chapter});
 const rooms=MALL.rooms.filter(r=>r.level===activeLevel);
 const walk=new Set(),tags=new Map(),colliders=[];
 for(const room of rooms){
  for(let z=Math.ceil(room.z1-.4);z<=Math.floor(room.z2+.4);z++){
   for(let x=Math.ceil(room.x1-.4);x<=Math.floor(room.x2+.4);x++){
    if(!within(x,room.x1,room.x2,.4)||!within(z,room.z1,room.z2,.4))continue;
    const k=cell(x,z);walk.add(k);tags.set(k,room.id);
   }
  }
 }
 for(const w of [...shell.walls,...shell.gates,...shell.railings])
  if(!['lintel','storefront-spandrel','closed-bay-header','checkpoint-header','food-court-header','staff-header','v129-firebreak-spandrel'].includes(w.role))addWallCollision(colliders,w); // Overhead solids are not walk-level obstacles.
 // Atrium and gallery support piers are TRUE waist-height collision. Capital
 // overhangs are high overhead, so only the source plinth occupies the walk.
 for(const post of shell.galleryColumns||[]){
  const r=post.collisionRadius;
  colliders.push({minX:post.x-r,maxX:post.x+r,
   minZ:post.z-r,maxZ:post.z+r,kind:'structural-column',id:post.id});
 }
 // Permanent public benches and real two-faced directory kiosks share the
 // physical source with Builder/opening/film. Conservative base colliders
 // occupy the true floor, not the overhead attached column wayfinding.
 for(const amenity of publicAmenitiesV163(shell.galleryAmenities)){
  colliders.push({...publicAmenityBoundsV163(amenity),kind:'public-mall-amenity',id:amenity.id});
 }
 // Exact CC0 retail-fitting footprints share this authoritative walkable
 // floor and physical shell with all six story routes. These grounded
 // shop fittings are NOT owner Builder draft assets.
 for(const f of shell.anchorRetail||[]){
  colliders.push({...anchorBoundsV160(f),kind:'original-retail-fixture',id:f.id});
 }
 // V127 back-of-house CC0 service cabinets have physical gameplay footprint.
 // In permanently locked cells this also guards against future accidental
 // access; the kitchen remains genuinely open with a collidable cabinet.
 for(const f of shell.staffFixtures||[]){
  const r=f.collisionRadius;
  colliders.push({minX:f.x-r,maxX:f.x+r,minZ:f.z-r,maxZ:f.z+r,
   kind:'original-staff-service-cabinet',id:f.id});
 }
 // V127b: original Annex filing cupboards physically occupy space against
 // existing eastern staff masonry. The source 2.5m central clearance remains.
 for(const f of shell.annexCorridor?.cabinets||[]){
  const r=f.collisionRadius;
  colliders.push({minX:f.x-r,maxX:f.x+r,minZ:f.z-r,maxZ:f.z+r,
   kind:'annex-original-source-filing-cabinet',id:f.id});
 }
 // V123 original low stock on full-size existing V121 display tables is
 // already within the parent's solid collider. Only true floor cartons,
 // clearance bins and folded stock receive ADDITIONAL gameplay blockers.
 for(const f of shell.anchorStock||[]){
  if(f.support)continue;
  const r=f.collisionRadius;
  colliders.push({minX:f.x-r,maxX:f.x+r,minZ:f.z-r,maxZ:f.z+r,
   kind:'original-retail-stock',id:f.id});
 }
 // V124 Cassette Castle's twelve actual licensed shop fixtures are solid,
 // including the source tables supporting original music merchandise.
 for(const f of shell.cassetteCastle?.fixtures||[]){
  const r=f.collisionRadius;
  colliders.push({minX:f.x-r,maxX:f.x+r,minZ:f.z-r,maxZ:f.z+r,
   kind:'licensed-cassette-shop-fixture',id:f.id});
 }
 // V125 Video Planet: verified grounded CC0 shelves, return table and
 // spinner racks block the original six-chapter gameplay navigation.
 for(const f of shell.videoPlanet?.fixtures||[]){
  const r=f.collisionRadius;
  colliders.push({minX:f.x-r,maxX:f.x+r,minZ:f.z-r,maxZ:f.z+r,
   kind:'licensed-video-rental-fixture',id:f.id});
 }
 // V126: genuine CC0 Sunburst arcade cabinets block the same physical
 // scene used by film, playable chapters and Builder.
 for(const f of shell.sunburstArcade?.fixtures||[]){
  colliders.push({...arcadeColliderBoundsV159(f),kind:'licensed-sunburst-arcade-machine',id:f.id});
 }
 // V128 original 540sqm Northstar Annex retail: exact real CC0 support
 // footprints match the Builder/film shared geometry and source collisions.
 for(const f of shell.annexAnchor?.fixtures||[]){
  colliders.push({...northstarBoundsV162(f),kind:'licensed-original-annex-retail',id:f.id});
 }
 // Floor openings are real holes in the v67 mesh; never let the legacy
 // 2D walk grid place a suspended player over an elevator or stair void.
 if(shell.lobbyV180)colliders.push(...lobbyCollidersV180(shell.lobbyV180));
 for(const f of shell.retailRunsV174||[])colliders.push({...retailRunBoundsV174(f),kind:'licensed-retail-run-v174',id:f.id});
 const openings=activeLevel==='G'?
  [{id:'freight-shaft',...freightShaftOpeningV172()},
   {id:'north-stair-void',...basementStairFloorOpeningV174()}]:
  activeLevel==='M1'?
  [{id:'mezz-stair-void',...mezzStairFloorOpeningV164()}]:[];
 for(const o of openings)colliders.push({minX:o.x1,maxX:o.x2,minZ:o.z1,maxZ:o.z2,kind:'open-shaft',id:o.id});
 // The Chapter 6 exit is a real threshold at x=86, not a trigger
 // three metres inside a room. A short off-property apron lets the
 // player cross the door plane before the ending takes control.
 if(chapter===6&&activeLevel==='G'){
  const a=employeeExitApronV164();
  for(let x=Math.ceil(a.x1);x<a.x2;x++)for(let z=Math.ceil(a.z1);z<a.z2;z++){
   walk.add(cell(x,z));tags.set(cell(x,z),'east_employee_exit_apron');
  }
 }

 const furniture=FURNISHINGS_V69.fixtures.filter(f=>ROOM.get(f.room)?.level===route.level);
 for(const f of furniture){
  if(!Number.isFinite(f.radius)||f.radius<=0)continue;
  // Circular footprint for large licensed props, square AABB for the legacy AI grid.
  const r=f.radius*.83;
  colliders.push({minX:f.x-r,maxX:f.x+r,minZ:f.z-r,maxZ:f.z+r,kind:'furnishing',id:f.id});
 }
 const blocked=(x,z)=>colliders.some(c=>x>c.minX&&x<c.maxX&&z>c.minZ&&z<c.maxZ);
 const canStand=(x,z,r=.26)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z))return false;
  const samples=[[x,z],[x+r,z],[x-r,z],[x,z+r],[x,z-r],
   [x+r*.72,z+r*.72],[x-r*.72,z+r*.72],[x+r*.72,z-r*.72],[x-r*.72,z-r*.72]];
  return samples.every(([px,pz])=>walk.has(cell(px,pz))&&!blocked(px,pz));
 };
 const hideCabinetsV185=activeLevel==='G'&&!skipHideCabinetsV185?plannedHideCabinetsV185():[];
 for(const f of hideCabinetsV185)colliders.push({minX:f.x-f.radius,maxX:f.x+f.radius,minZ:f.z-f.radius,maxZ:f.z+f.radius,kind:'v185-hide-cabinet',id:f.id});
 const roomAt=(x,z)=>rooms.find(r=>within(x,r.x1,r.x2)&&within(z,r.z1,r.z2))?.id||null;
 return {version:70,chapter,level:route.level,y:shell.y,shell,rooms,walk,tags,colliders,hideCabinetsV185,spawn:route.spawn,
  blocked,canStand,roomAt,storyAnchors:FURNISHINGS_V69.storyAnchors.filter(a=>ROOM.get(a.room)?.level===route.level)};
}

export function shortestRouteV70(layout,start,finish,{limit=12000}={}){
 if(!layout.canStand(start.x,start.z)||!layout.canStand(finish.x,finish.z))return [];
 const from={x:Math.round(start.x),z:Math.round(start.z)};
 const to={x:Math.round(finish.x),z:Math.round(finish.z)};
 const first=cell(from.x,from.z),goal=cell(to.x,to.z);
 const queue=[from],parents=new Map([[first,null]]);
 for(let i=0;i<queue.length&&i<limit;i++){
  const p=queue[i],k=cell(p.x,p.z);
  if(k===goal){const route=[];let at=k;while(at){const[x,z]=at.split(',').map(Number);route.push({x,z});at=parents.get(at)}return route.reverse();}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const n={x:p.x+dx,z:p.z+dz},key=cell(n.x,n.z);
   if(parents.has(key)||!layout.canStand(n.x,n.z))continue;
   parents.set(key,k);queue.push(n);
  }
 }
 return [];
}

/** Eye line follows the real thirty-tread Receiving→M1 staircase, not a fictitious ramp. */
export function eyeHeightOnMezzStairV70(z){
 const bottomZ=-113.4,topZ=-104.7,rise=5.4;
 if(z<=bottomZ)return 1.7;
 if(z>=topZ)return 7.1;
 const t=(z-bottomZ)/(topZ-bottomZ);
 return 1.7+rise*t;
}

/** One additional actual cabinet per retail room, selected once against all
 * source floor solids, not random runtime scatter. Preserve open approaches. */
let cachedHideCabinets;
export function plannedHideCabinetsV185(){
 if(cachedHideCabinets)return cachedHideCabinets;
 const base=buildGameplayLayoutV70({chapter:6,level:'G',skipHideCabinetsV185:true}),out=[];
 const overlap=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minZ<b.maxZ&&a.maxZ>b.minZ;
 for(const room of base.rooms.filter(r=>r.kind==='retail')){
  const preferWest=room.x2<0,preferred=preferWest?room.x1+1.55:room.x2-1.55;
  const candidates=[];
  for(let x=Math.ceil(room.x1+1.5);x<=room.x2-1.5;x+=1)for(let z=Math.ceil(room.z1+1.5);z<=room.z2-1.5;z+=1)for(const dx of [preferWest?1:-1,preferWest?-1:1]){
   const f={id:'v185_hide_'+room.id,room:room.id,model:'assets/vendor/runtime/3d7dfedf514e5c4e/bookcaseClosedDoors.glb',x,z,yaw:dx===1?-Math.PI/2:Math.PI/2,role:'cabinet',targetHeight:2.12,radius:1.05,approach:{x:x+dx*1.95,z},front:{x:dx,z:0}};
   const b={minX:x-1.22,maxX:x+1.22,minZ:z-1.22,maxZ:z+1.22};
   if(base.colliders.some(c=>overlap(b,c))||base.roomAt(f.approach.x,z)!==room.id||!base.canStand(f.approach.x,z,.35))continue;
   if(base.colliders.some(c=>overlap({minX:Math.min(x+dx*1.1,f.approach.x)-.3,maxX:Math.max(x+dx*1.1,f.approach.x)+.3,minZ:z-.36,maxZ:z+.36},c)))continue;
   const doorways=base.shell.portals.filter(p=>p.type==='doorway'&&[p.from,p.to].includes(room.id));
   if(doorways.some(p=>p.axis==='x'?Math.abs(x-p.at)<3&&z>p.start-2&&z<p.end+2:Math.abs(z-p.at)<3&&x>p.start-2&&x<p.end+2))continue;
   candidates.push({f,score:Math.abs(x-preferred)*2+Math.abs(z-(room.z1+room.z2)/2)*.20+(dx===(preferWest?1:-1)?0:4)});
  }
  candidates.sort((a,b)=>a.score-b.score||a.f.x-b.f.x||a.f.z-b.f.z);
  let chosen;
  for(const {f} of candidates){const box={id:f.id,minX:f.x-f.radius,maxX:f.x+f.radius,minZ:f.z-f.radius,maxZ:f.z+f.radius};base.colliders.push(box);const reachable=shortestRouteV70(base,base.spawn,f.approach).length>0;if(reachable){chosen=f;break;}base.colliders.pop();}
  if(!chosen)throw Error('V185 no genuinely reachable hide cabinet in '+room.id);
  out.push(Object.freeze(chosen));
 }
 return cachedHideCabinets=Object.freeze(out);
}
