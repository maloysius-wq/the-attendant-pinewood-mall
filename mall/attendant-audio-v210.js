/** V210 exact owner-approved Broken DSP and revised two thuds, local pinned recordings. */
import * as THREE from '../vendor/three/build/three.module.js';
import {processVoice} from '../review/attendant-v208/corruption-v209.mjs';
import {clearerThudsV212} from './attendant-footstep-tone-v212.mjs';
import {SOUND_V210 as cfg,VOICE_IDS_V210,stepContactsV210,voiceWindowsV210,fadeSliceV210} from './attendant-audio-rules-v210.mjs';
import {reflectionPathsV211} from './attendant-echo-v211.mjs';
const localBase=new URL('../review/attendant-v208/assets/',import.meta.url);
export const SOURCES_V210=Object.freeze([
  {
    "id": 512241,
    "kind": "step",
    "raw": "512241.mp3",
    "processed": "512241-processed.ogg",
    "sha256": "2a0fe0a5cf15d2995a5ee5c61ab3d3b9ecd56e99b5837fee3f3c1b990558ddd3",
    "processedSha256": "200f4aa0a77aa6d409457ce1a9c0d585f51a1599962767d92dd52d4a29d29093"
  },
  {
    "id": 759435,
    "kind": "scream",
    "raw": "759435.mp3",
    "processed": "759435-processed.ogg",
    "sha256": "f8fa64cf22d6ac0293fa2cd364d872685a5c712144ba40516823d48701f6354c",
    "processedSha256": "2148bb176f546f47c9ebfde871a22ccb8bc2faa39b644ce3e26501173050a0ef"
  },
  {
    "id": 556976,
    "kind": "scream",
    "raw": "556976.mp3",
    "processed": "556976-processed.ogg",
    "sha256": "a7c4abd986ee308854ac33b6d5cad5f67d5d4c2b0eb36bd1a2231d3f93597dc4",
    "processedSha256": "c58d51aba0744c8998134bdc3b8786d738c5c33207e95669f4aa08b4ed56ee29"
  },
  {
    "id": 547185,
    "kind": "scream",
    "raw": "547185.mp3",
    "processed": "547185-processed.ogg",
    "sha256": "2058e912e65d4431cd356fe8678c5783f0f84fa9b33440fad3925684d12e35e2",
    "processedSha256": "3c88818be629b87d5f1ffd7617373be103f5f8a0d26f626cb88e8635ff58deac"
  },
  {
    "id": 547184,
    "kind": "scream",
    "raw": "547184.mp3",
    "processed": "547184-processed.ogg",
    "sha256": "8674f8f2cdba3cd6fb2a57b6f603403908df8c642ae6064452554da92eee169e",
    "processedSha256": "dab8a6991faa82e6acacb02bc3602ed23f850dfdac7c505a95c751b292313cfc"
  },
  {
    "id": 256603,
    "kind": "grunt",
    "raw": "256603.mp3",
    "processed": "256603-processed.ogg",
    "sha256": "f0235bb72fc4a549a6ecfb0e237c271e91a4ed845c25f4ebb70735bb3c9b3d76",
    "processedSha256": "bc41be091944e9b7e1251dc23eb43364043c7aa9a417253d41bf3dc9aa0badb1"
  },
  {
    "id": 257710,
    "kind": "grunt",
    "raw": "257710.mp3",
    "processed": "257710-processed.ogg",
    "sha256": "678c86ebcc5200f6d188d1b21a6a2e505900dcbbd65870c998d6212b41f9786f",
    "processedSha256": "b857f3278dc7789a79a2a9731d04d5ac26dec92e254bf90d80429535b3b5dba6"
  },
  {
    "id": 547205,
    "kind": "grunt",
    "raw": "547205.mp3",
    "processed": "547205-processed.ogg",
    "sha256": "c602f97bdb52b64093e389192bb85c65303f2e128503742779d39e48d9d1851a",
    "processedSha256": "e10a806ff1573bbb736ce62d38743fc095eeffbbbae85a32148103275f6a29b3"
  },
  {
    "id": 547195,
    "kind": "grunt",
    "raw": "547195.mp3",
    "processed": "547195-processed.ogg",
    "sha256": "8b38e3a885bc8c914fa2dadc7d01e17a31b0ce8c0f042f62d575aabaef0f85d5",
    "processedSha256": "bac5ab31aca4b0ad24cdbf3b6c4a388c4fd255349835833e0d44834b7f613986"
  },
  {
    "id": 547192,
    "kind": "grunt",
    "raw": "547192.mp3",
    "processed": "547192-processed.ogg",
    "sha256": "1faaafc205ba9e9c66c244dfed90ad849628f6e72e021246bc0dcffddca55b80",
    "processedSha256": "81d557da7bc97e69fe3d960fc91b03c3654a928786f64a60a11e25fa2aaec3c2"
  },
  {
    "id": 852202,
    "kind": "scream",
    "raw": "852202.mp3",
    "processed": "852202-processed.ogg",
    "sha256": "77e04a5f4c9741f14a8f00810a6b643f21957f099684bcbaff90b71a34a9856b",
    "processedSha256": "d1e0efcd114720cf480c47a0ea3ceeddc034805693d38a3022b81e9786efc670"
  },
  {
    "id": 848650,
    "kind": "idle",
    "raw": "848650.mp3",
    "processed": "848650-processed.ogg",
    "sha256": "655ea28b980264e01802f5c3b80f854277cb39d0c4bdd0a9d7d2935da4ff55a0",
    "processedSha256": "7bee63acfd86751a1c7eeedf27735f08228ebfcdc3ff1d890be1bba087319c3f"
  }
]);
const rawBytes=new Map(),prepared=new WeakMap(),owners=new WeakMap();
const getBytes=s=>{if(!rawBytes.has(s))rawBytes.set(s,fetch(new URL(s,localBase),{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('Missing local Attendant audio '+s);return r.arrayBuffer();}).catch(e=>{rawBytes.delete(s);throw e;}));return rawBytes.get(s);};
const mono=b=>{const a=new Float32Array(b.length);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<a.length;i++)a[i]+=d[i]/b.numberOfChannels;}return a;};
function makeBuffer(ctx,samples,sr){const b=ctx.createBuffer(1,samples.length,sr);b.copyToChannel(samples,0);return b;}
export function prepareAttendantAudioV210(ctx){
 if(!ctx)return Promise.resolve(null);
 if(!prepared.has(ctx))prepared.set(ctx,(async()=>{
  const voices=new Map(),report=[];let steps;
  const decode=async f=>ctx.decodeAudioData((await getBytes(f)).slice(0));
  // Sequential DSP avoids a decode burst; cached once per shared AudioContext.
  for(const s of SOURCES_V210){
   const raw=await decode(s.raw),x=mono(raw);
   if(s.kind==='step'){const legacy=await decode(s.processed),t=clearerThudsV212(x,mono(legacy),raw.sampleRate);steps=t.steps.map(y=>makeBuffer(ctx,y,raw.sampleRate));report.push({id:s.id,kind:s.kind,count:steps.length,durations:steps.map(b=>b.duration),shelf:t.shelfDb,clarity:t.clarity,alignment:t.alignment,correlation:t.correlation});continue;}
   const d=processVoice(x,raw.sampleRate,'broken'),collection=s.id===556976||s.id===256603;
   const windows=voiceWindowsV210(x,raw.sampleRate,collection,s.kind==='grunt'?1.45:s.kind==='idle'?2.7:2.05);
   const buffers=windows.map(([a,b])=>makeBuffer(ctx,fadeSliceV210(d.samples,a,b,raw.sampleRate),raw.sampleRate));
   if(!buffers.length)throw Error('No recorded voice regions for '+s.id);
   voices.set(s.id,buffers);report.push({id:s.id,kind:s.kind,count:buffers.length,durations:buffers.map(b=>b.duration),bits:d.metrics.bits,hold:d.metrics.hold,clipped:d.metrics.clipped,difference:d.metrics.relativeDifference});
  }
  if(!steps||steps.length!==2||voices.size!==11)throw Error('Incomplete Attendant audio bank');
  return {steps,voices,report};
 })().catch(e=>{prepared.delete(ctx);throw e;}));
 return prepared.get(ctx);
}
export function installAttendantAudioV210(game,actor,audio){
 if(!audio)throw Error('V210 requires the existing game audio mixer');
 if(actor.audioV210)return actor.audioV210;
 const owner=owners.get(audio);owner?.dispose();
 const state={travel:0},records=[],nodes=new Set(),voiceNodes=new Set(),echoes=new Set(),pos=new THREE.Vector3(),cameraPos=new THREE.Vector3(),direction=new THREE.Vector3(),up=new THREE.Vector3(),quat=new THREE.Quaternion();
 let ctx=null,bank=null,panner=null,task=null,failed=null,previous=null,stepIndex=0,voiceIndex={scream:0,grunt:0,idle:0},variantIndex=new Map(),idleAt=0,disposed=false;
 const note=(kind,extra={})=>{records.push({kind,time:game.time,...extra});if(records.length>100)records.shift();};
 const set=(param,v)=>{if(param)param.value=v;};
 const releaseEcho=e=>{clearTimeout(e.timer);for(const n of e.chain){try{n.disconnect();}catch{}}echoes.delete(e);};
 const stop=(set=nodes)=>{for(const n of [...set]){try{n.stop();}catch{}nodes.delete(n);voiceNodes.delete(n);}if(set===nodes)for(const e of [...echoes])releaseEcho(e);};
 function reflections(n,kind,gain,buffer){
  const source={x:pos.x,y:pos.y+(kind==='step'?.18:1.65),z:pos.z},listener={x:cameraPos.x,y:cameraPos.y,z:cameraPos.z};
  const shell=game.mallLayoutV70?.shell;
  const paths=reflectionPathsV211(source,listener,[...(shell?.walls||[]),...(shell?.gates||[])],kind,(a,b)=>game.world?.hasLOS?.(a,b)??true);
  for(const path of paths){
   if(echoes.size>=30)break;
   const delay=ctx.createDelay(.5),filter=ctx.createBiquadFilter(),level=ctx.createGain(),spatial=ctx.createPanner();
   delay.delayTime.value=path.delay;filter.type='lowpass';filter.frequency.value=path.cutoff;filter.Q.value=.7;level.gain.value=gain*path.gain;
   spatial.panningModel='HRTF';spatial.distanceModel='inverse';spatial.refDistance=cfg.refDistance;spatial.rolloffFactor=cfg.rolloff;spatial.maxDistance=cfg.maxDistance;
   for(const [axis,key] of [['X','x'],['Y','y'],['Z','z']])spatial['position'+axis].value=path.position[key];
   n.connect(delay);delay.connect(filter);filter.connect(level);level.connect(spatial);spatial.connect(audio.sfx);
   const e={chain:[delay,filter,level,spatial],timer:null};echoes.add(e);
   e.timer=setTimeout(()=>releaseEcho(e),(buffer.duration+path.delay+.12)*1000);
  }
  return paths.map(p=>({id:p.id,position:[p.position.x,p.position.y,p.position.z],delay:p.delay,gain:p.gain,extra:p.extra,late:!!p.late}));
 }
 function reset(){stop();state.travel=0;previous=null;stepIndex=0;idleAt=0;records.length=0;}
 function dispose(){if(disposed)return;disposed=true;reset();panner?.disconnect();if(owners.get(audio)===api)owners.delete(audio);}
 function sync(){
  if(!ctx||!panner)return;
  actor.root.getWorldPosition(pos);game.camera.getWorldPosition(cameraPos);game.camera.getWorldDirection(direction);game.camera.getWorldQuaternion(quat);up.set(0,1,0).applyQuaternion(quat);
  for(const [axis,k]of [['X','x'],['Y','y'],['Z','z']]){set(panner['position'+axis],pos[k]+(k==='y'?1.05:0));set(ctx.listener['position'+axis],cameraPos[k]);set(ctx.listener['forward'+axis],direction[k]);set(ctx.listener['up'+axis],up[k]);}
 }
 function prepare(){
  if(disposed||!audio.ctx||!audio.sfx)return Promise.resolve(null);
  if(task)return task;ctx=audio.ctx;panner=ctx.createPanner();panner.panningModel='HRTF';panner.distanceModel='inverse';panner.refDistance=cfg.refDistance;panner.rolloffFactor=cfg.rolloff;panner.maxDistance=cfg.maxDistance;panner.connect(audio.sfx);
  task=prepareAttendantAudioV210(ctx).then(b=>{if(!disposed){bank=b;note('ready',{count:b.report.length});}return b;}).catch(e=>{failed=String(e);console.warn('V210 recorded Attendant audio unavailable:',e);return null;});return task;
 }
 function play(buffer,kind,gain,id,variant){
  if(!bank||disposed||!panner||audio.paused||game.dead||!actor.awake||!actor.root.visible||!buffer)return;
  sync();const n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=buffer;n.playbackRate.value=1;g.gain.value=gain;n.connect(g);g.connect(panner);nodes.add(n);if(kind!=='step')voiceNodes.add(n);
  const reflectionsV211=reflections(n,kind,gain,buffer);n.onended=()=>{nodes.delete(n);voiceNodes.delete(n);n.disconnect();g.disconnect();};n.start();
  note(kind,{id,variant,gain,position:pos.toArray(),listener:cameraPos.toArray(),duration:buffer.duration,rate:n.playbackRate.value,reflections:reflectionsV211});
 }
 function vocal(kind){
  if(!bank)return;const ids=VOICE_IDS_V210[kind],id=ids[voiceIndex[kind]++%ids.length],variants=bank.voices.get(id);if(!variants?.length)return;
  const index=(variantIndex.get(id)||0)%variants.length;variantIndex.set(id,index+1);
  // Detection and attack take priority over an existing idle vocalization.
  if(kind!=='idle')stop(voiceNodes);else if(voiceNodes.size)return;
  play(variants[index],kind,kind==='scream'?cfg.screamGain:kind==='grunt'?cfg.attackGain:cfg.idleGain,id,index);
 }
 function tick(dt,before,clip){
  if(disposed)return;
  if(!actor.root.visible||!actor.awake||game.dead||audio.paused){stop();state.travel=0;previous=null;idleAt=0;return;}
  if(!task)void prepare();if(!bank)return;sync();
  const d=Math.hypot(actor.root.position.x-before.x,actor.root.position.z-before.z);
  for(let i=0,n=stepContactsV210(state,d,clip,dt);i<n;i++){const index=stepIndex++%2;play(bank.steps[index],'step',clip==='run'?cfg.runGain:cfg.walkGain,512241,index);}
  if(clip!==previous){
   if(clip==='scream')vocal('scream');
   else if(clip==='attack'&&!game.deathV218)vocal('grunt');
   previous=clip;
  }
  if(!idleAt)idleAt=game.time+cfg.idleMin;
  if(game.time>=idleAt&&(clip==='idle'||clip==='walk')&&actor.state!=='stalk'&&actor.state!=='stunned'){
   vocal('idle');idleAt=game.time+cfg.idleMin+((stepIndex+voiceIndex.idle*3)%8);
  }
 }
 const api={prepare,tick,reset,dispose,stop:()=>{stop();state.travel=0;previous=null;idleAt=0;},getState:()=>({ready:!!bank,failed,profile:'broken',bank:bank?.report??[],events:records.slice(),playing:nodes.size,reflectionNodes:echoes.size,position:panner?[panner.positionX.value,panner.positionY.value,panner.positionZ.value]:null,listener:ctx?[ctx.listener.positionX.value,ctx.listener.positionY.value,ctx.listener.positionZ.value]:null,panning:panner?.panningModel,connectedToGameSfx:!!panner})};
 actor.audioV210=api;owners.set(audio,api);
 if(!audio.attendantPauseHookV210){const old=audio.setPaused;audio.setPaused=function(v){if(v)owners.get(this)?.stop();return old.call(this,v);};audio.attendantPauseHookV210=true;}
 // Prime local source bytes without creating a new context or blocking the mall.
 for(const s of SOURCES_V210){void getBytes(s.raw).catch(()=>{});if(s.kind==='step')void getBytes(s.processed).catch(()=>{});}
 if(audio.ctx)void prepare();return api;
}
