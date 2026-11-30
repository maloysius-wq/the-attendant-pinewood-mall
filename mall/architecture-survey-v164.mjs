/** Architecture survey: measures canonical assemblies, never mutates them. */
import {MALL} from './masterplan-v66.mjs';
import {constructPhysicalShell} from './physical-shell-v67.mjs';
import {auditArchitecturalCoverageV114} from './architecture-audit-v114.mjs';
const round=n=>+n.toFixed(4);
const area=r=>(r.x2-r.x1)*(r.z2-r.z1);
const overlap=(a,b)=>Math.max(0,Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1))*Math.max(0,Math.min(a.z2,b.z2)-Math.max(a.z1,b.z1));
const depth=(a,b)=>Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]));
const wallBox=w=>w.axis==='x'?{x1:w.at-w.thickness/2,x2:w.at+w.thickness/2,z1:w.start,z2:w.end}:{x1:w.start,x2:w.end,z1:w.at-w.thickness/2,z2:w.at+w.thickness/2};
export function surveyArchitectureV164(){
 const shells=Object.fromEntries(MALL.levels.map(l=>[l.id,constructPhysicalShell({level:l.id,chapter:1})]));
 const G=shells.G,M=shells.M1;
 const sections=G.ceilings.map(c=>({id:c.id,room:c.room,area:round(area(c)),underside:round(c.y-c.thickness/2),top:round(c.y+c.thickness/2),bounds:[c.x1,c.x2,c.z1,c.z2]}));
 const verticalConflicts=[];
 for(const c of G.ceilings)for(const p of M.floorPlates){
  const a=overlap(c,p),d=depth([c.y-c.thickness/2,c.y+c.thickness/2],[p.y-.19,p.y]);
  if(a>.001&&d>.001)verticalConflicts.push({ceiling:c.id,mezzanineFloor:p.id,area:round(a),overlapDepth:round(d),volume:round(a*d)});
 }
 const coplanarWalls=[];
 for(const [level,s] of Object.entries(shells))for(let i=0;i<s.walls.length;i++)for(let j=i+1;j<s.walls.length;j++){
  const a=s.walls[i],b=s.walls[j];if(a.axis!==b.axis)continue;
  const ar=overlap(wallBox(a),wallBox(b)),h=depth([a.bottom,a.top],[b.bottom,b.top]);
  if(ar>.005&&h>.02)coplanarWalls.push({level,a:a.id,b:b.id,volume:round(ar*h),samePlane:Math.abs(a.at-b.at)<.001});
 }
 const ceilingIntersections=[];
 for(const [level,s] of Object.entries(shells))for(let i=0;i<s.ceilings.length;i++)for(let j=i+1;j<s.ceilings.length;j++){
  const a=s.ceilings[i],b=s.ceilings[j],ar=overlap(a,b),h=depth([a.y-a.thickness/2,a.y+a.thickness/2],[b.y-b.thickness/2,b.y+b.thickness/2]);
  if(ar>.01&&h>.001)ceilingIntersections.push({level,a:a.id,b:b.id,area:round(ar),depth:round(h)});
 }
 return {version:164,units:'metres',diagnosticOnly:true,roomCount:MALL.rooms.length,evidenceIds:MALL.evidence.map(e=>e.id),
  footprints:MALL.footprints,rooms:MALL.rooms.map(r=>({...r,area:round(area(r))})),coverage:auditArchitecturalCoverageV114(),
  levels:Object.values(shells).map(s=>({id:s.level,elevation:s.y,walls:s.walls.length,ceilingPlates:s.ceilings.length,floorPlates:s.floorPlates.length,portals:s.portals.map(p=>({id:p.id,axis:p.axis,at:p.at,start:p.start,end:p.end,height:p.height,type:p.type})),ceilings:s.ceilings,roofs:s.roofs,columns:s.galleryColumns})),
  groundCeilingSections:sections,verticalConflicts,coplanarWalls,ceilingIntersections,
  caveat:'Overlap candidates are geometric measurements, not engineering defects: intentional bearing, coincident finishes, and redundant partitions must be classified by section inspection before editing.'};
}
