// Pure clocks used by the review and deterministic desktop verification.
function seeded(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export function createSightings(openings,{seed=221}={}){
 if(openings.length<2)throw Error('Sightings need distinct openings');
 const random=seeded(seed),events=[];let end=0,bag=[],previous=null;
 function refill(){bag=openings.slice();for(let i=bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}if(bag[0].id===previous)[bag[0],bag[1]]=[bag[1],bag[0]];}
 function through(t){while(end<=t){if(!bag.length)refill();const o=bag.shift(),at=end+7+random()*10,duration=1.65+random()*3.05;end=at+duration;previous=o.id;events.push({id:o.id,eye:o.eye.slice(),at,end,blink:duration>2.8?at+1.35+random()*.5:null});}return events.map(e=>({...e,eye:e.eye.slice()}));}
 function at(t){through(t);const e=events.find(v=>t>=v.at&&t<v.end);if(!e)return null;const blink=e.blink!==null&&t>=e.blink&&t<e.blink+.15?.06:1;return {...e,alpha:Math.min(1,(t-e.at)/.36,(e.end-t)/.28)*blink};}
 return {through,at};
}
export function createMenuBallast(factory,{seed=107}={}){
 let sequencer=factory({random:seeded(seed)}),last=0;
 return {at(t){if(!Number.isFinite(t)||t<0)throw Error('Invalid menu clock');if(t<last){sequencer=factory({random:seeded(seed)});last=0;}while(t-last>120){sequencer.update(120);last+=120;}const s=sequencer.update(t-last);last=t;return s;}};
}
