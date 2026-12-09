import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createVestibuleLightSequencerV107} from '../../builder/vestibule-light-v107.js';
import {createSightings,createMenuBallast} from './atmosphere.mjs';
import {prepareMenuEyes} from './eyes.mjs';
import {GRAPHICS_V175,DEFAULT_GRAPHICS_V197,analogRatioV175,styleAnalogCanvasV175} from '../../mall/graphics-profile-v175.mjs';
import {createLensReflection,createRefuseBag,headMotion} from './room-details.mjs';
import {createBuilderMaterialEnhancerV91} from '../../builder/prop-materials-v91.js';
import {finishRuntimePropV233} from '../../mall/prop-finishes-v233.mjs';
import {worldBoxUV,applyMallCeilingGrid,CEILING_TILE} from './surfaces.mjs';
const $=id=>document.getElementById(id),room=$('room'),load=$('loading'),qa=['localhost','127.0.0.1'].includes(location.hostname);
const assetPaths=await fetch('./assets.json').then(r=>{if(!r.ok)throw Error('Menu asset manifest missing');return r.json()});
const root=new URL('../../',import.meta.url),url=k=>new URL(assetPaths[k],root).href;
let seed=219;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const scene=new THREE.Scene();scene.background=new THREE.Color(0x000000);scene.fog=new THREE.FogExp2(0x000000,.037);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.05,50);camera.position.set(-.18,1.60,6.3);camera.lookAt(.48,1.52,-4.4);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'low-power',preserveDrawingBuffer:qa});renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;room.append(renderer.domElement);
let profile=DEFAULT_GRAPHICS_V197,scale=1,brightness=1,motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,ready=false,elapsed=0,last=0,assetsLoaded=[],meshCount=0,failed=null;
const resize=()=>{scale=analogRatioV175(innerWidth,innerHeight,1,profile);styleAnalogCanvasV175(renderer.domElement,profile);renderer.setSize(Math.max(1,Math.floor(innerWidth*scale)),Math.max(1,Math.floor(innerHeight*scale)),false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();};resize();addEventListener('resize',resize);
const loader=new THREE.TextureLoader(),gltf=new GLTFLoader();
async function tex(k,rx=1,ry=1,color=true){const t=await loader.loadAsync(url(k));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);if(color)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;assetsLoaded.push(k);return t;}
const mat=(color,extras={})=>new THREE.MeshStandardMaterial({color,roughness:.88,...extras});
function mesh(geo,m,x,y,z){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);meshCount++;return o;}
const box=(x,y,z,w,h,d,m)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
function canvasTexture(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
const floorTex=await tex('floor',4,6),wallTex=await tex('wall',1,1),ceilTex=await tex('ceiling',1,1),rustTex=await tex('metal',1,2);
const wall=mat(0x96948a,{map:wallTex}),floor=new THREE.MeshLambertMaterial({color:0xa39e90,map:floorTex}),ceiling=new THREE.MeshBasicMaterial({color:0x65665c,map:ceilTex,fog:true}),rust=mat(0x635b53,{map:rustTex,metalness:.45}),dark=mat(0x161817),trim=mat(0x333d37),paint=mat(0x482c29);
// All exposed plaster faces use world-aligned metres, not per-box repeats.
const wallSurfaces=[];
function wallBox(x,y,z,w,h,d){const o=mesh(worldBoxUV(new THREE.BoxGeometry(w,h,d),[x,y,z],3),wall,x,y,z);wallSurfaces.push(o);return o;}
box(0,-.09,0,10.6,.18,16,floor);
const ceilingY=3.38-.15/2;applyMallCeilingGrid(ceiling,ceilingY);
const ceilingSlab=mesh(worldBoxUV(new THREE.BoxGeometry(10.6,.15,16),[0,3.38,0],3),ceiling,0,3.38,0);
wallBox(-5.2,1.65,0,.18,3.3,16);wallBox(5.2,1.65,0,.18,3.3,16);
// The back wall has three actual open apertures, each leading into a dark recess.
const recessBlack=new THREE.MeshBasicMaterial({color:0x020303});
// Center the left sighting along the actual oblique camera ray, not the rear recess center.
// The right widened eye otherwise intersects the near right jamb/return at x=-2.95.
const openings=[{id:'left-hall',lo:-4.30,hi:-2.95,h:2.44,eye:[-3.93,1.91,-7.57]},{id:'service-door',lo:-1.47,hi:-.30,h:2.30,eye:[-.62,1.86,-7.57]},{id:'rear-hall',lo:1.50,hi:3.80,h:2.66,eye:[2.72,1.91,-7.65]}];
const rearSolids=[[-5.2,-4.30],[-2.95,-1.47],[-.30,1.50],[3.80,5.2]];
for(const [lo,hi] of rearSolids){wallBox((lo+hi)/2,1.65,-5.45,hi-lo,3.3,.20);box((lo+hi)/2,.16,-5.31,hi-lo,.32,.06,trim);box((lo+hi)/2,1.05,-5.32,hi-lo,.10,.04,paint);}
for(const o of openings){const c=(o.lo+o.hi)/2,w=o.hi-o.lo;wallBox(c,(o.h+3.3)/2,-5.45,w,3.3-o.h,.2);box(o.lo-.04,o.h/2,-5.29,.075,o.h,.14,rust);box(o.hi+.04,o.h/2,-5.29,.075,o.h,.14,rust);box(c,o.h+.035,-5.29,w+.16,.075,.14,rust);for(const x of [o.lo-.07,o.hi+.07])box(x,1.5,-6.66,.12,3,2.35,dark);box(c,1.5,-7.9,w+.25,3,.18,recessBlack);}
for(const x of [-5.07,5.07]){box(x,.16,0,.08,.32,16,trim);box(x,1.05,0,.045,.09,16,paint);}
// Back-wall trim is split at the physical openings.
// Preserve the original wire-glass service door, but swing it into the recess.
const hinge=new THREE.Group();hinge.position.set(-1.44,0,-5.31);scene.add(hinge);
function leaf(x,y,z,w,h,d,m){const o=box(x,y,z,w,h,d,m);scene.remove(o);hinge.add(o);return o;}
leaf(.54,1.12,0,1.08,2.24,.075,rust);leaf(.54,1.67,.048,.48,.54,.035,dark);
for(let i=0;i<7;i++){leaf(.32+i*.073,1.67,.075,.012,.50,.018,rust);leaf(.54,1.44+i*.073,.075,.46,.012,.018,rust);}leaf(.92,1.03,.095,.14,.04,.09,rust);
hinge.rotation.y=1.48;
const sign=canvasTexture(768,384,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#26312a';c.textAlign='center';c.font='bold 88px Georgia';c.fillText('PINEWOOD',w/2,233);c.font='58px Georgia';c.fillText('MALL',w/2,295);c.beginPath();c.moveTo(w/2,26);c.lineTo(w/2-55,140);c.lineTo(w/2-24,135);c.lineTo(w/2-70,182);c.lineTo(w/2+70,182);c.lineTo(w/2+24,135);c.lineTo(w/2+55,140);c.fill();c.globalCompositeOperation='destination-out';for(let i=0;i<2100;i++){c.globalAlpha=.2+rand()*.55;c.fillRect(rand()*w,rand()*h,1+rand()*7,1+rand()*12);}});
const signage=mesh(new THREE.PlaneGeometry(1.36,.68),new THREE.MeshStandardMaterial({map:sign,transparent:true,opacity:.65,depthWrite:false,roughness:1}),-2.20,2.1,-5.33);signage.castShadow=false;
// Water damage: original irregular raster masks, applied over real photographed plaster.
const stain=canvasTexture(256,512,(c,w,h)=>{for(let i=0;i<95;i++){const x=rand()*w,y=rand()*h*.65,r=3+rand()*19,l=12+rand()*130;c.fillStyle='rgba(22,27,21,'+(.015+rand()*.08)+')';c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x+r,y+10,x+rand()*8,y+l);c.quadraticCurveTo(x-r,y+20,x-r,y);c.fill();}});
const stainMat=new THREE.MeshStandardMaterial({map:stain,transparent:true,depthWrite:false,roughness:1,opacity:.8});for(const [lo,hi] of rearSolids){const s=mesh(new THREE.PlaneGeometry((hi-lo)*.90,2.8),stainMat,(lo+hi)/2,1.7,-5.325);s.castShadow=false;}
const wet=canvasTexture(256,128,(c,w,h)=>{const im=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(x-w/2)/(w*.46),dy=(y-h/2)/(h*.38),edge=1-Math.hypot(dx,dy)+.10*Math.sin(dx*23)*Math.cos(dy*19),a=Math.max(0,Math.min(1,edge*4));const i=(y*w+x)*4;im.data.set([83,82,72,Math.round(a*(100+rand()*60))],i);}c.putImageData(im,0,0);});
const wetMat=new THREE.MeshLambertMaterial({color:0x45423c,map:wet,transparent:true,depthWrite:false,opacity:.38});for(const [x,z,w,d] of [[1.45,1.1,2.1,1.1],[.8,-2.9,1.4,.62],[2.4,-1.3,2.2,1.2]]){const p=mesh(new THREE.PlaneGeometry(w,d),wetMat,x,.006,z);p.rotation.x=-Math.PI/2;p.castShadow=false;}
const loadedModels=[],propEnhancer=createBuilderMaterialEnhancerV91();
async function model(k,{x,y=0,z,w,h,d,rot=0,tilt=0,ceiling=false,support=null}){const o=(await gltf.loadAsync(url(k))).scene;o.rotation.set(ceiling?Math.PI:0,rot,tilt,'YXZ');o.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3());if(Math.min(s.x,s.y,s.z)<=0)throw Error('Invalid model '+k);const f=Math.min(w/s.x,h/s.y,d/s.z);o.scale.setScalar(f);o.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(o);const c=b.getCenter(new THREE.Vector3());o.position.set(x-c.x,ceiling?y-b.max.y:y-b.min.y,z-c.z);o.traverse(n=>{if(!n.isMesh)return;n.castShadow=!ceiling;n.receiveShadow=true;meshCount++;const age=m=>{const a=m.clone();if(a.color&&!ceiling)a.color.multiplyScalar(.78);if(a.emissive)a.emissiveIntensity=0;if('roughness'in a&&!ceiling)a.roughness=Math.max(.65,a.roughness??.75);return a;};n.material=Array.isArray(n.material)?n.material.map(age):age(n.material);});const finish=await finishRuntimePropV233(o,assetPaths[k],propEnhancer);scene.add(o);o.updateMatrixWorld(true);assetsLoaded.push(k);const placed=new THREE.Box3().setFromObject(o);loadedModels.push({id:k,bounds:placed.min.toArray(),max:placed.max.toArray(),tilt,support:support??(ceiling?'ceiling':'floor'),supportY:y,meshes:meshCount,finish});return o;}
const cart=await model('cart',{x:-1.8,z:-2.8,w:1.45,h:1.3,d:.95,rot:.18});
await model('box',{x:-.8,z:-3.8,w:.60,h:.55,d:.55,rot:.23});await model('box',{x:-2.9,z:-2.7,w:.64,h:.55,d:.64,rot:-.3});
await model('chest',{x:4.2,z:-3.2,w:1.25,h:1.35,d:.8,rot:-.15});await model('rubble',{x:2.1,z:-.9,w:.75,h:.16,d:.8,rot:1.4});await model('bin',{x:4.1,z:.3,w:.75,h:.65,d:.75,rot:.7});
const rightShelf=await model('shelf',{x:4.6,z:2.25,w:.60,h:2.12,d:1.65,rot:Math.PI/2});
const leftShelf=await model('shelf',{x:-4.60,z:.65,w:.65,h:2.05,d:1.65,rot:-Math.PI/2});
await model('magazines',{x:1.1,z:1.9,w:.58,h:.10,d:.5,rot:.32});
await model('box',{x:3.9,z:2.9,w:.72,h:.64,d:.72,rot:-.35});
// Retire the bundled hanging-bag prop completely. Original individually
// tied, slumped refuse sacks are grounded on their actual mesh bounds.
const refuse=[];
for(const [x,z,w,h,d,turn] of [[-3.67,2.30,.65,.46,.53,.45],[-3.04,2.51,.51,.37,.45,-.8],[3.70,3.67,.63,.48,.55,1.1],[-4.65,-2.1,.52,.39,.47,.2]]){
 const o=createRefuseBag(rand,{w,h,d,turn});scene.add(o);o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o);o.position.set(x,-b.min.y,z);o.updateMatrixWorld(true);const grounded=new THREE.Box3().setFromObject(o);refuse.push({min:grounded.min.toArray(),max:grounded.max.toArray()});o.traverse(n=>{if(n.isMesh)meshCount++;});
}
// A fallen empty bin and overturned cardboard box, measured after rotation.
await model('trashCan',{x:2.80,z:2.10,w:.60,h:.44,d:.72,rot:.6,tilt:Math.PI/2});
await model('closedBox',{x:-2.17,z:2.52,w:.72,h:.45,d:.62,rot:-.48,tilt:Math.PI/2});
await model('closedBox',{x:3.20,z:3.02,w:.52,h:.47,d:.44,rot:.3});
await model('tower',{x:-4.06,z:-1.05,w:.27,h:.48,d:.48,rot:1.3,tilt:Math.PI/2});
// Cast against the actual imported shelf triangles; choose interior shelves
// with measured support and enough overhead clearance. Never guess shelf Y.
const shelfPlacements=[];
async function stockShelf(shelf,name,items){
 shelf.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(shelf),size=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());
 const ray=new THREE.Raycaster(new THREE.Vector3(c.x,b.max.y-.035,c.z),new THREE.Vector3(0,-1,0),0,size.y);
 const levels=[];for(const hit of ray.intersectObject(shelf,true)){const n=hit.face?.normal.clone().transformDirection(hit.object.matrixWorld);if(!n||n.y<.7||hit.point.y<b.min.y+.06||hit.point.y>b.max.y-.10)continue;if(!levels.some(v=>Math.abs(v-hit.point.y)<.035))levels.push(hit.point.y);}
 levels.sort((a,b)=>a-b);
 const usable=levels.filter((y,i)=>(levels[i+1]??b.max.y)-y>.20);
 for(let i=0;i<Math.min(items.length,usable.length);i++){const y=usable[i],key=items[i],clearance=(levels.find(v=>v>y+.035)??b.max.y)-y;
 const prop=await model(key,{x:c.x,y:y+.004,z:c.z,w:size.x*.72,h:Math.min(.23,clearance-.055),d:size.z*.55,rot:0,support:name});
 const p=new THREE.Box3().setFromObject(prop);shelfPlacements.push({id:key,shelf:name,surface:y,min:p.min.toArray(),max:p.max.toArray(),clearance});}
}
await stockShelf(rightShelf,'right-shelf',['magazines','closedBox']);await stockShelf(leftShelf,'left-shelf',['closedBox','magazines']);
const fixture=await model('fixture',{x:1.2,y:3.29,z:-.7,w:1.55,h:.40,d:1.35,ceiling:true});
const lens=[],lensBounds=new THREE.Box3();fixture.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.emissive&&/light|lamp|emissive|fluorescent/i.test(m.name)){m.emissive.set(0xe2e4c9);m.emissiveIntensity=1.7;lens.push(m);lensBounds.expandByObject(o);}});
if(lensBounds.isEmpty())throw Error('Missing real fluorescent lens');
const emitter=lensBounds.getCenter(new THREE.Vector3());emitter.y=lensBounds.min.y-.045;
// One physical light source: the real fluorescent lens. Approximate its
// weak indirect diffuse reflection with a uniform, non-directional light.
// No point fills or localized lights; retain a faint diffuse visibility floor when the ballast cuts out.
const lamp=new THREE.SpotLight(0xe3e4c9,40,10,.69,.75,1.6);lamp.position.copy(emitter);lamp.target.position.set(.7,.05,-1.25);lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.bias=-.0004;lamp.shadow.normalBias=.025;scene.add(lamp,lamp.target);
const INDIRECT_RATIO=1.16/40;
// Residual diffuse visibility represents faint room adaptation, not a second fixture.
const INDIRECT_FLOOR=.38;
// Feather the same fixture's reflected diffuse response toward rear-wall surfaces.
// Do not light the foreground shelves or deep eye recesses, or create a second emitter.
const rearReturn={value:0};
const reflectedLight=new THREE.HemisphereLight(0xb6b3aa,0x4c453e,0);reflectedLight.name='Fluorescent indirect diffuse return';scene.add(reflectedLight);
// Original textured architectural pipework and a recessed secondary dark bay.
const pipeMat=mat(0x72716b,{map:rustTex,metalness:.55});function pipe(a,b,r){const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),v=q.clone().sub(p),o=mesh(new THREE.CylinderGeometry(r,r,v.length(),12),pipeMat,...p.clone().add(q).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;}
for(const x of [-4.65,4.65]){pipe([x,3.08,4.7],[x,3.08,-5.25],.085);pipe([x,3.08,-5.1],[x,.32,-5.1],.085);for(const z of [-4,-1,2,4])box(x,3.16,z,.24,.17,.12,rust);}
pipe([-4.6,3.04,-4.2],[4.6,3.04,-4.2],.055);
// The former side bay was occluded by its near sidewall. Face this actual
// recess toward the camera instead, leaving an unobstructed dark opening.
box(4.48,1.35,-2.60,1.40,2.70,.12,recessBlack);box(3.73,1.35,-1.98,.12,2.70,1.34,dark);box(5.16,1.35,-1.98,.12,2.70,1.34,dark);box(4.45,2.73,-1.98,1.54,.12,1.34,dark);
box(3.73,1.35,-1.28,.14,2.70,.14,rust);box(5.11,1.35,-1.28,.14,2.70,.14,rust);box(4.42,2.76,-1.28,1.52,.14,.14,rust);
openings.push({id:'side-bay',eye:[4.60,1.86,-2.39]});
// Layered soft-edged volumetric shafts, not opaque polygons.
const beamMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{strength:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float strength;void main(){float width=mix(.12,.49,1.-v.y);float edge=1.-smoothstep(width*.18,width,abs(v.x-.5));float a=edge*pow(v.y,.7)*smoothstep(.0,.12,v.y)*(1.-smoothstep(.87,1.,v.y));gl_FragColor=vec4(.53,.58,.47,a*.071*strength);}'});
// One soft shaft, physically below the measured source lens; no luminous
// strips floating across the ceiling or stacked billboards.
const beamHeight=emitter.y-.22,beam=mesh(new THREE.PlaneGeometry(3.6,beamHeight),beamMaterial,emitter.x,.22+beamHeight/2,emitter.z);beam.castShadow=false;beam.receiveShadow=false;
const reflection=createLensReflection(lensBounds,floorTex);scene.add(reflection.mesh);meshCount++;
// Authored irregular raster fibers, flakes and softly defocused fragments.
// Strong individual cores, not geometric disks. Separate ambient and lamp-lit
// populations, actual depth-tested 3D positions, and distance-dependent size.
const atlas=canvasTexture(256,256,(c,w,h)=>{for(let k=0;k<16;k++){const cx=(k%4)*64+32,cy=Math.floor(k/4)*64+32,soft=k>=12;
 c.save();c.translate(cx,cy);c.rotate(rand()*6.28);
 if(soft)c.filter='blur(2.2px)';
 for(let j=0;j<12;j++){const x=(rand()-.5)*18,y=(rand()-.5)*12;c.strokeStyle='rgba(245,235,210,'+(.12+rand()*.55)+')';c.lineWidth=.7+rand()*2.3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+3,y-2,x+2+rand()*11,y+(rand()-.5)*5);c.stroke();}
 c.fillStyle='rgba(255,248,233,.90)';c.beginPath();c.moveTo(-5,-2);c.lineTo(-1,-5);c.lineTo(7,-1);c.lineTo(4,3);c.lineTo(-3,4);c.closePath();c.fill();
 c.restore();}});
