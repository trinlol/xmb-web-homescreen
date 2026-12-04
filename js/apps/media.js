// ============================================================================
// Media Apps: Photo Gallery/Slideshow, Music Visualizers, HD Video Showcase
// ============================================================================

import { xmbState } from '../state.js';

export const GALLERY_PHOTOS = [
  { id: 'photo-1', title: 'Neon City Rain', subtitle: '1920 × 1080 • Wallpaper', palette: ['#0a122e', '#1a3a7a', '#ff3d8b', '#56d8ff'], style: 'city' },
  { id: 'photo-2', title: 'Silk Wave Study', subtitle: '1920 × 1080 • Dynamic Art', palette: ['#091930', '#184b8c', '#63b8ff', '#d6f2ff'], style: 'waves' },
  { id: 'photo-3', title: 'Orbital Sunrise', subtitle: '1920 × 1080 • Space Capture', palette: ['#040712', '#1b2c59', '#f7934c', '#ffe29a'], style: 'orbit' },
  { id: 'photo-4', title: 'Prism Geometry', subtitle: '1920 × 1080 • Abstract 3D', palette: ['#180b2e', '#581f87', '#e040fb', '#40c4ff'], style: 'prism' }
];

export const MUSIC_TRACKS = [
  { id: 't1', title: 'Midnight Ribbon Drift', artist: 'Ambient Synth', duration: '03:42', wave: 'sine', tempoMs: 480, notes: [220, 261.63, 329.63, 392, 329.63, 293.66, 261.63, 196, 220, 329.63, 440, 392] },
  { id: 't2', title: 'Crystal Silk Horizon', artist: 'Waveworks', duration: '04:15', wave: 'triangle', tempoMs: 340, notes: [293.66, 369.99, 440, 587.33, 440, 369.99, 329.63, 440, 554.37, 659.25, 554.37, 440] },
  { id: 't3', title: 'Anti-Gravity Pulse', artist: 'Velocity League', duration: '02:58', wave: 'sawtooth', tempoMs: 220, notes: [146.83, 146.83, 220, 196, 174.61, 146.83, 261.63, 220, 146.83, 293.66, 220, 174.61] },
  { id: 't4', title: 'Glass Nocturne', artist: 'Minimal Piano', duration: '05:10', wave: 'sine', tempoMs: 620, notes: [174.61, 220, 261.63, 349.23, 329.63, 261.63, 196, 246.94, 293.66, 392, 329.63, 261.63] },
  { id: 't5', title: 'Midnight Circuit', artist: 'Apex Sound', duration: '03:24', wave: 'square', tempoMs: 250, notes: [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 349.23, 440, 587.33, 440, 349.23] },
  { id: 't6', title: 'Abyssal Chimes', artist: 'Deep Current', duration: '04:48', wave: 'sine', tempoMs: 560, notes: [329.63, 440, 493.88, 659.25, 587.33, 493.88, 440, 329.63, 392, 493.88, 587.33, 440] }
];

