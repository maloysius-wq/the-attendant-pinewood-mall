/**
 * V265 Chapter 3 ("Eyes in Security") Grounded Institutional Security Suite,
 * Live 4-CRT Surveillance Wall, Sculpted Luis Ortega Remains & Annex Threshold Overhaul.
 *
 * Strictly uses local vendored CC0 textures and GLB props (zero external runtime URLs).
 * Uses a fixed 4-slot proximity PointLight pool (0 extra SpotLights) and exposes an
 * awaitable `ready` Promise + `syncLights(cx, cz)` for loading-screen GPU warmup.
 */
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';

const TEX = {
  concreteDiff: 'assets/vendor/builder/materials-v91/cracked_concrete_wall_diff_1k.jpg',
  metalDiff:    'assets/vendor/builder/materials-v91/painted_metal_shutter_diff_1k.jpg',
  rustDiff:     'assets/vendor/builder/materials-v91/rusty_painted_metal_diff_1k.jpg',
  denimDiff:    'assets/vendor/builder/materials-v91/denim_fabric_04_diff_1k.jpg',
  linenDiff:    'assets/vendor/builder/materials-v91/rough_linen_diff_1k.jpg',
  woodDesk:     'assets/vendor/builder/materials-v91/wood_table_worn_diff_1k.jpg'
};

const GLB = {
  boxClosed:  'assets/vendor/builder/models/furniture-kit/kenney-furniture-kit-cardboardboxclosed.glb',
  boxOpen:    'assets/vendor/builder/models/furniture-kit/kenney-furniture-kit-cardboardboxopen.glb',
  pcTower:    'assets/vendor/builder/models/era-v87/old-pc-compact-tower.glb',
  pcMonitor:  'assets/vendor/builder/models/furniture-kit/kenney-furniture-kit-computerscreen.glb',
  deskChair:  'assets/vendor/builder/models/furniture-kit/kenney-furniture-kit-chairdesk.glb',
  corkBoard:  'assets/vendor/builder/wall-decay-v100/models/aged-cork-bulletin-board.glb',
  spilledCan: 'assets/vendor/builder/models/era-v87/spilled-trash-can.glb',
  barrel:     'assets/vendor/builder/vestibule-v98/models/contractor-steel-barrel.glb',
  pushCart:   'assets/vendor/builder/vestibule-v98/models/utility-push-cart.glb',
  vhs:        'assets/vendor/runtime/856bdfdf2197a32e/VHS_cassette.glb',
  cup:        'assets/vendor/runtime/f576c2b30a9defad/cup.glb'
};

const TEX_CACHE_V265 = new Map();
const GLB_CACHE_V265 = new Map();

function loadLocalTex(THREE, loader, relPath, repX = 1, repY = 1, isColor = true, pending = null) {
  const url = new URL('../' + relPath, import.meta.url).href;
  let base = TEX_CACHE_V265.get(url);
  if (!base) {
    let resolveReady;
    const ready = new Promise(r => { resolveReady = r; });
    const t = loader.load(url, () => resolveReady(), undefined, () => resolveReady());
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (isColor && 'colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    base = { tex: t, ready };
    TEX_CACHE_V265.set(url, base);
  }
  if (pending) pending.push(base.ready);
  if (repX === 1 && repY === 1) return base.tex;
  const clone = base.tex.clone();
  clone.wrapS = clone.wrapT = THREE.RepeatWrapping;
  clone.repeat.set(repX, repY);
  clone.needsUpdate = true;
  return clone;
}

function makeCanvasTex(THREE, drawFn, w = 512, h = 256) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, c);
  const t = new THREE.CanvasTexture(c);
  if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function makeWallStencil(THREE, text, w = 2.0, h = 0.36, color = 'rgba(218,226,218,0.88)') {
  const tex = makeCanvasTex(THREE, (ctx, c) => {
    ctx.clearRect(0, 0, c.width, c.height);
    let fontSize = 54;
    const maxW = c.width - 144;
    while (fontSize > 24) {
      ctx.font = `900 ${fontSize}px "Arial Narrow", Impact, Arial, sans-serif`;
      if (ctx.measureText(text).width <= maxW) break;
      fontSize -= 2;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(8,10,9,0.58)';
    ctx.fillText(text, c.width / 2 + 2, c.height / 2 + 2);
    ctx.fillStyle = color;
    ctx.fillText(text, c.width / 2, c.height / 2);
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 36; i++) {
      const gx = ((i * 113) % c.width);
      const gy = ((i * 53) % c.height);
      ctx.fillStyle = `rgba(0,0,0,${0.12 + (i % 4) * 0.06})`;
      ctx.fillRect(gx, gy, 3 + (i % 6), 1 + (i % 3));
    }
    ctx.globalCompositeOperation = 'source-over';
  }, 768, 128);
  const mat = new THREE.MeshStandardMaterial({
    map: tex, transparent: true, roughness: 0.94, metalness: 0.02,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.FrontSide
  });
  return { mesh: new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), tex, mat };
}