const count=360,beamCount=135,positions=new Float32Array(count*3),variation=new Float32Array(count*4);
for(let i=0;i<count;i++){const beam=i<beamCount;positions.set(beam?[-.55+rand()*3.4,.36+rand()*2.66,-2.4+rand()*3.7]:[-4.4+rand()*8.8,.25+rand()*2.85,-4.5+rand()*9.3],i*3);variation.set([rand()*16|0,rand()*6.28,.75+rand()*1.95,rand()],i*4);}
const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));dustGeo.setAttribute('aVar',new THREE.BufferAttribute(variation,4));
const dustMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,uniforms:{atlas:{value:atlas},clock:{value:0},pixelHeight:{value:innerHeight*scale},strength:{value:1},lampLevel:{value:1}},vertexShader:'attribute vec4 aVar;uniform float clock,pixelHeight,lampLevel;varying vec4 vVar;varying float light;void main(){vVar=aVar;vec3 p=position;float t=clock*.24;p.x+=sin(t+aVar.y)*.32+sin(t*.34+aVar.y*2.)*.13;p.y+=sin(t*.72+aVar.y*2.)*.18;p.z+=cos(t*.53+aVar.y)*.32;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float d=length((p.xz-vec2(1.2,-.7))*vec2(.65,.47));light=exp(-d*d*1.6)*1.15*lampLevel*(.55+.45*aVar.w);gl_PointSize=clamp(pixelHeight*.022*aVar.z/(-mv.z),3.,19.);}',fragmentShader:'uniform sampler2D atlas;uniform float clock,strength;varying vec4 vVar;varying float light;void main(){vec2 p=gl_PointCoord-.5;float a=vVar.y+clock*.075;mat2 r=mat2(cos(a),-sin(a),sin(a),cos(a));p=r*p+.5;if(any(lessThan(p,vec2(0.)))||any(greaterThan(p,vec2(1.))))discard;vec2 cell=vec2(mod(vVar.x,4.),floor(vVar.x/4.));vec4 c=texture2D(atlas,(p+cell)/4.);float alpha=clamp(c.a*light*strength*1.55,0.,.95);if(alpha<.012)discard;gl_FragColor=vec4(vec3(.93,.89,.79),alpha);}'}); 
const dust=new THREE.Points(dustGeo,dustMat);dust.frustumCulled=false;dust.renderOrder=3;scene.add(dust);
// Use the exact fitted V184 eye core/halo geometry and a real idle head pose.
 // The rig is sampled in a detached group, never attached to the menu scene.
