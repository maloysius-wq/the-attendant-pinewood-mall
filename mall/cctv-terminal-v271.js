/**
 * V271 Interactive 1997 Pinewood CCTV Surveillance Terminal Overlay.
 * - Renders ACTUAL live 3D views of the Pinewood Mall from 4 elevated security
 *   camera viewpoints using the existing WebGL renderer (zero extra GPU contexts),
 *   graded into authentic monochrome phosphor-green CRT security footage with
 *   scanlines, rolling timestamp, VHS jitter, and real-time MOTION DETECTED tracking.
 * - Offline cameras (CAM 02 & CAM 05 before their mall relays are restored) show
 *   animated CRT static snow with clear restoration directions.
 * - Includes an interactive Pinewood Security Sector Schematic showing camera cones,
 *   offline relay locations, Patrol Post 04, and West Mall / South Annex shutter states.
 * - 100% local (zero external runtime URLs).
 */

let overlayEl = null;
let styleEl = null;
let activeSession = null;

// Real elevated security-camera mounts inside the actual 3D Ground-floor Pinewood Mall
const CAMERA_VIEWS_V271 = [
  {
    id: 'CAM 02',
    label: 'WEST SHOPPING WALK',
    relayKey: 'cam02Online',
    pos: [-13.5, 4.35, -108.5],
    lookAt: [-22.0, 1.35, -86.0],
    bounds: [-29, -11, -111, -43],
    hint: 'Restore CAM 02 Relay on the West Gallery north wall (beside Sunburst Arcade).'
  },
  {
    id: 'CAM 05',
    label: 'CENTRAL ATRIUM / FOUNTAIN',
    relayKey: 'cam05Online',
    pos: [8.5, 4.85, -106.5],
    lookAt: [0.0, 1.20, -72.0],
    bounds: [-11, 29, -112, -43],
    hint: 'Restore CAM 05 Relay on the North Atrium concrete wall.'
  },
  {
    id: 'CAM 09',
    label: 'NORTH SECURITY HALL (WEST SHUTTER)',
    relayKey: null,
    pos: [16.0, 4.10, -108.2],
    lookAt: [28.5, 1.40, -105.0],
    bounds: [11, 29, -110, -96],
    hint: 'Monitors the West Mall Security Shutter outside Primary Security.'
  },
  {
    id: 'CAM 12',
    label: 'SECONDARY SECURITY (LUIS STATION)',
    relayKey: null,
    pos: [40.15, 2.95, -108.55],
    lookAt: [42.65, 0.85, -102.20],
    bounds: [39.5, 44.5, -109.2, -101.0],
    hint: 'Inside barricaded Secondary Security — requires 2/2 Camera Relays & Luis’s Keycard.'
  }
];

