import * as THREE from 'three';
import {clone as cloneSkeleton} from '../../vendor/three/examples/jsm/utils/SkeletonUtils.js';
import {preloadWrappedV184} from '../../mall/attendant-runtime-v184.js';
import {prepareAttendantAudioV210} from '../../mall/attendant-audio-v210.js';
import {reflectionPathsV211} from '../../mall/attendant-echo-v211.mjs';
import {makeEyes,makeCorruption} from './actor-visual.js';
import {LENGTH,MODES,frameV214,cuesV214,severityV215} from './timeline.mjs';
import {createSignalV215} from './signal-v215.js';
import {CrusherV215,crusherSettingsV215} from './crusher-v215.mjs';
import {makeStaticV217,STATIC_V217} from './static-v217.mjs';
const $=id=>document.getElementById(id),screen=$('screen'),renderer=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(480,270,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;screen.prepend(renderer.domElement);
const signal=createSignalV215(renderer);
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
let asset,model,head,eyes,particles,mixer,attack,watch,ready=false,time=0,playing=false,start=0,lastFrame=null,finished=false,muted=false,ctx,master,bus,crusher,fade,noiseGain,cutGate,staticMeter,outputMeter,endMeter,endBuffer,bank,audioTask=null,sources=new Set(),audioEvents=[],generation=0;
const chains=new Set(),up=new THREE.Vector3(),dir=new THREE.Vector3(),quat=new THREE.Quaternion();
const walls=[{id:'left',axis:'x',at:-3.4,start:-16,end:10,bottom:0,top:3.4,thickness:.2,material:'concrete'},{id:'right',axis:'x',at:3.4,start:-16,end:10,bottom:0,top:3.4,thickness:.2,material:'concrete'},{id:'rear',axis:'z',at:-16,start:-3.4,end:3.4,bottom:0,top:3.4,thickness:.2,material:'concrete'}];
function volume(){const value=Number($('volume').value);$('volumeVal').value=Math.round(value*100)+'%';if(master)master.gain.value=muted?0:value;}
function stopAudio(){generation++;if(cutGate){const now=ctx.currentTime;cutGate.gain.cancelScheduledValues(now);cutGate.gain.setValueAtTime(0,now);}for(const n of sources){try{n.stop()}catch{}n.disconnect();}sources.clear();for(const n of chains){try{n.disconnect()}catch{}}chains.clear();}
const endURL=new URL('./assets/631555-error.ogg',import.meta.url);
async function prepareEndClip(context){const r=await fetch(endURL);if(!r.ok)throw Error('Final error cue unavailable: '+r.status);const b=await context.decodeAudioData(await r.arrayBuffer());if(Math.abs(b.duration-.9)>.015||b.numberOfChannels!==1)throw Error('Unexpected final error cue format');return b;}
function analogNoise(){const samples=makeStaticV217(ctx.sampleRate,LENGTH),b=ctx.createBuffer(1,samples.length,ctx.sampleRate);b.copyToChannel(samples,0);return b;}
const isQA=['localhost','127.0.0.1'].includes(location.hostname),audioTrace=[];
function meterRMS(analyser){if(!analyser)return 0;const a=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(a);let sum=0;for(const v of a)sum+=v*v;return Math.sqrt(sum/a.length);}
function captureAudio(){if(isQA&&outputMeter)audioTrace.push({t:time,staticRMS:meterRMS(staticMeter),endRMS:meterRMS(endMeter),outputRMS:meterRMS(outputMeter),gate:cutGate.gain.value});}
// Review-only, deterministic stereo DSP on the ordinary Web Audio graph.
 // Chromium's worklet module load stalled in two CI runs. Use the standard
 // main-thread callback for this short isolated audition; no worklet prerequisite.
 function liveCrusher(context,readSeverity,onBlock){
  const node=context.createScriptProcessor(1024,2,2),dsp=new CrusherV215();
  node.onaudioprocess=e=>{const s=readSeverity(e.playbackTime),input=[e.inputBuffer.getChannelData(0),e.inputBuffer.getChannelData(1)],output=[e.outputBuffer.getChannelData(0),e.outputBuffer.getChannelData(1)];dsp.process(input,output,s,context.sampleRate);onBlock?.(input,output,s);};
  return node;
 }
 let audioStart=0,audioFrom=0,crusherValue=0,audioBlocks=0,audioPeak=0;
 function bounded(p,label,ms=15000){let timer;return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label+' timed out')),ms);})]).finally(()=>clearTimeout(timer));}
 async function audioReady(){
  if(!audioTask){
   ctx=new AudioContext();master=ctx.createGain();bus=ctx.createGain();fade=ctx.createGain();noiseGain=ctx.createGain();cutGate=ctx.createGain();cutGate.gain.value=0;
   const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-4;limiter.ratio.value=12;master.connect(limiter);limiter.connect(cutGate);if(isQA){staticMeter=ctx.createAnalyser();outputMeter=ctx.createAnalyser();endMeter=ctx.createAnalyser();staticMeter.fftSize=outputMeter.fftSize=endMeter.fftSize=1024;endMeter.connect(master);noiseGain.connect(staticMeter);staticMeter.connect(master);cutGate.connect(outputMeter);outputMeter.connect(ctx.destination);}else{noiseGain.connect(master);cutGate.connect(ctx.destination);}volume();
   // Keep the approved source preparation, with no asynchronous module
   // installation in the playback path.
   audioTask=bounded(Promise.all([prepareAttendantAudioV210(ctx),prepareEndClip(ctx)]),'Recorded audio preparation').then(([b,end])=>{
    bank=b;endBuffer=end;crusher=liveCrusher(ctx,clock=>{crusherValue=playing?severityV215(mode(),Math.max(0,audioFrom+clock-audioStart),Number($('corruption').value)):0;return crusherValue;},(input,output)=>{if(!playing)return;audioBlocks++;for(let i=0;i<output[0].length;i++)audioPeak=Math.max(audioPeak,Math.abs(output[0][i]),Math.abs(output[1][i]));});
    bus.connect(crusher);crusher.connect(fade);fade.connect(master);return b;
   }).catch(e=>{audioTask=null;void ctx.close().catch(()=>{});throw e;});
  }
  await bounded(ctx.resume(),'Audio context resume',6000);await audioTask;
 }
 function automate(from,clock=ctx.currentTime){
  if(!crusher)return;audioFrom=from;audioStart=clock;const duration=Math.max(.001,LENGTH-from),n=64,intensity=Number($('corruption').value);
  const p=fade.gain,fx=t=>1-THREE.MathUtils.smoothstep(t,2.77,STATIC_V217.effectsEnd);
  p.cancelScheduledValues(clock);p.setValueAtTime(fx(from),clock);for(let i=1;i<n;i++){const t=from+duration*i/(n-1);p.linearRampToValueAtTime(fx(t),clock+duration*i/(n-1));}
  // Hard final gate is downstream of the compressor, crusher and static.
  // No reverberation or processor latency can leak past blackout.
  const g=cutGate.gain;g.cancelScheduledValues(clock);g.setValueAtTime(1,clock);g.setValueAtTime(0,clock+duration);

  noiseGain.gain.setValueAtTime(intensity,clock);
 }
