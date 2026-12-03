import {ENTRY_V180,LOBBY_V180,entranceWallsV180,validateLobbyV180,lobbySegmentBlockedV180} from './entrance-lobby-v180.mjs';
import {stairFloorOpeningV174,galleryWallJoinsV174} from './structural-joins-v174.mjs';
import {planRetailRunsV174,retailRunBoundsV174} from './retail-runs-v174.mjs';
import {freightShaftOpeningV172,freightShaftWallsV172,freightLandingClosureV172} from './freight-shaft-v172.mjs';
import {MALL} from './masterplan-v66.mjs';
import {planStorefrontsV115,storefrontPhysicalWallsV115,validateStorefrontsV115} from './storefront-plan-v115.mjs';
import {SEALED_BAYS_V116,sealedBayWallsV116,validateSealedBaysV116} from './sealed-bay-plan-v116.mjs';
import {STAFF_SERVICE_CELLS_V127,STAFF_SERVICE_FIXTURES_V127,staffServiceWallsV127,validateStaffServiceV127} from './staff-service-plan-v127.mjs';
import {ANNEX_SPINE_V127B,ANNEX_LAMPS_V127B,ANNEX_CABINETS_V127B,ANNEX_SIGNS_V127B,validateAnnexSpineV127B} from './annex-corridor-plan-v127b.mjs';
import {CHECKPOINT_V117,checkpointWallsV117,checkpointCeilingsV117,validateCheckpointV117} from './vestibule-checkpoint-v117.mjs';
import {GALLERY_COLUMNS_V118,validateGalleryColumnsV118} from './gallery-columns-v118.mjs';
import {FOOD_COURT_V119,foodCourtWallsV119,validateFoodCourtV119} from './food-court-plan-v119.mjs';
import {GALLERY_AMENITIES_V120,validateGalleryAmenitiesV120,publicAmenitiesV163,publicAmenitySegmentBlockedV163} from './gallery-amenities-v120.mjs';
import {ORIGINAL_ANCHOR_FIXTURES_V121,validateAnchorLayoutV121} from './anchor-layout-v121.mjs';
import {anchorSegmentBlockedV160} from './fallows-sources-v160.mjs';
import {ANCHOR_LIGHTS_V122,ANCHOR_SIGNS_V122,validateAnchorIdentityV122} from './anchor-identity-plan-v122.mjs';
import {ORIGINAL_ANCHOR_STOCK_V123,validateAnchorStockLayoutV123} from './anchor-stock-layout-v123.mjs';
import {CASSETTE_FIXTURES_V124,CASSETTE_LIGHTS_V124,CASSETTE_SIGN_V124,validateCassetteCastleV124} from './cassette-castle-plan-v124.mjs';
import {VIDEO_PLANET_FIXTURES_V125,VIDEO_PLANET_LIGHTS_V125,VIDEO_PLANET_SIGN_V125,VIDEO_PLANET_POSTERS_V125,validateVideoPlanetV125} from './video-planet-plan-v125.mjs';
import {SUNBURST_FIXTURES_V126,SUNBURST_LIGHTS_V126,SUNBURST_SIGN_V126,SUNBURST_POSTERS_V126,validateSunburstArcadeV126,arcadeSegmentBlockedV159} from './sunburst-arcade-plan-v126.mjs';
import {ANNEX_ANCHOR_ROOM_V128,ANNEX_ANCHOR_FIXTURES_V128,ANNEX_ANCHOR_LIGHTS_V128,ANNEX_ANCHOR_IDENTITY_V128,ANNEX_ANCHOR_POSTERS_V128,validateAnnexAnchorV128,northstarSegmentBlockedV162} from './annex-anchor-plan-v128.mjs';
import {NW_FIREBREAK_V129,FIREBREAK_PLATE_V129,FIREBREAK_CEILING_V129,residualFirebreakWallsV129,validateFirebreakV129} from './residual-firebreak-plan-v129.mjs';
import {REAR_SERVICE_ENVELOPE_V131,REAR_SERVICE_CEILINGS_V131,rearServiceWallsV131,validateRearServiceV131} from './rear-service-closure-v131.mjs';
import {FRONT_ORIGINAL_CLOSURE_V133,frontSourceWallV133,frontSourceCeilingV133,validateFrontClosureV133} from './front-service-closure-v133.mjs';
import {WEST_REAR_SERVICE_V135,westRearSourceWallsV135,westRearCeilingV135,validateWestRearV135} from './west-rear-service-closure-v135.mjs';
import {realWestFacadeReturnV136,auditOriginalPerimeterV136,validateOriginalPerimeterV136} from './original-perimeter-envelope-v136.mjs';

const EPS=1e-6;
const TEXTURES=Object.freeze({
 terrazzo:'assets/vendor/runtime/4c5fa06ac517f4a9/terrazzo_tiles_diff_1k.jpg',
 terrazzoRough:'assets/vendor/runtime/8cc2ac446022dc40/terrazzo_tiles_rough_1k.jpg',
 carpet:'assets/vendor/runtime/282ba676c940051b/dirty_carpet_diff_1k.jpg',
 carpetRough:'assets/vendor/runtime/4b2be4a9d4c4d56d/dirty_carpet_rough_1k.jpg',
 concrete:'assets/vendor/runtime/2cc17a586ae39128/concrete_wall_001_diff_1k.jpg',
 concreteRough:'assets/vendor/runtime/b9a1b6af3c621e74/concrete_wall_001_rough_1k.jpg',
 tile:'assets/vendor/runtime/5e2a13faf5d98437/floor_tiles_06_diff_1k.jpg',
 tileRough:'assets/vendor/runtime/465619dc64de605e/floor_tiles_06_rough_1k.jpg',
 shopCeiling:'opening/assets/v80/aged-acoustic-ceiling-albedo.jpg',
 plasterCeiling:'opening/assets/v80/stained-plaster-ceiling-albedo.jpg'
});
const CIRCULATION=new Set([
 'central_gallery','west_gallery','east_gallery','annex_threshold',
 'east_wing_spine','b1_spine','b1_cross','flooded_walk','mezz_hall'
]);
const room=id=>MALL.rooms.find(r=>r.id===id);
const levelData=id=>MALL.levels.find(l=>l.id===id);
const near=(a,b)=>Math.abs(a-b)<EPS;
const clip=(a,b,min,max)=>[Math.max(a,min),Math.min(b,max)];
const contains=(r,x,z)=>x>=r.x1-EPS&&x<=r.x2+EPS&&z>=r.z1-EPS&&z<=r.z2+EPS;
const rect=(x1,x2,z1,z2)=>({x1,x2,z1,z2});
const center=(a,b)=>(a+b)/2;

