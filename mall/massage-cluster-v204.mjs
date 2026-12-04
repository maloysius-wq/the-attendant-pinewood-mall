/** Plan one real back-to-back 2x2 seating island, no isolated chair fallback.
 * Exact measured model footprints, expanded aisle envelope, doors, authored
 * fixtures, original story sites and route graph all participate. */
import {createRoutePlannerV196} from './gameplay-layout-v70.mjs';
const intersects=(a,b,p=0)=>a.minX<b.maxX+p&&a.maxX>b.minX-p&&a.minZ<b.maxZ+p&&a.maxZ>b.minZ-p;
const contains=(b,p,pad=0)=>p.x>b.minX-pad&&p.x<b.maxX+pad&&p.z>b.minZ-pad&&p.z<b.maxZ+pad;
export function planMassageClusterV204(layout,size,reserved=[]){
 const gap=.40,backGap=.40,halfW=(size.w+gap)/2,halfD=(size.d+backGap)/2;
 const boxW=2*size.w+gap,boxD=2*size.d+backGap,viewDistance=boxD/2+2.1;
 // Prefer a public relaxation pocket along the north/south concourse,
 // not the boarded entrance or the narrow central service approach.
 const sites=[['central_gallery',-4.5,-96],['central_gallery',-4.5,-51],['central_gallery',4.5,-101],['west_gallery',-23.7,-68],['east_gallery',23.8,-90],['west_gallery',-23.5,-98],['east_gallery',23.5,-69]];
 for(const [room,cx,cz]of sites){
  const r=layout.rooms.find(v=>v.id===room);if(!r)continue;
  for(const dz of [0,-1,1,-2,2,-3,3,-4,4])for(const dx of [0,-.5,.5,-1,1,-1.5,1.5])for(const yaw of [0,Math.PI/2]){
   const x=cx+dx,z=cz+dz,c=Math.cos(yaw),s=Math.sin(yaw);
   const toWorld=(u,v)=>({x:x+u*c+v*s,z:z-u*s+v*c});
   const hx=(Math.abs(c)*boxW+Math.abs(s)*boxD)/2,hz=(Math.abs(s)*boxW+Math.abs(c)*boxD)/2;
   const envelope={minX:x-hx,maxX:x+hx,minZ:z-hz,maxZ:z+hz};
   if(envelope.minX<r.x1+.8||envelope.maxX>r.x2-.8||envelope.minZ<r.z1+.8||envelope.maxZ>r.z2-.8)continue;
   if(room==='central_gallery'){
    if(Math.abs(x)<3.2||envelope.minX< -1.35&&envelope.maxX> -1.35||envelope.minX<1.35&&envelope.maxX>1.35)continue;
    const nearX=Math.max(envelope.minX,Math.min(0,envelope.maxX)),nearZ=Math.max(envelope.minZ,Math.min(-71,envelope.maxZ));
    if(Math.hypot(nearX,nearZ+71)<6.7)continue;
   }else if(room==='west_gallery'&&envelope.minX< -18.7&&envelope.maxX> -21.3||room==='east_gallery'&&envelope.minX<21.3&&envelope.maxX>18.7)continue;
   if(layout.colliders.some(b=>intersects(envelope,b,.6))||reserved.some(p=>contains(envelope,p,1.7)))continue;
   if(layout.shell.portals.some(p=>p.type==='doorway'&&intersects(envelope,p.axis==='x'?{minX:p.at-2,maxX:p.at+2,minZ:p.start-1,maxZ:p.end+1}:{minZ:p.at-2,maxZ:p.at+2,minX:p.start-1,maxX:p.end+1})))continue;
   const chairs=[[-halfW,halfD],[halfW,halfD],[-halfW,-halfD],[halfW,-halfD]].map(([u,v],i)=>({...toWorld(u,v),yaw:yaw+(i<2?0:Math.PI),row:i<2?0:1,column:i%2}));
   // Reserve an actual full-width usable approach in front of each row,
   // not just one unobstructed point. Keep long walking lanes outside it.
   const approaches=[1,-1].map(sign=>toWorld(0,sign*viewDistance));
   const samples=[...approaches];
   for(const sign of [1,-1])for(const u of [-halfW,0,halfW])for(const v of [boxD/2+.5,boxD/2+1.1,boxD/2+1.7])samples.push(toWorld(u,sign*v));
   if(samples.some(p=>layout.roomAt(p.x,p.z)!==room||!layout.canStand(p.x,p.z,.42)))continue;
   const added=chairs.map(p=>({minX:p.x-(Math.abs(c)*size.w+Math.abs(s)*size.d)/2,maxX:p.x+(Math.abs(c)*size.w+Math.abs(s)*size.d)/2,minZ:p.z-(Math.abs(s)*size.w+Math.abs(c)*size.d)/2,maxZ:p.z+(Math.abs(s)*size.w+Math.abs(c)*size.d)/2,id:'v204-preview'}));
   layout.colliders.push(...added);
   let pass=false;
   try{const route=createRoutePlannerV196(layout);pass=approaches.every(p=>route(layout.spawn,p).length>0)&&reserved.filter(p=>layout.canStand(p.x,p.z)&&layout.roomAt(p.x,p.z)===room).every(p=>route(layout.spawn,p).length>0)&&route(layout.spawn,{x:17,z:-113}).length>0;}
   finally{layout.colliders.splice(-added.length,added.length);}
   if(pass)return {id:'v204_massage_station',room,center:{x,z},yaw,chairs,approaches,viewDistance,envelope,clearance:.6,backGap,sideGap:gap};
  }
 }
 return null;
}
