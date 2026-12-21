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
    ctx.fillStyle = '#c4982b';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#181a18';
    for (let px = -64; px < c.width + 64; px += 64) {
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px + 30, 0);
      ctx.lineTo(px - 12, c.height);
      ctx.lineTo(px - 42, c.height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let i = 0; i < 40; i++) {
      ctx.fillRect((i * 73) % c.width, (i * 29) % c.height, 14, 4);
    }
  }, 512, 128);
}

function makeSignMesh(THREE, title, sub, opts = {}) {
  const w = opts.w ?? 1.9;
  const h = opts.h ?? 0.85;
  const accent = opts.accent ?? '#cfa23a';
  const bg = opts.bg ?? '#181e1d';
  const tex = makeCanvasTex(THREE, (ctx, c) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
    // Subtle grime streaks
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 24; x < c.width - 24; x += 48) {
      ctx.fillRect(x, 12, 10, (x * 13) % 45 + 15);
    }
    ctx.fillStyle = '#e6e1cf';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${opts.titleSize ?? 48}px Arial, sans-serif`;
    ctx.fillText(title, c.width / 2, sub ? c.height * 0.40 : c.height * 0.50);
    if (sub) {
      ctx.fillStyle = accent;
      ctx.font = `700 ${opts.subSize ?? 28}px Arial, sans-serif`;
      ctx.fillText(sub, c.width / 2, c.height * 0.72);
    }
  }, 768, 320);

  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, h + 0.08, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x161918, roughness: 0.78, metalness: 0.35 })
  );
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide })
  );
  face.position.z = 0.028;
  const g = new THREE.Group();
  g.add(backing, face);
  return { group: g, tex };
}

function makeShiftMapBoard(THREE) {
  const tex = makeCanvasTex(THREE, (ctx, c) => {
    ctx.fillStyle = '#141b1a';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#c89e3c';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, c.width - 24, c.height - 24);

    // Header bar
    ctx.fillStyle = '#c89e3c';
    ctx.fillRect(22, 22, c.width - 44, 68);
    ctx.fillStyle = '#111514';
    ctx.font = '900 38px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('B1 UTILITY LEVEL  -  SHIFT PROCEDURE', c.width / 2, 56);

    // Mini floor-plan diagram (left side)
    const mapX = 48, mapY = 122, mapW = 390, mapH = 350;
    ctx.fillStyle = '#0d1312';
    ctx.fillRect(mapX, mapY, mapW, mapH);
    ctx.strokeStyle = '#3b4d49';
    ctx.lineWidth = 3;
    ctx.strokeRect(mapX, mapY, mapW, mapH);

    const drawRoom = (x, y, w, h, fill, label, sub = '') => {
      ctx.fillStyle = fill;
      ctx.fillRect(mapX + x, mapY + y, w, h);
      ctx.strokeStyle = '#738d86';
      ctx.lineWidth = 2;
      ctx.strokeRect(mapX + x, mapY + y, w, h);
      ctx.fillStyle = '#e8e5d8';
      ctx.font = '700 13px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, mapX + x + w / 2, mapY + y + h / 2 - (sub ? 7 : 0));
      if (sub) {
        ctx.fillStyle = '#cfa23a';
        ctx.font = '700 11px Arial, sans-serif';
        ctx.fillText(sub, mapX + x + w / 2, mapY + y + h / 2 + 10);
      }
    };

    // North top: freight_b1 + b1_stair
    drawRoom(255, 22, 58, 46, '#273634', 'FREIGHT', 'YOU');
    drawRoom(318, 22, 52, 46, '#3a2b1d', 'LIFT', 'EXIT');
    // Cross corridor
    drawRoom(20, 68, 350, 34, '#24302e', 'CROSS-CORRIDOR');
    // South rooms
    drawRoom(20, 102, 84, 108, '#362d1f', 'RELAY D', 'STEP 2');
    drawRoom(104, 102, 86, 108, '#362d1f', 'RELAY E', 'STEP 4');
    drawRoom(190, 102, 46, 108, '#3e291c', 'FDR 4', 'STEP 1');
    drawRoom(236, 102, 34, 218, '#24302e', 'SPINE');
    drawRoom(270, 102, 100, 108, '#1a3842', 'FLOODED', 'DRAIN');
    drawRoom(20, 210, 84, 110, '#1f3638', 'SUMP 2', 'STEP 3');
    drawRoom(270, 210, 100, 110, '#3d2420', 'GAVIN', 'KEYCARD');

    // Step list (right side)
    ctx.textAlign = 'left';
    const steps = [
      ['1. ISOLATE FEEDER 4', 'Feeder Room (center-west, off spine)'],
      ['2. RESTORE RELAY D', 'Far-west Switch Room (yellow conduit)'],
      ['3. START SUMP 2 PUMP', 'SW Pump Room (south of Relay D)'],
      ['4. RESTORE RELAY E', 'Mid-west Switch Room (second relay)'],
      ['5. CROSS EAST WALK', 'Wait 9s drain -> Gavin -> Keycard'],
      ['6. NORTH SERVICE LIFT', 'Unlock NE lift to Pinewood Security']
    ];
    let sy = 148;
    for (const [h, d] of steps) {
      ctx.fillStyle = '#e6c263';
      ctx.font = '900 24px Arial, sans-serif';
      ctx.fillText(h, 468, sy);
      ctx.fillStyle = '#c8cfc9';
      ctx.font = '600 18px Arial, sans-serif';
      ctx.fillText(d, 488, sy + 26);
      sy += 56;
    }
  }, 1024, 512);

  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(3.48, 1.78, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x161b1a, roughness: 0.72, metalness: 0.35 })
  );
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(3.34, 1.66),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide })
  );
  face.position.z = 0.044;
  const g = new THREE.Group();
  g.add(backing, face);
  return { group: g, tex };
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
        float w1 = sin(p.x * 1.15 + uTime * 1.35) * 0.008;
        float w2 = cos(p.y * 1.45 - uTime * 1.10) * 0.007;
        float w3 = sin((p.x + p.y) * 0.85 + uTime * 1.85) * 0.005;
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
        vec2 p1 = uv * 0.72 + vec2(t * 0.09, -t * 0.07);
        vec2 p2 = uv * 1.18 + vec2(-t * 0.11, t * 0.08);
        float c1 = sin(p1.x * 6.2831 + sin(p1.y * 4.5 + t * 0.8));
        float c2 = cos(p2.y * 6.2831 + cos(p2.x * 5.0 - t * 0.6));
        return clamp((c1 * c2) * 0.5 + 0.5, 0.0, 1.0);
      }

      void main() {
        float c = causticPattern(vWorldXZ, uTime);
        float ripple = clamp(vWave * 30.0 + 0.5, 0.0, 1.0);
        vec3 deepCol = vec3(0.035, 0.085, 0.095);
        vec3 midCol  = vec3(0.075, 0.165, 0.178);
        vec3 sheenCol = vec3(0.24, 0.37, 0.39);

        // Edge darkening near room perimeter for believable depth
        float ex = min(abs(vWorldXZ.x - 16.08), abs(34.92 - vWorldXZ.x));
        float ez = min(abs(vWorldXZ.y - (-101.92)), abs((-82.08) - vWorldXZ.y));
        float edge = clamp(min(ex, ez) / 1.8, 0.0, 1.0);

        vec3 base = mix(deepCol * 0.65, mix(deepCol, midCol, c * 0.65 + ripple * 0.35), edge);

        // Fresnel grazing reflection
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 N = normalize(vec3(
          sin(vWorldXZ.x * 1.9 + uTime * 1.5) * 0.045,
          1.0,
          cos(vWorldXZ.y * 2.1 - uTime * 1.2) * 0.045
        ));
        float fresnel = pow(max(0.0, 1.0 - max(0.0, dot(N, V))), 3.0);

        // Overhead bulkhead specular pools inside flooded_walk
        float l1 = exp(-dot(vWorldXZ - vec2(22.0, -92.0), vWorldXZ - vec2(22.0, -92.0)) / 22.0);
        float l2 = exp(-dot(vWorldXZ - vec2(29.0, -92.0), vWorldXZ - vec2(29.0, -92.0)) / 22.0);
        float spec = (l1 + l2) * (0.28 + c * 0.45);

        vec3 col = mix(base, sheenCol, fresnel * 0.58) + vec3(0.32, 0.46, 0.47) * spec * 0.38;
        float alpha = mix(0.84, 0.0, smoothstep(0.55, 1.0, uDrain));
        gl_FragColor = vec4(col, alpha);
      }
    `
  });

  const geo = new THREE.PlaneGeometry(18.84, 19.84, 48, 48);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(25.5, yFloor + 0.12, -92.0);
  mesh.name = 'v253_animated_floodwater';
  mesh.renderOrder = 2;
  return { mesh, mat, geo, uniforms };
}

