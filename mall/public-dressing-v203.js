/** V203 shared published environment dressing. Genuine pinned local props,
 * original authored coin-op chairs, retail millwork and printed artwork.
 * No Builder draft, new emissive lights, physics proxies or runtime network.
 */
import * as THREE from '../vendor/three/build/three.module.js';
import {GLTFLoader} from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from '../vendor/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {buildGameplayLayoutV70} from './gameplay-layout-v70.mjs';
import {applyAuthoredCollidersV111} from './authored-colliders-v111.mjs';
import {panelApproachV177} from './chapter1-wall-panels-v141.mjs';
import {planMassageClusterV204} from './massage-cluster-v204.mjs';
import {FLOOR_PROP_GAP_V204, floorHeightV204} from './floor-depth-v204.mjs';
import {createBuilderMaterialEnhancerV91} from '../builder/prop-materials-v91.js';
import {finishRuntimePropV233,inspectRuntimePropV233} from './prop-finishes-v233.mjs';
import {loadingSlicerV194} from './responsive-loading-v194.mjs';
const E='assets/vendor/builder/models/era-v87/',V='assets/vendor/builder/vestibule-v98/models/',F='assets/vendor/builder/models/furniture-kit/',R='assets/vendor/builder/models/retro-arcade-and-mall-1989/three-d-retro-arcade-and-mall-1989-retro-arcade-and-mall-1989-';
const ASSETS={magazines:E+'period-magazines.glb',rubble:E+'tile-rubble-pile.glb',bin:E+'spilled-trash-can.glb',payphones:R+'payphone-bank-101247c7.glb',cart:V+'utility-push-cart.glb',cone:V+'weathered-traffic-cone.glb',toolchest:V+'rolling-tool-chest.glb',box:F+'kenney-furniture-kit-cardboardboxopen.glb',computer:E+'retro-crt-pc-1990s.glb'};
const bounds=o=>new THREE.Box3().setFromObject(o);
const intersect=(a,b,p=.0)=>a.minX<b.maxX+p&&a.maxX>b.minX-p&&a.minZ<b.maxZ+p&&a.maxZ>b.minZ-p;
const footprint=(b,id)=>({id,kind:'v203-public-solid',minX:b.min.x-.035,maxX:b.max.x+.035,minZ:b.min.z-.035,maxZ:b.max.z+.035});
const reserve=(b,p,pad)=>p.x>b.minX-pad&&p.x<b.maxX+pad&&p.z>b.minZ-pad&&p.z<b.maxZ+pad;
const print=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};
const rnd=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
export async function mountPublicDressingV203(building){
 const root=new THREE.Group();root.name='V203 abandoned public services and retail islands';building.geometryGroups.G.add(root);
 const materials=new Set(),geometries=new Set(),textures=new Set(),models=new Map(),groups=[],solids=[],posters=[],scatter=[],omitted=[],supports=[],extra=[];
 const cardboardEnhancer=createBuilderMaterialEnhancerV91();
 const checkpoint=loadingSlicerV194(),loader=new GLTFLoader(),layout=applyAuthoredCollidersV111(buildGameplayLayoutV70({chapter:1}),building.authored);
 const protectedSites=[...layout.storyAnchors,...['A','B','C'].map(panelApproachV177).filter(Boolean),{x:6,z:-81},{x:17,z:-113},{x:12.5,z:-32.75},{x:10,z:-41.4},{x:10,z:-40.8},{x:12,z:-23.6},{x:-2,z:-44},{x:-2,z:-38},{x:-10.5,z:-30},{x:-10.5,z:-26},{x:-10.5,z:-24},{x:-13,z:-32},{x:.8,z:-34.8}];
 const mat=(c,opts={})=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:.91,...opts});materials.add(m);return m;};
 const cube=new THREE.BoxGeometry(1,1,1),round=new RoundedBoxGeometry(1,1,1,2,.13);geometries.add(cube);geometries.add(round);
 const metal=mat(0x414846,{metalness:.52}),rubber=mat(0x252725),vinyl=mat(0x535450),brown=mat(0x655145),foam=mat(0xa39365),rust=mat(0x684131),plastic=mat(0x807d6e),wood=mat(0x756552),glass=mat(0x71857f,{metalness:.35,roughness:.45}),dark=mat(0x283431),paper=mat(0xa9a18b);
 const part=(g,name,x,y,z,w,h,d,m,rounded=false,rx=0,rz=0)=>{const o=new THREE.Mesh(rounded?round:cube,m);o.name=name;o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);o.receiveShadow=true;g.add(o);return o;};
 const artwork=(lines,base,ink,seed=1,torn=false)=>print(384,512,(c,w,h)=>{const random=rnd(seed);c.fillStyle=base;c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,h*(torn?.80:1));c.lineTo(w*.84,h*(torn?.77:1));c.lineTo(w*.74,h*(torn?.94:1));c.lineTo(w*.58,h);c.lineTo(0,h);c.closePath();c.clip();c.fillRect(0,0,w,h);c.strokeStyle=ink;c.globalAlpha=.75;c.lineWidth=4;c.strokeRect(14,14,w-28,h-28);c.textAlign='center';c.fillStyle=ink;lines.forEach((s,i)=>{c.font='bold '+(i===0?43:i===1?29:22)+'px Arial';c.fillText(s,w/2,110+i*85,w-45);});for(let i=0;i<420;i++){c.fillStyle=i%2?'#201b1730':'#d9ccb52c';c.fillRect(random()*w,random()*h,2+random()*17,1+random()*6);}c.globalAlpha=.7;c.strokeStyle='#e8dbc060';c.beginPath();c.moveTo(4,h*.61);c.lineTo(w*.4,h*.65);c.lineTo(w*.95,h*.64);c.stroke();});
 function label(g,name,lines,x,y,z,w,h,base='#3a4943',ink='#d7cbb0',seed=1,torn=false){
  const t=artwork(lines,base,ink,seed,torn);textures.add(t);
  const m=mat(0xd8d2c0,{map:t,alphaTest:.1,side:THREE.DoubleSide});const geom=new THREE.PlaneGeometry(w,h);geometries.add(geom);
  const o=new THREE.Mesh(geom,m);o.name=name;o.position.set(x,y,z);g.add(o);return o;
 }
 async function load(){await Promise.all(Object.entries(ASSETS).map(async([key,path])=>{const gltf=await loader.loadAsync(new URL('../'+path,import.meta.url).href);const cache=new Map();gltf.scene.traverse(o=>{if(!o.isMesh)return;geometries.add(o.geometry);const age=m=>{if(cache.has(m))return cache.get(m);const aged=m.clone();if(aged.color)aged.color.multiplyScalar(.72);if('roughness'in aged)aged.roughness=Math.max(.75,aged.roughness);if('emissiveIntensity'in aged)aged.emissiveIntensity=0;materials.add(aged);materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);cache.set(m,aged);return aged;};o.material=Array.isArray(o.material)?o.material.map(age):age(o.material);o.castShadow=false;o.receiveShadow=true;});if(key==='box'){await finishRuntimePropV233(gltf.scene,path,cardboardEnhancer);gltf.scene.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});}models.set(key,gltf.scene);}));}
 function fit(key,height,maxW=Infinity,maxD=Infinity,yaw=0){const o=models.get(key).clone(true);o.rotation.y=yaw;o.updateMatrixWorld(true);const b=bounds(o),s=b.getSize(new THREE.Vector3());const k=Math.min(height/Math.max(s.y,.001),maxW/Math.max(s.x,.001),maxD/Math.max(s.z,.001));if(!Number.isFinite(k)||k<=0)throw Error('V203 invalid pinned '+key);o.scale.setScalar(k);return o;}
 function ground(o,x,z,y=0){o.position.set(0,0,0);o.updateMatrixWorld(true);const b=bounds(o),c=b.getCenter(new THREE.Vector3());o.position.set(x-c.x,y-b.min.y,z-c.z);o.updateMatrixWorld(true);return bounds(o);}
 function allowed(b,room){
  const r=layout.rooms.find(v=>v.id===room),c=footprint(b,'probe');if(!r||c.minX<r.x1+.20||c.maxX>r.x2-.20||c.minZ<r.z1+.20||c.maxZ>r.z2-.20)return false;
  if(layout.colliders.some(v=>intersect(c,v,.30)))return false;
  if(protectedSites.some(p=>reserve(c,p,1.35)))return false;
  if(room==='service_vestibule'&&(c.minX<13.95&&c.maxX>10.75&&c.minZ< -24.7&&c.maxZ> -40.1||c.minZ< -39.0&&c.minX<12.0))return false;
  if(room==='west_gallery'&&c.minX< -18.7&&c.maxX> -21.3||room==='east_gallery'&&c.minX<21.3&&c.maxX>18.7)return false;
  if(room==='central_gallery'&&Math.hypot(Math.max(c.minX,Math.min(0,c.maxX)),Math.max(c.minZ,Math.min(-71,c.maxZ))+71)<6.3)return false;
  if(room==='boarded_lobby'&&(c.minZ< -41.5||c.minX< -8&&c.maxX> -13&&c.maxZ> -30))return false;
  for(const p of layout.shell.portals){if(p.type!=='doorway')continue;const gap=p.axis==='x'?{minX:p.at-1.2,maxX:p.at+1.2,minZ:p.start-.5,maxZ:p.end+.5}:{minZ:p.at-1.2,maxZ:p.at+1.2,minX:p.start-.5,maxX:p.end+.5};if(intersect(c,gap))return false;}
  return true;
 }
 function place(id,kind,room,o,x,z,condition='weathered',asset=null){
  const candidates=[];for(const dx of [0,-.65,.65,-1.3,1.3,-2,2,-3,3,-4,4])for(const dz of [0,-.65,.65,-1.3,1.3,-2,2,-3,3,-4,4])candidates.push({x:x+dx,z:z+dz,d:Math.hypot(dx,dz)});
  candidates.sort((a,b)=>a.d-b.d);let b,spot;
  for(const p of candidates){b=ground(o,p.x,p.z,(floorHeightV204(layout.shell.floorPlates,p.x,p.z)??0)+FLOOR_PROP_GAP_V204);if(allowed(b,room)){spot=p;break;}}
  if(!spot){omitted.push({id,reason:'no safe footprint'});return null;}
  o.name=id;root.add(o);groups.push(o);const collider=footprint(b,id);layout.colliders.push(collider);extra.push(collider);
  solids.push({id,kind,room,condition,asset,position:[spot.x,spot.z],size:b.getSize(new THREE.Vector3()).toArray(),grounded:Math.abs(b.min.y-FLOOR_PROP_GAP_V204)<.001,baseY:b.min.y,collision:true,bounds:collider});return o;
 }
 function chair(id,broken,yaw){
  const g=new THREE.Group();g.rotation.y=yaw;const seat=broken?brown:vinyl;
  part(g,'steel pedestal',0,.10,0,.82,.19,1.03,metal,true);part(g,'motor cabinet',0,.31,-.08,.81,.42,.86,rubber,true);
  part(g,'thick seat cushion',0,.57,.10,.57,.19,.59,seat,true,-.12);
  part(g,'reclining back shell',0,1.01,-.30,.80,.92,.31,rubber,true,-.26);
  part(g,'reclined padded back',0,.99,-.14,.61,.81,.24,seat,true,-.26);
  part(g,'head pillow',0,1.35,-.24,.58,.21,.27,seat,true,-.26);
  for(const side of [-1,1]){part(g,'upholstered armrest',side*.34,.78,.08,.18,.33,.72,seat,true);part(g,'arm seam',side*.34,.955,.08,.16,.014,.58,dark,true);}
  part(g,'leg massage cradle',0,.37,.55,.65,.47,.37,rubber,true,.22);for(const side of [-1,1])part(g,'foot pocket',side*.16,.31,.70,.27,.30,.33,seat,true,.22);
  part(g,'coin acceptor',.34,.95,.26,.14,.06,.24,metal,true);part(g,'coin slot',.34,.985,.22,.055,.006,.018,dark);
  label(g,'coin-operated tariff',['MASSAGE','$1 / 3 MIN'],.34,.96,.40,.16,.16,'#5b5a50','#d9cbb4',3);
  if(broken){part(g,'split upholstery exposing foam',.12,.60,.30,.23,.045,.21,foam,true,.02,.13);part(g,'torn back vinyl',-.16,1.02,-.004,.19,.25,.012,foam,false,-.26,.14);part(g,'damaged side cover',-.42,.30,.02,.025,.29,.32,rust,false,0,.15);label(g,'out of order card',['OUT OF','ORDER'],0,1.18,.02,.34,.26,'#b5ab8e','#543c31',8,true);}
  return g;
 }
 function island(title,subtitle,broken,yaw){
  const g=new THREE.Group();g.rotation.y=yaw;
  // U-shaped shuttered island with central cashier space, actual counters
  // and clear top, not an oversized block in the main circulation lane.
  for(const [x,z,w,d]of [[0,.68,2.65,.54],[-1.06,-.14,.53,1.17],[1.06,-.14,.53,1.17]]){
   part(g,'aged laminate cabinet',x,.45,z,w,.86,d,wood);part(g,'dark base toe kick',x,.095,z,w+.035,.13,d+.03,dark);
   part(g,'work surface',x,.93,z,w+.06,.09,d+.05,plastic);
  }
  part(g,'front display shelf',0,1.11,.69,2.37,.045,.42,plastic);
  for(const x of [-1.17,1.17])part(g,'display frame',x,1.13,.69,.055,.35,.46,metal);
  part(g,'dusty display glass',0,1.28,.69,2.37,.035,.46,glass);
  for(let i=0;i<5;i++)part(g,'empty product divider',-.94+i*.47,1.12,.75,.018,.23,.31,metal);
  for(const x of [-1.18,1.18])part(g,'sign support',x,1.57,-.49,.075,1.31,.075,metal);
  part(g,'overhead old sign board',0,2.14,-.49,2.49,.44,.15,dark);
  label(g,'tenant sign',[title,subtitle],0,2.14,-.405,2.31,.37,'#3f5050','#d8cba8',19);
  label(g,'closed paper notice',['CLOSED','NO SERVICE'],.61,1.13,1.0,.32,.26,'#b5a68b','#584337',12,true);
  if(broken){part(g,'slipped display frame',-.48,1.35,.7,.73,.033,.37,metal,false,0,.16);part(g,'peeled laminate',.75,.40,.96,.28,.28,.015,rust,false,0,-.12);}
  return g;
 }
 try{
  await load();await checkpoint(true);
  // Prefer measured originals for real objects rather than generated
  // approximations. The bespoke chairs/islands above are original designs.
  place('v203_lobby_payphone','payphone','boarded_lobby',fit('payphones',1.95,2.0,.85,Math.PI/2),-15.8,-36.7,'disconnected',ASSETS.payphones);
  place('v203_lobby_magazine_box','discarded-carton','boarded_lobby',fit('box',.55,.74,.70,.30),-12.9,-37.8,'collapsed',ASSETS.box);
  place('v203_lobby_spilled_bin','spilled-bin','boarded_lobby',fit('bin',.79,1.20,.85,.5),-4.2,-30.8,'spilled',ASSETS.bin);
  place('v203_vestibule_tool_chest','maintenance-storage','service_vestibule',fit('toolchest',1.04,.86,.63,Math.PI/2),15.2,-38.3,'weathered',ASSETS.toolchest);
  place('v203_vestibule_cone','maintenance-cone','service_vestibule',fit('cone',.64,.43,.43),15.1,-24.1,'scuffed',ASSETS.cone);
  place('v203_vestibule_cart','maintenance-cart','service_vestibule',fit('cart',1.06,1.0,.72,Math.PI/2),15.0,-40.0,'abandoned',ASSETS.cart);
  place('v203_island_watch','retail-island','west_gallery',island('WATCH STOP','BATTERIES / REPAIRS',true,Math.PI/2),-24,-87.6,'broken display');
  place('v203_island_gifts','retail-island','east_gallery',island('GIFT WRAP','CARDS & RIBBON',false,-Math.PI/2),24,-73,'closed');
  place('v203_island_accessories','retail-island','central_gallery',island('PHONE STOP','CASES / ACCESSORIES',true,Math.PI),-3.3,-48,'stripped');
  // Keep the group intact: plan all four real models at once, with a
  // clear approach aisle on BOTH facing sides. Never scatter a fallback.
  const chairs=[0,1,2,3].map(i=>chair(i,i===1||i===2,i<2?0:Math.PI));
  const chairBoxes=chairs.map(o=>footprint(ground(o,0,0,FLOOR_PROP_GAP_V204),'probe'));
  const chairSize={w:Math.max(...chairBoxes.map(b=>b.maxX-b.minX)),d:Math.max(...chairBoxes.map(b=>b.maxZ-b.minZ))};
  const cluster=planMassageClusterV204(layout,chairSize,protectedSites);
  if(!cluster)throw Error('V204 no safe complete four-chair seating pocket');
  for(let i=0;i<4;i++){
   const p=cluster.chairs[i],o=chairs[i],id='v204_massage_'+i;
   o.rotation.y=p.yaw;
   const b=ground(o,p.x,p.z,(floorHeightV204(layout.shell.floorPlates,p.x,p.z)??0)+FLOOR_PROP_GAP_V204);
   const collider=footprint(b,id);
   if(!allowed(b,cluster.room)||layout.colliders.some(c=>intersect(c,collider,.12)))throw Error('V204 measured chair violates planned clearance '+id);
   o.name=id;root.add(o);groups.push(o);extra.push(collider);layout.colliders.push(collider);
   solids.push({id,kind:'massage',cluster:'v204_massage_station',room:cluster.room,condition:i===1||i===2?'broken':'disconnected',position:[p.x,p.z],yaw:p.yaw,size:b.getSize(new THREE.Vector3()).toArray(),baseY:b.min.y,grounded:Math.abs(b.min.y-FLOOR_PROP_GAP_V204)<.001,collision:true,bounds:collider});
  }
  // Make the locked observation office read as a real abandoned reception:
  // fit the already-vendored CRT to the actual existing desk surface.
  const desk=building.group.getObjectByName('cc0_checkpoint_counter_desk');
  if(desk){desk.updateWorldMatrix(true,true);const b=bounds(desk),c=b.getCenter(new THREE.Vector3()),o=fit('computer',.39,.64,.45,-Math.PI/2);
   const ray=new THREE.Raycaster(new THREE.Vector3(c.x,b.max.y+.2,c.z),new THREE.Vector3(0,-1,0));const hit=ray.intersectObject(desk,true)[0];
   if(hit&&hit.point.y>b.min.y+.35){const fitted=ground(o,c.x,c.z,hit.point.y+.004);if(fitted.min.x>=b.min.x-.02&&fitted.max.x<=b.max.x+.02&&fitted.min.z>=b.min.z-.02&&fitted.max.z<=b.max.z+.02){o.name='v203_checkpoint_real_CRT';root.add(o);groups.push(o);supports.push({id:o.name,asset:ASSETS.computer,bottom:fitted.min.y,surface:hit.point.y,supported:true});}else omitted.push({id:'checkpoint CRT',reason:'desk footprint too small'});}
   else omitted.push({id:'checkpoint CRT',reason:'no real desk support'});}
  // Actual wall faces only, with conservative reserved breaker separation.
  const faces=[];building.group.traverse(o=>{if(o.isMesh&&o.visible&&(o.userData.boundary||/^v164_(?:face_|interior_face_|east_face_|service_face_|exterior_face_)/.test(o.name))&&!Array.isArray(o.material)&&!o.material?.transparent)faces.push(o);});
  const messages=[['FALLOW’S','FINAL CLEARANCE','UP TO 70% OFF'],['VIDEO PLANET','WEEKEND RENTALS','BE KIND / REWIND'],['SUNBURST','HIGH SCORE','TOKENS AVAILABLE'],['PINEWOOD MALL','HOLIDAY HOURS','SEE DIRECTORY'],['CASSETTE CASTLE','NEW RELEASES','CDS / CASSETTES'],['FOOD COURT','LUNCH SPECIAL','11 AM - 2 PM'],['MALL SERVICES','LOST & FOUND','INFORMATION DESK']];
  const maintenance=[['CONTRACTORS','SIGN IN AT DESK','KEEP PASSAGE CLEAR'],['FACILITIES','WORK PERMITS','RETURN KEYS HERE'],['ELECTRICAL','AUTHORIZED STAFF','REPORT FAULTS'],['AFTER HOURS','RADIO CHECK','NO PUBLIC ACCESS'],['DELIVERIES','SERVICE ACCESS','DO NOT BLOCK DOOR']];
  let serial=0;
  for(const [room,count]of [['boarded_lobby',7],['service_vestibule',5],['central_gallery',4],['west_gallery',6],['east_gallery',6]]){
   const candidates=[];
   for(const w of layout.shell.walls){if(w.bottom!==0||w.top<2.45||w.end-w.start<1.6||/glass|shutter|boarded|header|spandrel|gate|kick|railing/.test(w.role))continue;
    for(const n of [-1,1])for(let u=w.start+.8;u<w.end-.75;u+=2.1){const normal=w.axis==='x'?new THREE.Vector3(n,0,0):new THREE.Vector3(0,0,n);const point=w.axis==='x'?new THREE.Vector3(w.at+n*w.thickness/2,1.86,u):new THREE.Vector3(u,1.86,w.at+n*w.thickness/2);
     const front=point.clone().addScaledVector(normal,.95);if(layout.roomAt(front.x,front.z)!==room||!layout.canStand(front.x,front.z))continue;
     if(room==='service_vestibule'&&(front.x<11.25||front.x>13.45||front.z>-25.5||front.z< -36.1))continue;
     if(protectedSites.some(p=>Math.hypot(p.x-point.x,p.z-point.z)<2.1))continue;
     candidates.push({point,normal,w,score:room==='service_vestibule'?Math.abs(front.z+30):((Math.abs(u*79+w.at*13))%31)});
    }
   }
   candidates.sort((a,b)=>a.score-b.score||a.w.id.localeCompare(b.w.id));let made=0;
   for(const c of candidates){if(made>=count)break;if(posters.some(p=>Math.hypot(p.x-c.point.x,p.z-c.point.z)<1.35))continue;
    const ray=new THREE.Raycaster(c.point.clone().addScaledVector(c.normal,.24),c.normal.clone().negate(),0,.48);
    const hit=ray.intersectObjects(faces,false)[0];if(!hit)continue;
    const list=room==='service_vestibule'?maintenance:messages,lines=list[(serial+made)%list.length],w=.63+(serial%3)*.12,h=w*1.23;
    const plane=label(root,'v203_poster_'+serial,lines,hit.point.x+c.normal.x*.008,1.86,hit.point.z+c.normal.z*.008,w,h,['#6c5143','#455953','#656048','#52606d'][serial%4],'#dbd0b1',serial+8,serial%3!==0);
    plane.rotation.y=Math.atan2(c.normal.x,c.normal.z);plane.rotation.z=(serial%5-2)*.025;groups.push(plane);
    posters.push({id:plane.name,room,wall:c.w.id,x:plane.position.x,z:plane.position.z,condition:serial%3===0?'faded':'torn',text:lines,supported:true});serial++;made++;
   }
   await checkpoint();
  }
  // Distinct, irregular floor litter and staining, grouped by material per
  // room for low draw overhead. Alpha-tested shapes instead of flat squares.
  const types=['receipt','flyer','ticket','cardboard','water','mud','footprints'];
  const floorMats=types.map((kind,i)=>{const t=print(128,128,(c,w,h)=>{const random=rnd(62+i);if(i<4){c.fillStyle=['#c0b9a2','#a2a08a','#ba9d73','#8c7256'][i];c.beginPath();c.moveTo(12,8);c.lineTo(112,15);c.lineTo(115,99);c.lineTo(76,115);c.lineTo(39,104);c.lineTo(9,120);c.closePath();c.fill();c.fillStyle='#4a463d88';for(let j=0;j<7;j++)c.fillRect(20,25+j*10,22+random()*63,2);c.strokeStyle='#e1d6ba77';c.beginPath();c.moveTo(10,57);c.lineTo(114,70);c.stroke();}else{for(let j=0;j<65;j++){const a=random()*Math.PI*2,r=Math.sqrt(random())*49,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;c.fillStyle=i===4?'#252c2570':i===5?'#453a2a77':'#34372e66';c.beginPath();c.ellipse(x,y,4+random()*13,2+random()*7,a,0,Math.PI*2);c.fill();}}});textures.add(t);return mat(0xc5bba2,{map:t,alphaTest:.25,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});});
  const plane=new THREE.PlaneGeometry(1,1);geometries.add(plane);
  for(const [room,count]of [['boarded_lobby',60],['service_vestibule',22],['central_gallery',28],['west_gallery',28],['east_gallery',28]]){
   const r=layout.rooms.find(x=>x.id===room),random=rnd(room.length*147+count),batches=types.map(()=>[]),dummy=new THREE.Object3D();
   for(let i=0;i<count;i++){const x=r.x1+.42+random()*(r.x2-r.x1-.84),z=r.z1+.42+random()*(r.z2-r.z1-.84);if(!layout.canStand(x,z,.08))continue;if(room==='service_vestibule'&&x<11.22||room==='service_vestibule'&&x>13.48)continue;const kind=i%types.length,s=kind<4?.14+random()*.20:.36+random()*.88;dummy.position.set(x,(floorHeightV204(layout.shell.floorPlates,x,z)??0)+.012+(i%7)*.001,z);dummy.rotation.set(-Math.PI/2,0,random()*Math.PI*2);dummy.scale.set(s,s*(kind===0?1.8:.72+random()*.65),1);dummy.updateMatrix();batches[kind].push(dummy.matrix.clone());}
   batches.forEach((items,i)=>{if(!items.length)return;const o=new THREE.InstancedMesh(plane,floorMats[i],items.length);o.name='v203_floor_'+room+'_'+types[i];items.forEach((m,k)=>o.setMatrixAt(k,m));o.instanceMatrix.needsUpdate=true;o.receiveShadow=true;root.add(o);groups.push(o);scatter.push({room,kind:types[i],count:items.length});});
  }
  // Low debris piles (below ankle height) are cosmetic, never ghost solid
  // furniture, and avoid the protected circulation path.
  for(const [i,room,x,z,key]of [[0,'boarded_lobby',-13.1,-35.8,'magazines'],[1,'boarded_lobby',-5.9,-29.2,'rubble'],[2,'service_vestibule',12.9,-34.7,'magazines'],[3,'west_gallery',-25.6,-90.2,'magazines'],[4,'east_gallery',26,-81.4,'rubble']]){
   if(!layout.canStand(x,z,.23))continue;const o=fit(key,.075,.55,.55,.71*i),b=ground(o,x,z,(floorHeightV204(layout.shell.floorPlates,x,z)??0)+FLOOR_PROP_GAP_V204);o.name='v203_floor_prop_'+i;root.add(o);groups.push(o);scatter.push({room,kind:key,count:1,asset:ASSETS[key],grounded:Math.abs(b.min.y-FLOOR_PROP_GAP_V204)<.001,baseY:b.min.y});
  }
  building.authored.publicDressingV203=extra;
  const manifest={version:204,cartonFinish:groups.filter(o=>o.name==='v203_lobby_magazine_box').flatMap(inspectRuntimePropV233),cluster,solids,posters,scatter,supports,omitted,resources:{groups:groups.length,materials:materials.size,geometries:geometries.size,textures:textures.size,addedLights:0}};
  return {manifest,renderGroups:groups,dispose(){root.removeFromParent();cardboardEnhancer.dispose();for(const t of textures)t.dispose();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();}};
 }catch(e){root.removeFromParent();cardboardEnhancer.dispose();for(const t of textures)t.dispose();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();throw e;}
}
