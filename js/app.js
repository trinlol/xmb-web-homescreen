// ============================================================================
// Cross-Media Bar (XMB) — Master UI Controller
// ============================================================================

import { xmbState } from './state.js';
import { WaveRenderer, WAVE_THEMES } from './wave.js';
import { XmbAudioEngine } from './audio.js';
import { buildXmbCategories, ICONS } from './data.js';
import {
  showConfirmDialog,
  showPromptDialog,
  runProgressTask
} from './overlays.js';

import { renderPhotoModal, renderMusicVisualizerModal, renderVideoPlayerModal } from './apps/media.js';
import { renderBrowserModal, renderEarthGlobeModal, renderNetworkTestModal } from './apps/network.js';
import { renderStoreModal, renderTrophyCollectionModal, renderMessagesModal, renderSavedDataModal } from './apps/social.js';

import { mountPlayableGame } from './games/engine.js';
import { createZoneRacerGame } from './games/zone_racer.js';
import { createOrbitalBlasterGame } from './games/orbital_blaster.js';
import { createAbyssalDriftGame } from './games/abyssal_drift.js';
import { createNeonBlocksGame } from './games/neon_blocks.js';
import { createApexTrialGame } from './games/apex_trial.js';
import { renderArcadePackModal } from './games/arcade_pack.js';

const wave = new WaveRenderer(document.getElementById('wave-canvas'));
const audio = new XmbAudioEngine();

wave.setTheme(xmbState.data.waveTheme);
wave.setWaveStyle(xmbState.data.waveStyle);
wave.setSparkles(xmbState.data.waveSparkles);
wave.setSpeed(xmbState.data.waveSpeed);
wave.setBrightness(xmbState.data.waveBrightness);
audio.setKeyTones(xmbState.data.keyTones);

const bootScreen = document.getElementById('boot-screen');
const xmbRoot = document.getElementById('xmb-root');
const xmbStage = document.getElementById('xmb-stage');
const categoriesEl = document.getElementById('xmb-categories');
const itemsEl = document.getElementById('xmb-items');
const previewEl = document.getElementById('xmb-preview');
const dynamicBackdrop = document.getElementById('dynamic-backdrop');
const wallpaperLayer = document.getElementById('wallpaper-layer');
const scanlineOverlay = document.getElementById('scanline-overlay');

const submenuEl = document.getElementById('xmb-submenu');
const submenuIconEl = document.getElementById('submenu-icon');
const submenuTitleEl = document.getElementById('submenu-title');
const submenuSubEl = document.getElementById('submenu-subtitle');
const submenuListEl = document.getElementById('submenu-list');

const optionsDrawer = document.getElementById('options-drawer');
const optionsListEl = document.getElementById('options-list');

const hudDate = document.getElementById('hud-date');
const hudTime = document.getElementById('hud-time');
const hudSpinner = document.getElementById('hud-spinner');
const hudUsername = document.getElementById('hud-username');
const hudAvatar = document.getElementById('hud-avatar');
const hudMusic = document.getElementById('hud-music');
const hudMusicTitle = document.getElementById('hud-music-title');
const footerBreadcrumb = document.getElementById('footer-breadcrumb');

const toastEl = document.getElementById('xmb-toast');
const toastIcon = document.getElementById('toast-icon');
const toastTitle = document.getElementById('toast-title');
const toastSub = document.getElementById('toast-subtitle');

const appModal = document.getElementById('app-modal');
const appModalContent = document.getElementById('app-modal-content');
const gameBootOverlay = document.getElementById('game-boot-overlay');
const gameBootTitle = document.getElementById('game-boot-title');

scanlineOverlay.classList.toggle('hidden', !xmbState.data.scanlines);

const runtime = {
  booted: false,
  catIndex: 5, // Game column
  itemIndices: {},
  playingTrackId: null,
  activeSubmenu: null,
  submenuIndex: 0,
  optionsOpen: false,
  optionsIndex: 0,
  modalOpen: false,
  modalCleanup: null
};

let categories = buildXmbCategories(runtime);
let toastTimer = null;

setInterval(() => {
  wave.setAudioEnergy(audio.getAudioEnergy());
}, 60);

function pulseSpinner() {
  hudSpinner.classList.add('active');
  clearTimeout(pulseSpinner._t);
  pulseSpinner._t = setTimeout(() => hudSpinner.classList.remove('active'), 340);
}

function showToast(title, subtitle, icon = '✦', playTrophySound = false) {
  toastIcon.textContent = icon;
  toastTitle.textContent = title;
  toastSub.textContent = subtitle;
  toastEl.classList.remove('hidden');
  if (playTrophySound) audio.playTrophy();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3800);
}

