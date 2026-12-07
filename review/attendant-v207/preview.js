import * as THREE from 'three';
import {FBXLoader} from '../../vendor/three/examples/jsm/loaders/FBXLoader.js';
import {GLTFLoader} from '../../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {OrbitControls} from '../../vendor/three/examples/jsm/controls/OrbitControls.js';
import {unzipSync} from '../../vendor/three/examples/jsm/libs/fflate.module.js';
const $=id=>document.getElementById(id),stage=$('stage');
const renderer=new THREE.WebGLRenderer({antialias:false});renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;stage.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x111714);scene.fog=new THREE.FogExp2(0x111714,.051);
const camera=new THREE.PerspectiveCamera(48,16/9,.04,75);const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.minDistance=1;orbit.maxDistance=25;
function inspect(z){camera.position.set(0,1.7,z);orbit.target.set(0,1.17,0);orbit.update();}inspect(4.5);$('near').onclick=()=>inspect(4.5);$('far').onclick=()=>inspect(11.5);
const hemi=new THREE.HemisphereLight(0x9caea1,0x24251e,.75),key=new THREE.DirectionalLight(0xd6e1d4,1.7),rim=new THREE.DirectionalLight(0x7b9e9c,1.05);key.position.set(2.5,4,4);rim.position.set(-3,2,-4);scene.add(hemi,key,rim);
$('lighting').onchange=()=>{const v=$('lighting').value;hemi.intensity=v==='studio'?2.3:v==='flash'?1.5:.75;key.intensity=v==='studio'?3.3:v==='flash'?4.8:1.7;rim.intensity=v==='studio'?2.4:1.05;};
const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.93});const floor=mat(0x424940),wall=mat(0x424b40),base=mat(0x252f2a),metal=mat(0x434d46);
function box(x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);}
box(0,-.08,-3,7,.16,26,floor);for(const x of [-3.4,3.4]){box(x,1.7,-3,.2,3.4,26,wall);for(let z=-14;z<9;z+=4)box(x,1.7,z,.16,3.4,.22,metal);}box(0,3.4,-3,7,.12,26,base);box(0,1.7,-16,7,3.4,.2,wall);for(let z=-14;z<9;z+=4)box(0,3.29,z,1.25,.16,.34,metal);for(let z=-15;z<10;z++)box(0,.003,z,6.5,.004,.012,base);for(let x=-3;x<=3;x++)box(x,.003,-3,.012,.004,25,base);
const holder=new THREE.Group();scene.add(holder);
const motes=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0x020303,toneMapped:false}),96);motes.frustumCulled=false;scene.add(motes);const dummy=new THREE.Object3D();
function resize(){const w=stage.clientWidth,h=stage.clientHeight,p=$('profile').value,aspect=p==='native'?w/h:16/9,r=p==='native'?w:Number(p);camera.aspect=aspect;camera.updateProjectionMatrix();renderer.setSize(r,Math.max(1,Math.round(r/aspect)),false);const css=Math.min(w,h*aspect);renderer.domElement.style.width=css+'px';renderer.domElement.style.height=css/aspect+'px';}new ResizeObserver(resize).observe(stage);$('profile').onchange=resize;resize();
let active=null,root=null,mixer=null,action=null,clips=[],paused=false,urls=[],loading=false,stats=null,rendered=0;
const status=s=>{$('status').textContent=s;$('status').hidden=!s;};
function clean(){if(mixer){mixer.stopAllAction();mixer.uncacheRoot(root);}if(root){const dispose=new Set();root.traverse(o=>{if(o.isMesh){dispose.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){dispose.add(m);for(const v of Object.values(m))if(v?.isTexture)dispose.add(v);}}});for(const o of dispose)o?.dispose();}holder.clear();root=null;mixer=null;action=null;clips=[];stats=null;for(const u of urls)URL.revokeObjectURL(u);urls=[];}
function brighten(){const v=Number($('dark').value);$('value').value=v.toFixed(2);root?.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.userData.original)m.color.copy(m.userData.original).multiplyScalar(v);});}$('dark').oninput=brighten;
function clip(i){if(!mixer||!clips[i])return;action?.stop();action=mixer.clipAction(clips[i]);action.reset().play();$('clip').value=String(i);}$('clip').onchange=()=>clip(Number($('clip').value));$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Play':'Pause';};$('restart').onclick=()=>clip(Number($('clip').value));
const cache=new Map();
async function bytes(src){if(!cache.has(src.id))cache.set(src.id,(async()=>{const r=await fetch('./assets/'+src.file);if(!r.ok)throw Error('Local source missing '+src.file);return new Uint8Array(await r.arrayBuffer());})());return cache.get(src.id);}
async function load(item){
 if(loading)return;loading=true;$('candidate').disabled=true;status('Loading '+item.label+'…');clean();active=item;
 try{
  const data=await bytes(item.src),entries=item.src.format==='zip'?unzipSync(data):{[item.src.file]:data},name=item.member||item.src.file;
  const raw=entries[name];if(!raw)throw Error('Missing exact archive member '+name);
  const manager=new THREE.LoadingManager(),images=new Map();for(const [k,v]of Object.entries(entries)){if(!/\.(png|jpg|jpeg|webp|tga|bin)$/i.test(k)||k.startsWith('__MACOSX/'))continue;const u=URL.createObjectURL(new Blob([v]));urls.push(u);images.set(k.toLowerCase(),u);const b=k.split('/').at(-1).toLowerCase();if(!images.has(b))images.set(b,u);}
  manager.setURLModifier(url=>{if(url.startsWith('blob:')||url.startsWith('data:'))return url;const normalized=decodeURIComponent(url.replace(/\\/g,'/')).toLowerCase();const path=name.split('/').slice(0,-1).join('/')+'/'+normalized;const hit=images.get(path)||images.get(normalized)||images.get(normalized.split('/').at(-1));if(!hit)throw Error('Unvendored dependency '+url);return hit;});
  const buffer=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);
  if(/\.glb$/i.test(name)){const gltf=await new Promise((resolve,reject)=>new GLTFLoader(manager).parse(buffer,'',resolve,reject));root=gltf.scene;clips=gltf.animations;}else{root=new FBXLoader(manager).parse(buffer,'');clips=root.animations||[];}
  let triangles=0,skin=0,bones=0;root.traverse(o=>{if(o.isBone)bones++;if(!o.isMesh)return;if(o.isSkinnedMesh)skin++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;o.frustumCulled=false;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m.color)m.userData.original=m.color.clone();if(m.map){m.map.magFilter=THREE.NearestFilter;m.map.minFilter=THREE.NearestMipmapNearestFilter;}m.flatShading=true;m.needsUpdate=true;}});
  // A single-frame FBX action is a pose, not a locomotion animation.
  clips=clips.filter(c=>c.duration>=.15&&c.tracks.length>0);
  if(triangles<100)throw Error('No substantial source mesh');
  root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(root),size=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());if(!Number.isFinite(size.y)||size.y<.001)throw Error('Invalid model dimensions');
  const fitted=new THREE.Group();fitted.scale.setScalar(2.34/size.y);root.position.sub(new THREE.Vector3(c.x,b.min.y,c.z));fitted.add(root);holder.add(fitted);mixer=new THREE.AnimationMixer(root);
  $('clip').replaceChildren(...(clips.length?clips.map((c,i)=>new Option(c.name||'Source clip '+(i+1),String(i))):[new Option('Static / no source clips','')]));$('clip').disabled=!clips.length;if(clips.length)clip(Math.max(0,clips.findIndex(c=>/idle/i.test(c.name))));
  stats={id:item.id,source:item.src.id,member:name,sha:item.src.sha256,triangles,skin,bones,clips:clips.map(c=>({name:c.name,duration:c.duration,tracks:c.tracks.length})),height:2.34,rendered:0};rendered=0;brighten();$('info').textContent=item.src.author+' · CC0 · '+Math.round(triangles)+' triangles · '+bones+' bones · '+clips.length+' playable original clips'+(!clips.length?(skin?' · rigged, static review':' · unrigged, static review'):'');status('');
 }catch(e){clean();status('Source could not be rendered: '+e.message);console.error('V207_LOAD '+item.id+' '+e.message);}
 finally{loading=false;$('candidate').disabled=false;}
}
const clock=new THREE.Clock();let t=0;function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.08);t+=dt;orbit.update();if(!paused)mixer?.update(dt);holder.position.x=$('jitter').checked&&Math.sin(t*17)>.86?.022*Math.sin(t*89):0;holder.rotation.z=$('jitter').checked?.012*Math.sin(Math.floor(t*19)*13):0;motes.visible=!!root&&$('motes').checked;if(motes.visible){for(let i=0;i<96;i++){const life=(i*.618+t*(.2+(i%7)*.04))%1,a=i*2.4+t*.33+life,r=.13+(i%19)*.032;dummy.position.set(Math.cos(a)*r,life*2.5,Math.sin(a)*r);dummy.scale.setScalar(.008+(i%9)*.003);dummy.updateMatrix();motes.setMatrixAt(i,dummy.matrix);}motes.instanceMatrix.needsUpdate=true;}renderer.render(scene,camera);if(stats){rendered++;stats.rendered=rendered;}}frame();
const manifest=await (await fetch('./assets/manifest.json')).json(),items=manifest.sources.flatMap(src=>(src.members.length?src.members:[null]).map((member,i)=>({id:src.id+'-'+i,src,member,label:src.name+(member&&src.members.length>1?' / '+member.split('/').at(-1):'')}))).filter(item=>item.id!=='nightmare-1');
$('candidate').replaceChildren(...items.map(x=>new Option(x.label,x.id)));$('failures').textContent=[...manifest.failures.map(f=>f.id+': source acquisition unavailable'),'Gydedmany excluded: missing original texture mechj_n.png.'].join('; ');$('candidate').onchange=()=>load(items.find(i=>i.id===$('candidate').value));
window.__PINEWOOD_V207__={state:()=>({loading,stats,render:[renderer.domElement.width,renderer.domElement.height],time:action?.time??null,error:$('status').textContent,items:items.map(i=>({id:i.id,source:i.src.id}))})};
if(items.length)await load(items[0]);else status('No verified source files available.');