const eyeGroup=new THREE.Group();eyeGroup.position.set(2.72,1.91,-7.65);scene.add(eyeGroup);
const eyeRig=await prepareMenuEyes(eyeGroup);assetsLoaded.push('wrapped');
const sightingClock=createSightings(openings,{seed:qa?221:Math.floor(Math.random()*4294967296)});
let activeSighting=null;
function eyeAlpha(t){const event=sightingClock.at(t);activeSighting=event?.id??null;if(!event)return 0;eyeGroup.position.set(...event.eye);return event.alpha;}
// Use the exact production vestibule state machine, with rewindable seeded QA.
const ballast=createMenuBallast(createVestibuleLightSequencerV107,{seed:qa?107:Math.floor(Math.random()*4294967296)});let ballastState=ballast.at(0);
const lensColors=lens.map(m=>m.color.clone());

// Actual 3D droplets and short-lived specular ripple meshes on the existing puddles.
const droplets=[],dripSpots=[[1.45,1.1],[.8,-2.9],[2.4,-1.3]];for(let i=0;i<3;i++){const [x,z]=dripSpots[i],drop=mesh(new THREE.SphereGeometry(.009,7,6),new THREE.MeshStandardMaterial({color:0xc7d6ce,metalness:.3,roughness:.09}),x,3.1,z);drop.scale.y=3;drop.castShadow=false;const ripple=mesh(new THREE.RingGeometry(.88,1,40),new THREE.MeshBasicMaterial({color:0xb9c6bb,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),x,.012,z);ripple.rotation.x=-Math.PI/2;ripple.castShadow=false;droplets.push({drop,ripple,x,z,period:4.1+i*1.83,offset:i*1.37});}
function drips(t){for(const d of droplets){const a=(t+d.offset)%d.period,fall=.82;d.drop.visible=motion&&a<fall;d.drop.position.y=Math.max(.02,3.10-3.09*(a/fall)**2);const r=a-fall;d.ripple.visible=motion&&r>=0&&r<.9;d.ripple.scale.setScalar(.012+Math.max(0,r)*.17);d.ripple.material.opacity=Math.max(0,.035*(1-r/.9));}}
let audioEnabled=false,audioOptOut=false,audioVolume=.40,audioContext=null,audioMaster=null,audioNodes=[],audioBank=null,audioTask=null,lastCue=-1;
const audioKeys=['roomtone','buzz','metalHit','stepA','stepB','creepyAmbience'];
async function enableSound(){audioEnabled=true;try{audioContext??=new AudioContext();await audioContext.resume();if(!audioTask)audioTask=Promise.all(audioKeys.map(async k=>{const r=await fetch(url(k));if(!r.ok)throw Error('Missing local menu recording '+k);return [k,await audioContext.decodeAudioData(await r.arrayBuffer())];})).then(a=>{audioBank=Object.fromEntries(a);for(const k of audioKeys)assetsLoaded.push(k);});await audioTask;if(!audioEnabled||audioMaster)return;audioMaster=audioContext.createGain();audioMaster.gain.value=audioVolume;audioMaster.connect(audioContext.destination);for(const [key,gain] of [['roomtone',.11],['buzz',.035],['creepyAmbience',.65]])playSound(key,gain,0,true);lastCue=-1;}catch(e){audioEnabled=false;audioTask=null;console.warn('Menu recordings unavailable',e);}}
function playSound(k,level,pan=0,loop=false,delay=0){if(!audioMaster||!audioBank?.[k])return;const s=audioContext.createBufferSource(),g=audioContext.createGain(),f=audioContext.createBiquadFilter(),p=audioContext.createStereoPanner();s.buffer=audioBank[k];s.loop=loop;g.gain.value=level;f.type='lowpass';f.frequency.value=k==='creepyAmbience'?22000:k==='stepA'||k==='stepB'?850:1800;p.pan.value=pan;s.connect(f);f.connect(g);g.connect(p);p.connect(audioMaster);const row=[s,f,g,p];audioNodes.push(row);s.onended=()=>{for(const n of row)n.disconnect();audioNodes=audioNodes.filter(x=>x!==row);};s.start(audioContext.currentTime+delay);}
function disableSound(){audioEnabled=false;for(const row of audioNodes){try{row[0].stop();}catch{}for(const n of row)n.disconnect();}audioNodes=[];audioMaster?.disconnect();audioMaster=null;}
function soundTick(t){if(!audioMaster)return;const cycle=Math.floor(t/76.3),phase=t%76.3;const cue=phase>=43&&phase<45?cycle*2+1:phase>=22&&phase<24?cycle*2: -1;if(cue<0||cue===lastCue)return;lastCue=cue;if(cue%2===0)playSound('metalHit',.075,-.55);else{playSound('stepA',.13,.72,false,0);playSound('stepB',.10,.62,false,.65);}}
const startOnGesture=()=>{if(!audioOptOut&&!audioEnabled)void enableSound();};
addEventListener('pointerdown',startOnGesture);addEventListener('keydown',startOnGesture);
addEventListener('pagehide',disableSound);document.addEventListener('visibilitychange',()=>{if(document.hidden)audioContext?.suspend();else if(audioEnabled)void audioContext?.resume();});
// Only existing lit materials receive the rear return; preserve dark unlit recesses, ceiling and eyes.
const rearMaterials=new Set();scene.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial)||rearMaterials.has(m)||lens.includes(m))continue;rearMaterials.add(m);const prior=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey.bind(m);m.onBeforeCompile=shader=>{prior(shader);shader.uniforms.rearReturn=rearReturn;shader.vertexShader='varying vec3 vRearWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRearWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');shader.fragmentShader='varying vec3 vRearWorld;uniform float rearReturn;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat rearMask=smoothstep(2.1,4.7,-vRearWorld.z)*(1.0-smoothstep(5.50,5.95,-vRearWorld.z));float spread=.40+.60*exp(-.038*pow(vRearWorld.x-1.2,2.0));diffuseColor.rgb*=1.0+rearReturn*rearMask*spread;');};m.customProgramCacheKey=()=>key()+'|rear-return-v233';m.needsUpdate=true;}});
function draw(t){const phase=motion?t:0;ballastState=ballast.at(t);const flutter=motion?ballastState.level:1;lamp.intensity=40*brightness*flutter;rearReturn.value=1.10*flutter;const flickerLift=Math.pow(flutter,.82);reflectedLight.intensity=brightness*(INDIRECT_FLOOR+(40*INDIRECT_RATIO-INDIRECT_FLOOR)*flickerLift);ceiling.color.set(0x65665c).multiplyScalar(.065*brightness*(.28+.72*flickerLift));const head=headMotion(phase);camera.position.set(...head.position);camera.lookAt(...head.target);camera.rotateZ(head.roll);reflection.update(camera,brightness*flutter);drips(t);for(const d of droplets)d.ripple.material.opacity*=brightness*flutter*Math.exp(-.65*((d.x-emitter.x)**2+(d.z-emitter.z)**2));soundTick(t);beamMaterial.uniforms.strength.value=brightness*flutter;for(let i=0;i<lens.length;i++){lens[i].emissiveIntensity=1.45*flutter;lens[i].color.copy(lensColors[i]).multiplyScalar(flutter);}dustMat.uniforms.clock.value=phase;dustMat.uniforms.strength.value=brightness;dustMat.uniforms.lampLevel.value=flutter;dustMat.uniforms.pixelHeight.value=renderer.domElement.height;const a=eyeAlpha(t);eyeRig.apply(a,camera);eyeGroup.visible=a>.001;renderer.render(scene,camera);}
function frame(now){requestAnimationFrame(frame);if(!last)last=now;elapsed+=Math.min(.1,(now-last)/1000);last=now;if(!document.hidden)draw(elapsed);}
ready=true;load.hidden=true;draw(0);requestAnimationFrame(frame);
// Real, accessible menu controls. Game-bound actions link out without touching saves.
const menuButtons=[...document.querySelectorAll('nav button')],panel=$('panel'),content=$('panelContent');
function selected(b){menuButtons.forEach(x=>x.classList.toggle('selected',x===b));}
function openPage(key){const titles={new:'New Game',continue:'Continue',chapters:'Chapters',journal:'Journal',credits:'Credits',settings:'Options'};content.replaceChildren();const h=document.createElement('h2');h.textContent=titles[key];content.append(h);if(key==='settings'){content.insertAdjacentHTML('beforeend','<label>Room brightness <input id="light" type="range" min=".65" max="1.6" step=".05"></label><label>Rendering resolution <select id="quality"><option value="deep-analog">Deep Analog</option><option value="analog">Analog</option><option value="retro">Retro</option><option value="original">Full</option></select></label><label>Ambient movement <input id="motion" type="checkbox"></label><label>Environmental sound <input id="sound" type="checkbox"></label><label>Sound volume <input id="soundVolume" type="range" min="0" max="1" step=".05"></label>');$('light').value=brightness;$('quality').value=profile;$('motion').checked=motion;$('light').oninput=e=>brightness=+e.target.value;$('quality').onchange=e=>{if(Object.hasOwn(GRAPHICS_V175,e.target.value)){profile=e.target.value;resize();}};$('motion').onchange=e=>motion=e.target.checked;$('sound').checked=audioEnabled;$('soundVolume').value=audioVolume;$('sound').onchange=async e=>{audioOptOut=!e.target.checked;if(e.target.checked)await enableSound();else disableSound();e.target.checked=audioEnabled;};$('soundVolume').oninput=e=>{audioVolume=+e.target.value;if(audioMaster)audioMaster.gain.value=audioVolume;};}else if(key==='credits'){const p=document.createElement('p');p.textContent='The Attendant: Pinewood Mall. Original menu scene using the project’s existing CC0 environment assets. Asset credits and provenance remain in the game.';content.append(p);const a=document.createElement('a');a.href='../../';a.textContent='Open game';content.append(a);}else{const p=document.createElement('p');p.textContent='This is the title screen preview. Open the current game to use '+titles[key]+'. No saved progress is modified here.';content.append(p);const a=document.createElement('a');a.href='../../';a.textContent='Open game';content.append(a);}panel.showModal();}
for(const b of menuButtons){b.addEventListener('pointerenter',()=>selected(b));b.addEventListener('focus',()=>selected(b));b.addEventListener('click',()=>openPage(b.dataset.page));}
document.addEventListener('keydown',e=>{if(panel.open)return;if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();const i=menuButtons.findIndex(b=>b.classList.contains('selected'));const next=e.key==='Home'?0:e.key==='End'?menuButtons.length-1:(i+(e.key==='ArrowDown'?1:-1)+menuButtons.length)%menuButtons.length;menuButtons[next].focus();});
$('back').onclick=()=>panel.close();panel.addEventListener('close',()=>menuButtons.find(b=>b.classList.contains('selected'))?.focus());
if(qa){window.__MENU_V233__={state:()=>({ready,assets:[...new Set(assetsLoaded)],models:loadedModels.slice(),meshCount,dust:count,eyes:eyeGroup.children.length,body:0,visible:eyeGroup.visible,alpha:eyeRig.alpha,elapsed,brightness,scale,profile,motion,failed,refuse,shelfPlacements,reflection:reflection.state(),cameraPose:{position:camera.position.toArray(),quaternion:camera.quaternion.toArray()},renderStyle:{imageRendering:getComputedStyle(renderer.domElement).imageRendering,antialias:renderer.getContext().getContextAttributes().antialias,uiNative:!$('menu').closest('canvas'),floorMaterial:floor.type,wetMaterial:wetMat.type,lightSources:scene.children.filter(o=>o.isLight).map(o=>({type:o.type,position:o.position.toArray(),intensity:o.intensity}))},eyePosition:eyeGroup.position.toArray(),eyeFit:eyeRig.info,wallUV:{faces:wallSurfaces.length,metersPerRepeat:3,stats:wallSurfaces.map(o=>({position:o.position.toArray(),vertices:o.geometry.attributes.uv.count,maxError:o.geometry.userData.worldUVError}))},dropCeiling:{tile:CEILING_TILE,underside:ceilingY,fixtureTop:new THREE.Box3().setFromObject(fixture).max.y,source:'V164 retail acoustic ceiling world grid',material:ceiling.type},projectedEyes:eyeGroup.children.map(e=>{const v=e.getWorldPosition(new THREE.Vector3()).project(camera);return [(v.x+1)*renderer.domElement.width/2,(1-v.y)*renderer.domElement.height/2];}),eyeOffsets:eyeGroup.children.map(e=>e.position.toArray()),fixtureLighting:{emitter:emitter.toArray(),lensMin:lensBounds.min.toArray(),lensMax:lensBounds.max.toArray(),beamTop:beam.position.y+beamHeight/2,fillTypes:scene.children.filter(o=>o.isLight&&o!==lamp&&o!==reflectedLight).map(l=>l.type),indirectIntensity:reflectedLight.intensity,indirectRatio:INDIRECT_RATIO,indirectFloor:INDIRECT_FLOOR,rearReturn:rearReturn.value,rearMaterials:rearMaterials.size,ceilingMaterial:ceiling.type,ceilingIndependentOfFill:ceiling.isMeshBasicMaterial===true},eyeLocation:activeSighting,locations:openings.map(o=>o.id),beamCount,ballast:ballastState,lampIntensity:lamp.intensity,lensLevels:lens.map(m=>m.emissiveIntensity),beamLevel:beamMaterial.uniforms.strength.value,dustLampLevel:dustMat.uniforms.lampLevel.value,drips:droplets.map(d=>({drop:d.drop.visible,ripple:d.ripple.visible})),sound:{enabled:audioEnabled,ready:!!audioBank,nodes:audioNodes.length,volume:audioVolume,ambience:audioBank?.creepyAmbience?{duration:audioBank.creepyAmbience.duration,looping:audioNodes.some(row=>row[0].buffer===audioBank.creepyAmbience&&row[0].loop)}:null},render:[renderer.domElement.width,renderer.domElement.height]}),seek(t){elapsed=t;draw(t);return this.state();},schedule(t=100){return sightingClock.through(t);},flickerSamples(){const probe=createMenuBallast(createVestibuleLightSequencerV107,{seed:107});const out=[];for(let t=0;t<100;t+=.025){const s=probe.at(t);if(!out.some(v=>v.phase===s.phase))out.push({t,...s});}return out;},pixelEvidence(t){draw(t);const gl=renderer.getContext(),w=renderer.domElement.width,h=renderer.domElement.height;const snap=()=>{const b=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);return b;};const before=snap(),eyeWas=eyeGroup.visible;dust.visible=false;renderer.render(scene,camera);const noDust=snap();eyeGroup.visible=false;renderer.render(scene,camera);const neither=snap();dust.visible=true;eyeGroup.visible=eyeWas;renderer.render(scene,camera);let dustPixels=0,dustStrong=0,eyePixels=0;for(let i=0;i<before.length;i+=4){const d=Math.max(before[i]-noDust[i],before[i+1]-noDust[i+1],before[i+2]-noDust[i+2]);if(d>=12)dustPixels++;if(d>=30)dustStrong++;const e=Math.max(noDust[i]-neither[i],noDust[i+1]-neither[i+1],noDust[i+2]-neither[i+2]);if(e>=20)eyePixels++;}return {dustPixels,dustStrong,eyePixels,location:activeSighting,width:w,height:h};},rearEvidence(t){draw(t);const gl=renderer.getContext(),w=renderer.domElement.width,h=renderer.domElement.height;const snap=()=>{const b=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);return b;};const lit=snap(),saved=rearReturn.value;rearReturn.value=0;renderer.render(scene,camera);const base=snap();rearReturn.value=saved;renderer.render(scene,camera);let gainPixels=0,sum=0,loss=0;for(let i=0;i<lit.length;i+=4){const d=.2126*(lit[i]-base[i])+.7152*(lit[i+1]-base[i+1])+.0722*(lit[i+2]-base[i+2]);if(d>2)gainPixels++;sum+=d;if(d< -2)loss++;}return {gainPixels,meanGain:sum/(w*h),loss,width:w,height:h};},pixels:()=>renderer.domElement.toDataURL(),luma(){const c=document.createElement('canvas');c.width=64;c.height=36;const x=c.getContext('2d');x.drawImage(renderer.domElement,0,0,64,36);const d=x.getImageData(0,0,64,36).data;const regions=[[],[],[]];for(let j=0;j<36;j++)for(let i=0;i<64;i++){const k=(j*64+i)*4;regions[Math.min(2,Math.floor(i/22))].push(.2126*d[k]+.7152*d[k+1]+.0722*d[k+2]);}return regions.map(a=>({mean:a.reduce((s,v)=>s+v,0)/a.length,visible:a.filter(v=>v>20).length/a.length,p95:a.slice().sort((x,y)=>x-y)[Math.floor(a.length*.95)],peak:Math.max(...a)}));}};}