function ensureTerminalDom() {
  if (styleEl && overlayEl) return overlayEl;
  styleEl = document.createElement('style');
  styleEl.id = 'cctvTerminalStylesV271';
  styleEl.textContent = `
#cctvTerminalV271{
  position:fixed;inset:0;z-index:43;display:none;align-items:center;justify-content:center;
  padding:20px;background:rgba(2,7,6,.82);backdrop-filter:blur(6px);
  font-family:Consolas,'Courier New',monospace;color:#c9e8d8;
}
#cctvTerminalV271.show{display:flex}
#cctvTerminalV271 .cctv-shell{
  width:min(1040px,95vw);max-height:90vh;display:flex;flex-direction:column;gap:12px;
  background:linear-gradient(180deg,#151c1a 0%,#0c1210 100%);
  border:2px solid #415850;border-radius:10px;padding:16px 18px;
  box-shadow:0 28px 100px rgba(0,0,0,.88),inset 0 0 36px rgba(32,96,72,.16);
}
#cctvTerminalV271 .cctv-top{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  border-bottom:1px solid rgba(112,180,150,.25);padding-bottom:10px;
}
#cctvTerminalV271 .cctv-brand{font-size:12px;font-weight:900;letter-spacing:.18em;color:#8cc8ae}
#cctvTerminalV271 .cctv-title{font-size:18px;font-weight:900;letter-spacing:.06em;color:#e6f6ee;margin-top:2px}
#cctvTerminalV271 .cctv-pills{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#cctvTerminalV271 .cctv-pill{
  font-size:11px;font-weight:800;letter-spacing:.12em;padding:4px 9px;border-radius:4px;
  background:rgba(70,190,135,.14);border:1px solid rgba(85,215,155,.35);color:#8df2c2;
}
#cctvTerminalV271 .cctv-pill.warn{
  background:rgba(225,130,60,.14);border-color:rgba(240,155,75,.38);color:#f5c27a;
}
#cctvTerminalV271 .cctv-grid{
  display:grid;grid-template-columns:minmax(0,1.65fr) minmax(260px,1fr);gap:14px;min-height:0;
}
#cctvTerminalV271 .cctv-crt-bezel{
  position:relative;background:#040a08;border:6px solid #26312d;border-radius:10px;
  box-shadow:inset 0 0 40px rgba(0,0,0,.95),0 0 24px rgba(45,160,110,.15);
  overflow:hidden;display:flex;flex-direction:column;
}
#cctvTerminalV271 canvas.cctv-viewport{
  display:block;width:100%;aspect-ratio:16/10;background:#040a08;image-rendering:pixelated;
}
#cctvTerminalV271 .cctv-caption-bar{
  display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:8px 12px;background:#0a1210;border-top:1px solid rgba(90,165,135,.22);
  font-size:12px;color:#9fc9b6;
}
#cctvTerminalV271 .cctv-side{
  display:flex;flex-direction:column;gap:10px;min-height:0;
}
#cctvTerminalV271 .cctv-cam-list{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#cctvTerminalV271 .cctv-cam-btn{
  display:flex;flex-direction:column;align-items:flex-start;gap:4px;text-align:left;
  padding:9px 10px;border-radius:6px;cursor:pointer;min-height:58px;
  background:rgba(255,255,255,.04);border:1px solid rgba(110,185,155,.24);color:#d8eee2;
  font-family:inherit;transition:background .12s,border-color .12s;
}
#cctvTerminalV271 .cctv-cam-btn:hover{background:rgba(95,210,155,.12)}
#cctvTerminalV271 .cctv-cam-btn.active{
  background:rgba(68,185,132,.22);border-color:#72f0b8;box-shadow:inset 0 0 14px rgba(100,240,175,.14);
}
#cctvTerminalV271 .cctv-cam-btn .cam-id{font-size:13px;font-weight:900;letter-spacing:.08em}
#cctvTerminalV271 .cctv-cam-btn .cam-sub{font-size:10px;opacity:.78;letter-spacing:.04em}
#cctvTerminalV271 .cctv-cam-btn .cam-st{font-size:10px;font-weight:900;letter-spacing:.10em;margin-top:2px}
#cctvTerminalV271 .cctv-cam-btn .cam-st.live{color:#6df0ae}
#cctvTerminalV271 .cctv-cam-btn .cam-st.off{color:#ff7b6b}
#cctvTerminalV271 .cctv-cam-btn .cam-st.alert{color:#ff5444}
#cctvTerminalV271 .cctv-map-box{
  background:#08100e;border:1px solid rgba(105,175,145,.26);border-radius:7px;padding:8px;
}
#cctvTerminalV271 .cctv-map-label{
  font-size:10px;font-weight:900;letter-spacing:.15em;color:#84b8a2;margin-bottom:5px;
}
#cctvTerminalV271 canvas.cctv-map{display:block;width:100%;height:164px;border-radius:4px}
#cctvTerminalV271 .cctv-footer{
  display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
  padding-top:8px;border-top:1px solid rgba(112,180,150,.22);
}
#cctvTerminalV271 .cctv-keys{font-size:12px;color:#8bb4a2}
#cctvTerminalV271 .cctv-close{
  border-radius:7px;padding:9px 18px;font-size:13px;font-weight:900;letter-spacing:.08em;
  text-transform:uppercase;cursor:pointer;font-family:inherit;min-height:40px;
  background:rgba(70,190,135,.22);border:1px solid rgba(110,235,175,.55);color:#ebfaf2;
}
#cctvTerminalV271 .cctv-close:hover{background:rgba(95,215,155,.32)}
@media(max-width:780px){#cctvTerminalV271 .cctv-grid{grid-template-columns:1fr}}
`;
  document.head.appendChild(styleEl);

  overlayEl = document.createElement('div');
  overlayEl.id = 'cctvTerminalV271';
  overlayEl.setAttribute('role', 'dialog');
  overlayEl.setAttribute('aria-modal', 'true');
  overlayEl.setAttribute('aria-label', 'Pinewood Security CCTV Matrix Terminal');
  document.body.appendChild(overlayEl);
  return overlayEl;
}

