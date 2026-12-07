import {test} from 'node:test';import assert from 'node:assert/strict';import {stepContactsV210,voiceWindowsV210,fadeSliceV210,patchAttendantAudioV210} from '../mall/attendant-audio-rules-v210.mjs';
test('footfalls follow actual travel only; no idle, teleport or stalled sounds',()=>{const s={travel:0};let contacts=0;for(let i=0;i<20;i++)contacts+=stepContactsV210(s,.1,'walk',.05);assert.equal(contacts,2);assert.equal(stepContactsV210(s,0,'walk',.05),0);assert.equal(stepContactsV210(s,10,'run',.05),0);assert.equal(stepContactsV210(s,1,'idle',.05),0);assert.equal(s.travel,0);});
test('separate source vocalizations; retain sample rate and fade boundaries',()=>{const sr=48000,x=new Float32Array(sr*3);for(const [a,b] of [[.2,.6],[1.2,1.7],[2.1,2.6]])for(let i=a*sr;i<b*sr;i++)x[i]=.3*Math.sin(i*.11);const windows=voiceWindowsV210(x,sr,true,1.45);assert.equal(windows.length,3);for(const [a,b]of windows){const y=fadeSliceV210(x,a,b,sr);assert.equal(y[0],0);assert.equal(Math.abs(y.at(-1)),0);assert.ok(y.length<sr*1.45);} });
test('unique late bridge keeps existing audio mixer',()=>{const src='window.__PINEWOOD_V70_BRIDGE__.relocateStoryV70({game:this,layout:layoutV70,THREE});';assert.ok(patchAttendantAudioV210(src).includes('THREE,audio}'));assert.throws(()=>patchAttendantAudioV210(src+src));});

import {reflectionPathsV211} from '../mall/attendant-echo-v211.mjs';
const wall=(id,axis,at,start,end)=>({id,axis,at,start,end,bottom:0,top:4,thickness:.2,material:'concrete',role:'partition'});
test('actual finite wall reflections depend on source and listener direction',()=>{
 const walls=[wall('left','x',-3,-30,30),wall('right','x',3,-30,30),wall('back','z',12,-3,3)];
 const a={x:1,y:1.65,z:-7},b={x:0,y:1.7,z:0};
 const p=reflectionPathsV211(a,b,walls,'scream');
 assert.ok(p.length>=2&&p.length<=3);assert.ok(p.some(x=>x.id==='right'&&x.position.x>2));assert.ok(p.every(x=>x.gain<.3&&x.delay>.03&&x.delay<=.36));
 const mirrored=reflectionPathsV211({...a,x:-1},b,walls,'scream');assert.equal(p[0].id,'right');assert.equal(mirrored[0].id,'left');
 const moving=reflectionPathsV211({...a,z:-12},b,walls,'scream');assert.notEqual(moving[0].position.z,p[0].position.z);
 assert.equal(reflectionPathsV211(a,b,[wall('short','x',3,20,25)],'scream').length,0);
 assert.equal(reflectionPathsV211(a,b,walls,'scream',()=>false).length,0);
 const feet=reflectionPathsV211({...a,y:.18},b,walls,'step');assert.ok(feet.length&&feet.length<=2&&feet.every(x=>x.gain<=.15&&!x.late));
 assert.equal(reflectionPathsV211({...a,z:-80},b,walls,'step').length,0);
});

import {SOUND_V210} from '../mall/attendant-audio-rules-v210.mjs';
import {clearerThudsV212} from '../mall/attendant-footstep-tone-v212.mjs';
test('footstep-only gain rises exactly 25 percent, voice/range stay fixed',()=>{
 assert.ok(Math.abs(SOUND_V210.walkGain/.67-1.25)<1e-10);assert.ok(Math.abs(SOUND_V210.runGain/.84-1.25)<1e-10);
 assert.equal(SOUND_V210.screamGain,.74);assert.equal(SOUND_V210.attackGain,.58);assert.equal(SOUND_V210.idleGain,.32);assert.equal(SOUND_V210.rolloff,1.25);
});
test('two original impact windows retain duration and RMS; restore recorded upper band',()=>{
 const sr=24000,raw=new Float32Array(sr*2),legacy=new Float32Array(raw.length);
 for(const start of [.3,1.3])for(let j=0;j<sr*.28;j++){const i=Math.round(start*sr)+j,e=Math.exp(-j/(sr*.075));legacy[i]=.35*Math.sin(j*2*Math.PI*95/sr)*e;raw[i]=legacy[i]+.14*Math.sin(j*2*Math.PI*740/sr)*e;}
 const t=clearerThudsV212(raw,legacy,sr);assert.equal(t.steps.length,2);for(const c of t.clarity){assert.ok(c.newUpper>c.oldUpper);assert.ok(Math.abs(c.newRms/c.oldRms-1)<.001);assert.ok(c.peak<.8);}
});
