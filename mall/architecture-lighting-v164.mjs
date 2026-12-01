/** Stage 10: source-local weathering and reversible circuit review.
 * Actual breaker multipliers are imported; no new canonical circuit. */
import {MALL} from './masterplan-v66.mjs';
import {circuitLevelV138,CIRCUIT_LABELS_V138} from './chapter1-circuit-lights-v138.js';
export const REVIEW_CIRCUITS_V164=Object.freeze(Object.keys(CIRCUIT_LABELS_V138));
export const RETIRED_MARKERS_V164=Object.freeze([
 {id:'west_retail_B',x:-28,y:3.4,z:-80,circuit:'B'},
 {id:'freight_C',x:32,y:3.1,z:-105,circuit:'C'},
 {id:'basement_marker',x:-12,y:-1.1,z:-95},
 {id:'overlook_marker',x:7,y:7.8,z:-98},
 {id:'admin_marker',x:74,y:7.9,z:-102}
]);
export const REVIEW_POWER_V164=Object.freeze({initial:[],A:['A'],AB:['A','B'],restored:['A','B','C']});
export function reviewPowerV164(mode){
 if(!Object.hasOwn(REVIEW_POWER_V164,mode))throw Error('Unknown review circuit state');
 return circuitFactorsV164(REVIEW_POWER_V164[mode]);
}
export function circuitFactorsV164(active){
 const ids=new Set(active);
 for(const id of ids)if(!REVIEW_CIRCUITS_V164.includes(id))throw Error('Unknown V164 circuit '+id);
 return Object.fromEntries(REVIEW_CIRCUITS_V164.map(id=>[id,{active:ids.has(id),light:circuitLevelV138(ids.has(id))/circuitLevelV138(true),lens:ids.has(id)?1:.16}]));
}
const r=id=>{const room=MALL.rooms.find(q=>q.id===id);if(!room)throw Error('Missing source wear region '+id);return room;};
const spot=(id,room,kind,fx,fz,rx,rz)=>{
 const q=r(room),level=MALL.levels.find(l=>l.id===q.level);
 return {id,room,kind,level:q.level,x:q.x1+(q.x2-q.x1)*fx,z:q.z1+(q.z2-q.z1)*fz,rx,rz,y:level.y,
 bounds:{x1:q.x1,x2:q.x2,z1:q.z1,z2:q.z2}};
};
// Target real construction transitions, roof perimeter and wet-use rooms.
// Not a narrative assertion about the cause of a specific event.
export function weatherRegionsV164(){
 return [
  spot('west_roof_edge','west_gallery','leak',.84,.25,2.6,3.2),
  spot('west_rear_runoff','west_gallery','leak',.04,.86,1.8,4.4),
  spot('east_roof_edge','east_gallery','leak',.08,.65,2.4,3.5),
  spot('fountain_perimeter','central_gallery','traffic',.5,.60,7.0,7.0),
  spot('record_threshold','cassette_castle','traffic',.95,.48,2.6,3.0),
  spot('arcade_old_carpet','sunburst_arcade','traffic',.82,.60,3.5,4.4),
  spot('food_service_water','food_court','leak',.83,.78,3.1,3.7),
  spot('seam_runoff','annex_threshold','leak',(47-29)/27,.5,2.1,1.8),
  spot('spine_north','east_wing_spine','leak',.84,.16,2.5,4.0),
  spot('spine_south','east_wing_spine','traffic',.5,.85,2.0,4.8),
  spot('receiving_masonry','receiving_r12','leak',.88,.63,2.1,2.7),
  spot('kitchen_wash','break_room','leak',.88,.73,2.4,2.4),
  spot('vestibule_footfall','service_vestibule','traffic',.48,.72,1.6,4.4),
  spot('basement_spine_runoff','b1_spine','leak',.13,.16,2.4,4.0),
  spot('basement_cross_traffic','b1_cross','traffic',.50,.50,5.0,2.5),
  spot('sump_minerals','sump_pit','leak',.83,.72,3.1,3.3),
  spot('payroll_perimeter','payroll_office','leak',.85,.90,2.3,2.8)
 ];
}
export function validateWeatherV164(regions){
 const errs=[],ids=new Set();
 for(const a of regions){const q=r(a.room);if(ids.has(a.id)||!['leak','traffic'].includes(a.kind)||a.x<q.x1||a.x>q.x2||a.z<q.z1||a.z>q.z2||a.rx<=0||a.rz<=0||q.level!==a.level)errs.push('invalid source weather region '+a.id);ids.add(a.id);}
 return errs;
}
// Independent original, source-pinned fixtures retain their on/off identities.
export function independentTuningV164(name,y){
 if(/^v127b_light_issued_by_original_fluorescent_/.test(name))return {gain:1.55,range:12.0};
 if(/^v126_real_mounted_dim_fluorescent_emission_/.test(name))return {gain:1.65,range:15};
 if(/^v164_service_attached_/.test(name))return {gain:1.35,range:11};
 if(/^v164_section_attached_/.test(name))return y<0?{gain:1.35,range:12}:{gain:1.12,range:12};
 return null;
}
