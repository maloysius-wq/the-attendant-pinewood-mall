/**
 * V269 Full-Game Paused Evidence Reader & Reactive Sinewave Tape Player.
 * - Picking up any note/journal pauses gameplay, dims the viewport, and presents a
 *   clean readable 1997 Pinewood document overlay with a Close button.
 * - Picking up any tape/VHS/audio recorder pauses gameplay and presents an interactive
 *   tape deck overlay with a real-time Web Audio AnalyserNode oscilloscope sinewave
 *   reacting to the spoken tape audio, full transcript, Replay button, and Close button.
 * - Strictly 100% local audio (archived OGG via AudioSystem or local renderRadioWav).
 */
import { renderRadioWav, RADIO_SAMPLE_RATE } from '../opening/radio-chatter-v245.mjs?v=269';

let overlayEl = null;
let styleEl = null;
let activeSession = null;

function ensureOverlayDom() {
  if (styleEl && overlayEl) return overlayEl;
  styleEl = document.createElement('style');
  styleEl.id = 'evidenceOverlayStylesV269';
  styleEl.textContent = `
#evidenceOverlayV269{
  position:fixed;inset:0;z-index:42;display:none;align-items:center;justify-content:center;
  padding:24px;background:rgba(2,5,7,.76);backdrop-filter:blur(5px);
  opacity:0;transition:opacity .18s ease-out;
}
#evidenceOverlayV269.show{display:flex;opacity:1}
#evidenceOverlayV269 .ev-card{
  width:min(680px,92vw);max-height:84vh;display:flex;flex-direction:column;gap:14px;
  border-radius:10px;padding:24px 26px;box-shadow:0 28px 90px rgba(0,0,0,.82);
  overflow:hidden;
}
#evidenceOverlayV269 .ev-card.note-mode{
  background:linear-gradient(180deg,#ebe5d5 0%,#dfd7c2 100%);
  color:#1d1b18;border:2px solid #8a7f68;
  font-family:'Courier New',Consolas,monospace;
}
#evidenceOverlayV269 .ev-card.tape-mode{
  background:linear-gradient(180deg,#111817 0%,#0b1010 100%);
  color:#dbe9e2;border:1px solid rgba(110,210,165,.34);
  font-family:Consolas,'Courier New',monospace;
}
#evidenceOverlayV269 .ev-head{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding-bottom:10px;border-bottom:1px solid rgba(128,128,128,.28);
}
#evidenceOverlayV269 .ev-kicker{
  font-size:11px;font-weight:900;letter-spacing:.18em;text-transform:uppercase;opacity:.75;
}
#evidenceOverlayV269 .ev-title{
  font-size:20px;font-weight:900;letter-spacing:.05em;margin-top:3px;
}
#evidenceOverlayV269 .ev-status{
  font-size:11px;font-weight:800;letter-spacing:.14em;padding:4px 9px;border-radius:4px;
  background:rgba(70,210,145,.14);color:#78f0b8;border:1px solid rgba(70,210,145,.32);
  white-space:nowrap;
}
#evidenceOverlayV269 .ev-status.ended{
  background:rgba(255,190,110,.12);color:#e8c488;border-color:rgba(255,190,110,.28);
}
#evidenceOverlayV269 .ev-scope-wrap{
  position:relative;border-radius:6px;overflow:hidden;
  background:#050b09;border:1px solid rgba(90,185,140,.35);
  box-shadow:inset 0 0 28px rgba(30,110,75,.28);
}
#evidenceOverlayV269 canvas.ev-scope{
  display:block;width:100%;height:124px;
}
#evidenceOverlayV269 .ev-body{
  overflow-y:auto;max-height:46vh;padding-right:6px;
  font-size:15px;line-height:1.68;white-space:pre-line;
}
#evidenceOverlayV269 .ev-card.tape-mode .ev-body{
  font-size:14px;line-height:1.62;color:#cde0d6;
  background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);
  border-radius:6px;padding:12px 14px;
}
#evidenceOverlayV269 .ev-actions{
  display:flex;align-items:center;justify-content:flex-end;gap:10px;
  padding-top:8px;border-top:1px solid rgba(128,128,128,.22);
}
#evidenceOverlayV269 .ev-btn{
  border-radius:7px;padding:9px 18px;font-size:13px;font-weight:800;
  letter-spacing:.08em;text-transform:uppercase;cursor:pointer;min-height:40px;
  transition:background .12s,transform .12s;
}
#evidenceOverlayV269 .ev-card.note-mode .ev-btn{
  background:#25221d;color:#f4efe2;border:1px solid #3f3a30;
}
#evidenceOverlayV269 .ev-card.note-mode .ev-btn:hover{background:#3a352c}
#evidenceOverlayV269 .ev-card.tape-mode .ev-btn{
  background:rgba(255,255,255,.08);color:#eaf6ef;border:1px solid rgba(130,220,175,.32);
}
#evidenceOverlayV269 .ev-card.tape-mode .ev-btn:hover{background:rgba(130,220,175,.18)}
#evidenceOverlayV269 .ev-card.tape-mode .ev-btn.primary{
  background:rgba(68,185,132,.22);border-color:rgba(110,235,175,.55);
}
@media(prefers-reduced-motion:reduce){#evidenceOverlayV269{transition:none}}
`;
  document.head.appendChild(styleEl);

  overlayEl = document.createElement('div');
  overlayEl.id = 'evidenceOverlayV269';
  overlayEl.setAttribute('role', 'dialog');
  overlayEl.setAttribute('aria-modal', 'true');
  document.body.appendChild(overlayEl);
  return overlayEl;
}