export function drawProceduralArtwork(canvas, photo) {
  const ctx = canvas.getContext('2d');
  const w = (canvas.width = 960);
  const h = (canvas.height = 540);
  const [c0, c1, c2, c3] = photo.palette;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, c0);
  bg.addColorStop(0.55, c1);
  bg.addColorStop(1, c0);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (photo.style === 'city') {
    ctx.fillStyle = c2;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.arc(w * 0.72, h * 0.28, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 24; i++) {
      const bw = 28 + (i * 19) % 48;
      const bh = 110 + (i * 73) % 240;
      const bx = i * 42;
      ctx.fillStyle = 'rgba(6, 10, 22, 0.9)';
      ctx.fillRect(bx, h - bh, bw, bh);
      ctx.fillStyle = i % 2 === 0 ? c3 : c2;
      for (let wy = h - bh + 14; wy < h - 20; wy += 18) {
        if ((wy + i) % 3 !== 0) ctx.fillRect(bx + 6, wy, bw - 12, 4);
      }
    }
  } else if (photo.style === 'waves') {
    for (let l = 0; l < 6; l++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 12) {
        const y = h * (0.35 + l * 0.08) + Math.sin(x * 0.008 + l) * 44 + Math.cos(x * 0.015 - l) * 20;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = l % 2 === 0 ? c2 : c3;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (photo.style === 'orbit') {
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.2 + (i % 5) * 0.15})`;
      ctx.fillRect((i * 89) % w, (i * 53) % h, 2, 2);
    }
    const pGrad = ctx.createRadialGradient(w * 0.5, h * 1.15, 160, w * 0.5, h * 1.15, 480);
    pGrad.addColorStop(0, c3);
    pGrad.addColorStop(0.28, c2);
    pGrad.addColorStop(0.55, c1);
    pGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = pGrad;
    ctx.fillRect(0, 0, w, h);
  } else {
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      const cx = (i * 97) % w;
      const cy = (i * 61) % h;
      ctx.moveTo(cx, cy - 80);
      ctx.lineTo(cx + 90, cy + 70);
      ctx.lineTo(cx - 90, cy + 70);
      ctx.closePath();
      ctx.strokeStyle = i % 2 === 0 ? c2 : c3;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

export function renderPhotoModal(container, { startIndex = 0, showScreenshots = false, audio, showToast, onApplyWallpaper, onClose }) {
  const allItems = showScreenshots
    ? xmbState.data.screenshots.map(s => ({ ...s, isShot: true }))
    : [
        ...GALLERY_PHOTOS.map(p => ({ ...p, isShot: false })),
        ...xmbState.data.screenshots.map(s => ({ ...s, isShot: true }))
      ];

  if (allItems.length === 0) {
    container.innerHTML = `
      <div class="modal-header">
        <h2>Game Screenshots</h2>
        <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Close</button>
      </div>
      <div class="empty-state">No in-game screenshots yet! Launch any playable game and click <strong>📷 Snapshot</strong> or press <strong>H</strong> to capture one.</div>
    `;
    container.querySelector('#modal-close').addEventListener('click', onClose);
    return;
  }

  let idx = Math.min(startIndex, allItems.length - 1);
  let slideshowTimer = null;

  container.innerHTML = `
    <div class="modal-header">
      <div>
        <h2 id="photo-modal-title"></h2>
        <p class="modal-sub" id="photo-modal-sub"></p>
      </div>
      <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Close</button>
    </div>
    <div class="photo-stage">
      <canvas id="photo-canvas"></canvas>
      <img id="photo-img" class="hidden" style="width:100%;height:100%;object-fit:contain;background:#030712;" />
    </div>
    <div class="photo-bar">
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="ui-btn" id="photo-slide">▶ Slideshow</button>
        <button class="ui-btn primary" id="photo-wall">Set as Wallpaper</button>
        <button class="ui-btn" id="photo-clear-wall">Clear Wallpaper</button>
      </div>
      <div style="display:flex;gap:8px;">
        <button class="ui-btn" id="photo-prev">← Prev</button>
        <button class="ui-btn" id="photo-next">Next →</button>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#photo-canvas');
  const img = container.querySelector('#photo-img');
  const titleEl = container.querySelector('#photo-modal-title');
  const subEl = container.querySelector('#photo-modal-sub');
  const slideBtn = container.querySelector('#photo-slide');

  const update = () => {
    const item = allItems[idx];
    titleEl.textContent = item.title;
    subEl.textContent = `${item.isShot ? `Captured ${item.date}` : item.subtitle} (${idx + 1} / ${allItems.length})`;
    if (item.isShot) {
      canvas.classList.add('hidden');
      img.classList.remove('hidden');
      img.src = item.dataUrl;
    } else {
      img.classList.add('hidden');
      canvas.classList.remove('hidden');
      drawProceduralArtwork(canvas, item);
    }
  };

  container.querySelector('#photo-prev').addEventListener('click', () => {
    audio.playNav();
    idx = (idx - 1 + allItems.length) % allItems.length;
    update();
  });
  container.querySelector('#photo-next').addEventListener('click', () => {
    audio.playNav();
    idx = (idx + 1) % allItems.length;
    update();
  });
  slideBtn.addEventListener('click', () => {
    if (slideshowTimer) {
      clearInterval(slideshowTimer);
      slideshowTimer = null;
      slideBtn.textContent = '▶ Slideshow';
    } else {
      slideBtn.textContent = '⏸ Stop Slideshow';
      slideshowTimer = setInterval(() => {
        idx = (idx + 1) % allItems.length;
        update();
      }, 2600);
    }
  });
  container.querySelector('#photo-wall').addEventListener('click', () => {
    const item = allItems[idx];
    const dataUrl = item.isShot ? item.dataUrl : canvas.toDataURL('image/png');
    onApplyWallpaper(dataUrl, item.title);
    audio.playConfirm();
    showToast('Wallpaper Set', `${item.title} applied to background.`, '🖼');
  });
  container.querySelector('#photo-clear-wall').addEventListener('click', () => {
    onApplyWallpaper(null, null);
    audio.playBack();
    showToast('Wallpaper Cleared', 'Restored original Silk Wave.', '✦');
  });

  const cleanup = () => { if (slideshowTimer) clearInterval(slideshowTimer); };
  container.querySelector('#modal-close').addEventListener('click', () => { cleanup(); onClose(); });

  update();
  return cleanup;
}

