/** Stage 9: reconcile the actual V65 opening elevation with the V67 shell.
 * Review-only: never move the keyed access assembly or the cinematic path. */
import {MALL} from './masterplan-v66.mjs';
import {FACADE_V68} from './facade-plan-v68.mjs';
import {CHECKPOINT_V117} from './vestibule-checkpoint-v117.mjs';
import {VESTIBULE_HANDOFF_V112} from './vestibule-handoff-v112.mjs';
import {PARKING_LOT_V84,PARKING_MARKING_COUNTS_V84} from '../opening/parking-layout-v84.mjs';
const E=1e-5;
const part=(id,mat,x1,x2,bottom,top,z1,z2)=>({id,mat,x1,x2,bottom,top,z1,z2});
const meet=(a,b)=>Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1)>E&&Math.min(a.z2,b.z2)-Math.max(a.z1,b.z1)>E&&Math.min(a.top,b.top)-Math.max(a.bottom,b.bottom)>E;
export const EXTERIOR_V164=Object.freeze({frontZ:-22.5,roofY:12.8,annexRoofY:8.5,towerX1:-26,towerX2:5,towerBackZ:-26.5,towerTop:17.31});
export function architectureExteriorV164(shell){
 if(shell?.level!=='G')throw Error('Actual G shell required');
 const a=MALL.footprints.original,n=MALL.footprints.annex,front=[],envelope=[],vestibule=[],faces=[],headers=[],aprons=[];
 const add=(list,...args)=>list.push(part(...args));
 const F=(...args)=>add(front,...args),R=(...args)=>add(envelope,...args),V=(...args)=>add(vestibule,...args);
 // Existing raised tower remains exactly where the sign and gaze target are.
 // Returns and cap close the real exposed rear of the decorative front tower.
 F('tower_back','original',-26,5,12.8,16.90,-26.5,-26.14);
 for(const x of [-26,5])F('tower_return_'+x,'original',x-.18,x+.18,12.8,16.90,-26.14,-23.30);
 F('tower_cap','coping',-26.25,5.25,16.90,17.12,-26.75,-23.25);
 for(const x of [-26,5])F('tower_side_coping_'+x,'coping',x-.24,x+.24,17.12,17.31,-26.75,-23.25);
 // Source V65 broad wall panels: preserve existing entry and notice zone,
 // give only the solid front bays a period pre-cast concrete module rhythm.
 for(const x of [-42,-34,-26.8,-21,-18,-3,21,29,37,44]){
  F('front_pier_'+x,'original',x-.27,x+.27,.12,7.65,-22.06,-21.82);
  F('front_pier_foot_'+x,'base',x-.31,x+.31,.12,.48,-22.06,-21.79);
  F('front_pier_cap_'+x,'coping',x-.31,x+.31,7.48,7.65,-22.06,-21.79);
 }
 // Keep existing 8.55m cornice and facade signs. New upper reveals do
 // not cross the original sign, entrance canopy or keypad/reach region.
 for(const [i,[x1,x2]] of [[-47,-26], [5,47]].entries()){
  F('wing_return_'+i,'original',x1,x2,12.80,13.80,-23.12,-22.96);
  F('wing_return_cap_'+i,'coping',x1,x2,13.80,14.04,-23.22,-22.92);
 }
 // Roof edge parapets sit on existing exterior walls and weather roof.
 // No cap over the raised skylight or missing northern M1 extension.
 const parapet=(id,axis,at,start,end,y)=>{
  if(axis==='x'){
   R(id,'original',at-.19,at+.19,y,y+.48,start,end);
   R(id+'_cap','coping',at-.25,at+.25,y+.48,y+.60,start,end);
  }else{
   R(id,'original',start,end,y,y+.48,at-.19,at+.19);
   R(id+'_cap','coping',start,end,y+.48,y+.60,at-.25,at+.25);
  }
 };
 parapet('west_roof','x',a.x1,a.z1,a.z2,12.8);
 parapet('rear_roof','z',a.z1,a.x1,a.x2,12.8);
 parapet('east_original_roof','x',a.x2,a.z1,a.z2,12.8);
 parapet('annex_east_roof','x',n.x2,n.z1,n.z2,8.5);
 const projection=shell.roofs.find(r=>r.type==='v164-north-annex-roof');
 if(!projection||projection.z2!==n.z1||projection.y!==8.5)throw Error('Missing actual north annex roof extension');
 parapet('annex_rear_west','z',n.z1,n.x1,projection.x1,8.5);
 parapet('annex_rear_east','z',n.z1,projection.x2,n.x2,8.5);
 parapet('annex_projection_north','z',projection.z1,projection.x1,projection.x2,8.5);
 parapet('annex_projection_west','x',projection.x1,projection.z1,projection.z2,8.5);
 parapet('annex_projection_east','x',projection.x2,projection.z1,projection.z2,8.5);
 parapet('annex_front_roof','z',n.z2,n.x1,n.x2,8.5);
 // The exterior source generator removes the full height at both openings.
 // Restore only the missing weather envelope above the true door or roof.
 // Preserve the east gate's exact 2.0 x 2.5m aperture and the expansion route.
 const exit=FACADE_V68.employeeExit;
 const east=shell.walls.filter(w=>w.role==='exterior'&&w.axis==='x'&&w.at===exit.x);
 const seam=shell.walls.filter(w=>w.role==='exterior'&&w.axis==='x'&&w.at===a.x2);
 if(!east.some(w=>Math.abs(w.end-(exit.z-exit.width/2))<E)||!east.some(w=>Math.abs(w.start-(exit.z+exit.width/2))<E)||!seam.some(w=>Math.abs(w.end+101.2)<E)||!seam.some(w=>Math.abs(w.start+96.8)<E))throw Error('Source envelope apertures changed');
 for(const [id,mat] of [['employee_exit_header','annex'],['expansion_weather_header','original']]){
  const w=shell.walls.find(w=>w.id==='v164_'+id);
  if(!w||w.axis!=='x'||w.role!=='lintel'||w.thickness!==.46)throw Error('Missing canonical weather header '+id);
  add(headers,id,mat,w.at-w.thickness/2,w.at+w.thickness/2,w.bottom,w.top,w.start,w.end);
  headers.at(-1).sourceWallId=w.id;
 }
 // A limited, level, review-only paved perimeter. No new walkable floor
 // inside the footprint, no new parking marks or changes to cinematic lot.
 // Its inner edges are the real shell; front edge ends at the sidewalk.
 const edge=a.z2+.15,margin=60,left=a.x1-margin,right=n.x2+margin,back=a.z1-margin;
 for(const [id,x1,x2,z1,z2] of [
  ['west',left,a.x1,back,edge],['original_rear',a.x1,a.x2,back,a.z1],
  ['annex_rear',n.x1,n.x2,back,n.z1],['annex_east',n.x2,right,back,edge],
  ['annex_front',n.x1,n.x2,n.z2,edge]
 ])aprons.push({id,x1,x2,z1,z2,y:-.015});
 // Use actual existing exterior masonry faces, never fill the service,
 // employee exit or expansion openings; do not invent clerestory glazing.
 for(const w of shell.walls.filter(w=>w.role==='exterior'&&!w.id.startsWith('front_original_'))){
  const dir=w.axis==='x'?(w.at===a.x1?-1:1):(w.at===a.z1||w.at===n.z1?-1:1);
  if(w.axis==='x'&&w.at===a.x2)continue; // 1979/1992 seam is interior over most of its length.
  faces.push({id:w.id,axis:w.axis,dir,at:w.at+dir*(w.thickness/2+.005),start:w.start,end:w.end,bottom:w.bottom,top:w.top,annex:w.id.startsWith('annex_')});
 }
 const room=MALL.rooms.find(r=>r.id==='service_vestibule');
 const c=shell.ceilings.find(c=>c.room===room.id);
 if(!c||Math.abs(c.y-c.thickness/2-3.36)>E)throw Error('Original vestibule ceiling moved');
 const cp=CHECKPOINT_V117.approach;
 for(const x of [cp.west+.22,cp.east-.22]){
  V('vestibule_edge_'+x,'interior',x-.055,x+.055,3.27,3.36,cp.startZ+.10,cp.endZ-.10);
 }
 return {front,envelope,vestibule,faces,headers,aprons,ceiling:c,opening:FACADE_V68.service,employeeExit:FACADE_V68.employeeExit,handoff:VESTIBULE_HANDOFF_V112,lot:PARKING_LOT_V84,paint:PARKING_MARKING_COUNTS_V84,
  frontBounds:[a.x1,a.x2],roofY:12.8,towerTop:17.31};
}
export function validateExteriorV164(q,shell){
 const errors=[],ids=new Set();
 const door=part('clear','',11.092,12.908,0,2.294,-22.95,-20.65);
 const access=part('keypad_and_route','',8,17,0,3.4,-22.95,-18.3);
 const publicBank=part('public','',-15.55,-5.45,0,6.9,-22.95,-19.8);
 for(const b of [...q.front,...q.envelope,...q.vestibule]){
  if(ids.has(b.id)||!(b.x2>b.x1&&b.z2>b.z1&&b.top>b.bottom))errors.push('invalid exterior part '+b.id);
  ids.add(b.id);
  if(q.front.includes(b)&&(meet(b,door)||meet(b,access)||meet(b,publicBank)))errors.push('cinematic access obstructed '+b.id);
  if(q.envelope.includes(b)&&b.bottom<8.5)errors.push('parapet intrudes walking route '+b.id);
  if(q.vestibule.includes(b)&&(b.bottom<3.25||b.x1<CHECKPOINT_V117.approach.west||b.x2>CHECKPOINT_V117.approach.east))errors.push('vestibule clearance '+b.id);
 }
 const source=MALL.footprints;
 const flat=(a,b)=>Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1)>E&&Math.min(a.z2,b.z2)-Math.max(a.z1,b.z1)>E;
 for(const [i,a] of q.aprons.entries()){
  if(a.x2<=a.x1||a.z2<=a.z1||a.y>=0||[source.original,source.annex,q.lot.bounds].some(b=>flat(a,b))||q.aprons.slice(i+1).some(b=>flat(a,b)))errors.push('perimeter paving intersects source slab '+a.id);
 }
 const exit=q.headers.find(b=>b.id==='employee_exit_header'),seam=q.headers.find(b=>b.id==='expansion_weather_header');
 if(q.aprons.length!==5||q.headers.length!==2||!exit||exit.bottom!==q.employeeExit.height||exit.top!==8.5||exit.z1!==-43||exit.z2!==-41||!seam||seam.bottom!==8.5||seam.top!==12.8)errors.push('invalid original opening header');
 for(const f of q.faces){
  const w=shell.walls.find(w=>w.id===f.id);
  if(!w||f.start!==w.start||f.end!==w.end||f.top!==w.top||f.bottom!==w.bottom)errors.push('unmeasured exterior face '+f.id);
 }
 if(q.frontBounds.join(',')!=='-47,47'||q.opening.x!==12||q.opening.width!==1.78||q.opening.height!==2.27||q.handoff.x!==12.5||q.handoff.z!==-32.75||q.paint.stalls!==196||q.employeeExit.x!==86)errors.push('source arrival contract changed');
 return errors;
}
