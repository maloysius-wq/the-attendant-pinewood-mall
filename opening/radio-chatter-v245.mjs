/** V245: local, original Radio Chatter demo pulse. No TTS, remote assets or speech.
 * Source WAV SHA256: 784fc8a45a75b92e7ce4076e37eb6837d84ca0761d5bf8ef8eb87b2b2ec16f46
 * Extracted 0.300–0.425 s, resampled to 8 kHz unsigned PCM with short edge fades.
 * The author-approved sound supplies the timbre; words only determine cadence.
 */
export const RADIO_SAMPLE_RATE=16000;
const PULSE_8K='gICAgICAgYGAfn6AgYGBgIB/fX+DgH+BgICBfYKAfYCBgYGAgICCgH99f4CCgX9/gIGBgH+Bf3+AgICAgIGBgH+Af4CAgYF/gIB/f4CAgIB/gIGAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGCg4KEg3pydXyBhIWGiImFf3h1dX2HiomIjY+JaUVRcXh6dlil49Gce2licUgtNVV9lp+jqKygiXJnaHmMkY6Mk5uZZzIyX3hzhFiR5N61emlTZEkqK0V0lJ2gqq+mkX5saHWGlJCKj5aZcz0xVnVzh2B33ODBhXFUZFQvLEBqjJufpaqnln9wa3OCkJGPjZOXfUczUHVwhXBp0OLHiXRZYF44Lj5ihpebo6mkmIZ3b3F+jY6IipCUh1U2THR3fnRgveTMkXZiYGdBLzxhg5OYnaOlmod3bXJ7iY+NjI+Si2E8R295enxep+PRnXtoXmxMMzxdfY6UmaKkmop8cW96h42KiYyPj3BEQ2l7d4Nkh9vYqn9zX2xZOTtVdYqUl52hm46AdXF3gYyMh4iOkX9VQlx5eYB0bMLfvIh4ZWhpSDpKaoWRk5ecnpODeXJ0e4eNiYaLkItrSU9wenqCZZLb0J18cWRwX0FCW3eIkZKYnpiMgHdzdYGJi4iJjIuCYUhceXp+e2it3L+Mem1pcFVBSmaAjI+SmJuViX52c3mBiImHiIqMfVtNZHt7gXhttNm3iHpsa29WRVFrgYyQkZSVkoh8d3Z6g4mIhYeKioBhT2N6e4B9bajXuYp7cGpyXklPaH6KjZCVlpOIf3d1eoGGh4WGiYmFblRddnx+gW2NzsSXfnZqc2xSTGB3ho2NkJSTjoR8d3d8goaGhYeJiXtgV2x9fIF8cajPsIh6cG50ZVBWa36KjIyQk5GIf3p4eX6Eh4WEhomIeF5cdH18gXh2scqlhHtxcHRjUlxvf4mLi4+RjoeAenh6f4WGhISGiIZ4Yl5zf32Be3Wrx6WEe3FwdmhXXG5+h4qMj5CNiYF6eHp+g4aEg4SGhnxoYHF9fYF/c5jErol9dm91b11ba3qFioqLjo6Jg316eHyChYWDg4aHg3JiaXp+f4F3gbS5lX96cnR2Z11ldYGHiYqMjYqFgHx6fH+ChIKChIWEfXBrd35+gYB4j66ehX55dXl3bGpzfYKFhoeIh4WCf319foCCgoGBgoOBfHR1fX+AgX5+kZqLgX57e315dHZ7f4KDg4OEg4KBf39/f4CBgYCBgYGAfXt9gICAgH+Bh4eCgH9+f39+fn5/gICAgICAgICAgICAgICAgICAgICAgICAgA==';
export const radioSourceBytes=()=>Uint8Array.from(atob(PULSE_8K),v=>v.charCodeAt(0));
const source=radioSourceBytes();
function seeded(text){
 let n=2166136261;for(const ch of text)n=Math.imul(n^ch.charCodeAt(0),16777619);
 return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296;};
}
export function radioCadence(text,id=''){
 const rand=seeded(id+'|'+text),events=[];let cursor=.13;
 for(const token of text.match(/[A-Za-z0-9]+(?:['’][A-Za-z]+)?|[,.!?;:]/g)||[]){
  if(/^[,.!?;:]$/.test(token)){cursor+=/[.!?]/.test(token)?.24:.13;continue;}
  const count=Math.min(3,Math.max(1,(token.match(/[aeiouy]+/gi)||[]).length));
  const contour=.96+.08*rand();
  for(let i=0;i<count;i++){
   const slot=.14+.045*rand();
   events.push({at:cursor,slot,pitch:contour*(.94+.14*rand()),gain:.62+.22*rand()});
   cursor+=slot;
  }
  cursor+=.035+.045*rand();
 }
 return {events,total:cursor+.14};
}
export function renderRadioWav(text,duration,id=''){
 if(!Number.isFinite(duration)||duration<.1||duration>60)throw RangeError('Invalid radio duration');
 const frames=Math.round(duration*RADIO_SAMPLE_RATE),buffer=new ArrayBuffer(44+frames*2),view=new DataView(buffer);
 const ascii=(at,s)=>{for(let i=0;i<s.length;i++)view.setUint8(at+i,s.charCodeAt(i));};
 ascii(0,'RIFF');view.setUint32(4,36+frames*2,true);ascii(8,'WAVE');ascii(12,'fmt ');
 view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
 view.setUint32(24,RADIO_SAMPLE_RATE,true);view.setUint32(28,RADIO_SAMPLE_RATE*2,true);
 view.setUint16(32,2,true);view.setUint16(34,16,true);ascii(36,'data');view.setUint32(40,frames*2,true);
 const {events,total}=radioCadence(text,id),stretch=duration/total;
 for(const event of events){
  const start=Math.round(event.at*stretch*RADIO_SAMPLE_RATE),step=event.pitch*.5;
  const length=Math.min(Math.floor((source.length-1)/step),Math.floor(event.slot*stretch*RADIO_SAMPLE_RATE*.92),frames-start);
  for(let i=0;i<length;i++){
   const at=i*step,j=Math.floor(at),f=at-j;
   const x=((source[j]*(1-f)+source[j+1]*f)-128)/128;
   const fade=Math.min(1,i/64,(length-1-i)/96);
   view.setInt16(44+2*(start+i),Math.round(x*event.gain*fade*32767),true);
  }
 }
 return buffer;
}
