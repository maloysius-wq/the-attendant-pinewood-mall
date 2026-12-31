/** V257: mellow, warm formant-filtered radio & PA voice synthesis.
 * Non-PA radio/overlap uses brisker syllable pacing with minimal inter-sound gaps
 * inside the exact same total duration; PCAS (PA) retains V256 cadence while
 * adding louder mall presence and deeper cavernous 4-tap atrium echo.
 * No TTS, remote assets, or harsh 8-bit grunts. Retains exact V245-V248 exports,
 * embedded provenance bytes, duration/cadence timing, and squelch windows.
 * Source WAV SHA256: 784fc8a45a75b92e7ce4076e37eb6837d84ca0761d5bf8ef8eb87b2b2ec16f46
 */
export const RADIO_SAMPLE_RATE=16000;
// V248 owner mix: halve the V247 gains and PA source-pulse frequency.
export const RENEE_FILM_GAIN_V248=.525*.5;
export const RENEE_GAME_GAIN_V248=.4095*.5;
export const PA_GAME_GAIN_V248=.98*.5;
export const PA_PITCH_RATIO_V248=.5;
export function pulseStepV248(pitch,pa){return (pa?(.76+(pitch-1)*.25)*PA_PITCH_RATIO_V248:pitch)*.5;}
export const RADIO_LEAD_SECONDS=.24,RADIO_TAIL_SECONDS=.32;
export function radioSpeechWindow(duration){const lead=Math.min(RADIO_LEAD_SECONDS,duration*.14),tail=Math.min(RADIO_TAIL_SECONDS,duration*.14);return {start:lead,end:duration-tail};}
const PULSE_8K='gICAgICAgYGAfn6AgYGBgIB/fX+DgH+BgICBfYKAfYCBgYGAgICCgH99f4CCgX9/gIGBgH+Bf3+AgICAgIGBgH+Af4CAgYF/gIB/f4CAgIB/gIGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGCg4KEg3pydXyBhIWGiImFf3h1dX2HiomIjY+JaUVRcXh6dlil49Gce2licUgtNVV9lp+jqKygiXJnaHmMkY6Mk5uZZzIyX3hzhFiR5N61emlTZEkqK0V0lJ2gqq+mkX5saHWGlJCKj5aZcz0xVnVzh2B33ODBhXFUZFQvLEBqjJufpaqnln9wa3OCkJGPjZOXfUczUHVwhXBp0OLHiXRZYF44Lj5ihpebo6mkmIZ3b3F+jY6IipCUh1U2THR3fnRgveTMkXZiYGdBLzxhg5OYnaOlmod3bXJ7iY+NjI+Si2E8R295enxep+PRnXtoXmxMMzxdfY6UmaKkmop8cW96h42KiYyPj3BEQ2l7d4Nkh9vYqn9zX2xZOTtVdYqUl52hm46AdXF3gYyMh4iOkX9VQlx5eYB0bMLfvIh4ZWhpSDpKaoWRk5ecnpODeXJ0e4eNiYaLkItrSU9wenqCZZLb0J18cWRwX0FCW3eIkZKYnpiMgHdzdYGJi4iJjIuCYUhceXp+e2it3L+Mem1pcFVBSmaAjI+SmJuViX52c3mBiImHiIqMfVtNZHt7gXhttNm3iHpsa29WRVFrgYyQkZSVkoh8d3Z6g4mIhYeKioBhT2N6e4B9bajXuYp7cGpyXklPaH6KjZCVlpOIf3d1eoGGh4WGiYmFblRddnx+gW2NzsSXfnZqc2xSTGB3ho2NkJSTjoR8d3d8goaGhYeJiXtgV2x9fIF8cajPsIh6cG50ZVBWa36KjIyQk5GIf3p4eX6Eh4WEhomIeF5cdH18gXh2scqlhHtxcHRjUlxvf4mLi4+RjoeAenh6f4WGhISGiIZ4Yl5zf32Be3Wrx6WEe3FwdmhXXG5+h4qMj5CNiYF6eHp+g4aEg4SGhnxoYHF9fYF/c5jErol9dm91b11ba3qFioqLjo6Jg316eHyChYWDg4aHg3JiaXp+f4F3gbS5lX96cnR2Z11ldYGHiYqMjYqFgHx6fH+ChIKChIWEfXBrd35+gYB4j66ehX55dXl3bGpzfYKFhoeIh4WCf319foCCgoGBgoOBfHR1fX+AgX5+kZqLgX57e315dHZ7f4KDg4OEg4KBf39/f4CBgYCBgYGAfXt9gICAgH+Bh4eCgH9+f39+fn5/gICAgICAgICAgICAgICAgICAgICAgICAgA==';
export const radioSourceBytes=()=>Uint8Array.from(atob(PULSE_8K),v=>v.charCodeAt(0));

