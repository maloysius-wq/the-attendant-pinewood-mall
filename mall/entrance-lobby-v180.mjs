/** V180: original public main entrance, not contractor access. All metres. */
import {FACADE_V68} from './facade-plan-v68.mjs';
import {BENCH_ASSET_V120,BIN_ASSET_V163,PLANTER_ASSET_V163,publicAmenityBoundsV163,publicAmenitiesV163} from './gallery-amenities-v120.mjs';
const b=FACADE_V68.boarded;
export const ENTRY_V180=Object.freeze({x:b.x,x1:b.x-b.width/2,x2:b.x+b.width/2,frontZ:FACADE_V68.originalFrontZ,innerZ:-28.2,openingX1:-12.8,openingX2:-8.2,height:3.36});
const e=ENTRY_V180;
const wall=(id,axis,at,start,end,bottom,top,thickness,role)=>({id:'v180_'+id,axis,at,start,end,bottom,top,thickness,material:role==='v180-entry-glass'?'glass':'concrete',role});
export function entranceWallsV180(){return [
 wall('boarded_outer_door_bank','z',e.frontZ,e.x1,e.x2,0,b.height,.46,'v180-entry-boarded'),
 wall('outer_transom_structure','z',e.frontZ,e.x1,e.x2,b.height,12.8,.46,'lintel'),
 wall('vestibule_west','x',e.x1,e.innerZ,e.frontZ-.23,0,3.55,.24,'partition'),
 wall('vestibule_east','x',e.x2,e.innerZ,e.frontZ-.23,0,3.55,.24,'partition'),
 wall('inner_west_glazing','z',e.innerZ,e.x1,e.openingX1,0,2.65,.10,'v180-entry-glass'),
 wall('inner_east_glazing','z',e.innerZ,e.openingX2,e.x2,0,2.65,.10,'v180-entry-glass'),
 wall('inner_header','z',e.innerZ,e.x1,e.x2,2.65,3.55,.24,'lintel')
];}
const amenity=(id,x,z,yaw,asset)=>({id:'v180_'+id,room:'boarded_lobby',x,z,yaw,baseY:0,model:asset.path,sourceSize:asset.size,height:asset.size[1],collisionRadius:Math.hypot(asset.size[0],asset.size[2])/2+.10,station:'public_entry',period:'1989-common-gallery-refit'});
export const LOBBY_V180=Object.freeze({
 machines:[
 {id:'v180_cola',kind:'soda',condition:'dirty',x:-16.20,z:-30.5,w:1.02,h:1.90,d:.82,yaw:Math.PI/2,label:'COLD COLA',color:0x733c36},
 {id:'v180_snacks',kind:'snacks',condition:'broken',x:-16.20,z:-32.0,w:1.12,h:1.86,d:.82,yaw:Math.PI/2,label:'SNACKS',color:0x414d49},
 {id:'v180_fruit',kind:'soda',condition:'rusted',x:-16.20,z:-33.55,w:1.04,h:1.88,d:.82,yaw:Math.PI/2,label:'FRUIT DRINKS',color:0x8a7950},
 {id:'v180_water',kind:'soda',condition:'dirty',x:6.20,z:-29.6,w:1.02,h:1.92,d:.82,yaw:-Math.PI/2,label:'COLD WATER',color:0x3c6268}],
 amenities:{benches:[amenity('bench_north',4.5,-36.2,-Math.PI/2,BENCH_ASSET_V120),amenity('bench_south',4.5,-32.9,-Math.PI/2,BENCH_ASSET_V120)],bins:[amenity('litter',5.9,-34.55,0,BIN_ASSET_V163)],planters:[amenity('dead_planter',4.5,-34.55,Math.PI/2,PLANTER_ASSET_V163)],directories:[{id:'v180_public_directory',room:'boarded_lobby',x:-7.8,z:-36.5,baseY:0,facing:'south',yaw:0,height:2.25,width:1.18,depth:.58,sourceSize:[1.36,2.315,.8],collisionRadius:.89,title:'PINEWOOD MALL'}],wayfinding:[]},
 info:{id:'v180_information_counter',x:-14.3,z:-39.5,w:2.6,h:1.12,d:.9,yaw:0},
 route:[{x:-2,z:-44},{x:-2,z:-38},{x:-10.5,z:-30},{x:-10.5,z:-26},{x:-10.5,z:-24}]
});
export function lobbyBoundsV180(f){const c=Math.abs(Math.cos(f.yaw||0)),s=Math.abs(Math.sin(f.yaw||0)),x=(f.w*c+f.d*s)/2+.04,z=(f.w*s+f.d*c)/2+.04;return {minX:f.x-x,maxX:f.x+x,minZ:f.z-z,maxZ:f.z+z};}
export function lobbyCollidersV180(plan=LOBBY_V180){return [...plan.machines,plan.info].map(f=>({...lobbyBoundsV180(f),id:f.id,kind:'v180-lobby-fixture'})).concat(publicAmenitiesV163(plan.amenities).map(f=>({...publicAmenityBoundsV163(f),id:f.id,kind:'v180-lobby-amenity'})));}
export function lobbySegmentBlockedV180(plan,a,b){return lobbyCollidersV180(plan).some(q=>{let lo=0,hi=1;for(const [p,d,min,max]of [[a.x,b.x-a.x,q.minX,q.maxX],[a.z,b.z-a.z,q.minZ,q.maxZ]]){if(Math.abs(d)<1e-9){if(p<=min||p>=max)return false;continue;}const x=(min-p)/d,y=(max-p)/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));if(lo>=hi)return false;}return lo<hi;});}
export function validateLobbyV180(plan=LOBBY_V180){const errors=[],c=lobbyCollidersV180(plan);for(const q of c){if(q.minX<=-16.88||q.maxX>=6.88||q.minZ<=-42.88||q.maxZ>=-22.73)errors.push('Lobby fixture outside room '+q.id);if(q.minX<e.x2+.12&&q.maxX>e.x1-.12&&q.maxZ>e.innerZ-.12)errors.push('Fixture in actual vestibule '+q.id);}for(let i=0;i<c.length;i++)for(const q of c.slice(i+1)){const a=c[i];if(a.minX<q.maxX&&a.maxX>q.minX&&a.minZ<q.maxZ&&a.maxZ>q.minZ)errors.push('Overlapping fixtures '+a.id+'/'+q.id);}for(let i=1;i<plan.route.length;i++)if(lobbySegmentBlockedV180(plan,plan.route[i-1],plan.route[i]))errors.push('Public path obstructed');return errors;}
