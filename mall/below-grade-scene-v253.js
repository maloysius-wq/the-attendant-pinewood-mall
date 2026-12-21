import {GLTFLoader} from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';

const LOCAL_TEX = {
  concrete: 'assets/vendor/builder/materials-v91/cracked_concrete_wall_diff_1k.jpg',
  floor: 'assets/vendor/builder/materials-v91/concrete_floor_worn_001_diff_1k.jpg',
  rust: 'assets/vendor/builder/materials-v91/rusty_metal_04_diff_1k.jpg',
  rustPaint: 'assets/vendor/builder/materials-v91/rusty_painted_metal_diff_1k.jpg',
  shutter: 'assets/vendor/builder/materials-v91/painted_metal_shutter_diff_1k.jpg'
};

const LOCAL_GLB = {
  trashbag: 'assets/vendor/builder/decay-v105/models/trashbag.glb',
  spilledCan: 'assets/vendor/builder/models/era-v87/spilled-trash-can.glb',
  rubble: 'assets/vendor/builder/models/era-v87/tile-rubble-pile.glb',
  boxClosed: 'assets/vendor/builder/models/furniture-kit/kenney-furniture-kit-cardboardboxclosed.glb',
  boxOpen: 'assets/vendor/builder/models/furniture-kit/kenney-furniture-kit-cardboardboxopen.glb',
  deskChair: 'assets/vendor/builder/models/furniture-kit/kenney-furniture-kit-chairdesk.glb'
};

// All 5 out-of-place blue sci-fi Kenney props on B1 (meshes + colliders hidden together)
const HIDDEN_BLUE_PROP_RE = /^(?:furnished_|cc0_)?(?:relay_d_equipment|relay_e_equipment|feeder_equipment|service_floor_panel|service_wall_panel)$/;
const HIDDEN_BLUE_COLLIDER_IDS = new Set([
  'relay_d_equipment', 'relay_e_equipment', 'feeder_equipment',
  'service_floor_panel', 'service_wall_panel'
]);

// Exact doorway lintel stencils verified against constructPhysicalShell({level:'B1',chapter:2}).walls
// Each sits 0.01m proud of a real 0.24m concrete doorway lintel (y: y0+2.50..y0+3.26) facing the approaching player.
const LINTEL_STENCILS = [
  { wallId: 'portal_lintel_feeder_room__b1_spine', x: 6.13, yOff: 2.82, z: -92.0, ry: Math.PI / 2, text: 'FEEDER 4' },
  { wallId: 'portal_lintel_relay_e__feeder_room',  x: -1.87, yOff: 2.82, z: -92.0, ry: Math.PI / 2, text: 'RELAY E' },
  { wallId: 'portal_lintel_relay_d__relay_e',      x: -19.87, yOff: 2.82, z: -92.0, ry: Math.PI / 2, text: 'RELAY D' },
  { wallId: 'portal_lintel_b1_cross__relay_d',     x: -28.5, yOff: 2.82, z: -102.13, ry: Math.PI, text: 'RELAY D' },
  { wallId: 'portal_lintel_relay_d__sump_pit',     x: -28.5, yOff: 2.82, z: -82.13, ry: Math.PI, text: 'SUMP 2' },
  { wallId: 'portal_lintel_b1_cross__b1_stair',    x: 30.5, yOff: 2.82, z: -107.87, ry: 0, text: 'NORTH LIFT' }
];

// Inner wall boundaries per room (inset for 0.24m partitions / 0.46m exterior walls + 0.30m margin)
const ROOM_SAFE_BOUNDS = {
  freight_b1:   { minX: 21.1,  maxX: 25.55, minZ: -115.45, maxZ: -108.45 },
  sump_pit:     { minX: -36.55, maxX: -20.45, minZ: -81.55, maxZ: -68.60 },
  gavin_niche:  { minX: 16.45, maxX: 34.55, minZ: -81.55, maxZ: -68.60 },
  relay_d:      { minX: -36.10, maxX: -20.45, minZ: -101.55, maxZ: -82.45 },
  relay_e:      { minX: -19.55, maxX: -2.45,  minZ: -101.10, maxZ: -82.45 },
  feeder_room:  { minX: -1.55,  maxX: 5.55,   minZ: -101.10, maxZ: -82.45 },
  b1_stair:     { minX: 26.45,  maxX: 34.55,  minZ: -115.45, maxZ: -108.45 }
};

