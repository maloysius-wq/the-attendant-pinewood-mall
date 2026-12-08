import * as THREE from 'three';
import {clone as cloneSkeleton} from '../../vendor/three/examples/jsm/utils/SkeletonUtils.js';
import {preloadWrappedV184} from '../../mall/attendant-runtime-v184.js';
import {prepareAttendantAudioV210} from '../../mall/attendant-audio-v210.js';
import {reflectionPathsV211} from '../../mall/attendant-echo-v211.mjs';
import {makeEyes,makeCorruption} from './actor-visual.js';
import {LENGTH,MODES,frameV214,cuesV214} from './timeline.mjs';
const $=id=>document.getElementById(id),screen=$('screen'),renderer=new THREE.WebGLRenderer({antialias:false});
renderer.setPixelRatio(1);renderer.setSize(480,270,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;screen.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x111714);scene.fog=new THREE.FogExp2(0x111714,.05);
const camera=new THREE.PerspectiveCamera(65,16/9,.035,60),env=new THREE.Group();scene.add(env);
const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.91,metalness:.08}),floor=mat(0x424940),wall=mat(0x424b40),base=mat(0x252f2a),metal=mat(0x434d46);
function box(x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);env.add(o);return o;}
box(0,-.08,-3,7,.16,26,floor);box(-3.4,1.7,-3,.2,3.4,26,wall);box(3.4,1.7,-3,.2,3.4,26,wall);box(0,3.4,-3,7,.12,26,base);box(0,1.7,-16,7,3.4,.2,wall);
for(const x of [-3.26,3.26]){box(x,.20,-3,.06,.4,26,base);for(let z=-14;z<9;z+=4)box(x,1.7,z,.16,3.4,.22,metal);}
for(let z=-14;z<9;z+=4){box(0,3.29,z,1.25,.16,.34,metal);box(0,3.20,z,1.08,.035,.28,base);}
scene.add(new THREE.HemisphereLight(0xbfcdb7,0x171b17,.75));const overhead=new THREE.PointLight(0xbacbae,8,11,2);overhead.position.set(-1.6,3,-2.5);scene.add(overhead);
const flashlight=new THREE.SpotLight(0xd9e3cb,12,11,.66,.65,1.7),target=new THREE.Object3D();flashlight.target=target;scene.add(flashlight,target);
const holder=new THREE.Group();scene.add(holder);
let asset,model,head,eyes,particles,mixer,attack,watch,ready=false,time=0,playing=false,start=0,lastFrame=null,finished=false,muted=false,ctx,master,bank,audioTask=null,sources=new Set(),audioEvents=[],generation=0;
const chains=new Set(),up=new THREE.Vector3(),dir=new THREE.Vector3(),quat=new THREE.Quaternion();
const walls=[{id:'left',axis:'x',at:-3.4,start:-16,end:10,bottom:0,top:3.4,thickness:.2,material:'concrete'},{id:'right',axis:'x',at:3.4,start:-16,end:10,bottom:0,top:3.4,thickness:.2,material:'concrete'},{id:'rear',axis:'z',at:-16,start:-3.4,end:3.4,bottom:0,top:3.4,thickness:.2,material:'concrete'}];
function volume(){const value=Number($('volume').value);$('volumeVal').value=Math.round(value*100)+'%';if(master)master.gain.value=muted?0:value;}
function stopAudio(){generation++;for(const n of sources){try{n.stop()}catch{}n.disconnect();}sources.clear();for(const n of chains){try{n.disconnect()}catch{}}chains.clear();}
function analogNoise(){const len=Math.round(ctx.sampleRate*.56),b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0);let seed=214;for(let i=0;i<len;i++){seed=(seed*1664525+1013904223)>>>0;const t=i/ctx.sampleRate;d[i]=(seed/4294967296*2-1)*.24*Math.sin(Math.PI*i/len)*(.3+.7*(Math.sin(t*93)>.1));}return b;}
async function audioReady(){if(!audioTask){ctx=new AudioContext();master=ctx.createGain();const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-4;limiter.ratio.value=12;master.connect(limiter);limiter.connect(ctx.destination);volume();audioTask=prepareAttendantAudioV210(ctx).then(b=>{bank=b;return b;});}await ctx.resume();await audioTask;}
function position(node,p){node.positionX.value=p.x;node.positionY.value=p.y;node.positionZ.value=p.z;}
function spatial(p){const pan=ctx.createPanner();pan.panningModel='HRTF';pan.distanceModel='inverse';pan.refDistance=2;pan.rolloffFactor=1.25;pan.maxDistance=30;position(pan,p);return pan;}
function syncListener(){if(!ctx)return;camera.getWorldDirection(dir);camera.getWorldQuaternion(quat);up.set(0,1,0).applyQuaternion(quat);position(ctx.listener,camera.position);for(const [axis,k] of [['X','x'],['Y','y'],['Z','z']]){ctx.listener['forward'+axis].value=dir[k];ctx.listener['up'+axis].value=up[k];}}
function schedule(from){if(!bank)return;const clock=ctx.currentTime+.025;for(const cue of cuesV214($('mode').value)){
 if(cue.at<from-.015)continue;
 const buffer=cue.key==='impact'?bank.steps[0]:cue.key==='fall'?bank.steps[1]:cue.key==='grunt'?bank.voices.get(256603)[0]:cue.key==='voice'?bank.voices.get(759435)[0]:analogNoise();
 const n=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter();n.buffer=buffer;n.playbackRate.value=1;filter.type='lowpass';filter.frequency.value=cue.key==='fall'?1300:cue.key==='impact'?2100:15000;g.gain.value=cue.gain;n.connect(filter);filter.connect(g);sources.add(n);chains.add(g);chains.add(filter);
 const f=frameV214($('mode').value,cue.at,Number($('motion').value),Number($('corruption').value),$('reduce').checked),p=cue.key==='fall'?{x:0,y:.15,z:f.z}: {x:0,y:cue.key==='impact'?1.15:1.7,z:0};
 if(cue.key==='static')g.connect(master);else{const pan=spatial(p);g.connect(pan);pan.connect(master);chains.add(pan);}
 const echoes=cue.key!=='static'&&$('soundEcho').checked?reflectionPathsV211(p,{x:f.x,y:f.eye,z:f.z},walls,cue.key==='impact'||cue.key==='fall'?'step':'scream'):[];
 for(const e of echoes){const delay=ctx.createDelay(.5),low=ctx.createBiquadFilter(),level=ctx.createGain(),pan=spatial(e.position);delay.delayTime.value=e.delay;low.type='lowpass';low.frequency.value=e.cutoff;level.gain.value=e.gain;g.connect(delay);delay.connect(low);low.connect(level);level.connect(pan);pan.connect(master);for(const k of [delay,low,level,pan])chains.add(k);}
 n.onended=()=>sources.delete(n);n.start(clock+Math.max(0,cue.at-from));audioEvents.push({key:cue.key,at:cue.at,rate:1,echoes:echoes.length});
 }}
