// Pure, deterministic processing of existing recordings. No synthesized sources.
export const profiles=Object.freeze({
 digital:{bits:5,rate:6500,drive:2.7,cutoff:1800,wet:.92,glitch:false},
 corrupted:{bits:3,rate:3500,drive:4.8,cutoff:1350,wet:1,glitch:false},
 broken:{bits:2,rate:2300,drive:6.2,cutoff:1050,wet:1,glitch:true}
});
export function processVoice(input,sampleRate,name){
 const p=profiles[name];if(!p)throw Error('Unknown voice profile');
 // Low-pass BEFORE the destructive effect, not after it. Preserve staircase edges.
 const a=1-Math.exp(-2*Math.PI*p.cutoff/sampleRate),hp=Math.exp(-2*Math.PI*65/sampleRate);
 let lo=0,lo2=0,high=0,prev=0,peak=0;const filtered=new Float32Array(input.length);
 for(let i=0;i<input.length;i++){high=hp*(high+input[i]-prev);prev=input[i];lo+=a*(high-lo);lo2+=a*(lo-lo2);filtered[i]=lo2;peak=Math.max(peak,Math.abs(lo2));}
 const scale=.85/Math.max(.0001,peak),hold=Math.max(1,Math.round(sampleRate/p.rate)),levels=2**(p.bits-1),out=new Float32Array(input.length);
 let value=0,read=0,quantizedChanges=0,clipped=0,active=0,held=0,energy=0,deltaEnergy=0;
 for(let i=0;i<out.length;i++){
  if(i%hold===0){
   // Brief deterministic buffer repeats/dropouts only in Broken; no resampling of the overall recording.
   read=i;
   if(p.glitch){const frame=Math.floor(i/(sampleRate*.084));if(frame%13===6)read=Math.max(0,i-Math.round(sampleRate*.064));}
   const x=filtered[read]*scale*p.drive;const hard=Math.max(-1,Math.min(1,x));
   if(Math.abs(x)>1)clipped++;if(Math.abs(x)>.04)active++;
   let q=Math.round(hard*(levels-1))/Math.max(1,levels-1);
   // 2-bit profile uses three symmetric levels including zero; gate silence, never add noise.
   if(p.glitch&&Math.floor(i/(sampleRate*.037))%23===15)q=0;
   if(q!==value)quantizedChanges++;value=q;
  }else held++;
  const dry=filtered[i]*scale;
  out[i]=(value*p.wet+dry*(1-p.wet))*.53;
  energy+=out[i]**2;deltaEnergy+=(out[i]-dry*.53)**2;
 }
 return {samples:out,metrics:{bits:p.bits,hold,rate:sampleRate/hold,quantizedChanges,clipped,active,held,relativeDifference:Math.sqrt(deltaEnergy/Math.max(1e-12,energy)),peak:Math.max(...out.subarray(0,Math.min(out.length,20000)).map(Math.abs))}};
}
