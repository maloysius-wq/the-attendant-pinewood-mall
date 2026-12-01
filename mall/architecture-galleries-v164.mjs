/** Measured full-length 1979 public gallery finishes, review only.
 * Existing structural plates and all playable geometry remain authoritative.
 * Five inner supports, four shop-side supports per gallery; continuous
 * longitudinal carriers tie the unequal structural grids together.
 */
import {MALL} from './masterplan-v66.mjs';
import {GALLERY_COLUMNS_V118} from './gallery-columns-v118.mjs';
const eps=1e-5;
export const GALLERY_ROOMS_V164=Object.freeze(['west_gallery','east_gallery']);
export function architectureGalleriesV164(shell){
 if(shell?.level!=='G')throw Error('Ground shell required');
 const parts=[],faces=[],lights=[],sections=[];
 const add=(id,room,kind,mat,x,y,z,w,h,d)=>parts.push({id,room,kind,mat,x,y,z,w,h,d});
 const columns=shell.galleryColumns;
 for(const roomId of GALLERY_ROOMS_V164){
  const r=MALL.rooms.find(r=>r.id===roomId),sign=roomId==='west_gallery'?-1:1;
  const cs=columns.filter(c=>c.room===roomId),inner=cs.filter(c=>Math.abs(c.x)===13.4),outer=cs.filter(c=>Math.abs(c.x)===26.4);
  const ceiling=shell.ceilings.find(c=>c.room===roomId);
  const underside=ceiling.y-ceiling.thickness/2;
  const len=r.z2-r.z1,mid=(r.z1+r.z2)/2;
  const A=(id,kind,mat,x,y,z,w,h,d)=>add(roomId+'_'+id,roomId,kind,mat,sign*x,y,z,w,h,d);
  // The two longitudinal carriers sit directly on the existing column heads.
  // Perimeter edge is an architectural bulkhead, not a freestanding wall.
  for(const x of [13.4,26.4]){
   A('carrier_'+x,'overhead','beam',x,4.88,mid,.72,.62,len);
   A('carrier_reveal_'+x,'overhead','bronze',x,4.55,mid,.65,.035,len);
  }
  A('atrium_edge','overhead','cream',11.55,4.93,mid,1.1,.52,len);
  A('atrium_edge_reveal','overhead','bronze',11.04,4.65,mid,.075,.05,len);
  // Shop crown stops short of the sign face. Lower edge is 4.97m.
  A('shop_crown','overhead','cream',28.55,5.08,mid,.90,.22,len);
  A('shop_crown_trim','overhead','bronze',28.74,5.015,mid,.10,.045,len);
  // Cross-girders meet both longitudinal carriers; no new floor supports.
  const rows=inner.map(c=>c.z).sort((a,b)=>a-b);
  for(const z of rows){
   A('girder_'+z,'overhead','beam',19.9,4.88,z,13,.62,.52);
   A('girder_trim_'+z,'overhead','bronze',19.9,4.56,z,12.28,.035,.46);
  }
  // Individual tiles occupy exact fields between carriers and roof edge.
  // Main coffer has slightly recessed cream tile; shop lane lower panel
  // field creates a legible storefront threshold without obscuring fascia.
  const bays=[r.z1,...rows,r.z2];
  for(let i=0;i<bays.length-1;i++){
   const z1=bays[i]+(i===0?.025:.26),z2=bays[i+1]-(i===bays.length-2?.025:.26);
   const zmid=(z1+z2)/2,span=z2-z1,nz=Math.ceil(span/1.2),dz=span/nz;
   for(const [label,x1,x2,y] of [['atrium',12.10,13.04,5.11],['main',13.76,26.04,5.11],['store',26.76,28.10,5.06]]){
    const nx=Math.ceil((x2-x1)/1.2),dx=(x2-x1)/nx;
    for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
     const mat=(a*11+b*7+i*5+(sign>0?3:0))%37===0?'tileStain':label==='store'?'cream':'tile';
     A('tile_'+i+'_'+label+'_'+a+'_'+b,'overhead',mat,x1+(a+.5)*dx,y,z1+(b+.5)*dz,dx-.018,.12,dz-.018);
    }
    for(let a=0;a<=nx;a++)A('grid_'+i+'_'+label+'_'+a,'overhead','grid',x1+a*dx,y-.075,zmid,.023,.040,span);
    for(let b=0;b<=nz;b++)A('crossgrid_'+i+'_'+label+'_'+b,'overhead','grid',(x1+x2)/2,y-.075,z1+b*dz,x2-x1,.04,.023);
   }
   // Each structural bay has two physical double fluorescent housings,
   // some dark in the abandoned mall; deliberately limit real lights.
   const n=span>8?2:1;
   for(let j=0;j<n;j++)for(const x of [17.7,23.5]){
    const z=z1+(j+.5)*span/n,id='lamp_'+i+'_'+j+'_'+x;
    const on=(i+j+(x===17.7?0:1)+(sign>0?1:0))%3!==0;
    A(id+'_case','overhead','bronze',x,4.99,z,.66,.14,1.42);
    A(id+'_lens','overhead',on?'lens':'darkLens',x,4.906,z,.55,.023,1.28);
    // One active point source per bay, near the walk center. Other lenses
    // remain dark rather than pretending to light a large scene.
    if(on&&j===0&&!lights.some(l=>l.room===roomId&&l.bay===i))lights.push({id:roomId+'_'+id,room:roomId,bay:i,x:sign*x,y:4.77,z});
    else if(on)parts.at(-1).mat='darkLens';
   }
   for(const x of [15.3,25.1]){
    A('vent_'+i+'_'+x,'overhead','grid',x,5.005,zmid,.60,.13,.60);
    for(let a=0;a<6;a++)A('vent_slot_'+i+'_'+x+'_'+a,'overhead','bronze',x,4.933,zmid-.21+a*.084,.49,.016,.038);
   }
   sections.push({room:roomId,bay:i,z1:bays[i],z2:bays[i+1],underside,area:18*(bays[i+1]-bays[i])});
  }
  for(const c of [...inner,...outer]){
   A(c.id+'_base_clad','column','stone',Math.abs(c.x),.69,c.z,.70,.95,.70);
   A(c.id+'_shaft_clad','column','cream',Math.abs(c.x),2.80,c.z,.66,3.28,.66);
   A(c.id+'_band','column','bronze',Math.abs(c.x),1.20,c.z,.73,.075,.73);
  }
  // Apply layered finishes only to surveyed masonry faces bounding a gallery.
  // Explicitly exclude glazing, shutters, headers, branded fascia, and lintels.
  // Thin surface finish, not new wall: use existing source face, clipped in
  // both dimensions and restricted to genuinely solid wall roles.
  const wallRoles=new Set(['partition','closed-bay-partition','storefront-pier','v129-firebreak-partition','v131-rear-service-partition','v133-front-service-partition','v135-west-rear-partition','exterior']);
  for(const wall of shell.walls){
   if(!wallRoles.has(wall.role))continue;
   const axis=wall.axis,low=axis==='x'?r.x1:r.z1,high=axis==='x'?r.x2:r.z2;
   const direction=Math.abs(wall.at-low)<eps?1:Math.abs(wall.at-high)<eps?-1:0;
   if(!direction)continue;
   const lo=Math.max(wall.start,axis==='x'?r.z1:r.x1),hi=Math.min(wall.end,axis==='x'?r.z2:r.x2);
   const top=Math.min(wall.top,3.55),bottom=Math.max(wall.bottom,0);
   if(hi-lo<.15||top-bottom<.20)continue;
   // Keep architectural face finish inside actual solid; pier-specific trim
   // stays under the sign and is not a fake opaque window or doorway.
   const plane=wall.at+direction*(wall.thickness/2+.003);
   faces.push({id:roomId+'_'+wall.id,room:roomId,wallId:wall.id,axis,plane,direction,lo,hi,bottom,top,role:wall.role});
  }
 }
 return {parts,faces,lights,sections,area:sections.reduce((n,s)=>n+s.area,0)};
}
export function validateArchitectureGalleriesV164(plan,shell){
 const problems=[],ids=new Set(),rmap=new Map(MALL.rooms.map(r=>[r.id,r]));
 for(const p of plan.parts){
  if(ids.has(p.id))problems.push('duplicate '+p.id);ids.add(p.id);
  if(![p.x,p.y,p.z,p.w,p.h,p.d].every(Number.isFinite)||Math.min(p.w,p.h,p.d)<=0)problems.push('invalid '+p.id);
  const r=rmap.get(p.room);
  if(!r||p.x-p.w/2<r.x1-eps||p.x+p.w/2>r.x2+eps||p.z-p.d/2<r.z1-eps||p.z+p.d/2>r.z2+eps)problems.push('outside source room '+p.id);
  if(p.kind==='overhead'&&(p.y-p.h/2<4.50||p.y+p.h/2>5.192))problems.push('invalid vertical section '+p.id);
  if(p.kind==='column'){
   const c=shell.galleryColumns.find(c=>p.id.includes(c.id));
   if(!c||p.x!==c.x||p.z!==c.z||Math.max(p.w,p.d)>c.footWidth)problems.push('column footprint changed '+p.id);
  }
 }
 for(const f of plan.faces){
  const w=shell.walls.find(w=>w.id===f.wallId);
  if(!w||f.lo<w.start-eps||f.hi>w.end+eps||f.bottom<w.bottom-eps||f.top>w.top+eps||Math.abs(f.plane-w.at)>w.thickness/2+.0031)problems.push('unsupported face '+f.id);
 }
 for(const l of plan.lights){
  const lens=plan.parts.find(p=>p.id===l.id+'_lens');
  if(!lens||lens.mat!=='lens'||lens.x!==l.x||lens.z!==l.z)problems.push('unattached light '+l.id);
 }
 if(plan.sections.length!==12||plan.area!==2430)problems.push('gallery coverage changed');
 if(plan.parts.filter(p=>p.kind==='column').length!==54)problems.push('missing original column cladding');
 return problems;
}
