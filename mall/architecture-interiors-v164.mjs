/** Interior architectural finish and soffit study. All source floors, doors,
 * licensed fixtures, displays and signs remain physically untouched. */
import {MALL} from './masterplan-v66.mjs';
import {ANCHOR_LIGHTS_V122} from './anchor-identity-plan-v122.mjs';
import {CASSETTE_LIGHTS_V124} from './cassette-castle-plan-v124.mjs';
import {VIDEO_PLANET_LIGHTS_V125} from './video-planet-plan-v125.mjs';
import {SUNBURST_LIGHTS_V126} from './sunburst-arcade-plan-v126.mjs';
import {ANNEX_ANCHOR_LIGHTS_V128} from './annex-anchor-plan-v128.mjs';
export const INTERIOR_PROFILES_V164=Object.freeze({
 west_anchor:{name:'Formal department store',tile:[1.2,1.2],ceiling:0xd9ceba,wall:0xbfb09a,trim:0x887050,beam:0xc0a98a,bay:5.0,axis:'z',band:1.1},
 east_original_anchor:{name:'Quiet stone clearance department',tile:[1.2,.6],ceiling:0xc8c9b9,wall:0xb3b4a4,trim:0x73796a,beam:0xa3a694,bay:5.5,axis:'z',band:.92},
 cassette_castle:{name:'Ribbed music-store acoustic ceiling',tile:[.6,1.2],ceiling:0xada391,wall:0x8c8170,trim:0x635842,beam:0x71624f,bay:3.9,axis:'x',band:1.05},
 video_planet:{name:'Blue-gray modular rental store',tile:[.6,1.2],ceiling:0xc1c8c5,wall:0x92a5a7,trim:0x536d79,beam:0x84959a,bay:4.0,axis:'z',band:1.0},
 sunburst_arcade:{name:'Dark acoustic arcade with geometric accents',tile:[.6,.6],ceiling:0x78717d,wall:0x706879,trim:0xa17856,beam:0x51485f,bay:4.2,axis:'x',band:1.12},
 food_court:{name:'Warm tiled dining hall and concession soffit',tile:[1.2,1.2],ceiling:0xd6c3a6,wall:0xc5a687,trim:0x9a7053,beam:0xa78a68,bay:4.0,axis:'z',band:1.05},
 annex_anchor:{name:'1992 high-bay teal and aluminum home store',tile:[1.2,2.4],ceiling:0xd1dbd3,wall:0xaabeb5,trim:0x66877e,beam:0x829a91,bay:5.0,axis:'x',band:1.05}
});
const known=[...ANCHOR_LIGHTS_V122,...CASSETTE_LIGHTS_V124,...VIDEO_PLANET_LIGHTS_V125,...SUNBURST_LIGHTS_V126,...ANNEX_ANCHOR_LIGHTS_V128];
const overlap=(a,b)=>a.x-a.w/2<b.x+b.w/2-.001&&a.x+a.w/2>b.x-b.w/2+.001&&a.z-a.d/2<b.z+b.d/2-.001&&a.z+a.d/2>b.z-b.d/2+.001;
export function architectureInteriorsV164(shell,measuredLights=known.map(l=>({...l,actualWidth:2.6,actualDepth:2.6}))){
 if(shell?.level!=='G')throw Error('Original G shell required');
 const rooms=[],parts=[],faces=[],ceilings=[],lights=[];
 for(const [id,p] of Object.entries(INTERIOR_PROFILES_V164)){
  const r=MALL.rooms.find(r=>r.id===id),plates=shell.ceilings.filter(c=>c.room===id);
  if(!r||!plates.length)throw Error('Missing actual interior ceiling '+id);
  const underside=plates[0].y-plates[0].thickness/2;
  const keepouts=measuredLights.filter(l=>l.room===id).map(l=>({id:l.id,x:l.x,z:l.z,w:l.actualWidth+.24,d:l.actualDepth+.24}));
  const width=r.x2-r.x1,depth=r.z2-r.z1,midX=(r.x1+r.x2)/2,midZ=(r.z1+r.z2)/2;
  const start=parts.length,skipped=[];
  const add=(name,mat,x,y,z,w,h,d,kind='overhead')=>{
   const q={id:id+'_'+name,room:id,mat,x,y,z,w,h,d,kind};
   if(keepouts.some(l=>overlap(q,l))){skipped.push(q.id);return false;}
   if(!plates.some(c=>q.x-q.w/2>=c.x1-.001&&q.x+q.w/2<=c.x2+.001&&q.z-q.d/2>=c.z1-.001&&q.z+q.d/2<=c.z2+.001)){skipped.push(q.id);return false;}
   parts.push(q);return true;
  };
  // Perimeter soffits attach to the original ceiling and wall, not fake
  // lower ceilings. Use one coherent slab; existing licensed lights stay.
  const side=.50,height=.30;
  add('edge_w','beam',r.x1+side/2,underside-height/2,midZ,side,height,depth);
  add('edge_e','beam',r.x2-side/2,underside-height/2,midZ,side,height,depth);
  add('edge_n','beam',midX,underside-height/2,r.z1+side/2,width-2*side,height,side);
  add('edge_s','beam',midX,underside-height/2,r.z2-side/2,width-2*side,height,side);
  // Interior secondary ribs are intentionally shallower than the gallery
  // main structure; skip any bay that would cross a measured lamp.
  const along=p.axis==='x'?width:depth,n=Math.ceil(along/p.bay);
  for(let i=1;i<n;i++){
   const x=p.axis==='x'?r.x1+i*width/n:midX,z=p.axis==='z'?r.z1+i*depth/n:midZ;
   const w=p.axis==='x'?.32:width-2*side,d=p.axis==='x'?depth-2*side:.32;
   add('rib_'+i,'beam',x,underside-.135,z,w,.27,d);
  }
  // Short anchored entrance soffit on inside of existing actual lintel.
  const front=shell.storefronts.find(f=>f.room===id);
  const z=(front.doorStart+front.doorEnd)/2;
  const x=front.at-front.facing*.92;
  add('entry_soffit','beam',x,underside-.28,z,1.14,.56,front.entryWidth+.56);
  // Vent grille assemblies sit flush beneath the source slab. Keepouts
  // include actual fitted fixtures and are verified again in the renderer.
  for(const [i,[x,z]] of [[r.x1+2.2,r.z1+2.2],[r.x2-2.2,r.z2-2.2]].entries()){
   if(add('vent_'+i,'trim',x,underside-.055,z,.52,.11,.66)){
    for(let j=0;j<6;j++)add('vent_slot_'+i+'_'+j,'slot',x,underside-.116,z-.25+j*.10,.42,.012,.025);
   }
  }
  // The food court has only kiosk lighting in the source. Add two low
  // intensity, actual ceiling-mounted public dining luminaires.
  if(id==='food_court')for(const [i,z] of [-84.1,-92.8].entries()){
   const x=35.5;
   if(add('dining_case_'+i,'trim',x,underside-.09,z,.74,.18,1.45)){
    add('dining_lens_'+i,'lens',x,underside-.192,z,.62,.025,1.32);
    lights.push({id:id+'_dining_lens_'+i,room:id,x,y:underside-.27,z});
   }
  }
  for(const c of plates)ceilings.push({id:c.id,room:id,underside,tile:p.tile});
  // Only room-facing solid masonry. No window, gate, shutter, counter,
  // signage or portal apertures become opaque. Finish plane is millimetres
  // off its source face; preserve all signs and wall-mounted artwork.
  const roles=new Set(['partition','exterior','storefront-pier','storefront-spandrel','food-court-pier','food-court-header','food-court-return']);
  for(const w of shell.walls){
   if(!roles.has(w.role))continue;
   const axis=w.axis,lo=axis==='x'?r.x1:r.z1,hi=axis==='x'?r.x2:r.z2;
   const dir=Math.abs(w.at-lo)<1e-5?1:Math.abs(w.at-hi)<1e-5?-1:0;
   if(!dir)continue;
   const a=Math.max(w.start,axis==='x'?r.z1:r.x1),b=Math.min(w.end,axis==='x'?r.z2:r.x2);
   const bottom=Math.max(0,w.bottom),top=Math.min(underside,w.top);
   if(b-a<.12||top-bottom<.15)continue;
   faces.push({id:id+'_'+w.id,room:id,wallId:w.id,axis,plane:w.at+dir*(w.thickness/2+.006),dir,a,b,bottom,top});
  }
  rooms.push({id,name:p.name,area:width*depth,underside,parts:parts.length-start,sourceFixtures:keepouts.length,skipped,threshold:{x:front.at,z,side:-front.facing,width:front.entryWidth}});
 }
 return {rooms,parts,faces,ceilings,lights,area:rooms.reduce((n,r)=>n+r.area,0),sourceFixtures:measuredLights.length};
}
export function validateArchitectureInteriorsV164(plan,shell,measuredLights=known.map(l=>({...l,actualWidth:2.6,actualDepth:2.6}))){
 const errors=[],ids=new Set();
 for(const p of plan.parts){
  if(ids.has(p.id))errors.push('duplicate '+p.id);ids.add(p.id);
  const r=plan.rooms.find(r=>r.id===p.room);
  if(!r||!Number.isFinite(p.x+p.y+p.z+p.w+p.h+p.d)||Math.min(p.w,p.h,p.d)<=0||p.y-p.h/2<r.underside-.57||p.y+p.h/2>r.underside+.002)errors.push('invalid overhead '+p.id);
  if(measuredLights.some(l=>l.room===p.room&&overlap(p,{...l,w:l.actualWidth+.24,d:l.actualDepth+.24})))errors.push('fixture overlap '+p.id);
  if(!shell.ceilings.some(c=>c.room===p.room&&p.x-p.w/2>=c.x1-.001&&p.x+p.w/2<=c.x2+.001&&p.z-p.d/2>=c.z1-.001&&p.z+p.d/2<=c.z2+.001))errors.push('unsupported ceiling '+p.id);
 }
 for(const f of plan.faces){
  const w=shell.walls.find(w=>w.id===f.wallId);
  if(!w||f.a<w.start-.001||f.b>w.end+.001||f.bottom<w.bottom-.001||f.top>w.top+.001||Math.abs(f.plane-w.at)>w.thickness/2+.0061)errors.push('unsupported face '+f.id);
 }
 for(const l of plan.lights)if(!plan.parts.some(p=>p.id===l.id&&p.mat==='lens'))errors.push('unattached dining light '+l.id);
 if(plan.rooms.length!==7||plan.area!==2461||plan.sourceFixtures!==35||plan.ceilings.length<7)errors.push('source retail inventory changed');
 return errors;
}

/** The original G ceiling and M1 floor can share an underside (V67
 * uses a .19 m structural floor). A thin, attached finish plane on the
 * complete affected ceiling plate prevents coincident underside material
 * competition in the reversible preview. Never move the structural slabs.
 */
export function retailCeilingFinishesV164(ground,mezzanine){
 if(ground?.level!=='G'||mezzanine?.level!=='M1')throw Error('Actual G and M1 shells required');
 const results=[];
 for(const c of ground.ceilings.filter(c=>INTERIOR_PROFILES_V164[c.room])){
  const underside=c.y-c.thickness/2;
  let coincidentArea=0;
  for(const p of mezzanine.floorPlates){
   const bottom=p.y-.19;
   if(Math.abs(bottom-underside)>.001)continue;
   const w=Math.max(0,Math.min(c.x2,p.x2)-Math.max(c.x1,p.x1));
   const d=Math.max(0,Math.min(c.z2,p.z2)-Math.max(c.z1,p.z1));
   coincidentArea+=w*d;
  }
  if(coincidentArea>.01)results.push({id:c.id,room:c.room,x1:c.x1,x2:c.x2,z1:c.z1,z2:c.z2,underside,y:underside-.012,coincidentArea});
 }
 return results;
}
