import test from 'node:test';import assert from 'node:assert/strict';
import {ENTRY_CODE,keypadCenter,KEYPAD_V173 as p} from '../opening/keypad-spec-v72.mjs';
import {PARKING_PROPS_V84} from '../opening/parking-layout-v84.mjs';
import {RETAIL_DECAY_V173} from '../mall/retail-decay-v173.js';
test('housing seats against source wall and all nine moving caps remain seated',()=>{
 assert.ok(p.housingBack<=p.wallZ&&p.wallZ-p.housingBack<.005);
 for(let n=1;n<=9;n++){assert.ok(p.keyRestZ-p.keyDepth/2<=p.housingFront);assert.ok(keypadCenter(n,1)[2]>p.housingFront);assert.ok(Math.abs(keypadCenter(n,0)[2]-keypadCenter(n,1)[2]-p.travel)<1e-6);}
 assert.deepEqual(ENTRY_CODE,[1,5,8,3]);assert.equal(new Set(Object.keys(RETAIL_DECAY_V173)).size,7);
});
test('only selected frontage trees removed',()=>{assert.ok(!PARKING_PROPS_V84.some(p=>['bare-west','bare-east'].includes(p.id)));assert.ok(PARKING_PROPS_V84.some(p=>p.id==='bare-perimeter'));});
