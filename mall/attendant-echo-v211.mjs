/** Bounded first-order specular reflections from the existing finite mall shell.
 * The dry sound remains on the real actor. Reflections are quieter, world-fixed
 * emission points, with path-length delay and a small stylized reverberant tail.
 */
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function reflectionPathsV211(source,listener,walls=[],kind='scream',clear=()=>true){
 const direct=dist(source,listener),step=kind==='step';
 if(direct>38)return [];
 const candidates=[];
 for(const w of walls){
  if(!['x','z'].includes(w.axis)||!Number.isFinite(w.at)||!Number.isFinite(w.start)||!Number.isFinite(w.end)||w.end-w.start<.8||!Number.isFinite(w.bottom)||!Number.isFinite(w.top)||w.top-w.bottom<1.5)continue;
  if(/lintel|header|spandrel|railing/i.test(w.role||''))continue;
  const axis=w.axis,cross=axis==='x'?'z':'x',side=Math.sign(source[axis]-w.at);
  if(!side||Math.sign(listener[axis]-w.at)!==side)continue;
  const plane=w.at+side*((w.thickness||.18)/2+.045),sd=side*(source[axis]-plane),ld=side*(listener[axis]-plane);
  if(sd<.06||ld<.06||sd>20||ld>25)continue;
  const image={...source,[axis]:2*plane-source[axis]},t=(plane-listener[axis])/(image[axis]-listener[axis]);
  if(t<=0||t>=1)continue;
  const p={x:listener.x+(image.x-listener.x)*t,y:listener.y+(image.y-listener.y)*t,z:listener.z+(image.z-listener.z)*t};
  if(p[cross]<w.start+.08||p[cross]>w.end-.08||p.y<w.bottom+.12||p.y>w.top-.12)continue;
  const length=dist(source,p)+dist(p,listener),extra=Math.max(0,length-direct);
  if(length>55||extra>37)continue;
  const hard=/steel|concrete|tile|glass|marble|stone/i.test(w.material||'');
  const reflect=hard?1:.77;
  const gain=clamp((step?.15:.29)*reflect*(direct+3)/(length+3),.025,step?.15:.29);
  candidates.push({id:w.id,axis,position:p,length,extra,delay:clamp(.035+extra/343,.038,.18),gain,cutoff:step?540:1900,hard});
 }
 candidates.sort((a,b)=>b.gain-a.gain||a.length-b.length);
 const chosen=[];
 // Only examine a handful of plausible candidates against live LOS; skip
 // any reflection whose two actual legs are blocked, including closed gates.
 for(const c of candidates.slice(0,14)){
  if(!clear(source,c.position)||!clear(c.position,listener))continue;
  if(chosen.some(x=>dist(x.position,c.position)<1.1))continue;
  chosen.push(c);if(chosen.length===2)break;
 }
 if(!step&&chosen.length){
  const c=chosen[0];
  // An intentionally eerie, subdued late return at the same real reflector,
  // with no feedback loop and no invented opposite-side emitter.
  chosen.push({...c,id:c.id+':tail',delay:Math.min(.36,c.delay+.12+Math.min(.06,c.extra/343)),gain:c.gain*.30,cutoff:1100,late:true});
 }
 return chosen;
}