function makeBloodDecalTex(THREE) {
  return makeCanvasTex(THREE, (ctx, c) => {
    ctx.clearRect(0, 0, c.width, c.height);
    const blobs = [
      [126, 134, 72, 0.78], [158, 122, 48, 0.72], [96, 146, 44, 0.66],
      [142, 162, 34, 0.56], [82, 116, 26, 0.50], [176, 144, 22, 0.44]
    ];
    for (const [x, y, r, a] of blobs) {
      const g = ctx.createRadialGradient(x, y, r * 0.12, x, y, r);
      g.addColorStop(0, `rgba(42,7,8,${a})`);
      g.addColorStop(0.58, `rgba(54,10,11,${a * 0.72})`);
      g.addColorStop(1, 'rgba(30,5,6,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 256, 256);
}

/**
 * Sculpted anatomical Luis Ortega remains (1997 night security supervisor).
 * Replaces the primitive V22 box-and-sphere dummy with sculpted torso, limbs,
 * uniform trousers, blue security shirt with brass supervisor badge, duty belt,
 * slumped head, boots, dropped Maglite, and feathered bloodstain.
 */
function buildSculptedLuisRemainsV265(THREE, root, y0, texSet, trackGeo, trackMat, trackTex) {
  const luis = new THREE.Group();
  // Slumped flush against the real south concrete wall (z = -101.12) facing North into Secondary Security
  luis.position.set(42.55, y0, -101.42);
  luis.rotation.y = Math.PI;
  luis.userData.chapter3Setpiece = 'luis-sculpted-v265';
  root.add(luis);

  const bloodTex = trackTex(makeBloodDecalTex(THREE));
  const matPants = trackMat(new THREE.MeshStandardMaterial({
    color: 0x18202c, map: texSet.denimTex, roughness: 0.90, metalness: 0.04
  }));
  const matShirt = trackMat(new THREE.MeshStandardMaterial({
    color: 0x526b82, map: texSet.linenTex, roughness: 0.86, metalness: 0.03
  }));
  const matTie = trackMat(new THREE.MeshStandardMaterial({
    color: 0x141820, roughness: 0.88, metalness: 0.05
  }));
  const matSkin = trackMat(new THREE.MeshStandardMaterial({
    color: 0x8c776b, roughness: 0.94, metalness: 0.01
  }));
  const matHair = trackMat(new THREE.MeshStandardMaterial({
    color: 0x262425, roughness: 0.95
  }));
  const matBoot = trackMat(new THREE.MeshStandardMaterial({
    color: 0x101113, roughness: 0.62, metalness: 0.14
  }));
  const matLeather = trackMat(new THREE.MeshStandardMaterial({
    color: 0x161412, roughness: 0.72, metalness: 0.12
  }));
  const matBrass = trackMat(new THREE.MeshStandardMaterial({
    color: 0xc8a958, roughness: 0.28, metalness: 0.82
  }));
  const matFlashBody = trackMat(new THREE.MeshStandardMaterial({
    color: 0x1c1e22, roughness: 0.36, metalness: 0.78
  }));

  const addLimb = (parent, a, b, rA, rB, mat) => {
    const len = a.distanceTo(b);
    const geo = trackGeo(new THREE.CylinderGeometry(rB, rA, len, 14, 4));
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i), ang = Math.atan2(pos.getZ(i), pos.getX(i));
      const wrinkle = 1 + 0.04 * Math.sin(y * 26 + ang * 2);
      pos.setX(i, pos.getX(i) * wrinkle);
      pos.setZ(i, pos.getZ(i) * wrinkle);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    parent.add(m);
    for (const [pt, r] of [[a, rA * 0.96], [b, rB * 0.96]]) {
      const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(r, 12, 10)), mat);
      cap.position.copy(pt);
      parent.add(cap);
    }
    return m;
  };

  // Seated/slumped torso leaning directly back against the real south concrete wall (z = -101.12)
  const body = new THREE.Group();
  body.position.set(0, 0.14, -0.04);
  body.rotation.set(-0.28, 0.06, -0.14);
  luis.add(body);

  const pelvisGeo = trackGeo(new THREE.CapsuleGeometry(0.145, 0.16, 10, 16));
  pelvisGeo.scale(1.22, 0.92, 0.82);
  const pelvis = new THREE.Mesh(pelvisGeo, matPants);
  pelvis.position.set(0, -0.02, 0);
  body.add(pelvis);

  // Leather security duty belt + buckle + radio holster
  const belt = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.158, 0.024, 8, 20)), matLeather);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.18, 0.80, 1);
  belt.position.set(0, 0.08, 0);
  body.add(belt);
  const buckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.056, 0.044, 0.02)), matBrass);
  buckle.position.set(0, 0.08, 0.135);
  body.add(buckle);
  const holster = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.065, 0.14, 0.055)), matLeather);
  holster.position.set(-0.19, 0.06, 0.04);
  body.add(holster);

  // Sculpted uniform shirt torso (LatheGeometry)
  const torsoPts = [
    new THREE.Vector2(0.001, 0.04),
    new THREE.Vector2(0.156, 0.07),
    new THREE.Vector2(0.152, 0.18),
    new THREE.Vector2(0.178, 0.32),
    new THREE.Vector2(0.200, 0.45),
    new THREE.Vector2(0.188, 0.54),
    new THREE.Vector2(0.105, 0.59),
    new THREE.Vector2(0.001, 0.60)
  ];
  const torsoGeo = trackGeo(new THREE.LatheGeometry(torsoPts, 24));
  torsoGeo.scale(1.18, 1.0, 0.74);
  const tPos = torsoGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const y = tPos.getY(i), x = tPos.getX(i), z = tPos.getZ(i);
    const fold = 1 + 0.028 * Math.sin(y * 30 + x * 16);
    tPos.setX(i, x * fold);
    tPos.setZ(i, z * fold + (y > 0.34 ? (y - 0.34) * 0.12 : 0));
  }
  torsoGeo.computeVertexNormals();
  body.add(new THREE.Mesh(torsoGeo, matShirt));

  // Uniform tie + chest pockets + gold security supervisor shield badge
  const tie = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.34, 0.012)), matTie);
  tie.position.set(0, 0.38, 0.152);
  tie.rotation.x = -0.10;
  body.add(tie);
  const badge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.026, 0.008, 6)), matBrass);
  badge.rotation.x = Math.PI / 2;
  badge.position.set(0.105, 0.43, 0.155);
  body.add(badge);
  for (const sx of [-0.105, 0.105]) {
    const pocket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.075, 0.085, 0.01)), matShirt);
    pocket.position.set(sx, 0.34, 0.152);
    body.add(pocket);
  }
  // Epaulettes
  for (const sx of [-0.185, 0.185]) {
    const ep = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.016, 0.045)), matTie);
    ep.position.set(sx, 0.56, 0.02);
    ep.rotation.z = sx < 0 ? 0.22 : -0.22;
    body.add(ep);
  }

  // Collar + bowed anatomical head (gray-flecked short hair, turned slightly left)
  const collar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.086, 0.102, 0.068, 16, 1, true)), matShirt);
  collar.position.set(0, 0.60, 0.02);
  collar.rotation.x = 0.22;
  body.add(collar);

  const headGroup = new THREE.Group();
  headGroup.position.set(0.01, 0.62, 0.04);
  headGroup.rotation.set(0.66, -0.32, 0.22);
  body.add(headGroup);

  const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.056, 0.064, 0.10, 12)), matSkin);
  neck.position.set(0, 0.04, 0);
  headGroup.add(neck);

  const skullGeo = trackGeo(new THREE.SphereGeometry(0.105, 18, 16));
  const sPos = skullGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    let x = sPos.getX(i), y = sPos.getY(i), z = sPos.getZ(i);
    y *= 1.18; z *= 1.06; x *= 0.88;
    if (y < -0.02) {
      const jawT = Math.min(1, (-y - 0.02) / 0.10);
      x *= 1 - jawT * 0.34;
      if (z > 0) z += jawT * 0.022;
    }
    sPos.setXYZ(i, x, y, z);
  }
  skullGeo.computeVertexNormals();
  const skull = new THREE.Mesh(skullGeo, matSkin);
  skull.position.set(0, 0.155, 0.015);
  headGroup.add(skull);

  const hairGeo = trackGeo(new THREE.SphereGeometry(0.108, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58));
  hairGeo.scale(0.90, 1.15, 1.08);
  const hair = new THREE.Mesh(hairGeo, matHair);
  hair.position.set(0, 0.165, 0.004);
  hair.rotation.x = -0.20;
  headGroup.add(hair);

  // Arms resting naturally on lap & floor
  const lShoulder = new THREE.Vector3(-0.22, 0.51, 0.02);
  const lElbow = new THREE.Vector3(-0.31, 0.26, 0.14);
  const lWrist = new THREE.Vector3(-0.18, 0.08, 0.28);
  addLimb(body, lShoulder, lElbow, 0.066, 0.056, matShirt);
  addLimb(body, lElbow, lWrist, 0.054, 0.044, matShirt);
  const lHand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.045, 10, 10)), matSkin);
  lHand.scale.set(1.0, 0.55, 1.3);
  lHand.position.copy(lWrist).add(new THREE.Vector3(0.02, -0.01, 0.04));
  body.add(lHand);

  const rShoulder = new THREE.Vector3(0.22, 0.50, 0.02);
  const rElbow = new THREE.Vector3(0.34, 0.24, 0.10);
  const rWrist = new THREE.Vector3(0.36, 0.02, 0.24);
  addLimb(body, rShoulder, rElbow, 0.066, 0.056, matShirt);
  addLimb(body, rElbow, rWrist, 0.054, 0.044, matShirt);
  const rHand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.045, 10, 10)), matSkin);
  rHand.scale.set(1.0, 0.55, 1.3);
  rHand.position.copy(rWrist).add(new THREE.Vector3(0.01, -0.01, 0.04));
  body.add(rHand);

  // Sprawled uniform legs + polished black security boots
  const addBoot = (anklePos, toeDir) => {
    const bg = new THREE.Group();
    bg.position.copy(anklePos);
    bg.rotation.y = Math.atan2(toeDir.x, toeDir.z);
    const cuff = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.056, 0.062, 0.12, 12)), matBoot);
    cuff.position.set(0, 0.04, 0);
    bg.add(cuff);
    const vamp = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.056, 0.13, 8, 12)), matBoot);
    vamp.rotation.x = Math.PI / 2;
    vamp.scale.set(1.0, 1.0, 0.72);
    vamp.position.set(0, 0.01, 0.08);
    bg.add(vamp);
    luis.add(bg);
  };

  const lHip = new THREE.Vector3(-0.12, 0.14, 0.08);
  const lKnee = new THREE.Vector3(-0.22, 0.20, 0.48);
  const lAnkle = new THREE.Vector3(-0.26, 0.08, 0.90);
  addLimb(luis, lHip, lKnee, 0.092, 0.072, matPants);
  addLimb(luis, lKnee, lAnkle, 0.070, 0.054, matPants);
  addBoot(lAnkle, new THREE.Vector3(-0.18, 0, 1));

  const rHip = new THREE.Vector3(0.12, 0.14, 0.08);
  const rKnee = new THREE.Vector3(0.24, 0.16, 0.50);
  const rAnkle = new THREE.Vector3(0.16, 0.08, 0.92);
  addLimb(luis, rHip, rKnee, 0.092, 0.072, matPants);
  addLimb(luis, rKnee, rAnkle, 0.070, 0.054, matPants);
  addBoot(rAnkle, new THREE.Vector3(0.15, 0, 1));

  // Dropped Maglite security flashlight rolled next to right hand
  const flash = new THREE.Group();
  flash.position.set(0.42, 0.032, 0.44);
  flash.rotation.set(0, 0.55, Math.PI / 2);
  const fBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 12)), matFlashBody);
  const fHead = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.034, 0.024, 0.06, 12)), matFlashBody);
  fHead.position.y = 0.14;
  const fLens = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.030, 12)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xffe4aa }))
  );
  fLens.rotation.x = -Math.PI / 2;
  fLens.position.y = 0.171;
  flash.add(fBody, fHead, fLens);
  luis.add(flash);

  // Feathered dried bloodstain decal
  const bloodMat = trackMat(new THREE.MeshStandardMaterial({
    map: bloodTex, transparent: true, roughness: 0.36, metalness: 0.08,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
  }));
  const blood = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.35, 1.05)), bloodMat);
  blood.rotation.x = -Math.PI / 2;
  blood.rotation.z = -0.35;
  blood.position.set(0.05, 0.014, 0.12);
  luis.add(blood);

  return luis;
}

/**
 * Live 4-CRT CCTV Surveillance Wall renderer (renders authentic monochrome green
 * security monitor screens with timestamps, corridor schematics, and real-time
 * motion alerts when The Attendant enters each camera's zone).
 */