xmbState.onTrophyUnlock((def) => {
  const icons = { platinum: '🏆', gold: '🥇', silver: '🥈', bronze: '🥉' };
  showToast(`Trophy Earned! — ${def.title}`, `${def.game} (${def.grade.toUpperCase()})`, icons[def.grade] || '🏆', true);
});

xmbState.subscribe(() => {
  const user = xmbState.getActiveUser();
  hudUsername.textContent = user.name;
  hudAvatar.textContent = user.avatar;
  hudAvatar.style.background = user.color;
});

function updateClock() {
  const now = new Date();
  hudDate.textContent = `${now.getMonth() + 1}/${now.getDate()}`;
  hudTime.textContent = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
updateClock();
setInterval(updateClock, 10000);

function applyWallpaper(dataUrl) {
  if (!dataUrl) {
    wallpaperLayer.classList.add('hidden');
    wallpaperLayer.style.backgroundImage = '';
  } else {
    wallpaperLayer.style.backgroundImage = `url(${dataUrl})`;
    wallpaperLayer.classList.remove('hidden');
  }
}

function onTrackChange(track) {
  if (!track) {
    runtime.playingTrackId = null;
    hudMusic.classList.add('hidden');
  } else {
    runtime.playingTrackId = track.id;
    hudMusicTitle.textContent = track.title;
    hudMusic.classList.remove('hidden');
  }
  if (runtime.booted && !runtime.modalOpen) syncXmbView();
}

hudMusic.addEventListener('click', () => {
  if (!runtime.booted || runtime.modalOpen) return;
  openModal((c, close) => renderMusicVisualizerModal(c, { trackIndex: 0, audio, onTrackChange, onClose: close }));
});

function getActiveCategory() { return categories[runtime.catIndex]; }
function getActiveItemIndex(catId = getActiveCategory().id) {
  const cat = categories.find(c => c.id === catId) || getActiveCategory();
  const raw = runtime.itemIndices[cat.id] ?? 0;
  return Math.max(0, Math.min(raw, cat.items.length - 1));
}
function getActiveItem() {
  const cat = getActiveCategory();
  return cat.items[getActiveItemIndex(cat.id)] || cat.items[0];
}
function getSlotSizes() {
  const cs = getComputedStyle(document.documentElement);
  return {
    catSlot: parseFloat(cs.getPropertyValue('--cat-slot')) || 118,
    itemSlot: parseFloat(cs.getPropertyValue('--item-slot')) || 72
  };
}

function renderCategories() {
  categories = buildXmbCategories(runtime);
  categoriesEl.innerHTML = categories.map((cat, idx) => `
    <div class="xmb-cat ${idx === runtime.catIndex ? 'active' : ''}" data-cat-idx="${idx}" role="tab" aria-label="${cat.label}" aria-selected="${idx === runtime.catIndex}">
      <div class="xmb-cat-icon">${cat.icon}</div>
      <div class="xmb-cat-label">${cat.label}</div>
    </div>
  `).join('');

  categoriesEl.querySelectorAll('.xmb-cat').forEach((el) => {
    el.addEventListener('click', () => {
      if (runtime.activeSubmenu || runtime.modalOpen) return;
      const idx = Number(el.dataset.catIdx);
      if (idx !== runtime.catIndex) {
        runtime.catIndex = idx;
        audio.playNav();
        syncXmbView();
      }
    });
  });
  updateCategoryTrackPosition();
}

function updateCategoryTrackPosition() {
  const { catSlot } = getSlotSizes();
  categoriesEl.style.transform = `translateX(${-runtime.catIndex * catSlot}px)`;
  categoriesEl.querySelectorAll('.xmb-cat').forEach((el, idx) => {
    el.classList.toggle('active', idx === runtime.catIndex);
    el.setAttribute('aria-selected', String(idx === runtime.catIndex));
  });
}

function renderItems() {
  const cat = getActiveCategory();
  const activeIdx = getActiveItemIndex(cat.id);
  runtime.itemIndices[cat.id] = activeIdx;

  itemsEl.innerHTML = cat.items.map((item, idx) => {
    const isAbove = idx < activeIdx;
    const isActive = idx === activeIdx;
    const statusDot = item.status ? `<span class="status-dot status-${item.status}"></span>` : '';
    const iconHtml = item.gameCover
      ? `<div class="xmb-item-icon game-cover" style="background:${item.gameCover.accent}">${item.gameCover.short}</div>`
      : `<div class="xmb-item-icon">${item.icon || ICONS.spark}</div>`;

    return `
      <div class="xmb-item ${isActive ? 'active' : ''} ${isAbove ? 'above-bar' : ''}" data-item-idx="${idx}" role="menuitem">
        ${iconHtml}
        <div class="xmb-item-meta">
          <div class="xmb-item-title">${item.title}</div>
          <div class="xmb-item-sub">${statusDot}${item.subtitle}</div>
        </div>
      </div>
    `;
  }).join('');

  itemsEl.querySelectorAll('.xmb-item').forEach((el) => {
    el.addEventListener('click', () => {
      if (runtime.activeSubmenu || runtime.modalOpen) return;
      const idx = Number(el.dataset.itemIdx);
      if (idx === getActiveItemIndex()) {
        activateCurrentItem();
      } else {
        runtime.itemIndices[cat.id] = idx;
        audio.playNav();
        updateItemTrackPosition();
        renderPreview();
      }
    });
  });

  updateItemTrackPosition();
  renderPreview();
}

function updateItemTrackPosition() {
  const cat = getActiveCategory();
  const activeIdx = getActiveItemIndex(cat.id);
  const { itemSlot } = getSlotSizes();
  itemsEl.style.transform = `translateY(${-activeIdx * itemSlot}px)`;

  itemsEl.querySelectorAll('.xmb-item').forEach((el, idx) => {
    el.classList.toggle('active', idx === activeIdx);
    el.classList.toggle('above-bar', idx < activeIdx);
    if (idx < activeIdx) el.style.transform = 'translateY(-112px) scale(0.92)';
    else if (idx === activeIdx) el.style.transform = 'translateY(0) scale(1.03)';
    else el.style.transform = 'translateY(0) scale(0.94)';
  });
}

function renderPreview() {
  const item = getActiveItem();
  const cat = getActiveCategory();
  footerBreadcrumb.textContent = `${cat.label}  ›  ${item ? item.title : ''}`;

  if (item?.backdrop) {
    dynamicBackdrop.style.backgroundImage = item.backdrop;
    dynamicBackdrop.classList.add('visible');
  } else {
    dynamicBackdrop.classList.remove('visible');
  }

  if (!item?.preview) {
    previewEl.classList.add('hidden');
    return;
  }

  const p = item.preview;
  const metaEntries = Object.entries(p.meta || {})
    .map(([k, v]) => `<div>${k}<strong>${v}</strong></div>`)
    .join('');

  previewEl.innerHTML = `
    <div class="preview-banner" style="background:${p.accent}">
      <span class="preview-badge">${p.badge}</span>
      <div class="preview-title">${p.title}</div>
    </div>
    <p class="preview-desc">${p.desc}</p>
    <div class="preview-meta-grid">${metaEntries}</div>
  `;
  previewEl.classList.remove('hidden');
}

function syncXmbView() {
  pulseSpinner();
  renderCategories();
  renderItems();
}

// ---------- Submenus (Theme, Sound, Display, System) ----------
function getSubmenuConfig(key) {
  const d = xmbState.data;

  if (key === 'theme') {
    const availableThemes = d.unlockedThemes.filter(k => WAVE_THEMES[k]);
    return {
      title: 'Theme Settings',
      subtitle: 'Customize Silk Wave Colors, Style & Sparkles (Unlock more in Store)',
      icon: ICONS.palette,
      rows: [
        ...availableThemes.map(tKey => {
          const tVal = WAVE_THEMES[tKey];
          return {
            label: tVal.name,
            swatch: tVal.swatch,
            value: d.waveTheme === tKey ? 'Active' : '',
            onSelect: () => {
              d.waveTheme = tKey;
              wave.setTheme(tKey);
              xmbState.save();
              xmbState.unlockTrophy('sys_theme');
              showToast('Theme Applied', tVal.name, '✦');
            }
          };
        }),
        {
          label: 'Wave Style',
          value: d.waveStyle === 'slim' ? 'Slender Ribbon' : 'Classic Silk Mesh',
          onSelect: () => {
            d.waveStyle = d.waveStyle === 'slim' ? 'classic' : 'slim';
            wave.setWaveStyle(d.waveStyle);
            xmbState.save();
          }
        },
        {
          label: 'Floating Sparkles',
          value: d.waveSparkles ? 'On' : 'Off',
          onSelect: () => { d.waveSparkles = !d.waveSparkles; wave.setSparkles(d.waveSparkles); xmbState.save(); }
        },
        {
          label: 'Wave Motion Speed',
          value: d.waveSpeed === 1 ? 'Normal' : d.waveSpeed > 1 ? 'Fast' : 'Calm',
          onSelect: () => {
            d.waveSpeed = d.waveSpeed === 1 ? 1.6 : d.waveSpeed > 1 ? 0.5 : 1.0;
            wave.setSpeed(d.waveSpeed);
            xmbState.save();
          }
        },
        {
          label: 'Background Brightness',
          value: `${Math.round(d.waveBrightness * 100)}%`,
          onSelect: () => {
            d.waveBrightness = d.waveBrightness >= 1.15 ? 0.75 : +(d.waveBrightness + 0.2).toFixed(2);
            wave.setBrightness(d.waveBrightness);
            xmbState.save();
          }
        }
      ]
    };
  }

  if (key === 'sound') {
    return {
      title: 'Sound Settings',
      subtitle: 'UI Key Tones, Startup Audio & Background Music',
      icon: ICONS.sound,
      rows: [
        {
          label: 'Key Tone (Navigation Click)',
          value: d.keyTones ? 'On' : 'Off',
          onSelect: () => { d.keyTones = !d.keyTones; audio.setKeyTones(d.keyTones); xmbState.save(); }
        },
        { label: 'Test Startup Chime', value: 'Play', onSelect: () => audio.playBootChord() },
        { label: 'Test Trophy Unlock Sound', value: 'Play', onSelect: () => audio.playTrophy() },
        {
          label: 'Stop Background Music',
          value: runtime.playingTrackId ? 'Playing' : 'Idle',
          onSelect: () => { audio.stopMusic(); onTrackChange(null); }
        }
      ]
    };
  }

  if (key === 'display') {
    return {
      title: 'Display Settings',
      subtitle: 'Output Preferences, Scanline Filter & Fullscreen',
      icon: ICONS.display,
      rows: [
        {
          label: 'Subtle Scanline Filter',
          value: d.scanlines ? 'On' : 'Off',
          onSelect: () => { d.scanlines = !d.scanlines; scanlineOverlay.classList.toggle('hidden', !d.scanlines); xmbState.save(); }
        },
        {
          label: 'Display Mode Label',
          value: d.resolutionLabel,
          onSelect: () => {
            const opts = ['1080p • HD', '720p • HD', '4K • Upscaled'];
            d.resolutionLabel = opts[(opts.indexOf(d.resolutionLabel) + 1) % opts.length];
            xmbState.save();
          }
        },
        {
          label: 'Fullscreen Mode',
          value: document.fullscreenElement ? 'Active' : 'Toggle',
          onSelect: () => {
            if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
            else document.exitFullscreen?.().catch(() => {});
          }
        }
      ]
    };
  }

  return {
    title: 'System Settings',
    subtitle: `${d.systemName} • System Information & Storage`,
    icon: ICONS.chip,
    rows: [
      { label: 'System Information', value: 'View', onSelect: () => { closeSubmenu(); openSystemInfo(); } },
      {
        label: 'System Name',
        value: d.systemName,
        onSelect: async () => {
          const val = await showPromptDialog({ title: 'Edit System Name', message: 'Enter a custom display name for this web console:', defaultValue: d.systemName });
          if (val) { d.systemName = val; xmbState.save(); showToast('System Name Updated', val, '✓'); }
        }
      },
      {
        label: 'Restore Default Settings',
        value: 'Reset',
        onSelect: async () => {
          const ok = await showConfirmDialog({ title: 'Restore Defaults', message: 'Reset themes, saves, friends, and trophies back to defaults?' });
          if (ok) {
            xmbState.resetAll();
            wave.setTheme(xmbState.data.waveTheme);
            applyWallpaper(null);
            showToast('Defaults Restored', 'All preferences reset cleanly.', '↺');
            closeSubmenu();
          }
        }
      }
    ]
  };
}

function openSubmenu(key) {
  runtime.activeSubmenu = key;
  runtime.submenuIndex = 0;
  xmbStage.classList.add('submenu-open');
  submenuEl.classList.remove('hidden');
  renderSubmenu();
}

function closeSubmenu() {
  runtime.activeSubmenu = null;
  xmbStage.classList.remove('submenu-open');
  submenuEl.classList.add('hidden');
  syncXmbView();
}

function renderSubmenu() {
  if (!runtime.activeSubmenu) return;
  const cfg = getSubmenuConfig(runtime.activeSubmenu);
  submenuIconEl.innerHTML = cfg.icon;
  submenuTitleEl.textContent = cfg.title;
  submenuSubEl.textContent = cfg.subtitle;

  submenuListEl.innerHTML = cfg.rows.map((row, idx) => `
    <div class="submenu-row ${idx === runtime.submenuIndex ? 'active' : ''}" data-sub-idx="${idx}">
      <span class="submenu-row-label">
        ${row.swatch ? `<span class="color-swatch" style="background:${row.swatch}"></span>` : ''}
        <span>${row.label}</span>
      </span>
      <span class="submenu-row-value">${row.value || ''}</span>
    </div>
  `).join('');

  submenuListEl.querySelectorAll('.submenu-row').forEach((el) => {
    el.addEventListener('click', async () => {
      runtime.submenuIndex = Number(el.dataset.subIdx);
      const row = cfg.rows[runtime.submenuIndex];
      audio.playConfirm();
      await row.onSelect();
      if (runtime.activeSubmenu) renderSubmenu();
    });
  });

  submenuListEl.querySelector('.submenu-row.active')?.scrollIntoView({ block: 'nearest' });
}

// ---------- Options Drawer ----------
function openOptionsDrawer() {
  const item = getActiveItem();
  if (!item) return;
  runtime.optionsOpen = true;
  runtime.optionsIndex = 0;
  audio.playOptions();

  const actions = [
    { label: 'Start / Open', run: () => { closeOptionsDrawer(); activateCurrentItem(); } },
    { label: 'Information', run: () => { closeOptionsDrawer(); showToast(item.title, item.subtitle, 'ℹ'); } }
  ];

  if (item.friend) {
    actions.push({
      label: `Send Message to ${item.friend.name}`,
      run: () => {
        closeOptionsDrawer();
        openModal((c, close) => renderMessagesModal(c, { initialFriend: item.friend, audio, showToast, onClose: close }));
      }
    });
  }

  actions.push({ label: 'Change Wave Theme', run: () => { closeOptionsDrawer(); openSubmenu('theme'); } });
  actions.push({ label: 'Close Options', run: () => closeOptionsDrawer() });

  optionsListEl.innerHTML = actions.map((a, i) => `
    <button class="option-btn ${i === 0 ? 'active' : ''}" data-opt-idx="${i}">${a.label}</button>
  `).join('');

  optionsListEl.querySelectorAll('.option-btn').forEach((btn, i) => {
    btn.addEventListener('click', () => actions[i].run());
  });
  optionsDrawer._actions = actions;
  optionsDrawer.classList.remove('hidden');
}

function closeOptionsDrawer() {
  runtime.optionsOpen = false;
  optionsDrawer.classList.add('hidden');
}

// ---------- Modals & Game Launching ----------
function openModal(renderFn) {
  runtime.modalOpen = true;
  appModal.classList.remove('hidden');
  const cleanup = renderFn(appModalContent, closeModal);
  runtime.modalCleanup = typeof cleanup === 'function' ? cleanup : null;
}

function closeModal() {
  if (!runtime.modalOpen) return;
  if (runtime.modalCleanup) {
    const fn = runtime.modalCleanup;
    runtime.modalCleanup = null;
    try { fn(); } catch {}
  }
  runtime.modalOpen = false;
  appModal.classList.add('hidden');
  appModalContent.innerHTML = '';
  audio.playBack();
  syncXmbView();
}

function openSystemInfo() {
  const d = xmbState.data;
  openModal((container, close) => {
    container.innerHTML = `
      <div class="modal-header">
        <h2>System Information</h2>
        <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Close</button>
      </div>
      <table class="sysinfo-table">
        <tr><td>Interface</td><td>Cross-Media Bar (Web Edition 1.0)</td></tr>
        <tr><td>System Name</td><td>${d.systemName}</td></tr>
        <tr><td>Graphics Output</td><td>${window.innerWidth} × ${window.innerHeight} @ ${wave.fps} FPS (${d.resolutionLabel})</td></tr>
        <tr><td>Active Wave Theme</td><td>${WAVE_THEMES[d.waveTheme]?.name || d.waveTheme}</td></tr>
        <tr><td>Disclaimer</td><td>Independent open-source UI recreation. No affiliation with Sony.</td></tr>
      </table>
    `;
    container.querySelector('#modal-close').addEventListener('click', close);
  });
}

function launchPlayableGame(gameId, customTitle = null) {
  const GAME_MAP = {
    zone_racer: { title: customTitle || 'Anti-Gravity Zone Racer', hint: '← / → or A / D to Steer • SPACE to Boost • H for In-Game Menu', factory: createZoneRacerGame },
    orbital_blaster: { title: customTitle || 'Orbital Asteroid Blaster', hint: 'WASD Move • Mouse Aim & Hold Click Fire • Q Switch Weapon • SPACE Boost • B Bomb', factory: createOrbitalBlasterGame },
    abyssal_drift: { title: customTitle || 'Abyssal Drift', hint: 'Move Mouse or Arrows to Swim • Hold Click/SPACE to Dash • Red/Blue Spores to Dive/Rise', factory: createAbyssalDriftGame },
    neon_blocks: { title: customTitle || 'Neon Blocks', hint: '← / → Move • ↑ Rotate • ↓ Soft Drop • SPACE Hard Drop • C Hold Piece', factory: createNeonBlocksGame },
    apex_trial: { title: customTitle || 'Apex Circuit Time Trial', hint: '↑/W Accelerate • ↓/S Brake • ←/→ Steer • SPACE Nitro Boost', factory: createApexTrialGame }
  };

  if (gameId === 'arcade_pack') {
    openModal((c, close) => renderArcadePackModal(c, {
      audio,
      showToast,
      onOpenTrophies: () => { close(); openModal((tc, tclose) => renderTrophyCollectionModal(tc, { audio, onClose: tclose })); },
      onStopMusic: () => { audio.stopMusic(); onTrackChange(null); },
      onClose: close,
      mountGame: mountPlayableGame
    }));
    return;
  }

  const cfg = GAME_MAP[gameId] || GAME_MAP.zone_racer;
  gameBootTitle.textContent = cfg.title;
  gameBootOverlay.classList.remove('hidden');
  audio.playBootChord();

  setTimeout(() => {
    gameBootOverlay.classList.add('hidden');
    openModal((container, close) => mountPlayableGame({
      container,
      title: cfg.title,
      controlsHint: cfg.hint,
      audio,
      showToast,
      onOpenTrophies: () => { close(); openModal((tc, tclose) => renderTrophyCollectionModal(tc, { audio, onClose: tclose })); },
      onStopMusic: () => { audio.stopMusic(); onTrackChange(null); },
      onQuit: close,
      createGame: cfg.factory
    }));
  }, 1100);
}

async function activateCurrentItem() {
  const item = getActiveItem();
  if (!item) return;
  audio.playConfirm();

  if (item.submenu) {
    openSubmenu(item.submenu);
    return;
  }

  switch (item.action) {
    case 'power-off': {
      const ok = await showConfirmDialog({ title: 'Turn Off System', message: 'Shut down and return to the startup screen?' });
      if (!ok) return;
      xmbRoot.classList.add('hidden');
      bootScreen.classList.remove('hidden', 'fade-out');
      runtime.booted = false;
      audio.stopMusic();
      onTrackChange(null);
      break;
    }
    case 'create-user': {
      const name = await showPromptDialog({ title: 'Create New User', message: 'Enter a name for the new user profile:', placeholder: 'NewPlayer' });
      if (!name) return;
      const newU = { id: `u_${Date.now()}`, name, avatar: name.slice(0, 2).toUpperCase(), color: '#8b5cf6', comment: 'Local Profile' };
      xmbState.data.users.push(newU);
      xmbState.data.activeUserId = newU.id;
      xmbState.save();
      showToast('User Created', `Signed in as ${name}`, '👤');
      syncXmbView();
      break;
    }
    case 'switch-user':
      xmbState.data.activeUserId = item.userId;
      xmbState.save();
      showToast('User Switched', `Signed in as ${xmbState.getActiveUser().name}`, '👤');
      syncXmbView();
      break;

    case 'check-update':
      await runProgressTask({ title: 'Checking for Updates...', subtitle: 'Verifying web interface build...', durationMs: 850, speedLabel: 'Online' });
      showToast('Up to Date', 'Cross-Media Bar Web Edition 1.0 is current.', '✓');
      break;

    case 'app-trophies':
      openModal((c, close) => renderTrophyCollectionModal(c, { audio, onClose: close }));
      break;
    case 'app-saves':
      openModal((c, close) => renderSavedDataModal(c, { audio, showToast, onClose: close }));
      break;
    case 'launch-game':
      launchPlayableGame(item.gameId, item.title);
      break;

    case 'app-photo':
      openModal((c, close) => renderPhotoModal(c, { startIndex: item.photoIndex ?? 0, audio, showToast, onApplyWallpaper: applyWallpaper, onClose: close }));
      break;
    case 'app-photo-shots':
      openModal((c, close) => renderPhotoModal(c, { showScreenshots: true, audio, showToast, onApplyWallpaper: applyWallpaper, onClose: close }));
      break;
    case 'app-music-viz':
      openModal((c, close) => renderMusicVisualizerModal(c, { trackIndex: item.trackIndex ?? 0, audio, onTrackChange, onClose: close }));
      break;
    case 'app-video':
      openModal((c, close) => renderVideoPlayerModal(c, { title: item.title, mode: item.videoMode, onClose: close }));
      break;

    case 'app-browser':
      openModal((c, close) => renderBrowserModal(c, { audio, onClose: close }));
      break;
    case 'app-globe':
      openModal((c, close) => renderEarthGlobeModal(c, { onClose: close }));
      break;
    case 'app-net-test':
      openModal((c, close) => renderNetworkTestModal(c, { audio, onClose: close }));
      break;

    case 'app-store':
      openModal((c, close) => renderStoreModal(c, {
        audio, wave, showToast,
        onLaunchGame: (gid, title) => { close(); launchPlayableGame(gid, title); },
        onRefreshXmb: syncXmbView,
        onClose: close
      }));
      break;
    case 'toggle-online':
      xmbState.data.onlineSignedIn = !xmbState.data.onlineSignedIn;
      xmbState.save();
      showToast('Online Status', xmbState.data.onlineSignedIn ? 'Connected' : 'Offline Mode', '🌐');
      syncXmbView();
      break;
    case 'app-messages':
      openModal((c, close) => renderMessagesModal(c, { audio, showToast, onClose: close }));
      break;
    case 'add-friend': {
      const fname = await showPromptDialog({ title: 'Add a Friend', message: 'Enter a display name to add:', placeholder: 'SkyRunner99' });
      if (!fname) return;
      xmbState.data.friends.unshift({ id: `f_${Date.now()}`, name: fname, status: 'online', game: 'Online in Cross-Media Bar', level: 8, plat: 0, gold: 2, silver: 11, bronze: 29 });
      xmbState.save();
      showToast('Friend Added', `${fname} joined your Friends list.`, '👤');
      syncXmbView();
      break;
    }
    case 'app-compare-friend':
      openModal((c, close) => renderTrophyCollectionModal(c, { audio, compareFriend: item.friend, onClose: close }));
      break;
  }
}

// ---------- Navigation Controls ----------
function moveHorizontal(dir) {
  const next = runtime.catIndex + dir;
  if (next < 0 || next >= categories.length) return;
  runtime.catIndex = next;
  audio.playNav();
  pulseSpinner();
  updateCategoryTrackPosition();
  renderItems();
}

function moveVertical(dir) {
  const cat = getActiveCategory();
  const next = getActiveItemIndex(cat.id) + dir;
  if (next < 0 || next >= cat.items.length) return;
  runtime.itemIndices[cat.id] = next;
  audio.playNav();
  updateItemTrackPosition();
  renderPreview();
}

function handleKeyDown(e) {
  if (!runtime.booted) { startSystem(); return; }
  if (!document.getElementById('sys-dialog').classList.contains('hidden')) return;

  if (runtime.modalOpen) {
    if (e.key === 'Escape' && !xmbState.inGame) {
      e.preventDefault();
      closeModal();
    }
    return;
  }

  if (runtime.optionsOpen) {
    const actions = optionsDrawer._actions || [];
    if (e.key === 'ArrowDown' || e.key === 's') { runtime.optionsIndex = (runtime.optionsIndex + 1) % actions.length; audio.playNav(); }
    else if (e.key === 'ArrowUp' || e.key === 'w') { runtime.optionsIndex = (runtime.optionsIndex - 1 + actions.length) % actions.length; audio.playNav(); }
    else if (e.key === 'Enter' || e.key === ' ') { actions[runtime.optionsIndex]?.run(); return; }
    else if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 't' || e.key === 'T') { audio.playBack(); closeOptionsDrawer(); return; }
    optionsListEl.querySelectorAll('.option-btn').forEach((b, i) => b.classList.toggle('active', i === runtime.optionsIndex));
    return;
  }

  if (runtime.activeSubmenu) {
    const cfg = getSubmenuConfig(runtime.activeSubmenu);
    if (e.key === 'ArrowDown' || e.key === 's') { e.preventDefault(); runtime.submenuIndex = (runtime.submenuIndex + 1) % cfg.rows.length; audio.playNav(); renderSubmenu(); }
    else if (e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); runtime.submenuIndex = (runtime.submenuIndex - 1 + cfg.rows.length) % cfg.rows.length; audio.playNav(); renderSubmenu(); }
    else if (e.key === 'Enter' || e.key === ' ' || e.key === 'x' || e.key === 'X') {
      e.preventDefault();
      audio.playConfirm();
      Promise.resolve(cfg.rows[runtime.submenuIndex].onSelect()).then(() => { if (runtime.activeSubmenu) renderSubmenu(); });
    } else if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'ArrowLeft' || e.key === 'c' || e.key === 'C') {
      e.preventDefault(); audio.playBack(); closeSubmenu();
    }
    return;
  }

  switch (e.key) {
    case 'ArrowLeft': case 'a': case 'A': e.preventDefault(); moveHorizontal(-1); break;
    case 'ArrowRight': case 'd': case 'D': e.preventDefault(); moveHorizontal(1); break;
    case 'ArrowUp': case 'w': case 'W': e.preventDefault(); moveVertical(-1); break;
    case 'ArrowDown': case 's': case 'S': e.preventDefault(); moveVertical(1); break;
    case 'Enter': case ' ': case 'x': case 'X': e.preventDefault(); activateCurrentItem(); break;
    case 't': case 'T': case 'Tab': e.preventDefault(); openOptionsDrawer(); break;
  }
}

