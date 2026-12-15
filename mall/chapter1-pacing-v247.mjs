/** Live Chapter 1 threat gates; use the original AI only after both sightings. */
export function secondLookReadyV247({secondLook,breakers,named,now,graceUntil,state}){
 return !secondLook&&breakers>=2&&!!named&&now>=graceUntil&&state!=='stalk';
}
export function huntProtectedV247(phase,now){return !phase.secondLook||now<phase.graceUntil;}