function position(node,p){node.positionX.value=p.x;node.positionY.value=p.y;node.positionZ.value=p.z;}
function spatial(p){const pan=ctx.createPanner();pan.panningModel='HRTF';pan.distanceModel='inverse';pan.refDistance=2;pan.rolloffFactor=1.25;pan.maxDistance=30;position(pan,p);return pan;}
function syncListener(){if(!ctx)return;camera.getWorldDirection(dir);camera.getWorldQuaternion(quat);up.set(0,1,0).applyQuaternion(quat);position(ctx.listener,camera.position);for(const [axis,k] of [['X','x'],['Y','y'],['Z','z']]){ctx.listener['forward'+axis].value=dir[k];ctx.listener['up'+axis].value=up[k];}}
function scheduleEndClip(from,clock){if(!endBuffer)return;const at=LENGTH-endBuffer.duration,offset=Math.max(0,from-at);if(offset>=endBuffer.duration)return;const n=ctx.createBufferSource(),g=ctx.createGain(),when=clock+Math.max(0,at-from),end=clock+LENGTH-from;n.buffer=endBuffer;n.playbackRate.value=1;g.gain.value=.75;n.connect(g);g.connect(isQA?endMeter:master);sources.add(n);chains.add(g);n.onended=()=>sources.delete(n);n.start(when,offset);n.stop(end);audioEvents.push({key:'error',at,rate:1,echoes:0,route:'recorded-end-cue',scheduledAt:when,scheduledEnd:end,duration:endBuffer.duration});}
function schedule(from){if(!bank)return;const clock=ctx.currentTime+.025;automate(from,clock);scheduleEndClip(from,clock);for(const cue of cuesV214($('mode').value)){
 const buffer=cue.key==='impact'?bank.steps[0]:cue.key==='fall'?bank.steps[1]:cue.key==='grunt'?bank.voices.get(256603)[0]:cue.key==='voice'?bank.voices.get(759435)[0]:analogNoise();
 const offset=Math.max(0,from-cue.at);if(offset>=buffer.duration)continue;
 const n=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter();n.buffer=buffer;n.playbackRate.value=1;filter.type='lowpass';filter.frequency.value=cue.key==='fall'?1300:cue.key==='impact'?2100:cue.key==='static'?Math.min(16000,ctx.sampleRate*.45):15000;g.gain.value=cue.gain;n.connect(filter);filter.connect(g);sources.add(n);chains.add(g);chains.add(filter);
 const f=frameV214($('mode').value,cue.at,Number($('motion').value),Number($('corruption').value),$('reduce').checked),p=cue.key==='fall'?{x:0,y:.15,z:f.z}: {x:0,y:cue.key==='impact'?1.15:1.7,z:0};
 if(cue.key==='static')g.connect(noiseGain);else{const pan=spatial(p);g.connect(pan);pan.connect(bus);chains.add(pan);}
 const echoes=cue.key!=='static'&&$('soundEcho').checked?reflectionPathsV211(p,{x:f.x,y:f.eye,z:f.z},walls,cue.key==='impact'||cue.key==='fall'?'step':'scream'):[];
 for(const e of echoes){const delay=ctx.createDelay(.5),low=ctx.createBiquadFilter(),level=ctx.createGain(),pan=spatial(e.position);delay.delayTime.value=e.delay;low.type='lowpass';low.frequency.value=e.cutoff;level.gain.value=e.gain;g.connect(delay);delay.connect(low);low.connect(level);level.connect(pan);pan.connect(bus);for(const k of [delay,low,level,pan])chains.add(k);}
 n.onended=()=>sources.delete(n);n.start(clock+Math.max(0,cue.at-from),offset);audioEvents.push({key:cue.key,at:cue.at,rate:1,echoes:echoes.length,route:cue.key==='static'?'progressive-static-crusher':'spatial-crusher',scheduledAt:clock+Math.max(0,cue.at-from),scheduledEnd:cue.key==='static'?clock+LENGTH-from:null});
 }}
