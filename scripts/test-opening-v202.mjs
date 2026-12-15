import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {renderRadioWav,radioCadence,radioSourceBytes,radioSpeechWindow,RADIO_SAMPLE_RATE} from '../opening/radio-chatter-v245.mjs';
import {HumanCameraRig} from '../opening/camera-v65.js';
import {CONCOURSE_HANDOFF_V202 as h} from '../mall/vestibule-handoff-v112.mjs';
import {buildGameplayLayoutV70} from '../mall/gameplay-layout-v70.mjs';
import {buildCaptionTrack} from '../opening/caption-sync-v45.js';
import {soundCuesFor} from '../opening/cinematic-sfx-cues-v82.mjs';
const script=JSON.parse(readFileSync('opening/script.json','utf8')),manifest=JSON.parse(readFileSync('opening/audio/manifest.json','utf8'));
test('nine local synthesized transmissions, exact transcript and caption clock',()=>{
 assert.equal(createHash('sha256').update(radioSourceBytes()).digest('hex'),'bc537c701207f2dcdf3ba3d6916a21c17dc4b1e10fbcea68ff1966885aac776f');
 assert.equal(script.version,245);assert.equal(manifest.version,245);
 assert.deepEqual(script.lines.map(l=>l.id),['arrival','clock','closed','work','owner','entrance','lights','inside','promise']);
 assert.deepEqual(Object.keys(manifest.files),script.lines.map(l=>l.id));
 for(const l of script.lines){
  const v=manifest.files[l.id];assert.equal(v.text,l.text);assert.equal(v.generator,'radio-chatter-v245');
  const wav=renderRadioWav(l.text,v.duration,l.id),bytes=Buffer.from(wav);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WAVE');
  assert.equal(bytes.readUInt32LE(24),RADIO_SAMPLE_RATE);assert.equal(bytes.readUInt32LE(40)/2/RADIO_SAMPLE_RATE,v.duration);
  assert.deepEqual(bytes,Buffer.from(renderRadioWav(l.text,v.duration,l.id)));
  const pcm=new Int16Array(wav,44);assert.ok(pcm.some(x=>Math.abs(x)>1000));assert.ok(pcm.some(x=>x===0));
  assert.ok(pcm.every(x=>Math.abs(x)<32767));
  const cadence=radioCadence(l.text,l.id);assert.ok(new Set(cadence.events.map(e=>e.pitch)).size>1);
  const t=buildCaptionTrack(l.text,v.duration);assert.ok(t.sentences.every(s=>s.length<=64));assert.equal(t.sentences.join(' '),l.text);
 }
});
test('V246 each radio transmission has audible filtered squelch at both ends',()=>{
 const rms=xs=>Math.sqrt(xs.reduce((sum,x)=>sum+x*x,0)/xs.length);
 for(const l of script.lines){
  const d=manifest.files[l.id].duration,pcm=new Int16Array(renderRadioWav(l.text,d,l.id),44),w=radioSpeechWindow(d);
  const lead=pcm.slice(Math.round(.035*RADIO_SAMPLE_RATE),Math.floor(w.start*RADIO_SAMPLE_RATE));
  const tail=pcm.slice(Math.ceil(w.end*RADIO_SAMPLE_RATE),pcm.length-64);
  assert.ok(rms(lead)>800,'opening squelch '+l.id);assert.ok(rms(tail)>800,'closing squelch '+l.id);
  assert.equal(pcm[0],0);assert.equal(pcm.at(-1),0);
  assert.ok(w.start>0&&w.end<d);
 }
});
test('shorter radio lines retain established physical travel time and end in silence',()=>{
 const wait=id=>{const l=script.lines.find(x=>x.id===id);return Math.max(manifest.files[id].duration,l.minimumWalkSeconds||0)+l.pause;};
 for(const [id,expected] of Object.entries({owner:18.236,entrance:10.724,lights:10.3,inside:14.88,promise:12.756}))assert.ok(Math.abs(wait(id)-expected)<.001,id);
 assert.ok(manifest.files.promise.duration<wait('promise')*.9,'final door reveal occurs after dispatch clears');
});
test('final reassurance follows a standable continuous route, then opens actual door at handoff',()=>{const rig=new HumanCameraRig(),layout=buildGameplayLayoutV70({chapter:1}),duration=manifest.files.promise.duration+script.lines.at(-1).pause;let last,max=0,min=Infinity;for(let i=0;i<=Math.ceil(duration*60);i++){const p=rig.sample('promise',i/60,duration,1/60,{reducedMotion:true});assert.ok(layout.canStand(p.position.x,p.position.z),p.position.toArray().join(','));if(last&&p.phase>.10&&p.phase<.87){const s=p.position.distanceTo(last)*60;max=Math.max(max,s);min=Math.min(min,s);}last=p.position;}assert.ok(max/min<1.7,'consistent walking speed '+min+' '+max);const end=rig.sample('promise',duration,duration,1/60);assert.deepEqual(end.position.toArray(),[h.x,h.y,h.z]);assert.deepEqual(end.lookAt.toArray(),[h.x,h.y,h.z-18]);assert.equal(end.innerDoorOpen,1);assert.equal(soundCuesFor('promise',manifest.files.promise.duration,duration)[0].name,'MetalDoorOpen');});
test('keypad sound events occupy only the post-warning pause',()=>{const l=script.lines.find(x=>x.id==='lights'),voice=manifest.files.lights.duration,walk=Math.max(voice,l.minimumWalkSeconds),wait=walk+l.pause;const cues=soundCuesFor('lights',walk,wait);assert.equal(cues.length,4);assert.ok(cues.every(e=>e.at>voice&&e.at<wait));});
