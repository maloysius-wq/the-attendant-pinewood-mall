/** Review-only raised atrium structure. Coordinates match existing V67 roof
 * opening and V118 actual columns. Keep old roof outline and public routes. */
import {GALLERY_COLUMNS_V118} from './gallery-columns-v118.mjs';
export const ATRIUM_V164=Object.freeze({x1:-8,x2:8,z1:-106,z2:-45,roofY:12.8,ridgeY:16.05,rows:Object.freeze([-105,-92,-79,-66,-53]),fountain:Object.freeze({x:0,z:-71,outer:5.57,inner:4.66,copingTop:.8})});
export const slopeY=x=>ATRIUM_V164.ridgeY-Math.abs(x)*(ATRIUM_V164.ridgeY-12.8)/9;
export function architectureAtriumV164(){
 const a=ATRIUM_V164,parts=[],panels=[],lights=[];
 const box=(id,mat,x,y,z,w,h,d,rz=0)=>parts.push({id,mat,x,y,z,w,h,d,rz});
 const beam=(id,mat,x1,y1,x2,y2,z,h,d)=>{
  box(id,mat,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),h,d,Math.atan2(y2-y1,x2-x1));
 };
 // Every primary truss bears on both existing 12.8m columns. Longitudinal
 // bearing beams connect the actual column heads; end curb bears on slab.
 for(const x of [-9,9]){
  box('bearing_'+x,'concrete',x,12.46,-79,.86,.68,52.55);
  box('curb_'+x,'concrete',Math.sign(x)*8.13,13.045,-75.5,.26,.49,61.12);
 }
 for(const z of a.rows){
  beam('tie_'+z,'steel',-9,12.57,9,12.57,z,.28,.32);
  for(const sign of [-1,1]){
   beam('rafter_'+z+'_'+sign,'steel',sign*9,12.8,0,a.ridgeY,z,.28,.28);
   for(const x of [3,6]){
    beam('vertical_'+z+'_'+sign+'_'+x,'web',sign*x,12.57,sign*x,slopeY(x),z,.12,.12);
   }
   for(const [x,y] of [[0,3],[3,6],[6,9]])
    beam('diagonal_'+z+'_'+sign+'_'+x,'web',sign*y,12.57,sign*x,slopeY(x),z,.12,.12);
  }
  beam('king_'+z,'web',0,12.57,0,a.ridgeY,z,.16,.16);
 }
 // Raised weatherproof glass curb; end-wall bearing across the solid roof.
 for(const z of [a.z1,a.z2]){
  box('end_curb_'+z,'concrete',0,12.96,z,16.3,.32,.28);
  for(const sign of [-1,1])beam('end_rake_'+z+'_'+sign,'frame',sign*8,slopeY(8)+.09,0,a.ridgeY+.09,z,.13,.13);
  for(const x of [-6,-4,-2,0,2,4,6])
   beam('gable_mullion_'+z+'_'+x,'frame',x,13.10,x,slopeY(x)+.08,z,.09,.10);
 }
 const cuts=[a.z1];
 for(const [i,end] of [...a.rows,a.z2].entries()){
  const start=cuts.at(-1),n=Math.ceil((end-start)/2.6);
  for(let j=1;j<=n;j++)cuts.push(start+(end-start)*j/n);
 }
 for(const x of [-8,-6,-4,-2,0,2,4,6,8]){
  box('purlin_'+x,'frame',x,slopeY(x)+.055,-75.5,.105,.115,61.12);
 }
 for(const [i,z] of cuts.entries()){
  for(const sign of [-1,1])beam('glazing_bar_'+i+'_'+sign,'frame',sign*8,slopeY(8)+.10,0,a.ridgeY+.10,z,.075,.075);
 }
 for(let i=0;i<cuts.length-1;i++)for(let x=-8;x<8;x+=2){
  const z=(cuts[i]+cuts[i+1])/2,y1=slopeY(x),y2=slopeY(x+2);
  panels.push({id:'glass_'+i+'_'+x,x:x+1,y:(y1+y2)/2+.13,z,w:Math.hypot(2,y2-y1)-.075,h:.035,d:cuts[i+1]-cuts[i]-.07,rz:Math.atan2(y2-y1,2),weather:(i*13+x+16)%11===0});
 }
 // Pendant housings physically hang from the existing truss bottom chord;
 // none cross the mezzanine hall (z=-102..-94). Downward lights are local.
 for(const z of [-105,-79,-53])for(const x of [-5.8,5.8]){
  const id='pendant_'+x+'_'+z,base=8.5;
  box(id+'_stem','frame',x,(base+.22+12.57)/2,z,.075,12.57-(base+.22),.075);
  box(id+'_cap','bronze',x,base+.22,z,.78,.18,.78);
  box(id+'_body','bronze',x,base+.06,z,.91,.18,.91);
  box(id+'_lens',(z===-105&&x===5.8)?'darkLens':'lens',x,base-.041,z,.72,.035,.72);
  if(!(z===-105&&x===5.8))lights.push({id,x,y:base-.13,z});
 }
 return {parts,panels,lights,section:{eaveY:slopeY(8)+.13,ridgeY:a.ridgeY+.13,opening:[a.x1,a.x2,a.z1,a.z2],trusses:a.rows.length}};
}
export function validateArchitectureAtriumV164(plan=architectureAtriumV164()){
 const issues=[],ids=new Set(),a=ATRIUM_V164;
 for(const p of [...plan.parts,...plan.panels]){
  if(ids.has(p.id))issues.push('duplicate '+p.id);ids.add(p.id);
  if(![p.x,p.y,p.z,p.w,p.h,p.d,p.rz].every(Number.isFinite)||Math.min(p.w,p.h,p.d)<=0)issues.push('invalid '+p.id);
  const minY=p.y-Math.abs(Math.sin(p.rz))*p.w/2-Math.abs(Math.cos(p.rz))*p.h/2;
  if(minY<8.25)issues.push('overhead below safe section '+p.id);
 }
 for(const z of a.rows)for(const x of [-9,9]){
  if(!GALLERY_COLUMNS_V118.some(c=>c.x===x&&c.z===z&&c.topY===a.roofY))issues.push('missing real truss bearing '+x+'/'+z);
 }
 for(const p of plan.panels){
  if(p.x<a.x1||p.x>a.x2||p.z<a.z1||p.z>a.z2||Math.abs(p.y-slopeY(p.x)-.13)>.002)issues.push('glazing outside surveyed roof '+p.id);
 }
 if(a.fountain.outer>5.57||a.fountain.copingTop>.83)issues.push('fountain expands beyond existing visible envelope');
 return issues;
}
