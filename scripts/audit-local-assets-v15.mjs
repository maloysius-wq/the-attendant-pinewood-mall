import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';

const PARTS=[
  'bundle2/part-01.txt','bundle2/part-02.txt','bundle2/part-03.txt',
  'bundle2/p4-1.txt','bundle2/p4-2.txt','bundle2/p4-3.txt','bundle2/p4-4.txt','bundle2/p4-5.txt',
  'bundle2/p5-1.txt','bundle2/p5-2.txt','bundle2/p5-3.txt','bundle2/p5-4.txt','bundle2/p5-5.txt'
];
const PATCHES=[
  ['patches/worldprops-v1.js.txt','applyWorldPropsV1'],
  ['patches/industrial-cc0-v1.js.txt','applyIndustrialCc0V1'],
  ['patches/visual-fixes-v1.js.txt','applyVisualFixesV1'],
  ['patches/store-polish-v2.js.txt','applyStorePolishV2'],
  ['patches/systems-polish-v3.js.txt','applySystemsPolishV3'],
  ['patches/reliability-v4.js.txt','applyReliabilityV4'],
  ['patches/status-lights-v5.js.txt','applyStatusLightsV5'],
  ['patches/audio-immersion-v6.js.txt','applyAudioImmersionV6'],
  ['patches/elevator-rebuild-v7.js.txt','applyElevatorRebuildV7'],
  ['patches/fountain-rebuild-v8.js.txt','applyFountainRebuildV8'],
  ['patches/cassette-castle-rebuild-v9.js.txt','applyCassetteCastleRebuildV9']
];
const TAIL_PATCHES=[
  ['patches/poster-polish-v10.js.txt','applyPosterPolishV10'],
  ['patches/footstep-mix-v11.js.txt','applyFootstepMixV11'],
  ['patches/poster-diversity-v12.js.txt','applyPosterDiversityV12'],
  ['patches/cassette-castle-rebuild-v13.js.txt','applyCassetteCastleRebuildV13'],
  ['patches/cassette-castle-rebuild-v14.js.txt','applyCassetteCastleRebuildV14']
];
const MEDIA_EXT_RE=/\.(?:glb|gltf|bin|png|jpe?g|webp|ogg|mp3|wav)(?:[?#].*)?$/i;
function fail(msg){throw new Error('Local Assets v15 audit failed: '+msg);}
function sha256(bytes){return createHash('sha256').update(bytes).digest('hex');}
function gitBlobSha1(bytes){return createHash('sha1').update(Buffer.from(`blob ${bytes.length}\0`)).update(bytes).digest('hex');}
function normalizeImports(source){return source
  .replace("import { GLTFLoader } from 'https://unpkg.com/three@0.180.0/examples/jsm/loaders/GLTFLoader.js';","import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';")
  .replace("import { EffectComposer } from 'https://unpkg.com/three@0.180.0/examples/jsm/postprocessing/EffectComposer.js';","import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';")
  .replace("import { RenderPass } from 'https://unpkg.com/three@0.180.0/examples/jsm/postprocessing/RenderPass.js';","import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';")
  .replace("import { UnrealBloomPass } from 'https://unpkg.com/three@0.180.0/examples/jsm/postprocessing/UnrealBloomPass.js';","import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';");}
async function loadPatch(path,name){const text=await readFile(path,'utf8');const context=vm.createContext({console});vm.runInContext(`${text}\nthis.__patch=${name};`,context,{filename:path});if(typeof context.__patch!=='function')fail(`${path} missing ${name}`);return context.__patch;}
function replaceFoodCourt(source,replacement){const start=source.indexOf('async function buildFoodCourt(world){'),end=source.indexOf('async function buildMusic(world){',start);if(start<0||end<0)fail('Food Court markers missing');return source.slice(0,start)+replacement.trim()+'\n\n'+source.slice(end);}
async function syntaxCheck(source){const dir=await mkdtemp(join(tmpdir(),'pinewood-local-v15-')),file=join(dir,'runtime.mjs');try{await writeFile(file,source,'utf8');const r=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});if(r.status!==0){process.stderr.write(r.stdout||'');process.stderr.write(r.stderr||'');fail('final localized runtime failed syntax parsing');}}finally{await rm(dir,{recursive:true,force:true});}}

