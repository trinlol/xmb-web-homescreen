// ============================================================================
// Social, Store, Trophies & Saved Data Apps
// ============================================================================

import { xmbState, GAMES_LIBRARY, TROPHY_DEFINITIONS } from '../state.js';
import { WAVE_THEMES } from '../wave.js';
import { showPromptDialog, showConfirmDialog } from '../overlays.js';

const BONUS_THEMES = [
  { key: 'auroraMint', title: 'Aurora Phosphor Theme', desc: 'Glowing emerald ribbon wave with bright mint sparkles.', accent: 'linear-gradient(135deg, #031f10, #059669 58%, #34d399)' },
  { key: 'deepSapphire', title: 'Deep Sapphire Theme', desc: 'Deep midnight ocean blue silk wave palette.', accent: 'linear-gradient(135deg, #040924, #1d4ed8 58%, #60a5fa)' },
  { key: 'solarGold', title: 'Solar Gold Theme', desc: 'Warm metallic gold ribbon wave with glowing amber highlights.', accent: 'linear-gradient(135deg, #2b1d04, #b45309 58%, #fbbf24)' }
];

export function renderStoreModal(container, { audio, wave, showToast, onLaunchGame, onRefreshXmb, onClose }) {
  let section = 'Themes';

  const render = () => {
    container.innerHTML = `
      <div class="modal-header">
        <div>
          <h2>Digital Storefront</h2>
          <p class="modal-sub">Unlock free bonus Silk Wave themes or launch built-in games</p>
        </div>
        <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Exit Store</button>
      </div>

      <div class="app-tabs">
        <button class="app-tab ${section === 'Themes' ? 'active' : ''}" data-sec="Themes">Bonus Themes</button>
        <button class="app-tab ${section === 'Games' ? 'active' : ''}" data-sec="Games">Built-In Games</button>
      </div>

      <div class="store-grid">
        ${section === 'Themes' ? BONUS_THEMES.map(t => {
          const owned = xmbState.data.unlockedThemes.includes(t.key);
          return `
            <div class="store-card">
              <div class="store-art" style="background:${t.accent}">
                <span class="store-tag">THEME</span>
                <strong>${WAVE_THEMES[t.key].name}</strong>
              </div>
              <div class="store-body">
                <h4>${t.title}</h4>
                <p>${t.desc}</p>
                <div class="store-foot">
                  <span class="mono">FREE</span>
                  ${owned
                    ? `<button class="ui-btn" data-apply-theme="${t.key}">Apply Theme</button>`
                    : `<button class="ui-btn primary" data-unlock-theme="${t.key}">⬇ Unlock Free</button>`
                  }
                </div>
              </div>
            </div>
          `;
        }).join('') : GAMES_LIBRARY.map(g => `
          <div class="store-card">
            <div class="store-art" style="background:${g.accent}">
              <span class="store-tag">${g.badge}</span>
              <strong>${g.short}</strong>
            </div>
            <div class="store-body">
              <h4>${g.title}</h4>
              <p>${g.desc}</p>
              <div class="store-foot">
                <span class="pill-owned">READY</span>
                <button class="ui-btn primary" data-play-game="${g.id}">▶ Play Now</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    container.querySelector('#modal-close').addEventListener('click', onClose);
    container.querySelectorAll('[data-sec]').forEach(btn => {
      btn.addEventListener('click', () => { audio.playNav(); section = btn.dataset.sec; render(); });
    });
    container.querySelectorAll('[data-unlock-theme]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.unlockTheme;
        if (!xmbState.data.unlockedThemes.includes(key)) {
          xmbState.data.unlockedThemes.push(key);
        }
        xmbState.data.waveTheme = key;
        xmbState.save();
        wave.setTheme(key);
        xmbState.unlockTrophy('sys_store');
        audio.playConfirm();
        showToast('Theme Unlocked', `${WAVE_THEMES[key].name} applied!`, '✦');
        onRefreshXmb();
        render();
      });
    });
    container.querySelectorAll('[data-apply-theme]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.applyTheme;
        xmbState.data.waveTheme = key;
        xmbState.save();
        wave.setTheme(key);
        audio.playConfirm();
        showToast('Theme Applied', WAVE_THEMES[key].name, '✦');
      });
    });
    container.querySelectorAll('[data-play-game]').forEach(btn => {
      btn.addEventListener('click', () => {
        const g = GAMES_LIBRARY.find(x => x.id === btn.dataset.playGame);
        if (g) onLaunchGame(g.id, g.title);
      });
    });
  };

  render();
}

