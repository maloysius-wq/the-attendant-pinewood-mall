import {ATTACK_CONTACT_V217,frameV214,LENGTH} from '../review/death-v214/timeline.mjs';
export const DEATH_INTENSITY_V218=1;
export const wrapAngleV218=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function turnV218(initial,target,t,reduced=false){
 const delta=wrapAngleV218(target-initial),u=Math.max(0,Math.min(1,t/ATTACK_CONTACT_V217)),e=u*u*(3-2*u);
 return initial+delta*(reduced?u:e);
}
export function deathFrameV218(t,reduced=false){return frameV214('hybrid',t,1,DEATH_INTENSITY_V218,reduced);}
export function patchDeathSourceV218(source){
 const a='die(reason){if(this.dead||this.won)return;this.dead=true;',b='die(reason){if(this.dead||this.won)return;if(this.deathV218?.begin(reason,()=>{UI.show(\'deathScreen\');}))return;this.dead=true;';
 const i=source.indexOf(a);if(i<0||source.indexOf(a,i+a.length)>=0)throw Error('V218 original death anchor missing or ambiguous');return source.slice(0,i)+b+source.slice(i+a.length);
}
export {ATTACK_CONTACT_V217,LENGTH};