function estimateTapeDuration(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(4.0, Math.min(28.0, words / 2.45 + 1.1));
}

export function isEvidenceOverlayOpenV269() {
  return !!activeSession;
}

export function closeEvidenceOverlayV269() {
  if (!activeSession) return;
  const sess = activeSession;
  activeSession = null;

  if (sess.rafId) cancelAnimationFrame(sess.rafId);
  if (sess.keyHandler) window.removeEventListener('keydown', sess.keyHandler, true);
  try { sess.src?.stop?.(); } catch (_) {}
  try { sess.src?.disconnect?.(); } catch (_) {}
  try { sess.analyser?.disconnect?.(); } catch (_) {}
  try { sess.gain?.disconnect?.(); } catch (_) {}

  if (overlayEl) {
    overlayEl.classList.remove('show');
    overlayEl.innerHTML = '';
  }

  const { game, audio, wasRunning, prevVoiceGain, prevAmbGain } = sess;
  if (audio) {
    try {
      if (audio.voice?.gain && Number.isFinite(prevVoiceGain)) audio.voice.gain.value = prevVoiceGain;
      if (audio.amb?.gain && Number.isFinite(prevAmbGain)) audio.amb.gain.value = prevAmbGain;
    } catch (_) {}
  }
  document.body.classList.remove('modal-open');
  if (game && !game.dead && !game.won) {
    game.modal = false;
    game.running = wasRunning;
    if (audio) audio.setPaused(false);
    try { game.controls?.lock?.(); } catch (_) {}
  }
}

