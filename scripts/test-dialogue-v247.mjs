import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {applyCurrentDialogueV247,prepareDialogueV247,installDialogueAudioV247,RENEE_GAME_GAIN_V247,RENEE_FILM_GAIN_V247,patchDialogueV247} from '../mall/dialogue-runtime-v247.mjs';
import {CHAPTER1_LINES_V247,CHAPTER1_TIMING_V247 as t} from '../story/chapter1-dialogue-v247.mjs';
import {renderRadioWav,pulseStepV248,PA_PITCH_RATIO_V248,RENEE_FILM_GAIN_V248,RENEE_GAME_GAIN_V248,PA_GAME_GAIN_V248} from '../opening/radio-chatter-v245.mjs';
import {STORY_DATA_V17} from '../story/story-data.js';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
test('current transcript supersedes archived recordings and all live voices share local generator',()=>{
 const story=structuredClone(STORY_DATA_V17),c=read('assets/audio/characters/manifest.json'),p=read('assets/audio/pa/manifest.json');
 applyCurrentDialogueV247(story,c,p);
 assert.equal(story.dialogue.ch1_pcas_hold.text,CHAPTER1_LINES_V247.ch1_pcas_hold);
 assert.equal(story.dialogue.ch1_pcas_hold.speaker,'PA SYSTEM');
 assert.equal(c.files.ch4_fake_route.generator,'v247');assert.equal(c.files.ch6_radio_overlap.generator,'v247');
 assert.equal(c.files.recording_jo_ls06.generator,undefined);assert.equal(c.files.recording_eli_ls08.generator,undefined);
 assert.ok(Object.values(p.files).every(e=>e.generator==='v247'));
 const radio=prepareDialogueV247({kind:'radio',who:'RENEE',text:'Fourteen, copy.'},5,c,p);
 const intercom=prepareDialogueV247({kind:'intercom',who:'PCAS',text:'Test closing notice.'},0,c,p);
 assert.equal(c.files[radio.audioKey].generator,'v247');assert.equal(p.files[intercom.audioKey].generator,'v247');assert.equal(intercom.who,'PA SYSTEM');
 const r=renderRadioWav('Test closing notice.',4,'test'),a=renderRadioWav('Test closing notice.',4,'test','pa');
 assert.notDeepEqual(Buffer.from(r),Buffer.from(a));assert.equal(r.byteLength,a.byteLength);
 assert.ok(Math.abs(RENEE_GAME_GAIN_V247-.4095)<1e-8);assert.ok(Math.abs(RENEE_FILM_GAIN_V247-.525)<1e-8);
 assert.ok(t.firstPower<t.ordinaryPA&&t.ordinaryPA<t.securityPA&&t.securityPA<t.firstReveal&&t.maintenancePage<t.namedPage&&t.namedPage<t.dispatchReaction);
});
test('actual local audio adapter constructs buffers for all live speech, retains archive fallback',async()=>{
 const c=read('assets/audio/characters/manifest.json'),p=read('assets/audio/pa/manifest.json'),story=structuredClone(STORY_DATA_V17);
 globalThis.window={__PINEWOOD_AUDIO_V27__:{},__PINEWOOD_PCAS_V19__:{}};
 let fallback=0;const audio={buffers:new Map(),ctx:{createBuffer(_n,len,rate){const data=new Float32Array(len);return {duration:len/rate,getChannelData:()=>data};}},loadCharacterV27:async()=>{fallback++;return 'archive'},loadPcas:async()=>{throw Error('unexpected old PA');}};
 installDialogueAudioV247(audio,story,c,p);
 const r=await audio.loadCharacterV27('ch5_start'),a=await audio.loadPcas('ch1_pcas_hold');
 assert.ok(r.duration>0&&a.duration>0);assert.ok(r.getChannelData(0).some(x=>Math.abs(x)>.01));
 assert.equal(await audio.loadCharacterV27('ch5_start'),r);
 assert.equal(await audio.loadCharacterV27('recording_eli_ls08'),'archive');assert.equal(fallback,1);
});

