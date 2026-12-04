// ============================================================================
// System Dialogs, Progress Bars & In-Game Overlay Menu
// ============================================================================

import { xmbState } from './state.js';

export function showConfirmDialog({ title, message, confirmLabel = 'Yes', cancelLabel = 'No' }) {
  return new Promise((resolve) => {
    const host = document.getElementById('sys-dialog');
    host.innerHTML = `
      <div class="sys-dialog-backdrop"></div>
      <div class="sys-dialog-box">
        <h3>${title}</h3>
        <p>${message}</p>
        <div class="sys-dialog-actions">
          <button class="ui-btn primary" id="dlg-yes"><span class="ctrl-btn btn-ok">✕</span> ${confirmLabel}</button>
          <button class="ui-btn" id="dlg-no"><span class="ctrl-btn btn-back">○</span> ${cancelLabel}</button>
        </div>
      </div>
    `;
    host.classList.remove('hidden');

    const finish = (val) => {
      host.classList.add('hidden');
      host.innerHTML = '';
      resolve(val);
    };

    host.querySelector('#dlg-yes').addEventListener('click', () => finish(true));
    host.querySelector('#dlg-no').addEventListener('click', () => finish(false));
  });
}

export function showPromptDialog({ title, message, placeholder = '', defaultValue = '', confirmLabel = 'OK' }) {
  return new Promise((resolve) => {
    const host = document.getElementById('sys-dialog');
    host.innerHTML = `
      <div class="sys-dialog-backdrop"></div>
      <div class="sys-dialog-box">
        <h3>${title}</h3>
        <p>${message}</p>
        <input type="text" id="dlg-input" class="ui-text-input" placeholder="${placeholder}" value="${defaultValue}" maxlength="60" />
        <div class="sys-dialog-actions">
          <button class="ui-btn primary" id="dlg-ok"><span class="ctrl-btn btn-ok">✕</span> ${confirmLabel}</button>
          <button class="ui-btn" id="dlg-cancel"><span class="ctrl-btn btn-back">○</span> Cancel</button>
        </div>
      </div>
    `;
    host.classList.remove('hidden');
    const input = host.querySelector('#dlg-input');
    input.focus();
    input.select();

    const finish = (val) => {
      host.classList.add('hidden');
      host.innerHTML = '';
      resolve(val);
    };

    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') finish(input.value.trim() || null);
      if (e.key === 'Escape') finish(null);
    });
    host.querySelector('#dlg-ok').addEventListener('click', () => finish(input.value.trim() || null));
    host.querySelector('#dlg-cancel').addEventListener('click', () => finish(null));
  });
}

export function runProgressTask({ title, subtitle, durationMs = 1100, speedLabel = 'Processing...' }) {
  return new Promise((resolve) => {
    const host = document.getElementById('sys-progress');
    host.innerHTML = `
      <div class="sys-dialog-backdrop"></div>
      <div class="sys-dialog-box">
        <h3>${title}</h3>
        <p>${subtitle}</p>
        <div class="sys-progress-track"><div class="sys-progress-fill" id="prog-fill"></div></div>
        <div class="sys-progress-meta">
          <span id="prog-pct">0%</span>
          <span>${speedLabel}</span>
        </div>
      </div>
    `;
    host.classList.remove('hidden');

    const fill = host.querySelector('#prog-fill');
    const pctEl = host.querySelector('#prog-pct');
    const start = performance.now();

    function step(now) {
      const p = Math.min(1, (now - start) / durationMs);
      const pct = Math.min(100, Math.round(p * 100));
      fill.style.width = `${pct}%`;
      pctEl.textContent = `${pct}%`;
      if (p < 1) requestAnimationFrame(step);
      else {
        setTimeout(() => {
          host.classList.add('hidden');
          host.innerHTML = '';
          resolve(true);
        }, 200);
      }
    }
    requestAnimationFrame(step);
  });
}

export function showInGameOverlay({ gameTitle, onResume, onQuit, onScreenshot, onOpenTrophies, onStopMusic, currentTrackName }) {
  const host = document.getElementById('ingame-menu');
  const stats = xmbState.getTrophyStats();

  host.innerHTML = `
    <div class="ingame-menu-panel">
      <div class="ingame-menu-header">
        <div class="home-pill-logo">⌂</div>
        <div>
          <h2>In-Game Menu</h2>
          <p>${gameTitle} • Paused</p>
        </div>
      </div>

      <div class="ingame-menu-grid">
        <button class="igx-btn primary" id="igx-resume">
          <strong>▶ Resume Game</strong>
          <span>Return immediately to ${gameTitle}</span>
        </button>
        <button class="igx-btn" id="igx-shot">
          <strong>📷 Capture Screenshot</strong>
          <span>Save frame to Photo › Game Screenshots</span>
        </button>
        <button class="igx-btn" id="igx-trophies">
          <strong>🏆 Trophy Collection</strong>
          <span>Level ${stats.level} • ${stats.total} Unlocked</span>
        </button>
        <button class="igx-btn" id="igx-music">
          <strong>♪ Background Music</strong>
          <span>${currentTrackName ? `Playing: ${currentTrackName} (Click to Stop)` : 'No track active'}</span>
        </button>
        <button class="igx-btn danger" id="igx-quit">
          <strong>✕ Quit Game</strong>
          <span>Return to Cross-Media Bar homescreen</span>
        </button>
      </div>
    </div>
  `;
  host.classList.remove('hidden');

  const close = () => {
    host.classList.add('hidden');
    host.innerHTML = '';
  };

  host.querySelector('#igx-resume').addEventListener('click', () => { close(); onResume(); });
  host.querySelector('#igx-shot').addEventListener('click', () => { close(); onScreenshot(); onResume(); });
  host.querySelector('#igx-trophies').addEventListener('click', () => { close(); onOpenTrophies(); });
  host.querySelector('#igx-music').addEventListener('click', () => { onStopMusic(); close(); onResume(); });
  host.querySelector('#igx-quit').addEventListener('click', () => { close(); onQuit(); });

  return close;
}