function createLiveCrtMonitorTex(THREE, feedId, feedLabel) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
  let lastState = null;

  const draw = (seen, tickSec, offline = false) => {
    const sec = Math.floor(tickSec);
    const key = `${offline ? 2 : (seen ? 1 : 0)}:${sec % 60}`;
    if (key === lastState) return;
    lastState = key;

    if (offline) {
      ctx.fillStyle = '#140808';
      ctx.fillRect(0, 0, c.width, c.height);
      // Faint static snow bars
      for (let y = 0; y < c.height; y += 6) {
        const a = 0.06 + (((y * 19 + sec * 37) % 10) * 0.015);
        ctx.fillStyle = `rgba(220,95,82,${a})`;
        ctx.fillRect(0, y, c.width, 3);
      }
      ctx.strokeStyle = 'rgba(215,78,66,0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
      ctx.font = '700 16px monospace';
      ctx.fillStyle = '#ff988c';
      ctx.textAlign = 'left';
      ctx.fillText(feedId, 16, 28);
      ctx.textAlign = 'center';
      ctx.font = '900 19px monospace';
      ctx.fillStyle = (sec % 2 === 0) ? '#ff6454' : '#c94538';
      ctx.fillText('NO SIGNAL', c.width / 2, 92);
      ctx.font = '700 13px monospace';
      ctx.fillStyle = '#e5a898';
      ctx.fillText('RESTORE RELAY IN MALL', c.width / 2, 118);
      ctx.font = '700 12px monospace';
      ctx.fillStyle = '#b87a70';
      ctx.fillText(feedLabel.slice(0, 22), c.width / 2, 168);
      tex.needsUpdate = true;
      return;
    }

    ctx.fillStyle = seen ? '#180909' : '#06110d';
    ctx.fillRect(0, 0, c.width, c.height);

    // Subtle security hall perspective wireframe
    ctx.strokeStyle = seen ? 'rgba(235,88,72,0.34)' : 'rgba(92,186,144,0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 34, 208, 124);
    ctx.strokeRect(72, 62, 112, 68);
    ctx.beginPath();
    ctx.moveTo(24, 34); ctx.lineTo(72, 62);
    ctx.moveTo(232, 34); ctx.lineTo(184, 62);
    ctx.moveTo(24, 158); ctx.lineTo(72, 130);
    ctx.moveTo(232, 158); ctx.lineTo(184, 130);
    ctx.stroke();

    // If Attendant is in camera zone, render ominous silhouette + blinking alert frame
    if (seen) {
      ctx.fillStyle = 'rgba(255,66,54,0.22)';
      ctx.fillRect(108, 66, 40, 62);
      ctx.fillStyle = 'rgba(255,215,190,0.85)';
      ctx.beginPath();
      ctx.arc(123, 82, 2.4, 0, Math.PI * 2);
      ctx.arc(133, 82, 2.4, 0, Math.PI * 2);
      ctx.fill();
      if (sec % 2 === 0) {
        ctx.strokeStyle = '#ff4b3e';
        ctx.lineWidth = 4;
        ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
      }
    }

    // Horizontal CRT scanlines
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (let y = 0; y < c.height; y += 4) ctx.fillRect(0, y, c.width, 1);

    // Top-left CAM ID + REC indicator
    ctx.font = '700 16px monospace';
    ctx.fillStyle = seen ? '#ff8b80' : '#9ee5c2';
    ctx.textAlign = 'left';
    ctx.fillText(feedId, 12, 22);

    ctx.textAlign = 'right';
    ctx.fillStyle = (sec % 2 === 0) ? '#e84a3c' : '#6b221c';
    ctx.fillText('● REC', c.width - 12, 22);

    // Bottom zone label + 1997-style rolling clock
    ctx.textAlign = 'left';
    ctx.font = '700 13px monospace';
    ctx.fillStyle = seen ? '#ffd0c8' : '#7ac2a0';
    ctx.fillText(feedLabel.slice(0, 20), 12, 176);

    const mm = String(41 + Math.floor(sec / 60) % 18).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    ctx.textAlign = 'right';
    ctx.fillText(`21:${mm}:${ss}`, c.width - 12, 176);

    if (seen) {
      ctx.textAlign = 'center';
      ctx.font = '900 15px monospace';
      ctx.fillStyle = '#ff5c4d';
      ctx.fillText('MOTION DETECTED', c.width / 2, 148);
    }

    tex.needsUpdate = true;
  };

  draw(false, 0);
  return { tex, draw };
}