// Matches render-shell-v67.js mappedBox(w, h, d, 3) so closure walls share identical UV scale
function mappedBox(THREE, w, h, d, tileMetres = 3) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.getAttribute('uv');
  const sizes = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let side = 0; side < 6; side++) {
    for (let j = 0; j < 4; j++) {
      const i = side * 4 + j;
      uv.setXY(i, uv.getX(i) * Math.max(0.12, sizes[side][0] / tileMetres), uv.getY(i) * Math.max(0.12, sizes[side][1] / tileMetres));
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
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    for (let i = 0; i < 70; i++) {
      ctx.fillRect((i * 73) % c.width, (i * 29) % c.height, 18, 5);
    }
  }, 512, 128);
}

/**
 * Quiet, faded utility stencil painted directly on a real concrete lintel.
 * Transparent background, distressed paint, zero borders or boxes.
 */
function makeWallStencil(THREE, text) {
  const tex = makeCanvasTex(THREE, (ctx, c) => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(196, 188, 166, 0.72)';
    ctx.font = '700 68px "Courier New", Consolas, monospace';
    ctx.fillText(text, c.width / 2, c.height / 2);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    for (let i = 0; i < 80; i++) {
      ctx.fillRect((i * 97) % c.width, (i * 43) % c.height, 8 + (i % 14), 3);
    }
    ctx.globalCompositeOperation = 'source-over';
  }, 512, 128);

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    side: THREE.FrontSide
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.36), mat);
  return { mesh, tex, mat };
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
        float w1 = sin(p.x * 1.15 + uTime * 1.25) * 0.007;
        float w2 = cos(p.y * 1.45 - uTime * 1.05) * 0.006;
        float w3 = sin((p.x + p.y) * 0.85 + uTime * 1.65) * 0.004;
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
        vec2 p1 = uv * 0.68 + vec2(t * 0.07, -t * 0.06);
        vec2 p2 = uv * 1.12 + vec2(-t * 0.09, t * 0.07);
        float c1 = sin(p1.x * 6.2831 + sin(p1.y * 4.2 + t * 0.7));
        float c2 = cos(p2.y * 6.2831 + cos(p2.x * 4.8 - t * 0.5));
        return clamp((c1 * c2) * 0.5 + 0.5, 0.0, 1.0);
      }

      void main() {
        float c = causticPattern(vWorldXZ, uTime);
        float ripple = clamp(vWave * 28.0 + 0.5, 0.0, 1.0);
        vec3 deepCol = vec3(0.022, 0.032, 0.030);
        vec3 midCol  = vec3(0.048, 0.064, 0.058);
        vec3 sheenCol = vec3(0.14, 0.17, 0.15);

        float ex = min(abs(vWorldXZ.x - 16.08), abs(34.86 - vWorldXZ.x));
        float ez = min(abs(vWorldXZ.y - (-101.92)), abs((-82.12) - vWorldXZ.y));
        float edge = clamp(min(ex, ez) / 1.6, 0.0, 1.0);

        vec3 base = mix(deepCol * 0.65, mix(deepCol, midCol, c * 0.58 + ripple * 0.42), edge);

        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 N = normalize(vec3(
          sin(vWorldXZ.x * 1.9 + uTime * 1.4) * 0.04,
          1.0,
          cos(vWorldXZ.y * 2.1 - uTime * 1.1) * 0.04
        ));
        float fresnel = pow(max(0.0, 1.0 - max(0.0, dot(N, V))), 3.0);

        float l1 = exp(-dot(vWorldXZ - vec2(25.5, -92.0), vWorldXZ - vec2(25.5, -92.0)) / 28.0);
        float spec = l1 * (0.24 + c * 0.36);

        vec3 col = mix(base, sheenCol, fresnel * 0.50) + vec3(0.20, 0.23, 0.20) * spec * 0.30;
        float alpha = mix(0.86, 0.0, smoothstep(0.55, 1.0, uDrain));
        gl_FragColor = vec4(col, alpha);
      }
    `
  });

  const geo = new THREE.PlaneGeometry(18.78, 19.80, 48, 48);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(25.47, yFloor + 0.11, -92.02);
  mesh.name = 'v253_animated_floodwater';
  mesh.renderOrder = 2;
  return { mesh, mat, geo, uniforms };
}

/**
 * Mounts the V255 real-coordinate Below Grade (Level 2 / B1) environment:
 * - Closes the 4 missing B1 walls using the EXACT live B1 shell wall material & UV tiling
 * - Hides all 5 out-of-place blue sci-fi Kenney meshes AND disables their colliders
 * - Animated murky GLSL floodwater + full-perimeter weathered barriers
 * - Minimal, natural doorway lintel stencils only (no floating signs, no tutorial text)
 * - Box3-clamped GLB floor props so zero assets ever intersect walls
 */
export function installBelowGradeSceneV253(game, layout, THREE) {
  if (!game?.world?.root || !layout || !THREE) return null;
  const y0 = layout.y; // -4.3 on B1
  const ceilY = y0 + 3.26;
  const root = new THREE.Group();
  root.name = 'v253_below_grade_scene';
  game.scene.add(root);

  const disposables = { geos: [], mats: [], texs: [] };
  const addedColliders = [];
  const disabledColliders = [];
  const hiddenBlueProps = [];
  const beacons = [];
  const statusLamps = { feeder: [], relayD: [], relayE: [] };
  let disposed = false;

  const trackGeo = g => { disposables.geos.push(g); return g; };
  const trackMat = m => { disposables.mats.push(m); return m; };
  const trackTex = t => { disposables.texs.push(t); return t; };

  // 1. Hide ALL 5 out-of-place blue sci-fi Kenney props AND disable their colliders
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

  // Tune subterranean atmosphere fog for Level 2
  const prevFog = game.scene.fog ? { color: game.scene.fog.color.getHex(), density: game.scene.fog.density } : null;
  if (game.scene.fog) {
    game.scene.fog.color.setHex(0x070a09);
    game.scene.fog.density = Math.max(game.scene.fog.density || 0.03, 0.042);
  }

  // Load local PBR textures (zero external network requests)
  const texLoader = new THREE.TextureLoader();
  const loadTex = (rel, rx = 1, ry = 1) => {
    const url = new URL('../' + rel, import.meta.url).href;
    const t = texLoader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 4;
    return trackTex(t);
  };

  const concreteTex = loadTex(LOCAL_TEX.concrete, 3, 1);
  const floorTex = loadTex(LOCAL_TEX.floor, 4, 4);
  const rustTex = loadTex(LOCAL_TEX.rust, 2, 1);
  const rustPaintTex = loadTex(LOCAL_TEX.rustPaint, 2, 1);
  const shutterTex = loadTex(LOCAL_TEX.shutter, 2, 1);
  const hazardTex = trackTex(makeHazardStripeTex(THREE));

  // Reuse the EXACT material from an existing B1 partition wall so closure walls match pixel-for-pixel
  const shellWallRef = game.mallV70?.group?.getObjectByName('freight_b1_x_16_-116')
    || game.mallV70?.group?.getObjectByName('feeder_room_z_-102_-2');
  const matConcreteFallback = trackMat(new THREE.MeshStandardMaterial({ map: concreteTex, color: 0x6f7470, roughness: 0.96, metalness: 0.02 }));
  const matShellWall = shellWallRef?.material || matConcreteFallback;

  const matWetFloor = trackMat(new THREE.MeshStandardMaterial({ map: floorTex, color: 0x2a312e, roughness: 0.24, metalness: 0.18 }));
  const matPipeRust = trackMat(new THREE.MeshStandardMaterial({ map: rustTex, color: 0x56463a, roughness: 0.74, metalness: 0.46 }));
  const matCastIron = trackMat(new THREE.MeshStandardMaterial({ map: rustPaintTex, color: 0x323634, roughness: 0.78, metalness: 0.45 }));
  const matSteel = trackMat(new THREE.MeshStandardMaterial({ map: shutterTex, color: 0x424744, roughness: 0.68, metalness: 0.46 }));
  const matDarkSteel = trackMat(new THREE.MeshStandardMaterial({ color: 0x1a1d1c, roughness: 0.76, metalness: 0.38 }));
  const matHazard = trackMat(new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.70, metalness: 0.14 }));

  const addBox = (x, y, z, w, h, d, mat, rotY = 0) => {
    const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    m.receiveShadow = true;
    root.add(m);
    return m;
  };

  const addClosureWall = (x, z, w, d) => {
    const h = 3.45;
    const m = new THREE.Mesh(trackGeo(mappedBox(THREE, w, h, d, 3)), matShellWall);
    m.position.set(x, y0 + h / 2, z);
    m.receiveShadow = true;
    root.add(m);
    const col = {
      minX: x - w / 2 - 0.03, maxX: x + w / 2 + 0.03,
      minZ: z - d / 2 - 0.03, maxZ: z + d / 2 + 0.03,
      navBlock: true, physicalBlock: true, disabled: false, owner: m
    };
    game.world.colliders.push(col);
    addedColliders.push(col);
    return m;
  };

  const addPipe = (ax, ay, az, bx, by, bz, r, mat) => {
    const a = new THREE.Vector3(ax, ay, az);
    const b = new THREE.Vector3(bx, by, bz);
    const len = a.distanceTo(b);
    if (len < 0.05) return null;
    const m = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(r, r, len, 10)), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    root.add(m);
    return m;
  };

  const addCeilingLamp = (x, z, color, intensity, range, rotY = 0) => {
    const housing = addBox(x, ceilY - 0.04, z, 1.20, 0.06, 0.26, matDarkSteel, rotY);
    const lensMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: color, emissiveIntensity: 1.3, roughness: 0.35
    }));
    const lens = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.06, 0.02, 0.13)), lensMat);
    lens.position.set(x, ceilY - 0.08, z);
    lens.rotation.y = rotY;
    root.add(lens);
    const light = new THREE.PointLight(color, intensity, range, 2);
    light.position.set(x, ceilY - 0.34, z);
    root.add(light);
    return { housing, lens, light };
  };

  // 2. Close the 4 missing B1 walls using the EXACT matching shell wall material & UV tiling
  addClosureWall(6.0, -112.0, 0.24, 8.0);   // b1_spine NW wall (z: -116..-108)
  addClosureWall(6.0, -78.5, 0.24, 7.0);    // b1_spine SW wall (z: -82..-75)
  addClosureWall(11.0, -75.0, 10.24, 0.24); // b1_spine south cap (x: 6..16)
  addClosureWall(35.0, -95.0, 0.24, 26.0);  // b1_cross + flooded_walk east wall (z: -108..-82)

  // 3. Glossy wet concrete base + murky animated GLSL floodwater across flooded_walk
  const wetBase = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(18.78, 19.80)), matWetFloor);
  wetBase.rotation.x = -Math.PI / 2;
  wetBase.position.set(25.47, y0 + 0.012, -92.02);
  wetBase.receiveShadow = true;
  root.add(wetBase);

  const water = createFloodwaterShader(THREE, y0);
  trackGeo(water.geo);
  trackMat(water.mat);
  root.add(water.mesh);

  // 4. Weathered full-perimeter hazard barriers + subtle amber beacons at both open edges of flooded_walk
  const barrierGroup = new THREE.Group();
  barrierGroup.name = 'v253_flood_barriers';
  root.add(barrierGroup);

  const addBeacon = (x, y, z) => {
    const bMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xd18220, emissive: 0xc25e00, emissiveIntensity: 1.3, roughness: 0.34
    }));
    const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.07, 10, 10)), bMat);
    bulb.position.set(x, y, z);
    barrierGroup.add(bulb);
    beacons.push(bMat);
  };

  for (let z = -101.4; z <= -82.6; z += 4.7) {
    barrierGroup.add(addBox(16.05, y0 + 0.50, z, 0.09, 1.00, 0.09, matDarkSteel));
  }
  barrierGroup.add(addBox(16.05, y0 + 0.84, -92.0, 0.05, 0.16, 19.5, matHazard));
  barrierGroup.add(addBox(16.05, y0 + 0.42, -92.0, 0.04, 0.11, 19.5, matHazard));
  addBeacon(16.05, y0 + 1.08, -96.0);
  addBeacon(16.05, y0 + 1.08, -88.0);

  for (let x = 16.6; x <= 34.4; x += 4.4) {
    barrierGroup.add(addBox(x, y0 + 0.50, -101.95, 0.09, 1.00, 0.09, matDarkSteel));
  }
  barrierGroup.add(addBox(25.47, y0 + 0.84, -101.95, 18.5, 0.16, 0.05, matHazard));
  barrierGroup.add(addBox(25.47, y0 + 0.42, -101.95, 18.5, 0.11, 0.04, matHazard));
  addBeacon(21.5, y0 + 1.08, -101.95);
  addBeacon(29.5, y0 + 1.08, -101.95);

  const northFloodCollider = {
    minX: 15.8, maxX: 34.88, minZ: -102.25, maxZ: -101.65,
    navBlock: true, physicalBlock: true, disabled: false, owner: barrierGroup
  };
  game.world.colliders.push(northFloodCollider);
  addedColliders.push(northFloodCollider);

  // 5. Overhead rusted & cast-iron pipes tucked along corridor wall edges (y0 + 3.12, never crossing lamps/lintels)
  addPipe(6.35, y0 + 3.12, -114.5, 6.35, y0 + 3.12, -75.4, 0.075, matPipeRust);
  addPipe(6.60, y0 + 3.12, -114.5, 6.60, y0 + 3.12, -75.4, 0.050, matCastIron);
  addPipe(-36.4, y0 + 3.12, -107.65, 34.4, y0 + 3.12, -107.65, 0.070, matPipeRust);

  // Vertical wall conduits cleanly rising from each mounted switch/breaker to ceiling
  addPipe(2.0, y0 + 1.71, -101.82, 2.0, ceilY - 0.04, -101.82, 0.032, matCastIron);
  addPipe(-11.0, y0 + 1.55, -101.84, -11.0, ceilY - 0.04, -101.84, 0.030, matCastIron);
  addPipe(-36.84, y0 + 1.55, -95.0, -36.84, ceilY - 0.04, -95.0, 0.030, matCastIron);
  addPipe(-29.0, y0 + 1.71, -68.29, -29.0, ceilY - 0.04, -68.29, 0.032, matCastIron);

  // 6. Moody industrial ceiling lamps placed strictly mid-bay (zero beam/pipe/sign overlap)
  addCeilingLamp(17.2, -113.0, 0xa4b8b0, 9, 11, Math.PI / 2); // Freight arrival
  addCeilingLamp(11.0, -105.0, 0x96aca4, 9, 13, 0);           // Spine / Cross junction
  addCeilingLamp(11.0, -92.0, 0x92a8a1, 8, 12, Math.PI / 2);  // Spine mid (outside Feeder 4)
  addCeilingLamp(2.0, -96.0, 0xd4b67c, 11, 12, 0);            // Feeder 4
  addCeilingLamp(-11.0, -96.0, 0xcab48c, 10, 12, 0);          // Relay E
  addCeilingLamp(-31.0, -95.0, 0xcab48c, 11, 13, Math.PI / 2);// Relay D
  addCeilingLamp(-29.0, -73.0, 0x98b2ad, 11, 14, 0);          // Sump 2
  addCeilingLamp(25.5, -92.0, 0x8ca4a1, 12, 17, 0);           // Flooded walk
  addCeilingLamp(23.5, -75.5, 0xdda250, 12, 11, 0);           // Gavin's point
  addCeilingLamp(32.0, -111.5, 0xb2c0ae, 9, 10, 0);           // North service lift

  // 7. Quiet, natural doorway lintel stencils ONLY (every one backed by a real concrete lintel)
  for (const st of LINTEL_STENCILS) {
    const s = makeWallStencil(THREE, st.text);
    trackTex(s.tex);
    trackMat(s.mat);
    s.mesh.position.set(st.x, y0 + st.yOff, st.z);
    s.mesh.rotation.y = st.ry;
    root.add(s.mesh);
  }

  // 8. Wall-tucked dark cast-iron switchgear cabinets (strictly clear of inner wall faces)
  const addSwitchgear = (x, z, rotY, groupKey) => {
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    g.rotation.y = rotY;
    root.add(g);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.32, 1.98, 0.50)), matSteel);
    body.position.set(0, 0.99, 0);
    g.add(body);
    const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 1.78, 0.04)), matDarkSteel);
    door.position.set(0, 0.99, 0.26);
    g.add(door);
    const lampMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2b0705, emissive: 0xd92818, emissiveIntensity: 0.9 }));
    const lamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.045, 10, 10)), lampMat);
    lamp.position.set(-0.36, 1.56, 0.29);
    g.add(lamp);
    if (statusLamps[groupKey]) statusLamps[groupKey].push(lampMat);
    const col = {
      minX: x - (Math.abs(Math.sin(rotY)) > 0.5 ? 0.30 : 0.70),
      maxX: x + (Math.abs(Math.sin(rotY)) > 0.5 ? 0.30 : 0.70),
      minZ: z - (Math.abs(Math.sin(rotY)) > 0.5 ? 0.70 : 0.30),
      maxZ: z + (Math.abs(Math.sin(rotY)) > 0.5 ? 0.70 : 0.30),
      navBlock: true, physicalBlock: true, disabled: false, owner: g
    };
    game.world.colliders.push(col);
    addedColliders.push(col);
  };

  addSwitchgear(4.1, -101.58, 0, 'feeder');
  addSwitchgear(0.0, -101.58, 0, 'feeder');
  addSwitchgear(-13.4, -101.58, 0, 'relayE');
  addSwitchgear(-8.6, -101.58, 0, 'relayE');
  addSwitchgear(-36.58, -92.5, Math.PI / 2, 'relayD');
  addSwitchgear(-36.58, -97.5, Math.PI / 2, 'relayD');

  // Sump 2 recessed floor grate & dark cast-iron pump drums (clear of z=-68.23 south wall)
  addBox(-29.0, y0 + 0.015, -73.0, 3.2, 0.02, 2.0, matDarkSteel);
  for (let i = -5; i <= 5; i++) {
    addBox(-29.0 + i * 0.26, y0 + 0.03, -73.0, 0.055, 0.01, 1.86, matCastIron);
  }
  for (const px of [-31.6, -26.4]) {
    const base = addBox(px, y0 + 0.14, -69.15, 1.25, 0.28, 1.05, matConcreteFallback);
    const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.36, 1.20, 16)), matCastIron);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(px, y0 + 0.64, -69.15);
    root.add(drum);
    addPipe(px, y0 + 0.94, -69.15, px, ceilY - 0.10, -69.15, 0.075, matPipeRust);
    const col = { minX: px - 0.66, maxX: px + 0.66, minZ: -69.72, maxZ: -68.58, navBlock: true, physicalBlock: true, disabled: false, owner: base };
    game.world.colliders.push(col);
    addedColliders.push(col);
  }

  // Gavin's amber portable work light + tripod stand
  addPipe(24.3, y0, -75.0, 24.3, y0 + 1.25, -75.0, 0.030, matDarkSteel);
  const workBulbMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffe2a3, emissive: 0xffa838, emissiveIntensity: 1.9 }));
  const workBulb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.15, 0.11)), workBulbMat);
  workBulb.position.set(24.3, y0 + 1.32, -75.0);
  workBulb.rotation.y = -0.6;
  root.add(workBulb);

  // 9. Grounded local GLB props clamped strictly inside their owning room bounds via actual Box3
  const gltfLoader = new GLTFLoader();
  const propSpecs = [
    ['boxClosed', 'freight_b1', 24.4, -114.6, 0.12, 0.62],
    ['boxOpen',   'freight_b1', 23.3, -114.5, -0.35, 0.58],
    ['trashbag',  'freight_b1', 24.6, -109.2, 0.4, 0.52],
    ['trashbag',  'sump_pit',  -35.2, -69.8, 1.1, 0.56],
    ['trashbag',  'sump_pit',  -21.6, -69.8, 2.3, 0.54],
    ['rubble',    'gavin_niche', 33.0, -70.5, 0.8, 0.42],
    ['spilledCan','gavin_niche', 18.2, -70.5, 0.6, 0.62],
    ['deskChair', 'gavin_niche', 25.0, -74.5, 2.2, 0.86],
    ['rubble',    'relay_d',    -34.8, -83.8, -0.4, 0.40],
    ['boxClosed', 'feeder_room', -0.8, -83.8, 0.25, 0.58],
    ['trashbag',  'relay_e',    -18.4, -83.8, -0.9, 0.52]
  ];
  Promise.all(propSpecs.map(async ([key, roomId, x, z, ry, targetH]) => {
    try {
      const url = new URL('../' + LOCAL_GLB[key], import.meta.url).href;
      const gltf = await gltfLoader.loadAsync(url);
      if (disposed) return;
      const obj = gltf.scene;
      obj.rotation.y = ry;
      obj.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(obj);
      const sz = new THREE.Vector3();
      b.getSize(sz);
      if (sz.y > 1e-4) obj.scale.multiplyScalar(targetH / sz.y);
      obj.updateMatrixWorld(true);
      const gBox = new THREE.Box3().setFromObject(obj);
      const halfX = (gBox.max.x - gBox.min.x) / 2;
      const halfZ = (gBox.max.z - gBox.min.z) / 2;
      const cxOffset = (gBox.max.x + gBox.min.x) / 2;
      const czOffset = (gBox.max.z + gBox.min.z) / 2;
      const bounds = ROOM_SAFE_BOUNDS[roomId];
      let px = x, pz = z;
      if (bounds) {
        px = Math.min(bounds.maxX - halfX, Math.max(bounds.minX + halfX, px)) - cxOffset;
        pz = Math.min(bounds.maxZ - halfZ, Math.max(bounds.minZ + halfZ, pz)) - czOffset;
      }
      obj.position.set(px, y0 - gBox.min.y, pz);
      root.add(obj);
    } catch (_) {
      // Optional dressing prop: omit cleanly if unavailable
    }
  }));

  let t = 0;
  function update(dt) {
    if (disposed) return;
    t += dt;
    const s = game.ch2V21;
    const drain = s ? (s.drained ? 1 : Math.min(1, Math.max(0, (s.drainElapsed || 0) / 9.0))) : 0;

    water.uniforms.uTime.value = t;
    water.uniforms.uDrain.value = drain;
    water.mesh.position.y = y0 + 0.11 - drain * 0.15;

    const flooded = !s?.drained;
    barrierGroup.visible = flooded;
    northFloodCollider.disabled = !flooded;

    if (flooded) {
      const pulse = 0.5 + 1.2 * Math.pow(0.5 + 0.5 * Math.sin(t * 4.0), 2.0);
      for (const bm of beacons) bm.emissiveIntensity = pulse;
    }

    const setLampGroup = (arr, on) => {
      for (const m of arr) {
        m.emissive.setHex(on ? 0xe89c3a : 0xd92818);
        m.emissiveIntensity = on ? 1.5 : 0.65;
      }
    };
    setLampGroup(statusLamps.feeder, !!s?.feederIsolated);
    setLampGroup(statusLamps.relayD, (game.breakers || 0) >= 1);
    setLampGroup(statusLamps.relayE, (game.breakers || 0) >= 2);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    root.removeFromParent();
    for (const o of hiddenBlueProps) o.visible = true;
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

  window.__PINEWOOD_CH2_V253__ = { version: 255, animatedWater: true, wallStencils: true, fullPerimeterBarriers: true, enclosureWalls: true, bluePropsHidden: hiddenBlueProps.length, blueCollidersDisabled: disabledColliders.length };
  return { root, update, dispose };
}
