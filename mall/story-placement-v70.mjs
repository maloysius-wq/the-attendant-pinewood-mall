import {panelApproachV177} from './chapter1-wall-panels-v141.mjs';
import {MALL} from './masterplan-v66.mjs';
import {FURNISHINGS_V69} from './furnishing-plan-v69.mjs';

const BY_ID=new Map(MALL.rooms.map(r=>[r.id,r]));
const LAST_SHIFT=new Map(FURNISHINGS_V69.storyAnchors.map(a=>[a.id,a]));
const FIXED={
  1:{
    // V141 map retains standable original-room proximity points; after V70
    // placement the SAME prototype breakers are mounted flush to genuine
    // masonry faces by the V141 controller. See chapter1-wall-panels-v141.mjs.
    'breaker:A':['central_gallery',7,-110.4],
    'breaker:B':['west_gallery',-27.45,-109],
    'breaker:C':['freight_lobby',12.5,-111.55],
    // V137 reuses the original Master Service Key pickup removed with obsolete arcade geometry.
    'Master Service Key':['central_gallery',6,-81],
    'Noise Maker':['west_gallery',-17,-79],
    'Pager Decoy':['east_gallery',16,-72],
    'exit':['freight_lobby',17,-113]
  },
  2:{
    'breaker:D':['relay_d',-36.0,-95],
    'breaker:E':['relay_e',21.0,-69.2],
    'ch2_control_v21:feeder':['feeder_room',-1.0,-101.0],
    'ch2_control_v21:pump':['sump_pit',-29.0,-69.2],
    'Security Keycard':['gavin_niche',30.5,-72.8],
    'GAVIN-TICKET':['gavin_niche',29.9,-74.0],
    'Maintenance Buzzer':['feeder_room',-2.5,-88.5],
    'Service Buzzer':['relay_e',23.2,-79.0],
    'cabinet:b1_cab_spine':['b1_spine',7.0,-86.0],
    'cabinet:b1_cab_west':['feeder_room',-14.9,-85.5],
    'cabinet:b1_cab_east':['relay_e',17.0,-72.5],
    'door':['b1_stair',32,-112.35]
  },
  3:{
    'ch3_console_v22:cctv':['security',36.2,-113.0],
    'ch3_console_v22:route':['security',39.2,-113.0],
    'LUIS-ROUTE':['security',35.5,-103.2],
    'West Security Shutter':['security',29,-105.5],
    'East Security Shutter':['security',37.5,-101],
    'East Wing Fire Door':['annex_threshold',55.0,-99],
    'door':['annex_threshold',55.0,-99]
  },
  4:{
    'ch4_route_map_v23':['receiving_r12',53,-107],
    'ch4_locker_v23':['staff_lockers',74,-80],
    'LS-06':['staff_lockers',72,-81],
    'JO-CLOSING-NOTES':['training_t04',72,-102],
    'PRE-1986-LOG':['receiving_r12',53,-105],
    'ch4_staff_photo_v23':['staff_lockers',75,-84],
    'E-17 Fire Closure':['east_wing_spine',61,-57],
    'R-12 Records Gate':['receiving_r12',53,-111],
    'door':['receiving_r12',53,-111]
  },
  5:{
    'JO-ROSTER-PAGES':['payroll_office',36,-89],
    'PAYROLL-1997':['payroll_office',34.5,-86],
    'TIMECLOCK-1997':['contractor_ledger',75.5,-89],
    'ch5_roster_terminal_v24':['roster_records',50,-89],
    'ch5_sessions_terminal_v24':['pa_control',75,-110],
    'ch5_eli_access_v24':['eli_chase',61,-104],
    'ch5_exit_v24':['pa_control',72,-104],
    'door':['eli_chase',61,-104]
  },
  6:{
    'ch6_exit_v25':['east_exit_vestibule',83,-42]
  }
};
const FALLBACK={
  1:['central_gallery',6,-83],
  2:['b1_spine',10,-92],
  3:['security',38,-106],
  4:['east_wing_spine',60,-74],
  5:['mezz_hall',57,-97],
  6:['pa_control',73,-109]
};

export function storyTargetV70({chapter,type='',id='',label='',controlId='',index=0}={}){
 if(!Number.isInteger(chapter)||chapter<1||chapter>6)throw RangeError('Invalid chapter for story placement');
 if(chapter===1&&type==='breaker'){const p=panelApproachV177(id);if(p)return p;}
 const evidence=LAST_SHIFT.get(label)||LAST_SHIFT.get(id);
 if(evidence)return {room:evidence.room,x:evidence.x,z:evidence.z,canonical:true};
 const keys=[type+':'+(controlId||id),id,label,type];
 const match=keys.map(k=>FIXED[chapter][k]).find(Boolean);
 if(match)return {room:match[0],x:match[1],z:match[2],canonical:true};
 const [room,x,z]=FALLBACK[chapter];
 const r=BY_ID.get(room);
 const column=index%3-1,row=Math.floor(index/3)%3-1;
 return {room,x:Math.max(r.x1+.8,Math.min(r.x2-.8,x+column*1.3)),
  z:Math.max(r.z1+.8,Math.min(r.z2-.8,z+row*1.3)),canonical:false};
}

/** Physical room bounds used by Luis Ortega's four CCTV groups. */
export const CCTV_FEEDS_V70=Object.freeze([
 {id:'CAM 02',label:'WEST JUNCTION',bounds:[-29,-11,-111,-43]},
 {id:'CAM 05',label:'RECEIVING',bounds:[47,56,-115,-101]},
 {id:'CAM 09',label:'NORTH SECURITY HALL',bounds:[29,46,-115,-101]},
 {id:'CAM 12',label:'SECONDARY SECURITY',bounds:[29,56,-101,-97]}
]);
