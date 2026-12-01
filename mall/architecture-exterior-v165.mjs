/** Measured V165 architectural components; world metres, never a raster facade. */
export function exteriorPlanV165(source,{stage=false}={}){
 const front=[],sides=[],site=[],frontZ=stage?-22.045:-22.265;
 const box=(list,id,mat,x,y,z,w,h,d)=>list.push({id,mat,x,y,z,w,h,d});
 const F=(id,mat,x1,x2,y1,y2,offset,depth)=>box(front,id,mat,(x1+x2)/2,(y1+y2)/2,frontZ+offset+depth/2,x2-x1,y2-y1,depth);
 // Source doorway, boarding, notices and independent contractor approach stay intact.
 for(const [i,[lo,hi]] of [[-46.8,-27.3],[-26.3,-16.7],[-4.3,7.65],[17.35,46.8]].entries()){
  const n=Math.max(1,Math.round((hi-lo)/7.2)),step=(hi-lo)/n;
  for(const [id,mat,y1,y2,d] of [['brick','brick',.15,2.55,.18],['sill','stone',2.55,2.74,.26],['field','stucco',2.74,6.65,.15],['frieze','green',6.65,7.58,.21],['cornice','stone',7.58,7.82,.34]])F('wing-'+i+'-'+id,mat,lo,hi,y1,y2,.015,d);
  for(let k=0;k<=n;k++){
   const x=lo+.34+k*(hi-lo-.68)/n;
   F('pier-'+i+'-'+k,'brick',x-.29,x+.29,.15,7.58,.22,.46);
   F('pier-foot-'+i+'-'+k,'stone',x-.38,x+.38,.15,.64,.22,.56);
   F('pier-cap-'+i+'-'+k,'stone',x-.38,x+.38,7.28,7.58,.22,.56);
  }
  for(let k=0;k<n;k++){
   const x=lo+(k+.5)*step,l=x-step/2+.8,r=x+step/2-.8;
   F('inset-l-'+i+'-'+k,'trim',l,l+.05,3.04,6.35,.17,.025);
   F('inset-r-'+i+'-'+k,'trim',r-.05,r,3.04,6.35,.17,.025);
   F('inset-t-'+i+'-'+k,'trim',l,r,6.30,6.35,.17,.025);
   F('inset-b-'+i+'-'+k,'trim',l,r,3.04,3.09,.17,.025);
   F('lamp-'+i+'-'+k,'metal',x-.16,x+.16,5.78,6.12,.20,.22);
   F('lens-'+i+'-'+k,k%3===1?'lens':'deadLens',x-.12,x+.12,5.84,6.04,.42,.035);
  }
 }
 for(const [i,x] of [-16.08,-4.92].entries()){
  F('entry-pier-'+i,'brick',x-.40,x+.40,.15,8.0,.20,.65);
  F('entry-foot-'+i,'stone',x-.46,x+.46,.15,.74,.20,.74);
  F('entry-cap-'+i,'stone',x-.46,x+.46,7.65,8.0,.20,.74);
 }
 F('entry-crown','green',-15.66,-5.34,7.05,7.80,.22,.34);
 F('entry-crown-trim','metal',-16.5,-4.5,7.80,8.02,.20,.55);
 F('public-canopy','metal',-15.68,-5.32,6.50,6.76,.70,1.40);
 F('public-soffit','stone',-15.62,-5.38,6.44,6.50,.70,1.34);
 for(const [i,x] of [-14.2,-11.7,-9.3,-6.8].entries())F('downlight-'+i,i===1?'lens':'deadLens',x-.14,x+.14,6.40,6.44,1.38,.22);
 if(stage){
  // Existing cinematic tower: avoid sign and actual clerestory apertures.
  for(const [i,x] of [-25.2,4.2].entries()){
   F('tower-riser-'+i,'brick',x-.45,x+.45,9.35,16.65,.14,.43);
   F('tower-cap-'+i,'stone',x-.54,x+.54,16.43,16.73,.14,.55);
  }
  for(const [i,[lo,hi]] of [[-46.7,-37.5],[-33.9,-26.6],[5.6,29.9],[34,46.7]].entries()){
   F('upper-wing-'+i,'green',lo,hi,9.65,10.5,.14,.18);
   F('upper-trim-'+i,'stone',lo,hi,10.50,10.66,.14,.28);
   F('roof-belt-'+i,'metal',lo,hi,13.30,13.58,.14,.30);
  }
  F('contractor-header','brick',9.15,14.85,3.18,4.18,.04,.13);
  F('contractor-sign','green',9.85,14.15,3.45,3.96,.19,.11);
 }
 // Measured original and annex outside faces, never span a doorway gap.
 for(const f of source.faces){
  if(f.end-f.start<3)continue;
  const lo=f.start+.85,hi=f.end-.85;
  const P=(id,mat,u1,u2,y1,y2,offset,depth)=>{
   const at=f.at+f.dir*(offset+depth/2),u=(u1+u2)/2;
   box(sides,f.id+'-'+id,mat,f.axis==='x'?at:u,(y1+y2)/2,f.axis==='x'?u:at,f.axis==='x'?depth:u2-u1,y2-y1,f.axis==='x'?u2-u1:depth);
  };
  P('base','brick',lo,hi,.15,1.26,.012,.095);P('cap','stone',lo,hi,1.26,1.43,.012,.14);
  P('belt','green',lo,hi,f.top-1.52,f.top-.62,.012,.12);P('coping','metal',lo,hi,f.top-.62,f.top-.43,.012,.19);
  const n=Math.max(1,Math.floor((hi-lo)/8)),step=(hi-lo)/n;
  for(let k=0;k<n;k++){
   const u=lo+(k+.5)*step;
   P('rib-'+k,'stucco',u-.20,u+.20,1.43,f.top-1.55,.11,.17);
   if(k%2===0&&step>4){const v=u+step*.25;
    P('vent-frame-'+k,'metal',v-.82,v+.82,3.55,4.35,.09,.15);
    P('vent-recess-'+k,'dark',v-.73,v+.73,3.63,4.27,.25,.04);
    for(let l=0;l<6;l++)P('vent-blade-'+k+'-'+l,'metal',v-.72,v+.72,3.65+l*.10,3.69+l*.10,.30,.07);
   }
  }
 }
 if(stage)for(const [i,x] of [-23,23].entries())for(const [j,z] of [14.1,32.7,51.3].entries()){
  const id='island-'+i+'-'+j;
  box(site,id+'-curb','stone',x,.095,z,3.1,.20,9.2);
  box(site,id+'-soil','soil',x,.205,z,2.73,.045,8.84);
  box(site,id+'-drain','dark',x,.231,z,.46,.025,8.3);
 }
 return {front,sides,site,frontZ,stage};
}
export function validateExteriorV165(p,source){
 const errors=[],ids=new Set(),overlap=(a,b)=>Math.abs(a.x-b.x)*2<a.w+b.w-1e-6&&Math.abs(a.y-b.y)*2<a.h+b.h-1e-6&&Math.abs(a.z-b.z)*2<a.d+b.d-1e-6;
 const access={x:12.5,y:1.55,z:-20.3,w:9,h:3.1,d:4.5},publicDoors={x:-10.5,y:2.85,z:-21.2,w:9.6,h:5.7,d:2.4},employee={x:87.75,y:1.25,z:-42,w:3.5,h:2.5,d:3.4};
 for(const b of [...p.front,...p.sides,...p.site]){
  if(ids.has(b.id)||![b.x,b.y,b.z,b.w,b.h,b.d].every(Number.isFinite)||Math.min(b.w,b.h,b.d)<=0)errors.push('invalid part '+b.id);ids.add(b.id);
  if(p.front.includes(b)&&(overlap(b,access)||overlap(b,publicDoors)))errors.push('front access '+b.id);
  if(p.sides.includes(b)&&overlap(b,employee))errors.push('employee route '+b.id);
  if(p.site.includes(b)&&!(Math.abs(b.x)-b.w/2>20.5&&Math.abs(b.x)+b.w/2<25.5&&b.z-b.d/2>0&&b.z+b.d/2<57))errors.push('parking gap '+b.id);
 }
 if(source.opening.x!==12||source.opening.width!==1.78||source.paint.stalls!==196)errors.push('source geometry changed');
 return errors;
}