const mode=()=>$('mode').value;
let headBase=null,skinMeshes=[],cameraQA=null;
const eyeMid=new THREE.Vector3(),vertex=new THREE.Vector3(),eyeWorld=new THREE.Vector3(),eyeScreen=new THREE.Vector3();
const CAMERA_CLEARANCE=.25,FACE_DISTANCE=.86;
function animatedFront(){let maxZ=-Infinity;for(const mesh of skinMeshes){mesh.skeleton.update();const count=mesh.geometry.getAttribute('position').count;for(let i=0;i<count;i++){mesh.getVertexPosition(i,vertex).applyMatrix4(mesh.matrixWorld);maxZ=Math.max(maxZ,vertex.z);}}return maxZ;}
function pose(t){
 if(!ready)return;const f=frameV214(mode(),t,Number($('motion').value),Number($('corruption').value),$('reduce').checked);
 // Use the genuine animation at explicit times; stable poses make scrubbing deterministic.
 if(headBase)head.quaternion.copy(headBase);
 attack.enabled=true;watch.enabled=true;attack.paused=true;watch.paused=true;
 const blend=THREE.MathUtils.smoothstep(t,.58,.92);attack.setEffectiveWeight(1-blend);watch.setEffectiveWeight(blend);attack.time=Math.min(asset.clips.attack.duration-.001,f.attackTime);watch.time=f.still?.1:Math.min(asset.clips.idle.duration-.001,Math.max(0,t-.82)*.45);mixer.update(0);
 const jitter=$('reduce').checked||f.still?0:Number($('corruption').value)*.055*Math.sin(Math.floor(t*19)*2.17);
 headBase=head.quaternion.clone();holder.rotation.z=jitter*.32;head.rotation.z+=jitter;holder.updateMatrixWorld(true);
 eyeMid.set(0,0,0);for(const e of eyes){const p=e.local.clone().applyMatrix4(head.matrixWorld);eyeMid.add(p);holder.worldToLocal(p);e.g.position.copy(p);e.g.quaternion.copy(head.getWorldQuaternion(new THREE.Quaternion()).premultiply(holder.getWorldQuaternion(new THREE.Quaternion()).invert()));}eyeMid.multiplyScalar(1/eyes.length);
 const front=animatedFront(),cameraZ=Math.max(f.z,front+CAMERA_CLEARANCE,eyeMid.z+FACE_DISTANCE);
 particles.tick(f.still?2.3:t);particles.mesh.scale.setScalar(1+f.shade*.55);
 camera.position.set(f.x,f.eye,cameraZ);camera.lookAt(eyeMid);camera.rotateX(f.pitch);camera.rotateZ(f.roll);camera.updateMatrixWorld(true);
 holder.updateMatrixWorld(true);for(const e of eyes)e.halo.quaternion.copy(camera.getWorldQuaternion(new THREE.Quaternion()).premultiply(e.g.getWorldQuaternion(new THREE.Quaternion()).invert()));
 if(isQA){const projected=eyes.map(e=>e.g.getWorldPosition(eyeWorld).project(camera).toArray());eyeScreen.copy(eyeMid).project(camera);cameraQA={front,clearance:cameraZ-front,position:camera.position.toArray(),eyeMid:eyeMid.toArray(),eyeScreen:eyeScreen.toArray(),eyes:projected,eyeDistance:camera.position.distanceTo(eyeMid)};}
 flashlight.position.copy(camera.position);target.position.copy(eyeMid);flashlight.intensity=12*(1-.6*f.fall)*(1-.6*f.cut);
 $('shade').style.opacity=f.shade*.8;$('glitch').style.opacity=f.glitch;$('cut').style.opacity=f.cut;$('cut').classList.toggle('line',f.line);$('phase').textContent=f.phase;$('time').textContent=t.toFixed(2)+' / 3.50 s';$('seek').value=t;syncListener();signal.render(scene,camera,f);lastFrame=f;const d=crusherSettingsV215(f.severity,ctx?.sampleRate||48000);$('signalState').textContent='Signal degradation '+Math.round(f.severity*100)+'% · '+d.bits+' bit / '+Math.round((ctx?.sampleRate||48000)/d.hold)+' Hz';
}
function update(){requestAnimationFrame(update);if(playing){time=Math.min(LENGTH,Math.max(audioFrom,audioFrom+ctx.currentTime-audioStart));pose(time);captureAudio();if(time>=LENGTH){playing=false;finished=true;stopAudio();$('pause').textContent='Pause';$('status').textContent='Signal lost · replay ready';}}}
function reset(){playing=false;finished=false;stopAudio();time=0;audioEvents=[];pose(0);$('pause').textContent='Pause';$('status').textContent='Ready · click Play';}
async function play(restart=true){const token=++generation;playing=false;$('status').textContent='Preparing local recorded audio…';try{await audioReady();if(token!==generation)return;stopAudio();if(restart||finished){time=0;audioEvents=[];audioTrace.length=0;audioBlocks=0;audioPeak=0;}finished=false;start=performance.now()-time*1000;playing=true;schedule(time);pose(time);$('status').textContent='Playing · '+MODES[mode()].name;$('pause').textContent='Pause';}catch(e){playing=false;$('status').textContent='Audio unavailable: '+e.message;console.error(e);}}
$('play').onclick=()=>play(true);$('pause').onclick=()=>{if(playing){playing=false;stopAudio();$('pause').textContent='Resume';$('status').textContent='Paused';}else if(time<LENGTH)void play(false);};$('reset').onclick=reset;
$('seek').oninput=()=>{playing=false;finished=false;stopAudio();time=Number($('seek').value);pose(time);$('pause').textContent='Resume';$('status').textContent='Scrub · silent preview';};
$('mode').onchange=()=>{$('modeDesc').textContent=MODES[mode()].description;reset();};
$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'Unmute':'Mute';volume();};$('volume').oninput=volume;
for(const id of ['motion','corruption'])$(id).oninput=()=>{$(id+'Val').value=Math.round(Number($(id).value)*100)+'%';pose(time);};
$('corruption').addEventListener('input',()=>{if(playing&&crusher)noiseGain.gain.setTargetAtTime(Number($('corruption').value),ctx.currentTime,.025);});
$('reduce').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;$('reduce').onchange=()=>pose(time);$('profile').onchange=()=>{const w=Number($('profile').value);renderer.setSize(w,Math.round(w*9/16),false);signal.resize(w,Math.round(w*9/16));pose(time);};
$('modeDesc').textContent=MODES[mode()].description;volume();
try{asset=await preloadWrappedV184();model=cloneSkeleton(asset.template);model.traverse(o=>{if(o.isMesh)o.frustumCulled=false;if(o.isSkinnedMesh)skinMeshes.push(o);});holder.add(model);({head,eyes}=makeEyes(model,holder));particles=makeCorruption(holder);mixer=new THREE.AnimationMixer(model);attack=mixer.clipAction(asset.clips.attack);watch=mixer.clipAction(asset.clips.idle);for(const a of [attack,watch]){a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.play();a.paused=true;}ready=true;for(const id of ['play','pause','reset'])$(id).disabled=false;reset();update();}catch(e){$('status').textContent='Actor load failed: '+e.message;console.error(e);}
if(['localhost','127.0.0.1'].includes(location.hostname))window.__DEATH_LAB_V214__={state:()=>({ready,time,playing,finished,mode:mode(),frame:lastFrame,cameraQA,triangles:asset?.triangles,eyes:eyes?.length,motes:particles?.mesh.count,audioReady:!!bank,audioEvents:audioEvents.slice(),nodes:sources.size,renderer:renderer.getSize(new THREE.Vector2()).toArray(),crusher:!!crusher,crusherValue,audioBlocks,audioPeak,audioContextState:ctx?.state,status:$('status').textContent}),pixels:()=>renderer.domElement.toDataURL(),audioTrace:()=>audioTrace.slice(),audioMeters:()=>({staticRMS:meterRMS(staticMeter),endRMS:meterRMS(endMeter),outputRMS:meterRMS(outputMeter),gate:cutGate?.gain.value}),async auditionDSP(s){
 if(!ctx||!crusher||ctx.state!=='running')throw Error('Play the lab before probing audio');
 const osc=ctx.createOscillator(),amp=ctx.createGain(),silent=ctx.createGain();osc.frequency.value=697;amp.gain.value=.23;silent.gain.value=0;
 let resolve;const result=new Promise(r=>{resolve=r;});let blocks=0;
 const n=liveCrusher(ctx,()=>s,(input,output)=>{if(++blocks<5)return;const data=output[0];let energy=0,changes=0;for(let i=0;i<data.length;i++){energy+=data[i]**2;if(i&&Math.abs(data[i]-data[i-1])>1e-6)changes++;}resolve({rms:Math.sqrt(energy/data.length),changes,samples:data.length,severity:s,blocks});});
 osc.connect(amp);amp.connect(n);n.connect(silent);silent.connect(ctx.destination);osc.start();
 try{return await bounded(result,'Live stereo DSP callback',5000);}finally{osc.stop();n.onaudioprocess=null;for(const node of [osc,amp,n,silent])node.disconnect();}
 },seek:t=>{$('seek').value=t;$('seek').dispatchEvent(new Event('input'));}};
