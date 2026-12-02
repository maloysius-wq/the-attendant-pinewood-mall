/** Original authored 1990s vending cabinet geometry and entrance dressing. No external assets. */
import * as THREE from '../vendor/three/build/three.module.js';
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
 // Real door leaves, kick plates, mullions and inside-facing boarding follow the facade width.
 for(let i=0;i<6;i++){const x=e.x1+.8+i*1.6;part(root,wood,x,1.84,e.frontZ-.245,1.54,3.26,.025);part(root,steel,x,0.19,e.frontZ-.29,1.50,.30,.05);part(root,steel,x,2.97,e.frontZ-.29,1.54,.09,.07);part(root,steel,x+.76,1.65,e.frontZ-.30,.07,3.30,.09);part(root,trim,x,1.13,e.frontZ-.34,.65,.065,.11);part(root,wood,x,1.85,e.frontZ-.29,1.83,.12,.04,i%2?.44:-.44);}
 for(const x of [e.x1,e.x2])part(root,steel,x,1.68,e.frontZ-.30,.14,3.36,.12);
 part(root,steel,e.x,3.30,e.frontZ-.30,9.6,.12,.12);
 sign(root,'public_entry_closed_notice',e.x,2.06,e.frontZ-.38,1.62,.68,['PUBLIC ENTRANCE','CLOSED'], '#554631','#e9d9b8',Math.PI);
 // Inner bank is physically open in the centre; side glazing is a real shell collider.
 for(const x of [e.x1,-14.05,e.openingX1,e.openingX2,-6.95,e.x2])part(root,steel,x,1.33,e.innerZ,.09,2.66,.17);
 for(const x of [-14.05,-6.95]){part(root,steel,x,.17,e.innerZ,2.48,.28,.14);part(root,trim,x,1.10,e.innerZ-.10,1.1,.055,.085);}
 part(root,steel,e.x,2.66,e.innerZ,9.6,.13,.22);
 sign(root,'main_entrance_header',e.x,2.97,e.innerZ-.136,3.6,.46,['MAIN ENTRANCE'], '#283b36','#d9d0b4',Math.PI);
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
 for(const [i,x,z]of [[0,-10.5,-25],[1,-10.5,-31.8],[2,-10.5,-38.2],[3,1.8,-31.8],[4,1.8,-38.2]]){part(overhead,steel,x,3.28,z,1.34,.14,.38);part(overhead,i===1||i===4?lens:dead,x,3.198,z,1.18,.025,.29);}
 // Small grounded paper fragments, empty approach and damp staining, not navigational clutter.
 for(let i=0;i<45;i++){const x=-15.5+(i*59%180)/10,z=-40.8+(i*83%110)/10;if(x>-12.8&&x<-8.2&&z>-30)continue;part(root,i%4===0?stain:paper,x,.009,z,.07+i%4*.035,.009,.08+i%5*.025);}
 for(const [g,sets]of batches)for(const [m,instances]of sets){const mesh=new THREE.InstancedMesh(geo,m,instances.length);mesh.name='v180_batched_'+g.name;instances.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;g.add(mesh);}
 const manifest={version:180,entrance:{x:e.x,frontZ:e.frontZ,innerZ:e.innerZ,width:e.x2-e.x1,clearWidth:e.openingX2-e.openingX1,boarded:true},machines:cabinetRecords,info:f.id,batches:[...batches.values()].reduce((n,s)=>n+s.size,0),extraLights:0};
 if(typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('architectureQA'))window.__PINEWOOD_LOBBY_V180__={manifest,root};
 return {root,overhead,manifest,dispose(){root.removeFromParent();geo.dispose();root.traverse(o=>{if(o.isMesh&&o.geometry!==geo)o.geometry.dispose()});mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
