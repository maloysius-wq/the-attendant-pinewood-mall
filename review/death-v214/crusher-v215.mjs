// Original review effect. Processes the actual mixed stereo signal;
// no pitch-shift, no source substitution. Step/hold and symmetric quantization.
export function crusherSettingsV215(severity,rate){
 const s=Math.max(0,Math.min(1,severity));
 return {bits:Math.max(2,Math.round(16-14*s)),hold:Math.max(1,Math.round(rate/(rate*Math.pow(1100/rate,s)))),wet:s===0?0:Math.min(1,s*1.55),drive:1+2.4*s};
}
export class CrusherV215 {
 constructor(){this.phase=0;this.held=[0,0];}
 process(input,output,severity,rate){
  const p=crusherSettingsV215(severity,rate),levels=2**(p.bits-1)-1;
  const n=output[0]?.length||0;
  for(let i=0;i<n;i++){
   if(this.phase>=p.hold)this.phase=0;
   for(let c=0;c<output.length;c++){const x=input[c]?.[i]??input[0]?.[i]??0;
    if(this.phase===0)this.held[c]=Math.round(Math.max(-1,Math.min(1,x*p.drive))*levels)/levels;
    output[c][i]=x*(1-p.wet)+(this.held[c]||0)*p.wet*.72;
   }
   this.phase=(this.phase+1)%p.hold;
  }
  return p;
 }
}
