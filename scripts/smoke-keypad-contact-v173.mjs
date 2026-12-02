import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {keypadCenter} from '../opening/keypad-spec-v72.mjs';
const origin='http://127.0.0.1:4173';
await mkdir('artifacts/v173-keypad',{recursive:true});
const browser=await chromium.launch({headless:true,args:[
 '--enable-webgl','--ignore-gpu-blocklist','--use-gl=swiftshader',
 '--enable-unsafe-swiftshader','--disable-dev-shm-usage',
 '--autoplay-policy=no-user-gesture-required'
]});
try{
 const page=await browser.newPage({viewport:{width:1024,height:640}});
 const errors=[],remote=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin))remote.push(r.url())});
 await page.goto(origin+'/review/the-call-v34/?performance=1',{waitUntil:'domcontentloaded'});
 await page.locator('#newBtn').click();
 await page.waitForFunction(()=>window.__PINEWOOD_OPENING_V34__?.startupStatus?.state==='ready',null,{timeout:300000});
 const snapshot=()=>page.evaluate(()=>{
  const q=window.__PINEWOOD_OPENING_V34__;
  const phone=q.qaPlayerHand,h=q.keypadView?.finger?.visible?q.qaKeypadHand:phone,b=h?.bones||{};
  if(h?.state!=='ready')return {state:h?.state,source:h?.error};
  h.model.updateMatrixWorld(true);
  const point=name=>b[name].getWorldPosition(b[name].position.clone());
  const bend=n=>{
   const a=point('finger'+n+'-1.R'),m=point('finger'+n+'-2.R'),
    d=point('finger'+n+'-3.R');
   return m.clone().sub(a).angleTo(d.clone().sub(m));
  };
  const digit=q.keypadView?.finger?.digit;
  const center=digit?point('wrist.R').clone().set(
   ...(q.accessPad?.keyFaces?.[digit-1]||[13.52+((digit-1)%3)*.13,1.30-Math.floor((digit-1)/3)*.11,-21.697])):null;
  const angles=Object.fromEntries([1,2,3,4,5].map(n=>[n,bend(n)]));
  const indexSkin=q.keypadView?.finger?.indexSkinWorld;
   const palm=point('wrist.R').clone().lerp(point('finger3-1.R'),.48);
   const fingerPalmDistance=Object.fromEntries([1,3,4,5].map(n=>[n,{
    tip:point('finger'+n+'-3.R').distanceTo(palm),
    knuckle:point('finger'+n+'-1.R').distanceTo(palm)
   }]));
  const keyDistances=center?{
   index:point('finger2-3.R').distanceTo(center),
   indexSkin:indexSkin?point('wrist.R').fromArray(indexSkin).distanceTo(center):null,
   thumb:point('finger1-3.R').distanceTo(center)
  }:null;
  const quats=Object.fromEntries(['finger1-1.R','finger1-2.R','finger1-3.R',
   ...[2,3,4,5].flatMap(n=>[1,2,3].map(k=>'finger'+n+'-'+k+'.R'))]
   .map(n=>[n,b[n].quaternion.toArray()]));
  const nativeDifference={};
  if(h.nativePose)for(const [name,raw] of Object.entries(h.nativePose)){
   const current=b[name]?.quaternion.toArray();
   if(!current)continue;
   const dot=Math.abs(current.reduce((sum,v,i)=>sum+v*raw[i],0));
   nativeDifference[name]=2*Math.acos(Math.min(1,dot));
  }
  const phoneGrip=phone?.bones?Object.fromEntries(Object.entries(phone.bones)
   .filter(([n])=>/^finger[1-5]-[1-3]\.R$/.test(n)).map(([n,j])=>[n,j.quaternion.toArray()])):null;
  return {state:h.state,digit,angles,keyDistances,fingerPalmDistance,quats,nativeDifference,phoneGrip,
   modelQuat:h.model.quaternion.toArray(),handVisible:q.keypadView?.finger?.visible,
   forearmVisible:q.keypadView?.forearmVisible,phoneVisible:q.handheldPhone?.visible};
 });
 const seek=async(index,phase)=>{
  await page.evaluate(({index,phase})=>{
   const q=window.__PINEWOOD_OPENING_V34__;
   q.seek(index);q.scrub(phase);
  },{index,phase});
  await page.waitForTimeout(350);
  return snapshot();
 };
 const phoneBefore=await seek(0,.74);
 assert.equal(phoneBefore.state,'ready','the real locally licensed hand must load');
 assert.equal(phoneBefore.phoneVisible,true,'phone grip is visible in check-in');
 await page.evaluate(()=>window.__PINEWOOD_OPENING_V34__.seek(7));
 const timing=await page.evaluate(()=>window.__PINEWOOD_OPENING_V34__.captionTiming);
 const phaseFor=p=>(timing.voiceSeconds+(timing.waitSeconds-timing.voiceSeconds)*p)/timing.waitSeconds;
 const digitSamples=[];
 for(const [p,want]of [[.125,1],[.375,5],[.625,8],[.875,3]]){
  const state=await page.evaluate(f=>{
   const q=window.__PINEWOOD_OPENING_V34__;
   q.scrub(f);return q.keypadView?.finger?.digit;
  },phaseFor(p));
  await page.waitForTimeout(330);
  const snap=await snapshot();
  digitSamples.push(snap);
  console.log('KEYPAD_V78_GEOMETRY '+JSON.stringify({p,want,digit:snap.digit,
   angles:snap.angles,distances:snap.keyDistances,fingerPalmDistance:snap.fingerPalmDistance,
   handVisible:snap.handVisible,forearmVisible:snap.forearmVisible}));
  assert.equal(snap.digit,want,'real fingertip must follow every keyed number');
  assert.ok(snap.handVisible&&snap.forearmVisible,'connected 3D forearm must reach each key');
  assert.ok(snap.angles[2]<.28,'index PIP joint should be straight, not gripping the phone');
  assert.ok(Object.keys(snap.nativeDifference).length>=15,'keypad hand must track original imported joint poses');
  for(const n of [3,4,5]){
   assert.ok(snap.angles[n]>1.45&&snap.angles[n]<2.5,
    'the middle/ring/pinky finger must fold tightly toward the palm for a pointing fist: '+n);
  }
  assert.ok(snap.angles[1]>.75&&snap.angles[1]<2.3,'thumb must curl across the palm, not stick out');
  for(const n of [3,4,5])assert.ok(
   snap.fingerPalmDistance[n].tip<snap.fingerPalmDistance[n].knuckle*1.38,
   'folded fingertip must sit close to the palm rather than jutting forward: '+n);
  assert.ok(snap.fingerPalmDistance[1].tip<snap.fingerPalmDistance[1].knuckle*2.1,
   'thumb tip must fold back toward the palm');
  assert.ok(snap.nativeDifference['finger2-1.R']<.80,
   'index should start near its original native pointing posture');
  for(const [name,before] of Object.entries(phoneBefore.phoneGrip)){
   assert.ok(Math.hypot(...before.map((n,i)=>n-snap.phoneGrip[name][i]))<.002,
    'keypad pose must never disturb phone grip '+name);
  }
  assert.ok(snap.keyDistances.index<.09,'native index joint must remain behind the contacting skin');
  assert.ok(snap.keyDistances.indexSkin<.029,'actual weighted index fingertip skin must press each button');
  assert.ok(snap.keyDistances.thumb>.070,'thumb must not be the finger pressing the keypad');
 }
 await page.screenshot({path:'artifacts/v173-keypad/01-index-finger-at-pad.png',timeout:120000});
 const phoneAfter=await seek(0,.74);
 for(const [name,before] of Object.entries(phoneBefore.quats)){
  const after=phoneAfter.quats[name];
  assert.ok(Math.hypot(...before.map((n,i)=>n-after[i]))<.002,
   'returning to phone must restore original '+name+' grip');
 }
 assert.ok(Math.hypot(...phoneBefore.modelQuat.map((n,i)=>n-phoneAfter.modelQuat[i]))<.002,
  'model must restore its phone orientation after keypad entry');
 assert.deepEqual(errors,[],'no browser errors');
 assert.deepEqual(remote,[],'no remote runtime assets');
 console.log('KEYPAD_INDEX_V78_PASS '+JSON.stringify({digitSamples:digitSamples.map(s=>({
  digit:s.digit,angles:s.angles,distances:s.keyDistances})),errors,remote}));
}finally{await browser.close()}