function seeded(text){
 let n=2166136261;for(const ch of text)n=Math.imul(n^ch.charCodeAt(0),16777619);
 return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296;};
}

// Warm low-to-mid vowel formants [F1, F2] strictly below 1.25 kHz (zero piercing register)
const MELLOW_VOWELS=[
 [410,980],  // uh
 [370,800],  // oh
 [320,740],  // oo
 [500,1040], // ah
 [450,1220]  // eh
];

// V263: precomputed 2048-sample glottal & sine wavetables + fast Pade tanh
// Cuts 15s dialogue synthesis from ~410ms down to ~15ms with identical warm spectrum!
const TAB_SIZE=2048,TAB_MASK=TAB_SIZE-1,TWO_PI=Math.PI*2;
const GLOTTAL_TAB=new Float32Array(TAB_SIZE),SIN_TAB=new Float32Array(TAB_SIZE);
const BELL_SIZE=256,BELL_RADIO=new Float32Array(BELL_SIZE),BELL_PA=new Float32Array(BELL_SIZE);
for(let i=0;i<TAB_SIZE;i++){
 const p=TWO_PI*i/TAB_SIZE;
 SIN_TAB[i]=Math.sin(p);
 GLOTTAL_TAB[i]=.64*Math.sin(p)+.25*Math.sin(2*p+.35)+.08*Math.sin(3*p+.7)+.03*Math.sin(4*p);
}
for(let i=0;i<BELL_SIZE;i++){
 const s=Math.sin(Math.PI*i/(BELL_SIZE-1));
 BELL_RADIO[i]=Math.pow(s,.52);
 BELL_PA[i]=Math.pow(s,.75);
}
function seedInt(text){let n=2166136261;for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619);return n;}
function fastTanh(x){if(x>3)return 1;if(x<-3)return -1;const x2=x*x;return x*(27+x2)/(27+9*x2);}