const mode=()=>$('mode').value;
function pose(t){
 if(!ready)return;const f=frameV214(mode(),t,Number($('motion').value),Number($('corruption').value),$('reduce').checked);
 // Use the genuine animation at explicit times; stable poses make scrubbing deterministic.
 attack.enabled=true;watch.enabled=true;attack.paused=true;watch.paused=true;
 const blend=THREE.MathUtils.smoothstep(t,.58,.92);attack.setEffectiveWeight(1-blend);watch.setEffectiveWeight(blend);attack.time=Math.min(asset.clips.attack.duration-.001,f.attackTime);watch.time=f.still?.1:Math.min(asset.clips.idle.duration-.001,Math.max(0,t-.82)*.45);mixer.update(0);
 const jitter=$('reduce').checked||f.still?0:Number($('corruption').value)*.055*Math.sin(Math.floor(t*19)*2.17);
 holder.rotation.z=jitter*.32;head.rotation.z+=jitter;holder.updateMatrixWorld(true);
 for(const e of eyes){const p=e.local.clone().applyMatrix4(head.matrixWorld);holder.worldToLocal(p);e.g.position.copy(p);e.g.quaternion.copy(head.getWorldQuaternion(new THREE.Quaternion()).premultiply(holder.getWorldQuaternion(new THREE.Quaternion()).invert()));e.halo.quaternion.copy(camera.getWorldQuaternion(new THREE.Quaternion()).premultiply(e.g.getWorldQuaternion(new THREE.Quaternion()).invert()));}
 particles.tick(f.still?2.3:t);particles.mesh.scale.setScalar(1+f.shade*.55);
 camera.position.set(f.x,f.eye,f.z);camera.lookAt(0,f.aimY,0);camera.rotateZ(f.roll);camera.updateMatrixWorld(true);
 flashlight.position.copy(camera.position);target.position.set(0,Math.max(.1,f.aimY-f.fall*1.05),0);flashlight.intensity=12*(1-.6*f.fall)*(1-.6*f.cut);
 $('shade').style.opacity=f.shade*.8;$('glitch').style.opacity=f.glitch;$('cut').style.opacity=f.cut;$('cut').classList.toggle('line',f.line);$('phase').textContent=f.phase;$('time').textContent=t.toFixed(2)+' / 3.50 s';$('seek').value=t;syncListener();renderer.render(scene,camera);lastFrame=f;
}
function update(){requestAnimationFrame(update);if(playing){time=Math.min(LENGTH,(performance.now()-start)/1000);pose(time);if(time>=LENGTH){playing=false;finished=true;stopAudio();$('pause').textContent='Pause';$('status').textContent='Signal lost · replay ready';}}}
function reset(){playing=false;finished=false;stopAudio();time=0;audioEvents=[];pose(0);$('pause').textContent='Pause';$('status').textContent='Ready · click Play';}
async function play(restart=true){const token=++generation;playing=false;$('status').textContent='Preparing local recorded audio…';try{await audioReady();if(token!==generation)return;stopAudio();if(restart||finished){time=0;audioEvents=[];}finished=false;start=performance.now()-time*1000;playing=true;pose(time);schedule(time);$('status').textContent='Playing · '+MODES[mode()].name;$('pause').textContent='Pause';}catch(e){$('status').textContent='Audio unavailable: '+e.message;console.error(e);}}
$('play').onclick=()=>play(true);$('pause').onclick=()=>{if(playing){playing=false;stopAudio();$('pause').textContent='Resume';$('status').textContent='Paused';}else if(time<LENGTH)void play(false);};$('reset').onclick=reset;
$('seek').oninput=()=>{playing=false;finished=false;stopAudio();time=Number($('seek').value);pose(time);$('pause').textContent='Resume';$('status').textContent='Scrub · silent preview';};
$('mode').onchange=()=>{$('modeDesc').textContent=MODES[mode()].description;reset();};
$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'Unmute':'Mute';volume();};$('volume').oninput=volume;
for(const id of ['motion','corruption'])$(id).oninput=()=>{$(id+'Val').value=Math.round(Number($(id).value)*100)+'%';pose(time);};
$('reduce').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;$('reduce').onchange=()=>pose(time);$('profile').onchange=()=>{const w=Number($('profile').value);renderer.setSize(w,Math.round(w*9/16),false);pose(time);};
$('modeDesc').textContent=MODES[mode()].description;volume();
try{asset=await preloadWrappedV184();model=cloneSkeleton(asset.template);model.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});holder.add(model);({head,eyes}=makeEyes(model,holder));particles=makeCorruption(holder);mixer=new THREE.AnimationMixer(model);attack=mixer.clipAction(asset.clips.attack);watch=mixer.clipAction(asset.clips.idle);for(const a of [attack,watch]){a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.play();a.paused=true;}ready=true;for(const id of ['play','pause','reset'])$(id).disabled=false;reset();update();}catch(e){$('status').textContent='Actor load failed: '+e.message;console.error(e);}
if(['localhost','127.0.0.1'].includes(location.hostname))window.__DEATH_LAB_V214__={state:()=>({ready,time,playing,finished,mode:mode(),frame:lastFrame,triangles:asset?.triangles,eyes:eyes?.length,motes:particles?.mesh.count,audioReady:!!bank,audioEvents:audioEvents.slice(),nodes:sources.size,renderer:renderer.getSize(new THREE.Vector2()).toArray()}),seek:t=>{$('seek').value=t;$('seek').dispatchEvent(new Event('input'));}};
