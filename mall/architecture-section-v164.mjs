/** V164 Stage 8: measured three-level section. Review only: collision,
 * canonical routes, source floor tops and all actual shaft openings stay.
 * Subtract true solid intersections, not arbitrary hidden room geometry. */
import {MALL} from './masterplan-v66.mjs';
const E=1e-6;
const area=r=>(r.x2-r.x1)*(r.z2-r.z1);
const volume=r=>area(r)*(r.top-r.bottom);
const intersection=(a,b)=>({x1:Math.max(a.x1,b.x1),x2:Math.min(a.x2,b.x2),z1:Math.max(a.z1,b.z1),z2:Math.min(a.z2,b.z2),bottom:Math.max(a.bottom,b.bottom),top:Math.min(a.top,b.top)});
const valid=r=>r.x2-r.x1>E&&r.z2-r.z1>E&&r.top-r.bottom>E;
const overlaps=(a,b)=>valid(intersection(a,b));
function subtract(a,b){
 const q=intersection(a,b);if(!valid(q))return [a];
 return [{...a,x2:q.x1},{...a,x1:q.x2},{...a,x1:q.x1,x2:q.x2,z2:q.z1},{...a,x1:q.x1,x2:q.x2,z1:q.z2},{...a,x1:q.x1,x2:q.x2,z1:q.z1,z2:q.z2,top:q.bottom},{...a,x1:q.x1,x2:q.x2,z1:q.z1,z2:q.z2,bottom:q.top}].filter(valid);
}
const ceilingBox=c=>({...c,bottom:c.y-c.thickness/2,top:c.y+c.thickness/2});
const floorBox=p=>({...p,bottom:p.y-.19,top:p.y});
const wallBox=w=>({...w,x1:w.axis==='x'?w.at-w.thickness/2:w.start,x2:w.axis==='x'?w.at+w.thickness/2:w.end,z1:w.axis==='z'?w.at-w.thickness/2:w.start,z2:w.axis==='z'?w.at+w.thickness/2:w.end});
const bound=(id,mat,x1,x2,bottom,top,z1,z2)=>({id,mat,x1,x2,bottom,top,z1,z2});
export function architectureSectionV164(shells){
 const G=shells.find(s=>s.level==='G'),M=shells.find(s=>s.level==='M1'),B=shells.find(s=>s.level==='B1');
 if(!G||!M||!B)throw Error('All actual levels required');
 const slabs=[],walls=[],parts=[],pairs=[],lights=[],finishes=[],edgeClosures=[],hallFixtures=[];
 const Mboxes=M.floorPlates.map(floorBox);
 for(const c of G.ceilings){
  const box=ceilingBox(c),hits=Mboxes.filter(b=>overlaps(box,b));
  if(!hits.length)continue;
  let pieces=[box];for(const b of hits)pieces=pieces.flatMap(a=>subtract(a,b));
  slabs.push({id:c.id,room:c.room,source:box,pieces,overlapArea:hits.reduce((n,b)=>n+area(intersection(box,b)),0),removedVolume:volume(box)-pieces.reduce((n,b)=>n+volume(b),0)});
 }
 // Shared masonry with identical plane, thickness, and role only.
 // Keep first source volume, subtract overlap from later one; exact union.
 for(const s of shells){
  const retained=[];
  for(const w of s.walls){
   const a=wallBox(w),hits=retained.filter(b=>b.axis===w.axis&&Math.abs(b.at-w.at)<E&&Math.abs(b.thickness-w.thickness)<E&&w.role==='partition'&&b.role==='partition'&&overlaps(a,b));
   let pieces=[a];for(const b of hits)pieces=pieces.flatMap(q=>subtract(q,b));
   if(hits.length){
    pairs.push(...hits.map(b=>({level:s.level,a:b.id,b:w.id,volume:volume(intersection(a,b))})));
    walls.push({level:s.level,id:w.id,source:a,pieces,removedVolume:volume(a)-pieces.reduce((n,b)=>n+volume(b),0)});
   }
   retained.push(...pieces);
  }
 }
 // Atrium upper envelope joins actual gallery slabs to weather roof.
 // East hall crossing remains a real 8m opening at the only admin level.
 const add=(...a)=>parts.push(bound(...a));
 for(const [side,x,z1,z2] of [['west',-11,-111,-43],['eastN',11,-110,-102],['eastS',11,-94,-43]]){
  add('upper_'+side,'upper',x-.10,x+.10,5.37,12.8,z1,z2);
  for(const y of [5.55,8.45,11.95])add('string_'+side+'_'+y,'trim',x-.16,x+.16,y,y+.12,z1,z2);
  const n=Math.ceil((z2-z1)/4.2);
  for(let i=0;i<=n;i++){const z=z1+i*(z2-z1)/n;add('pilaster_'+side+'_'+i,'pier',x-.19,x+.19,5.37,12.8,z-.09,z+.09);}
 }
 add('admin_crossing_header','upper',10.9,11.1,8.40,12.8,-102,-94);
 add('admin_crossing_top_trim','trim',10.83,11.17,8.40,8.54,-102,-94);
 // North/south high end walls hang from the actual roof. Ground-level
 // circulation untouched; no invented upper public floor.
 for(const [id,z] of [['north',-112],['south',-43]])add('atrium_end_'+id,'upper',-11,11,5.37,12.8,z-.10,z+.10);
 // Only the actual M1 hall east of overlook gets a suspended ceiling.
 const hall=M.floorPlates.find(f=>f.id==='mezz_hall_0');
 if(!hall||hall.x1!==-11||hall.x2!==80||hall.z1!==-102||hall.z2!==-94)throw Error('Actual M1 hall changed');
 for(const [a,b,roof] of [[11.15,47,12.8],[47,80,8.5]]){
  add('hall_ceiling_'+a,'hallCeiling',a,b,8.22,8.34,-102,-94);
  const n=Math.ceil((b-a)/4);
  for(let i=0;i<n;i++){const x=a+(i+.5)*(b-a)/n;
   add('hall_rib_'+x,'pier',x-.10,x+.10,8.10,8.22,-101.9,-94.1);
   for(const z of [-101.4,-94.6])add('hanger_'+x+'_'+z,'trim',x-.045,x+.045,8.34,roof,z-.045,z+.045);
  }
  // Fixture centers between hanger/rib rows; each casing is fixed to the
  // underside of the new hall ceiling, not an orphaned point light.
  const count=Math.ceil((b-a)/8);
  for(let i=0;i<count;i++){
   const x=a+(i+.5)*(b-a)/count,z=-98,id='hall_fixture_'+a+'_'+i;
   add(id+'_case','housing',x-.68,x+.68,8.10,8.22,z-.29,z+.29);
   const on=i%3!==2;
   add(id+'_lens',on?'lens':'deadLens',x-.60,x+.60,8.075,8.10,z-.23,z+.23);
   hallFixtures.push({id,x,z,on});if(on)lights.push({id,x,y:8.015,z,power:18,range:12});
  }
 }
 // The four office south walls were omitted by roomWalls' M1 footprint
 // boundary rule. These are actual source floor edges, not new rooms.
 // Add outward-facing enclosure volume only beyond the occupied slab,
 // and preserve all existing walls and doorways. Same for the hall's
 // measured exposed north edge. No new walkable surface or floor cap.
 const edge=(id,x1,x2,z1,z2,bottom=5.4,top=8.4)=>{
  const q=bound('edge_'+id,'adminWall',x1,x2,bottom,top,z1,z2);
  if(M.floorPlates.some(f=>Math.min(q.x2,f.x2)-Math.max(q.x1,f.x1)>E&&Math.min(q.z2,f.z2)-Math.max(q.z1,f.z1)>E))throw Error('M1 edge closure intrudes floor '+id);
  // Source wall intersections are intentional end joints only.
  edgeClosures.push(q);parts.push(q);
 };
 for(const id of ['payroll_office','roster_records','kessler_office','contractor_ledger']){
  const r=MALL.rooms.find(r=>r.id===id&&r.level==='M1');
  if(!r||r.z2!==M.footprints.M1.z2||M.portals.some(p=>p.axis==='z'&&Math.abs(p.at-r.z2)<E&&(p.from===id||p.to===id)))throw Error('M1 outer edge changed '+id);
  const existing=M.walls.some(w=>w.axis==='z'&&Math.abs(w.at-r.z2)<E&&Math.min(w.end,r.x2)-Math.max(w.start,r.x1)>E);
  if(existing)throw Error('M1 wall already exists '+id);
  edge(id,r.x1,r.x2,r.z2,r.z2+.24);
 }
 edge('hall_north',11.15,47,-102.24,-102,5.4,8.34);
 // Source south parapet remains: close only the open area above it,
 // with one short edge closure for the remaining metre before payroll.
 edge('hall_south_above_guard',11.15,29,-94,-93.76,6.65,8.34);
 edge('hall_south_gap',29,30,-94,-93.76,5.4,8.34);
 // Shaft lining is wholly inside the existing G void. Two open approach
 // faces retained (west/south); no floor or lid or B1 walkable wall.
 const shaft=G.verticals.find(v=>v.type==='elevator')?.shaft;
 if(!shaft)throw Error('Actual freight shaft missing');
 const shaftRoof=G.roofs.find(r=>r.type==='original-atrium-roof'&&r.x1<=shaft.x1&&r.x2>=shaft.x2&&r.z1<=shaft.z1&&r.z2>=shaft.z2);
 if(!shaftRoof)throw Error('Freight shaft original roof bearing missing');
 add('freight_north','shaft',shaft.x1,shaft.x2,-.19,shaftRoof.y,shaft.z1,shaft.z1+.18);
 add('freight_east','shaft',shaft.x2-.18,shaft.x2,-.19,shaftRoof.y,shaft.z1+.18,shaft.z2);
 for(const x of [shaft.x1+.42,shaft.x2-.42])add('freight_guide_'+x,'trim',x-.055,x+.055,-.19,shaftRoof.y,shaft.z1+.18,shaft.z1+.29);
 // Handrail posts follow original treads, inside actual shaft aperture.
 const stairs=[...B.stairs.filter(s=>s.bottomLevel==='B1'),...G.stairs.filter(s=>s.bottomLevel==='G')];
 for(const s of stairs)for(const [i,t] of s.steps.entries())if(i%4===0||i===s.steps.length-1)for(const sign of [-1,1]){
  const x=t.x+sign*(s.width/2+.12),z=t.z;
  const first=s.steps[0],last=s.steps.at(-1),railY=s.bottomY+.86+(z-first.z)*s.rise/(last.z-first.z);
  const edge=t.x+sign*s.width/2;
  add('stair_post_'+s.id+'_'+i+'_'+sign,'trim',x-.035,x+.035,t.y-.06,railY,z-.035,z+.035);
  add('stair_bracket_'+s.id+'_'+i+'_'+sign,'trim',Math.min(x,edge)-.035,Math.max(x,edge)+.035,t.y-.10,t.y-.045,z-.07,z+.07);
 }
 // Actual B1/M1 ceilings only, no fixtures over open shafts or overlap
 // voids. One modest mounted luminaire per sufficiently large plate.
 for(const s of [B,M])for(const c of s.ceilings){
  finishes.push({level:s.level,id:c.id,room:c.room,underside:c.y-c.thickness/2});
  if(c.x2-c.x1<3||c.z2-c.z1<3)continue;
  const x=(c.x1+c.x2)/2,z=(c.z1+c.z2)/2,y=c.y-c.thickness/2;
  const on=!(c.room==='eli_chase'||c.room==='flooded_walk');
  // Keep the original central lamp, supplement only the actual long
  // B1 circulation plates; never activate a dead story-room fixture.
  const offsets=[{id:'',x,z}];
  if(s.level==='B1'&&c.room==='b1_spine'&&c.z2-c.z1>=36)
   for(const [i,sign] of [-1,1].entries())offsets.push({id:'circulation_'+i+'_',x,z:z+sign*(c.z2-c.z1)/3});
  if(s.level==='B1'&&c.room==='b1_cross'&&c.x2-c.x1>=36)
   for(const [i,sign] of [-1,1].entries())offsets.push({id:'circulation_'+i+'_',x:x+sign*(c.x2-c.x1)/3,z});
  for(const f of offsets){
   const id=f.id+c.id;
   add('level_case_'+id,'housing',f.x-.66,f.x+.66,y-.13,y,f.z-.28,f.z+.28);
   add('level_lens_'+id,on?'lens':'deadLens',f.x-.59,f.x+.59,y-.155,y-.13,f.z-.22,f.z+.22);
   if(on)lights.push({id,x:f.x,y:y-.21,z:f.z});
  }
 }
 return {slabs,walls,pairs,parts,lights,finishes,stairs,shaft,edgeClosures,hallFixtures,shaftRoofY:shaftRoof.y,overlapArea:slabs.reduce((n,s)=>n+s.overlapArea,0),removedSlabVolume:slabs.reduce((n,s)=>n+s.removedVolume,0),removedWallVolume:walls.reduce((n,s)=>n+s.removedVolume,0)};
}
export function validateSectionV164(p,shells){
 const errors=[],M=shells.find(s=>s.level==='M1'),G=shells.find(s=>s.level==='G');
 if(p.slabs.length!==2||Math.abs(p.overlapArea-387)>.001||Math.abs(p.removedSlabVolume-66.78)>.001||p.pairs.length!==7||p.stairs.length!==2||p.finishes.length!==16)errors.push('actual source section inventory changed');
 for(const s of p.slabs){
  for(const a of s.pieces){if(!valid(a)||M.floorPlates.some(f=>overlaps(a,floorBox(f))))errors.push('remaining slab overlap '+s.id);}
  if(Math.abs(volume(s.source)-s.removedVolume-s.pieces.reduce((n,a)=>n+volume(a),0))>E)errors.push('lost slab volume '+s.id);
 }
 if(p.edgeClosures.length!==7||p.hallFixtures.length!==10||p.shaftRoofY!==12.8)errors.push('missing measured edge/roof/fixture correction');
 for(const e of p.edgeClosures){
  if(M.floorPlates.some(f=>Math.min(e.x2,f.x2)-Math.max(e.x1,f.x1)>E&&Math.min(e.z2,f.z2)-Math.max(e.z1,f.z1)>E))errors.push('edge closure crosses original floor '+e.id);
  if(M.portals.some(q=>q.type==='doorway'&&q.axis==='z'&&q.at>=e.z1-E&&q.at<=e.z2+E&&Math.min(q.end,e.x2)-Math.max(q.start,e.x1)>E))errors.push('edge closure crosses original portal '+e.id);
 }
 const ids=new Set();for(const b of p.parts){
  if(ids.has(b.id)||!valid(b))errors.push('invalid section part '+b.id);ids.add(b.id);
  if(b.id.startsWith('freight_')&&(b.x1<p.shaft.x1||b.x2>p.shaft.x2||b.z1<p.shaft.z1||b.z2>p.shaft.z2))errors.push('shaft outside actual void '+b.id);
  if(b.id.startsWith('hall_fixture_')&&!p.parts.some(c=>c.id.startsWith('hall_ceiling_')&&b.x1>=c.x1-E&&b.x2<=c.x2+E&&b.z1>=c.z1-E&&b.z2<=c.z2+E&&b.top<=c.bottom+E))errors.push('hall fixture lacks ceiling '+b.id);
  if(b.id.startsWith('upper_')&&b.bottom<5.37-E)errors.push('upper enclosure obstructs ground floor');
  if(b.id.startsWith('level_')){
   const c=shells.flatMap(s=>s.ceilings).find(c=>b.id.endsWith(c.id));
   if(!c||b.x1<c.x1||b.x2>c.x2||b.z1<c.z1||b.z2>c.z2||b.top>c.y-c.thickness/2+E)errors.push('unsupported level fixture '+b.id);
  }
 }
 for(const w of p.walls)if(Math.abs(volume(w.source)-w.removedVolume-w.pieces.reduce((n,a)=>n+volume(a),0))>E)errors.push('wall union mismatch '+w.id);
 if(G.verticals.length!==3||MALL.evidence.length!==9||MALL.rooms.length!==41)errors.push('canonical inventory changed');
 return errors;
}
