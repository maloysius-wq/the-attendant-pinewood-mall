/** V245: local, original Radio Chatter demo pulse. No TTS, remote assets or speech.
 * Source WAV SHA256: 784fc8a45a75b92e7ce4076e37eb6837d84ca0761d5bf8ef8eb87b2b2ec16f46
 * Extracted 0.275–0.450 s, resampled to 8 kHz unsigned PCM with short edge fades.
 * The author-approved sound supplies the timbre; words only determine cadence.
 */
export const RADIO_SAMPLE_RATE=16000;
const PULSE_8K='gICAgIJ+gIGCfH2BgYGAf4GBfod/gYF2hIJ6hoOBgHuEeHyEhX59hYWHeHZ/g4h4hIJ0fo6FeoKKe3p4gI1+eHt/gIiMgnp9dHqSgn6IenN7hoSBj35/eHeDfnqGi4mCdnR+hniAh4iEd32GgIV/dn5/fYWHgH2IfW2EhIGRfnp8fIGDhIJ4eoKGgoB/hYJ4fIOAf3uEhn9/fYF/gIWAfYN+fnp+g4V/gIJ+hXx/g3+Bfn1+g4F9f4OBhoN5fYOAfn6AgoOAfoN/fYGAf36GhYB5eYGDgoOBgX57gIR/f4GAgYF9gn99gIGBgICAgIKAf31/gIKBf3+AgYGAgIF/gICAgICAgYGAf4B/gICBgX+AgH9/gICAgH+AgYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgYKDgoSDeXJ2fYGEhYaJiYR+eHV2foiKiYmOj4hlRFRzeHtzWq/jzZZ6Z2RwRC03WYCXn6Ooq5+HcGdpe42RjoyUm5dhMDVkd3WDVpzm3K54ZlNkRSksSXeWnaGrr6WQfGtpdoiUj4uQl5huOjNadXSGW4Hg37uCb1NmUC4sQ26PnKClqqaUfW9rdIOQkY6Nk5d4RDRVdnGHanHW4cKFc1diWjYuQGaImJykqaOWhXVucoCOjYiLkJSEUTZPdneAcGXG48iMdWBiZT4vP2WFlJiepKSYhnZtc3yKj4yMkJKJXDpLcnh8eV+w486XemVfa0gzPmB/jpSaoqSZiXpwcHuIjYmJjZCObEJGbXt4gmKQ3tWkfnFfbVY4PFh3jJSXnaGajH90cXeCjIyGiI+QfFFCX3t5gXFxyd24hXdjamdFOk1thpKTl52dkYJ5cnV8iI2IhouQiWdHUXN5e4Bkm93MmHtvZHFcQENdeYmRkpmel4t/dnJ2gomLiIqMi4BdSF96eYB5a7Xcu4h6a2pvUkFMaYGNj5KYm5SIfXZzeoKIiYeIiox6WU5nfHuBdXC72LKFemtsblNFU26CjJCRlJWRh3x2dnqEiYiFiIqKfV9QZnt7gXtvr9e1h3pva3FcSVFrgIuNkJWWkod+d3V6goaHhYaJiYRrU2B4fH+AbJTQwZR+dGp0alBNYnmHjY2QlJKNg3t2d3yCh4aFh4mJeV5Ybn18gnpzr8+shnpvbnRiUFdtf4qMjJGTkId+eXh6f4SHhYSGiYd2XV12fX2Cdnm3yKGCe3BxdGFSXnGAiouMkJGOh395eHp/hYaEhIaIhnZhX3V/fYJ5d7DGoYN6cHF2ZlZdcH+Hi42PkI2IgHp4en6DhoSEhYaGe2dhcn19gn50nsSqh311b3VtXFxse4aKioyOjomCfXp4fIKFhYODhoeCcGJre35/gXaFuLeSfnpydXVmXWd2goeJioyNioR/fHp8gIOEgoKEhYR8b2x4fn6Bf3mTrpuEfnl1enZranR9g4aGh4iHhYJ/fX1+gIKCgYKCg4F7c3Z9f4CBfn+TmYmAfnt7fXh0dnuAgoODg4SDgoF/f39/gIGBgIGBgYB9e32AgICAf4GIhoKAf35/fn19fn+AgIGBgYGBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIA=';
const source=Uint8Array.from(atob(PULSE_8K),v=>v.charCodeAt(0)).subarray(200,1250);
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