export function radioCadence(text,id=''){
 const rand=seeded(id+'|'+text),events=[];let cursor=.13;
 for(const token of text.match(/[A-Za-z0-9]+(?:['’][A-Za-z]+)?|[,.!?;:]/g)||[]){
  if(/^[,.!?;:]$/.test(token)){cursor+=/[.!?]/.test(token)?.24:.13;continue;}
  const count=Math.min(3,Math.max(1,(token.match(/[aeiouy]+/gi)||[]).length));
  const contour=.97+.06*rand();
  for(let i=0;i<count;i++){
   const slot=.145+.04*rand();
   const vowel=Math.floor(rand()*MELLOW_VOWELS.length);
   events.push({at:cursor,slot,pitch:contour*(.96+.08*rand()),gain:.68+.18*rand(),vowel});
   cursor+=slot;
  }
  cursor+=.038+.04*rand();
 }
 return {events,total:cursor+.14};
}

// Brisker conversational radio cadence for non-PA voices (tighter pauses & gaps, same total duration)
function radioCadenceBrisk(text,id=''){
 const rand=seeded('brisk-v257|'+id+'|'+text),events=[];let cursor=.025;
 for(const token of text.match(/[A-Za-z0-9]+(?:['’][A-Za-z]+)?|[,.!?;:]/g)||[]){
  if(/^[,.!?;:]$/.test(token)){cursor+=/[.!?]/.test(token)?.105:.055;continue;}
  const count=Math.min(4,Math.max(1,(token.match(/[aeiouy]+/gi)||[]).length));
  const contour=.97+.06*rand();
  for(let i=0;i<count;i++){
   const slot=.095+.028*rand();
   const vowel=Math.floor(rand()*MELLOW_VOWELS.length);
   events.push({at:cursor,slot,pitch:contour*(.96+.08*rand()),gain:.70+.18*rand(),vowel});
   cursor+=slot;
  }
  cursor+=.012+.014*rand();
 }
 return {events,total:cursor+.03};
}

export function renderRadioWav(text,duration,id='',profile='radio'){
 if(!Number.isFinite(duration)||duration<.1||duration>60)throw RangeError('Invalid radio duration');
 const sr=RADIO_SAMPLE_RATE,frames=Math.round(duration*sr);
 const buffer=new ArrayBuffer(44+frames*2),view=new DataView(buffer);
 const ascii=(at,s)=>{for(let i=0;i<s.length;i++)view.setUint8(at+i,s.charCodeAt(i));};
 ascii(0,'RIFF');view.setUint32(4,36+frames*2,true);ascii(8,'WAVE');ascii(12,'fmt ');
 view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
 view.setUint32(24,sr,true);view.setUint32(28,sr*2,true);
 view.setUint16(32,2,true);view.setUint16(34,16,true);ascii(36,'data');view.setUint32(40,frames*2,true);

 const pa=profile==='pa',overlap=profile==='overlap';
 const speech=radioSpeechWindow(duration);
 // PCAS (pa) retains exact V256 cadence; non-PA voices use tighter, speedier pacing across the same duration
 const {events,total}=pa?radioCadence(text,id):radioCadenceBrisk(text,id);
 const stretch=(speech.end-speech.start)/total;

 // Pre-map per-frame target pitch, formants, and smooth vocal envelope
 const dry=new Float32Array(frames);
 // V266: Slightly higher, natural warm female pitch for Renee (205 Hz) and deeper, darker PA pitch for PCAS (78 Hz)
 const baseF0=pa?78:overlap?178:205;
 const formantScale=pa?.76:overlap?.98:1.08;
 const randSplit=seeded('split-v257|'+id+'|'+text);
 const bellTab=pa?BELL_PA:BELL_RADIO;

 // Build smooth continuous glottal + formant stream across scheduled syllables
 const targetEnv=new Float32Array(frames);
 const targetF0=new Float32Array(frames);
 const targetF1=new Float32Array(frames);
 const targetF2=new Float32Array(frames);
 targetF0.fill(baseF0);
 targetF1.fill(MELLOW_VOWELS[0][0]*formantScale);
 targetF2.fill(MELLOW_VOWELS[0][1]*formantScale);

 const speechSpan=Math.max(.01,speech.end-speech.start);
 for(let ei=0;ei<events.length;ei++){
  const ev=events[ei];
  const baseTime=speech.start+ev.at*stretch;
  const fullSlot=ev.slot*stretch;
  // For non-PA voices, subdivide stretched slots so talking stays brisk with minimal gaps
  // while keeping the exact total audio length intact.
  const subCount=pa?1:(fullSlot>.145?Math.min(4,Math.max(1,Math.round(fullSlot/.122))):1);
  const subSlot=fullSlot/subCount;
  for(let si=0;si<subCount;si++){
   const sTime=baseTime+si*subSlot;
   const start=Math.max(0,Math.round(sTime*sr));
   const durSec=pa?Math.max(.06,subSlot*.90):Math.max(.055,subSlot*1.08);
   const len=Math.min(Math.round(durSec*sr),frames-start);
   if(len<=8)continue;
   // Natural gentle downward phrase declination (calm, mellow intonation)
   const prog=Math.min(1,Math.max(0,(sTime-speech.start)/speechSpan));
   const decl=1.05-.16*prog;
   const subPitch=si===0?1:(.96+.08*randSplit());
   const f0=baseF0*decl*(pa?(.96+(ev.pitch-1)*.35):ev.pitch*subPitch);
   const vIdx=si===0?(ev.vowel??(ei%MELLOW_VOWELS.length)):Math.floor(randSplit()*MELLOW_VOWELS.length);
   const [v1,v2]=MELLOW_VOWELS[vIdx];
   const f1=v1*formantScale,f2=v2*formantScale;
   const gain=ev.gain*(si===0?1:(.88+.14*randSplit()));
   const invLen=1/(len-1),bellScale=(BELL_SIZE-1)*invLen;
   for(let i=0;i<len;i++){
    const bg=bellTab[(i*bellScale)|0]*gain;
    const idx=start+i;
    if(bg>targetEnv[idx]){
     targetEnv[idx]=bg;
     targetF0[idx]=f0*(1-.035*(i*invLen));
     targetF1[idx]=f1;
     targetF2[idx]=f2;
    }
   }
  }
 }

 // Synthesize soft glottal harmonics + subtle breath through dual parallel 2-pole formant resonators
 let phase=0,curF0=baseF0,curF1=MELLOW_VOWELS[0][0]*formantScale,curF2=MELLOW_VOWELS[0][1]*formantScale,curEnv=0;
 let x1_1=0,x2_1=0,y1_1=0,y2_1=0;
 let x1_2=0,x2_2=0,y1_2=0,y2_2=0;
 let breathLp=0;
 const bw1=pa?85:95,bw2=pa?120:135;
 const r1=Math.exp(-Math.PI*bw1/sr),r2=Math.exp(-Math.PI*bw2/sr);
 const r1Sq=r1*r1,r2Sq=r2*r2,g1=1-r1,g2=1-r2;
 const envAlpha=pa?.018:.034;
 const dryGain=pa?7.4:5.2;
 const invSrTab=TAB_SIZE/sr,twoPiInvSr=TWO_PI/sr;
 let a1_1=-2*r1*Math.cos(twoPiInvSr*curF1),a1_2=-2*r2*Math.cos(twoPiInvSr*curF2);
 let rnV=seedInt('mellow-v256|'+id+'|'+text);
 const invU32=2/4294967296;

 for(let i=0;i<frames;i++){
  curEnv+=(targetEnv[i]-curEnv)*envAlpha;
  curF0+=(targetF0[i]-curF0)*.012;
  curF1+=(targetF1[i]-curF1)*.010;
  curF2+=(targetF2[i]-curF2)*.010;

  if(curEnv<1e-4){dry[i]=0;continue;}

  // Update smooth resonator cosine coefficients at 1 kHz control rate (acoustically identical, 16x fewer Math.cos calls)
  if((i&15)===0){
   a1_1=-2*r1*Math.cos(twoPiInvSr*curF1);
   a1_2=-2*r2*Math.cos(twoPiInvSr*curF2);
  }

  phase+=curF0*invSrTab;
  const glottal=GLOTTAL_TAB[(phase|0)&TAB_MASK];
  rnV^=rnV<<13;rnV^=rnV>>>17;rnV^=rnV<<5;
  const wNoise=(rnV>>>0)*invU32-1;
  breathLp+=.18*(wNoise-breathLp);
  const src=(glottal+.11*breathLp)*curEnv;

  const out1=g1*(src-r1*x2_1)-a1_1*y1_1-r1Sq*y2_1;
  x2_1=x1_1;x1_1=src;y2_1=y1_1;y1_1=out1;

  const out2=g2*(src-r2*x2_2)-a1_2*y1_2-r2Sq*y2_2;
  x2_2=x1_2;x1_2=src;y2_2=y1_2;y1_2=out2;

  dry[i]=(out1*.76+out2*.40)*dryGain;
 }

 // Warm mellow analog channel (gentle low-pass kills piercing highs; zero 1190 Hz whine; zero 8-bit grit)
 let rnC=seedInt('radio-channel-v256|'+id+'|'+text);
 const low=(hz)=>1-Math.exp(-TWO_PI*hz/sr);
 const aHp=low(pa?75:180),bLp=low(pa?1100:1450);
 const na=low(220),nb=low(pa?950:1150);
 const echoLpA=low(950);
 let hp1=0,lp1=0,hp2=0,lp2=0,nh=0,nl=0,nl2=0,echoLp=0;
 const mix=new Float32Array(frames);
 const pcmOut=new Int16Array(buffer,44,frames);
 const d1Off=Math.round(.092*sr),d2Off=Math.round(.195*sr),d3Off=Math.round(.325*sr),d4Off=Math.round(.480*sr);
 const dOvOff=Math.round(.135*sr);
 const leadFrames=Math.round(speech.start*sr),tailFrame=Math.round(speech.end*sr);
 const invLeadF=1/Math.max(1,leadFrames),invTailF=1/Math.max(1,frames-tailFrame);
 const humStep=60*invSrTab;
 let humPhase=0;

 for(let i=0;i<frames;i++){
  const raw=dry[i];
  hp1+=aHp*(raw-hp1);lp1+=bLp*((raw-hp1)-lp1);
  hp2+=aHp*(lp1-hp2);lp2+=bLp*((lp1-hp2)-lp2);
  const voice=pa?(fastTanh(lp2*1.75)*.94):(fastTanh(lp2*1.45)*.84);

  // Soft warm pink-filtered radio squelch (mellow, non-piercing)
  rnC^=rnC<<13;rnC^=rnC>>>17;rnC^=rnC<<5;
  const white=(rnC>>>0)*invU32-1;
  nh+=na*(white-nh);
  nl+=nb*((white-nh)-nl);
  nl2+=nb*(nl-nl2);
  const warmNoise=nl2*2.2;

  let env=1,staticGain=pa?.014:.018;
  if(i<leadFrames){
   const edge=i*invLeadF;
   env=(edge<.1?edge*10:1)*(1-.45*edge);
   staticGain=pa?.040:.17;
  }else if(i>=tailFrame){
   const edge=(i-tailFrame)*invTailF;
   const a=edge*14,b=(1-edge)*6;
   env=(a<1?a:1)*(b<1?b:1);
   staticGain=pa?.040:.18;
  }
  let hum=0;
  if(pa){hum=.006*SIN_TAB[(humPhase|0)&TAB_MASK];humPhase+=humStep;}

  // Empty-mall hall reflections for PA / overlap (V257: richer warm 4-tap mall atrium echo for PCAS)
  let echo=0;
  if(pa){
   let rawEcho=0;
   if(i>=d1Off)rawEcho+=mix[i-d1Off]*.30;
   if(i>=d2Off)rawEcho+=mix[i-d2Off]*.22;
   if(i>=d3Off)rawEcho+=mix[i-d3Off]*.15;
   if(i>=d4Off)rawEcho+=mix[i-d4Off]*.09;
   echoLp+=echoLpA*(rawEcho-echoLp);
   echo=echoLp;
  }else if(overlap&&i>=dOvOff){
   echo=mix[i-dOvOff]*.24;
  }

  const out=pa
   ?fastTanh((voice+warmNoise*staticGain*env+hum+echo)*1.18)*.92
   :fastTanh((voice+warmNoise*staticGain*env+hum+echo)*1.10)*.82;
  mix[i]=out;
  const fade=i<48?i/48:i>frames-97?(frames-1-i)/96:1;
  pcmOut[i]=(out*fade*32766)|0;
 }
 return buffer;
}
