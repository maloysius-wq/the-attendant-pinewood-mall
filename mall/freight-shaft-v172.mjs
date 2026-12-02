/** Physical hoistway fitted to the existing licensed 2.10 x 1.88m cab floor. */
export const FREIGHT_V172=Object.freeze({x:18.43,z:-113,face:18.5,back:20.6,half:.94,wallHalf:1.16,backWall:20.72,openingHalf:.92,doorHeight:2.8});
export function freightShaftOpeningV172(){
 const p=FREIGHT_V172;return {x1:p.face,x2:p.back,z1:p.z-p.half,z2:p.z+p.half};
}
export function freightShaftWallsV172(level,y){
 if(!['G','B1'].includes(level))return [];
 const p=FREIGHT_V172,h=level==='G'?3.55:4.3;
 const w=(id,axis,at,start,end,bottom=y,top=y+h,role='freight-shaft-wall')=>({id:'v172_'+level+'_'+id,axis,at,start,end,bottom,top,thickness:.24,material:'concrete',role});
 return [...(level==='G'?[w('landing_south_wing','x',p.face,-118,p.z-p.wallHalf),w('landing_north_wing','x',p.face,p.z+p.wallHalf,-110)]:[]),w('west_south','x',p.face,p.z-p.wallHalf,p.z-p.openingHalf),
  w('west_north','x',p.face,p.z+p.openingHalf,p.z+p.wallHalf),
  w('south','z',p.z-p.wallHalf,p.face,p.backWall),
  w('north','z',p.z+p.wallHalf,p.face,p.backWall),
  w('rear','x',p.backWall,p.z-p.wallHalf,p.z+p.wallHalf),
  w('lintel','x',p.face,p.z-p.openingHalf,p.z+p.openingHalf,y+p.doorHeight,y+h,'lintel')];
}
export function freightLandingClosureV172(level,y){
 const p=FREIGHT_V172;
 return {id:'v172_'+level+'_closed_landing',axis:'x',at:p.face,start:p.z-p.openingHalf,end:p.z+p.openingHalf,bottom:y,top:y+p.doorHeight,thickness:.12,material:'steel',role:'gate',closedOutsideChapterOne:true};
}