function boundaryContact(a,b){
 if(a.level!==b.level)return null;
 const xSpan=clip(a.x1,a.x2,b.x1,b.x2),zSpan=clip(a.z1,a.z2,b.z1,b.z2);
 if(near(a.x2,b.x1)&&zSpan[1]-zSpan[0]>.1)return {axis:'x',at:a.x2,span:zSpan};
 if(near(a.x1,b.x2)&&zSpan[1]-zSpan[0]>.1)return {axis:'x',at:a.x1,span:zSpan};
 if(near(a.z2,b.z1)&&xSpan[1]-xSpan[0]>.1)return {axis:'z',at:a.z2,span:xSpan};
 if(near(a.z1,b.z2)&&xSpan[1]-xSpan[0]>.1)return {axis:'z',at:a.z1,span:xSpan};
 if(xSpan[1]-xSpan[0]>.1&&zSpan[1]-zSpan[0]>.1)return {axis:null,at:null,span:null};
 return null;
}
function openingFor(link,a,b){
 const c=boundaryContact(a,b);
 if(!c)return null;
 if(!c.axis)return {id:link.from+'__'+link.to,from:a.id,to:b.id,level:a.level,type:'overlap',minChapter:link.minChapter,locked:false};
 // V137: The original east-gallery -> freight-lobby opening was centered
 // at x20 directly above the real x18.5..22.5 elevator shaft! That left the
 // legitimate Chapter 1 service lobby unreachable on the original walk grid.
 // Shift the ACTUAL masonry opening west, onto the unchanged solid y=0 slab.
 // The shaft, freight door, surrounding 1979 wall and all other portals stay.
 if(link.from==='east_gallery'&&link.to==='freight_lobby'){
  if(c.axis!=='z'||Math.abs(c.at+110)>.01)throw Error('Original freight gallery geometry changed');
  const start=14.25,end=16.75;
  if(start<c.span[0]||end>c.span[1]||end+1.5>=18.5)
   throw Error('Freight entry is not safely west of the true open shaft');
  return {id:link.from+'__'+link.to,from:a.id,to:b.id,level:a.level,type:'doorway',
   axis:c.axis,at:c.at,start,end,width:end-start,height:2.5,
   minChapter:link.minChapter,locked:false};
 }

 if(link.from==='boarded_lobby'&&link.to==='central_gallery')return {id:link.from+'__'+link.to,from:a.id,to:b.id,level:a.level,type:'doorway',axis:c.axis,at:c.at,start:c.span[0],end:c.span[1],width:c.span[1]-c.span[0],height:ENTRY_V180.wallTop,minChapter:link.minChapter,locked:false};
 const shared=c.span[1]-c.span[0];
 const isRetail=a.kind==='retail'||b.kind==='retail';
 const isPublic=a.kind==='public'||b.kind==='public';
 const isCirculation=CIRCULATION.has(a.id)&&CIRCULATION.has(b.id);
 const desired=isCirculation?shared:isRetail?4.2:isPublic?3.7:2.55;
 const width=isCirculation?shared:Math.min(desired,Math.max(.8,shared-.2));
 const mid=center(...c.span);
 return {id:link.from+'__'+link.to,from:a.id,to:b.id,level:a.level,type:'doorway',
  axis:c.axis,at:c.at,start:mid-width/2,end:mid+width/2,width,
  height:isRetail?3.6:2.5,minChapter:link.minChapter,locked:false};
}
function subtractRect(base,hole){
 const ix1=Math.max(base.x1,hole.x1),ix2=Math.min(base.x2,hole.x2);
 const iz1=Math.max(base.z1,hole.z1),iz2=Math.min(base.z2,hole.z2);
 if(ix1>=ix2||iz1>=iz2)return [base];
 return [
  rect(base.x1,ix1,base.z1,base.z2),
  rect(ix2,base.x2,base.z1,base.z2),
  rect(ix1,ix2,base.z1,iz1),
  rect(ix1,ix2,iz2,base.z2)
 ].filter(r=>r.x2-r.x1>.01&&r.z2-r.z1>.01);
}
function pieces(base,holes){
 let result=[base];
 for(const hole of holes)result=result.flatMap(r=>subtractRect(r,hole));
 return result;
}
function withoutGaps(start,end,gaps){
 const clipped=gaps.map(g=>[Math.max(start,g[0]),Math.min(end,g[1])]).filter(g=>g[1]-g[0]>.001).sort((a,b)=>a[0]-b[0]);
 const merged=[];
 for(const gap of clipped){
  const last=merged.at(-1);
  if(last&&gap[0]<=last[1]+EPS)last[1]=Math.max(last[1],gap[1]);
  else merged.push(gap.slice());
 }
 const intervals=[];let pos=start;
 for(const [a,b]of merged){if(a-pos>.02)intervals.push([pos,a]);pos=Math.max(pos,b)}
 if(end-pos>.02)intervals.push([pos,end]);
 return intervals;
}
function wall(id,axis,at,start,end,bottom,height,material,role='partition'){
 return {id,axis,at,start,end,bottom,top:bottom+height,thickness:role==='exterior'?.46:.24,material,role};
}
function roomSides(r){
 return [
  {axis:'x',at:r.x1,start:r.z1,end:r.z2},
  {axis:'x',at:r.x2,start:r.z1,end:r.z2},
  {axis:'z',at:r.z1,start:r.x1,end:r.x2},
  {axis:'z',at:r.z2,start:r.x1,end:r.x2}
 ];
}
function roomHeight(r){
 if(r.level==='B1')return 3.45;
 if(r.level==='M1')return 3.0;
 if(r.id==='annex_anchor')return 7.8;
 if(r.id==='boarded_lobby')return ENTRY_V180.wallTop;
 if(r.kind==='retail')return 5.4;
 return 3.55;
}
function roomWalls(level,portals,storefronts=[]){
 const result=[],used=new Set();
 for(const r of MALL.rooms.filter(r=>r.level===level&&!CIRCULATION.has(r.id))){
  for(const side of roomSides(r)){
   // V182: the entire public north edge meets the west walk and atrium.
   // Do not leave a narrow doorway or a redundant interior divider.
   if(r.id==='boarded_lobby'&&side.axis==='z'&&near(side.at,ENTRY_V180.mallJunctionZ))continue;
   // A 1979/1992 storefront is a physical glazed building envelope, not a
   // blank masonry wall concealing a translucent decorative overlay.
   if(storefronts.some(f=>f.room===r.id&&side.axis==='x'&&near(side.at,f.at)&&near(side.start,f.start)&&near(side.end,f.end)))continue;
   const footprints=level==='G'?[MALL.footprints.original,MALL.footprints.annex]:[MALL.footprints[level]];
   // Shared outer shell has one authoritative surface; no hidden second
   // room wall may accidentally block its actual service or exit aperture.
   if(footprints.some(f=>
     side.axis==='x'&&(near(side.at,f.x1)||near(side.at,f.x2))&&side.start>=f.z1&&side.end<=f.z2 ||
     side.axis==='z'&&(near(side.at,f.z1)||near(side.at,f.z2))&&side.start>=f.x1&&side.end<=f.x2))continue;
   const gaps=portals.filter(p=>p.axis===side.axis&&near(p.at,side.at)&&p.type==='doorway'
    &&[p.from,p.to].includes(r.id)).map(p=>[p.start,p.end]);
   for(const [start,end]of withoutGaps(side.start,side.end,gaps)){
    const h=roomHeight(r),y=levelData(level).y;
    const w=wall(r.id+'_'+side.axis+'_'+side.at+'_'+start,side.axis,side.at,start,end,y,h,
      level==='B1'?'concrete':level==='M1'?'carpet':'concrete');
    const key=[level,w.axis,w.at.toFixed(3),w.start.toFixed(3),w.end.toFixed(3),w.bottom,w.top].join('|');
    if(!used.has(key)){used.add(key);result.push(w);}
   }
  }
 }
 return result;
}
// Genuine overhead infill belongs to the physical shell. The two-dimensional
// route grid must ignore these overhead-only solids, but the Three.js renderer
// and room-finish planner must see them as real wall faces.
// The exact V113 service fire-door has its own source-matched 2.294m header,
// so never duplicate that specialized installed GLB infrastructure.
function portalLintels(level,portals){
 const y=levelData(level).y;
 return portals.filter(p=>
  p.type==='doorway'&&p.id!=='service_vestibule__central_gallery'&&
  !(CIRCULATION.has(p.from)&&CIRCULATION.has(p.to))
 ).flatMap(p=>{
  const maxHeight=Math.max(roomHeight(room(p.from)),roomHeight(room(p.to)));
  const remaining=maxHeight-p.height;
  if(remaining<=.02)return [];
  return [wall('portal_lintel_'+p.id,p.axis,p.at,p.start,p.end,
   y+p.height,remaining,level==='B1'?'concrete':'concrete','lintel')];
 });
}

