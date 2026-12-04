/** Depth separation at actual walking slabs. Offset the floor's rasterized
 * depth, not its geometry or physics. This also protects older floor-contact
 * props, including imported double-sided undersides and instanced models.
 * No changes to shared wall materials, lens shaders or story supports. */
export const FLOOR_PROP_GAP_V204=.006;
export function floorHeightV204(plates,x,z){
 const hits=plates.filter(p=>x>=p.x1&&x<=p.x2&&z>=p.z1&&z<=p.z2).map(p=>p.y);
 return hits.length?Math.max(...hits):null;
}
export function biasFloorMaterialV204(material){
 material.polygonOffset=true;material.polygonOffsetFactor=1;material.polygonOffsetUnits=4;return material;
}
export function auditFloorContactsV204(building){
 const floors=[],unbiased=[];
 building.group.traverse(o=>{
  if(!o.isMesh||!o.userData.walkableFloor)return;
  const mats=Array.isArray(o.material)?o.material:[o.material];
  floors.push(o.name);
  if(mats.some(m=>!m.polygonOffset||m.polygonOffsetFactor<1||m.polygonOffsetUnits<4))unbiased.push(o.name);
 });
 if(!floors.length||unbiased.length)throw Error('V204 actual floor shader lost depth separation: '+unbiased.join(','));
 return {floorCount:floors.length,allBiased:true,unbiased,solidGap:FLOOR_PROP_GAP_V204,offsetFactor:1,offsetUnits:4};
}