export function renderTrophyCollectionModal(container, { audio, compareFriend = null, onClose }) {
  let selectedGame = null;
  const stats = xmbState.getTrophyStats();

  const byGame = {};
  for (const t of TROPHY_DEFINITIONS) {
    if (!byGame[t.game]) byGame[t.game] = [];
    byGame[t.game].push(t);
  }

  const render = () => {
    const gradeIcon = { platinum: '🏆', gold: '🥇', silver: '🥈', bronze: '🥉' };

    container.innerHTML = `
      <div class="modal-header">
        <div>
          <h2>${compareFriend ? `Compare Trophies vs ${compareFriend.name}` : 'Trophy Collection'}</h2>
          <p class="modal-sub">Click any title to inspect individual earned & locked trophies</p>
        </div>
        <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Close</button>
      </div>

      <div class="trophy-summary">
        <div class="trophy-level-badge">
          <div class="trophy-star">${stats.level}</div>
          <div>
            <div style="font-size:1.05rem;font-weight:400;">${xmbState.getActiveUser().name} — Level ${stats.level}</div>
            <div style="font-size:0.78rem;color:rgba(255,255,255,0.6);">${stats.pct}% to Level ${stats.level + 1}</div>
            <div class="progress-bar"><i style="width:${stats.pct}%"></i></div>
          </div>
        </div>
        <div class="trophy-counts">
          <span class="trophy-pill t-plat">🏆 ${stats.platinum}</span>
          <span class="trophy-pill t-gold">🥇 ${stats.gold}</span>
          <span class="trophy-pill t-silver">🥈 ${stats.silver}</span>
          <span class="trophy-pill t-bronze">🥉 ${stats.bronze}</span>
        </div>
        ${compareFriend ? `
          <div style="border-left:1px solid rgba(255,255,255,0.16);padding-left:16px;">
            <div style="font-size:0.9rem;font-weight:500;">${compareFriend.name} (Lv. ${compareFriend.level})</div>
            <div style="font-size:0.82rem;color:rgba(255,255,255,0.7);margin-top:4px;">
              🏆 ${compareFriend.plat} &nbsp; 🥇 ${compareFriend.gold} &nbsp; 🥈 ${compareFriend.silver} &nbsp; 🥉 ${compareFriend.bronze}
            </div>
          </div>
        ` : ''}
      </div>

      ${selectedGame ? `
        <button class="ui-btn" id="tr-back" style="margin-bottom:14px;">← Back to Games List</button>
        <h3 style="margin-bottom:12px;font-weight:400;">${selectedGame}</h3>
        <div class="item-list">
          ${byGame[selectedGame].map(t => {
            const unlockedAt = xmbState.data.unlockedTrophies[t.id];
            return `
              <div class="trophy-game-row ${unlockedAt ? '' : 'locked'}">
                <div style="display:flex;align-items:center;gap:12px;">
                  <span style="font-size:1.35rem;">${unlockedAt ? gradeIcon[t.grade] : '🔒'}</span>
                  <div>
                    <div style="font-size:0.98rem;font-weight:400;">${t.title}</div>
                    <div style="font-size:0.78rem;color:rgba(255,255,255,0.6);margin-top:2px;">${t.desc}</div>
                  </div>
                </div>
                <div style="text-align:right;font-size:0.76rem;color:${unlockedAt ? '#67e8f9' : 'rgba(255,255,255,0.4)'};">
                  ${unlockedAt ? `Earned ${unlockedAt.slice(0, 10)}` : 'Locked'}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div>
          ${Object.entries(byGame).map(([gName, list]) => {
            const earned = list.filter(t => xmbState.data.unlockedTrophies[t.id]).length;
            const pct = Math.round((earned / list.length) * 100);
            return `
              <div class="trophy-game-row clickable" data-tgame="${gName}">
                <div>
                  <div style="font-size:1rem;font-weight:400;">${gName}</div>
                  <div style="font-size:0.78rem;color:rgba(255,255,255,0.58);margin-top:4px;">
                    ${earned} / ${list.length} Trophies Unlocked
                  </div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:0.92rem;">${pct}%</div>
                  <div class="progress-bar"><i style="width:${pct}%"></i></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;

    container.querySelector('#modal-close').addEventListener('click', onClose);
    container.querySelector('#tr-back')?.addEventListener('click', () => { audio.playBack(); selectedGame = null; render(); });
    container.querySelectorAll('[data-tgame]').forEach(row => {
      row.addEventListener('click', () => { audio.playConfirm(); selectedGame = row.dataset.tgame; render(); });
    });
  };

  render();
}

export function renderSavedDataModal(container, { audio, showToast, onClose }) {
  const render = () => {
    const entries = Object.entries(xmbState.data.saves);
    container.innerHTML = `
      <div class="modal-header">
        <div>
          <h2>Saved Data Utility</h2>
          <p class="modal-sub">Local high scores & progress stored in browser storage</p>
        </div>
        <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Close</button>
      </div>
      <div class="item-list">
        ${entries.map(([key, save]) => `
          <div class="item-row">
            <div class="item-badge" style="background:linear-gradient(135deg,#1e3a8a,#38bdf8)">SAVE</div>
            <div class="item-info">
              <div class="item-name">${save.title}</div>
              <div class="item-meta">
                Updated: ${save.updated}
                ${save.highScore !== undefined ? ` • Best Score: ${save.highScore}` : ''}
                ${save.bestLapMs ? ` • Best Lap: ${(save.bestLapMs / 1000).toFixed(2)}s` : ''}
                ${save.bestSegments !== undefined ? ` • Max Segments: ${save.bestSegments}` : ''}
              </div>
            </div>
            <button class="ui-btn danger" data-clear-save="${key}">Reset</button>
          </div>
        `).join('')}
      </div>
    `;
    container.querySelector('#modal-close').addEventListener('click', onClose);
    container.querySelectorAll('[data-clear-save]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const key = btn.dataset.clearSave;
        const ok = await showConfirmDialog({ title: 'Reset Save Data', message: `Reset saved high score for ${xmbState.data.saves[key].title}?` });
        if (!ok) return;
        const s = xmbState.data.saves[key];
        xmbState.updateSave(key, {
          ...(s.highScore !== undefined ? { highScore: 0 } : {}),
          ...(s.bestLapMs !== undefined ? { bestLapMs: null } : {}),
          ...(s.bestSegments !== undefined ? { bestSegments: 5 } : {})
        });
        audio.playBack();
        showToast('Save Reset', `${s.title} save data cleared.`, '🗑');
        render();
      });
    });
  };
  render();
}

