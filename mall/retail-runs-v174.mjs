/** V174 coherent pairs of full-size existing CC0 gondola bays.
 * The same physical plan is consumed by render, walk collision and LOS.
 * Do not fill circulation indiscriminately or invent a fixture model. */
import {MALL} from './masterplan-v66.mjs';
import {FURNISHINGS_V69} from './furnishing-plan-v69.mjs';
import {FALLOWS_SOURCES_V160,anchorBoundsV160} from './fallows-sources-v160.mjs';
import {northstarBoundsV162} from './annex-anchor-plan-v128.mjs';
export const RUN_SOURCE_V174=FALLOWS_SOURCES_V160.find(a=>a.shortName==='gondola');
const [W,H,D]=RUN_SOURCE_V174.size;
const roomLimits={cassette_castle:4,video_planet:4,west_anchor:3,east_original_anchor:3,annex_anchor:4};
export const retailRunBoundsV174=(f,pad=.09)=>({minX:f.x-W/2-pad,maxX:f.x+W/2+pad,minZ:f.z-D/2-pad,maxZ:f.z+D/2+pad});
const box=(f,r)=>({minX:f.x-r,maxX:f.x+r,minZ:f.z-r,maxZ:f.z+r});
const overlaps=(a,b,pad=0)=>a.minX<b.maxX+pad&&a.maxX>b.minX-pad&&a.minZ<b.maxZ+pad&&a.maxZ>b.minZ-pad;
const distance=(x,z,a,b)=>{
 const dx=b.x-a.x,dz=b.z-a.z,m=dx*dx+dz*dz,t=m?Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/m)):0;
 return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
};
function constraints(shell,r){
 const old=[
 ...FURNISHINGS_V69.fixtures.filter(f=>f.room===r.id&&!f.support).map(f=>box(f,f.radius)),
 ...(shell.anchorRetail||[]).filter(f=>f.room===r.id).map(f=>anchorBoundsV160(f)),
 ...(shell.anchorStock||[]).filter(f=>f.room===r.id&&!f.support).map(f=>box(f,f.collisionRadius)),
 ...[...(shell.cassetteCastle?.fixtures||[]),...(shell.videoPlanet?.fixtures||[])].filter(f=>f.room===r.id).map(f=>box(f,f.collisionRadius)),
 ...(shell.annexAnchor?.fixtures||[]).filter(f=>f.room===r.id).map(f=>northstarBoundsV162(f))
 ];
 const doors=shell.portals.filter(p=>p.type==='doorway'&&[p.from,p.to].includes(r.id)).map(p=>p.axis==='x'?{x:p.at,z:(p.start+p.end)/2}:{x:(p.start+p.end)/2,z:p.at});
 const center={x:(r.x1+r.x2)/2,z:(r.z1+r.z2)/2};
 const reserved=[...FURNISHINGS_V69.storyAnchors.filter(p=>p.room===r.id),...(r.id==='cassette_castle'?[{x:-42,z:-77.4}]:r.id==='video_planet'?[{x:35,z:-65},{x:40,z:-70}]:r.id==='annex_anchor'?[{x:75,z:-61.5}]:[])];
 const paths=doors.map(d=>[d,center]);for(const p of reserved)paths.push([center,p]);
 if(r.id==='annex_anchor')paths.push([{x:65,z:-61.5},{x:75,z:-61.5}],[{x:75,z:-61.5},{x:75,z:-48}]);
 return {old,paths,reserved};
}
export function planRetailRunsV174(shell){
 const result=[];
 for(const [id,limit] of Object.entries(roomLimits)){
  const r=MALL.rooms.find(q=>q.id===id),{old,paths,reserved}=constraints(shell,r);
  const occupied=old.slice(),pitch=W+.04,runWidth=2*W+.04;
  let count=0;
  // Aligned transverse display rows, with a full primary aisle held clear.
  // A pair's complete bounding envelope must fit; do not scatter singles.
  for(let z=r.z1+2.2;z<r.z2-1.5&&count<limit;z+=2.5){
   for(let x=r.x1+2.1;x<r.x2-1.5&&count<limit;x+=3.7){
    const b={minX:x-runWidth/2,maxX:x+runWidth/2,minZ:z-D/2,maxZ:z+D/2};
    if(b.minX<r.x1+.6||b.maxX>r.x2-.6||b.minZ<r.z1+.6||b.maxZ>r.z2-.6)continue;
    if(occupied.some(o=>overlaps(b,o,1.05)))continue;
    const corners=[{x:b.minX,z:b.minZ},{x:b.maxX,z:b.minZ},{x:b.minX,z:b.maxZ},{x:b.maxX,z:b.maxZ},{x,z}];
    if(paths.some(([a,c])=>corners.some(p=>distance(p.x,p.z,a,c)<1.25))||reserved.some(p=>overlaps(b,box(p,1.2))))continue;
    const run=id+'_'+count++;
    for(let i=0;i<2;i++)result.push({id:'v174_run_'+run+'_'+i,room:id,run,x:x+(i-.5)*pitch,z,yaw:0,model:RUN_SOURCE_V174.path,sha256:RUN_SOURCE_V174.sha256,targetHeight:H,width:W,depth:D,license:'CC0-1.0'});
    occupied.push(b);
   }
  }
 }
 return result;
}
