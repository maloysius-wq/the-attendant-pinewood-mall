// Original continuous broadband television-style static, not a recorded sample.
 // No oscillator, periodic gating, sample-and-hold, or tremolo.
 export const STATIC_V216=Object.freeze({start:.018,peak:.82,cutDeClick:.002,effectsEnd:3.18});
 export function staticEnvelopeV216(t,length=3.5){
  if(t<0||t>=length)return 0;
  const peakAt=length-STATIC_V216.cutDeClick;
  const p=Math.min(1,t/peakAt),rise=STATIC_V216.start+(STATIC_V216.peak-STATIC_V216.start)*p**1.65;
  return rise*Math.min(1,(length-t)/STATIC_V216.cutDeClick);
 }
 export function makeStaticV216(rate,length=3.5){
  const n=Math.round(rate*length),out=new Float32Array(n);
  let seed=216,low=0,previous=0,high=0;
  const lp=1-Math.exp(-2*Math.PI*Math.min(10500,rate*.43)/rate),hp=Math.exp(-2*Math.PI*480/rate);
  for(let i=0;i<n;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const w=seed/4294967296*2-1;
   high=hp*(high+w-previous);previous=w;low+=lp*(high-low);
   out[i]=Math.max(-1,Math.min(1,low*1.25))*staticEnvelopeV216(i/rate,length);
  }
  return out;
 }