window.addEventListener('keydown', handleKeyDown);

let wheelCooldown = 0;
window.addEventListener('wheel', (e) => {
  if (!runtime.booted || runtime.modalOpen) return;
  const now = performance.now();
  if (now - wheelCooldown < 95) return;
  wheelCooldown = now;

  if (runtime.activeSubmenu) {
    const cfg = getSubmenuConfig(runtime.activeSubmenu);
    runtime.submenuIndex = (runtime.submenuIndex + (e.deltaY > 0 ? 1 : -1) + cfg.rows.length) % cfg.rows.length;
    audio.playNav();
    renderSubmenu();
    return;
  }
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) moveHorizontal((e.deltaX || e.deltaY) > 0 ? 1 : -1);
  else moveVertical(e.deltaY > 0 ? 1 : -1);
}, { passive: true });

window.addEventListener('contextmenu', (e) => {
  if (!runtime.booted || runtime.modalOpen || runtime.activeSubmenu) return;
  e.preventDefault();
  if (runtime.optionsOpen) { audio.playBack(); closeOptionsDrawer(); }
  else openOptionsDrawer();
});

// Gamepad API Support
let lastPadNav = 0;
function pollGamepad() {
  const gp = navigator.getGamepads ? navigator.getGamepads()[0] : null;
  if (gp && runtime.booted && !runtime.modalOpen) {
    const now = performance.now();
    if (now - lastPadNav > 165) {
      const lx = gp.axes[0] || 0;
      const ly = gp.axes[1] || 0;
      if (gp.buttons[14]?.pressed || lx < -0.6) { lastPadNav = now; handleKeyDown({ key: 'ArrowLeft', preventDefault() {} }); }
      else if (gp.buttons[15]?.pressed || lx > 0.6) { lastPadNav = now; handleKeyDown({ key: 'ArrowRight', preventDefault() {} }); }
      else if (gp.buttons[12]?.pressed || ly < -0.6) { lastPadNav = now; handleKeyDown({ key: 'ArrowUp', preventDefault() {} }); }
      else if (gp.buttons[13]?.pressed || ly > 0.6) { lastPadNav = now; handleKeyDown({ key: 'ArrowDown', preventDefault() {} }); }
      else if (gp.buttons[0]?.pressed) { lastPadNav = now + 90; handleKeyDown({ key: 'Enter', preventDefault() {} }); }
      else if (gp.buttons[1]?.pressed) { lastPadNav = now + 90; handleKeyDown({ key: 'Escape', preventDefault() {} }); }
      else if (gp.buttons[3]?.pressed) { lastPadNav = now + 90; handleKeyDown({ key: 't', preventDefault() {} }); }
    }
  }
  requestAnimationFrame(pollGamepad);
}
requestAnimationFrame(pollGamepad);

// ---------- Startup Sequence ----------
function startSystem() {
  if (runtime.booted) return;
  runtime.booted = true;
  audio.playBootChord();
  bootScreen.classList.add('fade-out');
  setTimeout(() => {
    bootScreen.classList.add('hidden');
    xmbRoot.classList.remove('hidden');
    const user = xmbState.getActiveUser();
    hudUsername.textContent = user.name;
    hudAvatar.textContent = user.avatar;
    hudAvatar.style.background = user.color;
    syncXmbView();
    if (!xmbState.unlockTrophy('sys_welcome')) {
      showToast('Cross-Media Bar', `Signed in as ${user.name}`, '✦');
    }
  }, 520);
}

bootScreen.addEventListener('click', startSystem);

window.addEventListener('resize', () => {
  if (runtime.booted) {
    updateCategoryTrackPosition();
    updateItemTrackPosition();
  }
});
