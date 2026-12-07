/** Only recorded cues. Travel is measured on the authoritative enemy root. */
export const SOUND_V210=Object.freeze({walkLength:.90,runLength:1.05,walkGain:.8375,runGain:1.05,screamGain:.74,attackGain:.58,idleGain:.32,idleMin:8,idleMax:15,refDistance:2,rolloff:1.25,maxDistance:30});
export const VOICE_IDS_V210=Object.freeze({scream:[759435,556976,547185,547184,852202],grunt:[256603,257710,547205,547195,547192],idle:[848650,257710,547205,547195,547192]});
export function stepContactsV210(state,distance,clip,dt){
 if((clip!=='walk'&&clip!=='run')||!Number.isFinite(distance)||distance<=.0005||distance>Math.max(.45,Math.max(0,dt)*9)){state.travel=0;return 0;}
 const len=clip==='run'?SOUND_V210.runLength:SOUND_V210.walkLength;
 state.travel+=distance;const n=Math.min(2,Math.floor(state.travel/len));state.travel-=n*len;return n;
}
// Find separate voiced regions in original decoded source, before destructive DSP.
// Collections never play as one long reel. Crop with small onset/release margins.
export function voiceWindowsV210(raw,sr,collection=false,maxSeconds=2.05){
 const hop=Math.max(1,Math.round(sr*.02)),env=[];let peak=0;for(let i=0;i<raw.length;i+=hop){let sum=0,n=0;for(let j=i;j<Math.min(i+hop,raw.length);j++){sum+=raw[j]*raw[j];n++;}const e=Math.sqrt(sum/n);env.push(e);peak=Math.max(peak,e);}
 const threshold=Math.max(.001,peak*.085),runs=[];let start=-1,last=-1;
 for(let i=0;i<env.length;i++){if(env[i]>=threshold){if(start<0)start=i;last=i;}else if(start>=0&&i-last>=9){if(last-start>=2)runs.push([start,last]);start=-1;}}
 if(start>=0&&last-start>=2)runs.push([start,last]);
 let ranges=runs.map(([a,b])=>[Math.max(0,a*hop-Math.round(.045*sr)),Math.min(raw.length,(b+1)*hop+Math.round(.13*sr))]);
 if(!ranges.length)ranges=[[0,raw.length]];
 if(!collection)ranges=[[ranges[0][0],ranges.at(-1)[1]]];
 return ranges.slice(0,16).map(([a,b])=>[a,Math.min(b,a+Math.round(maxSeconds*sr))]).filter(([a,b])=>b-a>=Math.min(raw.length,sr*.06));
}
export function fadeSliceV210(x,start,end,sr){const y=x.slice(start,end),attack=Math.max(1,sr*.006),release=Math.max(1,sr*.06);for(let i=0;i<y.length;i++)y[i]*=Math.min(1,i/attack,(y.length-1-i)/release);return y;}
export function patchAttendantAudioV210(source){
 const before='window.__PINEWOOD_V70_BRIDGE__.relocateStoryV70({game:this,layout:layoutV70,THREE});',after='window.__PINEWOOD_V70_BRIDGE__.relocateStoryV70({game:this,layout:layoutV70,THREE,audio});';
 const i=source.indexOf(before);if(i<0||source.indexOf(before,i+before.length)>=0)throw Error('V210 unique audio bridge anchor missing');return source.slice(0,i)+after+source.slice(i+before.length);
}
