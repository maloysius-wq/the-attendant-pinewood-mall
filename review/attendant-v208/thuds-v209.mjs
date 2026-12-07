// V209: slightly brighter versions of the same two recorded thuds.
// No synthetic impact or pitch alteration. Two-pole Butterworth LPF.
export function lowpass(x,sr,hz){const w=2*Math.PI*hz/sr,c=Math.cos(w),a=Math.sin(w)/(2*Math.SQRT1_2),d=1+a,b0=(1-c)/2/d,b1=(1-c)/d,b2=b0,a1=-2*c/d,a2=(1-a)/d;let z1=0,z2=0;const y=new Float32Array(x.length);for(let i=0;i<x.length;i++){const v=b0*x[i]+z1;z1=b1*x[i]-a1*v+z2;z2=b2*x[i]-a2*v;y[i]=v;}return y;}
const rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/Math.max(1,x.length));
export function brighterThuds(raw,legacy,sr){
 // Preserve the actual approved V208 recording, including its bass and envelope.
 // A zero-phase upper-impact shelf restores a little definition without a new
 // high-pass/low-pass chain or phase cancellation. No synthesized samples.
 const smooth=lowpass(lowpass(legacy,sr,260).reverse(),sr,260).reverse();
 const high=Float32Array.from(legacy,(v,i)=>v+(Math.pow(10,3/20)-1)*(v-smooth[i]));
 let peak=0;for(const v of high)peak=Math.max(peak,Math.abs(v));
 const gain=Math.min(rms(legacy)/Math.max(1e-9,rms(high)),.84/Math.max(1e-9,peak));
 for(let i=0;i<high.length;i++)high[i]*=gain;
 // Reuse the exact V208 impact-window detection on the legacy decoded recording.
 const hop=Math.round(sr/100),env=[];for(let i=0;i<legacy.length;i+=hop)env.push(rms(legacy.subarray(i,i+hop)));
 let first=0;for(let i=1;i<env.length;i++)if(env[i]>env[first])first=i;
 let second=-1;for(let i=0;i<env.length;i++)if(Math.abs(i-first)>=34&&(second<0||env[i]>env[second]))second=i;
 if(second<0||env[second]<env[first]*.10)throw Error('Two recorded impacts not measurable');
 const peaks=[first,second].sort((a,b)=>a-b),mid=(peaks[0]+peaks[1])/200,windows=[],steps=peaks.map((p,i)=>{
  const start=Math.max(0,p/100-.13,i?mid:0),end=Math.min(high.length/sr,i?high.length/sr:mid,p/100+.66);
  const s=high.slice(Math.round(start*sr),Math.round(end*sr));if(s.length<sr*.13)throw Error('Impact window too short');
  for(let j=0;j<s.length;j++)s[j]*=Math.min(1,j/(sr*.008),(s.length-1-j)/(sr*.06));
  windows.push([start,end]);return s;
 });
 return {full:high,steps,windows,shelfHz:260,shelfDb:3,rms:rms(high),previousRms:rms(legacy)};
}
