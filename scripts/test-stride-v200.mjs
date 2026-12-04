import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {gunzipSync} from 'node:zlib';import {GAME_STEP_LENGTH_V200,StrideV200,updatePlayerStrideV200,resetPlayerStrideV200,patchStrideSourceV200} from '../mall/stride-v200.mjs';
test('longer walk and sprint contacts at unchanged source movement speeds, shared phase and frame-rate invariant',()=>{
 for(const [mode,speed,old] of [['walk',2.35,1.12],['sprint',2.35*1.68,.94]]){
  assert.ok(GAME_STEP_LENGTH_V200[mode]>old);
  const run=hz=>{const s=new StrideV200();let contacts=0;for(let i=0;i<hz*10;i++)contacts+=s.advance(speed/hz,GAME_STEP_LENGTH_V200[mode],1/hz).contacts;return contacts;};
  assert.equal(run(30),run(60));assert.equal(run(60),Math.floor(speed*10/GAME_STEP_LENGTH_V200[mode]));
 }
});
test('blocked movement emits no steps, local camera returns to baseline and reduced motion still emits sound contacts',()=>{
 const game={camera:{position:{y:.1}}};let n=0;
 for(let i=0;i<120;i++)n+=updatePlayerStrideV200(game,0,1/60,true,false,true);assert.equal(n,0);
 for(let i=0;i<120;i++)n+=updatePlayerStrideV200(game,2.35/60,1/60,false,false,true);assert.equal(n,3);
 for(let i=0;i<120;i++)updatePlayerStrideV200(game,0,1/60,false,false,false);
 assert.ok(Math.abs(game.camera.position.y-.1)<1e-8);
 resetPlayerStrideV200(game);assert.ok(Math.abs(game.camera.position.y-.1)<1e-8);
 n=0;for(let i=0;i<120;i++)n+=updatePlayerStrideV200(game,2.35/60,1/60,false,false,true,true);assert.equal(n,3);assert.ok(Math.abs(game.camera.position.y-.1)<1e-8);
});
test('exact immutable runtime source replacement and original step noise strength',async()=>{
 const parts=['part-01','part-02','part-03',...Array.from({length:5},(_,i)=>'p4-'+(i+1)),...Array.from({length:5},(_,i)=>'p5-'+(i+1))];
 const base=gunzipSync(Buffer.from((await Promise.all(parts.map(p=>readFile('bundle2/'+p+'.txt','utf8')))).map(s=>s.trim()).join(''),'base64')).toString('utf8');
 const source=patchStrideSourceV200(base);
 assert.ok(source.includes('baseSpeed=holding?1.45:2.35,speed=baseSpeed*(sprint?1.68:1)'));
 assert.ok(source.includes("audio.step(sprint,holding);const loud=holding?.11:sprint?.72:.32;this.emitSound(p,loud,'step');"));
 assert.ok(source.includes('Math.hypot(p.x-strideX,p.z-strideZ)'));
 assert.ok(!source.includes('const stepLen=sprint?.94'));
});
