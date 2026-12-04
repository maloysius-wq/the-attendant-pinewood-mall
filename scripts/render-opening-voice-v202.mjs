import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const script=JSON.parse(await readFile('opening/script.json','utf8'));
const sources=JSON.parse(await readFile('opening/audio/voice-sources-v202.json','utf8'));
const manifest=JSON.parse(await readFile('opening/audio/manifest.json','utf8'));
const temp=await mkdtemp(join(tmpdir(),'pinewood-v202-'));
const hash=b=>createHash('sha256').update(b).digest('hex');
const seed=id=>Math.max(1,parseInt(hash('walkie-v29:'+id).slice(0,7),16));
const duration=p=>Number(JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','json',p],{encoding:'utf8'})).format.duration);
function genuineFx(d){
  const endDelay=Math.max(0,Math.round((d-0.14)*1000));
  return `[0:a]aresample=44100,highpass=f=650,lowpass=f=2150,acompressor=threshold=0.040:ratio=12:attack=1:release=48,equalizer=f=900:t=q:w=1.0:g=4.0,equalizer=f=1550:t=q:w=.82:g=8.0,equalizer=f=2050:t=q:w=.72:g=5.0,acrusher=bits=9:mode=lin:aa=1:mix=.28,aecho=.34:.08:18:.045,loudnorm=I=-22.5:LRA=2.6:TP=-3.0,aresample=44100[voice];[1:a]aresample=44100,highpass=f=760,lowpass=f=3000,volume=.42[bed];[2:a]aresample=44100,highpass=f=820,lowpass=f=3700,atrim=duration=0.135,afade=t=out:st=0.050:d=0.085,volume=.72[s0];[3:a]aresample=44100,highpass=f=820,lowpass=f=3700,atrim=duration=0.145,afade=t=in:st=0:d=0.020,afade=t=out:st=0.065:d=0.080,adelay=${endDelay},volume=.64[s1];[voice][bed][s0][s1]amix=inputs=4:duration=first:dropout_transition=0:normalize=0,alimiter=limit=.86,apad=pad_dur=0.18[out]`;
}
try{
 for(const line of script.lines){
  const id=line.id,url=sources.sources[id],old=manifest.files[id];
  if(!url){assert.equal(old.text,line.text);assert.equal(hash(await readFile('opening/audio/'+old.file)),old.sha256);continue;}
  const source=join(temp,id+'.mp3'),output='opening/audio/'+id+'-v202.ogg';
  const response=await fetch(url,{signal:AbortSignal.timeout(45000)});
  if(!response.ok)throw Error('Approved Crisp source unavailable '+id+' '+response.status);
  const bytes=Buffer.from(await response.arrayBuffer());assert.ok(bytes.length>1000);await writeFile(source,bytes);
  const d=duration(source);assert.ok(d>line.text.split(/\s+/).length/5);
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',source,
   '-f','lavfi','-i','anoisesrc=color=pink:amplitude=.035:r=44100:seed='+seed(id),
   '-f','lavfi','-i','anoisesrc=color=white:amplitude=.080:r=44100:seed='+seed(id+'-start'),
   '-f','lavfi','-i','anoisesrc=color=white:amplitude=.070:r=44100:seed='+seed(id+'-end'),
   '-filter_complex',genuineFx(d),'-map','[out]','-ac','1','-ar','44100','-c:a','libvorbis','-q:a','5',output]);
  const sec=duration(output);assert.ok(sec+.05>=d);
  manifest.files[id]={...old,file:id+'-v202.ogg',text:line.text,sourceVoice:'AI Voice Generator Crisp',sourceDuration:+d.toFixed(3),duration:+sec.toFixed(3),sha256:hash(await readFile(output))};
  console.log('V202_AUDIO',id,d,sec,manifest.files[id].sha256);
 }
 manifest.version=202;manifest.files=Object.fromEntries(script.lines.map(l=>[l.id,manifest.files[l.id]]));
 await writeFile('opening/audio/manifest.json',JSON.stringify(manifest,null,2)+'\n');
}finally{await rm(temp,{recursive:true,force:true});}
