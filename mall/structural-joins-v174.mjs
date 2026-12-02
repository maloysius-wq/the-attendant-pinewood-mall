/** V174 shared structural join measurements in real world metres. */
import {MALL} from './masterplan-v66.mjs';
export function stairFloorOpeningV174(stair,sideClearance=.0){
 const first=stair.steps[0],last=stair.steps.at(-1);
 const round=n=>+n.toFixed(6);
 return {x1:round(first.x-first.w/2-sideClearance),x2:round(first.x+first.w/2+sideClearance),
 z1:round(first.z-first.depth/2),z2:round(last.z+last.depth/2)};
}
const E=.00001;
export function galleryWallJoinsV174(shell){
 if(shell.level!=='G')return [];
 const out=[];
 const galleries=MALL.rooms.filter(r=>['west_gallery','east_gallery'].includes(r.id));
 // Only fill above a real solid boundary of a lower service room, never
 // invent masonry across the atrium, glass entries, or the walking plane.
 for(const r of galleries){
  const ceiling=shell.ceilings.find(c=>c.room===r.id);if(!ceiling)continue;
  const top=ceiling.y-ceiling.thickness/2+.025;
  for(const side of [{axis:'x',at:r.x1,a:r.z1,b:r.z2},{axis:'x',at:r.x2,a:r.z1,b:r.z2},{axis:'z',at:r.z1,a:r.x1,b:r.x2},{axis:'z',at:r.z2,a:r.x1,b:r.x2}]){
   const touching=shell.walls.filter(w=>w.axis===side.axis&&Math.abs(w.at-side.at)<E&&w.end>side.a+E&&w.start<side.b-E);
   const cuts=[...new Set([side.a,side.b,...touching.flatMap(w=>[Math.max(side.a,w.start),Math.min(side.b,w.end)])])].sort((a,b)=>a-b);
   for(let i=1;i<cuts.length;i++){
    const start=cuts[i-1],end=cuts[i],mid=(start+end)/2;
    const hits=touching.filter(w=>w.start<=mid&&w.end>=mid);
    // A wall or genuine portal lintel must already support the infill.
    const supporting=hits.filter(w=>w.top>=2.5&&w.top<top-E&&w.role!=='railing').sort((a,b)=>b.top-a.top)[0];
    if(!supporting||hits.some(w=>w.top>=top-E))continue;
    if(shell.portals.some(p=>p.type==='doorway'&&p.axis===side.axis&&Math.abs(p.at-side.at)<E&&p.start<mid&&p.end>mid&&p.height>supporting.top+E))continue;
    if(out.some(w=>w.axis===side.axis&&Math.abs(w.at-side.at)<E&&Math.min(w.end,end)-Math.max(w.start,start)>E))continue;
    out.push({id:'v174_gallery_join_'+r.id+'_'+side.axis+'_'+side.at+'_'+i,axis:side.axis,at:side.at,start,end,bottom:supporting.top-.01,top,thickness:supporting.thickness,material:'concrete',role:'lintel'});
   }
  }
 }
 return out;
}
export function stairJoinAuditV174(shells){
 const findings=[];
 for(const s of shells.flatMap(q=>q.stairs).filter((s,i,a)=>a.findIndex(t=>t.id===s.id)===i)){
  const upper=shells.find(q=>q.level===s.topLevel),last=s.steps.at(-1),edge=last.z+last.depth/2;
  const landing=upper.floorPlates.find(p=>p.x1<=last.x-last.w/2+E&&p.x2>=last.x+last.w/2-E&&Math.abs(p.z1-edge)<E&&Math.abs(p.y-last.y)<E);
  const contiguous=s.steps.every((t,i)=>!i||Math.abs(t.z-t.depth/2-(s.steps[i-1].z+s.steps[i-1].depth/2))<E);
  findings.push({id:s.id,level:s.topLevel,edge:+edge.toFixed(6),landing:landing?.id??null,continuousTreads:contiguous,verticalGap:landing?landing.y-last.y:null});
 }
 return findings;
}
