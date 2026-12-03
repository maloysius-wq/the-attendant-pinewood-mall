import test from 'node:test';import assert from 'node:assert/strict';
import {constructPhysicalShell,validatePhysicalShell,basementStairFloorOpeningV174} from '../mall/physical-shell-v67.mjs';
import {stairJoinAuditV174} from '../mall/structural-joins-v174.mjs';
import {buildGameplayLayoutV70} from '../mall/gameplay-layout-v70.mjs';
import {retailRunBoundsV174} from '../mall/retail-runs-v174.mjs';
test('real stair landings are continuous and no new structural join blocks an actual portal',()=>{
 const shells=['G','B1','M1'].map(level=>constructPhysicalShell({level,chapter:6}));
 for(const s of shells)assert.deepEqual(validatePhysicalShell(s),[]);
 const joins=stairJoinAuditV174(shells);assert.equal(joins.length,1);assert.ok(joins.every(j=>j.continuousTreads&&j.landing&&Math.abs(j.verticalGap)<1e-6),JSON.stringify(joins));
 const G=shells[0],B=shells[1],M=shells[2];
 const aperture=basementStairFloorOpeningV174();
 const blocked={...G,floorPlates:[...G.floorPlates,{...aperture,id:'test_bad_stair_overlay',y:0}]};
 assert.ok(validatePhysicalShell(blocked).includes('original floor/stair opening overlaid or replaced'),'validator must still reject slab over the true stair opening');assert.ok(B.ceilings.some(c=>c.room==='b1_stair'));assert.ok(M.ceilings.some(c=>c.room==='m1_stair'));
 assert.ok(G.walls.filter(w=>w.id.startsWith('v174_gallery_join_')).every(w=>w.bottom>=2.49&&w.role==='lintel'));
 const l=buildGameplayLayoutV70({chapter:3}),voidBox=l.colliders.find(c=>c.id==='north-service-lift-void'),hole=basementStairFloorOpeningV174();
 assert.deepEqual([voidBox.minX,voidBox.maxX,voidBox.minZ,voidBox.maxZ],[hole.x1,hole.x2,hole.z1,hole.z2]);
});
test('additional shelf rows use pinned human-scale source and exact physical blockers',()=>{
 const G=constructPhysicalShell({level:'G',chapter:1}),l=buildGameplayLayoutV70({chapter:1});
 assert.ok(G.retailRunsV174.length>=2,'no new coherent shelf rows');
 for(const f of G.retailRunsV174){assert.equal(f.license,'CC0-1.0');assert.ok(f.targetHeight>=1.4&&f.width>=1.25);const c=l.colliders.find(c=>c.id===f.id);assert.ok(c);for(const [k,v] of Object.entries(retailRunBoundsV174(f)))assert.equal(c[k],v);}
 for(const name of new Set(G.retailRunsV174.map(f=>f.run)))assert.equal(G.retailRunsV174.filter(f=>f.run===name).length,2);
});
