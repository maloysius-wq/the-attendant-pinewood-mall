/** Review-only architectural bay, canonical west walk z=-66..-53.
 * All coordinates in metres; no changes to room or game collision topology.
 * Geometry is authored architecture, not stand-in furniture.
 */
import {GALLERY_COLUMNS_V118} from './gallery-columns-v118.mjs';
export const BAY_V164=Object.freeze({x1:-29,x2:-11,z1:-66,z2:-53,ceiling:5.19,roof:12.8});
export function architectureBayV164(){
 const parts=[],add=(id,kind,mat,x,y,z,w,h,d)=>parts.push({id,kind,mat,x,y,z,w,h,d});
 const b=BAY_V164;
 // Structural cross-girders align to existing inner pier rows. They span
 // from the masonry storefront header to the edge of the gallery soffit.
 for(const z of [-66,-53]){
  add('cross_'+z,'overhead','beam',-20,4.88,z,18,.62,.52);
  add('cross_trim_'+z,'overhead','bronze',-20,4.56,z,18,.035,.47);
  add('atrium_cap_'+z,'overhead','beam',-9,12.48,z,2,.64,.68);
 }
 add('inner_girder','overhead','beam',-13.4,4.88,-59.5,.72,.62,13);
 add('inner_reveal','overhead','bronze',-13.4,4.55,-59.5,.64,.04,13);
 add('atrium_longitudinal','overhead','beam',-9,12.46,-59.5,.86,.68,13);
 // Perimeter bulkheads; underside remains above the wordmark's 4.89m top
 // at the shop wall. A lower fascia at the atrium edge forms a spatial seam.
 add('shop_head','overhead','cream',-28.55,5.08,-59.5,.9,.22,12.45);
 add('edge_bulkhead','overhead','cream',-11.55,4.93,-59.5,1.1,.52,12.45);
 add('edge_shadow','overhead','bronze',-11.02,4.65,-59.5,.09,.05,12.45);
 // Ceiling tiles in two fields (real grid geometry, not a stretched image).
 for(const [label,x1,x2] of [['shop',-28.05,-13.82],['edge',-12.98,-12.12]]){
  const n=Math.ceil((x2-x1)/1.2),w=(x2-x1)/n;
  for(let i=0;i<n;i++)for(let j=0;j<10;j++){
   const x=x1+(i+.5)*w,z=-65.5+(j+.5)*1.2;
   add('tile_'+label+'_'+i+'_'+j,'overhead',(i*11+j*7)%23===0?'tileStain':'tile',x,5.11,z,w-.018,.12,1.182);
  }
  for(let i=0;i<=n;i++)add('grid_'+label+'_'+i,'overhead','grid',x1+i*w,5.035,-59.5,.024,.045,12);
  for(let j=0;j<=10;j++)add('crossgrid_'+label+'_'+j,'overhead','grid',(x1+x2)/2,5.034,-65.5+j*1.2,x2-x1,.045,.024);
 }
 // Integrated ceiling luminaires, light only comes from a visible fixture.
 for(const x of [-24.5,-18.2])for(const z of [-63.1,-57.1]){
  const id='light_'+x+'_'+z;
  add(id+'_case','overhead','bronze',x,5.002,z,.66,.12,1.3);
  add(id+'_lens','overhead',z===-63.1&&x===-18.2?'darkLens':'lens',x,4.932,z,.56,.024,1.18);
 }
 for(const x of [-26.5,-16.6])for(const z of [-61.9,-55.9]){
  add('vent_'+x+'_'+z,'overhead','grid',x,5.004,z,.58,.10,.58);
  for(let i=0;i<6;i++)add('vent_slot_'+x+'_'+z+'_'+i,'overhead','bronze',x,4.948,z-.21+i*.084,.48,.014,.035);
 }
 // Cladding at two original gallery columns; no additional floor footprint.
 for(const c of GALLERY_COLUMNS_V118.filter(c=>c.x===-13.4&&[-66,-53].includes(c.z))){
  add(c.id+'_base_clad','column','stone',c.x,.69,c.z,.70,.95,.70);
  add(c.id+'_shaft_clad','column','cream',c.x,2.8,c.z,.66,3.28,.66);
  add(c.id+'_band','column','bronze',c.x,1.2,c.z,.73,.075,.73);
 }
 // A restrained architectural crown links the original Fallow's fascia
 // into the landlord ceiling. No window, wordmark or doorway is covered.
 add('fallows_crown','overhead','bronze',-28.72,5.03,-59.5,.16,.07,12.4);
 return parts;
}
export function validateArchitectureBayV164(parts=architectureBayV164()){
 const problems=[],ids=new Set();
 for(const p of parts){
  if(ids.has(p.id))problems.push('duplicate '+p.id);ids.add(p.id);
  if(![p.x,p.y,p.z,p.w,p.h,p.d].every(Number.isFinite)||Math.min(p.w,p.h,p.d)<=0)problems.push('invalid '+p.id);
  if(p.kind==='overhead'&&p.y-p.h/2<4.45)problems.push('low overhead '+p.id);
  if(p.kind==='column'){
   const c=GALLERY_COLUMNS_V118.find(c=>p.id.startsWith(c.id));
   if(!c||p.x!==c.x||p.z!==c.z||Math.max(p.w,p.d)>c.footWidth)problems.push('new footprint '+p.id);
  }
  if(p.kind==='overhead'&&p.y+p.h/2>12.8+.001)problems.push('roof penetration '+p.id);
 }
 return problems;
}
