/** Original authored 1990s vending cabinet geometry and entrance dressing. No external assets. */
import * as THREE from '../vendor/three/build/three.module.js';
import {FACADE_V68} from './facade-plan-v68.mjs';
import {agedPlywood} from './weathered-facade-v68.js';
import {ENTRY_V180,LOBBY_V180,lobbyBoundsV180} from './entrance-lobby-v180.mjs';
export function renderEntranceLobbyV180(parent,plan=LOBBY_V180){
 const root=new THREE.Group();root.name='V180 actual public entrance lobby';parent.add(root);
 const overhead=new THREE.Group();overhead.name='V180 lobby overhead';root.add(overhead);
 const mats=[],textures=[],geo=new THREE.BoxGeometry(1,1,1),batches=new Map();
 const mat=(color,opts={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.92,...opts});mats.push(m);return m;};
 const steel=mat(0x4d5753,{metalness:.42}),dark=mat(0x222b28),wood=mat(0x79634c),rust=mat(0x6e3926),trim=mat(0x978d73,{metalness:.22}),rubber=mat(0x33362e),glass=mat(0x8faaa2,{transparent:true,opacity:.22,depthWrite:false,roughness:.38}),pale=mat(0xb4b19b),dead=mat(0x3d4240),paper=mat(0xb2a78d),stain=mat(0x575546),lens=mat(0x82958b,{emissive:0x89998b,emissiveIntensity:.20});
 const dummy=new THREE.Object3D();
 const part=(group,m,x,y,z,w,h,d,rz=0)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,0,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();let sets=batches.get(group);if(!sets){sets=new Map();batches.set(group,sets);}if(!sets.has(m))sets.set(m,[]);sets.get(m).push(dummy.matrix.clone());};
 const sign=(g,name,x,y,z,w,h,lines,bg='#293833',fg='#e0d4b6',yaw=0)=>{
  const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,256);ctx.strokeStyle='#a69a7955';ctx.lineWidth=5;ctx.strokeRect(9,9,494,238);ctx.textAlign='center';ctx.textBaseline='middle';lines.forEach((s,i)=>{ctx.fillStyle=fg;ctx.font='bold '+(lines.length===1?70: i===0?56:37)+'px Arial';ctx.fillText(s,256,lines.length===1?128:80+i*88,470);});for(let i=0;i<110;i++){ctx.fillStyle=i%2?'#1b211b24':'#d2c5a725';ctx.fillRect(i*137%512,i*79%256,2+i%8,1+i%4);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;textures.push(t);const m=mat(0xd0cbb9,{map:t,emissive:0x383a31,emissiveIntensity:.15});const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);mesh.name=name;mesh.position.set(x,y,z);mesh.rotation.y=yaw;g.add(mesh);return mesh;
 };
 const e=ENTRY_V180;
 // Both faces use the same world-space source boarding layout. The shell
 // remains a single locked 5.7m door bank; no duplicate walking collider.
 const board=FACADE_V68.boarded,inside=new THREE.Group();inside.name='v182_interior_boarded_face';root.add(inside);
 const plywood=agedPlywood();textures.push(plywood);const plywoodMat=mat(0xc0b49c,{map:plywood,side:THREE.DoubleSide}),beam=mat(0x79644a),nailMat=mat(0x424c4a,{metalness:.7,roughness:.7});
 const surface=e.frontZ-.23,faceZ=surface-.014,braceZ=surface-.080;
 for(const p of board.panels){
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(p.width-.027,board.height-.08),plywoodMat);mesh.name='v182_inside_plywood_'+p.id;mesh.position.set(p.x,board.planeY,faceZ);mesh.receiveShadow=true;inside.add(mesh);
  for(const y of [.24,5.38])for(const dx of [-p.width/2+.13,p.width/2-.13]){const nail=new THREE.Mesh(new THREE.CylinderGeometry(.049,.049,.028,8),nailMat);nail.name='v182_inside_fastener_'+p.id;nail.rotation.x=Math.PI/2;nail.position.set(p.x+dx,y,faceZ-.020);inside.add(nail);}
 }
 for(const b of board.braces){const [x1,y1]=b.from,[x2,y2]=b.to,dx=x2-x1,dy=y2-y1;const brace=new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(dx,dy),b.width,.13),beam);brace.name='v182_inside_brace_'+b.id;brace.position.set((x1+x2)/2,(y1+y2)/2,braceZ);brace.rotation.z=Math.atan2(dy,dx);brace.receiveShadow=true;inside.add(brace);
  for(const t of [.08,.92]){const nail=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.018,8),nailMat);nail.name='v182_brace_fastener_'+b.id;nail.rotation.x=Math.PI/2;nail.position.set(x1+t*dx,y1+t*dy,braceZ-.071);inside.add(nail);}
 }
 for(const x of [e.x1-.13,e.x2+.13])part(root,steel,x,board.height/2,surface-.07,.22,board.height+.10,.16);
 part(root,steel,e.x,board.height+.09,surface-.07,board.width+.43,.18,.16);
 sign(root,'public_entry_closed_notice',-3.70,2.25,surface-.035,1.62,.68,['PUBLIC ENTRANCE','CLOSED'], '#554631','#e9d9b8',Math.PI);
 // Open lobby: no intermediate glazing, frame or overhead doorway.
 part(root,rubber,e.x,.012,-25.1,7.8,.024,2.9);for(let i=0;i<23;i++)part(root,dark,e.x,.027,-26.4+i*.115,7.7,.008,.024);
 for(let i=0;i<5;i++)part(root,stain,-10.5+(i-2)*.56,.014,-29.5-i*.16,.36,.008,.20,.1*i);
 // Each machine is constructed at actual cabinet dimensions. Front is local +Z.
 const cabinetRecords=[];
 for(const f of plan.machines){const g=new THREE.Group();g.name=f.id;g.position.set(f.x,0,f.z);g.rotation.y=f.yaw;root.add(g);const body=mat(f.color),z=f.d/2-.045,w=f.w,h=f.h;
  part(g,dark,0,.075,0,w*.89,.15,f.d*.90);part(g,body,0,h/2,0,w,h-.08,f.d-.09);
  part(g,steel,0,h-.05,0,w,.095,f.d);part(g,steel,0,.20,z,w,.095,.09);for(const x of [-w/2+.035,w/2-.035])part(g,steel,x,h/2,z,.07,h-.14,.09);
  sign(g,f.id+'_brand',-.075,h-.35,z+.048,w*.73,.39,[f.label],f.kind==='snacks'?'#3a4940':f.condition==='rusted'?'#705d38':'#593c36');
  part(g,dark,w*.36,1.12,z+.014,w*.19,.78,.065);part(g,trim,w*.36,1.40,z+.052,.105,.035,.025);part(g,f.condition==='dirty'?lens:dead,w*.36,1.29,z+.052,.11,.075,.025);
  for(let j=0;j<7;j++)part(g,trim,w*.36,1.15-j*.065,z+.051,.065,.036,.02);
  part(g,dark,-.08,.35,z+.016,w*.68,.29,.075);part(g,steel,-.08,.21,z+.053,w*.68,.06,.025);for(let j=0;j<6;j++)part(g,dark,-w*.33+j*w*.13,.10,z+.032,.055,.025,.02);
  if(f.kind==='snacks'){part(g,dark,-.10,1.12,z+.012,w*.68,.91,.07);for(let row=0;row<4;row++){part(g,trim,-.10,.79+row*.22,z+.051,w*.63,.035,.04);for(let col=0;col<4;col++)if((row+col*3)%5===0)part(g,paper,-w*.37+col*.15,.86+row*.22,z+.066,.095,.11,.025);}part(g,glass,-.10,1.35,z+.068,w*.67,.38,.018);for(let k=0;k<6;k++)part(g,trim,-.10+(k%3-1)*.10,1.25+(k%2)*.15,z+.081,.012,.23,.008,k*.54);part(g,rust,-.25,.78,z+.064,.28,.12,.02,-.2);}
  else{for(let row=0;row<4;row++){part(g,trim,-.10,1.42-row*.20,z+.014,w*.64,.16,.045);part(g,body,-.14,1.42-row*.20,z+.042,w*.48,.125,.022);part(g,pale,w*.15,1.42-row*.20,z+.046,.065,.065,.025);}}
  const count=f.condition==='dirty'?12:35;
  for(let j=0;j<count;j++){const x=((j*37%101)/100-.5)*w*.85,y=.17+(j*71%103)/103*(h-.30);part(g,f.condition==='rusted'&&j%3===0?rust:stain,x,y,z+.047,.025+(j%4)*.025,.018+(j%7)*.035,.007,(j%5-2)*.13);}
  if(f.condition==='rusted'){part(g,rust,-w*.37,.26,z+.050,w*.21,.34,.014);part(g,dark,-w*.37,.29,z+.061,.11,.21,.008);}
  cabinetRecords.push({id:f.id,kind:f.kind,condition:f.condition,height:h,collider:lobbyBoundsV180(f)});
 }
 // Disused public information counter, integrated wall notices and ceiling light housings.
 const f=plan.info;part(root,dark,f.x,.49,f.z,f.w,.98,f.d);part(root,trim,f.x,1.06,f.z,f.w,.12,f.d);part(root,steel,f.x,.10,f.z+.46,f.w,.16,.035);
 sign(root,'information_desk_label',f.x,.69,f.z+.458,1.95,.35,['INFORMATION'],'#394e43');
 sign(root,'public_information_notice',-16.86,2.12,-39.7,1.65,.72,['MALL HOURS','CLOSED UNTIL FURTHER NOTICE'],'#534d3e','#e0d8b9',Math.PI/2);
 for(const [i,x,z]of [[0,-10.5,-25],[1,-10.5,-31.8],[2,-10.5,-38.2],[3,1.8,-31.8],[4,1.8,-38.2]]){part(overhead,steel,x,e.ceilingY-.16,z,1.34,.14,.38);part(overhead,i===1||i===4?lens:dead,x,e.ceilingY-.242,z,1.18,.025,.29);}
 // Small grounded paper fragments, empty approach and damp staining, not navigational clutter.
 for(let i=0;i<45;i++){const x=-15.5+(i*59%180)/10,z=-40.8+(i*83%110)/10;if(x>-12.8&&x<-8.2&&z>-30)continue;part(root,i%4===0?stain:paper,x,.009,z,.07+i%4*.035,.009,.08+i%5*.025);}
 for(const [g,sets]of batches)for(const [m,instances]of sets){const mesh=new THREE.InstancedMesh(geo,m,instances.length);mesh.name='v180_batched_'+g.name;instances.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;g.add(mesh);}
 const manifest={version:182,entrance:{x:e.x,frontZ:e.frontZ,innerZ:e.innerZ,width:e.x2-e.x1,clearWidth:e.openingX2-e.openingX1,boarded:true,height:e.height,ceilingY:e.ceilingY,mallJunctionZ:e.mallJunctionZ,mirroredPanels:board.panels.length,mirroredBraces:board.braces.length},machines:cabinetRecords,info:f.id,batches:[...batches.values()].reduce((n,s)=>n+s.size,0),extraLights:0};
 if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('architectureQA'))window.__PINEWOOD_LOBBY_V180__={manifest,root};
 return {root,overhead,manifest,dispose(){root.removeFromParent();geo.dispose();root.traverse(o=>{if(o.isMesh&&o.geometry!==geo)o.geometry.dispose()});mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