const manifest=JSON.parse(await readFile('assets/vendor/runtime/manifest.json','utf8'));
if(manifest.version!==15)fail('manifest version is not 15');
const entries=Object.entries(manifest.assets||{});
if(entries.length<50)fail(`manifest unexpectedly small: ${entries.length} top-level assets`);
for(const [remote,entry] of entries){
  if(!entry.local?.startsWith('./assets/vendor/runtime/'))fail('invalid local top-level path for '+remote);
  const topPath=entry.local.replace(/^\.\//,'');
  const topBytes=await readFile(topPath);
  if(sha256(topBytes)!==entry.sha256)fail('hash mismatch for '+topPath);
  for(const dep of entry.dependencies||[]){
    const clean=decodeURIComponent(dep.uri.split('#')[0].split('?')[0]).replace(/\\/g,'/');
    const depPath=resolve(dirname(topPath),clean),root=resolve(dirname(topPath));
    if(depPath!==root&&!depPath.startsWith(root+'/'))fail('dependency escapes vendored asset directory: '+dep.uri);
    const depBytes=await readFile(depPath);
    if(sha256(depBytes)!==dep.sha256)fail('dependency hash mismatch for '+depPath);
  }
}
for(const file of [
  'vendor/three/build/three.module.js',
  'vendor/three/build/three.core.js',
  'vendor/three/examples/jsm/loaders/GLTFLoader.js',
  'vendor/three/examples/jsm/postprocessing/EffectComposer.js',
  'vendor/three/examples/jsm/postprocessing/RenderPass.js',
  'vendor/three/examples/jsm/postprocessing/UnrealBloomPass.js',
  'vendor/pako/pako.esm.mjs'
]){const b=await readFile(file);if(!b.length)fail('vendored browser library missing/empty: '+file);}
const threeModule=await readFile('vendor/three/build/three.module.js','utf8');
if(!threeModule.includes("from './three.core.js'"))fail('Three.js r180 module no longer declares expected local three.core.js dependency');
const threeCore=await readFile('vendor/three/build/three.core.js');
if(gitBlobSha1(threeCore)!=='7dcd0fbcbc04b8d9a20ecb96c1ce344cb55150d5')fail('vendored Three.js r180 core blob identity mismatch');

const loader=await readFile('game.js','utf8'),index=await readFile('index.html','utf8');
for(const marker of [
  "const LOCAL_ASSETS_PATCH='./patches/local-assets-v15.js.txt';",
  "const LOCAL_ASSETS_MANIFEST='./assets/vendor/runtime/manifest.json';",
  "import('./vendor/pako/pako.esm.mjs')",
  'applyLocalAssetsV15Runtime(cassetteV14Source,localAssetsPatch,localAssetsManifest)',
  'const storyV17Source=await applyStoryFoundationV17Runtime('
])if(!loader.includes(marker))fail('game.js local-v15 marker missing: '+marker);
for(const forbidden of ['cdn.jsdelivr.net/npm/pako','unpkg.com/three@','cdn.jsdelivr.net/npm/three@'])if(loader.includes(forbidden))fail('game.js still contains remote browser dependency: '+forbidden);
if(!index.includes('"three":"./vendor/three/build/three.module.js"')||!index.includes('"three/addons/":"./vendor/three/examples/jsm/"'))fail('index local Three.js import map missing');
for(const forbidden of ['unpkg.com/three@','cdn.jsdelivr.net/npm/three@'])if(index.includes(forbidden))fail('index still contains remote Three.js dependency: '+forbidden);

const payload=(await Promise.all(PARTS.map(p=>readFile(p,'utf8')))).map(t=>t.trim()).join('');
let source=normalizeImports(gunzipSync(Buffer.from(payload,'base64')).toString('utf8'));
for(const [path,name] of PATCHES)source=(await loadPatch(path,name))(source);
source=replaceFoodCourt(source,await readFile('patches/foodcourt-v3.js.txt','utf8'));
for(const [path,name] of TAIL_PATCHES)source=(await loadPatch(path,name))(source);
const localPatch=await loadPatch('patches/local-assets-v15.js.txt','applyLocalAssetsV15');
source=localPatch(source,manifest);

const surviving=(source.match(/https:\/\/[^'"`\\s)]+/g)||[]).filter(u=>MEDIA_EXT_RE.test(u));
if(surviving.length)fail('external runtime media URLs survived: '+[...new Set(surviving)].join(', '));
const modelStart=source.indexOf('const MODEL_URLS={'),modelEnd=source.indexOf('\n};',modelStart);
if(modelStart<0||modelEnd<0)fail('MODEL_URLS section missing');
if(source.slice(modelStart,modelEnd).includes('https://'))fail('MODEL_URLS still contains remote URL');
const texStart=source.indexOf('const TEXTURE_SETS={'),texEnd=source.indexOf('\n};',texStart);
if(texStart<0||texEnd<0)fail('TEXTURE_SETS section missing');
if(source.slice(texStart,texEnd).includes('https://'))fail('TEXTURE_SETS still contains remote URL');
if(source.includes("FOUNTAIN_PH_BASE+'/'+assetId"))fail('old dynamic remote fountain texture loader survived');
if(!source.includes('FOUNTAIN_LOCAL_PBR='))fail('localized fountain PBR map missing');
if(!source.includes('./assets/vendor/runtime/'))fail('localized runtime paths missing');
for(const protectedMarker of [
  "assetModel:'kenney-imported-freight-elevator-v2'",'physicalBlock:false','footprintRadius:1.64',
  "tag:'perimeter-rack-v14'",'inCassetteCastle?.62:1',"gain=(sprint?.14:.09)",
  'window.__PINEWOOD_VISUAL_READY__=true'
])if(!source.includes(protectedMarker))fail('protected pre-v15 runtime marker missing: '+protectedMarker);
await syntaxCheck(source);
console.log(`Local Assets v15 PASS: ${entries.length} top-level assets plus dependencies are present and hash-verified; Three.js/Pako are local including the exact pinned Three.js r180 core dependency; final runtime model, PBR, music and authored asset loads contain no external media URL; protected v14/elevator/fountain/audio invariants survive; syntax is valid.`);

// V184 uses the same previously approved local source archive, never remote runtime media.
const wrappedBytes=await readFile('review/attendant-v181/wrapped-source.zip');if(sha256(wrappedBytes)!=='ae8e0203e6b887dcc072521ca5a04c96858280a25e4b4559f1fc1e3669c4ca92')fail('V184 Wrapped archive hash mismatch');
const wrappedRuntime=await readFile('mall/attendant-runtime-v184.js','utf8');if(!wrappedRuntime.includes("new URL('../review/attendant-v181/wrapped-source.zip',import.meta.url)")||/https?:\/\//.test(wrappedRuntime))fail('V184 non-local creature dependency');
for(const path of ['vendor/three/examples/jsm/loaders/FBXLoader.js','vendor/three/examples/jsm/utils/SkeletonUtils.js','vendor/three/examples/jsm/libs/fflate.module.js'])if(!(await readFile(path)).length)fail('V184 local loader missing '+path);
console.log('V184 authentic local archive PASS');

// V210: exact approved pinned audio inputs; only same-origin reviewed recordings.
const attendantAudioManifest=JSON.parse(await readFile('review/attendant-v208/assets/manifest.json','utf8'));
const attendantAudioCode=await readFile('mall/attendant-audio-v210.js','utf8');
if(!attendantAudioCode.includes("new URL('../review/attendant-v208/assets/',import.meta.url)")||/https?:\/\//.test(attendantAudioCode))fail('V210 nonlocal Attendant audio');
if(attendantAudioManifest.sources.length!==12)fail('V210 recording count');
for(const s of attendantAudioManifest.sources){for(const [file,hash]of [[s.raw,s.sha256],[s.processed,s.processedSha256]])if(sha256(await readFile('review/attendant-v208/assets/'+file))!==hash)fail('V210 input hash '+file);if(!attendantAudioCode.includes(s.sha256)||!attendantAudioCode.includes(s.processedSha256))fail('V210 source pin '+s.id);}
for(const s of attendantAudioManifest.steps)if(sha256(await readFile('review/attendant-v208/assets/'+s.file))!==s.sha256)fail('V210 legacy footstep pin '+s.file);
console.log('V210_AUDIO_LOCAL_PASS');
const deathAsset=await readFile('review/death-v214/assets/631555-error.ogg');if(sha256(deathAsset)!=='ba9b44ff6f8affc7952ef16e5bddc4891b3bfe3e1fe089f4397aedd636e43661')fail('V218 final error clip hash mismatch');
const deathCode=await readFile('mall/death-runtime-v218.js','utf8');if(!deathCode.includes("new URL('../review/death-v214/assets/631555-error.ogg',import.meta.url)")||/https?:\/\//.test(deathCode))fail('V218 nonlocal death audio');console.log('V218_DEATH_LOCAL_PASS');

const echoCodeV211=await readFile('mall/attendant-echo-v211.mjs','utf8');if(/https?:\/\//.test(echoCodeV211))fail('V211 remote reflection dependency');

// V236 owner-provided UI recordings are pinned to the local runtime module.
const menuAudioCode=await readFile('mall/menu-audio-v236.js','utf8');
for(const [file,hash] of [['menuhover.wav','140817c9875b8164e6c27fba90df5f1557233565442d5bdf9613da18ca9097b2'],['menuclick.ogg','0db26c324af42109b9f5f1c6fff0d6c6021a3517b3da8b06aa25c702248d92de']]){
 if(sha256(await readFile('assets/audio/menu-v236/'+file))!==hash||!menuAudioCode.includes(hash)||!menuAudioCode.includes("new URL('../assets/audio/menu-v236/"+file+"',import.meta.url)"))fail('V236 local menu recording pin '+file);
}
if(/https?:\/\//.test(menuAudioCode)||!index.includes('./mall/menu-audio-v236.js?v=244'))fail('V236 menu audio nonlocal or not mounted');
console.log('V236_MENU_AUDIO_LOCAL_PASS');

const titleStartHashV237='0866e94c66e07e8138294f6a648b33bef92e16fc3980add862d4a67cf12c354f';
if(sha256(await readFile('assets/audio/menu-v237/menustart.ogg'))!==titleStartHashV237||!menuAudioCode.includes(titleStartHashV237)||!menuAudioCode.includes("new URL('../assets/audio/menu-v237/menustart.ogg',import.meta.url)"))fail('V237 menu start audio pin');
console.log('V237_TITLE_START_LOCAL_PASS');

// V238 exact approved in-game exterior capture and local shared loading UI.
const loadingArtV238='assets/ui/loading-v241/pinewood-front.jpg';
const captureV241=JSON.parse(await readFile('assets/ui/loading-v241/capture.json','utf8'));
if(captureV241.sha256!=='a105e0c1534fe5593e76ca3b768c86329e5df709c7ab9c942b4c42c92e96145c'||sha256(await readFile(loadingArtV238))!==captureV241.sha256||captureV241.width!==1280||captureV241.height!==720||captureV241.sourceCommit!=='e9178ec0ef2d46242bcd9dcdfa3c1152d8bbf69e')fail('V241 current exterior capture hash or source');
if((index.match(/src="\.\/assets\/ui\/loading-v241\/pinewood-front\.jpg"/g)||[]).length!==2||!index.includes('./mall/loading-screen-v238.css?v=241')||!index.includes('./mall/loading-screen-v238.js?v=238'))fail('V238 shared local loader assets not mounted twice');
const loadingCssV238=await readFile('mall/loading-screen-v238.css','utf8');if(/url\(\s*['"]?https?:\/\//i.test(loadingCssV238))fail('V238 nonlocal loading artwork');
console.log('V238_LOADING_LOCAL_PASS');

// V239 reuses the exact local menu face and no additional runtime assets.
if(gitBlobSha1(await readFile('opening/fonts/VCR_OSD_MONO_1.001.ttf'))!=='dcca687a434d5c7b6a3027e65e0b7d8728b25c71')fail('V239 original VCR font pin');
for(const path of ['mall/security-optics-v239.css','mall/security-optics-v239.js']){if(!index.includes('./'+path+'?v=240')||/https?:\/\//.test(await readFile(path,'utf8')))fail('V239 local HUD mount '+path);}
console.log('V239_OPTICS_LOCAL_PASS');

// V242 reuses the exact local opening font and shared cinematic caption CSS.
const subtitleCodeV242=await readFile('mall/subtitle-style-v242.js','utf8');
if(!index.includes('./mall/subtitle-style-v242.js?v=247')||/https?:\/\//.test(subtitleCodeV242))fail('V242 local subtitle adapter');
console.log('V242_SUBTITLE_LOCAL_PASS');

// V243 first-paint gate is present in static HTML, before the title module.
if(!index.includes('data-title-stage-v243="loading"')||!index.includes('<main id="menu" inert>')||!index.includes('./mall/title-menu-v235.js?v=243'))fail('V243 title first paint gate missing');
console.log('V243_TITLE_GATE_LOCAL_PASS');

// V244 uses existing local font, SVG distress and menu recordings.
const pauseCSSV244=await readFile('mall/pause-menu-v244.css','utf8');
if(!index.includes('./mall/pause-menu-v244.css?v=244')||/https?:\/\//.test(pauseCSSV244)||!pauseCSSV244.includes('Pinewood VCR OSD')||!menuAudioCode.includes("'pauseScreen'"))fail('V244 local pause presentation');
console.log('V244_PAUSE_LOCAL_PASS');

// V245 radio audio is synthesized from the original embedded sample, not fetched.
const radioV245=await readFile('opening/radio-chatter-v245.mjs','utf8');
const introV245=await readFile('opening/intro-v65.js','utf8');
if(!index.includes('./opening/intro-v65.js?v=263')||/https?:\/\//.test(radioV245)||!introV245.includes("./radio-chatter-v245.mjs?v=263")||!introV245.includes("URL.revokeObjectURL(url)"))fail('V245 local generated radio');
console.log('V245_RADIO_LOCAL_PASS');

if(!radioV245.includes('RADIO_LEAD_SECONDS=.24,RADIO_TAIL_SECONDS=.32')||!introV245.includes('radioSpeechWindow(this.voiceSeconds)'))fail('V246 radio squelch/caption window');
console.log('V246_RADIO_SQUELCH_LOCAL_PASS');

const dialogueV247=await readFile('mall/dialogue-runtime-v247.mjs','utf8');
if(/https?:\/\//.test(dialogueV247)||!loader.includes('patchDialogueV247(unifiedSource)')||!dialogueV247.includes('renderRadioWav(e.text,e.duration,id,profile)')||!introV245.includes('a.volume=RENEE_FILM_GAIN_V248'))fail('V247 shared local dialogue and gain');
console.log('V247_SHARED_DIALOGUE_PASS');

if(!loader.includes('./mall/dialogue-runtime-v247.mjs?v=263')||!index.includes('./game.js?v=263')||!radioV245.includes('PA_PITCH_RATIO_V248=.5')||!dialogueV247.includes('PA_GAME_GAIN_V248'))fail('V248 local dialogue mix');
console.log('V248_DIALOGUE_MIX_PASS');

const sceneV249=await readFile('opening/scene.js','utf8'),atmosphereV249=await readFile('opening/atmosphere-v178.js','utf8'),stormV249=await readFile('opening/storm-motion-v178.mjs','utf8');
if(!index.includes('id="titleBootV249" role="status"')||!index.includes('#titleScreen[data-title-stage-v243="loading"] #titleBootV249{display:grid}')||!introV245.includes('./scene.js?v=249')||!sceneV249.includes('./atmosphere-v178.js?v=249')||!atmosphereV249.includes('./storm-motion-v178.mjs?v=249')||!stormV249.includes('d.speed=(6+rand()*9)*2'))fail('V249 first-paint spinner and rain speed');
console.log('V249_BOOT_AND_RAIN_PASS');
