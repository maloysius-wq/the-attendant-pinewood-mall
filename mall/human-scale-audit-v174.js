/** Actual rendered fixture dimensions and stair-to-floor junction audit. */
import * as THREE from '../vendor/three/build/three.module.js';
import {MALL} from './masterplan-v66.mjs';
import {FURNISHINGS_V69} from './furnishing-plan-v69.mjs';
import {stairJoinAuditV174} from './structural-joins-v174.mjs';
export function auditHumanScaleV174(building){
 const rows=[],b=new THREE.Box3(),v=new THREE.Vector3();
 const read=(id,room,object,target,role)=>{
  if(!object)return;
  object.updateWorldMatrix(true,true);b.setFromObject(object);if(b.isEmpty())return;
  b.getSize(v);
  const n=v=>+v.toFixed(3),floor=MALL.levels.find(l=>l.id===MALL.rooms.find(r=>r.id===room)?.level)?.y;
  rows.push({id,room,role,actual:[n(v.x),n(v.y),n(v.z)],target:target??null,bottom:n(b.min.y),floor:floor??null,ratio:Number.isFinite(target)&&target>0?n(v.y/target):null});
 };
 for(const f of building.shells.flatMap(s=>s.fixtures))read(f.id,f.room,building.group.getObjectByName('cc0_'+f.id),f.targetHeight,'source');
 for(const f of FURNISHINGS_V69.fixtures)read(f.id,f.room,building.group.getObjectByName('furnished_'+f.id),f.targetHeight,f.role);
 for(const s of building.shells.filter(s=>s.level==='G'))for(const f of [...s.anchorRetail,...s.cassetteCastle.fixtures,...s.videoPlanet.fixtures,...s.sunburstArcade.fixtures,...s.annexAnchor.fixtures,...s.retailRunsV174]){
  const names=['v121_original_store_fixture_'+f.id,'v124_original_verified_CC0_shop_fixture_'+f.id,'v125_actual_CC0_video_store_fixture_'+f.id,'v126_actual_original_CC0_arcade_'+f.id,'v128_actual_SHA_pinned_licensed_CC0_retail_'+f.id,f.id];
  let object;for(const name of names){object=building.group.getObjectByName(name);if(object)break;}
  if(!object){ // exact fixture manifest remains authoritative when name differs
   const manifests=[building.anchorRetailV121,building.cassetteCastleV124,building.videoPlanetV125,building.sunburstArcadeV126,building.annexAnchorV128];
   for(const m of manifests){const row=(m?.fixtures||[]).find(a=>a.id===f.id);if(row){const h=row.actualHeight??row.measuredHeight,w=row.actualWidth??row.width,d=row.actualDepth??row.depth;if([w,h,d].every(Number.isFinite))rows.push({id:f.id,room:f.room,role:f.kind??f.source,actual:[w,h,d],target:f.targetHeight,ratio:Number.isFinite(f.targetHeight)&&f.targetHeight>0?h/f.targetHeight:null,bottom:row.groundY??0,floor:0});break;}}
  }else read(f.id,f.room,object,f.targetHeight,f.kind??f.source);
 }
 const flagged=rows.filter(r=>r.ratio!==null&&r.ratio<.93);
 return {version:174,eyeHeight:1.7,measured:rows.length,undersized:flagged,rows,stairs:stairJoinAuditV174(building.shells),galleryJoins:building.shells.flatMap(s=>s.walls.filter(w=>w.id.startsWith('v174_gallery_join_'))).map(w=>({id:w.id,start:w.start,end:w.end,bottom:w.bottom,top:w.top})),retailRuns:building.retailRunsV174};
}
