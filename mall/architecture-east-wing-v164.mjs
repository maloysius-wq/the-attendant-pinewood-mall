/** Stage 6: reversible 1979/1992 connector and employee spine architecture.
 * The actual V67 walls, portals, slabs, gates and original CC0 lamps remain
 * authoritative. All new solids are attached overhead, not walkable geometry.
 */
import {MALL} from './masterplan-v66.mjs';
import {ANNEX_LAMPS_V127B,ANNEX_CABINETS_V127B,ANNEX_SIGNS_V127B} from './annex-corridor-plan-v127b.mjs';
export const EAST_ROOMS_V164=['annex_threshold','east_wing_spine'];
const eps=1e-5;
const defaults=()=>ANNEX_LAMPS_V127B.map(l=>({...l,actualWidth:2.5,actualDepth:2.5}));
const fits=(p,c)=>p.x-p.w/2>=c.x1-eps&&p.x+p.w/2<=c.x2+eps&&p.z-p.d/2>=c.z1-eps&&p.z+p.d/2<=c.z2+eps;
const overlaps=(p,l)=>Math.abs(p.x-l.x)<(p.w+l.actualWidth+.24)/2-eps&&Math.abs(p.z-l.z)<(p.d+l.actualDepth+.24)/2-eps;
const portalOverlap=(p,q)=>{
 if(q.type!=='doorway'||p.y-p.h/2>=q.height+.03)return false;
 const a=q.axis==='x'?p.x:p.z,b=q.axis==='x'?p.z:p.x,w=q.axis==='x'?p.w:p.d,d=q.axis==='x'?p.d:p.w;
 return Math.abs(a-q.at)<w/2+.55&&b+d/2>q.start-eps&&b-d/2<q.end+eps;
};
const roomPortals=(shell,id)=>shell.portals.filter(p=>p.from===id||p.to===id);
const bounds=(r,c)=>({x1:Math.max(r.x1,c.x1),x2:Math.min(r.x2,c.x2),z1:Math.max(r.z1,c.z1),z2:Math.min(r.z2,c.z2)});
function subtractFace(a,b){
 const u1=Math.max(a.a,b.a),u2=Math.min(a.b,b.b),y1=Math.max(a.bottom,b.bottom),y2=Math.min(a.top,b.top);
 if(u2-u1<eps||y2-y1<eps)return [a];
 return [{...a,b:u1},{...a,a:u2},{...a,a:u1,b:u2,top:y1},{...a,a:u1,b:u2,bottom:y2}].filter(f=>f.b-f.a>.01&&f.top-f.bottom>.01);
}
export function architectureEastWingV164(shell,lamps=defaults()){
 if(shell?.level!=='G')throw Error('Actual ground shell required');
 const parts=[],faces=[],ceilings=[],rooms=[],skipped=[],connectors=[];
 for(const id of EAST_ROOMS_V164){
  const r=MALL.rooms.find(r=>r.id===id),plates=shell.ceilings.filter(c=>c.room===id),portals=roomPortals(shell,id);
  if(!plates.length)throw Error('Missing source ceiling '+id);
  const add=(name,mat,x,z,w,h,d,drop=0)=>{
   const c=plates.find(c=>fits({x,z,w,d},c));
   if(!c){skipped.push(name);return false;}
   const top=c.y-c.thickness/2-drop,p={id:id+'_'+name,room:id,plate:c.id,mat,x,y:top-h/2,z,w,h,d};
   if(lamps.some(l=>l.room===id&&overlaps(p,l))||portals.some(q=>portalOverlap(p,q))){skipped.push(p.id);return false;}
   parts.push(p);return true;
  };
  for(const c of plates){
   const b=bounds(r,c);ceilings.push({id:c.id,room:id,...b,underside:c.y-c.thickness/2});
  }
  if(id==='annex_threshold'){
   // Actual x=47 original facade opening is 4.4m; the connector is 4m.
   // Only an overhead movement-joint cover; no artificial doorway.
   add('seam_cover','joint',47,-99,.28,.10,3.96);
   add('seam_reveal_1979','oldMetal',46.78,-99,.055,.045,3.94);
   add('seam_reveal_1992','newMetal',47.22,-99,.055,.045,3.94);
   for(const [i,x] of [32.5,40.0,44.2,49.8,54.1].entries())add('secondary_rib_'+i,x<47?'oldBeam':'newBeam',x,-99,.22,.16,3.58);
   for(const [i,x] of [35.8,51.5].entries()){
    const mat=i===0?'oldMetal':'newMetal';
    if(add('connector_case_'+i,mat,x,-99,1.42,.14,.65)&&add('connector_lens_'+i,i===0?'lens':'deadLens',x,-99,1.27,.025,.53,.14)){
     connectors.push({id:id+'_connector_lens_'+i,x,z:-99,y:3.12,power:i===0?.55:0});
    }
   }
   for(const [i,x] of [38.4,53.2].entries())add('return_grille_'+i,'grille',x,-99,.52,.055,.70);
  }else{
   // The nine-metre service spine has a central 2.5m clear route. The
   // shallow edge service strips are ceiling-attached, never new walls.
   // Segment by actual ceiling and portal bounds, not an invented lintel.
   for(const [i,z] of [-103,-95,-87,-79,-71,-63,-55,-47,-39].entries()){
    add('cross_member_'+i,'newBeam',60.5,z,7.75,.18,.25);
    for(const x of [56.45,64.55])add('edge_service_'+i+'_'+x,'newBeam',x,z,.36,.16,3.8);
   }
   for(const [i,z] of [-99,-91,-83,-75,-67,-59,-51,-43].entries()){
    // Centered return grilles between the alternating genuine fixtures.
    if(add('return_'+i,'grille',60.5,z,.56,.065,.64)){
     for(let j=0;j<6;j++)add('return_slot_'+i+'_'+j,'slot',60.5,z-.25+j*.10,.43,.012,.027,.065);
    }
   }
  }
  // Existing solid masonry only: every face is clipped to an actual room
  // boundary segment, and repeated coplanar pieces are subtracted. Never
  // invent a partition across the open west side or cover real glazing.
  const roles=new Set(['partition','exterior','lintel','staff-partition','staff-header','food-court-return','v164-shell-partition']);
  for(const w of shell.walls){
   if(!roles.has(w.role))continue;
   const axis=w.axis,lo=axis==='x'?r.x1:r.z1,hi=axis==='x'?r.x2:r.z2;
   const dir=Math.abs(w.at-lo)<eps?1:Math.abs(w.at-hi)<eps?-1:0;
   if(!dir)continue;
   const a=Math.max(w.start,axis==='x'?r.z1:r.x1),b=Math.min(w.end,axis==='x'?r.z2:r.x2);
   const bottom=Math.max(0,w.bottom),top=Math.min(3.36,w.top),plane=w.at+dir*(w.thickness/2+.004);
   if(b-a<.05||top-bottom<.05)continue;
   let fresh=[{id:id+'_'+w.id,room:id,wallId:w.id,axis,dir,plane,a,b,bottom,top}];
   for(const old of faces.filter(f=>f.room===id&&f.axis===axis&&f.dir===dir&&Math.abs(f.plane-plane)<eps))fresh=fresh.flatMap(f=>subtractFace(f,old));
   faces.push(...fresh.map((f,i)=>({...f,id:f.id+'_'+i})));
  }
  rooms.push({id,area:(r.x2-r.x1)*(r.z2-r.z1),portalCount:portals.length,underside:3.36});
 }
 return {rooms,parts,faces,ceilings,connectors,skipped,area:rooms.reduce((a,r)=>a+r.area,0),seam:{x:47,z1:-101,z2:-97},sourceFixtures:lamps.length,workingFixtures:lamps.filter(l=>l.power>.1).length,deadFixtures:lamps.filter(l=>l.power===0).length,sourceCabinets:ANNEX_CABINETS_V127B.length,sourceSigns:ANNEX_SIGNS_V127B.length};
}
export function validateEastWingV164(plan,shell,lamps=defaults()){
 const errors=[],ids=new Set();
 for(const p of plan.parts){
  if(ids.has(p.id))errors.push('duplicate '+p.id);ids.add(p.id);
  const c=shell.ceilings.find(c=>c.id===p.plate&&c.room===p.room);
  if(!c||!fits(p,c)||!Number.isFinite(p.x+p.y+p.z+p.w+p.h+p.d)||Math.min(p.w,p.h,p.d)<=0||p.y-p.h/2<3.08-eps||p.y+p.h/2>c.y-c.thickness/2+eps)errors.push('unsupported overhead '+p.id);
  if(lamps.some(l=>l.room===p.room&&overlaps(p,l)))errors.push('original lamp overlap '+p.id);
  if(roomPortals(shell,p.room).some(q=>portalOverlap(p,q)))errors.push('portal intrusion '+p.id);
 }
 for(const f of plan.faces){
  const w=shell.walls.find(w=>w.id===f.wallId);
  if(!w||f.a<w.start-eps||f.b>w.end+eps||f.bottom<w.bottom-eps||f.top>w.top+eps||Math.abs(f.plane-w.at)>w.thickness/2+.0041)errors.push('unsupported face '+f.id);
 }
 for(const l of plan.connectors)if(!plan.parts.some(p=>p.id===l.id&&p.x===l.x&&p.z===l.z))errors.push('unattached connector lamp '+l.id);
 const actualSeam=shell.walls.filter(w=>w.axis==='x'&&w.at===47&&w.role==='exterior');
 if(actualSeam.length!==2||actualSeam.some(w=>w.start<-97&&w.end>-101))errors.push('actual seam opening changed');
 if(plan.area!==747||plan.rooms.length!==2||plan.ceilings.length!==2||plan.sourceFixtures!==8||plan.workingFixtures!==5||plan.deadFixtures!==3||plan.sourceCabinets!==3||plan.sourceSigns!==5||plan.connectors.length!==2||!plan.parts.some(p=>p.id==='annex_threshold_seam_cover'))errors.push('source East Wing inventory changed');
 return errors;
}
