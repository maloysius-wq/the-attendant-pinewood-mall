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
function placard(title,subtitle,accent){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const c=canvas.getContext('2d');
 c.fillStyle='#bbb29a';c.fillRect(0,0,512,128);c.fillStyle='#2e2923';c.fillRect(8,8,496,112);c.fillStyle='#c6bd9e';c.textAlign='center';c.font='bold 42px Arial';c.fillText(title,256,53,470);c.font='bold 23px Arial';c.fillText(subtitle,256,91,470);
 for(let i=0;i<210;i++){c.fillStyle=i%3?'#6b543529':'#d8c9a21f';c.fillRect(i*137%512,i*73%128,2+i%11,1+i%4);}
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
export function mountRetailCheckoutsV188(building){
 if(building.authored?.source!=='published')return null;
 const root=building.group,layer=new THREE.Group();layer.name='V188 original retail checkout millwork';root.add(layer);root.updateMatrixWorld(true);
 const materials=[],geometry=[],textures=[],stations=[],extra=[],moves=[];
 const block=(parent,name,x,y,z,w,h,d,material)=>{const g=new THREE.BoxGeometry(w,h,d);geometry.push(g);const o=new THREE.Mesh(g,material);o.name=name;o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o;};
 const mk=c=>{const m=mat(c);materials.push(m);return m;};
 const template=root.getObjectByName('furnished_fallow_register',true),desk=root.getObjectByName('furnished_fallow_counter',true);
 if(!template||!desk)throw Error('V188 actual source checkout assets missing');
 function groundAt(o,x,y,z){o.updateMatrixWorld(true);const b=box(o),c=center(b),world=o.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(x-c.x,y-b.min.y,z-c.z));o.position.copy(o.parent.worldToLocal(world));o.updateMatrixWorld(true);}
 function addRegister(existing,x,y,z,parent=layer){const o=existing||template.clone(true);if(!existing){o.name='v188_original_register_'+stations.length;parent.add(o);}else moves.push({o,position:o.position.clone()});groundAt(o,x,y,z);return o;}
 function clad(profile,source,existing){
  const [room,, ,title,subtitle,accent,desiredX,desiredZ]=profile;
  if(!source||!source.visible)return;
  const b=box(source),c=center(b),d=dims(b),longX=d.x>=d.z,w=Math.max(d.x,d.z),depth=Math.min(d.x,d.z),top=b.max.y+.025;
  if(w<.8||depth<.38||top<.72||top>1.2)throw Error('V188 counter dimensions invalid '+room+' '+d.toArray());
  const yaw=longX?(desiredZ<0?Math.PI:0):(desiredX<0?-Math.PI/2:Math.PI/2);
  const group=new THREE.Group();group.name='v188_checkout_'+room;group.position.set(c.x,b.min.y,c.z);group.rotation.y=yaw;layer.add(group);group.updateMatrixWorld(true);
  const skin=mk(accent),worktop=mk(0x8f8877),edge=mk(0x49443b),base=mk(0x302e29),drawer=mk(0x625d51);
  const localTop=top-b.min.y,front=depth/2+.014;
  block(group,'recessed dark toe kick',0,.075,front-.045,w-.04,.15,.07,base);
  const count=Math.max(2,Math.round(w/.65)),span=w/count;
  for(let i=0;i<count;i++){const x=-w/2+(i+.5)*span;block(group,'laminate fascia panel '+i,x,(localTop+.13)/2,front,span-.018,localTop-.19,.028,skin);block(group,'fascia upper rail '+i,x,localTop-.12,front+.016,span-.025,.045,.018,edge);}
  block(group,'full continuous laminate worktop',0,localTop-.027,0,w+.025,.054,depth+.025,worktop);
  for(const sign of [-1,1]){block(group,'counter end panel',sign*(w/2-.022),(localTop+.12)/2,0,.044,localTop-.15,depth-.035,skin);block(group,'cashier side drawer',sign*w*.25,localTop-.16,-depth/2-.012,w*.35,.18,.032,drawer);block(group,'drawer pull',sign*w*.25,localTop-.16,-depth/2-.033,w*.13,.023,.025,edge);}
  const tex=placard(title,subtitle,accent);textures.push(tex);const pm=new THREE.MeshStandardMaterial({map:tex,roughness:1});materials.push(pm);const geo=new THREE.PlaneGeometry(Math.min(w*.84,1.14),.28);geometry.push(geo);const sign=new THREE.Mesh(geo,pm);sign.name='attached shop service sign';sign.position.set(0,localTop*.58,front+.031);group.add(sign);
  // Real register at one end, leaving the other half for merchandise/bagging.
  const rp=group.localToWorld(new THREE.Vector3(-w*.26,localTop+.006,-depth*.08));const reg=addRegister(existing,rp.x,rp.y,rp.z);
  const rb=box(reg);stations.push({room,title,worktop:top,width:w,depth,registerBottom:rb.min.y,registerSupported:Math.abs(rb.min.y-top-.006)<.015});
 }
 for(const p of PROFILES)clad(p,root.getObjectByName(p[1],true),p[2]?root.getObjectByName(p[2],true):null);
 // Arcade checkout uses a new genuine desk in a clear room bay, not an arcade machine.
 const layout=applyAuthoredCollidersV111(buildGameplayLayoutV70({chapter:1}),building.authored),room=layout.rooms.find(r=>r.id==='sunburst_arcade'),candidate=desk.clone(true);layer.add(candidate);candidate.updateMatrixWorld(true);
 const d=dims(box(candidate)),hx=d.x/2+.04,hz=d.z/2+.04,choices=[];
 for(let z=room.z1+hz+.6;z<room.z2-hz-.6;z+=.5)for(let x=room.x1+hx+.6;x<room.x2-hx-.6;x+=.5){
  const b={id:'v188_arcade_checkout',kind:'retail-checkout-v188',minX:x-hx,maxX:x+hx,minZ:z-hz,maxZ:z+hz};
  if(layout.colliders.some(q=>b.minX<q.maxX+.22&&b.maxX>q.minX-.22&&b.minZ<q.maxZ+.22&&b.maxZ>q.minZ-.22))continue;
  if(!layout.canStand(x,z-hz-.75)||!layout.canStand(x,z+hz+.75))continue;
  if(Math.hypot(x+29,z+98.5)<3)continue;choices.push({x,z,b,score:Math.hypot(x+40.5,z+103)});
 }
 choices.sort((a,b)=>a.score-b.score);const spot=choices[0];if(!spot)throw Error('V188 no safe arcade checkout bay');
 candidate.name='v188_arcade_desk';groundAt(candidate,spot.x,0,spot.z);extra.push(spot.b);
 clad(['sunburst_arcade',null,null,'SUNBURST ARCADE','TOKENS  /  PRIZE REDEMPTION',0x584b60,1,1],candidate,null);
 // Food court has three genuine architectural concession counters already.
 for(const booth of building.shells.find(s=>s.level==='G').foodCourt.booths){
  const source=root.getObjectByName('v119_stall_'+booth.id+'_fixed_counter_worktop',true);
  if(!source)continue;const b=box(source),c=center(b),reg=addRegister(null,c.x,b.max.y+.006,c.z+.65);
  stations.push({room:'food_court',title:booth.name,worktop:b.max.y,width:b.max.z-b.min.z,depth:b.max.x-b.min.x,registerBottom:box(reg).min.y,registerSupported:Math.abs(box(reg).min.y-b.max.y-.006)<.015});
 }
 building.authored.retailCheckoutV188=extra;
 return {stations,extra,dispose(){for(const {o,position}of moves)o.position.copy(position);layer.removeFromParent();materials.forEach(m=>m.dispose());geometry.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());}};
}
