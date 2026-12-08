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
export const FLOOR_EYE=.19;
export function impactTimeV215(mode){const m=MODES[mode]||MODES.hybrid;return (m.grab?1.57:.32)+Math.sqrt(2*((m.grab?1.91:1.7)-FLOOR_EYE)/9.81);}
export function severityV215(mode,t,intensity=.75){const m=MODES[mode]||MODES.hybrid;return clamp(intensity)*(.65+.35*m.corrupt)*Math.pow(clamp((t-.18)/3.03),.9);}
export function frameV214(mode,time,motion=1,intensity=.75,reduced=false){
 const m=MODES[mode]||MODES.hybrid,t=clamp(time,0,LENGTH),v=reduced?0:clamp(motion),severity=severityV215(mode,t,intensity);
 const contact=ease(t/.24),grab=m.grab?ease((t-.24)/.61):0,near=mode==='signal'?Math.floor(grab*4)/4:grab;
 const begin=m.grab?1.57:.32,impact=impactTimeV215(mode),standing=m.grab?1.91:1.7,elapsed=Math.max(0,t-begin);
 const drop=m.fall?clamp(.5*9.81*elapsed**2,0,standing-FLOOR_EYE):0,fall=drop/(standing-FLOOR_EYE),after=m.fall?Math.max(0,t-impact):0;
 // Two ballistic rebounds. Velocity changes discontinuously at contact;
 // first bounce is ~13cm, second ~3cm; no below-floor head position.
 const speed=9.81*(impact-begin),u=speed*.27,period=2*u/9.81,u2=u*.42,period2=2*u2/9.81;
 const q=after-period,bounce=m.fall&&t>=impact?(after<period?Math.max(0,u*after-4.905*after**2):q<period2?Math.max(0,u2*q-4.905*q*q):0):0;
 const settle=m.fall&&t>=impact?Math.sin(after*32)*Math.exp(-after*7):0;
 const drift=m.fall?Math.min(1,elapsed/(impact-begin)):.0;
 const z=mix(2.7,1.12,contact)-.53*near+.86*drift+.09*ease(after/.32);
 const eye=Math.max(FLOOR_EYE,mix(1.7,1.91,near)-drop+bounce);
 const recoil=Math.sin((t-.24)*33)*Math.exp(-Math.max(0,t-.24)*12)*clamp((t-.24)*50);
 const jitter=(mode==='signal'?Math.sin(Math.floor(t*10)*2.17):Math.sin(t*53))*.025*severity*(1-fall);
 return {t,phase:t<.24?'Contact / lunge':m.fall&&t>=impact&&t<impact+.53?'Floor impact / rebound':m.fall&&t>=begin&&t<impact?'Loss of balance / fall':t<.85?(m.grab?'Close encounter':'Corruption spreads'):t<1.57?'Face to face':t<2.75?'Aftermath / stillness':t<3.18?'Signal degrading':'Signal lost',
 z:mix(2.7,z,v),eye:Math.max(FLOOR_EYE,mix(1.7,eye,v)),x:v*(recoil*.045+jitter+.21*drift+.035*settle),roll:v*(recoil*.055+drift*1.09+.13*settle),aimY:mix(1.92,1.19,fall)+v*.09*settle,pitch:v*.075*settle,
 attackTime:Math.min(t,.84),still:t>=2.3,shade:clamp(severity*.65+fall*.16),glitch:reduced?severity*.12:severity,cut:ease((t-3.10)/.40),line:mode==='signal'&&t>3.12&&t<3.38,fall,bounce,impact:m.fall?impact:null,severity,reduced};
}
export function cuesV214(mode){const m=MODES[mode]||MODES.hybrid;return [{at:.19,key:'impact',gain:.82},{at:.24,key:'grunt',gain:.62},...(m.grab?[{at:.83,key:'voice',gain:.69}]:[{at:.65,key:'voice',gain:.45}]),...(m.fall?[{at:impactTimeV215(mode),key:'fall',gain:1.02}]:[]),{at:.55,key:'static',gain:.31}];}
