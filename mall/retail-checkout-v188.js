/** Original built-in shop millwork fitted around the actual source counter.
 * All registers remain genuine locally licensed GLB models. No new remote assets.
 * New arcade station is an actual desk clone with a measured physical collider. */
import * as THREE from '../vendor/three/build/three.module.js';
import {buildGameplayLayoutV70} from './gameplay-layout-v70.mjs';
import {applyAuthoredCollidersV111} from './authored-colliders-v111.mjs';
const PROFILES=[
 ['west_anchor','furnished_fallow_counter','furnished_fallow_register','FALLOW’S','CASHIER  /  BAGGING',0x78634d,1,0],
 ['east_original_anchor','furnished_east_returns_counter','furnished_east_returns_register','RETURNS','CUSTOMER SERVICE',0x686e65,-1,0],
 ['cassette_castle','furnished_cassette_counter','cc0_cassette_register','CASSETTE CASTLE','PAY HERE  /  IMPORTS',0x625244,1,0],
 ['video_planet','furnished_video_counter',null,'VIDEO PLANET','RENTALS  /  RETURNS',0x43545c,-1,0],
 ['annex_anchor','v128_actual_SHA_pinned_licensed_CC0_retail_checkout','v162_actual_supported_northstar_register','NORTHSTAR','SERVICE DESK',0x686b62,-1,0]
];
const box=o=>new THREE.Box3().setFromObject(o);
const dims=b=>b.getSize(new THREE.Vector3());
const center=b=>b.getCenter(new THREE.Vector3());
function mat(c,rough=.9){return new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:.04});}
function paintPlacard(c,title,subtitle,row){
 c.save();c.translate(0,row*128);
 c.fillStyle='#bbb29a';c.fillRect(0,0,512,128);c.fillStyle='#2e2923';c.fillRect(8,8,496,112);c.fillStyle='#c6bd9e';c.textAlign='center';c.font='bold 42px Arial';c.fillText(title,256,53,470);c.font='bold 23px Arial';c.fillText(subtitle,256,91,470);
 for(let i=0;i<210;i++){c.fillStyle=i%3?'#6b543529':'#d8c9a21f';c.fillRect(i*137%512,i*73%128,2+i%11,1+i%4);}
 c.restore();
}
export function mountRetailCheckoutsV188(building){
 if(building.authored?.source!=='published')return null;
 const root=building.group,layer=new THREE.Group();layer.name='V188 original retail checkout millwork';root.add(layer);root.updateMatrixWorld(true);
 const materials=[],geometry=[],textures=[],stations=[],extra=[],moves=[],renderGroups=[],retired=[],replaced=[],supports={};
 // One shared box and one instanced color material; no per-board geometry or material.
 const unit=new THREE.BoxGeometry(1,1,1),millwork=mat(0xffffff);geometry.push(unit);materials.push(millwork);
 const atlas=document.createElement('canvas');atlas.width=512;atlas.height=1024;
 const ctx=atlas.getContext('2d');for(const [i,p]of [...PROFILES,['sunburst_arcade',null,null,'SUNBURST ARCADE','TOKENS  /  PRIZE REDEMPTION']].entries())paintPlacard(ctx,p[3],p[4],i);
 const tex=new THREE.CanvasTexture(atlas);tex.colorSpace=THREE.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;textures.push(tex);
 const pm=new THREE.MeshStandardMaterial({map:tex,roughness:1});materials.push(pm);
 const blocks=new Map(),dummy=new THREE.Object3D(),color=new THREE.Color();
 const block=(parent,name,x,y,z,w,h,d,c)=>{if(!blocks.has(parent))blocks.set(parent,[]);blocks.get(parent).push({x,y,z,w,h,d,c});};
 function flush(group){const parts=blocks.get(group)||[];const mesh=new THREE.InstancedMesh(unit,millwork,parts.length);mesh.name='V193 batched original millwork';mesh.receiveShadow=true;
  parts.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.w,p.h,p.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.setHex(p.c));});
  mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();group.add(mesh);blocks.delete(group);
 }

 const template=root.getObjectByName('furnished_fallow_register',true),desk=root.getObjectByName('furnished_fallow_counter',true);
 if(!template||!desk)throw Error('V188 actual source checkout assets missing');
 function groundAt(o,x,y,z){o.updateMatrixWorld(true);const b=box(o),c=center(b),world=o.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(x-c.x,y-b.min.y,z-c.z));o.position.copy(o.parent.worldToLocal(world));o.updateMatrixWorld(true);}
 function addRegister(existing,x,y,z,parent=layer,yaw=0){const o=existing||template.clone(true);if(!existing){o.name='v188_original_register_'+stations.length;parent.add(o);}else moves.push({o,position:o.position.clone(),rotation:o.rotation.clone()});o.rotation.y=yaw;groundAt(o,x,y,z);return o;}
 const layouts=new Map(),roomLayout=id=>{const chapter=id==='annex_anchor'?4:1;if(!layouts.has(chapter))layouts.set(chapter,applyAuthoredCollidersV111(buildGameplayLayoutV70({chapter}),building.authored));return layouts.get(chapter);};
 const intersect=(a,b,p=.025)=>a.minX<b.maxX+p&&a.maxX>b.minX-p&&a.minZ<b.maxZ+p&&a.maxZ>b.minZ-p;
 function placeCounter(room,source,c,w,depth){
  const layout=roomLayout(room),r=layout.rooms.find(v=>v.id===room),id=source.userData.fixtureId||source.name.replace(/^furnished_/,'');
  const colliderId=room==='annex_anchor'?'checkout':room==='sunburst_arcade'?'v188_arcade_checkout':id;
  const old=layout.colliders.find(v=>v.id===colliderId);
  const portals=layout.shell.portals.filter(p=>p.type==='doorway'&&[p.from,p.to].includes(room));
  const doors=portals.map(p=>p.axis==='x'?{x:p.at,z:(p.start+p.end)/2}:{x:(p.start+p.end)/2,z:p.at});
  const door=doors.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z))[0]||{x:(r.x1+r.x2)/2,z:(r.z1+r.z2)/2};
  const choices=[];
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])for(const ox of [0,-.5,.5,-1,1,-1.5,1.5,-2,2])for(const oz of [0,-.5,.5,-1,1,-1.5,1.5,-2,2]){
   const x=c.x+ox,z=c.z+oz,hx=(dx?depth:w)/2+.045,hz=(dz?depth:w)/2+.045;
   const bounds={id:colliderId,kind:'retail-checkout-v201',minX:x-hx,maxX:x+hx,minZ:z-hz,maxZ:z+hz};
   if(bounds.minX<r.x1+.15||bounds.maxX>r.x2-.15||bounds.minZ<r.z1+.15||bounds.maxZ>r.z2-.15)continue;
   if(layout.colliders.some(v=>v!==old&&intersect(bounds,v)))continue;
   const reach=depth/2+.65,customer={x:x+dx*reach,z:z+dz*reach},cashier={x:x-dx*reach,z:z-dz*reach};
   const removed=old?layout.colliders.indexOf(old):-1;if(removed>=0)layout.colliders.splice(removed,1);layout.colliders.push(bounds);
   const ok=layout.canStand(customer.x,customer.z)&&layout.canStand(cashier.x,cashier.z);
   layout.colliders.pop();if(removed>=0)layout.colliders.splice(removed,0,old);
   if(!ok)continue;
   const facing=(dx*(door.x-x)+dz*(door.z-z))/Math.max(.001,Math.hypot(door.x-x,door.z-z));
   if(facing<.05)continue;
   choices.push({x,z,yaw:Math.atan2(dx,dz),bounds,customer,cashier,facing,score:Math.hypot(ox,oz)+(1-facing)*2});
  }
  choices.sort((a,b)=>a.score-b.score);
  const chosen=choices[0];if(!chosen)throw Error('V201 no clear correctly oriented checkout '+room);
  if(old)layout.colliders.splice(layout.colliders.indexOf(old),1);
  layout.colliders.push(chosen.bounds);
  if(room!=='sunburst_arcade')replaced.push(colliderId);
  extra.push(chosen.bounds);return chosen;
 }
 function clad(profile,source,existing){
  const [room,, ,title,subtitle,accent,desiredX,desiredZ]=profile;
  if(!source||!source.visible)return;
  const b=box(source),c=center(b),d=dims(b),longX=d.x>=d.z,w=Math.max(d.x,d.z),depth=Math.min(d.x,d.z),top=b.max.y+.025;
  if(w<.8||depth<.38||top<.72||top>1.2)throw Error('V188 counter dimensions invalid '+room+' '+d.toArray());
  const placement=placeCounter(room,source,c,w,depth),yaw=placement.yaw;
  const group=new THREE.Group();group.name='v188_checkout_'+room;group.position.set(placement.x,b.min.y,placement.z);group.rotation.y=yaw;layer.add(group);group.updateMatrixWorld(true);
  retired.push({o:source,visible:source.visible});source.visible=false;
  group.userData={...source.userData,replacementCheckoutV201:true};
  const skin=accent,worktop=0x8f8877,edge=0x49443b,base=0x302e29,drawer=0x625d51;
  const localTop=top-b.min.y,front=depth/2+.014;
  // Complete single millwork body, with a recessed cashier-side footwell.
  block(group,'internal counter carcass',0,localTop*.48,depth*.12,w-.045,localTop-.10,depth*.71,skin);
  block(group,'recessed dark toe kick',0,.075,front-.045,w-.04,.15,.07,base);
  const count=Math.max(2,Math.round(w/.65)),span=w/count;
  for(let i=0;i<count;i++){const x=-w/2+(i+.5)*span;block(group,'laminate fascia panel '+i,x,(localTop+.13)/2,front,span-.018,localTop-.19,.028,skin);block(group,'fascia upper rail '+i,x,localTop-.12,front+.016,span-.025,.045,.018,edge);}
  block(group,'full continuous laminate worktop',0,localTop-.027,0,w+.025,.054,depth+.025,worktop);
  for(const sign of [-1,1]){block(group,'counter end panel',sign*(w/2-.022),(localTop+.12)/2,0,.044,localTop-.15,depth-.035,skin);block(group,'cashier side drawer',sign*w*.25,localTop-.16,-depth/2-.012,w*.35,.18,.032,drawer);block(group,'drawer pull',sign*w*.25,localTop-.16,-depth/2-.033,w*.13,.023,.025,edge);}
  flush(group);
  const row=room==='sunburst_arcade'?5:PROFILES.findIndex(p=>p[0]===room),geo=new THREE.PlaneGeometry(Math.min(w*.84,1.14),.28),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,1-((row+1)*128-1-uv.getY(i)*126)/1024);
  uv.needsUpdate=true;geometry.push(geo);const sign=new THREE.Mesh(geo,pm);sign.name='attached shop service sign';sign.position.set(0,localTop*.58,front+.031);group.add(sign);renderGroups.push(group);
  // Real register at one end, leaving the other half for merchandise/bagging.
  const rp=group.localToWorld(new THREE.Vector3(-w*.26,localTop+.006,-depth*.08));const reg=addRegister(existing,rp.x,rp.y,rp.z,layer,yaw);
  if(!existing)renderGroups.push(reg);
  const rb=box(reg);
  if(room==='video_planet'){const prop=root.getObjectByName('furnished_video_demo_vhs');if(prop){moves.push({o:prop,position:prop.position.clone(),rotation:prop.rotation.clone()});const pp=group.localToWorld(new THREE.Vector3(0,localTop+.006,0));groundAt(prop,pp.x,pp.y,pp.z);}}
  if(['cassette_castle','video_planet'].includes(room)){
   // Keep the original evidence and its identity, on the real replacement
   // worktop at the opposite end from the register. Use its true orientation.
   const point=group.localToWorld(new THREE.Vector3(w*.28,localTop,0));
   const id=source.userData.fixtureId;
   supports[id]={model:group,x:point.x,z:point.z,top:point.y,yaw,approach:placement.customer,width:w+.025,depth:depth+.025};
  }
  stations.push({room,title,worktop:top,width:w,depth,registerBottom:rb.min.y,registerSupported:Math.abs(rb.min.y-top-.006)<.015,oldVisible:source.visible,source:source.name,position:[placement.x,placement.z],frontYaw:yaw,facing:placement.facing,customer:placement.customer,cashier:placement.cashier});
 }
 for(const p of PROFILES)clad(p,root.getObjectByName(p[1],true),p[2]?root.getObjectByName(p[2],true):null);
 // Arcade checkout uses a new genuine desk in a clear room bay, not an arcade machine.
 const layout=roomLayout('sunburst_arcade'),room=layout.rooms.find(r=>r.id==='sunburst_arcade'),candidate=desk.clone(true);candidate.visible=true;layer.add(candidate);candidate.updateMatrixWorld(true);
 const d=dims(box(candidate)),hx=d.x/2+.04,hz=d.z/2+.04,choices=[];
 for(let z=room.z1+hz+.6;z<room.z2-hz-.6;z+=.5)for(let x=room.x1+hx+.6;x<room.x2-hx-.6;x+=.5){
  const b={id:'v188_arcade_checkout',kind:'retail-checkout-v188',minX:x-hx,maxX:x+hx,minZ:z-hz,maxZ:z+hz};
  if(layout.colliders.some(q=>b.minX<q.maxX+.22&&b.maxX>q.minX-.22&&b.minZ<q.maxZ+.22&&b.maxZ>q.minZ-.22))continue;
  if(!layout.canStand(x,z-hz-.75)||!layout.canStand(x,z+hz+.75))continue;
  if(Math.hypot(x+29,z+98.5)<3)continue;choices.push({x,z,b,score:Math.hypot(x+40.5,z+103)});
 }
 choices.sort((a,b)=>a.score-b.score);const spot=choices[0];if(!spot)throw Error('V188 no safe arcade checkout bay');
 candidate.name='v188_arcade_desk';groundAt(candidate,spot.x,0,spot.z);layout.colliders.push(spot.b);
 clad(['sunburst_arcade',null,null,'SUNBURST ARCADE','TOKENS  /  PRIZE REDEMPTION',0x584b60,1,1],candidate,null);
 // Food court has three genuine architectural concession counters already.
 for(const booth of building.shells.find(s=>s.level==='G').foodCourt.booths){
  const source=root.getObjectByName('v119_'+booth.id+'_fixed_counter_worktop',true);
  if(!source)continue;const b=box(source),c=center(b),reg=addRegister(null,c.x,b.max.y+.006,c.z+.65,layer,-Math.PI/2);
  renderGroups.push(reg);stations.push({room:'food_court',title:booth.name,worktop:b.max.y,width:b.max.z-b.min.z,depth:b.max.x-b.min.x,registerBottom:box(reg).min.y,registerSupported:Math.abs(box(reg).min.y-b.max.y-.006)<.015});
 }
 building.authored.retailCheckoutV188=extra;building.authored.retailCheckoutReplacedV201=replaced;building.authored.retailCheckoutSupportsV201=supports;
 return {stations,extra,renderGroups,resourceStats:{materials:materials.length,geometries:geometry.length,textures:textures.length,millworkBatches:renderGroups.filter(o=>o.name.startsWith('v188_checkout_')).length},dispose(){for(const {o,position,rotation}of moves){o.position.copy(position);o.rotation.copy(rotation);}for(const {o,visible}of retired)o.visible=visible;layer.removeFromParent();materials.forEach(m=>m.dispose());geometry.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());}};
}