function exterior(level){
 const f=MALL.footprints;const ret=[];
 const add=(id,axis,at,start,end,openings,height=12.8)=>{
  for(const [a,b]of withoutGaps(start,end,openings)){
   ret.push(wall(id+'_'+a.toFixed(2),axis,at,a,b,levelData(level).y,height,'concrete','exterior'));
  }
 };
 if(level==='G'){
  add('front_original','z',-22.5,-47,47,[[ENTRY_V180.x1,ENTRY_V180.x2],[12-1.78/2,12+1.78/2]]);
  add('rear_original','z',f.original.z1,-47,47,[]);
  add('west_original','x',-47,f.original.z1,f.original.z2,[]);
  add('east_seam','x',47,f.original.z1,f.original.z2,[[-101.2,-96.8]]);
  add('annex_front','z',-34,47,86,[],8.5);
  add('annex_rear','z',-115,47,86,[],8.5);
  add('annex_east','x',86,-115,-34,[[-43,-41]],8.5);
 }else if(level==='B1'){
  const b=f.B1;
  add('basement_west','x',b.x1,b.z1,b.z2,[],4);
  add('basement_east','x',b.x2,b.z1,b.z2,[],4);
  add('basement_north','z',b.z1,b.x1,b.x2,[],4);
  add('basement_south','z',b.z2,b.x1,b.x2,[],4);
 }
 return ret;
}
function makeStairs(link){
 const from=room(link.from),to=room(link.to);
 const bottomLevel=levelData(from.level).y<levelData(to.level).y?from.level:to.level;
 const topLevel=bottomLevel===from.level?to.level:from.level;
 const bottomY=levelData(bottomLevel).y,topY=levelData(topLevel).y;
 const isBasement=bottomLevel==='B1';
 const count=isBasement?24:30,run=isBasement?6.24:8.7,width=isBasement?2.1:2.3;
 const startZ=isBasement?-114.8:-113.4;
 const tread=run/count;
 const steps=Array.from({length:count},(_,i)=>{
  const rise=(topY-bottomY)/count;
  return {x:link.at.x,z:startZ+(i+.5)*tread,y:bottomY+(i+1)*rise,
   w:width,depth:tread,height:rise};
 });
 return {id:link.from+'__'+link.to,from:link.from,to:link.to,type:'stairs',at:link.at,
  bottomLevel,topLevel,bottomY,topY,rise:topY-bottomY,steps,run,width};
}
/** Stage 11B: floor opening ends exactly at the last physical tread.
 * Keep the lower ceiling aperture unchanged for stair headroom.
 * Both the M1 structural slab and navigation consume this same boundary. */
