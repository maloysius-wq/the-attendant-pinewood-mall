/** V184: presentation timing on the existing Attendant's actual decisions. */
export const ATTENDANT_V184=Object.freeze({darkness:.45,height:2.24,eyeRadius:.027,eyeClearance:.042,eyeHaloSize:.19,contactRange:.72,attackImpact:.24,watchAfter:6.2,watchLength:1.15,particles:96});
export const CLIPS_V184=Object.freeze({idle:'Idle_Watchful',walk:'Walk_Nervous',scream:'Scream.lol',run:'Run_Frantic',attack:'Attack_Lunge',wall:'WallSlam_Recover'});
export function patchAttendantSourceV184(source){
 const start=source.indexOf('class Attendant{'),end=source.indexOf('\nclass ',start+20);if(start<0||end<0)throw Error('V184 original Attendant class missing');
 let actor=source.slice(start,end);
 const once=(before,after)=>{const i=actor.indexOf(before);if(i<0||actor.indexOf(before,i+before.length)>=0)throw Error('V184 source anchor missing/ambiguous: '+before);actor=actor.slice(0,i)+after+actor.slice(i+before.length);};
 const contact="if(!GAME.playerHidden&&!elevatorSafe&&Math.hypot(this.root.position.x-playerPos.x,this.root.position.z-playerPos.z)<.72){GAME.die('The Attendant reached you. Pinewood has converted you to store property.');return;}";
 once(contact,"if(this.visualV184?.beforeDecision(dt,playerPos,elevatorSafe))return;\n    if(!GAME.playerHidden&&!elevatorSafe&&Math.hypot(this.root.position.x-playerPos.x,this.root.position.z-playerPos.z)<.72&&(!this.visualV184||this.visualV184.validContact(playerPos))){if(!this.visualV184||this.visualV184.contact(playerPos))GAME.die('The Attendant reached you. Pinewood has converted you to store property.');return;}");
 actor=actor.replaceAll('this.root.lookAt(playerPos.x,0,playerPos.z)','this.root.lookAt(playerPos.x,this.root.position.y,playerPos.z)');
 return source.slice(0,start)+actor+source.slice(end);
}
export function chooseClipV184({phase,state,moved}){if(phase==='scream')return 'scream';if(phase==='attack')return 'attack';if(phase==='watch'||state==='stalk'||state==='stunned'||!moved)return 'idle';return state==='hunt'?'run':'walk';}