import {secondLookReadyV247,huntProtectedV247} from '../mall/chapter1-pacing-v247.mjs';
test('both sightings gate the original hunt; named page and first grace are required',()=>{
 const base={secondLook:false,breakers:2,named:true,now:44,graceUntil:43,state:'dormant'};
 assert.ok(secondLookReadyV247(base));
 for(const override of [{breakers:1},{named:false},{now:42},{state:'stalk'},{secondLook:true}])assert.equal(secondLookReadyV247({...base,...override}),false);
 assert.ok(huntProtectedV247({secondLook:false,graceUntil:43},100));
 assert.ok(huntProtectedV247({secondLook:true,graceUntil:56},55));
 assert.equal(huntProtectedV247({secondLook:true,graceUntil:56},56),false);
});

test('V248 halves current live dialogue gain and PA pulse frequency without retiming',()=>{
 assert.equal(RENEE_GAME_GAIN_V248,RENEE_GAME_GAIN_V247*.5);
 assert.ok(Math.abs(RENEE_FILM_GAIN_V248-RENEE_FILM_GAIN_V247*.5)<1e-12);
 assert.equal(PA_GAME_GAIN_V248,.49);assert.equal(PA_PITCH_RATIO_V248,.5);
 for(const p of [.9,1,1.1]){
  assert.ok(Math.abs(pulseStepV248(p,true)-(.76+(p-1)*.25)*.5*.5)<1e-10);
  assert.equal(pulseStepV248(p,false),p*.5);
 }
 const r=renderRadioWav('Pinewood Mall is now closed.',5,'mix','pa');
 assert.equal(new DataView(r).getUint32(40,true),5*16000*2);
 assert.ok(new Int16Array(r,44).some(x=>Math.abs(x)>1000));
 const loader=readFileSync('mall/dialogue-runtime-v247.mjs','utf8');
 assert.ok(loader.includes("'g.gain.value='+PA_GAME_GAIN_V248"));
 assert.ok(loader.includes("+RENEE_GAME_GAIN_V248+"));
});

test('V256 mellow formant voice keeps >95% energy below 1.6 kHz and balances speech above squelch',()=>{
 const rms=xs=>Math.sqrt(xs.reduce((s,x)=>s+x*x,0)/xs.length);
 for(const prof of ['radio','pa']){
  const wav=renderRadioWav('Fourteen, Ward on dispatch. Keep moving down the corridor.',5,'v256-tone',prof);
  const pcm=new Int16Array(wav,44);
  const s0=Math.round(.45*16000),N=1024;
  let warm=0,high=0;
  for(let k=1;k<N/2;k++){
   const hz=k*16000/N;let re=0,im=0;
   for(let n=0;n<N;n++){const x=(pcm[s0+n]/32768)*(.5-.5*Math.cos(2*Math.PI*n/(N-1)));const a=2*Math.PI*k*n/N;re+=x*Math.cos(a);im-=x*Math.sin(a);}
   const p=re*re+im*im;if(hz<=1600)warm+=p;else if(hz>=2200)high+=p;
  }
  assert.ok(warm/(warm+high)>.95,`${prof} voice must stay mellow (<=1.6 kHz)`);
  const speech=pcm.slice(Math.round(.35*16000),Math.round(4.6*16000));
  const lead=pcm.slice(Math.round(.04*16000),Math.round(.22*16000));
  assert.ok(rms(speech)>rms(lead)*1.5,`${prof} speech must sit clearly above lead squelch`);
 }
});