export function openEvidenceOverlayV269({ game, audio, type = 'note', label = 'DOCUMENT', text = '', audioId = null } = {}) {
  if (activeSession) closeEvidenceOverlayV269();
  const root = ensureOverlayDom();
  const isTape = type === 'tape' || !!audioId;
  const wasRunning = !!game?.running;
  const openedAt = performance.now();

  // Pause game simulation & unlock cursor cleanly (keep AudioContext alive for tape playback!)
  if (game) {
    game.running = false;
    game.modal = true;
    try { game.controls?.unlock?.(); } catch (_) {}
  }
  document.body.classList.add('modal-open');
  // Quietly pause background music tracks & duck radio/ambient buses without suspending AudioContext so tape plays cleanly
  let prevVoiceGain = null, prevAmbGain = null;
  if (audio) {
    try {
      audio.mallTrack?.pause?.();
      audio.mallEchoA?.pause?.();
      audio.mallEchoB?.pause?.();
      audio.threatTrack?.pause?.();
      if (audio.voice?.gain) { prevVoiceGain = audio.voice.gain.value; audio.voice.gain.value = 0; }
      if (audio.amb?.gain) { prevAmbGain = audio.amb.gain.value; audio.amb.gain.value = 0; }
    } catch (_) {}
  }
  // Hide any bottom subtitle box while reading/listening
  const sub = document.getElementById('subtitle');
  if (sub) sub.classList.remove('show');

  const safeText = String(text || '').trim();
  const safeLabel = String(label || (isTape ? 'AUDIO TAPE' : 'RECOVERED NOTE'));

  root.innerHTML = '';
  const card = document.createElement('div');
  card.className = 'ev-card ' + (isTape ? 'tape-mode' : 'note-mode');

  const head = document.createElement('div');
  head.className = 'ev-head';
  const headLeft = document.createElement('div');
  const kicker = document.createElement('div');
  kicker.className = 'ev-kicker';
  kicker.textContent = isTape ? 'PINEWOOD AUDIO / VHS PLAYBACK' : 'RECOVERED PINEWOOD DOCUMENT';
  const title = document.createElement('div');
  title.className = 'ev-title';
  title.textContent = safeLabel;
  headLeft.append(kicker, title);
  head.append(headLeft);

  let statusBadge = null;
  let scopeCanvas = null;
  if (isTape) {
    statusBadge = document.createElement('div');
    statusBadge.className = 'ev-status';
    statusBadge.textContent = '● PLAYING';
    head.append(statusBadge);
  }
  card.append(head);

  if (isTape) {
    const scopeWrap = document.createElement('div');
    scopeWrap.className = 'ev-scope-wrap';
    scopeCanvas = document.createElement('canvas');
    scopeCanvas.className = 'ev-scope';
    scopeCanvas.width = 560;
    scopeCanvas.height = 124;
    scopeWrap.append(scopeCanvas);
    card.append(scopeWrap);
  }

  const body = document.createElement('div');
  body.className = 'ev-body';
  body.textContent = safeText;
  card.append(body);

  const actions = document.createElement('div');
  actions.className = 'ev-actions';

  let replayBtn = null;
  if (isTape) {
    replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'ev-btn';
    replayBtn.textContent = 'Replay Tape';
    actions.append(replayBtn);
  }

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'ev-btn primary';
  closeBtn.textContent = 'Close & Resume';
  closeBtn.onclick = () => closeEvidenceOverlayV269();
  actions.append(closeBtn);

  card.append(actions);
  root.append(card);
  root.classList.add('show');
  closeBtn.focus();

  const session = {
    game, audio, wasRunning, isTape, prevVoiceGain, prevAmbGain,
    src: null, analyser: null, gain: null,
    playing: false, rafId: 0, buffer: null, keyHandler: null
  };
  activeSession = session;

  // Live reactive oscilloscope sinewave renderer for tapes
  const drawScope = () => {
    if (activeSession !== session || !scopeCanvas) return;
    const ctx2d = scopeCanvas.getContext('2d');
    const w = scopeCanvas.width, h = scopeCanvas.height, mid = h / 2;

    ctx2d.fillStyle = '#050c09';
    ctx2d.fillRect(0, 0, w, h);

    // Subtle institutional oscilloscope grid
    ctx2d.strokeStyle = 'rgba(78,175,132,0.14)';
    ctx2d.lineWidth = 1;
    for (let x = 40; x < w; x += 40) {
      ctx2d.beginPath(); ctx2d.moveTo(x, 0); ctx2d.lineTo(x, h); ctx2d.stroke();
    }
    for (let y = 31; y < h; y += 31) {
      ctx2d.beginPath(); ctx2d.moveTo(0, y); ctx2d.lineTo(w, y); ctx2d.stroke();
    }
    ctx2d.strokeStyle = 'rgba(110,235,175,0.22)';
    ctx2d.beginPath(); ctx2d.moveTo(0, mid); ctx2d.lineTo(w, mid); ctx2d.stroke();

    // Real-time time-domain waveform from Web Audio AnalyserNode
    let samples = null;
    if (session.analyser && session.playing) {
      const len = session.analyser.fftSize;
      samples = new Uint8Array(len);
      session.analyser.getByteTimeDomainData(samples);
    }

    // Outer phosphor glow + crisp core trace
    const drawWave = (color, width) => {
      ctx2d.strokeStyle = color;
      ctx2d.lineWidth = width;
      ctx2d.beginPath();
      const count = samples ? samples.length : 128;
      for (let i = 0; i < count; i++) {
        const x = (i / (count - 1)) * w;
        const norm = samples ? ((samples[i] - 128) / 128) : (Math.sin(performance.now() * 0.004 + i * 0.14) * 0.015);
        const y = mid + norm * (h * 0.44);
        if (i === 0) ctx2d.moveTo(x, y); else ctx2d.lineTo(x, y);
      }
      ctx2d.stroke();
    };
    drawWave(session.playing ? 'rgba(84,242,168,0.30)' : 'rgba(195,165,105,0.18)', 5);
    drawWave(session.playing ? '#7affc2' : '#96a89c', 2);

    session.rafId = requestAnimationFrame(drawScope);
  };

  const stopPlayback = () => {
    try { session.src?.stop?.(); } catch (_) {}
    try { session.src?.disconnect?.(); } catch (_) {}
    session.src = null;
    session.playing = false;
  };

  const startTapePlayback = async () => {
    if (activeSession !== session || !audio) return;
    stopPlayback();
    audio.ensure?.();
    if (audio.ctx?.state === 'suspended') {
      try { await audio.ctx.resume(); } catch (_) {}
    }
    if (!audio.ctx || activeSession !== session) return;

    if (!session.buffer) {
      let buf = null;
      if (audioId && typeof audio.loadCharacterV27 === 'function') {
        try { buf = await audio.loadCharacterV27(audioId); } catch (_) {}
      }
      if (!buf) {
        const dur = estimateTapeDuration(safeText);
        const wav = renderRadioWav(safeText || safeLabel, dur, 'tape_' + safeLabel, 'radio');
        const pcm = new Int16Array(wav, 44);
        buf = audio.ctx.createBuffer(1, pcm.length, RADIO_SAMPLE_RATE);
        const dst = buf.getChannelData(0);
        for (let i = 0; i < pcm.length; i++) dst[i] = pcm[i] / 32768;
      }
      session.buffer = buf;
    }
    if (activeSession !== session || !session.buffer) return;

    const src = audio.ctx.createBufferSource();
    src.buffer = session.buffer;
    const analyser = audio.ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.72;
    const gain = audio.ctx.createGain();
    const vol = Number.isFinite(audio.master?.gain?.value) && audio.master.gain.value > 0.05 ? audio.master.gain.value : 0.85;
    gain.gain.value = 0.72 * vol;

    src.connect(analyser);
    analyser.connect(gain);
    gain.connect(audio.ctx.destination);

    session.src = src;
    session.analyser = analyser;
    session.gain = gain;
    session.playing = true;
    if (statusBadge) {
      statusBadge.classList.remove('ended');
      statusBadge.textContent = '● PLAYING';
    }

    src.onended = () => {
      if (activeSession !== session || session.src !== src) return;
      session.playing = false;
      if (statusBadge) {
        statusBadge.classList.add('ended');
        statusBadge.textContent = '■ PLAYBACK COMPLETE';
      }
    };
    src.start();
  };

  if (isTape) {
    if (replayBtn) replayBtn.onclick = () => startTapePlayback();
    drawScope();
    startTapePlayback();
  }

  session.keyHandler = e => {
    if (activeSession !== session) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeEvidenceOverlayV269();
    } else if (e.code === 'KeyE' && !isTape && performance.now() - openedAt > 260) {
      e.preventDefault();
      e.stopPropagation();
      closeEvidenceOverlayV269();
    } else if (e.code === 'KeyR' && isTape) {
      e.preventDefault();
      e.stopPropagation();
      startTapePlayback();
    }
  };
  window.addEventListener('keydown', session.keyHandler, true);
}
