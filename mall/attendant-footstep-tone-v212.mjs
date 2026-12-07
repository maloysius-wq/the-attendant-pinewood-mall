import {lowpass,brighterThuds} from '../review/attendant-v208/thuds-v209.mjs';
const rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/Math.max(1,x.length));
const zero=(x,sr,hz)=>lowpass(lowpass(x,sr,hz).reverse(),sr,hz).reverse();
export function clearerThudsV212(raw,legacy,sr){
 const t=brighterThuds(raw,legacy,sr),upper=zero(raw,sr,1900),low=zero(raw,sr,320);
 for(let i=0;i<upper.length;i++)upper[i]-=low[i];
 const oldLow=zero(legacy,sr,150),newLow=zero(raw,sr,150),hop=Math.max(1,Math.round(sr/1500));
 // Correlate actual recordings, not assumed file start times. Keep bounded search.
 let best=-Infinity,lag=0;
 for(let offset=-Math.round(sr*.055);offset<=Math.round(sr*.055);offset+=hop){
  let ab=0,aa=0,bb=0;
  for(let i=Math.round(sr*.08);i<Math.min(oldLow.length,newLow.length)-Math.round(sr*.08);i+=hop){
   const a=oldLow[i],b=newLow[i+offset]||0;ab+=a*b;aa+=a*a;bb+=b*b;
  }
  const score=ab/Math.sqrt(Math.max(1e-15,aa*bb));
  if(score>best){best=score;lag=offset;}
 }
 // A small amount of actual upper-band impact, not extra bass. Loudness
 // normalization here preserves RMS so the separate playback gain is exactly +25%.
 const steps=t.steps.map((prior,i)=>{
  const start=Math.round(t.windows[i][0]*sr),band=new Float32Array(prior.length);
  for(let j=0;j<band.length;j++)band[j]=(upper[start+j+lag]||0)*Math.min(1,j/(sr*.008),(band.length-1-j)/(sr*.06));
  const oldRms=rms(prior),bandRms=rms(band);
  const mix=Math.min(.65,.18*oldRms/Math.max(1e-9,bandRms));
  const out=Float32Array.from(prior,(v,j)=>v+band[j]*mix);
  const gain=oldRms/Math.max(1e-9,rms(out));
  for(let j=0;j<out.length;j++)out[j]*=gain;
  return out;
 });
 const bandRms=x=>{const h=zero(x,sr,1900),l=zero(x,sr,320);return rms(h.map((v,i)=>v-l[i]));};
 return {...t,steps,clarity:steps.map((s,i)=>({oldRms:rms(t.steps[i]),newRms:rms(s),oldUpper:bandRms(t.steps[i]),newUpper:bandRms(s),peak:s.reduce((p,v)=>Math.max(p,Math.abs(v)),0)})),alignment:lag,correlation:best};
}