test('V257 speedier radio keeps identical duration with tighter gaps; PCAS is louder with richer echo',()=>{
 const rms=xs=>Math.sqrt(xs.reduce((s,x)=>s+x*x,0)/xs.length);
 const activeRatio=pcm=>{
  const win=Math.round(.04*16000);let active=0,total=0;
  for(let i=Math.round(.35*16000);i<Math.round(4.55*16000);i+=win){
   const r=rms(pcm.slice(i,i+win));total++;if(r>900)active++;
  }
  return active/total;
 };
 const text='Copy. You are on the clock. Check panels A, B and C.';
 const rWav=renderRadioWav(text,5,'v257-cadence','radio');
 const pWav=renderRadioWav(text,5,'v257-cadence','pa');
 assert.equal(rWav.byteLength,pWav.byteLength,'total audio duration must stay identical');
 const rPcm=new Int16Array(rWav,44),pPcm=new Int16Array(pWav,44);
 const rDuty=activeRatio(rPcm);
 assert.ok(rDuty>.72,`radio speech should fill >72% of window with minimal gaps (got ${rDuty.toFixed(2)})`);
 const pSpeech=pPcm.slice(Math.round(.35*16000),Math.round(4.6*16000));
 const pTail=pPcm.slice(Math.round(4.68*16000),Math.round(4.95*16000));
 assert.ok(rms(pSpeech)>3800,`PCAS should be clearly louder (got RMS ${rms(pSpeech).toFixed(0)})`);
 assert.ok(rms(pTail)>450,`PCAS should carry audible hall echo into trailing window (got RMS ${rms(pTail).toFixed(0)})`);
});

test('V263 fast wavetable synthesis, loading-screen wavCache prewarm (even before AudioContext), and subtitle z-index',async()=>{
 const t0=performance.now();
 const wav=renderRadioWav('Fourteen, Ward on dispatch. I have you below grade. That freight car was not supposed to go down. Find a safe route and give me anything with a panel number or room label.',14.5,'ch2_start','radio');
 const ms=performance.now()-t0;
 assert.equal(wav.byteLength,44+Math.round(14.5*16000)*2);
 assert.ok(ms<200,`14.5s synthesis should run well under 200ms without main-thread hitch (got ${ms.toFixed(1)}ms)`);

 // Prewarm during loading screen when audio.ctx is still null, then verify playback hits wavCache (<25ms)
 const c=read('assets/audio/characters/manifest.json'),p=read('assets/audio/pa/manifest.json'),story=structuredClone(STORY_DATA_V17);
 globalThis.window={__PINEWOOD_AUDIO_V27__:{},__PINEWOOD_PCAS_V19__:{}};
 const audio={buffers:new Map(),ctx:null,loadCharacterV27:async()=>null,loadPcas:async()=>null};
 installDialogueAudioV247(audio,story,c,p);
 await audio.prewarmChapterDialogueV263(1);
 audio.ctx={createBuffer(_n,len,rate){const data=new Float32Array(len);return {duration:len/rate,getChannelData:()=>data};}};
 const t1=performance.now();
 const buf=await audio.loadCharacterV27('ch2_start');
 const hitMs=performance.now()-t1;
 assert.ok(buf&&buf.duration>5,'prewarmed ch2_start should build AudioBuffer immediately once ctx exists');
 assert.ok(hitMs<25,`prewarmed ch2_start AudioBuffer copy should take <25ms (got ${hitMs.toFixed(1)}ms)`);

 const html=readFileSync('index.html','utf8');
 const peekZ=Number(html.match(/#peekMask\{[^}]*z-index:(\d+)/)?.[1]);
 const subZ=Number(html.match(/#subtitle\{[^}]*z-index:(\d+)/)?.[1]);
 const hintZ=Number(html.match(/#hint\{[^}]*z-index:(\d+)/)?.[1]);
 assert.ok(subZ>peekZ,`#subtitle z-index (${subZ}) must sit above #peekMask (${peekZ})`);
 assert.ok(hintZ>peekZ,`#hint z-index (${hintZ}) must sit above #peekMask (${peekZ})`);
});
