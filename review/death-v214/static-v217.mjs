// V217: independently corrupt the broadband hiss before applying its volume envelope.
 // Randomized short holds avoid the periodic tremolo rejected in V215.
 // Generated locally; no external asset or synthetic end cue.
 export const STATIC_V217=Object.freeze({start:.042,peak:.55,cutDeClick:.002,effectsEnd:3.18});
 export function staticEnvelopeV217(t,length=3.5){
  if(t<0||t>=length)return 0;
  const p=Math.min(1,t/(length-STATIC_V217.cutDeClick));
  return (STATIC_V217.start+(STATIC_V217.peak-STATIC_V217.start)*p**1.55)*Math.min(1,(length-t)/STATIC_V217.cutDeClick);
 }
 export function staticCrushV217(t,rate,length=3.5){
  const p=Math.max(0,Math.min(1,t/length)),s=.24+.76*p**1.1;
  return {bits:Math.max(3,Math.round(13-10*s)),hold:Math.max(1,Math.round(rate/(rate*Math.pow(2400/rate,s)))),wet:.24+.76*p**.9};
 }
 export function makeStaticV217(rate,length=3.5,corrupt=true){
  const n=Math.round(rate*length),out=new Float32Array(n);
  let seed=216,holdSeed=217,low=0,previous=0,high=0,remaining=0,held=0;
  const lp=1-Math.exp(-2*Math.PI*Math.min(10500,rate*.43)/rate),hp=Math.exp(-2*Math.PI*480/rate);
  for(let i=0;i<n;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const w=seed/4294967296*2-1;
   high=hp*(high+w-previous);previous=w;low+=lp*(high-low);
   const clean=Math.max(-1,Math.min(1,low*1.25)),t=i/rate;
   const q=staticCrushV217(t,rate,length);
   if(remaining<=0){
    holdSeed=(Math.imul(holdSeed,1664525)+1013904223)>>>0;
    remaining=Math.max(1,Math.round(q.hold*(.75+.5*holdSeed/4294967296)));
    const levels=2**(q.bits-1)-1;
    held=Math.round(clean*levels)/levels;
   }
   remaining--;
   const x=corrupt?clean*(1-q.wet)+held*q.wet:clean;
   out[i]=x*staticEnvelopeV217(t,length);
  }
  return out;
 }
