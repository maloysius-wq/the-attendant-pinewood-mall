import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp, rm, access } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import { patchBelowGradeV250 } from '../mall/below-grade-overhaul-v250.mjs';
import { restoreChapter1PickupV137 } from '../mall/chapter1-workorder-v137.js';
import { restoreChapter1StealthPickupsV139 } from '../mall/chapter1-stealth-v139.js';
import { paceOriginalDecoyBeepV146 } from '../mall/chapter1-decoy-response-v146.mjs';
import { patchStoryStaffRecognitionV151 } from '../mall/staff-recognition-source-v151.mjs';
import { patchChapterHandoffVoiceV152 } from '../mall/chapter-handoff-voice-v152.mjs';
import { patchAttendantSourceV184 } from '../mall/attendant-rules-v184.mjs';
import { patchAttendantAudioV210 } from '../mall/attendant-audio-rules-v210.mjs';
import { patchStrideSourceV200 } from '../mall/stride-v200.mjs';
import { patchDeathSourceV218 } from '../mall/death-rules-v218.mjs';
import { patchDialogueV247 } from '../mall/dialogue-runtime-v247.mjs';
import { constructPhysicalShell } from '../mall/physical-shell-v67.mjs';
import { buildGameplayLayoutV70, shortestRouteV70 } from '../mall/gameplay-layout-v70.mjs';
import { storyTargetV70 } from '../mall/story-placement-v70.mjs';

const PARTS = [
  'bundle2/part-01.txt', 'bundle2/part-02.txt', 'bundle2/part-03.txt',
  'bundle2/p4-1.txt', 'bundle2/p4-2.txt', 'bundle2/p4-3.txt', 'bundle2/p4-4.txt', 'bundle2/p4-5.txt',
  'bundle2/p5-1.txt', 'bundle2/p5-2.txt', 'bundle2/p5-3.txt', 'bundle2/p5-4.txt', 'bundle2/p5-5.txt'
];
const PATCHES = [
  ['patches/worldprops-v1.js.txt', 'applyWorldPropsV1'],
  ['patches/industrial-cc0-v1.js.txt', 'applyIndustrialCc0V1'],
  ['patches/visual-fixes-v1.js.txt', 'applyVisualFixesV1'],
  ['patches/store-polish-v2.js.txt', 'applyStorePolishV2'],
  ['patches/systems-polish-v3.js.txt', 'applySystemsPolishV3'],
  ['patches/reliability-v4.js.txt', 'applyReliabilityV4'],
  ['patches/status-lights-v5.js.txt', 'applyStatusLightsV5'],
  ['patches/audio-immersion-v6.js.txt', 'applyAudioImmersionV6'],
  ['patches/elevator-rebuild-v7.js.txt', 'applyElevatorRebuildV7'],
  ['patches/fountain-rebuild-v8.js.txt', 'applyFountainRebuildV8'],
  ['patches/cassette-castle-rebuild-v9.js.txt', 'applyCassetteCastleRebuildV9']
];
const TAIL = [
  ['patches/poster-polish-v10.js.txt', 'applyPosterPolishV10'],
  ['patches/footstep-mix-v11.js.txt', 'applyFootstepMixV11'],
  ['patches/poster-diversity-v12.js.txt', 'applyPosterDiversityV12'],
  ['patches/cassette-castle-rebuild-v13.js.txt', 'applyCassetteCastleRebuildV13'],
  ['patches/cassette-castle-rebuild-v14.js.txt', 'applyCassetteCastleRebuildV14']
];

async function loadPatch(path, name) {
  const text = await readFile(path, 'utf8');
  const ctx = vm.createContext({ console });
  vm.runInContext(`${text}\nthis.__patch=${name};`, ctx, { filename: path });
  return ctx.__patch;
}

function buildBelowGradeGrid() {
  const walk = new Set();
  const carveRect = (x1, z1, x2, z2) => {
    for (let z = Math.min(z1, z2); z <= Math.max(z1, z2); z++) {
      for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) walk.add(`${x},${z}`);
    }
  };
  // Exact carveChapter(world, 1) rectangles
  carveRect(-24, -2, 24, 2); carveRect(-20, -17, -16, 2); carveRect(-7, -2, -3, 18);
  carveRect(7, -18, 11, 2); carveRect(17, -2, 21, 18);
  carveRect(-18, -17, 9, -13); carveRect(-5, 14, 19, 18);
  carveRect(-24, 7, -5, 10); carveRect(9, 7, 21, 10);
  carveRect(-29, -10, -21, -4); carveRect(-24, -7, -21, -5);
  carveRect(20, -16, 29, -7); carveRect(20, -7, 21, -2);
  carveRect(-15, 20, -3, 29); carveRect(-8, 18, -6, 20);
  carveRect(23, 17, 28, 19); carveRect(21, 17, 23, 18);
  return {
    walkable: (x, z) => walk.has(`${Math.floor(x + 0.5)},${Math.floor(z + 0.5)}`),
    hasWallBetween: (ax, az, bx, bz) => {
      const a = walk.has(`${Math.floor(ax + 0.5)},${Math.floor(az + 0.5)}`);
      const b = walk.has(`${Math.floor(bx + 0.5)},${Math.floor(bz + 0.5)}`);
      return a !== b;
    }
  };
}