export function isCctvTerminalOpenV271() {
  return !!activeSession;
}

export function closeCctvTerminalV271() {
  if (!activeSession) return;
  const sess = activeSession;
  activeSession = null;

  if (sess.rafId) cancelAnimationFrame(sess.rafId);
  if (sess.keyHandler) window.removeEventListener('keydown', sess.keyHandler, true);

  // Restore lights & background player render cleanly
  try {
    const p = sess.game?.controls?.yaw?.position;
    if (p) sess.game?.securityV265?.syncLights?.(p.x, p.z);
    if (sess.game?.renderer && sess.game?.scene && sess.game?.camera) {
      sess.game.renderer.render(sess.game.scene, sess.game.camera);
    }
  } catch (_) {}

  if (overlayEl) {
    overlayEl.classList.remove('show');
    overlayEl.innerHTML = '';
  }

  document.body.classList.remove('modal-open');
  const { game, wasRunning } = sess;
  if (game && !game.dead && !game.won) {
    game.modal = false;
    game.running = wasRunning;
    try { game.controls?.lock?.(); } catch (_) {}
  }
}

export function openCctvTerminalV271({ game, audio, THREE } = {}) {
  if (!game) return;
  if (activeSession) closeCctvTerminalV271();
  const root = ensureTerminalDom();
  const s = game.ch3V22 || {};
  const wasRunning = !!game.running;
  const openedAt = performance.now();

  game.running = false;
  game.modal = true;
  try { game.controls?.unlock?.(); } catch (_) {}
  document.body.classList.add('modal-open');

  // Hide bottom subtitle box while terminal is open
  const sub = document.getElementById('subtitle');
  if (sub) sub.classList.remove('show');

  // Start on first online camera or feedIndex
  let activeIdx = Number.isInteger(s.feedIndex) ? (s.feedIndex % CAMERA_VIEWS_V271.length) : 2;
  if (!s.cam02Online && activeIdx === 0) activeIdx = 2;

  const camsOnline = (s.cam02Online ? 1 : 0) + (s.cam05Online ? 1 : 0) + 2;
  const westOpen = !s.route || s.route === 'west';

  root.innerHTML = `
    <div class="cctv-shell">
      <div class="cctv-top">
        <div>
          <div class="cctv-brand">PINEWOOD MALL SECURITY · MODEL 97-MX SURVEILLANCE MATRIX</div>
          <div class="cctv-title">LIVE CCTV MONITOR TERMINAL</div>
        </div>
        <div class="cctv-pills">
          <span class="cctv-pill${camsOnline < 4 ? ' warn' : ''}">FEEDS ONLINE: ${camsOnline}/4</span>
          <span class="cctv-pill${s.luisKeyFound ? '' : ' warn'}">LUIS KEY: ${s.luisKeyFound ? 'RECOVERED' : 'MISSING'}</span>
          <span class="cctv-pill">${westOpen ? 'WEST SHUTTER OPEN' : 'SOUTH ANNEX OPEN'}</span>
        </div>
      </div>
      <div class="cctv-grid">
        <div class="cctv-crt-bezel">
          <canvas class="cctv-viewport" width="560" height="350"></canvas>
          <div class="cctv-caption-bar">
            <span class="cctv-cam-note"></span>
            <span class="cctv-clock"></span>
          </div>
        </div>
        <div class="cctv-side">
          <div class="cctv-cam-list"></div>
          <div class="cctv-map-box">
            <div class="cctv-map-label">FLOOR G · SECURITY &amp; MALL RECOVERY MAP</div>
            <canvas class="cctv-map" width="320" height="190"></canvas>
          </div>
        </div>
      </div>
      <div class="cctv-footer">
        <div class="cctv-keys">[1–4] or [←/→] Switch Camera &nbsp;·&nbsp; [Esc] or [E] Exit Terminal</div>
        <button type="button" class="cctv-close">Close Terminal</button>
      </div>
    </div>
  `;
  root.classList.add('show');

  const viewCanvas = root.querySelector('canvas.cctv-viewport');
  const viewCtx = viewCanvas.getContext('2d', { willReadFrequently: true });
  const mapCanvas = root.querySelector('canvas.cctv-map');
  const mapCtx = mapCanvas.getContext('2d');
  const camListEl = root.querySelector('.cctv-cam-list');
  const noteEl = root.querySelector('.cctv-cam-note');
  const clockEl = root.querySelector('.cctv-clock');
  const closeBtn = root.querySelector('.cctv-close');
  closeBtn.onclick = () => closeCctvTerminalV271();
  closeBtn.focus();

  const isFeedOnline = cam => !cam.relayKey || !!s[cam.relayKey];
  const isMotionIn = cam => {
    if (!isFeedOnline(cam)) return false;
    const a = game.attendant?.root;
    if (!a?.visible) return false;
    const p = a.position;
    const b = cam.bounds;
    return p.x >= b[0] && p.x <= b[1] && p.z >= b[2] && p.z <= b[3];
  };

  // Build clickable camera buttons
  const buttons = CAMERA_VIEWS_V271.map((cam, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cctv-cam-btn';
    const online = isFeedOnline(cam);
    const motion = isMotionIn(cam);
    btn.innerHTML = `
      <span class="cam-id">[${idx + 1}] ${cam.id}</span>
      <span class="cam-sub">${cam.label.slice(0, 22)}</span>
      <span class="cam-st ${!online ? 'off' : motion ? 'alert' : 'live'}">${!online ? '✕ NO SIGNAL' : motion ? '● MOTION ALERT' : '● LIVE FEED'}</span>
    `;
    btn.onclick = () => selectCam(idx);
    camListEl.append(btn);
    return btn;
  });

  // Dedicated PerspectiveCamera for live 3D security viewpoints (reuses game.renderer!)
  const ThreeRef = THREE || game.camera?.constructor;
  let cctvCam = null;
  if (THREE?.PerspectiveCamera) {
    cctvCam = new THREE.PerspectiveCamera(68, viewCanvas.width / viewCanvas.height, 0.2, 68);
  } else if (game.camera?.clone) {
    cctvCam = game.camera.clone();
    cctvCam.fov = 68;
    cctvCam.aspect = viewCanvas.width / viewCanvas.height;
    cctvCam.updateProjectionMatrix();
  }

  let lastFrameAt = 0;

  const selectCam = idx => {
    activeIdx = ((idx % CAMERA_VIEWS_V271.length) + CAMERA_VIEWS_V271.length) % CAMERA_VIEWS_V271.length;
    if (game.ch3V22) game.ch3V22.feedIndex = activeIdx;
    buttons.forEach((b, i) => b.classList.toggle('active', i === activeIdx));
    const cam = CAMERA_VIEWS_V271[activeIdx];
    noteEl.textContent = cam.hint;
    audio?.toggle?.();
    lastFrameAt = 0;
    drawMap();
  };

  const drawMap = () => {
    const w = mapCanvas.width, h = mapCanvas.height;
    mapCtx.fillStyle = '#050c0a';
    mapCtx.fillRect(0, 0, w, h);

    // Coordinate transform from Ground-floor world (x: -36..58, z: -118..-40) to map canvas
    const mx = wx => 16 + ((wx + 36) / 94) * (w - 32);
    const mz = wz => 14 + ((wz + 118) / 78) * (h - 28);

    // Draw major mall zones
    const drawZone = (x1, z1, x2, z2, fill, stroke, lbl) => {
      const rx = mx(x1), ry = mz(z1), rw = mx(x2) - rx, rh = mz(z2) - ry;
      mapCtx.fillStyle = fill; mapCtx.fillRect(rx, ry, rw, rh);
      mapCtx.strokeStyle = stroke; mapCtx.lineWidth = 1.2; mapCtx.strokeRect(rx, ry, rw, rh);
      if (lbl) {
        mapCtx.fillStyle = stroke; mapCtx.font = '700 8px monospace'; mapCtx.textAlign = 'center';
        mapCtx.fillText(lbl, rx + rw / 2, ry + rh / 2 + 3);
      }
    };
    drawZone(-29, -111, -11, -43, 'rgba(40,75,65,0.22)', '#4c7a6c', 'WEST WALK');
    drawZone(-11, -112, 11, -43, 'rgba(45,88,76,0.26)', '#5d9884', 'ATRIUM');
    drawZone(11, -110, 29, -43, 'rgba(40,75,65,0.22)', '#4c7a6c', 'EAST WALK');
    drawZone(29, -115, 44, -101, 'rgba(65,135,105,0.34)', '#7be0b4', 'SECURITY');
    drawZone(39.6, -109.2, 44, -101, 'rgba(175,115,48,0.30)', '#e5a858', '2ND');
    drawZone(29, -101, 56, -97, 'rgba(55,95,105,0.30)', '#70b8c4', 'ANNEX -> E. WING');

    // Plot key objectives (CAM 05, CAM 02, Patrol Post 04)
    const dot = (wx, wz, color, tag) => {
      const px = mx(wx), py = mz(wz);
      mapCtx.fillStyle = color;
      mapCtx.beginPath(); mapCtx.arc(px, py, 3.6, 0, Math.PI * 2); mapCtx.fill();
      mapCtx.fillStyle = color; mapCtx.font = '700 8px monospace'; mapCtx.textAlign = 'left';
      mapCtx.fillText(tag, px + 5, py + 3);
    };
    dot(-5.5, -111.5, s.cam05Online ? '#5ef0a8' : '#ff6858', 'C05');
    dot(-28.5, -109.0, s.cam02Online ? '#5ef0a8' : '#ff6858', 'C02');
    dot(-28.0, -45.5, s.luisKeyFound ? '#5ef0a8' : '#f2c468', 'KEY');

    // Highlight active camera cone
    const cam = CAMERA_VIEWS_V271[activeIdx];
    const cx = mx(cam.pos[0]), cz = mz(cam.pos[2]);
    const lx = mx(cam.lookAt[0]), lz = mz(cam.lookAt[2]);
    mapCtx.strokeStyle = isFeedOnline(cam) ? '#7affc2' : '#ff5e4d';
    mapCtx.lineWidth = 2;
    mapCtx.beginPath(); mapCtx.moveTo(cx, cz); mapCtx.lineTo(lx, lz); mapCtx.stroke();
    mapCtx.fillStyle = isFeedOnline(cam) ? '#7affc2' : '#ff5e4d';
    mapCtx.beginPath(); mapCtx.arc(cx, cz, 4.5, 0, Math.PI * 2); mapCtx.fill();

    // Shutter status indicators
    const wOpen = !s.route || s.route === 'west';
    mapCtx.fillStyle = wOpen ? '#5ef0a8' : '#e8483c';
    mapCtx.fillRect(mx(29) - 2, mz(-105.5) - 4, 4, 8);
    mapCtx.fillStyle = wOpen ? '#e8483c' : '#5ef0a8';
    mapCtx.fillRect(mx(37.5) - 5, mz(-101) - 2, 10, 4);
    // Sealed West Annex bulkhead X
    mapCtx.fillStyle = '#e8483c';
    mapCtx.font = '900 9px monospace'; mapCtx.textAlign = 'center';
    mapCtx.fillText('✕', mx(29), mz(-99) + 3);
  };

  const renderCrtFrame = now => {
    if (activeSession !== session) return;
    session.rafId = requestAnimationFrame(renderCrtFrame);
    // Authentic ~8 FPS security-tape refresh cadence (super light on GPU + eerie 1997 feel!)
    if (now - lastFrameAt < 120) return;
    lastFrameAt = now;

    const cam = CAMERA_VIEWS_V271[activeIdx];
    const online = isFeedOnline(cam);
    const motion = isMotionIn(cam);
    const w = viewCanvas.width, h = viewCanvas.height;
    const sec = Math.floor(now / 1000);
    const mm = String(41 + (Math.floor(sec / 60) % 18)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    const ts = `11/14/97  21:${mm}:${ss}`;
    clockEl.textContent = ts;

    if (!online) {
      // Animated red-tinted CRT static snow for offline feeds
      viewCtx.fillStyle = '#120707';
      viewCtx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 5) {
        const bright = ((y * 31 + sec * 73 + (now | 0)) % 17) / 17;
        viewCtx.fillStyle = `rgba(210,85,72,${0.04 + bright * 0.16})`;
        viewCtx.fillRect(0, y, w, 3);
      }
      viewCtx.strokeStyle = 'rgba(235,88,76,0.65)';
      viewCtx.lineWidth = 4;
      viewCtx.strokeRect(18, 18, w - 36, h - 36);
      viewCtx.textAlign = 'center';
      viewCtx.fillStyle = '#ff6b5c';
      viewCtx.font = '900 34px monospace';
      viewCtx.fillText(`${cam.id} — NO SIGNAL`, w / 2, h / 2 - 14);
      viewCtx.fillStyle = '#f0b8a8';
      viewCtx.font = '700 16px monospace';
      viewCtx.fillText('CAMERA JUNCTION OFFLINE', w / 2, h / 2 + 22);
      viewCtx.fillStyle = '#cfa096';
      viewCtx.font = '600 14px monospace';
      viewCtx.fillText(cam.hint, w / 2, h / 2 + 52);
      return;
    }

    // LIVE 3D RENDER of the real Pinewood Mall from this security camera's ceiling mount!
    let rendered3d = false;
    if (cctvCam && game.renderer && game.scene) {
      try {
        cctvCam.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
        cctvCam.lookAt(cam.lookAt[0], cam.lookAt[1], cam.lookAt[2]);
        cctvCam.updateMatrixWorld(true);
        // Aim proximity lights near the viewed camera so the feed is clearly lit!
        game.securityV265?.syncLights?.(cam.lookAt[0], cam.lookAt[2]);
        game.renderer.render(game.scene, cctvCam);
        viewCtx.save();
        viewCtx.filter = motion
          ? 'grayscale(100%) contrast(1.45) brightness(1.55) sepia(45%) hue-rotate(-35deg)'
          : 'grayscale(100%) contrast(1.42) brightness(1.65) sepia(62%) hue-rotate(88deg)';
        viewCtx.drawImage(game.renderer.domElement, 0, 0, w, h);
        viewCtx.restore();
        // Immediately restore the player's view & lights so the dimmed backdrop never flashes CCTV!
        const pp = game.controls?.yaw?.position;
        if (pp) game.securityV265?.syncLights?.(pp.x, pp.z);
        if (game.camera) game.renderer.render(game.scene, game.camera);
        rendered3d = true;
      } catch (_) {}
    }
    if (!rendered3d) {
      viewCtx.fillStyle = '#071510';
      viewCtx.fillRect(0, 0, w, h);
    }

    // Phosphor green tint wash + CRT scanlines + rolling VHS tracking line
    viewCtx.fillStyle = motion ? 'rgba(255,48,38,0.10)' : 'rgba(55,195,125,0.11)';
    viewCtx.fillRect(0, 0, w, h);
    viewCtx.fillStyle = 'rgba(0,0,0,0.26)';
    for (let y = 0; y < h; y += 3) viewCtx.fillRect(0, y, w, 1);
    const trackY = ((now * 0.08) % (h + 40)) - 20;
    viewCtx.fillStyle = 'rgba(170,255,215,0.10)';
    viewCtx.fillRect(0, trackY, w, 6);

    // Vignette corner frame
    const vig = viewCtx.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, w * 0.65);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.62)');
    viewCtx.fillStyle = vig;
    viewCtx.fillRect(0, 0, w, h);

    // Authentic 1997 CCTV OSD (Camera ID, Location, REC dot, Timestamp, Motion Alert)
    viewCtx.font = '900 18px monospace';
    viewCtx.textAlign = 'left';
    viewCtx.fillStyle = 'rgba(0,0,0,0.55)';
    viewCtx.fillRect(12, 12, 370, 30);
    viewCtx.fillStyle = motion ? '#ff968a' : '#a8ffd6';
    viewCtx.fillText(`${cam.id} · ${cam.label}`, 20, 33);

    viewCtx.textAlign = 'right';
    viewCtx.fillStyle = (sec % 2 === 0) ? '#ff4a3d' : '#7a241e';
    viewCtx.fillText('● REC', w - 18, 33);

    viewCtx.fillStyle = 'rgba(0,0,0,0.55)';
    viewCtx.fillRect(w - 236, h - 38, 224, 26);
    viewCtx.fillStyle = '#9ef5ca';
    viewCtx.font = '700 15px monospace';
    viewCtx.fillText(ts, w - 18, h - 19);

    if (motion) {
      if (sec % 2 === 0) {
        viewCtx.strokeStyle = '#ff4b3e';
        viewCtx.lineWidth = 4;
        viewCtx.strokeRect(8, 8, w - 16, h - 16);
      }
      viewCtx.fillStyle = 'rgba(120,14,12,0.78)';
      viewCtx.fillRect(14, h - 42, 232, 30);
      viewCtx.textAlign = 'left';
      viewCtx.fillStyle = '#ffd2cc';
      viewCtx.font = '900 16px monospace';
      viewCtx.fillText('▲ MOTION DETECTED', 24, h - 22);
    }
  };

  const session = { game, audio, wasRunning, rafId: 0, keyHandler: null };
  activeSession = session;

  session.keyHandler = e => {
    if (activeSession !== session) return;
    if (e.code === 'Escape' || (e.code === 'KeyE' && performance.now() - openedAt > 260)) {
      e.preventDefault(); e.stopPropagation(); closeCctvTerminalV271();
    } else if (e.code === 'Digit1') { e.preventDefault(); e.stopPropagation(); selectCam(0); }
    else if (e.code === 'Digit2') { e.preventDefault(); e.stopPropagation(); selectCam(1); }
    else if (e.code === 'Digit3') { e.preventDefault(); e.stopPropagation(); selectCam(2); }
    else if (e.code === 'Digit4') { e.preventDefault(); e.stopPropagation(); selectCam(3); }
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); e.stopPropagation(); selectCam(activeIdx + 1); }
    else if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); e.stopPropagation(); selectCam(activeIdx - 1); }
  };
  window.addEventListener('keydown', session.keyHandler, true);

  selectCam(activeIdx);
  session.rafId = requestAnimationFrame(renderCrtFrame);
}
