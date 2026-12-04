// ============================================================================
// Network Apps: Embedded Browser, World Earth Globe, Connection Diagnostics
// ============================================================================

import { xmbState } from '../state.js';

const BOOKMARKS = [
  { id: 'home', title: 'XMB Web Guide', url: 'https://xmb.local/guide' },
  { id: 'controls', title: 'Controls & Shortcuts', url: 'https://xmb.local/controls' },
  { id: 'about', title: 'About & Disclaimer', url: 'https://xmb.local/about' }
];

export function renderBrowserModal(container, { audio, onClose }) {
  let activePage = 'home';

  const render = () => {
    const bm = BOOKMARKS.find(b => b.id === activePage) || BOOKMARKS[0];
    container.innerHTML = `
      <div class="modal-header">
        <div>
          <h2>Internet Browser</h2>
          <p class="modal-sub">Embedded Web Console Portal</p>
        </div>
        <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Close</button>
      </div>

      <div class="browser-bar">
        <input class="ui-text-input compact" value="${bm.url}" readonly />
        <div class="browser-bookmarks">
          ${BOOKMARKS.map(b => `
            <button class="chip-btn ${b.id === activePage ? 'active' : ''}" data-bm="${b.id}">${b.title}</button>
          `).join('')}
        </div>
      </div>

      <div class="browser-viewport">
        ${activePage === 'home' ? `
          <h3>Welcome to Cross-Media Bar (Web Edition)</h3>
          <p style="color:rgba(255,255,255,0.78);margin:10px 0;line-height:1.55;">
            Explore all 9 horizontal media columns — Users, Settings, Photo, Music, Video, Game, Network, Store, and Friends.
            Launch any of the 6 built-in arcade games directly in your browser, customize the animated silk wave in Theme Settings,
            or play synthesized music with real-time FFT visualizers.
          </p>
        ` : activePage === 'controls' ? `
          <h3>Keyboard, Mouse & Gamepad Controls</h3>
          <table class="sysinfo-table" style="margin-top:8px;">
            <tr><td>Navigate XMB</td><td>Arrow Keys / WASD / Mouse Click & Wheel / Gamepad</td></tr>
            <tr><td>Select / Confirm</td><td>Enter / Space / X</td></tr>
            <tr><td>Back / Close</td><td>Escape / Backspace / C</td></tr>
            <tr><td>Options Drawer</td><td>T / Tab / Right-Click</td></tr>
            <tr><td>In-Game Menu</td><td>Press H (or Escape) inside any game to pause or capture screenshots</td></tr>
          </table>
        ` : `
          <h3>Independent Project Notice</h3>
          <p style="color:rgba(255,255,255,0.8);margin:10px 0;line-height:1.6;">
            This project is an independent open-source HTML5/CSS/JavaScript UI study inspired by classic horizontal/vertical cross-media bar interfaces.
            It has <strong>no affiliation with, sponsorship from, or endorsement by Sony</strong> or any third-party hardware/game publisher.
            All visuals, audio, and mini-games are procedurally generated in standard web technologies.
          </p>
        `}
      </div>
    `;

    container.querySelector('#modal-close').addEventListener('click', onClose);
    container.querySelectorAll('[data-bm]').forEach(btn => {
      btn.addEventListener('click', () => {
        audio.playNav();
        activePage = btn.dataset.bm;
        render();
      });
    });
  };

  render();
}

export function renderEarthGlobeModal(container, { onClose }) {
  let running = true;
  let rafId = null;
  let rot = 0;

  const cities = [
    { name: 'Tokyo', lat: 0.62, lon: 2.44, temp: '14°C Clear' },
    { name: 'New York', lat: 0.71, lon: -1.29, temp: '8°C Cloudy' },
    { name: 'London', lat: 0.90, lon: -0.02, temp: '10°C Light Rain' },
    { name: 'Sydney', lat: -0.59, lon: 2.64, temp: '24°C Sunny' },
    { name: 'São Paulo', lat: -0.41, lon: -0.81, temp: '22°C Fair' }
  ];

  container.innerHTML = `
    <div class="modal-header">
      <div>
        <h2>World Earth Globe</h2>
        <p class="modal-sub">Interactive 3D-Projected Rotating Globe & Live City Markers</p>
      </div>
      <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Exit</button>
    </div>
    <div class="photo-stage" style="height:370px;">
      <canvas id="globe-canvas" width="800" height="370"></canvas>
    </div>
    <div class="photo-bar">
      <span>Projection: <strong>Real-Time 3D Spherical Canvas</strong></span>
      <span>Active Cities: <strong>${cities.length}</strong></span>
    </div>
  `;

  const canvas = container.querySelector('#globe-canvas');
  const ctx = canvas.getContext('2d');

  function loop() {
    if (!running) return;
    rot += 0.008;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = 135;

    ctx.fillStyle = '#020612';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.25 + (i % 4) * 0.16})`;
      ctx.fillRect((i * 113) % w, (i * 59) % h, 1.8, 1.8);
    }

    const g = ctx.createRadialGradient(cx - 40, cy - 35, 16, cx, cy, r + 28);
    g.addColorStop(0, '#38bdf8');
    g.addColorStop(0.55, '#1e3a8a');
    g.addColorStop(0.85, '#0a1433');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI + rot;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.abs(Math.cos(a)) * r, r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let lat = -3; lat <= 3; lat++) {
      const ly = cy + lat * 32;
      const lr = Math.sqrt(Math.max(0, r * r - (lat * 32) ** 2));
      ctx.beginPath();
      ctx.ellipse(cx, ly, lr, lr * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const c of cities) {
      const lon = c.lon + rot;
      const z = Math.cos(c.lat) * Math.cos(lon);
      if (z > 0) {
        const x = cx + Math.cos(c.lat) * Math.sin(lon) * r;
        const y = cy - Math.sin(c.lat) * r;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '500 12px Helvetica Neue, sans-serif';
        ctx.fillText(`${c.name} (${c.temp})`, x + 9, y + 4);
      }
    }

    rafId = requestAnimationFrame(loop);
  }
  rafId = requestAnimationFrame(loop);

  const cleanup = () => { running = false; if (rafId) cancelAnimationFrame(rafId); };
  container.querySelector('#modal-close').addEventListener('click', () => { cleanup(); onClose(); });
  return cleanup;
}

export function renderNetworkTestModal(container, { audio, onClose }) {
  const steps = [
    ['Browser Connectivity', navigator.onLine ? 'Online' : 'Offline'],
    ['Local Storage Persistence', 'Available'],
    ['Online Profile Status', xmbState.data.onlineSignedIn ? 'Connected' : 'Offline Mode'],
    ['Web Audio Synthesizer', 'Ready'],
    ['Gamepad API', navigator.getGamepads ? 'Supported' : 'Unavailable']
  ];

  let revealed = 0;
  container.innerHTML = `
    <div class="modal-header">
      <h2>Internet Connection Test</h2>
      <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Close</button>
    </div>
    <table class="sysinfo-table" id="net-test-table"></table>
  `;

  const table = container.querySelector('#net-test-table');
  const timer = setInterval(() => {
    revealed++;
    table.innerHTML = steps.slice(0, revealed).map(([k, v]) => `
      <tr><td>${k}</td><td style="color:#67e8f9;">${v}</td></tr>
    `).join('');
    audio.playNav();
    if (revealed >= steps.length) clearInterval(timer);
  }, 280);

  const cleanup = () => clearInterval(timer);
  container.querySelector('#modal-close').addEventListener('click', () => { cleanup(); onClose(); });
  return cleanup;
}