async function loadStoryData() {
  const paths = ['story/characters.js', 'story/evidence.js', 'story/chapters.js', 'story/timeline.js', 'story/dialogue.js'];
  let code = '';
  for (const path of paths) code += (await readFile(path, 'utf8')).replace(/export const /g, 'const ') + '\n';
  code += (await readFile('story/story-data.js', 'utf8')).replace(/^import .*$/gm, '').replace(/export const /g, 'const ') + '\nthis.__story=STORY_DATA_V17;';
  const ctx = vm.createContext({});
  vm.runInContext(code, ctx, { filename: 'story/story-data.v250.test.js' });
  return JSON.parse(JSON.stringify(ctx.__story));
}

test('patchBelowGradeV250 assembles cleanly and passes syntax check', async () => {
  const payload = (await Promise.all(PARTS.map((p) => readFile(p, 'utf8')))).map((v) => v.trim()).join('');
  let source = gunzipSync(Buffer.from(payload, 'base64')).toString('utf8')
    .replace("import { GLTFLoader } from 'https://unpkg.com/three@0.180.0/examples/jsm/loaders/GLTFLoader.js';", "import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';")
    .replace("import { EffectComposer } from 'https://unpkg.com/three@0.180.0/examples/jsm/postprocessing/EffectComposer.js';", "import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';")
    .replace("import { RenderPass } from 'https://unpkg.com/three@0.180.0/examples/jsm/postprocessing/RenderPass.js';", "import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';")
    .replace("import { UnrealBloomPass } from 'https://unpkg.com/three@0.180.0/examples/jsm/postprocessing/UnrealBloomPass.js';", "import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';");

  for (const [p, fn] of PATCHES) source = (await loadPatch(p, fn))(source);
  const s = source.indexOf('async function buildFoodCourt(world){');
  const e = source.indexOf('async function buildMusic(world){', s);
  source = source.slice(0, s) + (await readFile('patches/foodcourt-v3.js.txt', 'utf8')).trim() + '\n\n' + source.slice(e);
  for (const [p, fn] of TAIL) source = (await loadPatch(p, fn))(source);

  const localManifest = JSON.parse(await readFile('assets/vendor/runtime/manifest.json', 'utf8'));
  source = (await loadPatch('patches/local-assets-v15.js.txt', 'applyLocalAssetsV15'))(source, localManifest);
  source = (await loadPatch('patches/retail-geometry-v16.js.txt', 'applyRetailGeometryV16'))(source);
  const story = await loadStoryData();
  source = (await loadPatch('patches/story-foundation-v17.js.txt', 'applyStoryFoundationV17'))(source, story);
  source = (await loadPatch('patches/chapter1-story-v18.js.txt', 'applyChapter1StoryV18'))(source);
  const voiceManifest = JSON.parse(await readFile('assets/audio/pa/manifest.json', 'utf8'));
  source = (await loadPatch('patches/pcas-voice-v19.js.txt', 'applyPcasVoiceV19'))(source, voiceManifest);
  source = (await loadPatch('patches/chapter1-pcas-escalation-v20.js.txt', 'applyChapter1PcasEscalationV20'))(source);
  source = (await loadPatch('patches/chapter2-below-grade-v21.js.txt', 'applyChapter2BelowGradeV21'))(source);
  source = (await loadPatch('patches/chapter3-eyes-security-v22.js.txt', 'applyChapter3EyesSecurityV22'))(source);
  source = (await loadPatch('patches/chapter3-east-wing-handoff-v22b.js.txt', 'applyChapter3EastWingHandoffV22B'))(source);
  source = (await loadPatch('patches/chapter3-security-readability-v22c.js.txt', 'applyChapter3SecurityReadabilityV22C'))(source);
  source = (await loadPatch('patches/chapter3-security-readability-v22d.js.txt', 'applyChapter3SecurityReadabilityV22D'))(source);
  source = (await loadPatch('patches/chapter4-east-wing-v23.js.txt', 'applyChapter4EastWingV23'))(source);
  source = (await loadPatch('patches/chapter4-east-wing-readability-v23b.js.txt', 'applyChapter4EastWingReadabilityV23B'))(source);
  source = (await loadPatch('patches/chapter5-accountability-v24.js.txt', 'applyChapter5AccountabilityV24'))(source);
  source = (await loadPatch('patches/chapter6-last-shift-v25.js.txt', 'applyChapter6LastShiftV25'))(source);
  source = (await loadPatch('patches/production-readability-v26.js.txt', 'applyProductionReadabilityV26'))(source);
  source = (await loadPatch('patches/freight-elevator-reliability-v28.js.txt', 'applyFreightElevatorReliabilityV28'))(source);
  source = (await loadPatch('patches/arcade-rebuild-v30.js.txt', 'applyArcadeRebuildV30'))(source);
  const charManifest = JSON.parse(await readFile('assets/audio/characters/manifest.json', 'utf8'));
  source = (await loadPatch('patches/audio-direction-v27.js.txt', 'applyAudioDirectionV27'))(source, charManifest);
  source = (await loadPatch('patches/unified-mall-v70.js.txt', 'applyUnifiedMallV70'))(source);
  source = restoreChapter1PickupV137(source);
  source = restoreChapter1StealthPickupsV139(source);
  source = paceOriginalDecoyBeepV146(source);
  source = patchStoryStaffRecognitionV151(source);
  source = patchChapterHandoffVoiceV152(source);
  source = patchAttendantSourceV184(source);
  source = patchAttendantAudioV210(source);
  source = patchStrideSourceV200(source);
  source = patchDeathSourceV218(source);
  source = patchDialogueV247(source);
  source = patchBelowGradeV250(source);

  assert.ok(source.includes('window.__PINEWOOD_CH2_V250__={version:250'));
  assert.ok(source.includes('applyBasementAtmosphereV250(world)'));
  assert.ok(source.includes('addBasementSignageV250(world)'));
  assert.ok(source.includes('addFloodBarrierV250(world,9,-5.15)'));
  assert.ok(source.includes('setCabinetDoors(c,.42)') && source.includes('new THREE.Vector3(0,1.56,.20)'), 'V263 cabinet doors must stay cracked ajar with eye centered in upper compartment');
  assert.ok(source.includes('_playPendingV264') && source.includes("err?.name==='AbortError'"), 'V264 music starter must guard pending play() and ignore AbortError');
  assert.ok(source.includes('startB1LiftExitV267(o)') && source.includes('updateB1LiftExitV267(dt)') && source.includes('!audio.voiceBusyV27()'), 'V267 Level 2 lift exit must animate boarding, Attendant close call, and wait for Renee to finish speaking');
  assert.ok(source.includes('startCh3ExitV269(o)') && source.includes('updateCh3ExitV269(dt)'), 'V269 Chapter 3 East Wing fire door exit must wait for Renee to finish ch3_exit');
  assert.ok(source.includes('startB1ArrivalV270()') && source.includes('updateB1ArrivalV270(dt)'), 'V270 Chapter 2 must animate stepping out of the Freight Elevator');
  assert.ok(source.includes('startCh3ArrivalV270()') && source.includes('updateCh3ArrivalV270(dt)'), 'V270 Chapter 3 must animate stepping out of the North Service Lift');
  assert.ok(source.includes('ch3_cam_relay_v270') && source.includes('ch3_luis_key_v270') && source.includes('ch3_sec_door_v270'), 'V270 Chapter 3 Option A surveillance loop must be wired');
  assert.ok(source.includes('openEvidenceOverlayV269'), 'V269 note/tape pickup must open paused evidence overlay');
  assert.ok(source.includes('openCctvTerminalV271'), 'V271 CCTV console must open interactive live 3D surveillance terminal');
  assert.ok(!source.includes("UI.subtitle('THE LAST SHIFT',o.userData.text,'log',5200)"), 'V269 must replace old bottom popup on note/tape pickup');
  assert.ok(!source.includes('alongZ?new THREE.Vector3(.35,2.8,5.35):new THREE.Vector3(5.35,2.8,.35)'), 'V268 makeShutter must use hollow steel frame jambs instead of a solid black blocking wall');
  assert.ok(source.includes('1. Inspect the CCTV console on the north Security wall'), 'V269 Chapter 3 objectives must be clear and sequential');
  assert.ok(!source.includes('[-27,-6],[-25,-8],[-5,22],[25,-10],[15,16]'));

  const dir = await mkdtemp(join(tmpdir(), 'pinewood-v250-'));
  const file = join(dir, 'runtime.mjs');
  try {
    await writeFile(file, source, 'utf8');
    const res = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    assert.equal(res.status, 0, res.stderr || 'syntax check failed');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('all V250 switches, breakers, and signs sit flush against real walls and walkways stay clear', () => {
  const grid = buildBelowGradeGrid();
  // Switches & breakers must be inside a walkable cell AND backed by a solid wall
  const wallMounts = [
    ['Relay D', -20.38, -11.0, -21.0, -11.0],
    ['Relay E', 9.0, -18.38, 9.0, -19.0],
    ['Feeder 4', -27.0, -10.36, -27.0, -11.0],
    ['Sump 2', -8.0, 29.36, -8.0, 30.0]
  ];
  for (const [name, x, z, wx, wz] of wallMounts) {
    assert.equal(grid.walkable(x, z), true, `${name} must be inside walkable space`);
    assert.equal(grid.hasWallBetween(x, z, wx, wz), true, `${name} must be mounted against a real wall`);
  }

  // Directional signs must sit on real walls, never in open doorway throats
  const signs = [
    ['Spine West', -2.2, -2.42, -2.2, -3.0],
    ['Spine East', 2.2, -2.42, 2.2, -3.0],
    ['Spine South', -16.0, 2.42, -16.0, 3.0],
    ['Loading Bay', -15.58, -6.0, -15.0, -6.0],
    ['Relay D Sign', -20.42, -11.0, -21.0, -11.0],
    ['Maintenance Sign', -4.5, 18.42, -4.5, 19.0],
    ['Security Sign', 19.58, -4.5, 19.0, -4.5],
    ['Service Lift Sign', 21.42, 15.5, 22.0, 15.5]
  ];
  for (const [name, x, z, wx, wz] of signs) {
    assert.equal(grid.walkable(x, z), true, `${name} must face into walkable space`);
    assert.equal(grid.hasWallBetween(x, z, wx, wz), true, `${name} must sit on a real wall`);
  }

  // Main walkway centerlines must remain walkable (no machine banks or crates placed there)
  const centerlines = [
    [0, 0], [-18, -8], [-18, -15], [6, 15.6], [15, 16], [-11.3, 24.4], [-26.3, -7.2], [25, -10]
  ];
  for (const [x, z] of centerlines) {
    assert.equal(grid.walkable(x, z), true, `walkway (${x}, ${z}) must be walkable`);
  }
});

test('V260 scratch-rebuilt Below Grade parses cleanly, uses local assets, moves Relay E beyond flood, and sculpts Gavin', async () => {
  const sceneCheck = spawnSync(process.execPath, ['--check', 'mall/below-grade-v260.js'], { encoding: 'utf8' });
  assert.equal(sceneCheck.status, 0, sceneCheck.stderr || 'below-grade-v260.js syntax check failed');

  const sceneSrc = await readFile('mall/below-grade-v260.js', 'utf8');
  assert.equal(/https?:\/\//i.test(sceneSrc), false, 'below-grade-v260.js must not contain external URLs');

  const assetRefs = [...sceneSrc.matchAll(/'(assets\/vendor\/[^']+)'/g)].map(m => m[1]);
  assert.ok(assetRefs.length >= 20, 'expected local texture and GLB asset references');
  for (const rel of assetRefs) {
    await access(rel);
  }

  const runtimeV70 = await readFile('mall/story-runtime-v70.js', 'utf8');
  assert.ok(runtimeV70.includes('LEGACY_DROP_CH2_V253'), 'story-runtime-v70 must drop legacy ch2 setpieces');
  assert.ok(runtimeV70.includes('state.water.visible=false'), 'story-runtime-v70 must hide legacy flat blue water');
  assert.ok(runtimeV70.includes('minX:15.75,maxX:16.35,minZ:-93.6,maxZ:-90.4'), 'floodBlocker must seal flooded_walk doorway');

  // V260 strict checks: matching shell material, all 5 blue props + colliders disabled, sculpted Gavin, zero boxed signs
  assert.ok(sceneSrc.includes("getObjectByName('freight_b1_x_16_-116')"), 'closure walls must reuse live B1 shell wall material');
  assert.ok(sceneSrc.includes('buildSculptedGavinRemainsV260') && sceneSrc.includes('LatheGeometry') && sceneSrc.includes('CapsuleGeometry'), 'Gavin remains must use sculpted anatomy');
  assert.ok(sceneSrc.includes('makeHiVisVestTex') && sceneSrc.includes('makeBloodDecalTex'), 'Gavin remains must use weathered vest and feathered blood decal');
  for (const id of ['relay_d_equipment', 'relay_e_equipment', 'feeder_equipment', 'service_floor_panel', 'service_wall_panel']) {
    assert.ok(sceneSrc.includes(id), `must hide blue sci-fi prop and collider: ${id}`);
  }
  assert.ok(!sceneSrc.includes('RESTORE ORDER'), 'must not include over-expositioned worker tutorial text');

  // Verify every lintel stencil in LINTEL_STENCILS_V260 sits cleanly on a real B1 lintel wall face
  const shell = constructPhysicalShell({ level: 'B1', chapter: 2 });
  assert.equal(shell.floorPlates[0]?.material, 'concrete', 'B1 floor slab must use concrete, not retail tile');
  assert.ok(sceneSrc.includes("getObjectByName('floor_basement')") && sceneSrc.includes('matPouredFloor'), 'V261 must swap floor_basement to worn poured concrete');
  assert.ok(sceneSrc.includes('addBoilerChiller') && sceneSrc.includes('addMccIsland') && sceneSrc.includes('addIndustrialRack'), 'V261 must populate dense industrial plant equipment');
  const wallsById = new Map(shell.walls.map(w => [w.id, w]));
  const stencilMatches = [...sceneSrc.matchAll(/\{\s*wallId:\s*'([^']+)',\s*x:\s*([-\d.]+),\s*yOff:\s*([-\d.]+),\s*z:\s*([-\d.]+),/g)];
  assert.ok(stencilMatches.length >= 6, 'expected lintel stencils');
  for (const [, wallId, xs, yOffs, zs] of stencilMatches) {
    const w = wallsById.get(wallId);
    assert.ok(w, `stencil references missing B1 wall: ${wallId}`);
    const x = Number(xs), y = shell.y + Number(yOffs), z = Number(zs);
    const faceDist = Math.abs((w.axis === 'x' ? x : z) - w.at) - w.thickness / 2;
    assert.ok(faceDist >= 0.005 && faceDist <= 0.03, `stencil on ${wallId} must sit ~1cm proud of face (got ${faceDist.toFixed(4)}m)`);
    const spanCoord = w.axis === 'x' ? z : x;
    assert.ok(spanCoord >= w.start && spanCoord <= w.end, `stencil on ${wallId} out of horizontal span`);
    assert.ok(y >= w.bottom + 0.15 && y <= w.top - 0.15, `stencil on ${wallId} out of vertical span`);
  }

  // Verify all 4 mounted B1 switches/breakers sit flush on their real wall inner face (Relay E now beyond flood!)
  const mounts = [
    ['Relay D',  'relay_d_x_-37_-102',       -36.81, 0.07,  1],
    ['Relay E',  'basement_south_-43.00',    -68.30, 0.07, -1],
    ['Feeder 4', 'feeder_room_z_-102_-3.725',-101.79, 0.09, 1],
    ['Sump 2',   'basement_south_-43.00',    -68.32, 0.09, -1]
  ];
  for (const [label, wallId, pos, halfDepth, dir] of mounts) {
    const w = wallsById.get(wallId);
    assert.ok(w, `missing wall ${wallId} for ${label}`);
    const innerFace = w.at + dir * (w.thickness / 2);
    const backFace = pos - dir * halfDepth;
    const gap = dir * (backFace - innerFace);
    assert.ok(gap >= -0.002 && gap <= 0.02, `${label} must sit flush on wall face, not sunk (gap=${gap.toFixed(4)}m)`);
  }

  // Verify physical flood gating: while floodBlocker seals x=16 doorway, West Act-1 goals are reachable
  // while East Act-2 goals (Relay E + Gavin + Keycard) are physically blocked; once drained, all are reachable!
  const layout = buildGameplayLayoutV70({ chapter: 2 });
  const floodGate = { minX: 15.75, maxX: 16.35, minZ: -93.6, maxZ: -90.4 };
  const floodedLayout = {
    ...layout,
    canStand: (x, z, r = 0.26) => {
      if (!layout.canStand(x, z, r)) return false;
      return !(x + r > floodGate.minX && x - r < floodGate.maxX && z + r > floodGate.minZ && z - r < floodGate.maxZ);
    }
  };
  const spawn = layout.spawn;
  const feeder = storyTargetV70({ chapter: 2, type: 'ch2_control_v21', controlId: 'feeder' });
  const relayD = storyTargetV70({ chapter: 2, type: 'breaker', id: 'D' });
  const sump   = storyTargetV70({ chapter: 2, type: 'ch2_control_v21', controlId: 'pump' });
  const ls04   = storyTargetV70({ chapter: 2, type: 'journal', label: 'LS-04' });
  const relayE = storyTargetV70({ chapter: 2, type: 'breaker', id: 'E' });
  const gavin  = storyTargetV70({ chapter: 2, type: 'journal', label: 'GAVIN-TICKET' });
  const keycard= storyTargetV70({ chapter: 2, type: 'key', label: 'Security Keycard' });
  const lift   = storyTargetV70({ chapter: 2, type: 'door' });

  for (const [name, pt] of [['Feeder 4', feeder], ['Relay D', relayD], ['Sump 2', sump], ['LS-04', ls04], ['North Lift', lift]]) {
    assert.ok(shortestRouteV70(floodedLayout, spawn, pt).length > 0, `${name} must be reachable before draining flood`);
  }
  for (const [name, pt] of [['Relay E', relayE], ['Gavin Ticket', gavin], ['Keycard', keycard]]) {
    assert.equal(shortestRouteV70(floodedLayout, spawn, pt).length, 0, `${name} must be physically gated behind flood before Sump 2 drains`);
    assert.ok(shortestRouteV70(layout, spawn, pt).length > 0, `${name} must become reachable once flood drains`);
  }

  // Execute installBelowGradeSceneV260 with real THREE to verify ALL V261 plant colliders keep every route clear!
  const THREE = await import('../vendor/three/build/three.module.js');
  const runnable = sceneSrc
    .replace(/^import .*$/m, 'class GLTFLoader{async loadAsync(){throw 0;}}')
    .replaceAll('import.meta.url', "'file:///C:/'")
    .replace(/export const /g, 'const ')
    .replace(/export function /g, 'function ') + '\nreturn installBelowGradeSceneV260;';
  const installFn = new Function(runnable)();
  const prevWin = globalThis.window, prevDoc = globalThis.document, prevLoad = THREE.TextureLoader.prototype.load;
  globalThis.window = {};
  globalThis.document = {
    createElement: () => ({
      width: 256, height: 256,
      getContext: () => ({
        clearRect() {}, fillRect() {}, strokeRect() {}, beginPath() {}, moveTo() {}, lineTo() {},
        closePath() {}, fill() {}, stroke() {}, arc() {}, ellipse() {}, fillText() {}, save() {}, restore() {},
        translate() {}, scale() {}, measureText: t => ({ width: String(t).length * 16 }),
        createLinearGradient: () => ({ addColorStop() {} }),
        createRadialGradient: () => ({ addColorStop() {} })
      })
    })
  };
  THREE.TextureLoader.prototype.load = (_u, onLoad) => { onLoad?.(); return new THREE.Texture(); };
  try {
    const colliders = layout.colliders.map(c => ({ ...c, disabled: false }));
    const floorMock = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial());
    floorMock.name = 'floor_basement';
    const mallGroup = new THREE.Group();
    mallGroup.add(floorMock);
    const game = {
      scene: new THREE.Scene(),
      world: { root: new THREE.Group(), colliders, navCache: new Map() },
      mallV70: { group: mallGroup },
      ch2V21: {}
    };
    const inst = installFn(game, layout, THREE);
    assert.ok(inst && globalThis.window.__PINEWOOD_CH2_V260__?.concreteFloor, 'V261 concrete floor flag must be set');
    assert.ok(inst.ready && typeof inst.ready.then === 'function', 'V262 must expose awaitable ready promise for loading screen');
    assert.equal(typeof inst.syncLights, 'function', 'V264 must expose syncLights for loading-screen GPU warmup');
    assert.equal(typeof inst.setFreightDoorOpen, 'function', 'V270 must expose setFreightDoorOpen for B1 elevator arrival intro');
    inst.setFreightDoorOpen(1);
    inst.setFreightDoorOpen(0);
    await inst.ready;
    let pointLights = 0, spotLights = 0;
    inst.root.traverse(o => { if (o.isPointLight) pointLights++; if (o.isSpotLight) spotLights++; });
    assert.ok(pointLights <= 4, `V264 B1 must pool PointLights to <=4 to prevent shader bloat (got ${pointLights})`);
    assert.equal(spotLights, 0, `V264 B1 must add 0 extra SpotLights so NUM_SPOT_LIGHTS never recompiles (got ${spotLights})`);
    assert.notEqual(floorMock.material, null, 'floor_basement material swapped to worn concrete');
    const activeCols = colliders.filter(c => !c.disabled);
    const denseLayout = {
      ...layout,
      canStand: (x, z, r = 0.26) => {
        if (!layout.canStand(x, z, r)) return false;
        return !activeCols.some(c => x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ);
      }
    };
    for (const [name, pt] of [
      ['Feeder 4', feeder], ['Relay D', relayD], ['Sump 2', sump], ['LS-04', ls04],
      ['Relay E', relayE], ['Gavin Ticket', gavin], ['Keycard', keycard], ['North Lift', lift],
      ['Cab Spine', { x: 7.3, z: -86.0 }], ['Cab West', { x: -14.6, z: -85.5 }], ['Cab East', { x: 17.3, z: -72.5 }],
      ['Gavin Cam', { x: 28.4, z: -74.8 }]
    ]) {
      assert.equal(denseLayout.canStand(pt.x, pt.z), true, `V261 plant collider obstructs ${name}`);
      assert.ok(shortestRouteV70(denseLayout, spawn, pt).length > 0, `V261 plant collider blocks route to ${name}`);
    }
    inst.dispose();
  } finally {
    THREE.TextureLoader.prototype.load = prevLoad;
    globalThis.window = prevWin;
    globalThis.document = prevDoc;
  }
});

test('V265 Chapter 3 Eyes in Security parses cleanly, uses local assets, pools lights, subdivides Secondary Security, and keeps every route clear', async () => {
  const check = spawnSync(process.execPath, ['--check', 'mall/security-chapter3-v265.js'], { encoding: 'utf8' });
  assert.equal(check.status, 0, check.stderr || 'security-chapter3-v265.js syntax check failed');

  const src = await readFile('mall/security-chapter3-v265.js', 'utf8');
  assert.equal(/https?:\/\//i.test(src), false, 'security-chapter3-v265.js must not contain external URLs');

  const refs = [...src.matchAll(/'(assets\/vendor\/[^']+)'/g)].map(m => m[1]);
  assert.ok(refs.length >= 16, 'expected local texture and GLB asset references');
  for (const rel of refs) await access(rel);

  assert.ok(src.includes('buildSculptedLuisRemainsV265') && src.includes('LatheGeometry') && src.includes('CapsuleGeometry'), 'Luis remains must use sculpted anatomy');
  assert.ok(src.includes('luis.position.set(42.55, y0, -101.42)'), 'V268 Luis must be propped flush against the real south concrete wall');
  assert.ok(src.includes('ctx.measureText(text).width') && src.includes('side: THREE.FrontSide'), 'V268 wall stencils must auto-fit width and use FrontSide');
  assert.ok(src.includes('installGroundWallGapSealerV268'), 'V268 must export ground-floor wall gap sealer');
  assert.ok(src.includes('createLiveCrtMonitorTex') && src.includes('MOTION DETECTED'), 'Primary Security must render live animated CRT feeds');

  const layout = buildGameplayLayoutV70({ chapter: 3 });
  assert.deepEqual([layout.spawn.x, layout.spawn.z], [32, -112], 'Chapter 3 must spawn stepping out of the North Service Lift');

  const THREE = await import('../vendor/three/build/three.module.js');
  const runnable = src
    .replace(/^import .*$/m, 'class GLTFLoader{async loadAsync(){throw 0;}}')
    .replaceAll('import.meta.url', "'file:///C:/'")
    .replace(/export function /g, 'function ') + '\nreturn installSecurityChapter3V265;';
  const installFn = new Function(runnable)();
  const prevWin = globalThis.window, prevDoc = globalThis.document, prevLoad = THREE.TextureLoader.prototype.load;
  globalThis.window = {};
  globalThis.document = {
    createElement: () => ({
      width: 256, height: 256,
      getContext: () => ({
        clearRect() {}, fillRect() {}, strokeRect() {}, beginPath() {}, moveTo() {}, lineTo() {},
        closePath() {}, fill() {}, stroke() {}, arc() {}, ellipse() {}, fillText() {}, save() {}, restore() {},
        translate() {}, scale() {}, measureText: t => ({ width: String(t).length * 16 }),
        createLinearGradient: () => ({ addColorStop() {} }),
        createRadialGradient: () => ({ addColorStop() {} })
      })
    })
  };
  THREE.TextureLoader.prototype.load = (_u, onLoad) => { onLoad?.(); return new THREE.Texture(); };
  try {
    const colliders = layout.colliders.map(c => ({ ...c, disabled: false }));
    const mallGroup = new THREE.Group();
    const dupGate = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial());
    dupGate.name = 'gate_annex_threshold__east_wing_spine';
    const flatLift = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial());
    flatLift.name = 'v187_G_lift_sealed_front';
    const legacyFiles = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial());
    legacyFiles.name = 'furnished_v188_security_files';
    mallGroup.add(dupGate, flatLift, legacyFiles);
    const game = {
      scene: new THREE.Scene(),
      world: { root: new THREE.Group(), colliders, interactables: [], navCache: new Map() },
      mallV70: { group: mallGroup },
      ch3V22: { feeds: [{ id: 'CAM 02', label: 'WEST JUNCTION', bounds: [-29, -11, -111, -43] }, { id: 'CAM 05', label: 'RECEIVING', bounds: [47, 56, -115, -101] }], route: 'west', luisRoot: new THREE.Group(), cctvConsole: new THREE.Group(), routeConsole: new THREE.Group() }
    };
    const inst = installFn(game, layout, THREE);
    assert.ok(inst.ready && typeof inst.ready.then === 'function', 'V265 must expose awaitable ready promise');
    assert.equal(typeof inst.syncLights, 'function', 'V265 must expose syncLights');
    assert.equal(typeof inst.setLiftDoorOpen, 'function', 'V270 must expose setLiftDoorOpen for Chapter 3 lift arrival intro');
    assert.equal(typeof inst.unlockSecondaryDoor, 'function', 'V270 must expose unlockSecondaryDoor');
    assert.equal(dupGate.visible, false, 'V270 must hide duplicate shell gate behind East Wing Fire Door');
    assert.equal(flatLift.visible, false, 'V270 must hide blank flat North Service Lift wall and replace with real doors');
    assert.equal(legacyFiles.visible, false, 'V271 must hide legacy backward Security room furniture');
    assert.equal(globalThis.window.__PINEWOOD_CH3_V265__?.northLiftVerticalGate, true, 'V271 Ground North Service Lift must use a single vertical roll-up gate matching Level 2');
    inst.setLiftDoorOpen(1);
    inst.setLiftDoorOpen(0);
    await inst.ready;

    let pointLights = 0, spotLights = 0;
    inst.root.traverse(o => { if (o.isPointLight) pointLights++; if (o.isSpotLight) spotLights++; });
    assert.ok(pointLights <= 4, `V265 Chapter 3 must pool PointLights to <=4 (got ${pointLights})`);
    assert.equal(spotLights, 0, `V265 Chapter 3 must add 0 extra SpotLights (got ${spotLights})`);

    const makeCh3Layout = () => {
      const activeCols = colliders.filter(c => !c.disabled);
      return {
        ...layout,
        canStand: (x, z, r = 0.26) => {
          if (!layout.canStand(x, z, r)) return false;
          return !activeCols.some(c => x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ);
        }
      };
    };
    const lockedLayout = makeCh3Layout();
    // V269: Observation glass wall sits at z=-109.20 (clear of tape vault shutter at z=-108.8..-107.2)
    assert.equal(lockedLayout.canStand(41.5, -109.2), false, 'observation glass wall must separate Primary and Secondary Security at z=-109.2');
    // V269: Locked fire bulkhead seals east_gallery__annex_threshold (x=29, z=-101..-97) so Shutter Interlock is meaningful
    assert.equal(lockedLayout.canStand(29.0, -99.0), false, 'West Annex fire bulkhead must seal east_gallery__annex_threshold');
    // V270: Secondary Security mag-door blocks entry until Camera Relays + Luis Key are recovered
    assert.equal(lockedLayout.canStand(39.6, -103.9), false, 'V270 Secondary Security mag-door must be locked initially');

    const cctv = storyTargetV70({ chapter: 3, type: 'ch3_console_v22', controlId: 'cctv' });
    const route = storyTargetV70({ chapter: 3, type: 'ch3_console_v22', controlId: 'route' });
    const luisNote = storyTargetV70({ chapter: 3, type: 'journal', label: 'LUIS-ROUTE' });
    const ls05 = storyTargetV70({ chapter: 3, type: 'tape', label: 'LS-05' });
    const fireDoor = storyTargetV70({ chapter: 3, type: 'door', label: 'East Wing Fire Door' });

    // Verify all Option A mall objectives & Primary Security targets are reachable before Secondary Security unlocks
    for (const [name, pt] of [
      ['CCTV Console', cctv], ['Route Console', route], ['LUIS-ROUTE', luisNote],
      ['CAM 05 Relay', { x: -5.5, z: -110.8 }], ['CAM 02 Relay', { x: -27.8, z: -109.0 }],
      ['Luis Patrol Keycard', { x: -27.4, z: -45.5 }], ['Fountain Decoy', { x: 4.5, z: -75.0 }],
      ['West Shutter Approach', { x: 30.2, z: -105.5 }], ['East Shutter Approach', { x: 37.5, z: -102.2 }],
      ['East Wing Fire Door', fireDoor]
    ]) {
      assert.equal(lockedLayout.canStand(pt.x, pt.z), true, `V270 collider obstructs ${name}`);
      assert.ok(shortestRouteV70(lockedLayout, layout.spawn, pt).length > 0, `V270 collider blocks route to ${name}`);
    }

    // Unlock Secondary Security mag-door and verify breach + Luis station + LS-05 become cleanly reachable!
    inst.unlockSecondaryDoor();
    const unlockedLayout = makeCh3Layout();
    for (const [name, pt] of [
      ['Secondary Security Doorway', { x: 39.6, z: -103.9 }],
      ['LS-05', ls05],
      ['Luis Discovery', { x: 41.5, z: -103.5 }]
    ]) {
      assert.equal(unlockedLayout.canStand(pt.x, pt.z), true, `V270 unlocked collider obstructs ${name}`);
      assert.ok(shortestRouteV70(unlockedLayout, layout.spawn, pt).length > 0, `V270 unlocked collider blocks route to ${name}`);
    }
    inst.update(0.5);
    inst.dispose();
    assert.equal(dupGate.visible, true, 'dispose must restore hidden shell gate');
    assert.equal(flatLift.visible, true, 'dispose must restore hidden lift wall');
    assert.equal(legacyFiles.visible, true, 'dispose must restore legacy Security furniture');
  } finally {
    THREE.TextureLoader.prototype.load = prevLoad;
    globalThis.window = prevWin;
    globalThis.document = prevDoc;
  }
});

test('V269 evidence overlay module parses cleanly, uses local audio, and provides Note Reader + reactive sinewave Tape Player', async () => {
  const check = spawnSync(process.execPath, ['--check', 'mall/evidence-overlay-v269.js'], { encoding: 'utf8' });
  assert.equal(check.status, 0, check.stderr || 'evidence-overlay-v269.js syntax check failed');
  const src = await readFile('mall/evidence-overlay-v269.js', 'utf8');
  assert.equal(/https?:\/\//i.test(src), false, 'evidence-overlay-v269.js must not reference external URLs');
  assert.ok(src.includes('createAnalyser') && src.includes('getByteTimeDomainData'), 'Tape Player must animate a real-time AnalyserNode sinewave');
  assert.ok(src.includes('Replay Tape') && src.includes('Close & Resume'), 'Overlays must provide Replay and Close buttons');
});

test('V271 CCTV Surveillance Terminal parses cleanly, uses local assets, and renders live 3D security camera feeds', async () => {
  const check = spawnSync(process.execPath, ['--check', 'mall/cctv-terminal-v271.js'], { encoding: 'utf8' });
  assert.equal(check.status, 0, check.stderr || 'cctv-terminal-v271.js syntax check failed');
  const src = await readFile('mall/cctv-terminal-v271.js', 'utf8');
  assert.equal(/https?:\/\//i.test(src), false, 'cctv-terminal-v271.js must not reference external URLs');
  assert.ok(src.includes('CAMERA_VIEWS_V271') && src.includes('game.renderer.render(game.scene, cctvCam)'), 'CCTV terminal must render live 3D security camera viewpoints');
  assert.ok(src.includes('Close Terminal') && src.includes('NO SIGNAL'), 'CCTV terminal must show offline static & clean close button');
});