export function mezzStairFloorOpeningV164(){
 const link=MALL.links.find(l=>l.type==='stairs'&&l.from==='receiving_r12'&&l.to==='m1_stair');
 if(!link)throw Error('Missing canonical receiving stair');
 const stair=makeStairs(link),last=stair.steps.at(-1);
 return rect(last.x-1.3,last.x+1.3,-114.5,Math.round((last.z+last.depth/2)*10000)/10000);
}
// Legacy export retained for historical auditors: only the NEW enclosed lift
// aperture is returned. The old 6.24m open stair void is gone.
export function northServiceLiftOpeningV187(){return rect(30.95,33.05,-114.8,-112.9);}
export const basementStairFloorOpeningV174=northServiceLiftOpeningV187;
function northServiceLiftWallsV187(level,y){
 if(!['G','B1'].includes(level))return [];
 const b=northServiceLiftOpeningV187(),h=level==='B1'?3.35:3.45;
 const w=(id,axis,at,start,end,bottom=y,height=h,material='concrete',role='north-service-lift')=>wall('v187_'+level+'_lift_'+id,axis,at,start,end,bottom,height,material,role);
 return [w('west','x',b.x1-.12,b.z1,b.z2+.12),w('east','x',b.x2+.12,b.z1,b.z2+.12),w('back','z',b.z1-.12,b.x1-.24,b.x2+.24),
  // B1's original, objective-gated interactive service gate is the landing
  // door. Ground remains a sealed industrial landing, never an open escape.
  ...(level==='G'?[w('sealed_front','z',b.z2,b.x1-.24,b.x2+.24,y,h,'steel')]:
    [w('left_jamb','z',b.z2,b.x1-.24,31.12),w('right_jamb','z',b.z2,32.88,b.x2+.24),w('header','z',b.z2,31.12,32.88,y+2.5,h-2.5,'steel','lintel')])];
}
function verticalTransitions(level){
 return MALL.links.filter(l=>l.type!=='passage'&&[room(l.from)?.level,room(l.to)?.level].includes(level))
  .map(l=>({id:l.from+'__'+l.to,from:l.from,to:l.to,type:l.type,at:l.at,
   levels:[room(l.from).level,room(l.to).level],minChapter:l.minChapter,
   shaft:l.type==='elevator'?(l.from==='b1_stair'?northServiceLiftOpeningV187():freightShaftOpeningV172()):undefined}));
}
function fixture(id,model,roomId,x,z,targetHeight){
 return {id,model,room:roomId,x,z,y:levelData(room(roomId).level).y,targetHeight};
}
/** Shared physical exterior threshold; all chapters see the same slab,
 * but only the existing chapter-six release grants exterior traversal. */
export function employeeExitApronV164(){
 const d=MALL.doors.find(d=>d.id==='east_employee_exit');
 if(!d||d.x!==MALL.footprints.annex.x2||d.minChapter!==6)throw Error('Canonical exit changed');
 return {...rect(d.x,d.x+3.5,d.z-1.7,d.z+1.7),id:'v164_employee_exit_apron',y:0,material:'concrete'};
}
function floorPlates(level){
 const y=levelData(level).y;
 if(level==='G'){
  const holeLift=freightShaftOpeningV172(),holeStair=basementStairFloorOpeningV174();
  // V119 is a genuine original-floor MATERIAL CHANGE, not a second tiled
  // sheet on top of the public terrazzo. Subtract the measured food-court
  // footprint from the original slab, then replace that exact same y=0
  // opening with the original locally pinned tile slab.
  const food=rect(FOOD_COURT_V119.originalRoom.x1,FOOD_COURT_V119.originalRoom.x2,
   FOOD_COURT_V119.originalRoom.z1,FOOD_COURT_V119.originalRoom.z2);
  // The two original 1979 department stores were carpeted retail anchors,
  // not open public terrazzo promenades. Replace only those exact original
  // G-level rectangles in the existing floor tessellation at the SAME y=0.
  // There can never be two coplanar carpet/terrazzo slabs or fantasy floors.
  const west=MALL.rooms.find(r=>r.id==='west_anchor');
  const east=MALL.rooms.find(r=>r.id==='east_original_anchor');
  const westAnchor=rect(west.x1,west.x2,west.z1,west.z2);
  const eastAnchor=rect(east.x1,east.x2,east.z1,east.z2);
  // The original 17x17m 1997 arcade gets a genuine replacement carpet slab.
  const arcade=MALL.rooms.find(r=>r.id==='sunburst_arcade');
  const arcadeFloor=rect(arcade.x1,arcade.x2,arcade.z1,arcade.z2);
  return [...pieces(MALL.footprints.original,[holeLift,holeStair,food,westAnchor,eastAnchor,arcadeFloor]).map((b,i)=>({...b,id:'original_'+i,y,material:'terrazzo'})),
   {...food,id:'v119_food_court_tile',y,material:'tile'},
   {...westAnchor,id:'v121_fallows_original_carpet',y,material:'carpet'},
   {...eastAnchor,id:'v121_east_original_anchor_carpet',y,material:'carpet'},
   {...arcadeFloor,id:'v126_original_sunburst_arcade_carpet',y,material:'carpet'},
   // V127b: the real 9x71m employee corridor gets a REPLACEMENT tiled slab,
   // carved out of the single original Annex carpet (never a second overlay).
   // Replace Northstar retail carpet with a single true 1992 tile floor at y=0.
   ...pieces(MALL.footprints.annex,[ANNEX_SPINE_V127B.floor,
    rect(ANNEX_ANCHOR_ROOM_V128.x1,ANNEX_ANCHOR_ROOM_V128.x2,
     ANNEX_ANCHOR_ROOM_V128.z1,ANNEX_ANCHOR_ROOM_V128.z2)])
    .map((b,i)=>({...b,id:'annex_carpet_remaining_'+i,y,material:'carpet'})),
   {...ANNEX_SPINE_V127B.floor,id:'v127b_original_annex_staff_tile',y,material:'tile'},
   {...rect(ANNEX_ANCHOR_ROOM_V128.x1,ANNEX_ANCHOR_ROOM_V128.x2,
    ANNEX_ANCHOR_ROOM_V128.z1,ANNEX_ANCHOR_ROOM_V128.z2),
    id:'v128_northstar_original_retail_tile',y,material:'tile'},employeeExitApronV164()];
 }
 if(level==='B1')return [{...MALL.footprints.B1,id:'basement',y,material:'tile'}];
 return MALL.rooms.filter(r=>r.level==='M1').flatMap(r=>
  pieces(rect(r.x1,r.x2,r.z1,r.z2),r.id==='m1_stair'?[mezzStairFloorOpeningV164()]:[])
   .map((b,i)=>({...b,id:r.id+'_'+i,y,material:'carpet'})));
}

/** Real interior undersides, distinct from the weatherproof exterior roof.
 * The central twelve-metre atrium already has its dedicated glazed roof.
 * Preserve lift and stair openings so no false solid slab crosses a shaft.
 */
