import {GLTFLoader} from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';

const LOCAL_TEX = {
  concrete: 'assets/vendor/builder/materials-v91/cracked_concrete_wall_diff_1k.jpg',
  floor: 'assets/vendor/builder/materials-v91/concrete_floor_worn_001_diff_1k.jpg',
  rust: 'assets/vendor/builder/materials-v91/rusty_metal_04_diff_1k.jpg',
  rustPaint: 'assets/vendor/builder/materials-v91/rusty_painted_metal_diff_1k.jpg',
  shutter: 'assets/vendor/builder/materials-v91/painted_metal_shutter_diff_1k.jpg',
  denim: 'assets/vendor/builder/materials-v91/denim_fabric_04_diff_1k.jpg',
  linen: 'assets/vendor/builder/materials-v91/rough_linen_diff_1k.jpg',
  woodDesk: 'assets/vendor/builder/materials-v91/wood_table_worn_diff_1k.jpg'
};

// Lean local vendored GLB catalog (eliminated 14+ MB of multi-MB tiny props for instant loading & smooth FPS)
const LOCAL_GLB = {
  pallet: 'assets/vendor/builder/vestibule-v98/models/wood-pallet.glb',
  brokenPallet: 'assets/vendor/builder/vestibule-v98/models/broken-wood-pallet.glb',
  palletJack: 'assets/vendor/builder/vestibule-v98/models/manual-pallet-jack.glb',
  forklift: 'assets/vendor/builder/vestibule-v98/models/compact-forklift.glb',
  barrel: 'assets/vendor/builder/vestibule-v98/models/contractor-steel-barrel.glb',
  cableReel: 'assets/vendor/builder/vestibule-v98/models/electrical-cable-reel.glb',
  toolChest: 'assets/vendor/builder/vestibule-v98/models/rolling-tool-chest.glb',
  toolbox: 'assets/vendor/builder/vestibule-v98/models/metal-toolbox.glb',
  pipeBundle: 'assets/vendor/builder/vestibule-v98/models/pipe-bundle.glb',
  stepladder: 'assets/vendor/builder/vestibule-v98/models/service-stepladder.glb',
  pushCart: 'assets/vendor/builder/vestibule-v98/models/utility-push-cart.glb',
  workLight: 'assets/vendor/builder/vestibule-v98/models/tripod-work-light.glb',
  metalBarrier: 'assets/vendor/builder/vestibule-v98/models/metal-traffic-barrier.glb',
  plasticBarrier: 'assets/vendor/builder/vestibule-v98/models/plastic-work-barrier.glb',
  cone: 'assets/vendor/builder/vestibule-v98/models/weathered-traffic-cone.glb',
  cinderBlock: 'assets/vendor/builder/vestibule-v98/models/concrete-cinder-block.glb',
  corkBoard: 'assets/vendor/builder/wall-decay-v100/models/aged-cork-bulletin-board.glb',
  pcTower: 'assets/vendor/builder/models/era-v87/old-pc-compact-tower.glb',
  pcMonitor: 'assets/vendor/builder/models/furniture-kit/kenney-furniture-kit-computerscreen.glb',
  spilledCan: 'assets/vendor/builder/models/era-v87/spilled-trash-can.glb',
  boxClosed: 'assets/vendor/builder/models/furniture-kit/kenney-furniture-kit-cardboardboxclosed.glb',
  boxOpen: 'assets/vendor/builder/models/furniture-kit/kenney-furniture-kit-cardboardboxopen.glb',
  deskChair: 'assets/vendor/builder/models/furniture-kit/kenney-furniture-kit-chairdesk.glb',
  trashbag: 'assets/vendor/builder/models/era-v87/refuse-bags.glb'
};

// Module-level caches so textures & parsed GLBs survive chapter restarts with zero re-download/re-parse stutter
const TEXTURE_CACHE_V262 = new Map();
const GLTF_CACHE_V262 = new Map();

// All 5 out-of-place blue sci-fi Kenney props on B1 (meshes + colliders disabled together)
const HIDDEN_BLUE_PROP_RE = /^(?:furnished_|cc0_)?(?:relay_d_equipment|relay_e_equipment|feeder_equipment|service_floor_panel|service_wall_panel)$/;
const HIDDEN_BLUE_COLLIDER_IDS = new Set([
  'relay_d_equipment', 'relay_e_equipment', 'feeder_equipment',
  'service_floor_panel', 'service_wall_panel'
]);

// Quiet weathered concrete doorway stencils verified against constructPhysicalShell({level:'B1',chapter:2}).walls
// Each sits 0.01m proud of a real 0.24m concrete lintel (y0 + 2.50..y0 + 3.45) facing the approaching player.
export const LINTEL_STENCILS_V260 = [
  { wallId: 'portal_lintel_feeder_room__b1_spine',  x: 6.13,   yOff: 2.82, z: -92.0,  ry: Math.PI / 2,  text: 'FEEDER 4' },
  { wallId: 'portal_lintel_relay_d__feeder_room',   x: -15.87, yOff: 2.82, z: -92.0,  ry: Math.PI / 2,  text: 'RELAY D' },
  { wallId: 'portal_lintel_b1_cross__relay_d',      x: -26.5,  yOff: 2.82, z: -102.13, ry: Math.PI,     text: 'RELAY D' },
  { wallId: 'portal_lintel_relay_d__sump_pit',      x: -26.5,  yOff: 2.82, z: -82.13, ry: Math.PI,      text: 'SUMP 2' },
  { wallId: 'portal_lintel_b1_spine__flooded_walk', x: 15.87,  yOff: 2.82, z: -92.0,  ry: -Math.PI / 2, text: 'E. TUNNEL' },
  { wallId: 'portal_lintel_flooded_walk__relay_e',  x: 20.0,   yOff: 2.82, z: -82.13, ry: Math.PI,      text: 'RELAY E' },
  { wallId: 'portal_lintel_b1_cross__b1_stair',     x: 30.5,   yOff: 2.82, z: -107.87, ry: 0,            text: 'N. LIFT' }
];

// Inner safe wall boundaries per rebuilt B1 room (inset for 0.24m partitions / 0.46m exterior walls + 0.30m margin)
const ROOM_SAFE_BOUNDS = {
  freight_b1:   { minX: 21.1,   maxX: 25.55,  minZ: -115.45, maxZ: -108.45 },
  b1_spine:     { minX: 6.45,   maxX: 15.55,  minZ: -113.45, maxZ: -75.45 },
  b1_cross:     { minX: -36.55, maxX: 34.55,  minZ: -107.55, maxZ: -102.45 },
  feeder_room:  { minX: -15.55, maxX: 5.55,   minZ: -101.55, maxZ: -82.45 },
  relay_d:      { minX: -36.10, maxX: -16.45, minZ: -101.55, maxZ: -82.45 },
  sump_pit:     { minX: -36.55, maxX: -8.45,  minZ: -81.55,  maxZ: -68.60 },
  flooded_walk: { minX: 16.45,  maxX: 23.55,  minZ: -101.55, maxZ: -82.45 },
  relay_e:      { minX: 16.45,  maxX: 25.55,  minZ: -81.55,  maxZ: -68.60 },
  gavin_niche:  { minX: 26.45,  maxX: 34.55,  minZ: -81.55,  maxZ: -68.60 },
  b1_stair:     { minX: 26.45,  maxX: 34.55,  minZ: -115.45, maxZ: -108.45 }
};

function mappedBox(THREE, w, h, d, tileMetres = 3) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.getAttribute('uv');
  const sizes = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let side = 0; side < 6; side++) {
    for (let j = 0; j < 4; j++) {
      const i = side * 4 + j;
      uv.setXY(
        i,
        uv.getX(i) * Math.max(0.12, sizes[side][0] / tileMetres),
        uv.getY(i) * Math.max(0.12, sizes[side][1] / tileMetres)
      );
    }
  }
  uv.needsUpdate = true;
  return g;
}

function makeCanvasTex(THREE, draw, w = 512, h = 256) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, c);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeHazardStripeTex(THREE) {
  return makeCanvasTex(THREE, (ctx, c) => {
    ctx.fillStyle = '#735b24';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#141615';
    for (let px = -64; px < c.width + 64; px += 64) {
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px + 30, 0);
      ctx.lineTo(px - 12, c.height);
      ctx.lineTo(px - 42, c.height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    for (let i = 0; i < 65; i++) ctx.fillRect((i * 73) % c.width, (i * 29) % c.height, 18, 5);
  }, 512, 128);
}

function makeChainLinkTex(THREE) {
  const tex = makeCanvasTex(THREE, (ctx, c) => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = 'rgba(130, 138, 134, 0.85)';
    ctx.lineWidth = 4;
    const step = 32;
    for (let x = -c.height; x < c.width + c.height; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + c.height, c.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, c.height);
      ctx.lineTo(x + c.height, 0);
      ctx.stroke();
    }
  }, 256, 256);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeWallStencil(THREE, text) {
  const tex = makeCanvasTex(THREE, (ctx, c) => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(196, 188, 166, 0.70)';
    ctx.font = '700 66px "Courier New", Consolas, monospace';
    ctx.fillText(text, c.width / 2, c.height / 2);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    for (let i = 0; i < 82; i++) {
      ctx.fillRect((i * 97) % c.width, (i * 43) % c.height, 8 + (i % 14), 3);
    }
    ctx.globalCompositeOperation = 'source-over';
  }, 512, 128);
  const mat = new THREE.MeshBasicMaterial({
    map: tex, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, side: THREE.FrontSide
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.35), mat);
  return { mesh, tex, mat };
}

function makeHiVisVestTex(THREE) {
  return makeCanvasTex(THREE, (ctx, c) => {
    // Weathered dirty safety olive-lime mesh fabric
    ctx.fillStyle = '#5e6b28';
    ctx.fillRect(0, 0, c.width, c.height);
    // Subtle mesh weave & grime mottling
    for (let y = 0; y < c.height; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(20,24,14,0.18)' : 'rgba(255,255,220,0.05)';
      ctx.fillRect(0, y, c.width, 3);
    }
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = 'rgba(24,18,14,0.22)';
      ctx.beginPath();
      ctx.arc((i * 67) % c.width, (i * 91) % c.height, 10 + (i % 24), 0, Math.PI * 2);
      ctx.fill();
    }
    // Two horizontal retroreflective silver-gray safety bands with scuffed grime
    for (const ry of [170, 315]) {
      ctx.fillStyle = '#b4b8b0';
      ctx.fillRect(0, ry, c.width, 46);
      ctx.fillStyle = '#20241e';
      ctx.fillRect(0, ry - 4, c.width, 4);
      ctx.fillRect(0, ry + 46, c.width, 4);
      for (let i = 0; i < 36; i++) {
        ctx.fillStyle = 'rgba(35,30,22,0.34)';
        ctx.fillRect((i * 53) % c.width, ry + ((i * 17) % 38), 14 + (i % 18), 6);
      }
    }
    // Vertical shoulder reflective strips
    for (const rx of [96, 370]) {
      ctx.fillStyle = '#adb2aa';
      ctx.fillRect(rx, 0, 38, 170);
    }
    // Dark center zipper & piping
    ctx.fillStyle = '#1c1f1d';
    ctx.fillRect(c.width / 2 - 8, 0, 16, c.height);
    // Left chest badge pocket + Contractor 13 tag
    ctx.fillStyle = '#2a3022';
    ctx.fillRect(292, 86, 68, 56);
    ctx.fillStyle = '#d4ccb8';
    ctx.fillRect(306, 98, 40, 26);
    ctx.fillStyle = '#181818';
    ctx.font = '700 13px monospace';
    ctx.fillText('C-13', 311, 116);
  }, 512, 512);
}

