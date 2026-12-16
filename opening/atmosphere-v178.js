import * as THREE from '../vendor/three/build/three.module.js';
import {rainFieldV178,rngV178} from './storm-motion-v178.mjs?v=249';
export function makeStormV178(world){
 const field=rainFieldV178(),count=field.drops.length,positions=new Float32Array(count*6),colors=new Float32Array(count*6);
 const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));geom.setAttribute('color',new THREE.BufferAttribute(colors,3));
 const rain=new THREE.LineSegments(geom,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.63,depthWrite:false,blending:THREE.NormalBlending}));
 rain.name='Irregular wind-driven rain streaks';rain.frustumCulled=false;world.add(rain);
 function fill(){for(let i=0;i<count;i++){const d=field.drops[i],a=i*6;
  // Keep the sedan cabin dry and rain outside the physical mall threshold.
  const cabin=d.x>-12.7&&d.x<-7.7&&d.z>12&&d.z<20&&d.y<1.55;
  positions[a]=d.x;positions[a+1]=cabin?-20:d.y;positions[a+2]=d.z;
  positions[a+3]=d.x-d.drift*.035;positions[a+4]=(cabin?-20:d.y)+d.length;positions[a+5]=d.z-.025;
  for(let k=0;k<2;k++){const f=d.tint*(k?.30:1);colors[a+k*3]=f*.65;colors[a+k*3+1]=f*.83;colors[a+k*3+2]=f;}
 }geom.attributes.position.needsUpdate=true;geom.attributes.color.needsUpdate=true;}
 fill();return {rain,update(dt,{inside=false,reduced=false}={}){rain.visible=!inside;if(!inside&&!reduced){field.advance(dt);fill();}},state:()=>({count,visible:rain.visible,time:field.time,speeds:field.drops.slice(0,16).map(d=>d.speed),sample:field.drops.slice(0,6).map(d=>[d.x,d.y,d.z])})};
}
/** Low-cost distant commercial district: actual grounded silhouettes, not a
 * second mall. All geometry authored here; no network assets or new lights. */
export function installSurroundingsV178(world){
 const group=new THREE.Group();group.name='V178 surrounding commercial district';world.add(group);
 const mat=(color)=>new THREE.MeshBasicMaterial({color,fog:true});
 const terrain=new THREE.Mesh(new THREE.PlaneGeometry(460,460),mat(0x182022));terrain.rotation.x=-Math.PI/2;terrain.position.set(0,-.48,0);group.add(terrain);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(260,14),mat(0x222a2d));road.rotation.x=-Math.PI/2;road.position.set(0,-.45,83);group.add(road);
 const rand=rngV178(17825),buildings=[],windows=[],roofs=[];
 for(const side of [-1,1])for(let i=0;i<7;i++){const x=side*(68+rand()*28),z=-31+i*19+rand()*6,w=12+rand()*15,h=4+rand()*9,d=9+rand()*10;buildings.push([x,h/2-.45,z,w,h,d]);roofs.push([x,h-.28,z,w+.6,.36,d+.6]);for(let j=0;j<3;j++)if(rand()>.36)windows.push([x-side*(w/2+.025),1.8+j*.7,z+(rand()-.5)*d*.72,.045,.42,1.15]);}
 for(let i=0;i<8;i++){const x=-91+i*26,z=102+rand()*17,w=15+rand()*10,h=5+rand()*10,d=12+rand()*8;buildings.push([x,h/2-.45,z,w,h,d]);roofs.push([x,h-.25,z,w+.6,.40,d+.6]);if(rand()>.4)windows.push([x,2.8,z-d/2-.03,2.2,.55,.04]);}
 const geo=new THREE.BoxGeometry(1,1,1),dummy=new THREE.Object3D();
 function batch(name,rows,color){const mesh=new THREE.InstancedMesh(geo,mat(color),rows.length);mesh.name=name;rows.forEach(([x,y,z,w,h,d],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh);}
 batch('Distant low-rise commercial shells',buildings,0x252d30);batch('Low parapets and roof caps',roofs,0x151d20);batch('Sparse distant lit windows',windows,0x655b45);
 return {group,state:()=>({buildings:buildings.length,windows:windows.length,drawables:group.children.length,groundWidth:460,roadZ:83})};
}