function ceilingPlates(level){
 if(level==='B1'||level==='M1'){
  // Both previously exposed bare upper slabs. Fit real room undersides,
  // without capping the freight shaft, fire stairs, mezzanine overlook or
  // laying two coincident panels across intentionally overlapping corridors.
  const skipped=level==='B1'?new Set():new Set(['mezz_hall']);
  const covered=[],result=[];
  for(const r of MALL.rooms.filter(r=>r.level===level&&!skipped.has(r.id))){
   const bounds=rect(r.x1,r.x2,r.z1,r.z2);
   const y=levelData(level).y+(level==='B1'?3.35:2.9);
   for(const [i,p] of pieces(bounds,level==='B1'?[...covered,freightShaftOpeningV172(),northServiceLiftOpeningV187()]:covered).entries())
    result.push({...p,id:r.id+'_ceiling_'+i,room:r.id,
     y,thickness:.18,material:'plaster-ceiling'});
   covered.push(bounds);
  }
  return result;
 }

 const holes=[
  freightShaftOpeningV172(), // measured cab platform
  northServiceLiftOpeningV187(), // enclosed return lift only
  rect(49.7,52.3,-114.5,-104.0) // administrative mezzanine stair
 ];
 return MALL.rooms.filter(r=>r.level==='G'&&r.id!=='central_gallery')
  .flatMap(r=>{
   const ceilingY=r.id==='boarded_lobby'?ENTRY_V180.ceilingY:r.kind==='retail'?roomHeight(r)-.10:
    (r.id==='west_gallery'||r.id==='east_gallery')?5.28:3.45;
   return pieces(rect(r.x1,r.x2,r.z1,r.z2),holes)
    .map((plate,i)=>({...plate,id:r.id+'_ceiling_'+i,room:r.id,
     y:ceilingY,thickness:.18,material:r.kind==='retail'?'shop-ceiling':'plaster-ceiling'}));
  });
}

/** Source-bound missing enclosure, shared by the renderer, gameplay
 * collision and physical LOS. Never create a new room or close a portal. */
