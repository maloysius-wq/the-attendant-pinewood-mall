/** Physical fixture inventory and measured footprint reconciliation.
 * Do not create collision from every mesh: floors, wall posters, overhead
 * fixtures, small debris, attached merchandise and door leaves need distinct
 * treatment. Retain the original dynamic door/gate ownership.
 */
import * as THREE from '../vendor/three/build/three.module.js';
import {FURNISHINGS_V69} from './furnishing-plan-v69.mjs';
import {EDITOR_EXTRA_FIXTURES_V1} from './editor-baseline-v1.mjs';
import {MALL} from './masterplan-v66.mjs';
import {publicAmenitiesV163} from './gallery-amenities-v120.mjs';
const rooms=new Map(MALL.rooms.map(r=>[r.id,r]));
const baseline=new Map([...FURNISHINGS_V69.fixtures,...EDITOR_EXTRA_FIXTURES_V1].map(f=>[f.id,f]));
const contains=(a,b,p=.035)=>a.minX<=b.minX+p&&a.maxX>=b.maxX-p&&a.minZ<=b.minZ+p&&a.maxZ>=b.maxZ-p;
const footprint=b=>({minX:b.min.x,maxX:b.max.x,minZ:b.min.z,maxZ:b.max.z});
const finite=b=>[b.minX,b.maxX,b.minZ,b.maxZ].every(Number.isFinite)&&b.maxX>b.minX&&b.maxZ>b.minZ;
const active=(o)=>o&&o.visible;
export function reconcileFixturesV213(layout,building){
 if(!building?.authored)return layout;
 const authored=building.authored,report={level:layout.level,chapter:layout.chapter,measured:[],added:[],expanded:[],excluded:[],missing:[],invalid:[],inventory:[]},ground=layout.y;
 const excluded=(id,reason)=>report.excluded.push({id,reason});
 const inspect=(id,o,kind,plan)=>{
  if(!active(o)){excluded(id,'hidden or retired source');return;}
  if(plan?.support){excluded(id,'supported merchandise');return;}
  o.updateWorldMatrix(true,true);
  const box=new THREE.Box3().setFromObject(o),size=box.getSize(new THREE.Vector3());
  if(box.isEmpty()||![size.x,size.y,size.z].every(Number.isFinite)){report.invalid.push(id);return;}
  if(box.max.y<ground+.12||box.min.y>ground+.22){excluded(id,'not a grounded body-height obstruction on this floor');return;}
  if(size.y<.15||size.x<.12||size.z<.12){excluded(id,'small or planar detail');return;}
  const b=footprint(box);if(!finite(b)){report.invalid.push(id);return;}
  // Real object already represented by authoritative checkout/cabinet/
  // authored or canonical fixture bounds: retain any deliberate clearance
  // expansion; widen only the missing extent of its own footprint.
  const existing=layout.colliders.find(c=>c.id===id);
  report.measured.push({id,bounds:b,existing:existing?.kind??null});
  if(existing){
   if(!contains(existing,b,.035)){
    const previous={minX:existing.minX,maxX:existing.maxX,minZ:existing.minZ,maxZ:existing.maxZ};
    Object.assign(existing,{minX:Math.min(existing.minX,b.minX),maxX:Math.max(existing.maxX,b.maxX),minZ:Math.min(existing.minZ,b.minZ),maxZ:Math.max(existing.maxZ,b.maxZ)});
    report.expanded.push({id,previous,bounds:footprint(box)});
   }
  }else if(layout.colliders.some(c=>contains(c,b,.035))){
   excluded(id,'already covered by another solid footprint');
  }else{
   // Actual visible floor-mounted model. Do not keep it walk-through
   // just because it originated as a decorative extra.
   layout.colliders.push({id,kind,...b});report.added.push({id,bounds:b});
  }
 };
 for(const [id,o]of authored.baseline){
  const plan=baseline.get(id);
  if(id==='atrium_dry_fountain'){if(layout.level==='G')excluded(id,'canonical filled basin covers the centre sculpture');continue;}
  if(!plan||rooms.get(plan.room)?.level!==layout.level)continue;
  inspect(id,o,'measured-baseline-solid-v213',plan);
 }
 for(const [id,{object,item}]of authored.objects){
  if(item.mountSurface==='wall'||/decal/i.test(item.kind||item.type||'')){excluded('authored_'+id,'wall/decal');continue;}
  inspect('authored_'+id,object,'measured-authored-solid-v213');
 }
 // Check that all planned structural and grounded fixture classes have
 // collision ownership, including older source groups outside Builder.
 const shell=layout.shell,expected=[];
 for(const w of [...shell.walls,...shell.gates,...shell.railings]){
  if(['lintel','storefront-spandrel','closed-bay-header','checkpoint-header','food-court-header','staff-header','v129-firebreak-spandrel'].includes(w.role))continue;
  expected.push({id:w.id,category:'wall/gate/railing'});
 }
 for(const [category,items]of [['columns',shell.galleryColumns],['public amenity',publicAmenitiesV163(shell.galleryAmenities)],['anchor retail',shell.anchorRetail],['staff cabinet',shell.staffFixtures],['annex cabinet',shell.annexCorridor?.cabinets],['floor stock',shell.anchorStock?.filter(f=>!f.support)],['cassette retail',shell.cassetteCastle?.fixtures],['video rental',shell.videoPlanet?.fixtures],['arcade',shell.sunburstArcade?.fixtures],['annex retail',shell.annexAnchor?.fixtures],['retail runs',shell.retailRunsV174]]){
  for(const f of items||[])expected.push({id:f.id,category});
 }
 const replacements=new Set(authored.retailCheckoutReplacedV201||[]);
 for(const f of expected){
  const c=layout.colliders.find(c=>c.id===f.id);
  report.inventory.push({...f,covered:!!c,replaced:!c&&replacements.has(f.id)});
  if(!c&&!replacements.has(f.id))report.missing.push(f);
 }
 for(const c of layout.colliders)if(!finite(c))report.invalid.push(c.id);
 layout.collisionAuditV213=report;
 return layout;
}