function makeBloodDecalTex(THREE) {
  return makeCanvasTex(THREE, (ctx, c) => {
    ctx.clearRect(0, 0, c.width, c.height);
    const cx = c.width * 0.5, cy = c.height * 0.5;
    const blobs = [
      [0, 0, 130, 95, 0.88],
      [-55, -24, 78, 54, 0.72],
      [62, 28, 72, 48, 0.68],
      [25, -52, 52, 42, 0.62],
      [-70, 44, 48, 36, 0.55],
      [92, -16, 34, 24, 0.45],
      [-105, -6, 26, 20, 0.38]
    ];
    for (const [ox, oy, rx, ry, a] of blobs) {
      const g = ctx.createRadialGradient(cx + ox, cy + oy, rx * 0.12, cx + ox, cy + oy, rx);
      g.addColorStop(0, `rgba(26, 4, 4, ${a})`);
      g.addColorStop(0.55, `rgba(48, 8, 7, ${a * 0.85})`);
      g.addColorStop(0.85, `rgba(38, 9, 8, ${a * 0.35})`);
      g.addColorStop(1, 'rgba(20, 4, 4, 0)');
      ctx.save();
      ctx.translate(cx + ox, cy + oy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }, 512, 512);
}

function makeCrackedPhoneTex(THREE) {
  return makeCanvasTex(THREE, (ctx, c) => {
    ctx.fillStyle = '#09121a';
    ctx.fillRect(0, 0, c.width, c.height);
    const g = ctx.createLinearGradient(0, 0, c.width, c.height);
    g.addColorStop(0, '#1e3c52');
    g.addColorStop(0.5, '#0e2230');
    g.addColorStop(1, '#142d40');
    ctx.fillStyle = g;
    ctx.fillRect(10, 14, c.width - 20, c.height - 28);
    ctx.fillStyle = 'rgba(180,220,245,0.85)';
    ctx.font = '700 26px sans-serif';
    ctx.fillText('11:42', 26, 62);
    ctx.font = '600 14px monospace';
    ctx.fillStyle = 'rgba(220,160,120,0.8)';
    ctx.fillText('NO SERVICE', 26, 94);
    ctx.fillStyle = 'rgba(160,205,230,0.75)';
    ctx.fillText('TICKET #C-13', 26, 134);
    ctx.fillText('B1 SERVICE', 26, 158);
    // Hairline glass spiderweb crack
    ctx.strokeStyle = 'rgba(225,242,255,0.65)';
    ctx.lineWidth = 1.6;
    for (const [x2, y2] of [[0, 18], [128, 30], [116, 210], [18, 236], [120, 128], [6, 140]]) {
      ctx.beginPath();
      ctx.moveTo(86, 112);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }, 128, 256);
}

function createFloodwaterShader(THREE, yFloor) {
  const uniforms = {
    uTime: { value: 0 },
    uDrain: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime;
      uniform float uDrain;
      varying vec2 vWorldXZ;
      varying vec3 vWorldPos;
      varying float vWave;
      void main() {
        vec3 p = position;
        float w1 = sin(p.x * 1.45 + uTime * 1.35) * 0.007;
        float w2 = cos(p.y * 1.55 - uTime * 1.10) * 0.006;
        float w3 = sin((p.x + p.y) * 0.95 + uTime * 1.75) * 0.004;
        float amp = max(0.0, 1.0 - uDrain * 0.85);
        p.z += (w1 + w2 + w3) * amp;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldXZ = wp.xz;
        vWorldPos = wp.xyz;
        vWave = w1 + w2 + w3;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uDrain;
      varying vec2 vWorldXZ;
      varying vec3 vWorldPos;
      varying float vWave;

      float causticPattern(vec2 uv, float t) {
        vec2 p1 = uv * 0.72 + vec2(t * 0.07, -t * 0.06);
        vec2 p2 = uv * 1.18 + vec2(-t * 0.09, t * 0.07);
        float c1 = sin(p1.x * 6.2831 + sin(p1.y * 4.2 + t * 0.7));
        float c2 = cos(p2.y * 6.2831 + cos(p2.x * 4.8 - t * 0.5));
        return clamp((c1 * c2) * 0.5 + 0.5, 0.0, 1.0);
      }

      void main() {
        float c = causticPattern(vWorldXZ, uTime);
        float ripple = clamp(vWave * 30.0 + 0.5, 0.0, 1.0);
        vec3 deepCol = vec3(0.020, 0.030, 0.028);
        vec3 midCol  = vec3(0.044, 0.060, 0.054);
        vec3 oilCol  = vec3(0.062, 0.078, 0.072);
        vec3 sheenCol = vec3(0.15, 0.19, 0.17);

        float ex = min(abs(vWorldXZ.x - 16.12), abs(23.88 - vWorldXZ.x));
        float ez = min(abs(vWorldXZ.y - (-101.88)), abs((-82.12) - vWorldXZ.y));
        float edge = clamp(min(ex, ez) / 1.1, 0.0, 1.0);

        vec3 base = mix(deepCol * 0.65, mix(deepCol, mix(midCol, oilCol, c), c * 0.58 + ripple * 0.42), edge);

        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 N = normalize(vec3(
          sin(vWorldXZ.x * 2.1 + uTime * 1.4) * 0.045,
          1.0,
          cos(vWorldXZ.y * 2.2 - uTime * 1.1) * 0.045
        ));
        float fresnel = pow(max(0.0, 1.0 - max(0.0, dot(N, V))), 3.0);

        float l1 = exp(-dot(vWorldXZ - vec2(20.0, -92.0), vWorldXZ - vec2(20.0, -92.0)) / 22.0);
        float l2 = exp(-dot(vWorldXZ - vec2(20.0, -84.0), vWorldXZ - vec2(20.0, -84.0)) / 18.0);
        float spec = (l1 + l2 * 0.7) * (0.24 + c * 0.36);

        vec3 col = mix(base, sheenCol, fresnel * 0.54) + vec3(0.20, 0.24, 0.21) * spec * 0.32;
        float alpha = mix(0.88, 0.0, smoothstep(0.55, 1.0, uDrain));
        gl_FragColor = vec4(col, alpha);
      }
    `
  });

  // Fitted precisely wall-to-wall inside rebuilt flooded_walk (x: 16..24, z: -102..-82)
  const geo = new THREE.PlaneGeometry(7.76, 19.76, 36, 48);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(20.0, yFloor + 0.12, -92.0);
  mesh.name = 'v260_animated_floodwater';
  mesh.renderOrder = 2;
  return { mesh, mat, geo, uniforms };
}

/**
 * Builds a grounded, anatomically sculpted slumped human body for Gavin Cole (Contractor 13).
 * Replaces the old blocky box-and-sphere placeholder with sculpted Lathe/Capsule anatomy,
 * weathered canvas jacket + retroreflective hi-vis vest, denim jeans, sculpted boots & hands,
 * tumbled brimmed hard hat, cracked glowing smartphone, and feathered floor bloodstain.
 */
function buildSculptedGavinRemainsV260(THREE, root, y0, materials, trackGeo, trackMat, trackTex) {
  const gavin = new THREE.Group();
  gavin.name = 'v260_gavin_sculpted_remains';
  gavin.position.set(31.2, y0, -73.6);
  gavin.rotation.y = -2.35; // Slumped facing slightly NW toward the doorway
  root.add(gavin);

  const vestTex = trackTex(makeHiVisVestTex(THREE));
  const bloodTex = trackTex(makeBloodDecalTex(THREE));
  const phoneTex = trackTex(makeCrackedPhoneTex(THREE));

  const matJacket = trackMat(new THREE.MeshStandardMaterial({
    map: materials.linenTex, color: 0x242a30, roughness: 0.92, metalness: 0.04
  }));
  const matVest = trackMat(new THREE.MeshStandardMaterial({
    map: vestTex, roughness: 0.72, metalness: 0.18
  }));
  const matDenim = trackMat(new THREE.MeshStandardMaterial({
    map: materials.denimTex, color: 0x26313d, roughness: 0.94, metalness: 0.02
  }));
  const matLeather = trackMat(new THREE.MeshStandardMaterial({
    color: 0x1a1410, roughness: 0.76, metalness: 0.12
  }));
  const matSole = trackMat(new THREE.MeshStandardMaterial({
    color: 0x0e0f10, roughness: 0.95
  }));
  const matSkin = trackMat(new THREE.MeshStandardMaterial({
    color: 0x7e6d61, roughness: 0.90, metalness: 0.02
  }));
  const matHair = trackMat(new THREE.MeshStandardMaterial({
    color: 0x1b1714, roughness: 0.96
  }));
  const matHardHat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xc29328, roughness: 0.46, metalness: 0.08
  }));
  const matBrass = trackMat(new THREE.MeshStandardMaterial({
    color: 0x8a7242, roughness: 0.42, metalness: 0.72
  }));

  const addLimb = (parent, ax, ay, az, bx, by, bz, rA, rB, mat) => {
    const a = new THREE.Vector3(ax, ay, az), b = new THREE.Vector3(bx, by, bz);
    const len = a.distanceTo(b);
    const geo = trackGeo(new THREE.CylinderGeometry(rB, rA, len, 14, 4));
    // Gentle organic cloth-fold displacement along limb length
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i), ang = Math.atan2(pos.getZ(i), pos.getX(i));
      const wrinkle = 1 + 0.045 * Math.sin(y * 28 + ang * 2);
      pos.setX(i, pos.getX(i) * wrinkle);
      pos.setZ(i, pos.getZ(i) * wrinkle);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    parent.add(m);
    // Smooth rounded joint caps at both ends
    for (const [pt, r] of [[a, rA * 0.96], [b, rB * 0.96]]) {
      const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(r, 12, 10)), mat);
      cap.position.copy(pt);
      parent.add(cap);
    }
    return m;
  };

  // Sculpted slumped torso group (reclined ~24 deg back-left, resting on damp floor & slight wall support)
  const body = new THREE.Group();
  body.position.set(0, 0.14, 0);
  body.rotation.set(-1.26, 0.12, 0.24);
  gavin.add(body);

  // Pelvis / hips (smooth tapered Capsule)
  const pelvisGeo = trackGeo(new THREE.CapsuleGeometry(0.145, 0.16, 10, 16));
  pelvisGeo.scale(1.22, 0.92, 0.80);
  const pelvis = new THREE.Mesh(pelvisGeo, matDenim);
  pelvis.position.set(0, -0.02, 0);
  body.add(pelvis);

  // Leather work belt + buckle
  const belt = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.155, 0.022, 8, 20)), matLeather);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.18, 0.78, 1);
  belt.position.set(0, 0.08, 0);
  body.add(belt);
  const buckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 0.042, 0.018)), matBrass);
  buckle.position.set(0, 0.08, 0.13);
  body.add(buckle);

  // Sculpted anatomical torso (LatheGeometry ribcage -> waist -> chest -> shoulders)
  const torsoPts = [
    new THREE.Vector2(0.001, 0.04),
    new THREE.Vector2(0.155, 0.07),
    new THREE.Vector2(0.148, 0.17),
    new THREE.Vector2(0.172, 0.30),
    new THREE.Vector2(0.195, 0.44),
    new THREE.Vector2(0.185, 0.54),
    new THREE.Vector2(0.105, 0.59),
    new THREE.Vector2(0.001, 0.60)
  ];
  const torsoGeo = trackGeo(new THREE.LatheGeometry(torsoPts, 24));
  torsoGeo.scale(1.18, 1.0, 0.74);
  const tPos = torsoGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const y = tPos.getY(i), x = tPos.getX(i), z = tPos.getZ(i);
    // Natural thoracic slump forward + subtle jacket folds
    const fold = 1 + 0.03 * Math.sin(y * 32 + x * 18);
    tPos.setX(i, x * fold);
    tPos.setZ(i, z * fold + (y > 0.35 ? (y - 0.35) * 0.14 : 0));
  }
  torsoGeo.computeVertexNormals();
  const torso = new THREE.Mesh(torsoGeo, matJacket);
  body.add(torso);

  // Layered high-visibility safety vest shell draped over torso
  const vestPts = [
    new THREE.Vector2(0.164, 0.09),
    new THREE.Vector2(0.158, 0.18),
    new THREE.Vector2(0.182, 0.31),
    new THREE.Vector2(0.204, 0.45),
    new THREE.Vector2(0.192, 0.545),
    new THREE.Vector2(0.118, 0.585)
  ];
  const vestGeo = trackGeo(new THREE.LatheGeometry(vestPts, 24));
  vestGeo.scale(1.20, 1.0, 0.77);
  vestGeo.computeVertexNormals();
  const vest = new THREE.Mesh(vestGeo, matVest);
  vest.position.set(0, 0.002, 0.005);
  body.add(vest);

  // Upturned canvas jacket collar
  const collar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.088, 0.105, 0.075, 16, 1, true)), matJacket);
  collar.position.set(0, 0.60, 0.025);
  collar.rotation.x = 0.25;
  body.add(collar);

  // Neck + sculpted anatomical head (elongated cranium + jaw + hair cap, bowed downward into shadow)
  const headGroup = new THREE.Group();
  headGroup.position.set(0.015, 0.62, 0.045);
  headGroup.rotation.set(0.58, 0.38, -0.26); // Bowed & turned slightly away into collar shadow
  body.add(headGroup);

  const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.056, 0.064, 0.10, 12)), matSkin);
  neck.position.set(0, 0.04, 0);
  headGroup.add(neck);

  // Sculpted cranium + tapered jaw contour (not a uniform ball!)
  const skullGeo = trackGeo(new THREE.SphereGeometry(0.105, 18, 16));
  const sPos = skullGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    let x = sPos.getX(i), y = sPos.getY(i), z = sPos.getZ(i);
    y *= 1.18;
    z *= 1.06;
    x *= 0.88;
    if (y < -0.02) {
      // Narrow toward chin/jawline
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

  // Subtle nose bridge & ear silhouettes
  const nose = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.018, 0.042, 6)), matSkin);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.145, 0.125);
  headGroup.add(nose);
  for (const sx of [-0.092, 0.092]) {
    const ear = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 8, 8)), matSkin);
    ear.scale.set(0.45, 1.35, 0.75);
    ear.position.set(sx, 0.15, 0.0);
    headGroup.add(ear);
  }

  // Tousled dark hair cap over upper/back cranium
  const hairGeo = trackGeo(new THREE.SphereGeometry(0.109, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62));
  hairGeo.scale(0.90, 1.16, 1.09);
  const hair = new THREE.Mesh(hairGeo, matHair);
  hair.position.set(0, 0.165, 0.004);
  hair.rotation.x = -0.32;
  headGroup.add(hair);

  // Sculpted shoulder deltoid caps + articulated arms & hands
  const addHand = (parent, x, y, z, rx, ry, rz) => {
    const hg = new THREE.Group();
    hg.position.set(x, y, z);
    hg.rotation.set(rx, ry, rz);
    parent.add(hg);
    const palm = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.030, 0.045, 6, 10)), matSkin);
    palm.scale.set(1.25, 1.0, 0.55);
    hg.add(palm);
    for (let f = 0; f < 4; f++) {
      const fx = -0.028 + f * 0.0185;
      const fLen = f === 1 || f === 2 ? 0.052 : 0.044;
      const fg = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.0085, fLen, 4, 8)), matSkin);
      fg.position.set(fx, -0.055, 0.014);
      fg.rotation.x = 0.55 + f * 0.08;
      hg.add(fg);
    }
    const thumb = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.0095, 0.036, 4, 8)), matSkin);
    thumb.position.set(0.036, -0.020, 0.016);
    thumb.rotation.set(0.35, 0, -0.55);
    hg.add(thumb);
  };

  // Left arm: slumped loosely out toward the concrete floor & clipboard
  addLimb(body, -0.21, 0.50, 0.01, -0.34, 0.25, -0.02, 0.068, 0.055, matJacket);
  addLimb(body, -0.34, 0.25, -0.02, -0.44, 0.01, 0.06, 0.053, 0.040, matJacket);
  addHand(body, -0.46, -0.04, 0.08, 0.4, 0.2, -0.3);

  // Right arm: bent inward across abdomen/chest
  addLimb(body, 0.21, 0.50, 0.01, 0.30, 0.26, 0.09, 0.068, 0.055, matJacket);
  addLimb(body, 0.30, 0.26, 0.09, 0.08, 0.18, 0.19, 0.053, 0.040, matJacket);
  addHand(body, 0.03, 0.16, 0.20, 1.1, -0.4, 1.2);

  // Articulated legs in weathered denim + sculpted multi-part leather work boots (in gavin world-local space)
  const addBoot = (parent, x, y, z, rx, ry, rz) => {
    const bg = new THREE.Group();
    bg.position.set(x, y, z);
    bg.rotation.set(rx, ry, rz);
    parent.add(bg);
    const ankle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.056, 0.062, 0.13, 12)), matLeather);
    ankle.position.set(0, 0.08, -0.02);
    bg.add(ankle);
    const vamp = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.054, 0.13, 8, 12)), matLeather);
    vamp.rotation.x = Math.PI / 2;
    vamp.scale.set(1.05, 1.0, 0.82);
    vamp.position.set(0, 0.042, 0.045);
    bg.add(vamp);
    const sole = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.058, 0.15, 6, 12)), matSole);
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1.08, 1.0, 0.32);
    sole.position.set(0, 0.015, 0.048);
    bg.add(sole);
  };

  // Left leg: knee propped gently upward, foot resting on side
  addLimb(gavin, -0.11, 0.14, 0.05, -0.22, 0.32, 0.44, 0.094, 0.072, matDenim);
  addLimb(gavin, -0.22, 0.32, 0.44, -0.16, 0.10, 0.84, 0.070, 0.054, matDenim);
  addBoot(gavin, -0.15, 0.06, 0.90, 0.18, -0.35, 0.65);

  // Right leg: extended loosely across the damp concrete
  addLimb(gavin, 0.11, 0.12, 0.06, 0.22, 0.11, 0.50, 0.094, 0.070, matDenim);
  addLimb(gavin, 0.22, 0.11, 0.50, 0.28, 0.08, 0.94, 0.068, 0.052, matDenim);
  addBoot(gavin, 0.30, 0.055, 1.01, 0.12, 0.42, -0.92);

  // Sculpted brimmed construction hard hat tumbled upside-down nearby (LatheGeometry crown + front visor!)
  const hat = new THREE.Group();
  hat.position.set(-0.62, 0.15, -0.22);
  hat.rotation.set(2.72, 0.5, 0.38);
  gavin.add(hat);
  const hatPts = [
    new THREE.Vector2(0.001, 0.16),
    new THREE.Vector2(0.065, 0.156),
    new THREE.Vector2(0.115, 0.125),
    new THREE.Vector2(0.134, 0.065),
    new THREE.Vector2(0.138, 0.015),
    new THREE.Vector2(0.155, 0.005),
    new THREE.Vector2(0.155, 0.000)
  ];
  const hatShell = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(hatPts, 22)), matHardHat);
  hatShell.scale.set(0.92, 1.0, 1.08);
  hat.add(hatShell);
  // Central top stiffening ridge & front peak brim
  const ridge = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.020, 0.16, 6, 10)), matHardHat);
  ridge.rotation.x = Math.PI / 2;
  ridge.position.set(0, 0.145, 0);
  hat.add(ridge);
  const brim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.14, 0.010, 16, 1, false, -0.75, 1.5)), matHardHat);
  brim.scale.set(0.95, 1, 1.45);
  brim.position.set(0, 0.008, 0.04);
  hat.add(brim);

  // Cracked glowing smartphone lying near his left hand casting subtle cyan screen spill
  const phone = new THREE.Group();
  phone.position.set(-0.54, 0.012, 0.32);
  phone.rotation.y = 0.62;
  gavin.add(phone);
  const pBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.078, 0.010, 0.152)), matSole);
  phone.add(pBody);
  const pScreenMat = trackMat(new THREE.MeshStandardMaterial({
    map: phoneTex, emissive: 0x5ca4d8, emissiveMap: phoneTex, emissiveIntensity: 0.95, roughness: 0.22
  }));
  const pScreen = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.068, 0.136)), pScreenMat);
  pScreen.rotation.x = -Math.PI / 2;
  pScreen.position.y = 0.006;
  phone.add(pScreen);

  // Feathered organic dried bloodstain decal pooling beneath shoulder & torso
  const bloodMat = trackMat(new THREE.MeshStandardMaterial({
    map: bloodTex, transparent: true, roughness: 0.36, metalness: 0.08,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2
  }));
  const blood = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.45, 1.15)), bloodMat);
  blood.rotation.x = -Math.PI / 2;
  blood.rotation.z = 0.42;
  blood.position.set(0.08, 0.013, -0.34);
  gavin.add(blood);

  return gavin;
}

/**
 * Mounts the V260 scratch-rebuilt Below Grade (Level 2 / B1) environment:
 * - Airtight matching concrete closure walls + human-scale ceiling ribs, wall pilasters,
 *   interior plant partitions, and chain-link transformer/maintenance cages
 * - Hides all 5 out-of-place blue sci-fi Kenney props & disables their colliders
 * - Diegetic color-coded overhead conduits (Red: Feeder 4->Relay D, Blue: Relay D->Sump 2, Amber: Relay E->N. Lift)
 * - Progressive circuit-driven lighting (Sump room wakes on Relay D; North Lift & east return wake on Relay E)
 * - Narrow sunken Flooded East Tunnel with murky GLSL floodwater, threshold barrier, and live electrical sparks
 * - Sculpted anatomical Gavin Cole remains + dramatic warm work-light spotlight + Contractor 13 storytelling
 * - Strict Box3-clamped, room-bounded vendored industrial GLB dressing
 */
export function installBelowGradeSceneV260(game, layout, THREE) {
  if (!game?.world?.root || !layout || !THREE) return null;
  const y0 = layout.y; // -4.3 on B1
  const ceilY = y0 + 3.26;
  const root = new THREE.Group();
  root.name = 'v260_below_grade_scene';
  game.scene.add(root);

  const disposables = { geos: [], mats: [], texs: [] };
  const addedColliders = [];
  const disabledColliders = [];
  const hiddenBlueProps = [];
  const hiddenLegacyGavin = [];
  const beacons = [];
  const statusLamps = { feeder: [], relayD: [], relayE: [], lift: [] };
  const progressiveLights = { sump: [], lift: [], compressor: [] };
  let disposed = false;

  const trackGeo = g => { disposables.geos.push(g); return g; };
  const trackMat = m => { disposables.mats.push(m); return m; };
  const trackTex = t => { disposables.texs.push(t); return t; };

  // 1. Hide all 5 out-of-place blue sci-fi Kenney props AND disable their colliders
  game.mallV70?.group?.traverse?.(o => {
    if (o.name && HIDDEN_BLUE_PROP_RE.test(o.name)) {
      if (o.visible) {
        o.visible = false;
        hiddenBlueProps.push(o);
      }
    }
  });
  for (const c of game.world.colliders || []) {
    if (c.id && HIDDEN_BLUE_COLLIDER_IDS.has(c.id) && !c.disabled) {
      c.disabled = true;
      disabledColliders.push(c);
    }
  }
  game.world.navCache?.clear?.();

  // Hide legacy blocky Gavin box/sphere children (keep gavinRoot position for proximity trigger!)
  if (game.ch2V21?.gavinRoot) {
    game.ch2V21.gavinRoot.position.set(31.2, y0 + 0.02, -73.6);
    for (const ch of game.ch2V21.gavinRoot.children) {
      if (ch.visible) {
        ch.visible = false;
        hiddenLegacyGavin.push(ch);
      }
    }
  }
  // Hide legacy un-sculpted Gavin phone & kit boxes so our sculpted/GLB scene takes over cleanly
  for (const ch of game.world.root.children || []) {
    const tag = ch.userData?.chapter2Setpiece;
    if (tag === 'gavin-inspection-kit-v21' || tag === 'gavin-phone-v21') {
      if (ch.visible) {
        ch.visible = false;
        hiddenLegacyGavin.push(ch);
      }
    }
  }

  // Subterranean heavy concrete fog
  const prevFog = game.scene.fog ? { color: game.scene.fog.color.getHex(), density: game.scene.fog.density } : null;
  if (game.scene.fog) {
    game.scene.fog.color.setHex(0x060908);
    game.scene.fog.density = Math.max(game.scene.fog.density || 0.032, 0.044);
  }

  // Load local PBR textures asynchronously (cached across restarts and awaited during the loading screen!)
  const texLoader = new THREE.TextureLoader();
  const pendingLoads = [];
  const loadTex = (rel, rx = 1, ry = 1) => {
    const cacheKey = `${rel}|${rx}|${ry}`;
    const existing = TEXTURE_CACHE_V262.get(cacheKey);
    if (existing) return existing;
    const url = new URL('../' + rel, import.meta.url).href;
    let tex;
    const loadPromise = new Promise((resolve) => {
      tex = texLoader.load(url, () => resolve(), undefined, () => resolve());
      // Support synchronous headless mocks that return a Texture without firing onLoad
      if (!tex || typeof Image === 'undefined') resolve();
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 4;
    TEXTURE_CACHE_V262.set(cacheKey, tex);
    pendingLoads.push(loadPromise);
    return tex;
  };

  const concreteTex = loadTex(LOCAL_TEX.concrete, 3, 1);
  const floorTex = loadTex(LOCAL_TEX.floor, 4, 4);
  const basementSlabTex = loadTex(LOCAL_TEX.floor, 1, 1);
  const rustTex = loadTex(LOCAL_TEX.rust, 2, 1);
  const rustPaintTex = loadTex(LOCAL_TEX.rustPaint, 2, 1);
  const shutterTex = loadTex(LOCAL_TEX.shutter, 2, 1);
  const denimTex = loadTex(LOCAL_TEX.denim, 2, 2);
  const linenTex = loadTex(LOCAL_TEX.linen, 2, 2);
  const woodDeskTex = loadTex(LOCAL_TEX.woodDesk, 1, 1);
  const hazardTex = trackTex(makeHazardStripeTex(THREE));
  const chainTex = trackTex(makeChainLinkTex(THREE));
  const oilStainTex = trackTex(makeCanvasTex(THREE, (ctx, c) => {
    ctx.clearRect(0, 0, c.width, c.height);
    const cx = c.width * 0.5, cy = c.height * 0.5;
    for (const [ox, oy, rx, ry, a] of [[0, 0, 118, 92, 0.58], [-46, 26, 68, 52, 0.42], [54, -22, 64, 46, 0.38], [16, 48, 46, 34, 0.32]]) {
      const g = ctx.createRadialGradient(cx + ox, cy + oy, rx * 0.1, cx + ox, cy + oy, rx);
      g.addColorStop(0, `rgba(10, 14, 12, ${a})`);
      g.addColorStop(0.6, `rgba(18, 22, 19, ${a * 0.65})`);
      g.addColorStop(1, 'rgba(18, 22, 19, 0)');
      ctx.save();
      ctx.translate(cx + ox, cy + oy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }, 256, 256));

  // Replace the B1 floor slab material with weathered poured basement concrete (zero retail tile grid!)
  const basementFloorMesh = game.mallV70?.group?.getObjectByName('floor_basement') || null;
  const prevBasementFloorMat = basementFloorMesh ? basementFloorMesh.material : null;
  const matPouredFloor = trackMat(new THREE.MeshStandardMaterial({
    map: basementSlabTex,
    color: 0x7a807c,
    roughness: 0.90,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1
  }));
  if (basementFloorMesh) {
    basementFloorMesh.material = matPouredFloor;
  }

  // Reuse EXACT live B1 shell wall material so every closure/partition wall matches pixel-for-pixel
  const shellWallRef = game.mallV70?.group?.getObjectByName('freight_b1_x_16_-116')
    || game.mallV70?.group?.getObjectByName('feeder_room_z_-102_-16');
  const matConcreteFallback = trackMat(new THREE.MeshStandardMaterial({ map: concreteTex, color: 0x6f7470, roughness: 0.96, metalness: 0.02 }));
  const matShellWall = shellWallRef?.material || matConcreteFallback;

  const matBeamConcrete = trackMat(new THREE.MeshStandardMaterial({ map: concreteTex, color: 0x4b504d, roughness: 0.95, metalness: 0.03 }));
  const matWetFloor = trackMat(new THREE.MeshStandardMaterial({ map: floorTex, color: 0x262e2b, roughness: 0.22, metalness: 0.20 }));
  const matPipeRust = trackMat(new THREE.MeshStandardMaterial({ map: rustTex, color: 0x56463a, roughness: 0.74, metalness: 0.46 }));
  const matCastIron = trackMat(new THREE.MeshStandardMaterial({ map: rustPaintTex, color: 0x2e3230, roughness: 0.76, metalness: 0.48 }));
  const matSteel = trackMat(new THREE.MeshStandardMaterial({ map: shutterTex, color: 0x424744, roughness: 0.68, metalness: 0.46 }));
  const matGalvDuct = trackMat(new THREE.MeshStandardMaterial({ map: shutterTex, color: 0x5d6462, roughness: 0.54, metalness: 0.56 }));
  const matBoilerGreen = trackMat(new THREE.MeshStandardMaterial({ map: rustPaintTex, color: 0x35443e, roughness: 0.72, metalness: 0.34 }));
  const matFireRed = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c221c, roughness: 0.56, metalness: 0.30 }));
  const matCarton = trackMat(new THREE.MeshStandardMaterial({ map: woodDeskTex, color: 0x756046, roughness: 0.92 }));
  const matDarkSteel = trackMat(new THREE.MeshStandardMaterial({ color: 0x1a1d1c, roughness: 0.76, metalness: 0.40 }));
  const matHazard = trackMat(new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.70, metalness: 0.14 }));
  const matDeskWood = trackMat(new THREE.MeshStandardMaterial({ map: woodDeskTex, color: 0x5d4d3e, roughness: 0.86 }));
  const matOilStain = trackMat(new THREE.MeshStandardMaterial({
    map: oilStainTex, transparent: true, roughness: 0.34, metalness: 0.12,
    depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1
  }));
  const matChainLink = trackMat(new THREE.MeshStandardMaterial({
    map: chainTex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, roughness: 0.62, metalness: 0.55
  }));

  // Color-coded industrial conduit materials (subtle real-facility painted steel)
  const matConduitRed = trackMat(new THREE.MeshStandardMaterial({ color: 0x7b332b, roughness: 0.58, metalness: 0.42 }));
  const matConduitBlue = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f5368, roughness: 0.58, metalness: 0.42 }));
  const matConduitAmber = trackMat(new THREE.MeshStandardMaterial({ color: 0x8d6928, roughness: 0.56, metalness: 0.44 }));

  // Shared unit GPU geometries for procedural boxes & pipes (cuts ~400 separate BufferGeometry allocations to 2!)
  const unitBoxGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const unitCylGeo = trackGeo(new THREE.CylinderGeometry(1, 1, 1, 10));

  const addBox = (x, y, z, w, h, d, mat, rotY = 0) => {
    const m = new THREE.Mesh(unitBoxGeo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    m.receiveShadow = true;
    root.add(m);
    return m;
  };

  const addSolidCollider = (minX, maxX, minZ, maxZ, owner) => {
    const col = { minX, maxX, minZ, maxZ, navBlock: true, physicalBlock: true, disabled: false, owner };
    game.world.colliders.push(col);
    addedColliders.push(col);
    return col;
  };

  const addClosureWall = (x, z, w, d) => {
    const h = 3.45;
    const m = new THREE.Mesh(trackGeo(mappedBox(THREE, w, h, d, 3)), matShellWall);
    m.position.set(x, y0 + h / 2, z);
    m.receiveShadow = true;
    root.add(m);
    addSolidCollider(x - w / 2 - 0.03, x + w / 2 + 0.03, z - d / 2 - 0.03, z + d / 2 + 0.03, m);
    return m;
  };

  const addPipe = (ax, ay, az, bx, by, bz, r, mat) => {
    const a = new THREE.Vector3(ax, ay, az);
    const b = new THREE.Vector3(bx, by, bz);
    const len = a.distanceTo(b);
    if (len < 0.04) return null;
    const m = new THREE.Mesh(unitCylGeo, mat);
    m.scale.set(r, len, r);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    root.add(m);
    return m;
  };

  const addChainPanel = (ax, az, bx, bz, height = 2.65, solid = true) => {
    const len = Math.hypot(bx - ax, bz - az);
    const mx = (ax + bx) / 2, mz = (az + bz) / 2;
    const ang = Math.atan2(bz - az, bx - ax);
    const texClone = chainTex.clone();
    texClone.needsUpdate = true;
    texClone.repeat.set(Math.max(1, len * 1.4), height * 1.4);
    trackTex(texClone);
    const mat = trackMat(new THREE.MeshStandardMaterial({
      map: texClone, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, roughness: 0.62, metalness: 0.55
    }));
    const mesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(len, height)), mat);
    mesh.position.set(mx, y0 + height / 2, mz);
    mesh.rotation.y = -ang;
    root.add(mesh);
    // Steel frame posts & top/bottom rails
    addPipe(ax, y0, az, ax, y0 + height, az, 0.032, matDarkSteel);
    addPipe(bx, y0, bz, bx, y0 + height, bz, 0.032, matDarkSteel);
    addPipe(ax, y0 + height, az, bx, y0 + height, bz, 0.028, matDarkSteel);
    addPipe(ax, y0 + 0.06, az, bx, y0 + 0.06, bz, 0.025, matDarkSteel);
    if (solid) {
      const pad = 0.08;
      addSolidCollider(
        Math.min(ax, bx) - pad, Math.max(ax, bx) + pad,
        Math.min(az, bz) - pad, Math.max(az, bz) + pad,
        mesh
      );
    }
    return mesh;
  };

  // V264: Fixed 4-slot proximity PointLight pool (zero extra SpotLights!) so B1 never bloats
  // WebGL NUM_POINT_LIGHTS / NUM_SPOT_LIGHTS or triggers a multi-second D3D11 shader recompile.
  const B1_LIGHT_POOL_SIZE = 4;
  const lightPool = Array.from({ length: B1_LIGHT_POOL_SIZE }, () => {
    const l = new THREE.PointLight(0x9cb3aa, 0, 12, 2);
    l.position.set(17.2, ceilY - 0.34, -113.0);
    root.add(l);
    return l;
  });
  const virtualLights = [];
  const addCeilingLamp = (x, z, color, intensity, range, rotY = 0, groupKey = null) => {
    const housing = addBox(x, ceilY - 0.05, z, 1.18, 0.06, 0.24, matDarkSteel, rotY);
    const lensMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: color, emissiveIntensity: intensity > 0 ? 1.25 : 0.12, roughness: 0.35
    }));
    const lens = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.04, 0.02, 0.12)), lensMat);
    lens.position.set(x, ceilY - 0.09, z);
    lens.rotation.y = rotY;
    root.add(lens);
    const light = { x, y: ceilY - 0.34, z, color, intensity, range };
    virtualLights.push(light);
    const rec = { housing, lens, lensMat, light, baseIntensity: intensity };
    if (groupKey && progressiveLights[groupKey]) progressiveLights[groupKey].push(rec);
    return rec;
  };

  // 2. Airtight matching concrete closure walls for every open B1 circulation boundary
  addClosureWall(11.0, -114.0, 10.24, 0.24); // b1_spine north cap (z=-114, x: 6..16)
  addClosureWall(6.0, -111.0, 0.24, 6.24);   // b1_spine NW wall (z: -114..-108)
  addClosureWall(6.0, -78.5, 0.24, 7.24);    // b1_spine SW wall (z: -82..-75)
  addClosureWall(11.0, -75.0, 10.24, 0.24);  // b1_spine south cap (z=-75, x: 6..16)
  addClosureWall(35.0, -105.0, 0.24, 6.24);  // b1_cross east end cap (z: -108..-102)
  addClosureWall(29.5, -102.0, 11.24, 0.24); // b1_cross south wall east of flooded_walk (x: 24..35)

  // Internal plant subdivision baffle inside feeder_room (separates Compressor Bay from West Bypass!)
  addClosureWall(-8.4, -98.0, 0.24, 7.6);
  // Subtle concrete half-return framing Gavin's alcove corner for intimacy
  addClosureWall(29.2, -79.4, 0.24, 5.0);

  // 3. Human-scale basement architecture: low exposed concrete ceiling ribs & wall pilasters
  // Overhead concrete beams (y0 + 3.12, underside y0 + 2.98 -> unmistakable tight basement ceiling!)
  for (const z of [-111, -106, -98, -90, -82, -77]) {
    addBox(11.0, ceilY - 0.14, z, 9.6, 0.22, 0.34, matBeamConcrete); // b1_spine ribs
  }
  for (const x of [-32, -24, -16, -8, 0, 20, 28]) {
    addBox(x, ceilY - 0.14, -105.0, 0.34, 0.22, 5.6, matBeamConcrete); // b1_cross ribs
  }
  for (const z of [-99, -95.5, -92, -88.5, -85]) {
    addBox(20.0, ceilY - 0.14, z, 7.6, 0.24, 0.36, matBeamConcrete); // flooded_walk tunnel bulkhead ribs
  }
  for (const x of [-4, 2, -12, -22, -31]) {
    addBox(x, ceilY - 0.14, -92.0, 0.34, 0.22, 19.4, matBeamConcrete); // west plant beams
  }
  for (const x of [19, 23, 29, 32.5]) {
    addBox(x, ceilY - 0.14, -75.0, 0.32, 0.22, 13.4, matBeamConcrete); // relay_e + gavin_niche ribs
  }

  // Wall-hugging structural concrete pilasters (never obstructing doorways or centerlines)
  const pilasters = [
    [6.28, -100.0], [6.28, -84.0], [15.72, -100.0], [15.72, -84.0],
    [16.32, -98.5], [23.68, -98.5], [16.32, -85.5], [23.68, -85.5],
    [-19.5, -107.68], [-8.5, -107.68], [24.0, -102.32],
    [26.32, -70.5], [34.68, -70.5], [34.68, -78.5]
  ];
  for (const [px, pz] of pilasters) {
    const pil = addBox(px, y0 + 1.62, pz, 0.36, 3.24, 0.36, matBeamConcrete);
    addSolidCollider(px - 0.20, px + 0.20, pz - 0.20, pz + 0.20, pil);
  }

  // 4. Sunken Flooded East Tunnel (x: 16..24, z: -102..-82): wet slab, GLSL murky water, drain grates, barriers & arcs
  const wetBase = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(7.76, 19.76)), matWetFloor);
  wetBase.rotation.x = -Math.PI / 2;
  wetBase.position.set(20.0, y0 + 0.012, -92.0);
  wetBase.receiveShadow = true;
  root.add(wetBase);

  // Recessed drainage grates running down the center of flooded_walk
  for (const gz of [-98.5, -92.0, -85.5]) {
    addBox(20.0, y0 + 0.015, gz, 1.35, 0.02, 2.2, matDarkSteel);
    for (let i = -3; i <= 3; i++) {
      addBox(20.0 + i * 0.17, y0 + 0.028, gz, 0.04, 0.008, 2.05, matCastIron);
    }
  }
  // Waist-high cast-iron side pipe manifolds framing the narrow flooded tunnel
  // East wall (x=23.50) runs continuously; west wall (x=16.50) breaks cleanly around the x=16 doorway (z=-93.6..-90.4)
  addPipe(23.50, y0 + 0.72, -101.5, 23.50, y0 + 0.72, -82.5, 0.09, matPipeRust);
  addPipe(23.50, y0 + 1.12, -101.5, 23.50, y0 + 1.12, -82.5, 0.065, matCastIron);
  for (const [zA, zB, zElbow] of [[-101.5, -94.0, -94.0], [-90.0, -82.5, -90.0]]) {
    addPipe(16.50, y0 + 0.72, zA, 16.50, y0 + 0.72, zB, 0.09, matPipeRust);
    addPipe(16.50, y0 + 1.12, zA, 16.50, y0 + 1.12, zB, 0.065, matCastIron);
    addPipe(16.12, y0 + 0.72, zElbow, 16.50, y0 + 0.72, zElbow, 0.09, matPipeRust);
    addPipe(16.12, y0 + 1.12, zElbow, 16.50, y0 + 1.12, zElbow, 0.065, matCastIron);
  }
  // Solid pipe manifold colliders along the east edge (leaves 5.6m clear walking lane through the tunnel)
  addSolidCollider(23.15, 23.88, -101.8, -82.2, root);

  const water = createFloodwaterShader(THREE, y0);
  trackGeo(water.geo);
  trackMat(water.mat);
  root.add(water.mesh);

  // Single doorway threshold flood barrier + pulsing amber beacons + live submerged electrical spark hazard!
  const barrierGroup = new THREE.Group();
  barrierGroup.name = 'v260_flood_threshold_barrier';
  root.add(barrierGroup);

  const addBeacon = (x, y, z) => {
    const bMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xd18220, emissive: 0xc25e00, emissiveIntensity: 1.35, roughness: 0.34
    }));
    const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 10, 10)), bMat);
    bulb.position.set(x, y, z);
    barrierGroup.add(bulb);
    beacons.push(bMat);
  };

  for (const bz of [-93.15, -90.85]) {
    barrierGroup.add(addBox(16.22, y0 + 0.50, bz, 0.09, 1.00, 0.09, matDarkSteel));
  }
  barrierGroup.add(addBox(16.22, y0 + 0.84, -92.0, 0.05, 0.16, 2.55, matHazard));
  barrierGroup.add(addBox(16.22, y0 + 0.42, -92.0, 0.04, 0.11, 2.55, matHazard));
  addBeacon(16.22, y0 + 1.06, -93.15);
  addBeacon(16.22, y0 + 1.06, -90.85);

  // Submerged live electrical junction box sparking in the flooded doorway (explains why you can't wade in!)
  const sparkBox = addBox(17.15, y0 + 0.18, -90.95, 0.34, 0.28, 0.24, matCastIron);
  const sparkMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x9be2ff, transparent: true, opacity: 0 }));
  const sparkCore = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.11, 0)), sparkMat);
  sparkCore.position.set(17.15, y0 + 0.24, -91.02);
  barrierGroup.add(sparkCore);
  const sparkLight = { x: 17.15, y: y0 + 0.42, z: -91.02, color: 0x74cbff, intensity: 0, range: 6.5 };
  virtualLights.push(sparkLight);

  // 5. Diegetic color-coded overhead conduit runs (natural visual wayfinding!)
  // RED-BANDED TRUNK: Feeder 4 (-1, -101.79) -> ceiling -> west through feeder_room -> Relay D (-36.81, -95)
  addPipe(-1.0, y0 + 1.71, -101.82, -1.0, ceilY - 0.16, -101.82, 0.036, matConduitRed);
  addPipe(-1.0, ceilY - 0.16, -101.82, -1.0, ceilY - 0.16, -95.0, 0.045, matConduitRed);
  addPipe(-1.0, ceilY - 0.16, -95.0, -36.84, ceilY - 0.16, -95.0, 0.045, matConduitRed);
  addPipe(-36.84, y0 + 1.55, -95.0, -36.84, ceilY - 0.16, -95.0, 0.036, matConduitRed);

  // BLUE-BANDED TRUNK: Relay D -> Sump 2 (-29, -68.32) + heavy drainage discharge header from Flooded Tunnel -> Sump 2
  addPipe(-36.60, y0 + 1.65, -95.0, -36.60, ceilY - 0.22, -95.0, 0.032, matConduitBlue);
  addPipe(-36.60, ceilY - 0.22, -95.0, -29.0, ceilY - 0.22, -95.0, 0.040, matConduitBlue);
  addPipe(-29.0, ceilY - 0.22, -95.0, -29.0, ceilY - 0.22, -68.30, 0.040, matConduitBlue);
  addPipe(-29.0, y0 + 1.71, -68.30, -29.0, ceilY - 0.22, -68.30, 0.034, matConduitBlue);
  // Thick rusted sump discharge main visibly linking Sump 2 pumps eastward toward the Flooded Tunnel!
  addPipe(-29.0, ceilY - 0.30, -70.0, 20.0, ceilY - 0.30, -70.0, 0.082, matPipeRust);
  addPipe(20.0, ceilY - 0.30, -70.0, 20.0, ceilY - 0.30, -98.0, 0.082, matPipeRust);

  // AMBER-BANDED TRUNK: Relay E (21, -68.30) -> north through Flooded Tunnel -> b1_spine -> North Service Lift (32, -112.90)
  addPipe(21.0, y0 + 1.55, -68.28, 21.0, ceilY - 0.18, -68.28, 0.036, matConduitAmber);
  addPipe(21.0, ceilY - 0.18, -68.28, 21.0, ceilY - 0.18, -92.0, 0.044, matConduitAmber);
  addPipe(21.0, ceilY - 0.18, -92.0, 14.5, ceilY - 0.18, -92.0, 0.044, matConduitAmber);
  addPipe(14.5, ceilY - 0.18, -92.0, 14.5, ceilY - 0.18, -105.0, 0.044, matConduitAmber);
  addPipe(14.5, ceilY - 0.18, -105.0, 30.5, ceilY - 0.18, -105.0, 0.044, matConduitAmber);
  addPipe(30.5, ceilY - 0.18, -105.0, 30.5, ceilY - 0.18, -112.8, 0.040, matConduitAmber);

  // Background industrial utility pipe racks tucked cleanly along b1_spine and b1_cross
  addPipe(6.42, ceilY - 0.12, -113.5, 6.42, ceilY - 0.12, -75.4, 0.072, matPipeRust);
  addPipe(6.68, ceilY - 0.12, -113.5, 6.68, ceilY - 0.12, -75.4, 0.048, matCastIron);
  addPipe(-36.4, ceilY - 0.12, -107.60, 34.4, ceilY - 0.12, -107.60, 0.068, matPipeRust);

  // 6. Wall-tucked industrial switchgear cabinets & Boiler/Compressor Bank + Transformer & Maintenance Cages
  const addSwitchgear = (x, z, rotY, groupKey) => {
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    g.rotation.y = rotY;
    root.add(g);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.30, 1.98, 0.48)), matSteel);
    body.position.set(0, 0.99, 0);
    g.add(body);
    const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.16, 1.76, 0.04)), matDarkSteel);
    door.position.set(0, 0.99, 0.25);
    g.add(door);
    const lampMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2b0705, emissive: 0xd92818, emissiveIntensity: 0.9 }));
    const lamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.045, 10, 10)), lampMat);
    lamp.position.set(-0.36, 1.56, 0.28);
    g.add(lamp);
    if (statusLamps[groupKey]) statusLamps[groupKey].push(lampMat);
    const rot = Math.abs(Math.sin(rotY)) > 0.5;
    addSolidCollider(x - (rot ? 0.28 : 0.68), x + (rot ? 0.28 : 0.68), z - (rot ? 0.68 : 0.28), z + (rot ? 0.68 : 0.28), g);
  };

  // Switchgear banks flanking Feeder 4, Relay D, and Relay E
  addSwitchgear(1.4, -101.58, 0, 'feeder');
  addSwitchgear(3.3, -101.58, 0, 'feeder');
  addSwitchgear(-36.58, -92.5, Math.PI / 2, 'relayD');
  addSwitchgear(-36.58, -97.5, Math.PI / 2, 'relayD');
  addSwitchgear(18.6, -68.58, Math.PI, 'relayE');
  addSwitchgear(23.4, -68.58, Math.PI, 'relayE');

  // Heavy Boiler & Air Compressor Bank in feeder_room (south-east bay: x: -5.5..-1.5, z: -85.2..-82.6)
  const compressorGroup = new THREE.Group();
  compressorGroup.position.set(-3.5, y0, -83.8);
  root.add(compressorGroup);
  const compPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.26, 2.0)), matBeamConcrete);
  compPlinth.position.set(0, 0.13, 0);
  compressorGroup.add(compPlinth);
  for (const cx of [-1.25, 0.0, 1.25]) {
    const tank = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 1.75, 18)), matCastIron);
    tank.position.set(cx, 1.12, 0);
    compressorGroup.add(tank);
    const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.46, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)), matSteel);
    cap.position.set(cx, 1.99, 0);
    compressorGroup.add(cap);
    addPipe(-3.5 + cx, y0 + 2.38, -83.8, -3.5 + cx, ceilY - 0.12, -83.8, 0.075, matPipeRust);
  }
  addSolidCollider(-5.7, -1.3, -84.9, -82.6, compressorGroup);

  // Chain-link Transformer Safety Partition in relay_d (SW corner, keeps doorway & Relay D wide open)
  addChainPanel(-36.6, -88.2, -31.0, -88.2, 2.75, true);
  addChainPanel(-31.0, -88.2, -31.0, -82.3, 2.75, true);
  // Two heavy cast-iron transformer cores inside the safety cage
  for (const tx of [-35.0, -32.6]) {
    addBox(tx, y0 + 0.92, -85.2, 1.35, 1.84, 1.45, matCastIron);
    addPipe(tx, y0 + 1.84, -85.2, tx, ceilY - 0.10, -85.2, 0.06, matConduitRed);
  }

  // Sump 2 recessed floor grate & twin cast-iron pump drums (clear of z = -68.23 south exterior wall)
  addBox(-29.0, y0 + 0.015, -73.0, 3.6, 0.02, 2.2, matDarkSteel);
  for (let i = -6; i <= 6; i++) {
    addBox(-29.0 + i * 0.25, y0 + 0.03, -73.0, 0.05, 0.01, 2.04, matCastIron);
  }
  const pumpDrums = [];
  for (const px of [-31.4, -26.6]) {
    const base = addBox(px, y0 + 0.14, -69.18, 1.25, 0.28, 1.05, matBeamConcrete);
    const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.38, 1.24, 18)), matCastIron);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(px, y0 + 0.66, -69.18);
    root.add(drum);
    pumpDrums.push(drum);
    addPipe(px, y0 + 0.98, -69.18, px, ceilY - 0.26, -69.18, 0.082, matPipeRust);
    addSolidCollider(px - 0.66, px + 0.66, -69.75, -68.58, base);
  }

  // 1997 Maintenance Cage in SW corner of sump_pit (houses LS-04 on an old desk!)
  // Cage perimeter: x: -36.7..-32.2, z: -76.5..-68.5 with open entry door at x = -32.2, z: -75.2..-72.6
  addChainPanel(-36.7, -76.5, -32.2, -76.5, 2.65, true);
  addChainPanel(-32.2, -72.4, -32.2, -68.5, 2.65, true);
  // Old maintenance foreman desk inside the cage (clear of LS-04 pickup at (-33.5, -73.0))
  const cageDesk = addBox(-35.4, y0 + 0.76, -71.2, 1.65, 0.07, 0.86, matDeskWood);
  for (const [lx, lz] of [[-0.72, -0.35], [0.72, -0.35], [-0.72, 0.35], [0.72, 0.35]]) {
    addBox(-35.4 + lx, y0 + 0.38, -71.2 + lz, 0.07, 0.76, 0.07, matDarkSteel);
  }
  addSolidCollider(-36.3, -34.5, -71.7, -70.7, cageDesk);

  // North Service Lift status reader (red -> green-amber when Relay E powers it!)
  const liftReaderMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x2a0806, emissive: 0xd92818, emissiveIntensity: 1.1, roughness: 0.35
  }));
  const liftReader = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.22, 0.06)), liftReaderMat);
  liftReader.position.set(30.88, y0 + 1.32, -112.82);
  root.add(liftReader);
  statusLamps.lift.push(liftReaderMat);

  // 6B. Dense Industrial Plant Infrastructure (V261 — eliminates sparse empty basement rooms!)
  const addOilStain = (x, z, w = 2.4, d = 1.9, rotY = 0) => {
    const m = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, d)), matOilStain);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = rotY;
    m.position.set(x, y0 + 0.011, z);
    root.add(m);
  };

  // Overhead galvanized HVAC ductwork with flange rings & hanger rods (zero floor obstruction, high ceiling density)
  const addHvacDuct = (ax, az, bx, bz, w = 0.70, h = 0.36) => {
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.5) return;
    const mx = (ax + bx) / 2, mz = (az + bz) / 2, ang = Math.atan2(bz - az, bx - ax);
    const yDuct = ceilY - 0.38;
    const g = new THREE.Group();
    g.position.set(mx, yDuct, mz);
    g.rotation.y = -ang;
    root.add(g);
    g.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(len, h, w)), matGalvDuct));
    const seams = Math.max(1, Math.floor(len / 2.6));
    for (let i = 0; i <= seams; i++) {
      const lx = -len / 2 + (i * len) / seams;
      const flange = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, h + 0.05, w + 0.05)), matDarkSteel);
      flange.position.x = lx;
      g.add(flange);
      for (const side of [-w / 2, w / 2]) {
        const rod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.010, 0.010, 0.38, 6)), matDarkSteel);
        rod.position.set(lx, 0.22, side);
        g.add(rod);
      }
    }
  };

  // Overhead dark-steel ladder cable tray carrying bundled insulated power cables
  const addCableTray = (ax, az, bx, bz, w = 0.38) => {
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.5) return;
    const mx = (ax + bx) / 2, mz = (az + bz) / 2, ang = Math.atan2(bz - az, bx - ax);
    const yTray = ceilY - 0.28;
    const g = new THREE.Group();
    g.position.set(mx, yTray, mz);
    g.rotation.y = -ang;
    root.add(g);
    for (const side of [-w / 2, w / 2]) {
      const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(len, 0.06, 0.025)), matDarkSteel);
      rail.position.z = side;
      g.add(rail);
    }
    const bundle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(len, 0.04, w - 0.08)), matCastIron);
    bundle.position.y = 0.015;
    g.add(bundle);
  };

  // Stocked heavy-duty 3-tier steel industrial shelving rack + grounded shelf cargo + accurate collider
  const addIndustrialRack = (x, z, rotY = 0, w = 2.4, d = 0.74, seed = 1) => {
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    g.rotation.y = rotY;
    root.add(g);
    const h = 2.18;
    for (const sx of [-w / 2 + 0.04, w / 2 - 0.04]) {
      for (const sz of [-d / 2 + 0.04, d / 2 - 0.04]) {
        const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, h, 0.055)), matDarkSteel);
        post.position.set(sx, h / 2, sz);
        g.add(post);
      }
    }
    const tiers = [0.22, 0.86, 1.48, 2.08];
    for (const ty of tiers) {
      const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w - 0.02, 0.04, d - 0.02)), matSteel);
      deck.position.y = ty;
      g.add(deck);
    }
    // Grounded shelf cargo (cartons, metal supply tins, coiled conduit rolls) on first 3 tiers
    let s = seed * 137 + 19;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let ti = 0; ti < 3; ti++) {
      const baseY = tiers[ti] + 0.02;
      for (let slot = -1; slot <= 1; slot++) {
        const roll = rnd();
        if (roll < 0.22) continue;
        const bx = slot * (w * 0.29) + (rnd() - 0.5) * 0.12;
        const bz = (rnd() - 0.5) * 0.12;
        if (roll < 0.68) {
          const cw = 0.36 + rnd() * 0.24, ch = 0.26 + rnd() * 0.22, cd = 0.34 + rnd() * 0.20;
          const box = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cw, ch, cd)), matCarton);
          box.position.set(bx, baseY + ch / 2, bz);
          box.rotation.y = (rnd() - 0.5) * 0.24;
          g.add(box);
        } else {
          const cr = 0.12 + rnd() * 0.05, ch = 0.26 + rnd() * 0.12;
          const tin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(cr, cr, ch, 12)), roll > 0.84 ? matFireRed : matCastIron);
          tin.position.set(bx, baseY + ch / 2, bz);
          g.add(tin);
        }
      }
    }
    const rot = Math.abs(Math.sin(rotY)) > 0.5;
    const hw = rot ? d / 2 + 0.05 : w / 2 + 0.05;
    const hd = rot ? w / 2 + 0.05 : d / 2 + 0.05;
    addSolidCollider(x - hw, x + hw, z - hd, z + hd, g);
  };

  // Horizontal cylindrical 1979 Mall Boiler / Chiller pressure vessel on concrete saddles
  const addBoilerChiller = (x, z, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    g.rotation.y = rotY;
    root.add(g);
    const len = 3.8, rad = 0.64;
    for (const sx of [-1.15, 1.15]) {
      const saddle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.72, 1.24)), matBeamConcrete);
      saddle.position.set(sx, 0.36, 0);
      g.add(saddle);
    }
    const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(rad, rad, len, 20)), matBoilerGreen);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(0, 1.18, 0);
    g.add(drum);
    for (const ex of [-len / 2, len / 2]) {
      const dome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(rad, 16, 10)), matCastIron);
      dome.scale.set(0.35, 1, 1);
      dome.position.set(ex, 1.18, 0);
      g.add(dome);
    }
    // Steam header risers & red shutoff handwheel valves
    for (const rx of [-0.95, 0.95]) {
      const riser = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.085, ceilY - (y0 + 1.75), 10)), matPipeRust);
      riser.position.set(rx, 1.75 + (ceilY - (y0 + 1.75)) / 2, 0);
      g.add(riser);
      const wheel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.14, 0.022, 8, 16)), matFireRed);
      wheel.position.set(rx, 1.98, 0.16);
      g.add(wheel);
    }
    const rot = Math.abs(Math.sin(rotY)) > 0.5;
    addSolidCollider(x - (rot ? 0.78 : 2.15), x + (rot ? 0.78 : 2.15), z - (rot ? 2.15 : 0.78), z + (rot ? 2.15 : 0.78), g);
    addOilStain(x, z, 4.4, 2.2, rotY);
  };

  // Sheet-metal HVAC Air-Handler Unit (AHU) with intake louvers & ceiling duct plenum
  const addAirHandler = (x, z, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    g.rotation.y = rotY;
    root.add(g);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 2.05, 3.10)), matGalvDuct);
    body.position.set(0, 1.025, 0);
    g.add(body);
    for (let i = 0; i < 6; i++) {
      const louver = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.09, 1.15)), matDarkSteel);
      louver.position.set(-0.74, 0.65 + i * 0.18, -0.55);
      g.add(louver);
    }
    const hatch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 1.12, 0.86)), matSteel);
    hatch.position.set(-0.74, 1.05, 0.85);
    g.add(hatch);
    const plenum = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.85, ceilY - (y0 + 2.05), 1.05)), matGalvDuct);
    plenum.position.set(0, 2.05 + (ceilY - (y0 + 2.05)) / 2, 0.4);
    g.add(plenum);
    const rot = Math.abs(Math.sin(rotY)) > 0.5;
    addSolidCollider(x - (rot ? 1.60 : 0.78), x + (rot ? 1.60 : 0.78), z - (rot ? 0.78 : 1.60), z + (rot ? 0.78 : 1.60), g);
  };

  // Back-to-back Motor Control Center (MCC) switchgear island (breaks up giant electrical rooms into aisles!)
  const addMccIsland = (x, z, count = 4) => {
    const totalW = count * 1.18;
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    root.add(g);
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(totalW + 0.18, 0.12, 1.28)), matBeamConcrete);
    plinth.position.y = 0.06;
    g.add(plinth);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(totalW, 2.08, 1.08)), matSteel);
    body.position.y = 1.14;
    g.add(body);
    for (let i = 0; i < count; i++) {
      const bx = -totalW / 2 + (i + 0.5) * 1.18;
      for (const side of [-1, 1]) {
        const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.02, 1.86, 0.04)), matDarkSteel);
        door.position.set(bx, 1.14, side * 0.55);
        g.add(door);
        const handle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.22, 0.06)), matSteel);
        handle.position.set(bx + 0.34, 1.28, side * 0.58);
        g.add(handle);
        const led = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 8, 8)), trackMat(new THREE.MeshStandardMaterial({
          color: 0x2a0c04, emissive: i % 2 === 0 ? 0xe08d2e : 0xc92c1e, emissiveIntensity: 0.9
        })));
        led.position.set(bx - 0.32, 1.72, side * 0.58);
        g.add(led);
      }
      addPipe(x + bx, y0 + 2.18, z, x + bx, ceilY - 0.24, z, 0.042, matCastIron);
    }
    addSolidCollider(x - totalW / 2 - 0.12, x + totalW / 2 + 0.12, z - 0.68, z + 0.68, g);
  };

  // Tall vertical steel hydro-pneumatic pressure/expansion tank on tripod legs
  const addPressureTank = (x, z) => {
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    root.add(g);
    const cyl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.50, 0.50, 1.78, 18)), matBoilerGreen);
    cyl.position.y = 1.24;
    g.add(cyl);
    for (const dy of [0.35, 2.13]) {
      const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.50, 16, 10)), matBoilerGreen);
      cap.scale.y = 0.42;
      cap.position.y = dy;
      g.add(cap);
    }
    for (let k = 0; k < 3; k++) {
      const a = k * (Math.PI * 2 / 3);
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.48, 8)), matDarkSteel);
      leg.position.set(Math.cos(a) * 0.34, 0.24, Math.sin(a) * 0.34);
      g.add(leg);
    }
    addPipe(x, y0 + 2.34, z, x, ceilY - 0.22, z, 0.055, matPipeRust);
    addSolidCollider(x - 0.56, x + 0.56, z - 0.56, z + 0.56, g);
  };

  // Cast-iron Booster Pump Skid on concrete pad
  const addBoosterPumpSkid = (x, z) => {
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    root.add(g);
    const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.22, 1.25)), matBeamConcrete);
    pad.position.y = 0.11;
    g.add(pad);
    for (const sx of [-0.62, 0.62]) {
      const motor = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.72, 14)), matCastIron);
      motor.rotation.z = Math.PI / 2;
      motor.position.set(sx, 0.48, 0);
      g.add(motor);
      addPipe(x + sx, y0 + 0.72, z, x + sx, ceilY - 0.25, z, 0.062, matPipeRust);
    }
    addSolidCollider(x - 1.25, x + 1.25, z - 0.68, z + 0.68, g);
    addOilStain(x, z, 3.0, 2.0, 0.2);
  };

  // Wall-mounted horizontal pipe valve manifold with red cast-iron handwheels
  const addWallManifold = (x, z, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    g.rotation.y = rotY;
    root.add(g);
    const header = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 2.3, 12)), matPipeRust);
    header.rotation.z = Math.PI / 2;
    header.position.set(0, 1.32, 0.12);
    g.add(header);
    for (const vx of [-0.72, 0, 0.72]) {
      const drop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.038, 0.038, 1.32, 8)), matCastIron);
      drop.position.set(vx, 0.66, 0.12);
      g.add(drop);
      const wheel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.11, 0.018, 8, 14)), matFireRed);
      wheel.position.set(vx, 1.32, 0.22);
      g.add(wheel);
    }
  };

  // Vertical red fire-riser standpipe with brass valve fitting tucked flush against concrete wall
  const addFireStandpipe = (x, z) => {
    addPipe(x, y0, z, x, ceilY - 0.05, z, 0.062, matFireRed);
    const wheel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.11, 0.018, 8, 14)), matFireRed);
    wheel.position.set(x, y0 + 1.28, z);
    root.add(wheel);
  };

  // Yellow/black concrete protection bollard
  const addBollard = (x, z) => {
    const b = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.105, 0.96, 12)), matHazard);
    b.position.set(x, y0 + 0.48, z);
    root.add(b);
    addSolidCollider(x - 0.14, x + 0.14, z - 0.14, z + 0.14, b);
  };

  // Half-opened steel wall inspection access panel behind Gavin Cole (tells why he was in this corner!)
  const addInspectionPanel = (x, z, rotY) => {
    const g = new THREE.Group();
    g.position.set(x, y0 + 1.25, z);
    g.rotation.y = rotY;
    root.add(g);
    g.add(new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.92, 0.08)), matDarkSteel));
    const recess = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.78, 0.04)), matCastIron);
    recess.position.z = 0.03;
    g.add(recess);
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.34, 0, 0.05);
    doorPivot.rotation.y = -1.18; // Swung ajar!
    g.add(doorPivot);
    const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.84, 0.03)), matSteel);
    door.position.set(0.34, 0, 0);
    doorPivot.add(door);
  };

  // --- Place Overhead HVAC Ducts & Cable Trays Across All Corridors & Plant Rooms ---
  addHvacDuct(12.6, -113.5, 12.6, -75.5);        // b1_spine main HVAC trunk
  addCableTray(9.4, -113.5, 9.4, -75.5);         // b1_spine power cable tray
  addHvacDuct(-36.0, -103.5, 34.0, -103.5);      // b1_cross full-length HVAC duct
  addCableTray(-36.0, -106.4, 34.0, -106.4);     // b1_cross overhead cable tray
  addHvacDuct(-12.0, -101.2, -12.0, -82.5, 0.56);// feeder_room west bypass HVAC
  addHvacDuct(1.8, -101.2, 1.8, -82.8, 0.64);    // feeder_room boiler bay HVAC
  addCableTray(-26.5, -101.2, -26.5, -82.5);     // relay_d main cable tray
  addHvacDuct(-29.0, -81.5, -29.0, -68.8, 0.58); // sump_pit exhaust duct
  addHvacDuct(18.6, -101.4, 18.6, -82.6, 0.52);  // flooded_walk sunken tunnel duct
  addCableTray(21.4, -101.4, 21.4, -68.8);       // flooded_walk -> relay_e cable tray

  // --- Place Dense Room-Specific Heavy Plant Equipment & Stocked Storage Racks ---
  // 1. Freight Landing (freight_b1): receiving rack, standpipe, and V270 animated Freight Elevator cab + roll-up gate
  addIndustrialRack(25.1, -112.0, -Math.PI / 2, 2.8, 0.72, 1);
  // Hide static flat B1 closed freight slab and replace with real lit Freight Elevator cab + animated roll-up gate
  const staticFreightLanding = game.mallV70?.group?.getObjectByName?.('v172_B1_closed_landing');
  if (staticFreightLanding && staticFreightLanding.visible) {
    staticFreightLanding.visible = false;
    hiddenBlueProps.push(staticFreightLanding);
  }
  // Enclosed lit steel Freight Elevator cab interior (x: 18.54..20.56, z: -113.90..-112.10, opening faces WEST at x=18.5)
  addBox(19.55, y0 + 0.02, -113.0, 2.04, 0.04, 1.82, matDarkSteel);   // Cab floor plate
  addBox(19.55, y0 + 2.74, -113.0, 2.04, 0.06, 1.82, matDarkSteel);   // Cab ceiling panel
  addBox(20.54, y0 + 1.38, -113.0, 0.06, 2.70, 1.82, matSteel);       // East back wall
  addBox(19.55, y0 + 1.38, -113.88, 2.00, 2.70, 0.06, matSteel);      // North cab wall
  addBox(19.55, y0 + 1.38, -112.12, 2.00, 2.70, 0.06, matSteel);      // South cab wall
  addBox(20.47, y0 + 0.96, -113.0, 0.06, 0.05, 1.56, matCastIron);    // Back handrail
  addBox(19.55, y0 + 0.96, -113.81, 1.72, 0.05, 0.06, matCastIron);   // North handrail
  addBox(19.55, y0 + 0.96, -112.19, 1.72, 0.05, 0.06, matCastIron);   // South handrail
  const freightCabLightMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0xffe0a8, emissiveIntensity: 1.35, roughness: 0.3
  }));
  addBox(19.55, y0 + 2.70, -113.0, 1.10, 0.025, 0.22, freightCabLightMat);
  virtualLights.push({ x: 19.55, y: y0 + 2.48, z: -113.0, color: 0xffd896, intensity: 6.0, range: 6.5 });

  // Heavy industrial steel Freight Elevator roll-up gate (x = 18.48, faces West into freight_b1)
  addBox(18.48, y0 + 1.38, -113.94, 0.16, 2.76, 0.12, matDarkSteel);  // North steel jamb
  addBox(18.48, y0 + 1.38, -112.06, 0.16, 2.76, 0.12, matDarkSteel);  // South steel jamb
  addBox(18.48, y0 + 2.82, -113.0,  0.18, 0.16, 2.02, matDarkSteel);  // Door header housing
  const freightDoorSlab = new THREE.Group();
  freightDoorSlab.position.set(18.48, y0, -113.0);
  root.add(freightDoorSlab);
  const fLeaf = new THREE.Mesh(unitBoxGeo, matSteel);
  fLeaf.scale.set(0.08, 2.72, 1.82);
  fLeaf.position.set(0, 1.36, 0);
  freightDoorSlab.add(fLeaf);
  for (let ribY = 0.45; ribY <= 2.35; ribY += 0.48) {
    const rib = new THREE.Mesh(unitBoxGeo, matDarkSteel);
    rib.scale.set(0.11, 0.05, 1.78);
    rib.position.set(0, ribY, 0);
    freightDoorSlab.add(rib);
  }
  const fStripe = new THREE.Mesh(unitBoxGeo, trackMat(new THREE.MeshStandardMaterial({
    color: 0xb88b2a, roughness: 0.72, metalness: 0.15
  })));
  fStripe.scale.set(0.10, 0.14, 1.80);
  fStripe.position.set(0, 0.14, 0);
  freightDoorSlab.add(fStripe);
  const b1IndTex = trackTex(makeCanvasTex(THREE, (ctx, c) => {
    ctx.fillStyle = '#121514'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#55605c'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
    ctx.fillStyle = '#ffb854'; ctx.font = '900 54px monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('B1 · FREIGHT', c.width / 2, c.height / 2);
  }, 384, 96));
  const b1IndMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.92, 0.24)),
    trackMat(new THREE.MeshStandardMaterial({ map: b1IndTex, emissiveMap: b1IndTex, emissive: 0xffb854, emissiveIntensity: 0.7, roughness: 0.35 }))
  );
  b1IndMesh.position.set(18.37, y0 + 2.98, -113.0);
  b1IndMesh.rotation.y = -Math.PI / 2;
  root.add(b1IndMesh);

  const setFreightDoorOpen = frac => {
    const f = Math.max(0, Math.min(1, Number(frac) || 0));
    freightDoorSlab.position.y = y0 + f * 2.48;
  };
  addFireStandpipe(20.8, -115.65);
  addOilStain(23.5, -109.5, 2.4, 2.0, 0.3);

  // 2. Spine & Cross-Corridor (b1_spine, b1_cross — keeps x:9..13 & z:-106..-103.5 clear!)
  addIndustrialRack(6.9, -111.2, Math.PI / 2, 2.6, 0.72, 2);
  addIndustrialRack(6.9, -78.8, Math.PI / 2, 2.8, 0.72, 3);
  addIndustrialRack(15.1, -98.2, -Math.PI / 2, 2.8, 0.72, 4);
  addIndustrialRack(15.1, -78.8, -Math.PI / 2, 2.8, 0.72, 5);
  addIndustrialRack(11.0, -75.8, 0, 3.2, 0.74, 6); // South spine storage bay
  addFireStandpipe(15.65, -86.5);
  addWallManifold(15.65, -101.0, -Math.PI / 2);

  addIndustrialRack(-32.5, -107.25, 0, 3.0, 0.72, 7);
  addIndustrialRack(-15.5, -107.25, 0, 2.8, 0.72, 8);
  addIndustrialRack(-2.0, -107.25, 0, 2.8, 0.72, 9);
  addIndustrialRack(21.5, -107.25, 0, 2.6, 0.72, 10);
  addFireStandpipe(-22.0, -107.65);
  addFireStandpipe(2.5, -107.65);
  addWallManifold(-9.5, -107.65, 0);
  addWallManifold(28.5, -102.35, Math.PI);

  // 3. Boiler & Compressor Bay + West Bypass (feeder_room)
  addBoilerChiller(-2.5, -93.8, 0);            // Center horizontal Mall Boiler/Chiller
  addAirHandler(4.8, -86.2, 0);                // East-south HVAC Air-Handler Unit
  addIndustrialRack(-15.1, -98.0, Math.PI / 2, 3.0, 0.72, 11);
  addIndustrialRack(-9.2, -86.5, -Math.PI / 2, 2.6, 0.72, 12);
  addWallManifold(-8.1, -98.0, Math.PI / 2);   // Pipe manifold on concrete baffle wall
  addOilStain(-3.5, -83.8, 4.6, 2.4, 0.1);

  // 4. Relay D Main Electrical Substation (relay_d)
  addMccIsland(-26.5, -92.0, 4);               // Center back-to-back MCC Switchgear Row!
  addIndustrialRack(-17.0, -98.2, -Math.PI / 2, 2.8, 0.72, 13);
  addIndustrialRack(-17.0, -85.6, -Math.PI / 2, 2.8, 0.72, 14);
  // Third finned transformer core inside expanded cage feel
  addBox(-33.8, y0 + 0.92, -83.4, 1.35, 1.84, 1.25, matCastIron);
  addOilStain(-26.5, -92.0, 5.4, 2.4, 0);

  // 5. Sump 2 Pump Room & Expanded 1997 Maintenance Shop (sump_pit)
  addPressureTank(-19.5, -80.4);
  addPressureTank(-17.5, -80.4);
  addBoosterPumpSkid(-18.5, -70.0);
  addWallManifold(-22.5, -68.45, Math.PI);
  addIndustrialRack(-36.0, -78.8, Math.PI / 2, 2.4, 0.72, 15);
  addIndustrialRack(-9.0, -74.5, -Math.PI / 2, 3.0, 0.72, 16);
  addOilStain(-29.0, -72.8, 4.4, 3.2, 0.15);

  // 6. Flooded Tunnel wall valve manifolds
  addWallManifold(23.62, -96.0, -Math.PI / 2);
  addWallManifold(23.62, -87.5, -Math.PI / 2);

  // 7. East Auxiliary Switchgear (relay_e, beyond flooded tunnel)
  addSwitchgear(24.0, -81.42, 0, 'relayE');
  addSwitchgear(22.2, -81.42, 0, 'relayE');
  addIndustrialRack(17.1, -78.4, Math.PI / 2, 2.6, 0.72, 17);
  addBox(24.8, y0 + 0.72, -70.0, 1.35, 1.44, 1.35, matCastIron);
  addSolidCollider(24.1, 25.5, -70.7, -69.3, root);
  addOilStain(21.0, -74.5, 3.0, 2.2, 0.4);

  // 8. Gavin Cole's Inspection Bay (gavin_niche — tight, lived-in dead-end work corner!)
  addInspectionPanel(34.72, -73.6, -Math.PI / 2); // Open panel behind Gavin!
  addWallManifold(31.2, -68.42, Math.PI);         // Wall valve manifold behind him!
  addIndustrialRack(32.2, -81.1, 0, 2.8, 0.72, 18);
  addIndustrialRack(27.6, -69.1, Math.PI, 2.4, 0.72, 19);
  addOilStain(30.4, -74.2, 2.8, 2.4, 0.5);

  // 9. North Service Lift Vestibule (b1_stair): hydraulic elevator pump tank, corner bollards & lit steel lift cab interior
  const hydTank = addBox(27.0, y0 + 0.78, -112.0, 1.15, 1.56, 1.85, matBoilerGreen);
  addPipe(27.0, y0 + 1.56, -112.0, 31.0, y0 + 2.45, -113.2, 0.055, matPipeRust);
  addSolidCollider(26.4, 27.6, -112.95, -111.05, hydTank);
  addBollard(30.7, -112.35);
  addBollard(33.3, -112.35);
  addFireStandpipe(34.65, -112.0);
  addOilStain(27.2, -112.0, 2.0, 2.2, 0.1);

  // Enclosed steel North Service Lift cab interior (x: 31.02..32.98, z: -114.74..-112.94) for V267 boarding sequence
  addBox(32.0, y0 + 0.02, -113.84, 1.98, 0.04, 1.84, matDarkSteel);   // Cab floor plate
  addBox(32.0, y0 + 2.74, -113.84, 1.98, 0.06, 1.84, matDarkSteel);   // Cab ceiling panel
  addBox(31.04, y0 + 1.38, -113.84, 0.06, 2.70, 1.82, matSteel);      // West cab wall
  addBox(32.96, y0 + 1.38, -113.84, 0.06, 2.70, 1.82, matSteel);      // East cab wall
  addBox(32.0, y0 + 1.38, -114.72, 1.96, 2.70, 0.06, matSteel);       // North back wall
  addBox(32.0, y0 + 0.96, -114.65, 1.72, 0.05, 0.06, matCastIron);    // Back handrail
  addBox(31.11, y0 + 0.96, -113.84, 0.06, 0.05, 1.50, matCastIron);   // West handrail
  addBox(32.89, y0 + 0.96, -113.84, 0.06, 0.05, 1.50, matCastIron);   // East handrail
  const cabStripMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0xffc87a, emissiveIntensity: 1.45, roughness: 0.3
  }));
  addBox(32.0, y0 + 2.70, -113.84, 1.25, 0.025, 0.16, cabStripMat);   // Overhead cab light strip
  addBox(32.91, y0 + 1.25, -113.34, 0.04, 0.34, 0.18, matDarkSteel);  // Interior floor button panel
  const cabBtnMat = trackMat(new THREE.MeshStandardMaterial({
    color: 0x1a3826, emissive: 0x4de088, emissiveIntensity: 1.5, roughness: 0.25
  }));
  addBox(32.88, y0 + 1.30, -113.34, 0.02, 0.05, 0.05, cabBtnMat);     // Lit "G - SECURITY" button
  virtualLights.push({ x: 32.0, y: y0 + 2.48, z: -113.84, color: 0xffcf88, intensity: 6.5, range: 6.5 });

  // 7. Progressive Moody Basement Lighting (wakes up naturally as circuits come online!)
  addCeilingLamp(17.2, -113.0, 0x9cb3aa, 8.5, 11, Math.PI / 2);          // Freight arrival
  addCeilingLamp(11.0, -105.0, 0x8ea69e, 8.5, 13, 0);                    // Main junction
  addCeilingLamp(11.0, -92.0,  0x8aa29b, 8.0, 12, Math.PI / 2);          // Spine mid (outside Feeder 4 / Flooded Tunnel)
  addCeilingLamp(-1.0, -96.0,  0xd4b278, 10.5, 13, 0, 'compressor');     // Boiler & Compressor Bay (warm tungsten)
  addCeilingLamp(-12.0, -92.0, 0x8fa69f, 7.5, 12, Math.PI / 2);          // West Pipe Bypass
  addCeilingLamp(-28.0, -95.0, 0xcab286, 10.0, 14, Math.PI / 2);         // Relay D Switchgear
  // Sump 2 starts dim/dead until Relay D restores service power!
  addCeilingLamp(-29.0, -73.0, 0x9ab8b2, 1.6, 13, 0, 'sump');            // Sump 2 pumps (wakes to 11.5 on Relay D)
  addCeilingLamp(-34.2, -72.8, 0xc7af80, 1.4, 9,  0, 'sump');            // 1997 Maintenance Cage (wakes to 8.5 on Relay D)
  addCeilingLamp(20.0, -92.0,  0x829d9a, 9.0, 15, Math.PI / 2);          // Flooded East Tunnel
  addCeilingLamp(21.0, -74.5,  0xbfa678, 9.5, 12, 0);                    // Relay E East Switchgear
  // North Service Lift starts dim until Relay E restores power!
  addCeilingLamp(32.0, -111.5, 0xbad0b2, 1.2, 11, 0, 'lift');            // North Lift vestibule (wakes to 10.5 on Relay E)
  addCeilingLamp(24.5, -105.0, 0xa8be9f, 1.0, 11, 0, 'lift');            // Cross-hall toward Lift (wakes to 8.5 on Relay E)

  // 8. Quiet weathered concrete doorway lintel stencils ONLY (no boxed signs, no tutorial walls)
  for (const st of LINTEL_STENCILS_V260) {
    const s = makeWallStencil(THREE, st.text);
    trackTex(s.tex);
    trackMat(s.mat);
    s.mesh.position.set(st.x, y0 + st.yOff, st.z);
    s.mesh.rotation.y = st.ry;
    root.add(s.mesh);
  }

  // 9. Sculpted Gavin Cole Remains + Warm Dramatic Work-Light in gavin_niche (x: 26..35, z: -82..-68)
  buildSculptedGavinRemainsV260(THREE, root, y0, { denimTex, linenTex }, trackGeo, trackMat, trackTex);
  virtualLights.push({ x: 30.2, y: y0 + 1.38, z: -74.2, color: 0xffb45c, intensity: 11.5, range: 11.0 });

  // 10. Dense grounded local vendored GLB industrial dressing (pre-normalized once per GLB, awaited during load screen!)
  const gltfLoader = new GLTFLoader();
  // Lightweight framed 1997 Maintenance whiteboard inside sump_pit cage (replaces 1.1 MB whiteboard GLB)
  const boardTex = trackTex(makeCanvasTex(THREE, (ctx, c) => {
    ctx.fillStyle = '#c8c4b6'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#383d3b'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, c.width - 14, c.height - 14);
    ctx.fillStyle = '#2d3740'; ctx.font = '700 28px monospace';
    ctx.fillText('B1 SERVICE LOG - NOV 97', 34, 62);
    ctx.font = '600 20px monospace'; ctx.fillStyle = '#3c3834';
    ctx.fillText('FEEDER 4  -> RELAY D (WEST)', 34, 114);
    ctx.fillText('SUMP 2    -> EAST LOW DRAIN', 34, 152);
    ctx.fillText('N. LIFT   -> RELAY E + KEY', 34, 190);
    ctx.fillStyle = '#7a2c24';
    ctx.fillText('FOUNTAIN PUMP DISCONNECTED - A.B.', 34, 232);
  }, 512, 256));
  const wbMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.45, 0.78)), trackMat(new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.55 })));
  wbMesh.position.set(-36.84, y0 + 1.56, -73.8);
  wbMesh.rotation.y = Math.PI / 2;
  root.add(wbMesh);

  const propSpecs = [
    // Freight landing (freight_b1)
    ['forklift',      'freight_b1',   23.5, -109.5,  2.65, 1.92],
    ['pallet',        'freight_b1',   23.4, -114.7,  0.08, 0.16],
    ['brokenPallet',  'freight_b1',   22.0, -114.6, -0.30, 0.18],
    ['palletJack',    'freight_b1',   23.8, -113.0,  2.85, 1.12],
    ['barrel',        'freight_b1',   24.4, -114.7,  0.40, 0.92],
    ['barrel',        'freight_b1',   23.6, -114.8,  1.20, 0.90],
    ['boxClosed',     'freight_b1',   23.4, -114.7,  0.12, 0.54, 0.16],
    ['trashbag',      'freight_b1',   21.5, -109.1,  0.80, 0.52],

    // Spine & Cross-Corridor utility dressing (keeps x=9..13 & z=-106..-103.5 clear!)
    ['pipeBundle',    'b1_spine',     14.9, -101.2,  0.02, 0.42],
    ['pipeBundle',    'b1_spine',      6.9, -76.2,   1.57, 0.36],
    ['cone',          'b1_spine',     15.1, -93.6,   0.30, 0.68],
    ['cone',          'b1_spine',     15.1, -90.4,  -0.40, 0.68],
    ['barrel',        'b1_spine',     14.9, -83.4,   0.50, 0.92],
    ['barrel',        'b1_spine',     14.9, -82.4,   1.70, 0.90],
    ['pallet',        'b1_spine',      7.5, -96.5,   0.04, 0.16],
    ['boxClosed',     'b1_spine',      7.5, -96.5,   0.18, 0.54, 0.16],
    ['boxOpen',       'b1_spine',      7.6, -98.0,  -0.30, 0.52],
    ['barrel',        'b1_spine',      7.2, -83.0,   0.90, 0.92],
    ['trashbag',      'b1_spine',     14.8, -76.2,   1.40, 0.54],
    ['pushCart',      'b1_cross',    -19.5, -107.1,  0.04, 0.88],
    ['pipeBundle',    'b1_cross',    -24.0, -107.1,  0.00, 0.40],
    ['barrel',        'b1_cross',    -29.5, -107.1,  0.40, 0.92],
    ['barrel',        'b1_cross',    -28.5, -107.1,  1.60, 0.90],
    ['pallet',        'b1_cross',      4.0, -107.1,  0.10, 0.16],
    ['boxClosed',     'b1_cross',      4.0, -107.1, -0.15, 0.54, 0.16],
    ['cone',          'b1_cross',     18.0, -102.9,  0.20, 0.68],
    ['pushCart',      'b1_cross',     25.0, -107.1, -0.08, 0.88],
    ['cinderBlock',   'b1_cross',     33.6, -103.2,  0.40, 0.28],

    // Boiler & Compressor Bay + West Bypass (feeder_room)
    ['cableReel',     'feeder_room',   4.6, -96.5,   0.35, 0.96],
    ['cableReel',     'feeder_room',  -9.6, -99.8,  -0.40, 0.94],
    ['toolChest',     'feeder_room',   4.7, -99.8,  -1.57, 1.04],
    ['barrel',        'feeder_room',  -6.8, -84.0,   0.90, 0.92],
    ['barrel',        'feeder_room',  -6.8, -85.1,   2.10, 0.90],
    ['barrel',        'feeder_room',  -14.6,-93.8,   0.30, 0.92],
    ['pushCart',      'feeder_room',  -2.5, -88.5,   0.15, 0.84],
    ['stepladder',    'feeder_room',   1.8, -84.0,   0.75, 1.48],
    ['pipeBundle',    'feeder_room', -14.8, -83.4,   1.57, 0.42],
    ['pipeBundle',    'feeder_room',  -9.6, -91.0,   0.08, 0.36],
    ['cinderBlock',   'feeder_room', -14.8, -100.8,  0.22, 0.28],
    ['pallet',        'feeder_room',  -9.6, -94.0,   0.05, 0.16],
    ['boxClosed',     'feeder_room',  -9.6, -94.0,   0.25, 0.54, 0.16],
    ['corkBoard',     'feeder_room',  -8.18,-95.2,   Math.PI / 2, 0.95, 1.25],

    // Relay D Main Electrical Substation (relay_d)
    ['stepladder',    'relay_d',     -21.5, -99.8,  -0.65, 1.48],
    ['cableReel',     'relay_d',     -34.5, -100.4,  0.45, 0.96],
    ['cableReel',     'relay_d',     -20.0, -83.4,  -0.30, 0.92],
    ['toolChest',     'relay_d',     -31.5, -100.6,  0.05, 1.04],
    ['toolbox',       'relay_d',     -35.2, -99.4,   0.45, 0.34],
    ['pushCart',      'relay_d',     -21.5, -96.5,   0.40, 0.86],
    ['cone',          'relay_d',     -23.2, -95.2,   0.20, 0.68],
    ['cone',          'relay_d',     -29.8, -95.2,  -0.30, 0.68],
    ['pallet',        'relay_d',     -19.5, -100.6,  0.12, 0.16],
    ['cinderBlock',   'relay_d',     -22.4, -83.2,   0.18, 0.28],

    // Sump 2 Pump Room & 1997 Maintenance Shop (sump_pit)
    ['pcMonitor',     'sump_pit',    -35.4, -71.2,   1.35, 0.44, 0.79],
    ['pcTower',       'sump_pit',    -35.9, -71.2,   1.35, 0.42, 0.79],
    ['deskChair',     'sump_pit',    -34.1, -71.2,  -1.25, 0.88],
    ['corkBoard',     'sump_pit',    -35.2, -68.62,  Math.PI, 0.95, 1.28],
    ['toolChest',     'sump_pit',    -24.0, -80.5,   0.00, 1.04],
    ['trashbag',      'sump_pit',    -21.5, -69.6,   2.10, 0.54],
    ['barrel',        'sump_pit',    -14.5, -69.6,   0.20, 0.92],
    ['barrel',        'sump_pit',    -13.5, -69.6,   1.40, 0.90],
    ['pallet',        'sump_pit',    -10.4, -69.8,   0.06, 0.16],
    ['boxClosed',     'sump_pit',    -10.4, -69.8,  -0.15, 0.54, 0.16],
    ['pipeBundle',    'sump_pit',    -14.8, -80.8,   0.02, 0.42],

    // East Auxiliary Switchgear (relay_e, beyond flooded tunnel)
    ['cableReel',     'relay_e',      18.2, -80.4,   0.50, 0.94],
    ['toolChest',     'relay_e',      24.8, -78.8,  -1.57, 1.02],
    ['pipeBundle',    'relay_e',      17.4, -69.5,   0.05, 0.34],
    ['pushCart',      'relay_e',      23.2, -79.0,  -0.25, 0.84],
    ['boxClosed',     'relay_e',      24.8, -72.0,   0.22, 0.52],
    ['trashbag',      'relay_e',      17.4, -76.5,  -0.80, 0.50],

    // Gavin Cole's Last Service Point (gavin_niche)
    ['workLight',     'gavin_niche',  29.7, -74.7,  -0.72, 1.42],
    ['toolbox',       'gavin_niche',  30.6, -72.2,   0.48, 0.34],
    ['stepladder',    'gavin_niche',  33.6, -77.5,  -0.95, 1.48],
    ['barrel',        'gavin_niche',  33.8, -79.4,   0.40, 0.92],
    ['boxClosed',     'gavin_niche',  27.4, -79.8,   0.18, 0.54],
    ['boxOpen',       'gavin_niche',  28.2, -79.6,  -0.35, 0.50],
    ['cone',          'gavin_niche',  27.2, -72.4,   0.45, 0.66],
    ['spilledCan',    'gavin_niche',  27.4, -70.4,   0.55, 0.62],

    // North Service Lift vestibule (b1_stair)
    ['pallet',        'b1_stair',     27.5, -114.6,  0.12, 0.16],
    ['boxClosed',     'b1_stair',     27.5, -114.6,  0.22, 0.52, 0.16],
    ['barrel',        'b1_stair',     34.0, -114.5,  0.70, 0.92],
    ['plasticBarrier','b1_stair',     33.8, -109.3,  1.57, 0.92]
  ];

  // Threshold GLB metal barrier (toggled off with barrierGroup once drained)
  const thresholdBarrierSpec = ['metalBarrier', 'flooded_walk', 16.75, -92.0, Math.PI / 2, 1.02];

  // Normalize each unique GLB ONCE (single Box3 pass per model instead of 170+ passes!) and cache across restarts
  const loadNormalizedGltf = (rel) => {
    if (!GLTF_CACHE_V262.has(rel)) {
      const url = new URL('../' + rel, import.meta.url).href;
      GLTF_CACHE_V262.set(rel, gltfLoader.loadAsync(url).then((gltf) => {
        const template = gltf.scene;
        template.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = false;
            o.receiveShadow = true;
          }
        });
        template.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(template);
        const size = new THREE.Vector3();
        box.getSize(size);
        const center = new THREE.Vector3();
        box.getCenter(center);
        const invH = size.y > 1e-4 ? 1 / size.y : 1;
        return {
          template,
          invH,
          unitHalfX: (size.x * invH) / 2,
          unitHalfZ: (size.z * invH) / 2,
          unitCx: center.x * invH,
          unitCz: center.z * invH,
          unitMinY: box.min.y * invH
        };
      }));
    }
    return GLTF_CACHE_V262.get(rel);
  };

  const loadProp = async ([key, roomId, x, z, ry, targetH, surfaceYOffset = 0], parentGroup = root) => {
    try {
      const entry = await loadNormalizedGltf(LOCAL_GLB[key]);
      if (disposed) return;
      const obj = entry.template.clone(true);
      const s = targetH * entry.invH;
      obj.scale.setScalar(s);
      obj.rotation.y = ry;
      const c = Math.abs(Math.cos(ry)), sn = Math.abs(Math.sin(ry));
      const halfX = (entry.unitHalfX * c + entry.unitHalfZ * sn) * targetH;
      const halfZ = (entry.unitHalfX * sn + entry.unitHalfZ * c) * targetH;
      const rx = (entry.unitCx * Math.cos(ry) + entry.unitCz * Math.sin(ry)) * targetH;
      const rz = (-entry.unitCx * Math.sin(ry) + entry.unitCz * Math.cos(ry)) * targetH;
      const bounds = ROOM_SAFE_BOUNDS[roomId];
      let px = x, pz = z;
      if (bounds) {
        px = Math.min(bounds.maxX - halfX, Math.max(bounds.minX + halfX, px)) - rx;
        pz = Math.min(bounds.maxZ - halfZ, Math.max(bounds.minZ + halfZ, pz)) - rz;
      }
      obj.position.set(px, y0 + surfaceYOffset - entry.unitMinY * targetH, pz);
      parentGroup.add(obj);
    } catch (_) {
      // Optional dressing prop: omit cleanly if unavailable
    }
  };

  const ready = Promise.all([
    ...pendingLoads,
    ...propSpecs.map(spec => loadProp(spec, root)),
    loadProp(thresholdBarrierSpec, barrierGroup)
  ]).catch(() => {});

  const syncLights = (cx, cz) => {
    const px = Number.isFinite(cx) ? cx : (game.controls?.yaw?.position?.x ?? 18.2);
    const pz = Number.isFinite(cz) ? cz : (game.controls?.yaw?.position?.z ?? -113.0);
    const ranked = virtualLights
      .filter(l => l.intensity > 0.05)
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
  syncLights(18.2, -113.0);

  let t = 0;
  function update(dt) {
    if (disposed) return;
    t += dt;
    const s = game.ch2V21;
    const drain = s ? (s.drained ? 1 : Math.min(1, Math.max(0, (s.drainElapsed || 0) / 9.0))) : 0;

    // 1. Floodwater animation & draining into recessed floor grates
    water.uniforms.uTime.value = t;
    water.uniforms.uDrain.value = drain;
    water.mesh.position.y = y0 + 0.12 - drain * 0.16;

    const flooded = !s?.drained;
    barrierGroup.visible = flooded;

    if (flooded) {
      const pulse = 0.5 + 1.2 * Math.pow(0.5 + 0.5 * Math.sin(t * 4.0), 2.0);
      for (const bm of beacons) bm.emissiveIntensity = pulse;
      // Sporadic blue electrical arc snapping off the submerged conduit box
      const arcGate = Math.sin(t * 2.9) * Math.sin(t * 7.3 + 0.8);
      const sparking = arcGate > 0.72;
      sparkMat.opacity = sparking ? 0.92 : 0.0;
      sparkCore.scale.setScalar(sparking ? 0.75 + Math.abs(Math.sin(t * 47)) * 0.65 : 0.01);
      sparkLight.intensity = sparking ? 6.5 : 0.0;
    } else {
      sparkMat.opacity = 0;
      sparkLight.intensity = 0;
    }

    // 2. Subtle physical vibration on active machinery (Compressor before Feeder 4 off; Sump pumps while running)
    if (s && s.loadingCompressor) {
      compressorGroup.position.x = -3.5 + Math.sin(t * 58) * 0.004;
    } else {
      compressorGroup.position.x = -3.5;
    }
    if (s && s.pumpRunning) {
      const vib = Math.sin(t * 64) * 0.005;
      for (const d of pumpDrums) d.position.y = y0 + 0.66 + vib;
    }

    // 3. Progressive circuit status lamps & lighting
    const setLampGroup = (arr, on, hexOn = 0xe89c3a) => {
      for (const m of arr) {
        m.emissive.setHex(on ? hexOn : 0xd92818);
        m.emissiveIntensity = on ? 1.55 : 0.65;
      }
    };
    const relayDOn = (game.breakers || 0) >= 1;
    const relayEOn = (game.breakers || 0) >= 2;
    setLampGroup(statusLamps.feeder, !!s?.feederIsolated);
    setLampGroup(statusLamps.relayD, relayDOn);
    setLampGroup(statusLamps.relayE, relayEOn);
    setLampGroup(statusLamps.lift, relayEOn, 0x4cc97a);

    // Sump room wakes up brightly when Relay D comes online
    for (const rec of progressiveLights.sump) {
      const target = relayDOn ? (rec.baseIntensity * 6.8) : rec.baseIntensity;
      rec.light.intensity += (target - rec.light.intensity) * Math.min(1, dt * 3.5);
      rec.lensMat.emissiveIntensity = relayDOn ? 1.35 : 0.22;
    }
    // North Service Lift & east cross-hall wake up when Relay E comes online
    for (const rec of progressiveLights.lift) {
      const target = relayEOn ? (rec.baseIntensity * 8.5) : rec.baseIntensity;
      rec.light.intensity += (target - rec.light.intensity) * Math.min(1, dt * 3.5);
      rec.lensMat.emissiveIntensity = relayEOn ? 1.35 : 0.18;
    }

    syncLights();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    root.removeFromParent();
    if (basementFloorMesh && prevBasementFloorMat) basementFloorMesh.material = prevBasementFloorMat;
    for (const o of hiddenBlueProps) o.visible = true;
    for (const o of hiddenLegacyGavin) o.visible = true;
    for (const c of disabledColliders) c.disabled = false;
    for (const c of addedColliders) {
      const idx = game.world?.colliders?.indexOf(c) ?? -1;
      if (idx >= 0) game.world.colliders.splice(idx, 1);
    }
    game.world?.navCache?.clear?.();
    disposables.geos.forEach(g => g.dispose?.());
    disposables.mats.forEach(m => m.dispose?.());
    disposables.texs.forEach(tx => tx.dispose?.());
    if (prevFog && game.scene?.fog) {
      game.scene.fog.color.setHex(prevFog.color);
      game.scene.fog.density = prevFog.density;
    }
  }

  window.__PINEWOOD_CH2_V260__ = {
    version: 264,
    rebuiltLayout: true,
    concreteFloor: true,
    denseIndustrialDressing: true,
    preloadedBeforeFirstFrame: true,
    pooledPointLights: B1_LIGHT_POOL_SIZE,
    extraSpotLights: 0,
    relayEBeyondFlood: true,
    sculptedGavinBody: true,
    colorCodedConduits: true,
    progressiveLighting: true,
    animatedWater: true,
    wallStencils: LINTEL_STENCILS_V260.length,
    bluePropsHidden: hiddenBlueProps.length,
    blueCollidersDisabled: disabledColliders.length
  };
  // Retain V253 telemetry alias for compatibility with any downstream inspector
  window.__PINEWOOD_CH2_V253__ = window.__PINEWOOD_CH2_V260__;
  return { root, update, syncLights, setFreightDoorOpen, dispose, ready };
}
