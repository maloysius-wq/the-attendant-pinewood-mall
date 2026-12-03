import {freightShaftOpeningV172} from './freight-shaft-v172.mjs';
import {northServiceLiftOpeningV187} from './physical-shell-v67.mjs';
/** V164 Stage 7: ground-level staff/service interiors. All real shafts,
 * gates, source furnishings and service suites remain unchanged. */
import {MALL} from './masterplan-v66.mjs';
export const SERVICE_PROFILES_V164=Object.freeze({
 north_service:{name:'1979 maintenance distribution',ceiling:0xb7b1a0,wall:0xb7aa94,base:[.63,.60,.48],beam:0x8a8270,grid:[1.2,1.2],kind:'industrial'},
 freight_lobby:{name:'1979 freight landing',ceiling:0xb6b9ad,wall:0xb2b4a5,base:[.60,.68,.60],beam:0x8a9185,grid:[1.2,1.2],kind:'industrial'},
 security:{name:'CCTV office',ceiling:0xc0c2b5,wall:0xa5b0a8,base:[.60,.72,.69],beam:0x77877f,grid:[.6,1.2],kind:'office'},
 receiving_r12:{name:'1992 receiving and stair landing',ceiling:0xc0c4b8,wall:0xadbdb1,base:[.60,.73,.68],beam:0x89978a,grid:[1.2,1.2],kind:'industrial'},
 training_t04:{name:'1992 training classroom',ceiling:0xd0cbb7,wall:0xc3bba7,base:[.73,.68,.52],beam:0x9b927e,grid:[.6,1.2],kind:'office'},
 break_room:{name:'Staff kitchen and break room',ceiling:0xd0cbbd,wall:0xc9bfaa,base:[.74,.69,.57],beam:0xaaa28b,grid:[.6,.6],kind:'washable'},
 staff_lockers:{name:'Employee changing room',ceiling:0xc4cec3,wall:0xaabfb8,base:[.54,.73,.70],beam:0x829b95,grid:[.6,.6],kind:'washable'},
 east_exit_vestibule:{name:'Employee egress vestibule',ceiling:0xbfc7bc,wall:0xa8b7ae,base:[.55,.67,.62],beam:0x849489,grid:[1.2,.6],kind:'industrial'}
});
const eps=1e-5;
const area=r=>(r.x2-r.x1)*(r.z2-r.z1);
const intersect=(a,b)=>Math.max(0,Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1))*Math.max(0,Math.min(a.z2,b.z2)-Math.max(a.z1,b.z1));
const box2=p=>({x1:p.x-p.w/2,x2:p.x+p.w/2,z1:p.z-p.d/2,z2:p.z+p.d/2});
const shafts=[{room:'freight_lobby',...freightShaftOpeningV172()},{room:'security',...northServiceLiftOpeningV187()},{room:'receiving_r12',x1:49.7,x2:52.3,z1:-114.5,z2:-104}];
const fits=(p,c)=>p.x-p.w/2>=c.x1+.08-eps&&p.x+p.w/2<=c.x2-.08+eps&&p.z-p.d/2>=c.z1+.08-eps&&p.z+p.d/2<=c.z2-.08+eps;
function subtractFace(a,b){
 const u1=Math.max(a.a,b.a),u2=Math.min(a.b,b.b),y1=Math.max(a.bottom,b.bottom),y2=Math.min(a.top,b.top);
 if(u2-u1<eps||y2-y1<eps)return [a];
 return [{...a,b:u1},{...a,a:u2},{...a,a:u1,b:u2,top:y1},{...a,a:u1,b:u2,bottom:y2}].filter(f=>f.b-f.a>.01&&f.top-f.bottom>.01);
}
export function architectureServiceV164(shell,keepouts=[]){
 if(shell?.level!=='G')throw Error('Ground source required');
 const rooms=[],ceilings=[],parts=[],faces=[],lights=[],skipped=[];
 for(const [id,profile] of Object.entries(SERVICE_PROFILES_V164)){
  const r=MALL.rooms.find(r=>r.id===id),plates=shell.ceilings.filter(c=>c.room===id),cells=shell.staffService.filter(c=>c.room===id);
  if(!r||!plates.length)throw Error('Missing service shell '+id);
  const blocked=q=>keepouts.some(k=>k.y2>q.y-q.h/2-.03&&k.y1<q.y+q.h/2+.03&&intersect(box2(q),k)>eps);
  function add(c,name,mat,x,z,w,h,d,drop=0){
   const q={id:id+'_'+name,room:id,plate:c.id,mat,x,z,w,h,d,y:c.y-c.thickness/2-drop-h/2};
   if(!fits(q,c)||blocked(q)||shafts.some(s=>s.room===id&&intersect(box2(q),{x1:s.x1-.25,x2:s.x2+.25,z1:s.z1-.25,z2:s.z2+.25})>eps)||cells.some(s=>Math.abs(x-s.frontX)<w/2+.32&&Math.abs(z-(s.z1+s.z2)/2)<d/2+3.2)){skipped.push(q.id);return false;}
   parts.push(q);return true;
  }
  let lit=0;
  for(const [i,c] of plates.entries()){
   ceilings.push({...c,underside:c.y-c.thickness/2});
   const w=c.x2-c.x1,d=c.z2-c.z1,x=(c.x1+c.x2)/2,z=(c.z1+c.z2)/2;
   // Plate-local ribs, no piece may straddle a source stair/lift aperture.
   if(w>2&&d>2){
    const n=Math.max(1,Math.floor(d/4));
    for(let k=1;k<n;k++)add(c,'rib_'+i+'_'+k,'beam',x,c.z1+k*d/n,w-.44,.16,.22);
    // Edge trim is shallow and remains clear of signage attached to walls.
    if(w>3.2)for(const sx of [c.x1+.60,c.x2-.60])add(c,'strip_'+i+'_'+sx,'beam',sx,z,.20,.12,d-.6);
    // Each usable slab gets one attached supply/return grille.
    const vx=c.x2-.85,vz=c.z1+.85;
    if(add(c,'vent_'+i,'vent',vx,vz,.52,.055,.52))for(let j=0;j<5;j++)add(c,'vent_slot_'+i+'_'+j,'slot',vx,vz-.19+j*.095,.43,.015,.025,.055);
    // Regular ceiling fixtures only on sizeable accessible portions.
    // One measured security fixture replaces the old floating C marker in Stage 10.
    if(w>=3&&d>=3){
     const nx=Math.max(1,Math.floor(w/6)),nz=Math.max(1,Math.floor(d/5));
     for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
      const fx=c.x1+(a+.5)*w/nx,fz=c.z1+(b+.5)*d/nz;
      // Stay outside the existing locked subordinate rooms and shaft edge.
      if(cells.some(s=>fx>s.x1-.8&&fx<s.x2+.8&&fz>s.z1-.8&&fz<s.z2+.8))continue;
      const on=id==='security'?lit<1:lit<2&&((a+b+i)%3!==2);
      const name='lamp_'+i+'_'+a+'_'+b;
      if(add(c,name+'_case','housing',fx,fz,1.30,.10,.58)){
       if(add(c,name+'_lens',on?'lens':'deadLens',fx,fz,1.18,.025,.46,.10)&&on){lights.push({id:id+'_'+name+'_lens',room:id,x:fx,z:fz,y:3.15});lit++;}
      }
     }
    }
   }
  }
  // Wall faces stay on real solid boundary segments; staff-suite shutters,
  // original signs, gate openings and glazing are never covered.
  const roles=new Set(['partition','exterior','lintel','v131-rear-service-partition']);
  for(const w of shell.walls){
   if(!roles.has(w.role))continue;
   const axis=w.axis,lo=axis==='x'?r.x1:r.z1,hi=axis==='x'?r.x2:r.z2,dir=Math.abs(w.at-lo)<eps?1:Math.abs(w.at-hi)<eps?-1:0;
   if(!dir)continue;
   const a=Math.max(w.start,axis==='x'?r.z1:r.x1),b=Math.min(w.end,axis==='x'?r.z2:r.x2),bottom=Math.max(0,w.bottom),top=Math.min(3.36,w.top),plane=w.at+dir*(w.thickness/2+.004);
   if(b-a<.10||top-bottom<.10)continue;
   let fresh=[{id:id+'_'+w.id,room:id,wallId:w.id,axis,dir,plane,a,b,bottom,top}];
   for(const f of faces.filter(f=>f.room===id&&f.axis===axis&&f.dir===dir&&Math.abs(f.plane-plane)<eps))fresh=fresh.flatMap(q=>subtractFace(q,f));
   faces.push(...fresh.map((f,i)=>({...f,id:f.id+'_'+i})));
  }
  rooms.push({id,name:profile.name,area:area(r),ceilingArea:plates.reduce((a,c)=>a+area(c),0),shaftArea:shafts.filter(s=>s.room===id).reduce((a,s)=>a+intersect(r,s),0),sourceCells:cells.length,portalCount:shell.portals.filter(p=>p.from===id||p.to===id).length});
 }
 return {rooms,ceilings,parts,faces,lights,skipped,area:rooms.reduce((a,r)=>a+r.area,0),ceilingArea:rooms.reduce((a,r)=>a+r.ceilingArea,0),shaftArea:rooms.reduce((a,r)=>a+r.shaftArea,0),sourceCells:shell.staffService.length,sourceCabinets:shell.staffFixtures.length};
}
export function validateServiceV164(plan,shell,keepouts=[]){
 const errors=[],ids=new Set();
 for(const p of plan.parts){
  if(ids.has(p.id))errors.push('duplicate '+p.id);ids.add(p.id);
  const c=shell.ceilings.find(c=>c.id===p.plate&&c.room===p.room);
  if(!c||!fits(p,c)||p.y-p.h/2<3.18-eps||p.y+p.h/2>c.y-c.thickness/2+eps)errors.push('invalid overhead '+p.id);
  if(shafts.some(s=>s.room===p.room&&intersect(box2(p),s)>eps))errors.push('shaft intrusion '+p.id);
  if(keepouts.some(k=>k.y2>p.y-p.h/2-.03&&k.y1<p.y+p.h/2+.03&&intersect(box2(p),k)>eps))errors.push('source fixture intersection '+p.id);
 }
 for(const r of plan.rooms)if(Math.abs(r.area-r.ceilingArea-r.shaftArea)>eps)errors.push('source plate area mismatch '+r.id);
 for(const f of plan.faces){const w=shell.walls.find(w=>w.id===f.wallId);if(!w||f.a<w.start-eps||f.b>w.end+eps||f.bottom<w.bottom-eps||f.top>w.top+eps||Math.abs(f.plane-w.at)>w.thickness/2+.0041)errors.push('unsupported wall '+f.id);}
 for(const l of plan.lights)if(!plan.parts.some(p=>p.id===l.id&&p.mat==='lens'))errors.push('floating light '+l.id);
 if(plan.rooms.length!==8||plan.area!==1594||Math.abs(plan.shaftArea-shafts.reduce((sum,s)=>sum+intersect(MALL.rooms.find(r=>r.id===s.room),s),0))>.001||plan.sourceCells!==5||plan.sourceCabinets!==5)errors.push('source room inventory changed');
 return errors;
}