export function installSecurityChapter3V265(game, layout, THREE) {
  const y0 = layout.y ?? 0;
  const ceilY = y0 + 3.45;
  const root = new THREE.Group();
  root.name = 'chapter3_security_v265';
  game.world.root.add(root);

  const disposables = { geos: [], mats: [], texs: [] };
  const addedColliders = [];
  const addedInteractables = [];
  const hiddenLegacy = [];
  const pendingLoads = [];
  let disposed = false;

  const trackGeo = g => { disposables.geos.push(g); return g; };
  const trackMat = m => { disposables.mats.push(m); return m; };
  const trackTex = t => { disposables.texs.push(t); return t; };

  const unitBoxGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const unitCylGeo = trackGeo(new THREE.CylinderGeometry(1, 1, 1, 12));

  const addBox = (x, y, z, w, h, d, mat, rotY = 0) => {
    const m = new THREE.Mesh(unitBoxGeo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    m.receiveShadow = true;
    root.add(m);
    return m;
  };

  const addPipe = (ax, ay, az, bx, by, bz, r, mat) => {
    const a = new THREE.Vector3(ax, ay, az);
    const b = new THREE.Vector3(bx, by, bz);
    const len = a.distanceTo(b);
    if (len < 0.005) return null;
    const m = new THREE.Mesh(unitCylGeo, mat);
    m.scale.set(r, len, r);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    root.add(m);
    return m;
  };

  const addSolidCollider = (minX, maxX, minZ, maxZ, owner = root) => {
    const c = { minX, maxX, minZ, maxZ, navBlock: true, physicalBlock: true, disabled: false, owner };
    game.world.colliders.push(c);
    addedColliders.push(c);
    return c;
  };

  // 1. Hide legacy blocky V22/V22C/V22D setpieces & unmanaged floating lights (keep s.luisRoot position for 3.5m trigger!)
  const hideTags = new Set([
    'primary-security-cctv-v22', 'luis-remains-v22', 'disconnected-pa-chain-v22',
    'luis-vhs-station-v22', 'east-wing-sign-v22c'
  ]);
  for (const child of game.world.root.children) {
    if (child === root) continue;
    const u = child.userData || {};
    if (hideTags.has(u.chapter3Setpiece) || u.chapter3LightV22C || u.chapter3LightV22D) {
      if (child.visible) {
        child.visible = false;
        hiddenLegacy.push(child);
      }
    }
  }
  if (game.ch3V22?.luisRoot) {
    game.ch3V22.luisRoot.position.set(42.55, y0, -101.42);
    if (game.ch3V22.luisRoot.visible) {
      game.ch3V22.luisRoot.visible = false;
      hiddenLegacy.push(game.ch3V22.luisRoot);
    }
  }
  // V270: Hide duplicate shell gate behind East Wing Fire Door AND blank flat Ground North Service Lift wall
  for (const shellName of ['gate_annex_threshold__east_wing_spine', 'v187_G_lift_sealed_front']) {
    const m = game.mallV70?.group?.getObjectByName?.(shellName);
    if (m && m.visible) {
      m.visible = false;
      hiddenLegacy.push(m);
    }
  }
  // V270 Option A state initialization on ch3V22
  if (game.ch3V22) {
    if (typeof game.ch3V22.cam05Online !== 'boolean') game.ch3V22.cam05Online = false;
    if (typeof game.ch3V22.cam02Online !== 'boolean') game.ch3V22.cam02Online = false;
    if (typeof game.ch3V22.luisKeyFound !== 'boolean') game.ch3V22.luisKeyFound = false;
    if (typeof game.ch3V22.secDoorOpen !== 'boolean') game.ch3V22.secDoorOpen = false;
    if (Array.isArray(game.ch3V22.feeds) && game.ch3V22.feeds[1]) {
      game.ch3V22.feeds[1].label = 'ATRIUM / CONCOURSE';
      game.ch3V22.feeds[1].bounds = [-11, 29, -112, -43];
    }
  }

  // 2. Materials (matching live security shell masonry + institutional steel/glass)
  const texLoader = new THREE.TextureLoader();
  const makeTiledMat = (diff, nor, rou, repX, repY, extra = {}) => {
    const opts = {
      map: trackTex(loadLocalTex(THREE, texLoader, diff, repX, repY, true, pendingLoads)),
      ...extra
    };
    if (nor) opts.normalMap = trackTex(loadLocalTex(THREE, texLoader, nor, repX, repY, false, pendingLoads));
    if (rou) opts.roughnessMap = trackTex(loadLocalTex(THREE, texLoader, rou, repX, repY, false, pendingLoads));
    return trackMat(new THREE.MeshStandardMaterial(opts));
  };

  const liveSecWall = game.mallV70?.group?.getObjectByName?.('security_x_46_-115')
    || game.mallV70?.group?.getObjectByName?.('security_z_-115_29');
  const matShellWall = liveSecWall?.material
    || makeTiledMat(TEX.concreteDiff, null, null, 2, 1, { color: 0xb0b8b2, roughness: 0.92 });
  const matDarkSteel = makeTiledMat(TEX.metalDiff, null, null, 1, 1, { color: 0x353d40, roughness: 0.52, metalness: 0.65 });
  const matCabinetSteel = makeTiledMat(TEX.metalDiff, null, null, 1, 1, { color: 0x475052, roughness: 0.48, metalness: 0.56 });
  const matConduit = makeTiledMat(TEX.rustDiff, null, null, 2, 1, { color: 0x626b68, roughness: 0.64, metalness: 0.58 });
  const matObsGlass = trackMat(new THREE.MeshStandardMaterial({
    color: 0x162b26, roughness: 0.14, metalness: 0.62, transparent: true, opacity: 0.44, side: THREE.DoubleSide
  }));
  const matHazardWood = makeTiledMat(TEX.woodDesk, null, null, 1, 1, { color: 0x6b5845, roughness: 0.88, metalness: 0.05 });
  const matCable = trackMat(new THREE.MeshStandardMaterial({ color: 0x16181a, roughness: 0.82 }));
  const denimTex = trackTex(loadLocalTex(THREE, texLoader, TEX.denimDiff, 2, 2, true, pendingLoads));
  const linenTex = trackTex(loadLocalTex(THREE, texLoader, TEX.linenDiff, 2, 2, true, pendingLoads));

  const addMatchingWall = (cx, cz, w, d, h = 3.45, bottom = 0, addCol = true) => {
    const geo = trackGeo(new THREE.BoxGeometry(w, h, d));
    const uv = geo.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) {
      const f = Math.floor(i / 4);
      const uLen = f < 2 ? d : w;
      const vLen = (f === 2 || f === 3) ? d : h;
      uv.setXY(i, uv.getX(i) * uLen / 3, uv.getY(i) * vLen / 3);
    }
    uv.needsUpdate = true;
    const mesh = new THREE.Mesh(geo, matShellWall);
    mesh.position.set(cx, y0 + bottom + h / 2, cz);
    mesh.receiveShadow = true;
    root.add(mesh);
    if (addCol) addSolidCollider(cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2, mesh);
    return mesh;
  };

  // 3. Fixed 4-slot proximity PointLight pool (0 extra SpotLights -> zero shader bloat!)
  const CH3_LIGHT_POOL_SIZE = 4;
  const lightPool = Array.from({ length: CH3_LIGHT_POOL_SIZE }, () => {
    const l = new THREE.PointLight(0xaad2c4, 0, 12, 2);
    l.position.set(37.5, ceilY - 0.35, -112.5);
    root.add(l);
    return l;
  });
  const virtualLights = [];
  const addCeilingFixture = (x, z, color, intensity, range, rotY = 0) => {
    addBox(x, ceilY - 0.05, z, 1.24, 0.06, 0.28, matDarkSteel, rotY);
    const lensMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: color, emissiveIntensity: 1.22, roughness: 0.32
    }));
    const lens = new THREE.Mesh(unitBoxGeo, lensMat);
    lens.scale.set(1.08, 0.02, 0.14);
    lens.position.set(x, ceilY - 0.09, z);
    lens.rotation.y = rotY;
    root.add(lens);
    const l = { x, y: ceilY - 0.36, z, color, intensity, range };
    virtualLights.push(l);
    return l;
  };

  // 4. Institutional Subdivision: Primary Security vs. Luis's Barricaded Secondary Security
  // V269: North observation-glass partition sits at z = -109.20 (0.40m north of v127_security_tapes_shutter at z=-108.8..-107.2)
  // so zero walls intersect any door and the tape vault sits cleanly inside Secondary Security!
  addMatchingWall(41.75, -109.20, 4.30, 0.22, 1.15, 0, true);      // lower concrete dado
  addMatchingWall(41.75, -109.20, 4.30, 0.22, 1.10, 2.35, false);  // upper concrete soffit
  addBox(41.75, y0 + 1.16, -109.20, 4.30, 0.05, 0.26, matDarkSteel);
  addBox(41.75, y0 + 2.34, -109.20, 4.30, 0.05, 0.26, matDarkSteel);
  for (const mx of [39.72, 41.08, 42.44, 43.80]) {
    addBox(mx, y0 + 1.75, -109.20, 0.06, 1.18, 0.14, matDarkSteel);
  }
  addBox(41.75, y0 + 1.75, -109.20, 4.10, 1.16, 0.03, matObsGlass);

  // West partition of Secondary Security along x = 39.60 (0.825m clear of South Annex Shutter at x=36.225..38.775)
  // with a clean 2.2m doorway (z: -105.10..-102.90)
  addMatchingWall(39.60, -107.15, 0.22, 4.10, 3.45, 0, true);
  addMatchingWall(39.60, -102.00, 0.22, 1.80, 3.45, 0, true);
  addMatchingWall(39.60, -104.00, 0.22, 2.20, 0.95, 2.50, false); // doorway lintel
  addBox(39.60, y0 + 1.25, -105.05, 0.26, 2.50, 0.08, matDarkSteel);
  addBox(39.60, y0 + 1.25, -102.95, 0.26, 2.50, 0.08, matDarkSteel);

  // Improvised 1997 barricade crate tucked against the north doorway jamb (leaves a clean 1.7m breach at z=-103.9!)
  const barDesk = addBox(40.15, y0 + 0.44, -105.05, 0.78, 0.88, 0.56, matHazardWood, 0.18);
  addSolidCollider(39.72, 40.58, -105.36, -104.74, barDesk);

  // V270 Option A: Locked Secondary Security Mag-Door (x = 39.60, z = -105.02..-102.98)
  // Seals Luis Ortega's room behind the observation glass until CAM 05 + CAM 02 relays are restored & Luis's Override Keycard is recovered!
  const secDoorLeaf = new THREE.Group();
  secDoorLeaf.position.set(39.60, y0, -104.00);
  secDoorLeaf.userData = { type: 'ch3_sec_door_v270', label: 'Secondary Security Mag-Door' };
  root.add(secDoorLeaf);
  const sdFrameL = new THREE.Mesh(unitBoxGeo, matDarkSteel);
  sdFrameL.scale.set(0.10, 2.48, 0.24); sdFrameL.position.set(0, 1.24, -0.88); secDoorLeaf.add(sdFrameL);
  const sdFrameR = new THREE.Mesh(unitBoxGeo, matDarkSteel);
  sdFrameR.scale.set(0.10, 2.48, 0.24); sdFrameR.position.set(0, 1.24, 0.88); secDoorLeaf.add(sdFrameR);
  const sdBottom = new THREE.Mesh(unitBoxGeo, matCabinetSteel);
  sdBottom.scale.set(0.08, 1.15, 1.60); sdBottom.position.set(0, 0.58, 0); secDoorLeaf.add(sdBottom);
  const sdTop = new THREE.Mesh(unitBoxGeo, matCabinetSteel);
  sdTop.scale.set(0.08, 0.42, 1.60); sdTop.position.set(0, 2.27, 0); secDoorLeaf.add(sdTop);
  const sdGlass = new THREE.Mesh(unitBoxGeo, matObsGlass);
  sdGlass.scale.set(0.03, 0.92, 1.52); sdGlass.position.set(0, 1.60, 0); secDoorLeaf.add(sdGlass);
  const sdBar = new THREE.Mesh(unitBoxGeo, matDarkSteel);
  sdBar.scale.set(0.14, 0.08, 1.46); sdBar.position.set(-0.04, 1.05, 0); secDoorLeaf.add(sdBar);
  const secDoorCol = addSolidCollider(39.44, 39.76, -105.05, -102.95, secDoorLeaf);
  if (game.world?.interactables) {
    game.world.interactables.push(secDoorLeaf);
    addedInteractables.push(secDoorLeaf);
  }
  // Wall-mounted mag-lock card reader right beside the Secondary Security door
  addBox(39.46, y0 + 1.30, -102.70, 0.08, 0.26, 0.16, matDarkSteel);
  const secReaderLedMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x3a0c0a, emissive: 0xe63628, emissiveIntensity: 1.5, roughness: 0.25
  }));
  addBox(39.41, y0 + 1.36, -102.70, 0.03, 0.05, 0.08, secReaderLedMat);
  let secDoorAnim = 0;
  const unlockSecondaryDoor = () => {
    if (game.ch3V22) game.ch3V22.secDoorOpen = true;
    secDoorCol.disabled = true;
    secReaderLedMat.emissive.setHex(0x3ed982);
    game.world?.navCache?.clear?.();
  };

  // V270: Ground-floor North Service Lift Cab & Animated Center-Parting Elevator Doors (x=32.0, z=-114.74..-112.88)
  // Replaces the blank flat steel wall behind the Chapter 3 spawn with the real elevator you just rode up from B1!
  addBox(32.0, y0 + 0.02, -113.84, 1.98, 0.04, 1.84, matDarkSteel);    // Cab floor plate
  addBox(32.0, y0 + 2.66, -113.84, 1.98, 0.06, 1.84, matDarkSteel);    // Cab ceiling
  addBox(31.04, y0 + 1.34, -113.84, 0.06, 2.64, 1.82, matCabinetSteel);// West cab wall
  addBox(32.96, y0 + 1.34, -113.84, 0.06, 2.64, 1.82, matCabinetSteel);// East cab wall
  addBox(32.0, y0 + 1.34, -114.72, 1.96, 2.64, 0.06, matCabinetSteel); // North back wall
  addBox(32.0, y0 + 0.96, -114.65, 1.70, 0.05, 0.06, matDarkSteel);    // Back handrail
  addBox(31.11, y0 + 0.96, -113.84, 0.06, 0.05, 1.48, matDarkSteel);   // West handrail
  addBox(32.89, y0 + 0.96, -113.84, 0.06, 0.05, 1.48, matDarkSteel);   // East handrail
  const gLiftStripMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0xffd28c, emissiveIntensity: 1.45, roughness: 0.3
  }));
  addBox(32.0, y0 + 2.62, -113.84, 1.24, 0.025, 0.16, gLiftStripMat);
  virtualLights.push({ x: 32.0, y: y0 + 2.42, z: -113.84, color: 0xffd28c, intensity: 6.5, range: 6.5 });
  // Landing surround: concrete transom above + heavy steel jambs
  addMatchingWall(32.00, -112.90, 2.58, 0.24, 0.98, 2.50, false);
  addBox(30.92, y0 + 1.25, -112.88, 0.38, 2.52, 0.26, matDarkSteel);   // West jamb
  addBox(33.08, y0 + 1.25, -112.88, 0.38, 2.52, 0.26, matDarkSteel);   // East jamb
  addBox(32.00, y0 + 2.52, -112.88, 2.54, 0.08, 0.28, matDarkSteel);   // Steel lintel trim
  // Animated center-parting double steel elevator doors
  const liftLeftDoor = new THREE.Mesh(unitBoxGeo, matCabinetSteel);
  liftLeftDoor.scale.set(0.89, 2.48, 0.08);
  liftLeftDoor.position.set(31.555, y0 + 1.24, -112.88);
  root.add(liftLeftDoor);
  const liftRightDoor = new THREE.Mesh(unitBoxGeo, matCabinetSteel);
  liftRightDoor.scale.set(0.89, 2.48, 0.08);
  liftRightDoor.position.set(32.445, y0 + 1.24, -112.88);
  root.add(liftRightDoor);
  const liftCenterSeam = new THREE.Mesh(unitBoxGeo, matCable);
  liftCenterSeam.scale.set(0.03, 2.48, 0.095);
  liftCenterSeam.position.set(32.00, y0 + 1.24, -112.88);
  root.add(liftCenterSeam);
  const setLiftDoorOpen = frac => {
    const f = Math.max(0, Math.min(1, Number(frac) || 0));
    liftLeftDoor.position.x = 31.555 - f * 0.84;
    liftRightDoor.position.x = 32.445 + f * 0.84;
    liftCenterSeam.visible = f < 0.04;
  };
  // Backlit "G" floor indicator box + stainless hall call button panel
  const gIndTex = trackTex(makeCanvasTex(THREE, (ctx, c) => {
    ctx.fillStyle = '#111514'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#53625d'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
    ctx.fillStyle = '#7cf0b4'; ctx.font = '900 50px monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('G · SECURITY', c.width / 2, c.height / 2);
  }, 384, 96));
  const gIndMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.96, 0.24)),
    trackMat(new THREE.MeshStandardMaterial({ map: gIndTex, emissiveMap: gIndTex, emissive: 0x7cf0b4, emissiveIntensity: 0.72, roughness: 0.32 }))
  );
  gIndMesh.position.set(32.00, y0 + 2.68, -112.75);
  root.add(gIndMesh);
  addBox(33.12, y0 + 1.28, -112.74, 0.14, 0.28, 0.04, matCabinetSteel);
  addBox(33.12, y0 + 1.33, -112.71, 0.04, 0.04, 0.02, trackMat(new THREE.MeshStandardMaterial({
    color: 0x1a3826, emissive: 0x5ae098, emissiveIntensity: 1.3, roughness: 0.25
  })));
  const liftStencil = makeWallStencil(THREE, 'NORTH SERVICE LIFT', 2.05, 0.34);
  trackTex(liftStencil.tex); trackMat(liftStencil.mat);
  liftStencil.mesh.position.set(32.00, y0 + 3.06, -112.76);
  root.add(liftStencil.mesh);

  // V270: Solid concrete portal header & side jambs around East Wing Fire Door (x=55.65, z=-101..-97)
  // Fills the 0.93m air gap above the fire door so the EAST WING sign & indicator light sit flush on real concrete!
  addMatchingWall(55.65, -99.00, 0.28, 4.04, 0.98, 2.50, false);
  addMatchingWall(55.65, -100.88, 0.28, 0.26, 2.50, 0, false);
  addMatchingWall(55.65, -97.12,  0.28, 0.26, 2.50, 0, false);

  // V270 Option A: 2 Offline Mall Camera Relay Junctions + Luis's SW Concourse Patrol Keycard + Fountain Decoy
  const makeCamRelayJunction = (camId, zoneLabel, x, z, rotY) => {
    const g = new THREE.Group();
    g.position.set(x, y0 + 1.26, z);
    g.rotation.y = rotY;
    g.userData = { type: 'ch3_cam_relay_v270', camId, label: `${camId} Relay Junction (${zoneLabel})` };
    const box = new THREE.Mesh(unitBoxGeo, matCabinetSteel);
    box.scale.set(0.56, 0.68, 0.18); g.add(box);
    const doorFace = new THREE.Mesh(unitBoxGeo, matDarkSteel);
    doorFace.scale.set(0.46, 0.56, 0.04); doorFace.position.set(0, 0, 0.09); g.add(doorFace);
    const lever = new THREE.Mesh(unitBoxGeo, matHazardWood);
    lever.scale.set(0.06, 0.24, 0.10); lever.position.set(0.18, -0.02, 0.13); lever.rotation.x = 0.45; g.add(lever);
    const ledMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0x3a0c0a, emissive: 0xe83b2c, emissiveIntensity: 1.65, roughness: 0.24
    }));
    const led = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 10, 10)), ledMat);
    led.position.set(-0.14, 0.18, 0.12); g.add(led);
    const plateTex = trackTex(makeCanvasTex(THREE, (ctx, c) => {
      ctx.fillStyle = '#181e1c'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = '#d99848'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ece8d8'; ctx.font = '900 32px monospace';
      ctx.fillText(camId + ' RELAY', c.width / 2, 42);
      ctx.fillStyle = '#e5a858'; ctx.font = '700 20px monospace';
      ctx.fillText(zoneLabel, c.width / 2, 84);
    }, 384, 112));
    const plate = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.66, 0.20)),
      trackMat(new THREE.MeshStandardMaterial({ map: plateTex, emissiveMap: plateTex, emissive: 0x775a38, emissiveIntensity: 0.45, roughness: 0.42 }))
    );
    plate.position.set(0, 0.50, 0.02); g.add(plate);
    const cond = new THREE.Mesh(unitCylGeo, matConduit);
    cond.scale.set(0.026, 2.2, 0.026); cond.position.set(0, 1.44, -0.02); g.add(cond);
    root.add(g);
    if (game.world?.interactables) {
      game.world.interactables.push(g);
      addedInteractables.push(g);
    }
    const nx = Math.sin(rotY), nz = Math.cos(rotY);
    virtualLights.push({ x: x + nx * 0.9, y: y0 + 2.25, z: z + nz * 0.9, color: 0xe6a256, intensity: 7.0, range: 9.5 });
    return { group: g, ledMat, lever };
  };
  const cam05Relay = makeCamRelayJunction('CAM 05', 'ATRIUM NORTH', -5.50, -111.80, 0);
  const cam02Relay = makeCamRelayJunction('CAM 02', 'WEST GALLERY', -28.80, -109.00, Math.PI / 2);

  // Luis Ortega's Last Patrol Post (SW Concourse against v129_firebreak_x_-29_-48) + Override Keycard
  const patrolStand = addBox(-28.42, y0 + 0.48, -45.50, 0.62, 0.96, 1.04, matDarkSteel);
  addSolidCollider(-28.78, -28.08, -46.06, -44.94, patrolStand);
  const patrolStencil = makeWallStencil(THREE, 'PATROL POST 04', 1.68, 0.32, 'rgba(235,204,132,0.92)');
  trackTex(patrolStencil.tex); trackMat(patrolStencil.mat);
  patrolStencil.mesh.position.set(-28.86, y0 + 1.88, -45.50);
  patrolStencil.mesh.rotation.y = Math.PI / 2;
  root.add(patrolStencil.mesh);
  // Glowing amber patrol lantern on the stand
  addBox(-28.42, y0 + 1.06, -45.84, 0.14, 0.20, 0.14, trackMat(new THREE.MeshStandardMaterial({
    color: 0xffd27a, emissive: 0xffa838, emissiveIntensity: 1.5, roughness: 0.25
  })));
  virtualLights.push({ x: -27.4, y: y0 + 1.9, z: -45.5, color: 0xffb658, intensity: 8.5, range: 11.0 });
  // Luis's Secondary Security Override Keycard pickup
  const luisKeyGroup = new THREE.Group();
  luisKeyGroup.position.set(-28.34, y0 + 1.06, -45.32);
  luisKeyGroup.userData = { type: 'ch3_luis_key_v270', label: "Luis Ortega's Override Keycard", floatBase: y0 + 1.06 };
  const keyCardMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.18, 0.02, 0.28)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xd8c882, emissive: 0xe5b848, emissiveIntensity: 0.85, roughness: 0.3, metalness: 0.45 }))
  );
  const keyLanyard = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.10, 0.014, 8, 16)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x204878, roughness: 0.7 }))
  );
  keyLanyard.rotation.x = Math.PI / 2;
  keyLanyard.position.set(0, 0.01, -0.18);
  luisKeyGroup.add(keyCardMesh, keyLanyard);
  root.add(luisKeyGroup);
  if (game.world?.interactables) {
    game.world.interactables.push(luisKeyGroup);
    addedInteractables.push(luisKeyGroup);
  }
  // Extra Mall Patrol Pager decoy near Dry Fountain so players have stealth tools out in the concourse
  const mallDecoy = new THREE.Group();
  mallDecoy.position.set(4.50, y0 + 0.86, -75.00);
  mallDecoy.userData = { type: 'decoy', label: 'Mall Patrol Pager', collected: false, floatBase: y0 + 0.86, phase: 1.2 };
  const pagerBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.10, 0.24)), matDarkSteel);
  const pagerLed = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.03, 8, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x204832, emissive: 0x48e090, emissiveIntensity: 1.4 }))
  );
  pagerLed.position.set(0.05, 0.06, -0.06);
  mallDecoy.add(pagerBody, pagerLed);
  root.add(mallDecoy);
  if (game.world?.interactables) {
    game.world.interactables.push(mallDecoy);
    addedInteractables.push(mallDecoy);
  }

  // V269: Locked 1997 Emergency Fire Bulkhead sealing east_gallery__annex_threshold (x=29.0, z=-101..-97)
  // Makes South Annex Shutter (37.5, -101) the EXCLUSIVE way into annex_threshold -> East Wing Fire Door,
  // giving the Shutter Interlock real tactical purpose (seal West Mall against Attendant, open South Annex to escape).
  const bulkheadFrame = addBox(29.00, y0 + 0.52, -99.00, 0.22, 1.04, 4.02, matDarkSteel);
  addBox(29.00, y0 + 3.22, -99.00, 0.24, 0.48, 4.04, matDarkSteel);
  addBox(29.00, y0 + 1.72, -100.92, 0.24, 3.44, 0.18, matDarkSteel);
  addBox(29.00, y0 + 1.72, -97.08,  0.24, 3.44, 0.18, matDarkSteel);
  addBox(29.00, y0 + 2.02, -99.00, 0.14, 0.08, 3.96, matDarkSteel);
  for (let bz = -100.62; bz <= -97.38; bz += 0.27) {
    addPipe(29.00, y0 + 1.04, bz, 29.00, y0 + 2.98, bz, 0.022, matConduit);
  }
  addSolidCollider(28.80, 29.20, -101.00, -97.00, bulkheadFrame);
  const bulkheadPlateTex = trackTex(makeCanvasTex(THREE, (ctx, c) => {
    ctx.fillStyle = '#241414'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#d94d3f'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f2d6ce'; ctx.font = '900 30px monospace';
    ctx.fillText('FIRE BULKHEAD SEALED', c.width / 2, 46);
    ctx.fillStyle = '#f0a668'; ctx.font = '700 20px monospace';
    ctx.fillText('USE SECURITY SOUTH ANNEX SHUTTER', c.width / 2, 88);
  }, 512, 128));
  const bulkheadPlateMat = trackMat(new THREE.MeshStandardMaterial({
    map: bulkheadPlateTex, emissiveMap: bulkheadPlateTex, emissive: 0x77332a, emissiveIntensity: 0.35, roughness: 0.45
  }));
  for (const [bx, ry] of [[28.87, -Math.PI / 2], [29.13, Math.PI / 2]]) {
    const bp = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75, 0.42)), bulkheadPlateMat);
    bp.position.set(bx, y0 + 1.56, -99.0);
    bp.rotation.y = ry;
    root.add(bp);
  }

  // 5. Primary Security Command Center (North Wall, x: 35..40.5, z: -114.80)
  // Recessed wall-mounted 4-screen LIVE CRT surveillance rack cleanly ABOVE cctvConsole & routeConsole (zero overlap!)
  const wallMountZ = -114.78;
  addBox(37.70, y0 + 1.92, wallMountZ - 0.04, 4.95, 1.56, 0.16, matDarkSteel);

  const feeds = game.ch3V22?.feeds || [
    { id: 'CAM 02', label: 'WEST JUNCTION', bounds: [-29, -11, -111, -43] },
    { id: 'CAM 05', label: 'RECEIVING', bounds: [47, 56, -115, -101] },
    { id: 'CAM 09', label: 'NORTH SECURITY HALL', bounds: [29, 46, -115, -101] },
    { id: 'CAM 12', label: 'SECONDARY SECURITY', bounds: [29, 56, -101, -97] }
  ];
  const crtMonitors = [];
  feeds.forEach((feed, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const mx = 36.75 + col * 1.90;
    const my = y0 + 1.62 + (1 - row) * 0.68;
    addBox(mx, my, wallMountZ + 0.08, 1.18, 0.58, 0.34, matDarkSteel);
    const crt = createLiveCrtMonitorTex(THREE, feed.id, feed.label);
    trackTex(crt.tex);
    const screenMat = trackMat(new THREE.MeshStandardMaterial({
      map: crt.tex, emissiveMap: crt.tex, emissive: 0xffffff, emissiveIntensity: 0.92, roughness: 0.24
    }));
    const screen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.96, 0.46)), screenMat);
    screen.position.set(mx, my, wallMountZ + 0.26);
    root.add(screen);
    const ledMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0x1a3828, emissive: 0x3ed982, emissiveIntensity: 0.7, roughness: 0.25
    }));
    const led = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 10, 10)), ledMat);
    led.position.set(mx + 0.48, my - 0.20, wallMountZ + 0.27);
    root.add(led);
    crtMonitors.push({ feed, crt, screenMat, ledMat });
  });

  // Clear diegetic console headers above CCTV (left) & Shutter Interlock (right) + Security Sector Diagram
  const makeWallPlate = (title, sub, accent, x, y, z, ry, w = 1.65, h = 0.36) => {
    const tx = trackTex(makeCanvasTex(THREE, (ctx, c) => {
      ctx.fillStyle = '#141a18'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = accent; ctx.lineWidth = 8; ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#e2eae2'; ctx.font = '900 34px monospace';
      ctx.fillText(title, c.width / 2, sub ? 44 : 64);
      if (sub) { ctx.fillStyle = accent; ctx.font = '700 22px monospace'; ctx.fillText(sub, c.width / 2, 88); }
    }, 512, 128));
    const m = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(w, h)),
      trackMat(new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0x88aa9c, emissiveIntensity: 0.35, roughness: 0.42 }))
    );
    m.position.set(x, y, z);
    m.rotation.y = ry;
    root.add(m);
    return m;
  };
  makeWallPlate('1. CCTV MATRIX', 'INSPECT FEEDS [E]', '#5fd89c', 36.20, y0 + 2.86, -114.84, 0, 1.72, 0.38);
  makeWallPlate('2. SHUTTER INTERLOCK', 'SWITCH ROUTE [E]', '#64b8ff', 39.20, y0 + 2.86, -114.84, 0, 1.72, 0.38);

  // Compact side stand for PC tower + coffee cup (west of CCTV console, zero console overlap!)
  const sideStand = addBox(34.55, y0 + 0.42, -114.42, 0.72, 0.84, 0.68, matCabinetSteel);
  addSolidCollider(34.15, 34.95, -114.80, -114.04, sideStand);

  // Institutional Security Sector Map mounted cleanly on west wall next to Key Control
  const sectorMapTex = trackTex(makeCanvasTex(THREE, (ctx, c) => {
    ctx.fillStyle = '#141b1a'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#536e65'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    ctx.fillStyle = '#d6e4dc'; ctx.font = '900 19px monospace';
    ctx.fillText('PINEWOOD SECURITY — RECOVERY PLAN', 20, 34);
    ctx.strokeStyle = '#7db89c'; ctx.lineWidth = 3;
    ctx.strokeRect(24, 48, 224, 118);
    ctx.fillStyle = '#9cd9bc'; ctx.font = '700 13px monospace';
    ctx.fillText('OUTSIDE WEST SHUTTER:', 34, 70);
    ctx.fillStyle = '#e8c47a'; ctx.font = '600 12px monospace';
    ctx.fillText('• CAM 05: ATRIUM NORTH', 34, 94);
    ctx.fillText('• CAM 02: WEST GALLERY', 34, 114);
    ctx.fillText('• LUIS KEY: SW PATROL POST', 34, 134);
    ctx.fillStyle = '#5fd89c'; ctx.fillText('(INTERLOCK SEALS WEST!)', 34, 155);
    // Secondary Security box
    ctx.strokeStyle = '#e5a45c'; ctx.strokeRect(258, 72, 228, 94);
    ctx.fillStyle = '#f2c278'; ctx.font = '700 13px monospace';
    ctx.fillText('SECONDARY SECURITY', 270, 96);
    ctx.fillStyle = '#cbb48c'; ctx.font = '600 12px monospace';
    ctx.fillText('MAG-LOCK REQUIRES:', 270, 118);
    ctx.fillText('2/2 CAM RELAYS + KEY', 270, 138);
    ctx.fillText('-> RECOVER VHS LS-05', 270, 156);
    // South Annex -> East Wing bar
    ctx.strokeStyle = '#6ea2a6'; ctx.strokeRect(24, 180, 462, 54);
    ctx.fillStyle = '#e85a4f'; ctx.font = '900 14px monospace';
    ctx.fillText('[X SEALED]', 34, 212);
    ctx.fillStyle = '#b4d8dc'; ctx.font = '700 13px monospace';
    ctx.fillText('SOUTH ANNEX ---> EAST WING FIRE DOOR', 138, 212);
  }, 512, 256));
  const sectorMap = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.62, 0.82)),
    trackMat(new THREE.MeshStandardMaterial({ map: sectorMapTex, emissiveMap: sectorMapTex, emissive: 0x55776c, emissiveIntensity: 0.28, roughness: 0.55 }))
  );
  sectorMap.position.set(29.15, y0 + 1.62, -110.5);
  sectorMap.rotation.y = Math.PI / 2;
  root.add(sectorMap);

  // Key-Control Pegboard + 1997 Pinewood Sector Diagram on North Wall west of monitors
  const keyBoardTex = trackTex(makeCanvasTex(THREE, (ctx, c) => {
    ctx.fillStyle = '#24292b'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#606b6a'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    ctx.fillStyle = '#d4dcd4'; ctx.font = '700 22px monospace';
    ctx.fillText('KEY CONTROL — PINEWOOD SECURITY', 28, 44);
    ctx.font = '600 16px monospace'; ctx.fillStyle = '#9aa8a0';
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 5; col++) {
        const kx = 42 + col * 88, ky = 84 + r * 38;
        ctx.fillStyle = (r === 2 && col === 3) ? '#a3382e' : '#c8a95a';
        ctx.beginPath(); ctx.arc(kx, ky, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9aa8a0';
        ctx.fillText(`K-${r * 5 + col + 1}`, kx + 12, ky + 5);
      }
    }
  }, 512, 256));
  const keyBoard = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.52, 0.78)),
    trackMat(new THREE.MeshStandardMaterial({ map: keyBoardTex, roughness: 0.65 }))
  );
  keyBoard.position.set(29.15, y0 + 1.62, -112.5);
  keyBoard.rotation.y = Math.PI / 2;
  root.add(keyBoard);

  // 6. Luis Ortega's Secondary Security Set Piece (x: 39.2..43.8, z: -107.8..-101.2)
  buildSculptedLuisRemainsV265(THREE, root, y0, { denimTex, linenTex }, trackGeo, trackMat, trackTex);

  // Disconnected PA Audio Rack (south wall of Secondary Security) with pulled cables!
  const paRackX = 40.35, paRackZ = -101.58;
  const paRack = addBox(paRackX, y0 + 0.94, paRackZ, 0.84, 1.88, 0.54, matDarkSteel);
  addSolidCollider(paRackX - 0.45, paRackX + 0.45, paRackZ - 0.32, paRackZ + 0.32, paRack);
  const paFaultMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x3a0c0a, emissive: 0xe63628, emissiveIntensity: 1.45, roughness: 0.32
  }));
  for (let i = 0; i < 5; i++) {
    addBox(paRackX, y0 + 0.36 + i * 0.28, paRackZ - 0.28, 0.68, 0.16, 0.04, matCabinetSteel);
    if (i === 2) {
      addBox(paRackX + 0.24, y0 + 0.36 + i * 0.28, paRackZ - 0.31, 0.08, 0.04, 0.02, paFaultMat);
    }
  }
  // Pulled/dangling PA amplifier cables spilling onto the floor
  addPipe(paRackX - 0.18, y0 + 0.92, paRackZ - 0.28, paRackX - 0.48, y0 + 0.04, paRackZ - 0.82, 0.018, matCable);
  addPipe(paRackX + 0.04, y0 + 0.66, paRackZ - 0.28, paRackX + 0.22, y0 + 0.04, paRackZ - 0.94, 0.018, matCable);
  addPipe(paRackX + 0.20, y0 + 1.18, paRackZ - 0.28, paRackX + 0.46, y0 + 0.05, paRackZ - 0.72, 0.016, matCable);

  // Playback 04 Surveillance VCR + CRT Desk right beside LS-05 (x: 43.35, z: -105.10 — clear of LS-05 & tape vault door!)
  const vcrX = 43.35, vcrZ = -105.10;
  const vcrDesk = addBox(vcrX, y0 + 0.40, vcrZ, 0.74, 0.80, 1.24, matDarkSteel);
  addSolidCollider(vcrX - 0.42, vcrX + 0.42, vcrZ - 0.66, vcrZ + 0.66, vcrDesk);
  addBox(vcrX + 0.04, y0 + 0.90, vcrZ + 0.18, 0.44, 0.16, 0.56, matCabinetSteel); // VHS deck
  addBox(vcrX + 0.02, y0 + 1.24, vcrZ + 0.18, 0.46, 0.48, 0.54, matDarkSteel);   // CRT housing
  const pbTex = trackTex(makeCanvasTex(THREE, (ctx, c) => {
    ctx.fillStyle = '#071411'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#4e9e7e'; ctx.lineWidth = 6; ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    ctx.fillStyle = '#a8ecd0'; ctx.font = '700 22px monospace';
    ctx.fillText('PLAYBACK 04 — PAUSE', 22, 42);
    ctx.font = '600 16px monospace'; ctx.fillStyle = '#7ad1ae';
    ctx.fillText('21:41 PA -> FOOD COURT', 22, 82);
    ctx.fillText('21:42 FIGURE ENTERS WEST', 22, 108);
    ctx.fillText('21:48 PA -> CASSETTE CASTLE', 22, 134);
    ctx.fillStyle = '#f2b866';
    ctx.fillText('CALL FIRST. FIGURE SECOND.', 22, 170);
  }, 384, 216));
  const pbScreen = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.46, 0.34)),
    trackMat(new THREE.MeshStandardMaterial({
      map: pbTex, emissiveMap: pbTex, emissive: 0xffffff, emissiveIntensity: 0.95, roughness: 0.25
    }))
  );
  pbScreen.position.set(vcrX - 0.22, y0 + 1.24, vcrZ + 0.18);
  pbScreen.rotation.y = -Math.PI / 2;
  root.add(pbScreen);

  // 7. Shutter Status Bars & Real East Wing Fire Door Frame (x = 55.65, z = -99.0)
  const makeShutterIndicator = (x, y, z, rotY) => {
    addBox(x, y, z, 1.30, 0.14, 0.10, matDarkSteel, rotY);
    const mat = trackMat(new THREE.MeshStandardMaterial({
      color: 0x183828, emissive: 0x3ed982, emissiveIntensity: 1.4, roughness: 0.25
    }));
    const bar = addBox(x, y, z, 1.12, 0.06, 0.12, mat, rotY);
    return { bar, mat };
  };
  const westInd = makeShutterIndicator(29.18, y0 + 2.66, -105.5, Math.PI / 2);
  const eastInd = makeShutterIndicator(37.50, y0 + 2.66, -101.16, 0);
  const exitInd = makeShutterIndicator(55.48, y0 + 2.64, -99.0, Math.PI / 2);

  // Overhead steel cable trays & fire conduit runs through Security and Annex Threshold
  addPipe(37.7, ceilY - 0.18, -114.4, 37.7, ceilY - 0.18, -101.2, 0.045, matConduit);
  addPipe(29.3, ceilY - 0.18, -105.5, 39.0, ceilY - 0.18, -105.5, 0.040, matConduit);
  addPipe(29.4, ceilY - 0.18, -99.0, 55.6, ceilY - 0.18, -99.0, 0.050, matConduit);
  addPipe(29.4, ceilY - 0.26, -97.4, 55.6, ceilY - 0.26, -97.4, 0.032, matConduit);

  // 8. Quiet Concrete Doorway Stencils (auto-fitted width so never clipped; FrontSide so never mirrored!)
  const stencils = [
    { text: 'SECONDARY SECURITY', x: 39.48, y: y0 + 2.86, z: -104.0, ry: -Math.PI / 2, w: 1.96, h: 0.34 },
    { text: 'WEST MALL',          x: 29.14, y: y0 + 2.98, z: -105.5, ry:  Math.PI / 2, w: 1.85, h: 0.34 },
    { text: 'SOUTH ANNEX',        x: 37.50, y: y0 + 2.98, z: -101.14, ry: Math.PI,     w: 1.85, h: 0.34 },
    { text: 'EAST WING',          x: 55.50, y: y0 + 2.98, z: -99.0,  ry: -Math.PI / 2, w: 1.85, h: 0.34 }
  ];
  for (const st of stencils) {
    const s = makeWallStencil(THREE, st.text, st.w, st.h);
    trackTex(s.tex);
    trackMat(s.mat);
    s.mesh.position.set(st.x, st.y, st.z);
    s.mesh.rotation.y = st.ry;
    root.add(s.mesh);
  }

  // 9. Virtual Ceiling Fixtures & Dramatic Accents (driven by 4-slot pooled PointLights)
  addCeilingFixture(37.5, -112.2, 0x9cd2c2, 10.5, 13, 0);            // Primary Security Command Desk
  addCeilingFixture(33.2, -105.5, 0x94bdb8, 8.5, 12, Math.PI / 2);   // Security Lobby / West Shutter
  addCeilingFixture(41.6, -104.5, 0xcab084, 9.5, 10, 0);             // Luis's Secondary Security warm fill
  addCeilingFixture(37.5, -99.0,  0x8eb4b0, 8.5, 13, 0);             // Annex Threshold West
  addCeilingFixture(47.0, -99.0,  0x8eb4b0, 8.0, 13, 0);             // Annex Threshold Mid
  addCeilingFixture(54.2, -99.0,  0xe5a45c, 9.0, 10, Math.PI / 2);   // East Wing Fire Door amber beacon

  // 10. Grounded Local CC0 Institutional Dressing (pre-normalized once per GLB, awaited inside loading screen!)
  const gltfLoader = new GLTFLoader();
  const propSpecs = [
    // Primary Security command office & 1990s workstation dressing (tucked strictly against walls/stands)
    { key: 'pcTower',     x: 34.45, z: -114.42, yOff: 0.84, h: 0.36, rot: 0,      bounds: [29.4, 43.6, -114.8, -101.4], noCol: true },
    { key: 'cup',         x: 34.78, z: -114.28, yOff: 0.84, h: 0.13, rot: 0.4,    bounds: [29.4, 43.6, -114.8, -101.4], noCol: true },
    { key: 'spilledCan',  x: 33.75, z: -114.30, h: 0.52, rot: 0.2,                bounds: [29.4, 43.6, -114.8, -101.4] },
    { key: 'boxClosed',   x: 29.6,  z: -113.6,  h: 0.54, rot: 0.12,               bounds: [29.4, 43.6, -114.7, -101.4] },
    { key: 'boxOpen',     x: 29.7,  z: -102.0,  h: 0.62, rot: -0.08,              bounds: [29.4, 38.6, -114.7, -101.4] },
    // Secondary Security archive clutter & knocked chair behind Luis's barricade (clear of tape vault door!)
    { key: 'boxClosed',   x: 40.9,  z: -108.4,  h: 0.52, rot: 0.18,               bounds: [39.9, 43.7, -108.9, -101.4] },
    { key: 'deskChair',   x: 41.8,  z: -106.8,  h: 0.88, rot: 2.4,                bounds: [39.9, 43.7, -108.9, -101.4] },
    { key: 'vhs',         x: 43.25, z: -105.55, yOff: 0.80, h: 0.04, rot: 0.35,   bounds: [39.9, 43.7, -108.9, -101.4], noCol: true },
    // Annex Threshold service corridor utility props (strictly along south wall z=-97.5 so 2.6m lane stays wide open!)
    { key: 'barrel',      x: 33.4,  z: -97.55,  h: 0.92, rot: 0,                  bounds: [29.5, 55.2, -100.7, -97.2] },
    { key: 'pushCart',    x: 42.2,  z: -97.55,  h: 0.88, rot: 0.04,               bounds: [29.5, 55.2, -100.7, -97.2] },
    { key: 'barrel',      x: 52.6,  z: -97.55,  h: 0.92, rot: 0.4,                bounds: [29.5, 55.2, -100.7, -97.2] }
  ];

  const loadNormalizedGlb = relPath => {
    const url = new URL('../' + relPath, import.meta.url).href;
    let p = GLB_CACHE_V265.get(url);
    if (!p) {
      p = gltfLoader.loadAsync(url).then(gltf => {
        const tmpl = gltf.scene;
        tmpl.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(tmpl);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        return { tmpl, size, center, minY: box.min.y };
      });
      GLB_CACHE_V265.set(url, p);
    }
    return p;
  };

  const uniqueKeys = [...new Set(propSpecs.map(p => p.key))];
  const glbReady = Promise.all(uniqueKeys.map(async key => {
    try {
      const { tmpl, size, center, minY } = await loadNormalizedGlb(GLB[key]);
      if (disposed) return;
      const baseH = Math.max(0.05, size.y);
      for (const spec of propSpecs) {
        if (spec.key !== key) continue;
        const obj = tmpl.clone(true);
        const sc = spec.h / baseH;
        obj.scale.setScalar(sc);
        obj.rotation.y = spec.rot || 0;
        const halfX = (size.x * sc) * 0.5;
        const halfZ = (size.z * sc) * 0.5;
        const [bx1, bx2, bz1, bz2] = spec.bounds;
        const cx = Math.max(bx1 + halfX, Math.min(bx2 - halfX, spec.x));
        const cz = Math.max(bz1 + halfZ, Math.min(bz2 - halfZ, spec.z));
        obj.position.set(cx - center.x * sc, y0 + (spec.yOff || 0) - minY * sc, cz - center.z * sc);
        obj.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
        root.add(obj);
        if (!spec.noCol && halfX > 0.14) {
          addSolidCollider(cx - halfX, cx + halfX, cz - halfZ, cz + halfZ, obj);
        }
      }
    } catch (_) {}
  }));

  const ready = Promise.all([...pendingLoads, glbReady]).then(() => undefined);

  const syncLights = (cx, cz) => {
    const px = Number.isFinite(cx) ? cx : (game.controls?.yaw?.position?.x ?? 32.0);
    const pz = Number.isFinite(cz) ? cz : (game.controls?.yaw?.position?.z ?? -112.0);
    const ranked = virtualLights
      .map(l => {
        const dx = l.x - px, dz = l.z - pz;
        return { l, d2: dx * dx + dz * dz };
      })
      .sort((a, b) => a.d2 - b.d2);
    for (let i = 0; i < lightPool.length; i++) {
      const slot = lightPool[i];
      const hit = ranked[i];
      if (hit && hit.d2 < 625) {
        slot.position.set(hit.l.x, hit.l.y, hit.l.z);
        slot.color.setHex(hit.l.color);
        slot.intensity = hit.l.intensity;
        slot.distance = hit.l.range;
      } else {
        slot.intensity = 0;
      }
    }
  };
  syncLights(32.0, -112.0);

  let t = 0;
  function update(dt) {
    if (disposed) return;
    t += dt;
    const s = game.ch3V22;
    const attPos = game.attendant?.root?.visible ? game.attendant.root.position : null;

    // 1. Update live 4-CRT Surveillance Monitor Wall (real motion alerts, offline static for CAM 02/05 until restored!)
    for (const m of crtMonitors) {
      const offline = (m.feed.id === 'CAM 02' && !s?.cam02Online) || (m.feed.id === 'CAM 05' && !s?.cam05Online);
      const b = m.feed.bounds;
      const seen = !offline && !!(attPos && attPos.x >= b[0] && attPos.x <= b[1] && attPos.z >= b[2] && attPos.z <= b[3]);
      m.crt.draw(seen, t, offline);
      m.ledMat.emissive.setHex(offline ? 0xd94528 : seen ? 0xff3b2c : 0x3ed982);
      m.ledMat.emissiveIntensity = offline ? (0.45 + 0.35 * Math.sin(t * 3.5)) : seen ? (1.2 + 0.5 * Math.sin(t * 8)) : 0.65;
    }

    // 2. Sync Camera Relay Junctions, Luis Keycard float, & Secondary Security sliding Mag-Door
    cam05Relay.ledMat.emissive.setHex(s?.cam05Online ? 0x3ed982 : 0xe83b2c);
    cam05Relay.lever.rotation.x = s?.cam05Online ? -0.45 : 0.45;
    cam02Relay.ledMat.emissive.setHex(s?.cam02Online ? 0x3ed982 : 0xe83b2c);
    cam02Relay.lever.rotation.x = s?.cam02Online ? -0.45 : 0.45;
    if (luisKeyGroup.visible) {
      luisKeyGroup.position.y = luisKeyGroup.userData.floatBase + Math.sin(t * 2.4) * 0.04;
      luisKeyGroup.rotation.y = t * 1.1;
    }
    if (s?.secDoorOpen) {
      secDoorCol.disabled = true;
      secReaderLedMat.emissive.setHex(0x3ed982);
      secDoorAnim = Math.min(1, secDoorAnim + dt * 2.2);
      secDoorLeaf.position.z = -104.00 - secDoorAnim * 1.95;
    } else if (s?.cam05Online && s?.cam02Online && s?.luisKeyFound) {
      secReaderLedMat.emissive.setHex(0xf2b844);
      secReaderLedMat.emissiveIntensity = 1.0 + 0.5 * Math.sin(t * 5);
    }

    // 3. Sync overhead shutter & East Wing Fire Door indicator bars
    const westOpen = !s || s.route === 'west';
    westInd.mat.emissive.setHex(westOpen ? 0x3ed982 : 0xd93428);
    eastInd.mat.emissive.setHex(westOpen ? 0xd93428 : 0x3ed982);
    exitInd.mat.emissive.setHex(s?.luisEvidence ? 0x3ed982 : 0xe59c38);

    syncLights();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    root.removeFromParent();
    for (const o of hiddenLegacy) o.visible = true;
    for (const obj of addedInteractables) {
      const idx = game.world?.interactables?.indexOf(obj) ?? -1;
      if (idx >= 0) game.world.interactables.splice(idx, 1);
    }
    for (const c of addedColliders) {
      const idx = game.world?.colliders?.indexOf(c) ?? -1;
      if (idx >= 0) game.world.colliders.splice(idx, 1);
    }
    game.world?.navCache?.clear?.();
    disposables.geos.forEach(g => g.dispose?.());
    disposables.mats.forEach(m => m.dispose?.());
    disposables.texs.forEach(tx => tx.dispose?.());
  }

  window.__PINEWOOD_CH3_V265__ = {
    version: 270,
    northLiftSpawn: true,
    northLiftLandingDoor: true,
    eastWingDuplicateGateHidden: true,
    eastWingPortalHeaderSealed: true,
    secondarySecuritySubdivided: true,
    secondarySecurityMagLocked: true,
    mallCamRelaysAndLuisKey: true,
    westAnnexBulkheadSealed: true,
    liveCrtWall: crtMonitors.length,
    sculptedLuisRemains: true,
    luisWallPropped: true,
    pooledPointLights: CH3_LIGHT_POOL_SIZE,
    extraSpotLights: 0,
    eastWingFireDoorAtPortal: true
  };
  return { root, update, syncLights, setLiftDoorOpen, unlockSecondaryDoor, dispose, ready };
}

