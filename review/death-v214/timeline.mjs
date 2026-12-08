export const LENGTH=3.5;
export const MODES=Object.freeze({
 hybrid:{name:'Embrace + Collapse',description:'A close encounter followed by a floor-level view and unnatural stillness.',grab:true,fall:true,corrupt:.75},
 embrace:{name:'The Embrace',description:'The lunge closes the distance; white eyes and a broken cry fill the frame.',grab:true,fall:false,corrupt:.50},
 corruption:{name:'The Corruption',description:'Black motes swallow the view while the mall signal gradually decays.',grab:false,fall:false,corrupt:1},
 collapse:{name:'The Collapse',description:'The impact sends the camera toward the floor; the Attendant waits overhead.',grab:false,fall:true,corrupt:.25},
 signal:{name:'The Signal Loss',description:'Discontinuous motion and a final CRT line cut to silence.',grab:true,fall:false,corrupt:1}
});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
export function frameV214(mode,time,motion=.8,intensity=.65,reduced=false){
 const m=MODES[mode]||MODES.hybrid,t=clamp(time,0,LENGTH),v=reduced?0:clamp(motion),cor=clamp(intensity)*m.corrupt;
 const contact=ease(t/.24),grab=m.grab?ease((t-.24)/.61):0,fall=m.fall?ease((t-(m.grab?1.60:.35))/(m.grab?.70:1.02)):0;
 const near=mode==='signal'?Math.floor(grab*4)/4:grab;
 const z=mix(2.7,1.12,contact)-.53*near+.95*fall;
 const eye=mix(1.7,1.91,near)-1.51*fall;
 const recoil=Math.sin((t-.24)*33)*Math.exp(-Math.max(0,t-.24)*12)*Math.max(0,Math.min(1,(t-.24)*50));
 const jitter=(mode==='signal'?Math.sin(Math.floor(t*10)*2.17):Math.sin(t*53))*.018*cor*(1-fall);
 return {t,phase:t<.24?'Contact / lunge':t<.85?(m.grab?'Close encounter':m.fall?'Loss of balance':'Corruption spreads'):t<1.6?(m.fall&&!m.grab?'Collapse':'Face to face'):t<2.3?(m.fall?'Collapse':'Signal degrading'):t<3.18?'Aftermath / stillness':'Signal lost',z:mix(2.7,z,v),eye:mix(1.7,eye,v),x:v*(recoil*.045+jitter),roll:v*(recoil*.055+fall*.73),aimY:mix(1.92,1.45,fall),attackTime:Math.min(t,.84),still:t>=2.3,shade:clamp(cor*ease((t-.4)/2.25)+fall*.16),glitch:reduced?cor*.12:cor*ease((t-.2)/1.5)*(.5+.5*Math.abs(Math.sin(t*9))),cut:ease((t-3.05)/.42),line:mode==='signal'&&t>3.12&&t<3.38,fall};
}
export function cuesV214(mode){const m=MODES[mode]||MODES.hybrid;return [{at:.19,key:'impact',gain:.82},{at:.24,key:'grunt',gain:.62},...(m.grab?[{at:.83,key:'voice',gain:.69}]:[{at:.65,key:'voice',gain:.45}]),...(m.fall?[{at:m.grab?2.28:1.37,key:'fall',gain:1.02}]:[]),{at:2.76,key:'static',gain:.28}];}