export function renderMessagesModal(container, { initialFriend = null, audio, showToast, onClose }) {
  const render = () => {
    container.innerHTML = `
      <div class="modal-header">
        <div>
          <h2>Message Box</h2>
          <p class="modal-sub">Friends Inbox & Quick Messaging${initialFriend ? ` • Chat with ${initialFriend.name}` : ''}</p>
        </div>
        <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Close</button>
      </div>
      <div style="margin-bottom:14px;">
        <button class="ui-btn primary" id="msg-compose">✉ Compose New Message</button>
      </div>
      <div class="item-list">
        ${xmbState.data.messages.map(m => `
          <div class="trophy-game-row" style="flex-direction:column;align-items:flex-start;gap:6px;">
            <div style="width:100%;display:flex;justify-content:space-between;font-size:0.82rem;color:#7dd3fc;">
              <span><strong>${m.from}</strong> → ${m.to}</span>
              <span style="color:rgba(255,255,255,0.5);">${m.date}</span>
            </div>
            <div style="font-size:0.96rem;font-weight:500;">${m.subject}</div>
            <div style="font-size:0.86rem;color:rgba(255,255,255,0.78);">${m.body}</div>
          </div>
        `).join('')}
      </div>
    `;

    container.querySelector('#modal-close').addEventListener('click', onClose);
    container.querySelector('#msg-compose').addEventListener('click', async () => {
      const target = initialFriend?.name || xmbState.data.friends[0].name;
      const body = await showPromptDialog({
        title: `Message to ${target}`,
        message: 'Enter your message:',
        placeholder: 'Want to play Zone Racer?'
      });
      if (!body) return;
      const me = xmbState.getActiveUser().name;
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      xmbState.data.messages.unshift({
        id: `m_${Date.now()}`,
        from: me,
        to: target,
        subject: 'Message',
        body,
        date: `Today ${now}`,
        unread: false
      });
      xmbState.save();
      audio.playConfirm();
      showToast('Message Sent', `Delivered to ${target}`, '✉');
      render();

      setTimeout(() => {
        xmbState.data.messages.unshift({
          id: `r_${Date.now()}`,
          from: target,
          to: me,
          subject: 'Re: Message',
          body: 'Sounds good! See you on the leaderboards soon!',
          date: `Today ${now}`,
          unread: true
        });
        xmbState.save();
        showToast(`New Message from ${target}`, 'Sounds good! See you on the leaderboards soon!', '✉');
      }, 2200);
    });
  };

  render();
}