/**
 * Mounts the V253 real-coordinate Below Grade (Level 2 / B1) environment:
 * animated GLSL floodwater, full-perimeter hazard barriers + strobe beacons,
 * exposed pipes/conduits, ceiling cross-beams, caged lights, shift map board,
 * junction signage, Sump 2 machinery, switchgear cabinets, Gavin's work area,
 * and grounded local GLB props.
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
  const statusLamps = { feeder: [], relayD: [], relayE: [], sump: [] };
  let disposed = false;

  const trackGeo = g => { disposables.geos.push(g); return g; };
  const trackMat = m => { disposables.mats.push(m); return m; };
  const trackTex = t => { disposables.texs.push(t); return t; };

  // Tune subterranean atmosphere fog for Level 2
  const prevFog = game.scene.fog ? { color: game.scene.fog.color.getHex(), density: game.scene.fog.density } : null;
  if (game.scene.fog) {
    game.scene.fog.color.setHex(0x080c0b);
    game.scene.fog.density = Math.max(game.scene.fog.density || 0.03, 0.039);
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

  const concreteTex = loadTex(LOCAL_TEX.concrete, 2, 1);
  const floorTex = loadTex(LOCAL_TEX.floor, 4, 4);
  const rustTex = loadTex(LOCAL_TEX.rust, 2, 1);
  const rustPaintTex = loadTex(LOCAL_TEX.rustPaint, 2, 1);
  const shutterTex = loadTex(LOCAL_TEX.shutter, 2, 1);
  const hazardTex = trackTex(makeHazardStripeTex(THREE));

  const matConcrete = trackMat(new THREE.MeshStandardMaterial({ map: concreteTex, color: 0x8e9692, roughness: 0.94, metalness: 0.04 }));
  const matWetFloor = trackMat(new THREE.MeshStandardMaterial({ map: floorTex, color: 0x3b4847, roughness: 0.22, metalness: 0.24 }));
  const matPipeRust = trackMat(new THREE.MeshStandardMaterial({ map: rustTex, color: 0x8d7262, roughness: 0.62, metalness: 0.55 }));
  const matPipeBlue = trackMat(new THREE.MeshStandardMaterial({ map: rustPaintTex, color: 0x4b7485, roughness: 0.52, metalness: 0.45 }));
  const matConduitYellow = trackMat(new THREE.MeshStandardMaterial({ color: 0xc29832, roughness: 0.48, metalness: 0.42 }));
  const matSteel = trackMat(new THREE.MeshStandardMaterial({ map: shutterTex, color: 0x5c6361, roughness: 0.58, metalness: 0.52 }));
  const matDarkSteel = trackMat(new THREE.MeshStandardMaterial({ color: 0x1c2020, roughness: 0.68, metalness: 0.45 }));
  const matWaterline = trackMat(new THREE.MeshStandardMaterial({ color: 0x162223, roughness: 0.35, metalness: 0.15, transparent: true, opacity: 0.72 }));
  const matHazard = trackMat(new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.58, metalness: 0.18 }));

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
    const housing = addBox(x, ceilY - 0.06, z, 1.35, 0.08, 0.34, matDarkSteel, rotY);
    const lensMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: color, emissiveIntensity: 1.55, roughness: 0.3
    }));
    const lens = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.03, 0.18)), lensMat);
    lens.position.set(x, ceilY - 0.11, z);
    lens.rotation.y = rotY;
    root.add(lens);
    const light = new THREE.PointLight(color, intensity, range, 2);
    light.position.set(x, ceilY - 0.35, z);
    root.add(light);
    return { housing, lens, light };
  };

  // 1. Wet glossy floor + animated GLSL floodwater across flooded_walk (x: 16..35, z: -102..-82)
  const wetBase = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(18.92, 19.92)), matWetFloor);
  wetBase.rotation.x = -Math.PI / 2;
  wetBase.position.set(25.5, y0 + 0.014, -92.0);
  wetBase.receiveShadow = true;
  root.add(wetBase);

  const water = createFloodwaterShader(THREE, y0);
  trackGeo(water.geo);
  trackMat(water.mat);
  root.add(water.mesh);

  // Damp waterline stain bands around flooded_walk and sump_pit perimeter walls
  addBox(34.92, y0 + 0.24, -92.0, 0.04, 0.48, 19.8, matWaterline);
  addBox(20.1, y0 + 0.24, -82.08, 8.1, 0.48, 0.04, matWaterline);
  addBox(30.9, y0 + 0.24, -82.08, 8.1, 0.48, 0.04, matWaterline);
  addBox(-36.92, y0 + 0.22, -75.0, 0.04, 0.44, 13.8, matWaterline);
  addBox(-20.08, y0 + 0.22, -75.0, 0.04, 0.44, 13.8, matWaterline);
  addBox(-28.5, y0 + 0.22, -68.08, 16.8, 0.44, 0.04, matWaterline);

  // 2. Full-perimeter hazard barriers + flashing amber beacons at BOTH flooded_walk open edges
  const barrierGroup = new THREE.Group();
  barrierGroup.name = 'v253_flood_barriers';
  root.add(barrierGroup);

  const addBeacon = (x, y, z) => {
    const bMat = trackMat(new THREE.MeshStandardMaterial({
      color: 0xffaa22, emissive: 0xff7700, emissiveIntensity: 1.8, roughness: 0.25
    }));
    const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 10, 10)), bMat);
    bulb.position.set(x, y, z);
    barrierGroup.add(bulb);
    beacons.push(bMat);
  };

  // West edge along x = 16.05 (z: -101.8..-82.2)
  for (let z = -101.5; z <= -82.5; z += 3.8) {
    const post = addBox(16.05, y0 + 0.56, z, 0.10, 1.12, 0.10, matDarkSteel);
    barrierGroup.add(post);
  }
  const railW1 = addBox(16.05, y0 + 0.92, -92.0, 0.06, 0.22, 19.6, matHazard);
  const railW2 = addBox(16.05, y0 + 0.46, -92.0, 0.05, 0.14, 19.6, matHazard);
  barrierGroup.add(railW1, railW2);
  addBeacon(16.05, y0 + 1.20, -96.0);
  addBeacon(16.05, y0 + 1.20, -88.0);

  // North edge along z = -101.95 (x: 16.2..34.8)
  for (let x = 16.5; x <= 34.5; x += 3.6) {
    const post = addBox(x, y0 + 0.56, -101.95, 0.10, 1.12, 0.10, matDarkSteel);
    barrierGroup.add(post);
  }
  const railN1 = addBox(25.5, y0 + 0.92, -101.95, 18.6, 0.22, 0.06, matHazard);
  const railN2 = addBox(25.5, y0 + 0.46, -101.95, 18.6, 0.14, 0.05, matHazard);
  barrierGroup.add(railN1, railN2);
  addBeacon(21.5, y0 + 1.20, -101.95);
  addBeacon(29.5, y0 + 1.20, -101.95);

  // North-edge collider matching the floodBlocker drain behavior
  const northFloodCollider = {
    minX: 15.8, maxX: 35.0, minZ: -102.25, maxZ: -101.65,
    navBlock: true, physicalBlock: true, disabled: false, owner: barrierGroup
  };
  game.world.colliders.push(northFloodCollider);
  addedColliders.push(northFloodCollider);

  // Warning signs mounted right on the flood barriers
  const fwSignW = makeSignMesh(THREE, 'FLOODED EAST WALK', 'START SUMP 2 IN SW PUMP ROOM', { w: 2.6, h: 0.95, accent: '#e0a52b', titleSize: 44, subSize: 25 });
  trackTex(fwSignW.tex);
  fwSignW.group.position.set(15.96, y0 + 1.56, -92.0);
  fwSignW.group.rotation.y = -Math.PI / 2;
  barrierGroup.add(fwSignW.group);

  const fwSignN = makeSignMesh(THREE, 'FLOODED AREA - DRAIN FIRST', 'USE SUMP 2 (SW PUMP ROOM)', { w: 2.6, h: 0.95, accent: '#e0a52b', titleSize: 40, subSize: 25 });
  trackTex(fwSignN.tex);
  fwSignN.group.position.set(25.5, y0 + 1.56, -102.04);
  fwSignN.group.rotation.y = Math.PI;
  barrierGroup.add(fwSignN.group);

  // 3. Concrete ceiling cross-beams along b1_spine and b1_cross
  for (let z = -112; z <= -78; z += 6) {
    addBox(11.0, ceilY - 0.14, z, 9.8, 0.28, 0.34, matConcrete);
  }
  for (let x = -34; x <= 32; x += 8) {
    addBox(x, ceilY - 0.14, -105.0, 0.34, 0.28, 5.8, matConcrete);
  }

  // 4. Overhead industrial pipes & color-coded objective conduits
  // Main rusted water/steam runs down b1_spine & b1_cross
  addPipe(7.2, y0 + 2.86, -113.8, 7.2, y0 + 2.86, -75.4, 0.095, matPipeRust);
  addPipe(7.55, y0 + 2.94, -113.8, 7.55, y0 + 2.94, -75.4, 0.065, matPipeRust);
  addPipe(-36.5, y0 + 2.88, -103.2, 34.5, y0 + 2.88, -103.2, 0.085, matPipeRust);

  // YELLOW ELECTRICAL CONDUIT: Feeder 4 -> Relay E -> Relay D
  addPipe(2.0, y0 + 1.51, -101.88, 2.0, y0 + 2.74, -101.88, 0.04, matConduitYellow);
  addPipe(2.0, y0 + 2.74, -101.88, -36.85, y0 + 2.74, -101.88, 0.045, matConduitYellow);
  addPipe(-11.0, y0 + 1.45, -101.88, -11.0, y0 + 2.74, -101.88, 0.04, matConduitYellow);
  addPipe(-36.85, y0 + 2.74, -101.88, -36.85, y0 + 2.74, -95.0, 0.045, matConduitYellow);
  addPipe(-36.85, y0 + 1.45, -95.0, -36.85, y0 + 2.74, -95.0, 0.04, matConduitYellow);

  // BLUE DRAINAGE PIPE: Sump 2 -> Flooded East Walk
  addPipe(-29.0, y0 + 1.51, -68.12, -29.0, y0 + 2.70, -68.12, 0.045, matPipeBlue);
  addPipe(-29.0, y0 + 2.70, -68.12, -29.0, y0 + 2.70, -102.4, 0.085, matPipeBlue);
  addPipe(-29.0, y0 + 2.70, -102.4, 24.0, y0 + 2.70, -102.4, 0.085, matPipeBlue);
  addPipe(24.0, y0 + 2.70, -102.4, 24.0, y0 + 2.70, -92.0, 0.085, matPipeBlue);

  // 5. Industrial ceiling light fixtures (balanced count for performance & mood)
  addCeilingLamp(17.2, -113.0, 0xbfd4ce, 11, 12, Math.PI / 2); // Freight arrival
  addCeilingLamp(11.0, -106.0, 0xa8c2bb, 10, 14, 0);           // Spine / Cross junction
  addCeilingLamp(11.0, -92.0, 0x9cb8b2, 9, 13, Math.PI / 2);   // Spine mid
  addCeilingLamp(2.0, -96.5, 0xd8c398, 12, 12, 0);             // Feeder 4
  addCeilingLamp(-11.0, -96.5, 0xd8c398, 11, 13, 0);           // Relay E
  addCeilingLamp(-31.0, -95.0, 0xd8c398, 12, 14, Math.PI / 2); // Relay D
  addCeilingLamp(-29.0, -72.5, 0x9bc7c7, 13, 15, 0);           // Sump 2
  addCeilingLamp(25.5, -92.0, 0x7cb8c2, 14, 18, 0);            // Flooded walk
  addCeilingLamp(23.5, -75.5, 0xe8b566, 13, 12, 0);            // Gavin's point (warm work light)
  addCeilingLamp(32.0, -111.5, 0xc9d4c2, 10, 10, 0);           // North service lift

  // 6. Shift Procedure & Sector Map Board directly facing the player out of the freight elevator
  const mapBoard = makeShiftMapBoard(THREE);
  trackTex(mapBoard.tex);
  mapBoard.group.position.set(6.08, y0 + 1.72, -111.0);
  mapBoard.group.rotation.y = Math.PI / 2;
  root.add(mapBoard.group);

  // High-contrast doorway & junction signage
  const signs = [
    [15.92, y0 + 2.38, -111.0, -Math.PI / 2, 'FREIGHT ARRIVAL', 'B1 UTILITY LEVEL', '#9ab8b0'],
    [11.0, y0 + 2.36, -108.08, 0, '<-- WEST: SWITCHGEAR & SUMP', 'NE: SERVICE LIFT  |  SE: FLOODED WALK', '#cfa23a'],
    [6.06, y0 + 2.35, -92.0, Math.PI / 2, 'FEEDER ROOM', 'STEP 1: ISOLATE FEEDER 4', '#e0a52b'],
    [-1.94, y0 + 2.35, -92.0, Math.PI / 2, 'RELAY E', 'STEP 4: RESTORE SECOND RELAY', '#e0a52b'],
    [-19.94, y0 + 2.35, -92.0, Math.PI / 2, 'RELAY D', 'STEP 2: RESTORE FIRST RELAY', '#e0a52b'],
    [-28.5, y0 + 2.35, -101.92, 0, 'RELAY D / SUMP 2', 'ELECTRICAL & PUMPING WING', '#cfa23a'],
    [-28.5, y0 + 2.35, -81.92, 0, 'SUMP 2 PUMP ROOM', 'STEP 3: DRAIN FLOODED EAST WALK', '#6db6c7'],
    [25.5, y0 + 2.35, -81.92, 0, 'GAVIN COLE - POINT 13', 'RECOVER SECURITY KEYCARD', '#d97a5b'],
    [32.0, y0 + 2.86, -112.78, 0, 'NORTH SERVICE LIFT', 'POWER + KEYCARD -> SECURITY', '#89cfb5']
  ];
  for (const [x, y, z, ry, t, s, col] of signs) {
    const sm = makeSignMesh(THREE, t, s, { w: 2.1, h: 0.68, accent: col, titleSize: 40, subSize: 22 });
    trackTex(sm.tex);
    sm.group.position.set(x, y, z);
    sm.group.rotation.y = ry;
    root.add(sm.group);
  }

  // 7. Room-by-room industrial set dressing (all wall-tucked, walkways clear)
  // Helper: industrial wall-tucked switchgear cabinet with live status lamp
  const addSwitchgear = (x, z, rotY, groupKey) => {
    const g = new THREE.Group();
    g.position.set(x, y0, z);
    g.rotation.y = rotY;
    root.add(g);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 2.05, 0.56)), matSteel);
    body.position.set(0, 1.025, 0);
    g.add(body);
    const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.26, 1.85, 0.04)), matDarkSteel);
    trim.position.set(0, 1.025, 0.29);
    g.add(trim);
    const lampMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x330806, emissive: 0xff2c1a, emissiveIntensity: 1.1 }));
    const lamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 10, 10)), lampMat);
    lamp.position.set(-0.4, 1.62, 0.32);
    g.add(lamp);
    if (statusLamps[groupKey]) statusLamps[groupKey].push(lampMat);
    const col = {
      minX: x - (Math.abs(Math.sin(rotY)) > 0.5 ? 0.34 : 0.74),
      maxX: x + (Math.abs(Math.sin(rotY)) > 0.5 ? 0.34 : 0.74),
      minZ: z - (Math.abs(Math.sin(rotY)) > 0.5 ? 0.74 : 0.34),
      maxZ: z + (Math.abs(Math.sin(rotY)) > 0.5 ? 0.74 : 0.34),
      navBlock: true, physicalBlock: true, disabled: false, owner: g
    };
    game.world.colliders.push(col);
    addedColliders.push(col);
  };

  addSwitchgear(4.1, -101.62, 0, 'feeder');
  addSwitchgear(0.0, -101.62, 0, 'feeder');
  addSwitchgear(-13.4, -101.62, 0, 'relayE');
  addSwitchgear(-8.6, -101.62, 0, 'relayE');
  addSwitchgear(-36.62, -92.5, Math.PI / 2, 'relayD');
  addSwitchgear(-36.62, -97.5, Math.PI / 2, 'relayD');

  // Sump 2 recessed basin, steel floor grate, and dual rusted pump drums
  const sumpGrate = addBox(-29.0, y0 + 0.015, -72.8, 3.6, 0.025, 2.4, matDarkSteel);
  for (let i = -7; i <= 7; i++) {
    addBox(-29.0 + i * 0.22, y0 + 0.032, -72.8, 0.06, 0.012, 2.25, matSteel);
  }
  for (const px of [-31.6, -26.4]) {
    const base = addBox(px, y0 + 0.16, -68.9, 1.35, 0.32, 1.15, matConcrete);
    const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 1.35, 16)), matPipeBlue);
    drum.rotation.z = Math.PI / 2;
    drum.position.set(px, y0 + 0.72, -68.9);
    root.add(drum);
    addPipe(px, y0 + 1.05, -68.9, px, y0 + 2.70, -68.9, 0.09, matPipeBlue);
    const col = { minX: px - 0.72, maxX: px + 0.72, minZ: -69.52, maxZ: -68.28, navBlock: true, physicalBlock: true, disabled: false, owner: base };
    game.world.colliders.push(col);
    addedColliders.push(col);
  }

  // Gavin's amber portable work light + tripod stand
  addPipe(24.3, y0, -75.0, 24.3, y0 + 1.25, -75.0, 0.035, matDarkSteel);
  const workBulbMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffe2a3, emissive: 0xffa838, emissiveIntensity: 2.2 }));
  const workBulb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.18, 0.14)), workBulbMat);
  workBulb.position.set(24.3, y0 + 1.32, -75.0);
  workBulb.rotation.y = -0.6;
  root.add(workBulb);

  // Subtle wall pilasters along spine
  for (let z = -112; z <= -78; z += 12) {
    addBox(6.14, y0 + 1.63, z, 0.28, 3.26, 0.38, matConcrete);
  }

  // 8. Asynchronous local GLB props (grounded via Box3, tucked in corners)
  const gltfLoader = new GLTFLoader();
  const propSpecs = [
    ['boxClosed', 24.8, -115.2, 0.12, 0.65],
    ['boxOpen', 23.9, -115.0, -0.35, 0.62],
    ['trashbag', 25.1, -108.9, 0.4, 0.55],
    ['trashbag', -35.8, -69.2, 1.1, 0.60],
    ['trashbag', -21.2, -69.0, 2.3, 0.58],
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

    // Animated floodwater shader + height drop on drain
    water.uniforms.uTime.value = t;
    water.uniforms.uDrain.value = drain;
    water.mesh.position.y = y0 + 0.12 - drain * 0.15;

    // Hide barriers & disable north flood collider when drained
    const flooded = !s?.drained;
    barrierGroup.visible = flooded;
    northFloodCollider.disabled = !flooded;

    // Pulse amber warning beacons while flooded
    if (flooded) {
      const pulse = 0.6 + 1.5 * Math.pow(0.5 + 0.5 * Math.sin(t * 4.2), 2.0);
      for (const bm of beacons) bm.emissiveIntensity = pulse;
    }

    // Sync switchgear status lamps with actual Chapter 2 objective state
    const setLampGroup = (arr, on) => {
      for (const m of arr) {
        m.emissive.setHex(on ? 0xffa842 : 0xff2c1a);
        m.emissiveIntensity = on ? 1.7 : 0.7;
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

  // Expose minimal read-only state for verification
  window.__PINEWOOD_CH2_V253__ = { version: 253, animatedWater: true, shiftMapBoard: true, fullPerimeterBarriers: true };
  return { root, update, dispose };
}
