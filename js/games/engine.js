// ============================================================================
// Playable Game Host Engine (In-Game Menu, Pause, Screenshots, Local Saves)
// ============================================================================

import { xmbState } from '../state.js';
import { showInGameOverlay } from '../overlays.js';

export function mountPlayableGame({
  container,
  title,
  controlsHint,
  width = 800,
  height = 440,
  audio,
  showToast,
  onOpenTrophies,
  onStopMusic,
  onQuit,
  createGame
}) {
  xmbState.setInGame(true, title);

  container.innerHTML = `
    <div class="game-host-header">
      <div>
        <h2>${title}</h2>
        <p class="modal-sub">${controlsHint}</p>
      </div>
      <div class="game-host-actions">
        <button class="ui-btn" id="game-btn-shot" title="Capture Screenshot">📷 Snapshot</button>
        <button class="ui-btn primary" id="game-btn-menu" title="Open In-Game Menu (H)"><span class="menu-mini-badge">⌂</span> Menu (H)</button>
      </div>
    </div>
    <div class="game-hud-strip" id="game-hud-strip"></div>
    <div class="game-canvas-frame">
      <canvas id="active-game-canvas" width="${width}" height="${height}"></canvas>
    </div>
  `;

  const canvas = container.querySelector('#active-game-canvas');
  const ctx = canvas.getContext('2d');
  const hudStrip = container.querySelector('#game-hud-strip');

  let running = true;
  let paused = false;
  let closeInGameOverlay = null;
  let rafId = null;
  let lastTime = performance.now();

  const api = {
    canvas,
    ctx,
    width,
    height,
    audio,
    setHud(html) { hudStrip.innerHTML = html; },
    unlockTrophy(id) { xmbState.unlockTrophy(id); },
    getSave(key) { return xmbState.data.saves[key] || {}; },
    updateSave(key, patch) { xmbState.updateSave(key, patch); }
  };

  const game = createGame(api);

  const captureScreenshot = () => {
    try {
      const dataUrl = canvas.toDataURL('image/png');
      xmbState.addScreenshot(title, dataUrl);
      audio.playScreenshot();
      showToast('Screenshot Saved', 'Saved to Photo › Game Screenshots', '📷');
    } catch {
      showToast('Screenshot', 'Captured frame!', '📷');
    }
  };

  const toggleInGameMenu = () => {
    if (!running) return;
    if (paused && closeInGameOverlay) {
      closeInGameOverlay();
      closeInGameOverlay = null;
      paused = false;
      lastTime = performance.now();
      audio.playBack();
      return;
    }
    paused = true;
    audio.playOptions();
    closeInGameOverlay = showInGameOverlay({
      gameTitle: title,
      currentTrackName: audio.currentTrack?.title || null,
      onResume: () => {
        closeInGameOverlay = null;
        paused = false;
        lastTime = performance.now();
      },
      onScreenshot: captureScreenshot,
      onOpenTrophies: () => {
        cleanup();
        onOpenTrophies();
      },
      onStopMusic,
      onQuit: () => {
        cleanup();
        onQuit();
      }
    });
  };

  const onKeyDown = (e) => {
    if (e.key === 'h' || e.key === 'H' || e.key === 'Home' || e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      toggleInGameMenu();
      return;
    }
    if (!paused && game.onKeyDown) game.onKeyDown(e);
  };

  const onKeyUp = (e) => {
    if (!paused && game.onKeyUp) game.onKeyUp(e);
  };

  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);

  container.querySelector('#game-btn-menu').addEventListener('click', toggleInGameMenu);
  container.querySelector('#game-btn-shot').addEventListener('click', captureScreenshot);

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!paused) {
      game.update(dt);
      game.draw(ctx);
    }
    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);

  function cleanup() {
    if (!running) return;
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    if (closeInGameOverlay) {
      closeInGameOverlay();
      closeInGameOverlay = null;
    }
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('keyup', onKeyUp, true);
    if (game.destroy) game.destroy();
    xmbState.setInGame(false, null);
  }

  return cleanup;
}
