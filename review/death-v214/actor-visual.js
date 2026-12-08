// Exact V184 eye fitting and corruption routines copied from pinned production runtime for review-only playback.
import * as THREE from '../../vendor/three/build/three.module.js';
import {ATTENDANT_V184 as cfg} from '../../mall/attendant-rules-v184.mjs';
export function makeEyes(model,holder){
 const head=model.getObjectByName('head');if(!head?.isBone)throw Error('V184 original head bone missing');
 // SkinnedMesh.updateMatrixWorld refreshes attached bindMatrixInverse;
 // updateWorldMatrix alone leaves the clone's source-space inverse stale.
 holder.updateMatrixWorld(true);const bounds=new THREE.Box3(),meshes=[];
 model.traverse(o=>{if(!o.isSkinnedMesh)return;meshes.push(o);o.skeleton.update();const i=o.skeleton.bones.indexOf(head),si=o.geometry.getAttribute('skinIndex'),sw=o.geometry.getAttribute('skinWeight');if(i<0)return;for(let v=0;v<si.count;v++){let w=0;for(let j=0;j<4;j++)if(si.getComponent(v,j)===i)w+=sw.getComponent(v,j);if(w>=.45)bounds.expandByPoint(o.getVertexPosition(v,new THREE.Vector3()).applyMatrix4(o.matrixWorld));}});
 if(bounds.isEmpty())throw Error('V184 source head bounds empty');
 const headPoint=head.getWorldPosition(new THREE.Vector3());if(bounds.getCenter(new THREE.Vector3()).distanceTo(headPoint)>.45||bounds.getSize(new THREE.Vector3()).x<.05)throw Error('V185 source head fit not in normalized actor space: '+JSON.stringify({head:headPoint.toArray(),min:bounds.min.toArray(),max:bounds.max.toArray()}));
 const c=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3()),inv=head.matrixWorld.clone().invert(),eyes=[];
 const coreMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),haloMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 uvV;void main(){uvV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 uvV;void main(){float a=length(uvV-.5);gl_FragColor=vec4(vec3(.82,.94,1.),.48*exp(-13.*a)*(1.-smoothstep(.1,.5,a)));}'});
 for(const s of [-1,1]){const p=c.clone();p.x+=s*Math.min(.035,size.x*.34);p.y=bounds.min.y+.64*size.y;const ray=new THREE.Raycaster(p.clone().add(new THREE.Vector3(0,0,.65)),new THREE.Vector3(0,0,-1),0,1.3),hit=ray.intersectObjects(meshes,false).find(h=>h.point.distanceTo(c)<Math.max(.19,size.length()*.8));if(!hit)throw Error('V184 eye did not fit actual skin');const local=hit.point.clone().add(new THREE.Vector3(0,0,cfg.eyeClearance)).applyMatrix4(inv);const g=new THREE.Group(),core=new THREE.Mesh(new THREE.SphereGeometry(cfg.eyeRadius,12,10),coreMat),halo=new THREE.Mesh(new THREE.PlaneGeometry(cfg.eyeHaloSize,cfg.eyeHaloSize),haloMat);core.name='V185 depth-tested eye core';halo.name='V185 depth-tested eye halo';core.frustumCulled=false;halo.frustumCulled=false;g.add(core,halo);holder.add(g);eyes.push({g,core,halo,local});}
 return {head,eyes};
}
export function makeCorruption(holder){
 const mesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0x020303,toneMapped:false,fog:true}),cfg.particles);mesh.name='V184 black corruption motes';mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;holder.add(mesh);
 const dummy=new THREE.Object3D(),seeds=Array.from({length:cfg.particles},(_,i)=>({phase:(i*.61803398875)%1,angle:i*2.39996323,r:.13+(i*73%97)/97*.68,s:.009+(i*37%97)/97*.035,speed:.22+(i*19%83)/83*.31}));
 return {mesh,tick(t){for(const [i,p]of seeds.entries()){const life=(p.phase+t*p.speed)%1,a=p.angle+t*(i%2?-.38:.29)+life*1.2,spread=p.r*(.70+.55*life),s=p.s*Math.max(.05,Math.min(1,life*8,(1-life)*8));dummy.position.set(Math.cos(a)*spread,.06+life*(i%3===0?2.5:1.8),Math.sin(a)*spread+.075*Math.sin(t*2+i));dummy.rotation.set(a,t*.6+i,life*4);dummy.scale.set(s,s*(i%4===0?2.5:1.1),s*.72);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);}mesh.instanceMatrix.needsUpdate=true;}};
}