/**
 * V268 Ground-Floor Wall Gap Sealer: closes all 9 measured horizontal & vertical
 * black-void seams between rooms on the Ground Floor (G) using the live shell wall
 * material so walls meet cleanly across Chapters 1, 3, 4, and 6 without altering
 * physical-shell-v67 or V164 section invariants.
 */
export function installGroundWallGapSealerV268(game, layout, THREE) {
  const root = new THREE.Group();
  root.name = 'ground_wall_gap_sealer_v268';
  game.world.root.add(root);

  const geos = [];
  const addedCols = [];
  const y0 = layout?.y ?? 0;

  const liveWall = game.mallV70?.group?.getObjectByName?.('security_x_46_-115')
    || game.mallV70?.group?.getObjectByName?.('north_service_z_-112_-11')
    || game.mallV70?.group?.getObjectByName?.('food_court_z_-97_29');
  const matFallback = liveWall?.material
    ? null
    : new THREE.MeshStandardMaterial({ color: 0xaba79c, roughness: 0.92, metalness: 0.02 });
  const mat = liveWall?.material || matFallback;

  const seal = (id, cx, cz, w, d, bottom, top, addCol = false) => {
    const h = top - bottom;
    const geo = new THREE.BoxGeometry(w, h, d);
    const uv = geo.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) {
      const f = Math.floor(i / 4);
      const uLen = f < 2 ? d : w;
      const vLen = (f === 2 || f === 3) ? d : h;
      uv.setXY(i, uv.getX(i) * uLen / 3, uv.getY(i) * vLen / 3);
    }
    uv.needsUpdate = true;
    geos.push(geo);
    const m = new THREE.Mesh(geo, mat);
    m.name = 'v268_seal_' + id;
    m.position.set(cx, y0 + bottom + h / 2, cz);
    m.receiveShadow = true;
    root.add(m);
    if (addCol && game.world?.colliders) {
      const c = {
        minX: cx - w / 2, maxX: cx + w / 2,
        minZ: cz - d / 2, maxZ: cz + d / 2,
        navBlock: true, physicalBlock: true, disabled: false, owner: m
      };
      game.world.colliders.push(c);
      addedCols.push(c);
    }
    return m;
  };

  // 1 & 2. Annex Threshold floor-to-ceiling 1.0m gaps at x=46..47 (north z=-101 & south z=-97)
  seal('annex_north_46_47', 46.5, -101.0, 1.24, 0.24, 0, 3.55, true);
  seal('annex_south_46_47', 46.5, -97.0,  1.24, 0.24, 0, 3.55, true);
  // 3. East Gallery upper spandrel above Annex Threshold opening (x=29, z=-101..-97, y=3.44..5.30)
  seal('east_gallery_annex_upper', 29.0, -99.0, 0.24, 4.24, 3.44, 5.30, false);
  // 4. Central Gallery north upper spandrel above North Service (z=-112, x=-11..11, y=3.54..5.40)
  seal('atrium_north_upper', 0.0, -112.0, 22.24, 0.24, 3.54, 5.40, false);
  // 5 & 6. Central Gallery north-west & north-east upper corner returns (x=-11 z=-112..-111, x=11 z=-112..-110)
  seal('atrium_nw_corner_upper', -11.0, -111.5, 0.24, 1.24, 3.44, 5.40, false);
  seal('atrium_ne_corner_upper',  11.0, -111.0, 0.24, 2.24, 3.54, 5.40, false);
  // 7 & 8. Central Gallery south upper spandrel above Service Vestibule (z=-43, x=7..11) + 0.09m vertical crack at x=8.95
  seal('atrium_south_vestibule_upper', 9.0, -43.0, 4.24, 0.24, 3.54, 5.40, false);
  seal('atrium_south_crack_895', 8.96, -43.0, 0.22, 0.24, 0, 3.55, false);
  // 9. Boarded Lobby / West Gallery ceiling height transition soffit (z=-43, x=-17..-11, y=5.20..6.12)
  seal('boarded_west_gallery_soffit', -14.0, -43.0, 6.24, 0.24, 5.20, 6.12, false);

  return {
    root,
    sealedCount: 9,
    dispose() {
      root.removeFromParent();
      for (const c of addedCols) {
        const idx = game.world?.colliders?.indexOf(c) ?? -1;
        if (idx >= 0) game.world.colliders.splice(idx, 1);
      }
      geos.forEach(g => g.dispose?.());
      matFallback?.dispose?.();
    }
  };
}