export function renderMusicVisualizerModal(container, { trackIndex = 0, audio, onTrackChange, onClose }) {
  let idx = trackIndex;
  let vizMode = 'gaia';
  let running = true;
  let rafId = null;

  const startTrack = () => {
    const track = MUSIC_TRACKS[idx];
    audio.playTrack(track);
    onTrackChange(track);
  };

  if (!audio.currentTrack || audio.currentTrack.id !== MUSIC_TRACKS[idx].id) {
    startTrack();
  }

  container.innerHTML = `
    <div class="modal-header">
      <div>
        <h2 id="mv-title">${MUSIC_TRACKS[idx].title}</h2>
        <p class="modal-sub" id="mv-artist">${MUSIC_TRACKS[idx].artist} • Stereo Synth • Audio continues while browsing</p>
      </div>
      <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Minimize</button>
    </div>
    <div class="photo-stage" style="height:340px;">
      <canvas id="mv-canvas" width="800" height="340"></canvas>
    </div>
    <div class="photo-bar">
      <div style="display:flex;gap:8px;">
        <button class="chip-btn active" data-viz="gaia">🌍 Earth Globe</button>
        <button class="chip-btn" data-viz="bars">📊 Spectrum</button>
        <button class="chip-btn" data-viz="wave">〰 Silk Pulse</button>
      </div>
      <div style="display:flex;gap:8px;">
        <button class="ui-btn" id="mv-prev">⏮ Prev</button>
        <button class="ui-btn primary" id="mv-toggle">⏹ Stop</button>
        <button class="ui-btn" id="mv-next">Next ⏭</button>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#mv-canvas');
  const ctx = canvas.getContext('2d');
  const titleEl = container.querySelector('#mv-title');
  const artistEl = container.querySelector('#mv-artist');
  const toggleBtn = container.querySelector('#mv-toggle');

  const syncMeta = () => {
    const t = MUSIC_TRACKS[idx];
    titleEl.textContent = t.title;
    artistEl.textContent = `${t.artist} • ${t.duration} • Stereo Synth`;
    toggleBtn.textContent = audio.currentTrack ? '⏹ Stop' : '▶ Play';
  };

  container.querySelectorAll('[data-viz]').forEach(btn => {
    btn.addEventListener('click', () => {
      vizMode = btn.dataset.viz;
      container.querySelectorAll('[data-viz]').forEach(b => b.classList.toggle('active', b === btn));
    });
  });
  container.querySelector('#mv-prev').addEventListener('click', () => {
    idx = (idx - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
    startTrack();
    syncMeta();
  });
  container.querySelector('#mv-next').addEventListener('click', () => {
    idx = (idx + 1) % MUSIC_TRACKS.length;
    startTrack();
    syncMeta();
  });
  toggleBtn.addEventListener('click', () => {
    if (audio.currentTrack) { audio.stopMusic(); onTrackChange(null); }
    else startTrack();
    syncMeta();
  });

  let t = 0;
  function drawViz() {
    if (!running) return;
    t += 0.018;
    const data = audio.getVisualizerData();
    const energy = audio.getAudioEnergy();
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#030816';
    ctx.fillRect(0, 0, w, h);

    if (vizMode === 'gaia') {
      for (let i = 0; i < 80; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.25 + (i % 4) * 0.18})`;
        ctx.fillRect((i * 103) % w, (i * 67) % h, 1.8, 1.8);
      }
      const r = 108 + energy * 18;
      const g = ctx.createRadialGradient(w / 2 - 35, h / 2 - 30, 12, w / 2, h / 2, r + 35);
      g.addColorStop(0, '#60a5fa');
      g.addColorStop(0.55, '#1d4ed8');
      g.addColorStop(0.85, '#0c1f4a');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, r + 32, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(186, 230, 253, 0.32)';
      ctx.lineWidth = 1.2;
      for (let lon = 0; lon < 8; lon++) {
        const a = (lon / 8) * Math.PI + t * 0.35;
        ctx.beginPath();
        ctx.ellipse(w / 2, h / 2, Math.abs(Math.cos(a)) * r, r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let lat = -2; lat <= 2; lat++) {
        const ly = h / 2 + lat * 32;
        const lr = Math.sqrt(Math.max(0, r * r - (lat * 32) ** 2));
        ctx.beginPath();
        ctx.ellipse(w / 2, ly, lr, lr * 0.16, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (vizMode === 'bars') {
      const bins = 36;
      const bw = (w - 80) / bins;
      for (let i = 0; i < bins; i++) {
        const v = data ? data[i % data.length] / 255 : (0.15 + 0.15 * Math.sin(t * 4 + i * 0.4));
        const bh = Math.max(8, v * (h - 70));
        const grad = ctx.createLinearGradient(0, h - bh, 0, h);
        grad.addColorStop(0, '#38bdf8');
        grad.addColorStop(1, '#1d4ed8');
        ctx.fillStyle = grad;
        ctx.fillRect(40 + i * bw, h - 24 - bh, bw - 5, bh);
      }
    } else {
      for (let l = 0; l < 4; l++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 10) {
          const amp = (28 + energy * 85) * (1 - l * 0.18);
          const y = h / 2 + Math.sin(x * 0.012 + t * (2 + l * 0.4)) * amp;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = l % 2 === 0 ? '#7dd3fc' : '#a78bfa';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }

    rafId = requestAnimationFrame(drawViz);
  }
  rafId = requestAnimationFrame(drawViz);

  const cleanup = () => { running = false; if (rafId) cancelAnimationFrame(rafId); };
  container.querySelector('#modal-close').addEventListener('click', () => { cleanup(); onClose(); });
  return cleanup;
}

export function renderVideoPlayerModal(container, { title, mode = 'shader', onClose }) {
  let playing = true;
  let speed = 1;
  let t = 0;
  let running = true;
  let rafId = null;

  container.innerHTML = `
    <div class="modal-header">
      <div>
        <h2>${title}</h2>
        <p class="modal-sub">HD 1080p • 60 FPS Procedural Video Showcase</p>
      </div>
      <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Close</button>
    </div>
    <div class="photo-stage" style="height:360px;">
      <canvas id="vid-canvas" width="800" height="360"></canvas>
    </div>
    <div class="photo-bar">
      <div style="display:flex;gap:8px;align-items:center;">
        <button class="ui-btn primary" id="vid-play">⏸ Pause</button>
        <button class="ui-btn" id="vid-spd">Speed: 1x</button>
      </div>
      <span id="vid-tc" class="mono" style="color:rgba(255,255,255,0.7);">00:00 / 02:00</span>
    </div>
  `;

  const canvas = container.querySelector('#vid-canvas');
  const ctx = canvas.getContext('2d');
  const tcEl = container.querySelector('#vid-tc');
  const playBtn = container.querySelector('#vid-play');
  const spdBtn = container.querySelector('#vid-spd');

  playBtn.addEventListener('click', () => { playing = !playing; playBtn.textContent = playing ? '⏸ Pause' : '▶ Play'; });
  spdBtn.addEventListener('click', () => { speed = speed === 1 ? 2 : 1; spdBtn.textContent = `Speed: ${speed}x`; });

  function loop() {
    if (!running) return;
    if (playing) t += 0.016 * speed;
    const secs = Math.floor(t) % 120;
    tcEl.textContent = `0${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} / 02:00`;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#030714';
    ctx.fillRect(0, 0, w, h);

    if (mode === 'shader') {
      for (let i = 0; i < 18; i++) {
        const z = ((i * 0.14 - t * 0.45) % 2.4 + 2.4) % 2.4;
        const r = 18 + Math.pow(z, 2.2) * 58;
        ctx.strokeStyle = `hsla(${(i * 22 + t * 40) % 360}, 85%, 65%, ${Math.max(0, 1 - z / 2.4)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(w / 2 + Math.sin(t + i * 0.3) * 45, h / 2 + Math.cos(t * 0.8 + i * 0.2) * 28, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      for (let i = 0; i < 100; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillRect(((i * 97 - t * 25) % w + w) % w, (i * 41) % h, 2, 2);
      }
      const g = ctx.createRadialGradient(w * 0.5, h * 1.28, 180, w * 0.5, h * 1.28, 430);
      g.addColorStop(0, '#93c5fd');
      g.addColorStop(0.35, '#2563eb');
      g.addColorStop(0.7, '#0f172a');
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  const cleanup = () => { running = false; if (rafId) cancelAnimationFrame(rafId); };
  container.querySelector('#modal-close').addEventListener('click', () => { cleanup(); onClose(); });
  return cleanup;
}
