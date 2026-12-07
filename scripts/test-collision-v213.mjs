import {test} from 'node:test';import assert from 'node:assert/strict';import {FOUNTAIN_V213,fountainCollidersV213,sweepBlockedV213,guardAttendantTravelV213} from '../mall/collision-rules-v213.mjs';import {buildGameplayLayoutV70} from '../mall/gameplay-layout-v70.mjs';
test('filled fountain disk blocks both axes and center but preserves exterior corners',()=>{
 const f=FOUNTAIN_V213,boxes=fountainCollidersV213();assert.equal(boxes.length,24);assert.ok(boxes.some(c=>c.minX<0&&c.maxX>0&&c.minZ<-71&&c.maxZ>-71),'strict-boundary AI grid must block central seam');
 for(let i=0;i<72;i++){const a=i*Math.PI/36,dx=Math.cos(a),dz=Math.sin(a);assert.ok(sweepBlockedV213(boxes,{x:f.x+dx*7,z:f.z+dz*7},{x:f.x,z:f.z},.25));}
 assert.ok(!sweepBlockedV213(boxes,{x:7,z:-78},{x:7,z:-64},.25));
 for(const ch of [1,3,4]){const l=buildGameplayLayoutV70({chapter:ch});assert.ok(!l.canStand(f.x,f.z));assert.equal(l.colliders.filter(c=>c.kind==='fountain-basin').length,24);}
 for(const ch of [2,5,6])assert.equal(buildGameplayLayoutV70({chapter:ch}).colliders.filter(c=>c.kind==='fountain-basin').length,0);
});
test('sweep catches thin obstacles, respects open door flags, permits escape from old overlap',()=>{
 const wall={minX:-.05,maxX:.05,minZ:-3,maxZ:3};const a={x:-1,z:0},b={x:1,z:0};assert.ok(sweepBlockedV213([wall],a,b,.25));assert.ok(!sweepBlockedV213([{...wall,disabled:true}],a,b,.25));assert.ok(!sweepBlockedV213([{...wall,physicalBlock:false}],a,b,.25));assert.ok(!sweepBlockedV213([wall],{x:-.1,z:0},{x:-.5,z:0},.25));
});
test('actual patrol displacement guard reverts a wall crossing and forces replan',()=>{
 const wall={minX:-.05,maxX:.05,minZ:-3,maxZ:3},actor={root:{visible:true,position:{x:1,y:0,z:0}},awake:true,state:'hunt',path:[1],pathIndex:2,repath:8};const game={world:{colliders:[wall]}};assert.ok(guardAttendantTravelV213(game,actor,{x:-1,y:0,z:0},true,true,'hunt',.05));assert.equal(actor.root.position.x,-1);assert.deepEqual(actor.path,[]);assert.equal(actor.repath,0);
});
