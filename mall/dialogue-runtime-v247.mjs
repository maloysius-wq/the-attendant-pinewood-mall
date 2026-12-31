import {renderRadioWav,RADIO_SAMPLE_RATE,RENEE_GAME_GAIN_V248,PA_GAME_GAIN_V248} from '../opening/radio-chatter-v245.mjs?v=269';
import {CHAPTER1_LINES_V247,CHAPTER1_PA_V247,CHAPTER1_TIMING_V247 as T} from '../story/chapter1-dialogue-v247.mjs';
export const RENEE_GAME_GAIN_V247=.585*.70;
export const RENEE_FILM_GAIN_V247=.75*.70;
export function durationV247(text){return Math.max(3.2,Math.min(36,text.trim().split(/\s+/).length/2.55+.9));}
const archived=e=>e?.profile==='cassette'||e?.profile==='recorder';
const pa=new Set(CHAPTER1_PA_V247);
function hash(text){let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(16);}
export function applyCurrentDialogueV247(story,characters,announcements){
 for(const [id,text] of Object.entries(CHAPTER1_LINES_V247)){
  const medium=pa.has(id)?'intercom':'radio';
  story.dialogue[id]={...story.dialogue[id],id,speaker:medium==='radio'?'RENEE':'PA SYSTEM',medium,text};
  const files=medium==='radio'?characters.files:announcements.files;
  files[id]={...files[id],text,duration:durationV247(text),profile:medium==='radio'?'renee':'pa',generator:'v247'};
 }
 for(const entry of Object.values(characters.files))if(!archived(entry))entry.generator='v247';
 for(const entry of Object.values(announcements.files)){entry.generator='v247';entry.profile='pa';}
}
export function prepareDialogueV247(line,chapter,characters,announcements){
 if(line.kind!=='radio'&&line.kind!=='intercom')return line;
 const isPA=line.kind==='intercom',files=isPA?announcements.files:characters.files;
 if(chapter===0&&isPA)line.who='PA SYSTEM';
 if(line.audioKey&&files[line.audioKey]){
  if(files[line.audioKey].generator==='v247'&&CHAPTER1_LINES_V247[line.audioKey])line.text=files[line.audioKey].text;
  return line;
 }
 const id='v247_'+(isPA?'pa_':'radio_')+hash(line.who+'|'+line.text);
 if(!files[id])files[id]={text:line.text,duration:durationV247(line.text),profile:isPA?'pa':'renee',generator:'v247'};
 line.audioKey=id;return line;
}
export function installDialogueAudioV247(audio,story,characters,announcements){
 applyCurrentDialogueV247(story,characters,announcements);
 const originalCharacter=audio.loadCharacterV27.bind(audio),originalPA=audio.loadPcas.bind(audio);
 const wavCache=new Map();
 const renderCached=(id,e,kind)=>{
  const key=kind+':'+id;
  if(wavCache.has(key))return wavCache.get(key);
  const profile=kind==='pcas'?'pa':e.profile==='overlap'?'overlap':'radio';
  const bytes=renderRadioWav(e.text,e.duration,id,profile);
  wavCache.set(key,bytes);
  return bytes;
 };
 const make=(id,e,kind)=>{
  if(!audio.ctx)return null;const key=kind+':'+id;
  if(audio.buffers.has(key))return audio.buffers.get(key);
  const bytes=renderCached(id,e,kind);
  const pcm=new Int16Array(bytes,44),buffer=audio.ctx.createBuffer(1,pcm.length,RADIO_SAMPLE_RATE);
  const dst=buffer.getChannelData(0);for(let i=0;i<pcm.length;i++)dst[i]=pcm[i]/32768;
  audio.buffers.set(key,buffer);
  const telemetry=kind==='pcas'?window.__PINEWOOD_PCAS_V19__:window.__PINEWOOD_AUDIO_V27__;
  if(telemetry)telemetry.loaded=[...audio.buffers.keys()].filter(k=>k.startsWith(kind+':')).length;
  return buffer;
 };
 audio.prewarmChapterDialogueV263=async chapterIdx=>{
  const prefix=`ch${chapterIdx+1}_`;
  const ambPrefix=`ambient_ch${chapterIdx+1}_`;
  const jobs=[];
  for(const [id,e] of Object.entries(characters.files)){
   if(e?.generator==='v247'&&id.startsWith(prefix))jobs.push([id,e,'character']);
  }
  for(const [id,e] of Object.entries(announcements.files)){
   if(e?.generator==='v247'&&(id.startsWith(prefix)||id.startsWith(ambPrefix)))jobs.push([id,e,'pcas']);
  }
  for(const [id,e,kind] of jobs){
   renderCached(id,e,kind);
   if(audio.ctx)make(id,e,kind);
   await new Promise(r=>setTimeout(r,0));
  }
 };
 audio.loadCharacterV27=async id=>{const e=characters.files[id];return e?.generator==='v247'?make(id,e,'character'):originalCharacter(id);};
 audio.loadPcas=async id=>{const e=announcements.files[id];return e?.generator==='v247'?make(id,e,'pcas'):originalPA(id);};
}
export function patchDialogueV247(source){
 const once=(a,b)=>{if(source.split(a).length!==2)throw Error('V247 missing or ambiguous source marker '+a.slice(0,120));source=source.replace(a,b);};
 once('const audio=new AudioSystem();','const audio=new AudioSystem();\nwindow.__PINEWOOD_V70_BRIDGE__.installDialogueAudioV247(audio,STORY_DATA_V17,CHARACTER_VOICE_V27,PCAS_VOICE_V19);');
 once('this.radio();const src=this.ctx.createBufferSource(),g=this.ctx.createGain();src.buffer=buffer;','if(entry.generator!==\'v247\')this.radio();const src=this.ctx.createBufferSource(),g=this.ctx.createGain();src.buffer=buffer;');
 once("const characterGain=(entry.profile==='renee'||entry.profile==='overlap')?.585:.78;","const characterGain=entry.generator==='v247'?"+RENEE_GAME_GAIN_V248+":.78;");
 once('reneeGain:.585,otherCharacterGain:.78','reneeGain:'+RENEE_GAME_GAIN_V248+',otherCharacterGain:.78,paGain:'+PA_GAME_GAIN_V248);
 once('g.gain.value=.98;src.connect(lp);lp.connect(g);g.connect(this.voice);','g.gain.value='+PA_GAME_GAIN_V248+';src.connect(lp);lp.connect(g);g.connect(this.voice);');
 once('const l=this.storyQueue.shift();let duration=l.kind===\'log\'?4400:3400;', "const l=this.storyQueue.shift();window.__PINEWOOD_V70_BRIDGE__.prepareDialogueV247(l,this.levelIndex,CHARACTER_VOICE_V27,PCAS_VOICE_V19);if(this.levelIndex===0&&l.audioKey==='ch1_contractor_registered')this.pcasNamedV247=true;let duration=l.kind==='log'?4400:3400;");
 once("this.queueStory(delay,'intercom','INTERCOM',entry.text,id);return true;","this.queueStory(delay,'intercom',this.levelIndex===0?'PA SYSTEM':'INTERCOM',entry.text,id);return true;");
 once("UI.subtitle('INTERCOM',entry.text,'intercom',duration);return true;","UI.subtitle(this.levelIndex===0?'PA SYSTEM':'INTERCOM',entry.text,'intercom',duration);return true;");
 once("this.storyV17.queueDialogue('ch1_first_power',.8);this.storyV17.queueDialogue('ch1_pcas_hold',2.5);this.storyV17.queueDialogue('ch1_contractor_registered',5.8);","this.storyV17.queueDialogue('ch1_first_power',"+T.firstPower+");this.storyV17.queueDialogue('ch1_pcas_hold',"+T.ordinaryPA+");this.storyV17.queueDialogue('ambient_ch1_initializing',"+T.securityPA+");");
 once("this.storyV17.queueDialogue('ch1_pcas_route_deviation',.8);this.storyV17.queueDialogue('ch1_second_power',10.0);","this.storyV17.queueDialogue('ch1_pcas_route_deviation',"+T.maintenancePage+");this.storyV17.queueDialogue('ch1_contractor_registered',"+T.namedPage+");this.storyV17.queueDialogue('ch1_second_power',"+T.dispatchReaction+");");
 once("if(this.levelIndex===0)this.storyV17.queueDialogue('ch1_power_complete',.8);","if(this.levelIndex===0){this.storyV17.queueDialogue('ch1_power_complete',.8);this.storyV17.queueDialogue('ambient_ch1_clear_public',9);}");
 once("this.storyV17.queueDialogue('ch1_start',.7);","this.storyV17.queueDialogue('ch1_start',9);");
 once("if(this.breakers===0)ids=['ambient_ch1_public_exit','ambient_ch1_initializing','ambient_ch1_clear_public'];\n      else if(this.breakers===1)ids=['ch1_pcas_hold','ambient_ch1_cleanup'];\n      else if(this.breakers===2)ids=['ambient_ch1_camera_view','ambient_ch1_customer_service'];\n      else ids=['ambient_ch1_departure_pending','ambient_ch1_camera_view'];","if(this.breakers===0){this.nextAnnouncement=this.time+rand(24,38);return;}\n      else if(this.breakers===1||!this.pcasNamedV247)ids=['ambient_ch1_public_exit','ambient_ch1_cleanup','ambient_ch1_customer_service'];\n      else if(this.breakers===2)ids=['ambient_ch1_camera_view','ambient_ch1_customer_service'];\n      else ids=['ambient_ch1_departure_pending','ambient_ch1_camera_view'];");
 once('audio.cancelChapterSpeechV152();this.resetState();this.storyVoiceUntilV27=0;','audio.cancelChapterSpeechV152();this.resetState();this.storyVoiceUntilV27=0;this.pcasNamedV247=false;');
 // V264: Prevent duplicate concurrent HTMLAudio play() calls and silence harmless AbortError when paused mid-play.
 once(
  "for(const a of [this.mallTrack,this.mallEchoA,this.mallEchoB,this.threatTrack])if(a?.paused)a.play().catch(err=>{if(!a.userDataWarned){a.userDataWarned=true;console.warn('CC0 music playback will retry after the next user gesture.',err);}});",
  "for(const a of [this.mallTrack,this.mallEchoA,this.mallEchoB,this.threatTrack])if(a?.paused&&!a._playPendingV264){a._playPendingV264=true;Promise.resolve(a.play()).catch(err=>{if(err?.name==='AbortError')return;if(!a.userDataWarned){a.userDataWarned=true;console.warn('CC0 music playback will retry after the next user gesture.',err);}}).finally(()=>{a._playPendingV264=false;});}"
 );
 return source;
}
