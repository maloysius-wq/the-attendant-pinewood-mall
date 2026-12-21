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
    ctx.fillStyle = '#7d6326';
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
    for (let i = 0; i < 65; i++) {
      ctx.fillRect((i * 73) % c.width, (i * 29) % c.height, 18, 5);
    }
  }, 512, 128);
}

/**
 * Painted/stenciled lettering directly on the concrete wall — transparent background,
 * distressed weathered paint, no modern sign box or border.
 */
function makeWallStencil(THREE, lines, opts = {}) {
  const w = opts.w ?? 2.2;
  const h = opts.h ?? 0.65;
  const color = opts.color ?? 'rgba(206, 198, 174, 0.78)';
  const subColor = opts.subColor ?? 'rgba(186, 152, 86, 0.72)';
  const tex = makeCanvasTex(THREE, (ctx, c) => {
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.textAlign = opts.align ?? 'center';
    ctx.textBaseline = 'middle';
    const x = opts.align === 'left' ? 28 : c.width / 2;
    const step = c.height / (lines.length + 0.6);
    lines.forEach((line, i) => {
      const y = step * (i + 0.8);
      const isMain = i === 0;
      ctx.fillStyle = isMain ? color : subColor;
      ctx.font = isMain
        ? `700 ${opts.mainPx ?? 56}px "Courier New", Consolas, monospace`
        : `700 ${opts.subPx ?? 32}px "Courier New", Consolas, monospace`;
      ctx.fillText(line, x, y);
    });
    // Subtle weathering scratches across the stencil paint
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    for (let i = 0; i < 90; i++) {
      ctx.fillRect((i * 97) % c.width, (i * 43) % c.height, 8 + (i % 14), 3);
    }
    ctx.globalCompositeOperation = 'source-over';
  }, opts.cw ?? 768, opts.ch ?? 256);

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    side: THREE.FrontSide
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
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
        // Murky dark basement drainage water (dark olive/charcoal, not bright blue)
        vec3 deepCol = vec3(0.024, 0.036, 0.034);
        vec3 midCol  = vec3(0.052, 0.072, 0.066);
        vec3 sheenCol = vec3(0.16, 0.19, 0.17);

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
        float spec = l1 * (0.24 + c * 0.38);

        vec3 col = mix(base, sheenCol, fresnel * 0.52) + vec3(0.22, 0.25, 0.22) * spec * 0.32;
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
 * Mounts the V254 real-coordinate Below Grade (Level 2 / B1) environment:
 * - Closes the 4 missing B1 concrete enclosure walls
 * - Hides the 3 out-of-place blue sci-fi machine-window.glb props
 * - Animated murky dark GLSL floodwater + full-perimeter weathered barriers
 * - Distressed spray-stenciled wall lettering (no boxed modern signs)
 * - Gritty dark cast-iron/rust pipes & beams spaced cleanly with zero intersections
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
  const beacons = [];
  const statusLamps = { feeder: [], relayD: [], relayE: [] };
  const hiddenBlueProps = [];
  let disposed = false;

  const trackGeo = g => { disposables.geos.push(g); return g; };
  const trackMat = m => { disposables.mats.push(m); return m; };
  const trackTex = t => { disposables.texs.push(t); return t; };

  // Hide the 3 out-of-place blue sci-fi machine-window.glb fixtures in B1
  const BLUE_PROP_IDS = new Set(['relay_d_equipment', 'relay_e_equipment', 'feeder_equipment']);
  game.mallV70?.group?.traverse?.(o => {
    if (BLUE_PROP_IDS.has(o.name) || (o.name && /relay_d_equipment|relay_e_equipment|feeder_equipment/.test(o.name))) {
      if (o.visible) {
        o.visible = false;
        hiddenBlueProps.push(o);
      }
    }
  });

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

  const matConcrete = trackMat(new THREE.MeshStandardMaterial({ map: concreteTex, color: 0x6f7470, roughness: 0.96, metalness: 0.02 }));
  const matWetFloor = trackMat(new THREE.MeshStandardMaterial({ map: floorTex, color: 0x2a312e, roughness: 0.24, metalness: 0.18 }));
  const matPipeRust = trackMat(new THREE.MeshStandardMaterial({ map: rustTex, color: 0x5c4a3e, roughness: 0.72, metalness: 0.48 }));
  const matCastIron = trackMat(new THREE.MeshStandardMaterial({ map: rustPaintTex, color: 0x353937, roughness: 0.76, metalness: 0.46 }));
  const matSteel = trackMat(new THREE.MeshStandardMaterial({ map: shutterTex, color: 0x454a47, roughness: 0.66, metalness: 0.48 }));
  const matDarkSteel = trackMat(new THREE.MeshStandardMaterial({ color: 0x1a1d1c, roughness: 0.74, metalness: 0.40 }));
  const matHazard = trackMat(new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.68, metalness: 0.16 }));

  const addBox = (x, y, z, w, h, d, mat, rotY = 0) => {
    const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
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
    if (len < 0.05) return null;
    const m = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(r, r, len, 10)), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    root.add(m);
    return m;
  };

  const addCeilingLamp = (x, z, color, intensity, range, rotY = 0) => {
    const housing = addBox(x, ceilY - 0.05, z, 1.25, 0.07, 0.28, matDarkSteel, rotY);
    const lensMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: color, emissiveIntensity: 1.35, roughness: 0.35
    }));
    const lens = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.10, 0.025, 0.14)), lensMat);
    lens.position.set(x, ceilY - 0.095, z);
    lens.rotation.y = rotY;
    root.add(lens);
    const light = new THREE.PointLight(color, intensity, range, 2);
    light.position.set(x, ceilY - 0.35, z);
    root.add(light);
    return { housing, lens, light };
  };

  // 1. Close the 4 missing B1 concrete enclosure walls so no void is visible anywhere
  //    (matches physical-shell-v67 partition thickness 0.24m and height 3.45m)
  addBox(6.0, y0 + 1.725, -112.0, 0.24, 3.45, 8.0, matConcrete);  // b1_spine NW wall (z: -116..-108)
  addBox(6.0, y0 + 1.725, -78.5, 0.24, 3.45, 7.0, matConcrete);   // b1_spine SW wall (z: -82..-75)
  addBox(11.0, y0 + 1.725, -75.0, 10.24, 3.45, 0.24, matConcrete);// b1_spine south cap (x: 6..16)
  addBox(35.0, y0 + 1.725, -95.0, 0.24, 3.45, 26.0, matConcrete); // b1_cross + flooded_walk east wall (z: -108..-82)

  // 2. Glossy wet concrete base + murky animated GLSL floodwater across flooded_walk
  const wetBase = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(18.78, 19.80)), matWetFloor);
  wetBase.rotation.x = -Math.PI / 2;
  wetBase.position.set(25.47, y0 + 0.012, -92.02);
  wetBase.receiveShadow = true;
  root.add(wetBase);

  const water = createFloodwaterShader(THREE, y0);
  trackGeo(water.geo);
  trackMat(water.mat);
  root.add(water.mesh);

  // 3. Weathered full-perimeter hazard barriers + subtle amber beacons at both open edges of flooded_walk
  const barrierGroup = new THREE.Group();
  barrierGroup.name = 'v253_flood_barriers';
  root.add(barrierGroup);

  const addBeacon = (x, y, z) => {
    const bMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xd98a24, emissive: 0xcc6600, emissiveIntensity: 1.4, roughness: 0.32
    }));
    const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 10, 10)), bMat);
    bulb.position.set(x, y, z);
    barrierGroup.add(bulb);
    beacons.push(bMat);
  };

  for (let z = -101.4; z <= -82.6; z += 4.7) {
    barrierGroup.add(addBox(16.05, y0 + 0.52, z, 0.09, 1.04, 0.09, matDarkSteel));
  }
  barrierGroup.add(addBox(16.05, y0 + 0.86, -92.0, 0.05, 0.18, 19.5, matHazard));
  barrierGroup.add(addBox(16.05, y0 + 0.42, -92.0, 0.04, 0.12, 19.5, matHazard));
  addBeacon(16.05, y0 + 1.12, -96.0);
  addBeacon(16.05, y0 + 1.12, -88.0);

  for (let x = 16.6; x <= 34.4; x += 4.4) {
    barrierGroup.add(addBox(x, y0 + 0.52, -101.95, 0.09, 1.04, 0.09, matDarkSteel));
  }
  barrierGroup.add(addBox(25.47, y0 + 0.86, -101.95, 18.5, 0.18, 0.05, matHazard));
  barrierGroup.add(addBox(25.47, y0 + 0.42, -101.95, 18.5, 0.12, 0.04, matHazard));
  addBeacon(21.5, y0 + 1.12, -101.95);
  addBeacon(29.5, y0 + 1.12, -101.95);

  const northFloodCollider = {
    minX: 15.8, maxX: 34.9, minZ: -102.25, maxZ: -101.65,
    navBlock: true, physicalBlock: true, disabled: false, owner: barrierGroup
  };
  game.world.colliders.push(northFloodCollider);
  addedColliders.push(northFloodCollider);

  // 4. Concrete ceiling cross-beams cleanly spaced BETWEEN lamps (zero intersections!)
  for (const z of [-113, -101, -89, -77]) {
    addBox(11.0, ceilY - 0.10, z, 9.6, 0.20, 0.28, matConcrete);
  }
  for (const x of [-32, -16, 0, 22]) {
    addBox(x, ceilY - 0.10, -105.0, 0.28, 0.20, 5.6, matConcrete);
  }

  // 5. Overhead rusted & cast-iron pipes cleanly at y0 + 2.95 (above doorway lintel stencils, below ceiling beams)
  addPipe(7.1, y0 + 2.95, -114.0, 7.1, y0 + 2.95, -75.4, 0.08, matPipeRust);
  addPipe(7.4, y0 + 2.95, -114.0, 7.4, y0 + 2.95, -75.4, 0.055, matCastIron);
  addPipe(-36.4, y0 + 2.95, -103.0, 34.4, y0 + 2.95, -103.0, 0.075, matPipeRust);
  // Vertical conduits from each mounted control box straight up to ceiling
  addPipe(2.0, y0 + 1.71, -101.82, 2.0, ceilY - 0.05, -101.82, 0.032, matCastIron);
  addPipe(-11.0, y0 + 1.55, -101.84, -11.0, ceilY - 0.05, -101.84, 0.03, matCastIron);
  addPipe(-36.84, y0 + 1.55, -95.0, -36.84, ceilY - 0.05, -95.0, 0.03, matCastIron);
  addPipe(-29.0, y0 + 1.71, -68.29, -29.0, ceilY - 0.05, -68.29, 0.032, matCastIron);

  // 6. Moody industrial ceiling lamps placed strictly mid-bay (never touching beams or signs)
  addCeilingLamp(17.2, -113.0, 0xa8bcb4, 9, 11, Math.PI / 2); // Freight arrival
  addCeilingLamp(11.0, -107.0, 0x9ab0a8, 9, 13, 0);           // Spine / Cross junction
  addCeilingLamp(11.0, -95.0, 0x94aaa3, 8, 12, Math.PI / 2);  // Spine mid
  addCeilingLamp(2.0, -96.0, 0xd4b67c, 11, 12, 0);            // Feeder 4 (warm pull)
  addCeilingLamp(-11.0, -96.0, 0xcab48c, 10, 12, 0);          // Relay E
  addCeilingLamp(-31.0, -95.0, 0xcab48c, 11, 13, Math.PI / 2);// Relay D
  addCeilingLamp(-29.0, -73.0, 0x9ab5b0, 11, 14, 0);          // Sump 2
  addCeilingLamp(25.5, -92.0, 0x8ea6a3, 12, 17, 0);           // Flooded walk
  addCeilingLamp(23.5, -75.5, 0xe0a552, 12, 11, 0);           // Gavin's point
  addCeilingLamp(32.0, -111.5, 0xb6c4b2, 9, 10, 0);           // North service lift

  // 7. Distressed painted wall stencils (no boxes, no borders, 1cm off real inner concrete wall faces)
  const addStencil = (x, y, z, ry, lines, opts = {}) => {
    const s = makeWallStencil(THREE, lines, opts);
    trackTex(s.tex);
    trackMat(s.mat);
    s.mesh.position.set(x, y, z);
    s.mesh.rotation.y = ry;
    root.add(s.mesh);
  };

  // Straight ahead on the real NW concrete wall as you exit the freight elevator
  addStencil(6.14, y0 + 1.75, -111.5, Math.PI / 2, [
    'B1 UTILITY - RESTORE ORDER',
    '1. ISOLATE FEEDER 4 (WEST OFF SPINE)',
    '2. RELAY D -> 3. SUMP 2 (DRAIN) -> 4. RELAY E'
  ], { w: 3.4, h: 1.05, mainPx: 42, subPx: 26, cw: 1024, ch: 320, align: 'left' });

  // Clean lintel stencils (y0 + 2.68 sits centered on the y0+2.50..y0+3.26 concrete doorway lintel)
  addStencil(6.14, y0 + 2.68, -92.0, Math.PI / 2, ['FEEDER 4'], { w: 1.8, h: 0.42, mainPx: 62 });
  addStencil(-1.86, y0 + 2.68, -92.0, Math.PI / 2, ['RELAY E'], { w: 1.8, h: 0.42, mainPx: 62 });
  addStencil(-19.86, y0 + 2.68, -92.0, Math.PI / 2, ['RELAY D'], { w: 1.8, h: 0.42, mainPx: 62 });
  addStencil(-28.5, y0 + 2.68, -102.14, Math.PI, ['SWITCHGEAR / SUMP'], { w: 2.2, h: 0.42, mainPx: 48 });
  addStencil(-28.5, y0 + 2.68, -81.86, 0, ['SUMP 2'], { w: 1.8, h: 0.42, mainPx: 62 });
  addStencil(25.5, y0 + 2.68, -81.86, 0, ['EAST SERVICE POINT'], { w: 2.2, h: 0.42, mainPx: 48 });
  addStencil(30.5, y0 + 2.68, -107.86, 0, ['NORTH SERVICE LIFT'], { w: 2.2, h: 0.42, mainPx: 48 });
  addStencil(11.0, y0 + 2.05, -108.14, Math.PI, ['<-- SWITCHGEAR   |   LIFT -->'], { w: 3.0, h: 0.45, mainPx: 44 });

  // 8. Wall-tucked dark cast-iron switchgear cabinets (matching exact wall faces)
  const addSwitchgear = (x, z, rotY, groupKey) => {
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    g.rotation.y = rotY;
    root.add(g);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.35, 2.0, 0.52)), matSteel);
    body.position.set(0, 1.0, 0);
    g.add(body);
    const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.20, 1.80, 0.04)), matDarkSteel);
    door.position.set(0, 1.0, 0.27);
    g.add(door);
    const lampMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2b0705, emissive: 0xd92818, emissiveIntensity: 0.9 }));
    const lamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 10, 10)), lampMat);
    lamp.position.set(-0.38, 1.58, 0.30);
    g.add(lamp);
    if (statusLamps[groupKey]) statusLamps[groupKey].push(lampMat);
    const col = {
      minX: x - (Math.abs(Math.sin(rotY)) > 0.5 ? 0.32 : 0.72),
      maxX: x + (Math.abs(Math.sin(rotY)) > 0.5 ? 0.32 : 0.72),
      minZ: z - (Math.abs(Math.sin(rotY)) > 0.5 ? 0.72 : 0.32),
      maxZ: z + (Math.abs(Math.sin(rotY)) > 0.5 ? 0.72 : 0.32),
      navBlock: true, physicalBlock: true, disabled: false, owner: g
    };
    game.world.colliders.push(col);
    addedColliders.push(col);
  };

  addSwitchgear(4.1, -101.60, 0, 'feeder');
  addSwitchgear(0.0, -101.60, 0, 'feeder');
  addSwitchgear(-13.4, -101.60, 0, 'relayE');
  addSwitchgear(-8.6, -101.60, 0, 'relayE');
  addSwitchgear(-36.60, -92.5, Math.PI / 2, 'relayD');
  addSwitchgear(-36.60, -97.5, Math.PI / 2, 'relayD');

  // Sump 2 recessed floor grate & dark cast-iron/rust pump drums (zero blue!)
  addBox(-29.0, y0 + 0.015, -72.8, 3.4, 0.02, 2.2, matDarkSteel);
  for (let i = -6; i <= 6; i++) {
    addBox(-29.0 + i * 0.24, y0 + 0.03, -72.8, 0.055, 0.01, 2.05, matCastIron);
  }
  for (const px of [-31.6, -26.4]) {
    const base = addBox(px, y0 + 0.14, -69.1, 1.3, 0.28, 1.1, matConcrete);
    const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.38, 1.25, 16)), matCastIron);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(px, y0 + 0.66, -69.1);
    root.add(drum);
    addPipe(px, y0 + 0.98, -69.1, px, ceilY - 0.12, -69.1, 0.08, matPipeRust);
    const col = { minX: px - 0.68, maxX: px + 0.68, minZ: -69.68, maxZ: -68.52, navBlock: true, physicalBlock: true, disabled: false, owner: base };
    game.world.colliders.push(col);
    addedColliders.push(col);
  }

  // Gavin's amber portable work light + tripod stand
  addPipe(24.3, y0, -75.0, 24.3, y0 + 1.25, -75.0, 0.032, matDarkSteel);
  const workBulbMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffe2a3, emissive: 0xffa838, emissiveIntensity: 2.0 }));
  const workBulb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.16, 0.12)), workBulbMat);
  workBulb.position.set(24.3, y0 + 1.32, -75.0);
  workBulb.rotation.y = -0.6;
  root.add(workBulb);

  // 9. Grounded local GLB props tucked cleanly into room corners
  const gltfLoader = new GLTFLoader();
  const propSpecs = [
    ['boxClosed', 24.8, -115.0, 0.12, 0.65],
    ['boxOpen', 23.9, -114.8, -0.35, 0.62],
    ['trashbag', 25.0, -108.9, 0.4, 0.55],
    ['trashbag', -35.6, -69.2, 1.1, 0.60],
    ['trashbag', -21.2, -69.2, 2.3, 0.58],
    ['rubble', 33.4, -70.0, 0.8, 0.45],
    ['rubble', -35.5, -83.2, -0.4, 0.42],
    ['spilledCan', 18.2, -70.2, 0.6, 0.65],
    ['deskChair', 25.2, -74.3, 2.2, 0.88],
    ['boxClosed', 34.0, -108.8, 0.05, 0.65],
    ['boxClosed', -1.0, -83.2, 0.25, 0.62],
    ['trashbag', -18.8, -83.1, -0.9, 0.56]
  ];
  Promise.all(propSpecs.map(async ([key, x, z, ry, targetH]) => {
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
      obj.position.set(x, y0 - gBox.min.y, z);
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
      const pulse = 0.5 + 1.3 * Math.pow(0.5 + 0.5 * Math.sin(t * 4.0), 2.0);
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
    for (const c of addedColliders) {
      const idx = game.world?.colliders?.indexOf(c) ?? -1;
      if (idx >= 0) game.world.colliders.splice(idx, 1);
    }
    disposables.geos.forEach(g => g.dispose?.());
    disposables.mats.forEach(m => m.dispose?.());
    disposables.texs.forEach(tx => tx.dispose?.());
    if (prevFog && game.scene?.fog) {
      game.scene.fog.color.setHex(prevFog.color);
      game.scene.fog.density = prevFog.density;
    }
  }

  window.__PINEWOOD_CH2_V253__ = { version: 254, animatedWater: true, wallStencils: true, fullPerimeterBarriers: true, enclosureWalls: true };
  return { root, update, dispose };
}
