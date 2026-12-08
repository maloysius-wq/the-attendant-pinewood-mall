import * as THREE from '../vendor/three/build/three.module.js';
import {findComposerV176} from './analog-pipeline-v176.mjs';
import {prepareAttendantAudioV210} from './attendant-audio-v210.js';
import {reflectionPathsV211} from './attendant-echo-v211.mjs';
import {CrusherV215} from '../review/death-v214/crusher-v215.mjs';
import {makeStaticV217,STATIC_V217} from '../review/death-v214/static-v217.mjs';
import {cuesV214,severityV215} from '../review/death-v214/timeline.mjs';
import {ATTACK_CONTACT_V217,LENGTH,DEATH_INTENSITY_V218,deathFrameV218,turnV218,wrapAngleV218} from './death-rules-v218.mjs';
import {createDeathPassV218} from './death-signal-v218.js';
import {CHAPTER1_RECOVERY_V140} from './chapter1-recovery-rules-v140.mjs';
import {resetPlayerStrideV200} from './stride-v200.mjs';
const endURL=new URL('../review/death-v214/assets/631555-error.ogg',import.meta.url);
let rawEnd;
const endBytes=()=>rawEnd??=fetch(endURL).then(r=>{if(!r.ok)throw Error('Local death cue missing');return r.arrayBuffer();}).catch(e=>{rawEnd=null;throw e;});
export function installDeathV218(game,audio){
 if(game.deathV218)return game.deathV218;
 const composer=findComposerV176(game);if(!composer)throw Error('V218 requires the actual game composer');
 const pass=createDeathPassV218();composer.addPass(pass);
 const camera=game.camera,yaw=game.controls.yaw,pitch=game.controls.pitch,actor=()=>game.attendant,visual=()=>actor()?.visualV184;
 const shade=document.createElement('div'),black=document.createElement('div');
 for(const node of [shade,black]){Object.assign(node.style,{position:'fixed',inset:'0',pointerEvents:'none',zIndex:'29',display:'none',opacity:'0'});document.body.append(node);}
 shade.style.background='radial-gradient(ellipse,transparent 15%,#000 100%)';black.style.background='#000';
 let active=false,finished=false,turn=null,seq=null,prepared=null,bank=null,endBuffer=null,context=null,task=null,events=[],samples=[],completion=null,graph=null,wind=null,windupClock=0,windupSource=null;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const pos=new THREE.Vector3(),delta=new THREE.Vector3(),aim=new THREE.Vector3(),size=new THREE.Vector2(),dir=new THREE.Vector3(),up=new THREE.Vector3(),q=new THREE.Quaternion(),right=new THREE.Vector3();
 const targetYaw=p=>Math.atan2(yaw.position.x-p.x,yaw.position.z-p.z);
 const note=(key,extra={})=>events.push({key,...extra});
 function prep(){const ctx=audio.ctx;if(!ctx)return Promise.resolve(false);if(context!==ctx){context=ctx;task=null;bank=endBuffer=null;}if(!task)task=Promise.all([prepareAttendantAudioV210(ctx),endBytes().then(b=>ctx.decodeAudioData(b.slice(0)))]).then(([b,e])=>{if(context!==ctx)return false;if(Math.abs(e.duration-.9)>.015)throw Error('V218 incorrect end cue duration');bank=b;endBuffer=e;return true;}).catch(e=>{task=null;console.warn('Death audio prewarm failed',e);return false;});return task;}
 void endBytes().catch(()=>{});void prep();
 function disconnectGraph(){if(windupSource){try{windupSource.stop()}catch{}windupSource.disconnect();windupSource=null;}if(wind){wind.disconnect();wind=null;}if(!graph)return;const g=graph;graph=null;g.gate.gain.value=0;for(const n of g.sources){try{n.stop()}catch{}n.disconnect();}g.crusher.onaudioprocess=null;for(const n of g.nodes)try{n.disconnect()}catch{}}
 function staticBuffer(ctx){const x=makeStaticV217(ctx.sampleRate,LENGTH),b=ctx.createBuffer(1,x.length,ctx.sampleRate);b.copyToChannel(x,0);return b;}
 function cancelTurn(){turn=null;if(windupSource){try{windupSource.stop()}catch{}windupSource.disconnect();windupSource=null;}if(wind){wind.disconnect();wind=null;}}
 function startTurn(){if(active||game.dead)return;cancelTurn();turn={yaw:yaw.rotation.y,pitch:pitch.rotation.x,root:actor().root.position.clone(),last:0};windupClock=performance.now();void prep();const ctx=audio.ctx;if(ctx&&ctx.state==='running'){wind=ctx.createGain();wind.gain.value=1;wind.connect(audio.sfx);windupSource=ctx.createBufferSource();windupSource.buffer=staticBuffer(ctx);windupSource.connect(wind);windupSource.start();} }
 function turnFrame(t){
  if(!turn||active||game.dead)return;
  const root=actor().root.position;const eye=visual().deathEyes();const y=targetYaw(root),pitchTarget=Math.atan2(eye.y-yaw.position.y,Math.max(.3,Math.hypot(root.x-yaw.position.x,root.z-yaw.position.z)));
  yaw.rotation.y=turnV218(turn.yaw,y,t,reduced());pitch.rotation.x=turn.pitch+(pitchTarget-turn.pitch)*clamp(t/ATTACK_CONTACT_V217,0,1);
  turn.last=t;camera.updateWorldMatrix(true,false);
 }
 function audioClock(){return seq?.audioStart!==null&&context?.state==='running'?ATTACK_CONTACT_V217+Math.max(0,context.currentTime-seq.audioStart):ATTACK_CONTACT_V217+(performance.now()-seq.wallStart)/1000;}
 function syncListener(){camera.getWorldPosition(pos);camera.getWorldDirection(dir);camera.getWorldQuaternion(q);up.set(0,1,0).applyQuaternion(q);for(const k of ['x','y','z']){const a=k.toUpperCase();context.listener['position'+a].value=pos[k];context.listener['forward'+a].value=dir[k];context.listener['up'+a].value=up[k];}}
 function startAudio(){
  const ctx=audio.ctx;if(!ctx||ctx.state!=='running')return;
  const g={nodes:[],sources:new Set(),clock:ctx.currentTime+.008,recorded:false};
  const gain=v=>{const n=ctx.createGain();n.gain.value=v;g.nodes.push(n);return n;};
  g.gate=gain(1);g.gate.connect(ctx.destination);g.gate.gain.setValueAtTime(0,g.clock+LENGTH-ATTACK_CONTACT_V217);
  const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-4;limiter.ratio.value=12;g.nodes.push(limiter);limiter.connect(g.gate);
  g.master=gain(seq.volume);g.master.connect(limiter);g.bus=gain(1);const fade=gain(1),dsp=new CrusherV215();
  g.crusher=ctx.createScriptProcessor(1024,2,2);g.nodes.push(g.crusher);g.crusher.onaudioprocess=e=>{const t=ATTACK_CONTACT_V217+Math.max(0,e.playbackTime-g.clock),s=severityV215('hybrid',t,DEATH_INTENSITY_V218);dsp.process([e.inputBuffer.getChannelData(0),e.inputBuffer.getChannelData(1)],[e.outputBuffer.getChannelData(0),e.outputBuffer.getChannelData(1)],s,ctx.sampleRate);};
  g.bus.connect(g.crusher);g.crusher.connect(fade);fade.connect(g.master);fade.gain.setValueAtTime(1,g.clock);fade.gain.setValueAtTime(1,g.clock+2.77-ATTACK_CONTACT_V217);fade.gain.linearRampToValueAtTime(0,g.clock+STATIC_V217.effectsEnd-ATTACK_CONTACT_V217);
  const n=ctx.createBufferSource();n.buffer=staticBuffer(ctx);n.connect(g.master);g.sources.add(n);n.start(g.clock,ATTACK_CONTACT_V217);n.stop(g.clock+LENGTH-ATTACK_CONTACT_V217);note('static',{at:0,resumedAt:ATTACK_CONTACT_V217,end:LENGTH,intensity:1});
  graph=g;seq.audioStart=g.clock;
  const addRecorded=()=>{if(!active||graph!==g||g.recorded||!bank||!endBuffer)return;g.recorded=true;const now=audioClock(),end=g.clock+LENGTH-ATTACK_CONTACT_V217;
   for(const cue of [...cuesV214('hybrid').filter(c=>c.key!=='static'),{at:LENGTH-endBuffer.duration,key:'error',gain:.75}]){
    const buffer=cue.key==='impact'?bank.steps[0]:cue.key==='fall'?bank.steps[1]:cue.key==='grunt'?bank.voices.get(256603)[0]:cue.key==='voice'?bank.voices.get(759435)[0]:endBuffer;
    const when=Math.max(ctx.currentTime+.003,g.clock+cue.at-ATTACK_CONTACT_V217),offset=Math.max(0,ATTACK_CONTACT_V217+when-g.clock-cue.at);if(offset>=buffer.duration||when>=end)continue;
    const n=ctx.createBufferSource(),level=gain(cue.gain);n.buffer=buffer;n.playbackRate.value=1;n.connect(level);g.sources.add(n);
    let echoes=0;
    if(cue.key==='error'){level.connect(g.master);}else{
     const p=cue.key==='fall'?{x:seq.origin.x,y:seq.floor+.15,z:seq.origin.z}:{x:seq.root.x,y:seq.root.y+(cue.key==='impact'?1.15:1.7),z:seq.root.z};
     const spatial=(point)=>{const a=ctx.createPanner();a.panningModel='HRTF';a.distanceModel='inverse';a.refDistance=2;a.rolloffFactor=1.25;a.maxDistance=30;for(const k of ['x','y','z'])a['position'+k.toUpperCase()].value=point[k];g.nodes.push(a);return a;};
     const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=cue.key==='fall'?1300:cue.key==='impact'?2100:15000;g.nodes.push(f);level.connect(f);const pan=spatial(p);f.connect(pan);pan.connect(g.bus);
     const shell=game.mallLayoutV70?.shell,listener={x:seq.origin.x,y:seq.origin.y,z:seq.origin.z};for(const r of reflectionPathsV211(p,listener,[...(shell?.walls||[]),...(shell?.gates||[])],cue.key==='fall'||cue.key==='impact'?'step':'scream',(a,b)=>game.world.hasLOS(a,b))){const delay=ctx.createDelay(.5),low=ctx.createBiquadFilter(),vol=gain(r.gain),panner=spatial(r.position);delay.delayTime.value=r.delay;low.type='lowpass';low.frequency.value=r.cutoff;g.nodes.push(delay,low);f.connect(delay);delay.connect(low);low.connect(vol);vol.connect(panner);panner.connect(g.bus);echoes++;}
    }
    n.start(when,offset);n.stop(end);note(cue.key,{at:cue.at,end:cue.key==='error'?LENGTH:null,rate:1,echoes,offset});
   }
  };
  if(bank&&endBuffer)addRecorded();else void prep().then(addRecorded);
 }
 function clear(){cancelTurn();disconnectGraph();active=false;finished=false;seq=null;completion=null;pass.enabled=false;shade.style.display=black.style.display='none';shade.style.opacity=black.style.opacity='0';camera.rotation.z=0;events=[];samples=[];}
 function end(){if(!active)return;active=false;finished=true;pass.enabled=false;black.style.opacity='1';disconnectGraph();note('blackout',{at:LENGTH});const cb=completion;completion=null;cb?.();}
 function applyFrame(t){
  if(!seq)return;const f=deathFrameV218(t,reduced());
  // Follow the approved fall in the actual encounter's outward direction.
  const travel=Math.max(0,f.z-1.05),wanted=seq.origin.clone().addScaledVector(seq.out,travel).addScaledVector(seq.side,f.x);
  // Do not move the eye through fixed geometry during the recoil.
  const previous=yaw.position.clone();let allowed=previous.clone();const n=Math.max(1,Math.ceil(Math.hypot(wanted.x-previous.x,wanted.z-previous.z)/.08));for(let i=1;i<=n;i++){const x=previous.x+(wanted.x-previous.x)*i/n,z=previous.z+(wanted.z-previous.z)*i/n;if(!game.world.canStand(x,z))break;allowed.x=x;allowed.z=z;}
  yaw.position.set(allowed.x,seq.floor+f.eye,allowed.z);
  const eye=visual().deathPose(t,yaw.position);aim.copy(eye).sub(yaw.position);yaw.rotation.y=Math.atan2(-aim.x,-aim.z);pitch.rotation.x=Math.atan2(aim.y,Math.hypot(aim.x,aim.z))+f.pitch;camera.rotation.z=f.roll;
  camera.updateWorldMatrix(true,false);visual().deathHalos();
  if(game.flashlight){game.flashlight.position.copy(yaw.position);game.flashlight.target.position.copy(eye);game.flashlight.target.updateMatrixWorld(true);}
  if(graph)syncListener();
  pass.enabled=true;const u=pass.uniforms;game.renderer.getDrawingBufferSize(size);u.size.value.copy(size);u.severity.value=f.severity;u.tick.value=f.reduced?0:t;u.motion.value=f.reduced?0:1;shade.style.opacity=String(f.shade*.8);black.style.opacity=String(f.cut);
  if(samples.length<240)samples.push({t,eye:yaw.position.y-seq.floor,severity:f.severity,cut:f.cut,root:actor().root.position.toArray(),yaw:yaw.rotation.y,pitch:pitch.rotation.x,position:yaw.position.toArray()});
 }
 function begin(reason,showDeath){
  if(reason!==CHAPTER1_RECOVERY_V140.contactDeathReason||!visual()?.validContact(yaw.position)||!visual()?.deathPose)return false;
  if(active||game.dead)return false;
  const oldTurn=turn;turnFrame(ATTACK_CONTACT_V217);cancelTurn();resetPlayerStrideV200(game);
  const root=actor().root.position.clone(),origin=yaw.position.clone(),out=origin.clone().sub(root);out.y=0;if(out.lengthSq()<.0001)out.set(Math.sin(yaw.rotation.y),0,Math.cos(yaw.rotation.y));out.normalize();const side=new THREE.Vector3(out.z,0,-out.x);
  const volume=audio.master?.gain.value??Number(document.getElementById('volumeRange')?.value||.45);
  seq={root,origin,out,side,floor:root.y,volume:clamp(volume,0,1),wallStart:performance.now(),audioStart:null};completion=showDeath;active=true;finished=false;events=[];samples=[];
  note('contact',{at:ATTACK_CONTACT_V217,initialYaw:oldTurn?.yaw??yaw.rotation.y,targetYaw:targetYaw(root),root:root.toArray(),player:origin.toArray()});
  game.dead=true;game.running=false;game.controls.unlock();audio.setPaused(true);actor().audioV210?.stop();document.getElementById('blood')?.classList.remove('show');game.clearGore();document.getElementById('deathCopy').textContent=reason;
  shade.style.display=black.style.display='block';startAudio();applyFrame(ATTACK_CONTACT_V217);return true;
 }
 const originalRender=composer.render;composer.render=function(...args){if(active){const t=Math.min(LENGTH,audioClock());applyFrame(t);if(t>=LENGTH)end();}else if(game.running&&audio.ctx&&!bank)void prep();return originalRender.apply(this,args);};
 const originalReset=game.resetState;game.resetState=function(...args){clear();return originalReset.apply(this,args);};
 const state=()=>({active,finished,intensity:DEATH_INTENSITY_V218,turn:turn?{initial:turn.yaw,last:turn.last}:null,root:actor()?.root.position.toArray(),audioReady:!!bank&&!!endBuffer,audioNodes:graph?.sources.size??0,pass:pass.enabled,events:events.slice(),samples:samples.slice(),black:Number(black.style.opacity),dead:game.dead});
 game.deathV218={startTurn,turnFrame,cancelTurn,begin,clear,prepare:prep,getState:state};
 if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('attendantQA'))window.__PINEWOOD_DEATH_V218_QA__={getState:state,prepare:prep,orientForTest(angle){yaw.rotation.y=angle;pitch.rotation.x=0;camera.updateWorldMatrix(true,false);return yaw.rotation.y;},turnForTest(t){turnFrame(t);return {yaw:yaw.rotation.y,pitch:pitch.rotation.x,root:actor().root.position.toArray()};}};
 return game.deathV218;
}