function structuralClosuresV164(shell){
 const {level}=shell,y=shell.y,lookup=id=>MALL.rooms.find(r=>r.id===id&&r.level===level);
 const out=[];
 function close(id,axis,at,start,end,height,role='v164-shell-partition',bottom=y){
  const overlaps=w=>w.axis===axis&&near(w.at,at)&&Math.min(w.end,end)-Math.max(w.start,start)>EPS;
  if(shell.portals.some(p=>p.type==='doorway'&&overlaps(p)))throw Error('V164 closure crosses portal '+id);
  if(shell.walls.some(w=>overlaps(w)&&Math.min(w.top,bottom+height)-Math.max(w.bottom,bottom)>EPS))
   throw Error('V164 closure duplicates source masonry '+id);
  out.push(wall(id,axis,at,start,end,bottom,height,'concrete',role));
 }
 if(level==='G'){
  // Exact existing Stage 9 weather headers, now part of the source shell.
  // Both begin above the real access opening; no walk-level collider.
  const exit=MALL.doors.find(d=>d.id==='east_employee_exit');
  if(!exit||exit.x!==86||exit.z!==-42)throw Error('V164 exit header source changed');
  const headers=[
   wall('v164_employee_exit_header','x',exit.x,exit.z-1,exit.z+1,2.5,6,'concrete','lintel'),
   wall('v164_expansion_weather_header','x',MALL.footprints.original.x2,-101.2,-96.8,8.5,4.3,'concrete','lintel')
  ];
  for(const w of headers){
   if(shell.walls.some(o=>o.axis===w.axis&&near(o.at,w.at)&&Math.min(o.end,w.end)-Math.max(o.start,w.start)>EPS&&Math.min(o.top,w.top)-Math.max(o.bottom,w.bottom)>EPS))
    throw Error('V164 weather header overlaps source '+w.id);
   out.push({...w,thickness:.46});
  }
 }
 // G's west/north employee edges are already enclosed by the V116
 // shuttered tenants and boiler plant. Never duplicate those source
 // assemblies or cover their shutter, header or sign meshes.
 if(level==='B1'){
  const cross=lookup('b1_cross'),spine=lookup('b1_spine');
  if(!cross||!spine||spine.z1>=cross.z1||spine.x1<=cross.x1)throw Error('V164 basement junction changed');
  close('v164_b1_cross_north','z',cross.z1,cross.x1,spine.x1,3.45);
  close('v164_b1_cross_west','x',cross.x1,cross.z1,cross.z2,3.45);
 }
 if(level==='M1'){
  const chase=lookup('eli_chase'),control=lookup('pa_control');
  if(!chase||!control||chase.z1!==control.z1||chase.x2!==control.x1)throw Error('V164 north projection changed');
  // The north face was skipped by the M1 footprint-boundary rule.
  // Close the actual two rooms, from existing slab to weather roof.
  close('v164_m1_north_exterior','z',chase.z1,chase.x1,control.x2,8.5-y,'exterior');
  // Stage 8 accepted these seven exact edge closures. Move the same
  // volumes to canonical shell ownership; all full-height edges collide,
  // the infill above the existing atrium guard is overhead-only.
  for(const id of ['payroll_office','roster_records','kessler_office','contractor_ledger']){
   const r=lookup(id);
   if(!r||r.z2!==MALL.footprints.M1.z2||shell.portals.some(p=>p.axis==='z'&&near(p.at,r.z2)&&(p.from===id||p.to===id)))
    throw Error('V164 office outer edge changed '+id);
   close('v164_m1_edge_'+id,'z',r.z2+.12,r.x1,r.x2,3);
  }
  const hall=lookup('mezz_hall');
  if(!hall||hall.z1!==-102||hall.z2!==-94||hall.x1!==-11||hall.x2!==80)throw Error('V164 hall edge changed');
  close('v164_m1_edge_hall_north','z',hall.z1-.12,11.15,47,8.34-y);
  close('v164_m1_edge_hall_south_above_guard','z',hall.z2+.12,11.15,29,8.34-6.65,'lintel',6.65);
  close('v164_m1_edge_hall_south_gap','z',hall.z2+.12,29,30,8.34-y);
 }
 return out;
}
export function northAnnexRoofProjectionV164(){
 const a=MALL.footprints.annex,chase=room('eli_chase'),control=room('pa_control');
 if(chase.z1!==control.z1||chase.x2!==control.x1||chase.z1>=a.z1)throw Error('V164 M1 roof projection changed');
 return {...rect(chase.x1,control.x2,chase.z1,a.z1),type:'v164-north-annex-roof',y:8.5,material:'concrete'};
}
function roofPlates(level){
 if(level!=='G')return []; // Upper offices now have physical underside ceilings.
 const skylight=rect(-8,8,-106,-45);
 return [
 ...pieces(MALL.footprints.original,[skylight]).map(b=>({...b,type:'original-atrium-roof',y:12.8,material:'concrete'})),
 {...skylight,type:'atrium-skylight',y:12.8,material:'glass'},
 {...MALL.footprints.annex,type:'annex-roof',y:8.5,material:'concrete'},northAnnexRoofProjectionV164()];
}
function exposedDoors(level,chapter){
 if(level!=='G')return [];
 return MALL.doors.map(d=>({...d,width:d.id==='service_entry'?1.78:d.id==='east_employee_exit'?2.0:9.6,
  height:d.id==='service_entry'?2.27:d.id==='east_employee_exit'?2.5:5.7,
  locked:d.status==='boarded'||(d.status==='gated'&&chapter<d.minChapter)}));
}
function fixtures(level){
 if(level==='G')return [
  fixture('dry_fountain_art','assets/vendor/runtime/8cefa5be6dbaf538/pavement-fountain.glb','central_gallery',0,-71,2.0),
  fixture('cassette_register','assets/vendor/runtime/6aeac44b7c9c0f17/cash-register.glb','cassette_castle',-38,-80,.3),
  fixture('checkpoint_counter_desk','assets/vendor/runtime/47206cda3d12810c/desk.glb','service_vestibule',14.86,-30.85,.74),
  fixture('checkpoint_office_chair','assets/vendor/runtime/47ff560e83dfc315/Chair.glb','service_vestibule',15.20,-32.85,.88),
  fixture('security_desk','assets/vendor/runtime/47206cda3d12810c/desk.glb','security',37,-109,.76),
  fixture('breakroom_table','assets/vendor/runtime/a69293dc3a9140d3/table.glb','break_room',74,-93,.75),
  ...STAFF_SERVICE_FIXTURES_V127.map(f=>({...f,y:0})),
  ...ANNEX_CABINETS_V127B.map(f=>({...f,y:0}))
 ];
 if(level==='B1')return [
  fixture('service_floor_panel','assets/vendor/runtime/398aecafb7b7882b/floor.glb','feeder_room',1,-93,.2),
  fixture('service_wall_panel','assets/vendor/runtime/15d58f77f28b6ea3/structure-wall.glb','relay_d',-30,-90,2.7)
 ];
 return [
  fixture('kessler_desk','assets/vendor/runtime/47206cda3d12810c/desk.glb','kessler_office',60,-88,.76),
  fixture('records_chair','assets/vendor/runtime/47ff560e83dfc315/Chair.glb','roster_records',48,-87,.95)
 ];
}
function insertGates(shell){
 const gates=[];
 for(const p of shell.portals){
  if(p.type!=='doorway'||p.minChapter<=shell.chapter)continue;
  gates.push(wall('gate_'+p.id,p.axis,p.at,p.start,p.end,shell.y,p.height,'steel','gate'));
 }
 for(const d of shell.doors){
  if(!d.locked||d.status==='boarded')continue;
  if(d.id==='east_employee_exit')gates.push(wall('gate_east_exit','x',d.x,d.z-d.width/2,d.z+d.width/2,shell.y,d.height,'steel','gate'));
 }
 return gates;
}
export function constructPhysicalShell({level='G',chapter=1}={}){
 if(!levelData(level))throw new Error('Unknown Pinewood floor: '+level);
 if(!Number.isInteger(chapter)||chapter<1||chapter>6)throw new Error('Invalid Pinewood chapter '+chapter);
 const planar=MALL.links.filter(l=>l.type==='passage'&&room(l.from).level===level)
  .map(l=>openingFor(l,room(l.from),room(l.to))).filter(Boolean);
 const storefronts=level==='G'?planStorefrontsV115(planar):[];
 const shell={version:67,level,chapter,y:levelData(level).y,footprints:MALL.footprints,
  storefronts,closedBays:level==='G'?SEALED_BAYS_V116:[],checkpoint:level==='G'?CHECKPOINT_V117:null,
  staffService:level==='G'?STAFF_SERVICE_CELLS_V127:[],staffFixtures:level==='G'?STAFF_SERVICE_FIXTURES_V127:[],
  annexCorridor:level==='G'?{plan:ANNEX_SPINE_V127B,lamps:ANNEX_LAMPS_V127B,cabinets:ANNEX_CABINETS_V127B,signs:ANNEX_SIGNS_V127B}:null,
  galleryColumns:level==='G'?GALLERY_COLUMNS_V118:[],
  foodCourt:level==='G'?FOOD_COURT_V119:null,
  galleryAmenities:level==='G'?GALLERY_AMENITIES_V120:null,
  lobbyV180:level==='G'?LOBBY_V180:null,
  anchorRetail:level==='G'?ORIGINAL_ANCHOR_FIXTURES_V121:[],
  anchorIdentity:level==='G'?{lights:ANCHOR_LIGHTS_V122,signs:ANCHOR_SIGNS_V122}:null,
  anchorStock:level==='G'?ORIGINAL_ANCHOR_STOCK_V123:[],
  cassetteCastle:level==='G'?{fixtures:CASSETTE_FIXTURES_V124,lights:CASSETTE_LIGHTS_V124,sign:CASSETTE_SIGN_V124}:null,
   videoPlanet:level==='G'?{fixtures:VIDEO_PLANET_FIXTURES_V125,lights:VIDEO_PLANET_LIGHTS_V125,sign:VIDEO_PLANET_SIGN_V125,posters:VIDEO_PLANET_POSTERS_V125}:null,
   sunburstArcade:level==='G'?{fixtures:SUNBURST_FIXTURES_V126,lights:SUNBURST_LIGHTS_V126,sign:SUNBURST_SIGN_V126,posters:SUNBURST_POSTERS_V126}:null,
   annexAnchor:level==='G'?{fixtures:ANNEX_ANCHOR_FIXTURES_V128,lights:ANNEX_ANCHOR_LIGHTS_V128,identity:ANNEX_ANCHOR_IDENTITY_V128,posters:ANNEX_ANCHOR_POSTERS_V128}:null,
   nwFirebreak:level==='G'?{enclosure:NW_FIREBREAK_V129,plate:FIREBREAK_PLATE_V129,ceiling:FIREBREAK_CEILING_V129}:null,
    originalRearClosure:level==='G'?{envelope:REAR_SERVICE_ENVELOPE_V131,ceilings:REAR_SERVICE_CEILINGS_V131}:null,
    originalFrontClosure:level==='G'?FRONT_ORIGINAL_CLOSURE_V133:null,
    originalWestRearV135:level==='G'?WEST_REAR_SERVICE_V135:null,
    originalPerimeterV136:level==='G'?{intentionalFacadeSqm:286}:null,
  floorPlates:floorPlates(level),ceilings:[...ceilingPlates(level),...(level==='G'?checkpointCeilingsV117():[]),...(level==='G'?[FIREBREAK_CEILING_V129,...REAR_SERVICE_CEILINGS_V131,{id:'v187_rear_stair_cap',room:'v187_rear_stair_cap',x1:30.5,x2:33.5,z1:-115.5,z2:-115,y:3.45,thickness:.18,material:'plaster-ceiling'},frontSourceCeilingV133(),westRearCeilingV135()]:[])],walls:[],portals:planar,doors:exposedDoors(level,chapter),
  railings:level==='M1'?[{id:'atrium_overlook_guard',axis:'z',at:-94,start:-11,end:29,bottom:5.4,top:6.65,thickness:.12,material:'steel',role:'railing'}]:[],
  roofs:roofPlates(level),stairs:MALL.links.filter(l=>l.type==='stairs'&&[room(l.from).level,room(l.to).level].includes(level)).map(makeStairs),
  verticals:verticalTransitions(level),fixtures:fixtures(level),texturePaths:{...TEXTURES}};
 shell.portals.forEach(p=>{if(p.minChapter>chapter)p.locked=true});
 const baseWalls=[...exterior(level),...roomWalls(level,planar,storefronts),...portalLintels(level,planar),...storefrontPhysicalWallsV115(storefronts)];
 const existingWalls=[...baseWalls,...(level==='G'?sealedBayWallsV116(shell.closedBays,baseWalls):[]),
  ...(level==='G'?checkpointWallsV117():[]),
  ...(level==='G'?staffServiceWallsV127():[]),
  ...(level==='G'?foodCourtWallsV119():[])];
 // Physically construct only the TWO unsupported masonry faces of the
 // original 85m² Fallow's firebreak. Existing 1979/V116 north/south walls
 // are reused, never duplicated or masked with a review-only fake.
 const v129Walls=level==='G'?residualFirebreakWallsV129(existingWalls):[];
 const v131Walls=level==='G'?rearServiceWallsV131([...existingWalls,...v129Walls]):[];
  const v133Walls=level==='G'?[frontSourceWallV133([...existingWalls,...v129Walls,...v131Walls])]:[];
 const v135Walls=level==='G'?westRearSourceWallsV135([...existingWalls,...v129Walls,...v131Walls,...v133Walls]):[];
 const v136Walls=level==='G'?[realWestFacadeReturnV136([...existingWalls,...v129Walls,...v131Walls,...v133Walls,...v135Walls])]:[];
 shell.walls=[...existingWalls,...v129Walls,...v131Walls,...v133Walls,...v135Walls,...v136Walls];
 shell.walls.push(...structuralClosuresV164(shell),...freightShaftWallsV172(level,shell.y),...northServiceLiftWallsV187(level,shell.y));
 if(level==='B1')shell.walls.push(freightLandingClosureV172(level,shell.y));
 shell.walls.push(...galleryWallJoinsV174(shell),...(level==='G'?entranceWallsV180():[]));
 shell.retailRunsV174=level==='G'?planRetailRunsV174(shell):[];
 shell.gates=insertGates(shell);
 if(level==='G'){shell.freightLandingClosureV172=freightLandingClosureV172(level,shell.y);if(chapter!==1)shell.gates.push(shell.freightLandingClosureV172);}
 return shell;
}
function crossLine(w,a,b){
 if(w.axis==='x'){
  const d=b.x-a.x;
  if(Math.abs(d)<EPS)return false;
  const t=(w.at-a.x)/d;
  if(t<EPS||t>1-EPS)return false;
  const at=a.z+t*(b.z-a.z);
  return at>w.start+EPS&&at<w.end-EPS;
 }
 const d=b.z-a.z;
 if(Math.abs(d)<EPS)return false;
 const t=(w.at-a.z)/d;
 if(t<EPS||t>1-EPS)return false;
 const at=a.x+t*(b.x-a.x);
 return at>w.start+EPS&&at<w.end-EPS;
}
function distanceToSegment2D(point,a,b){
 const vx=b.x-a.x,vz=b.z-a.z,m=vx*vx+vz*vz;
 const t=m>EPS?Math.max(0,Math.min(1,((point.x-a.x)*vx+(point.z-a.z)*vz)/m)):0;
 return Math.hypot(point.x-(a.x+t*vx),point.z-(a.z+t*vz));
}
export function isSegmentBlocked(shell,from,to){
 if(!shell||!from||!to)throw new TypeError('shell and endpoints are required');
 return [...shell.walls,...shell.gates,...shell.railings].some(w=>!['lintel','storefront-spandrel','closed-bay-header','checkpoint-header','food-court-header','staff-header','v129-firebreak-spandrel'].includes(w.role)&&crossLine(w,from,to))||
  (shell.galleryColumns||[]).some(c=>distanceToSegment2D(c,from,to)<c.collisionRadius)||
  publicAmenitiesV163(shell.galleryAmenities).some(a=>publicAmenitySegmentBlockedV163(a,from,to))||
  (!!shell.lobbyV180&&lobbySegmentBlockedV180(shell.lobbyV180,from,to))||
  (shell.anchorRetail||[]).some(f=>['west_anchor','east_original_anchor'].includes(f.room)?anchorSegmentBlockedV160(f,from,to):distanceToSegment2D(f,from,to)<f.collisionRadius)||
  // V127 cabinets occupy real floor; the source segment query must agree
  // with the gameplay AABB colliders, including the open staff kitchen.
  (shell.staffFixtures||[]).some(f=>distanceToSegment2D(f,from,to)<f.collisionRadius)||
  (shell.anchorStock||[]).filter(f=>!f.support).some(f=>distanceToSegment2D(f,from,to)<f.collisionRadius)||
  (shell.retailRunsV174||[]).some(f=>{const b=retailRunBoundsV174(f);let low=0,high=1;for(const [p,d,min,max] of [[from.x,to.x-from.x,b.minX,b.maxX],[from.z,to.z-from.z,b.minZ,b.maxZ]]){if(Math.abs(d)<EPS){if(p<=min||p>=max)return false;continue;}const a=(min-p)/d,c=(max-p)/d;low=Math.max(low,Math.min(a,c));high=Math.min(high,Math.max(a,c));if(low>=high)return false;}return low<high;})||
  (shell.cassetteCastle?.fixtures||[]).some(f=>distanceToSegment2D(f,from,to)<f.collisionRadius)||
   (shell.videoPlanet?.fixtures||[]).some(f=>distanceToSegment2D(f,from,to)<f.collisionRadius)||
   (shell.sunburstArcade?.fixtures||[]).some(f=>arcadeSegmentBlockedV159(f,from,to))||
   (shell.annexAnchor?.fixtures||[]).some(f=>northstarSegmentBlockedV162(f,from,to))||
   (shell.annexCorridor?.cabinets||[]).some(f=>distanceToSegment2D(f,from,to)<f.collisionRadius);
}
export function validatePhysicalShell(shell){
 const errors=shell.level==='G'?[...validateStorefrontsV115(shell.storefronts,shell.portals),...validateSealedBaysV116(shell.closedBays)]:[];
 if(shell.level==='G'){
  errors.push(...validateCheckpointV117(shell.checkpoint),...validateLobbyV180(shell.lobbyV180));
  errors.push(...validateStaffServiceV127(shell.staffService,shell.staffFixtures));
  errors.push(...validateAnnexSpineV127B(shell.annexCorridor.plan,{
   lamps:shell.annexCorridor.lamps,cabinets:shell.annexCorridor.cabinets,
   signs:shell.annexCorridor.signs,portals:shell.portals,ceilings:shell.ceilings}));
  errors.push(...validateGalleryColumnsV118(shell.galleryColumns,shell.portals));
  errors.push(...validateFoodCourtV119(shell.foodCourt,MALL,shell.portals));
  errors.push(...validateGalleryAmenitiesV120(shell.galleryAmenities,
   {portals:shell.portals,galleryColumns:shell.galleryColumns}));
  errors.push(...validateAnchorLayoutV121(shell.anchorRetail,{portals:shell.portals}));
  errors.push(...validateAnchorIdentityV122(shell.anchorIdentity,{ceilings:shell.ceilings}));
  errors.push(...validateAnchorStockLayoutV123(shell.anchorStock,{portals:shell.portals}));
  errors.push(...validateCassetteCastleV124(shell.cassetteCastle,
   {portals:shell.portals,ceilings:shell.ceilings}));
  errors.push(...validateVideoPlanetV125(shell.videoPlanet,
   {portals:shell.portals,ceilings:shell.ceilings}));
  errors.push(...validateSunburstArcadeV126(shell.sunburstArcade,
   {portals:shell.portals,ceilings:shell.ceilings}));
  errors.push(...validateAnnexAnchorV128(shell.annexAnchor,
   {portals:shell.portals,ceilings:shell.ceilings}));
  errors.push(...validateFirebreakV129({...shell.nwFirebreak,
   walls:shell.walls.filter(w=>w.role.startsWith('v129-firebreak-')),
   existingWalls:shell.walls.filter(w=>!w.role.startsWith('v129-firebreak-')),
   portals:shell.portals}));
  errors.push(...validateRearServiceV131({
   walls:shell.walls.filter(w=>w.role==='v131-rear-service-partition'),
   existingWalls:shell.walls.filter(w=>w.role!=='v131-rear-service-partition'),
   ceilings:shell.ceilings,floorPlates:shell.floorPlates,portals:shell.portals,
   floorStairOpening:basementStairFloorOpeningV174()}));
  errors.push(...validateFrontClosureV133({
   walls:shell.walls.filter(w=>w.role==='v133-front-service-partition'),
   existingWalls:shell.walls.filter(w=>w.role!=='v133-front-service-partition'),
   ceilings:shell.ceilings,floorPlates:shell.floorPlates,
   portals:shell.portals,roofs:shell.roofs}));
  errors.push(...validateWestRearV135({
   walls:shell.walls.filter(w=>w.role==='v135-west-rear-partition'),
   existingWalls:shell.walls.filter(w=>w.role!=='v135-west-rear-partition'),
   floorPlates:shell.floorPlates,ceilings:shell.ceilings,
   portals:shell.portals,roofs:shell.roofs}));
  errors.push(...validateOriginalPerimeterV136(shell));
 }
 if(shell.version!==67||!levelData(shell.level))errors.push('unknown physical shell version/level');
 for(const w of [...shell.walls,...shell.gates,...shell.railings]){
  if(!(w.start<w.end&&w.top>w.bottom&&Number.isFinite(w.at)))errors.push('invalid wall '+w.id);
 }
 for(const p of shell.portals){
  if(p.type==='overlap')continue;
  const from=p.axis==='x'?{x:p.at-.3,z:center(p.start,p.end)}:{x:center(p.start,p.end),z:p.at-.3};
  const to=p.axis==='x'?{x:p.at+.3,z:center(p.start,p.end)}:{x:center(p.start,p.end),z:p.at+.3};
  if(p.minChapter<=shell.chapter&&isSegmentBlocked(shell,from,to))errors.push('blocked open portal '+p.id);
 }
 for(const s of shell.stairs){
  if(Math.abs(s.topY-s.bottomY-s.rise)>EPS||s.steps.length<20)errors.push('impossible staircase '+s.id);
 }
 for(const c of shell.ceilings){
  if(!(c.x1<c.x2&&c.z1<c.z2&&c.thickness>0&&c.y>shell.y))
   errors.push('invalid ceiling '+c.id);
 }
 for(const f of shell.fixtures)if(!contains(room(f.room),f.x,f.z))errors.push('fixture outside room '+f.id);
 return errors;
}