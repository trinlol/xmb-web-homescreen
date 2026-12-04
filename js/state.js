// ============================================================================
// Cross-Media Bar (XMB) — Core State, Persistence & Trophy Registry
// ============================================================================

const STORAGE_KEY = 'xmb_web_homescreen_state_v1';

export const GAMES_LIBRARY = [
  {
    id: 'zone_racer',
    title: 'Anti-Gravity Zone Racer',
    short: 'AG ZONE',
    subtitle: 'Playable • 3D Perspective Neon Speed Racer',
    badge: 'PLAYABLE',
    sizeMb: 420,
    accent: 'linear-gradient(135deg, #0b2447, #19a7ce 60%, #7bf2ff)',
    backdrop: 'radial-gradient(circle at 72% 38%, rgba(25, 195, 255, 0.68), rgba(7, 20, 48, 0.92) 68%)',
    desc: 'High-speed anti-gravity neon speedway. Hit green boost pads, recharge shields on cyan orbs, dodge plasma mines, and push through five escalating velocity zones.'
  },
  {
    id: 'orbital_blaster',
    title: 'Orbital Asteroid Blaster',
    short: 'ORBITAL',
    subtitle: 'Playable • 360° Planetary Arena Shooter',
    badge: 'PLAYABLE',
    sizeMb: 280,
    accent: 'linear-gradient(135deg, #0a1128, #283c86 55%, #45a247)',
    backdrop: 'radial-gradient(circle at 70% 38%, rgba(76, 184, 255, 0.62), rgba(6, 10, 26, 0.94) 68%)',
    desc: 'Twin-stick / WASD+Mouse planetary arena shooter. Switch between Rock Crusher & Ice Splitter cannons, dash with invulnerable Boost, and clear waves with Smart Bombs.'
  },
  {
    id: 'abyssal_drift',
    title: 'Abyssal Drift',
    short: 'ABYSSAL',
    subtitle: 'Playable • Bioluminescent Deep-Sea Evolution',
    badge: 'PLAYABLE',
    sizeMb: 140,
    accent: 'linear-gradient(135deg, #022c43, #056676 55%, #a3f7bf)',
    backdrop: 'radial-gradient(circle at 70% 38%, rgba(56, 224, 212, 0.56), rgba(3, 20, 32, 0.94) 68%)',
    desc: 'Glide through tranquil deep-sea currents, consume microorganisms to grow luminous spine segments, and dive or rise across five dynamic depth layers.'
  },
  {
    id: 'neon_blocks',
    title: 'Neon Blocks',
    short: 'NEON BLOCKS',
    subtitle: 'Playable • Classic Falling Tetromino Puzzle',
    badge: 'PLAYABLE',
    sizeMb: 64,
    accent: 'linear-gradient(135deg, #2b0f3f, #9d174d 55%, #f472b6)',
    backdrop: 'radial-gradient(circle at 70% 38%, rgba(236, 72, 153, 0.56), rgba(22, 8, 32, 0.94) 68%)',
    desc: 'Fast-paced falling block puzzle featuring 7-bag randomization, ghost landing guide, Hold slot, Hard Drop, line combos, and progressive speed levels.'
  },
  {
    id: 'apex_trial',
    title: 'Apex Circuit Time Trial',
    short: 'APEX TT',
    subtitle: 'Playable • Top-Down Drift Circuit Racer',
    badge: 'PLAYABLE',
    sizeMb: 510,
    accent: 'linear-gradient(135deg, #1b1b2f, #e43f5a 58%, #f8b400)',
    backdrop: 'radial-gradient(circle at 70% 38%, rgba(228, 63, 90, 0.58), rgba(14, 14, 24, 0.94) 68%)',
    desc: 'Push your race car around the oval asphalt circuit. Master drift grip, nitro boosts, and beat the 16.50s Gold License lap target.'
  },
  {
    id: 'arcade_pack',
    title: 'Classic Arcade Pack',
    short: 'ARCADE PACK',
    subtitle: 'Playable • 3-in-1 Retro Mini-Games Collection',
    badge: '3-IN-1',
    sizeMb: 96,
    accent: 'linear-gradient(135deg, #111827, #374151 55%, #9ca3af)',
    backdrop: 'radial-gradient(circle at 70% 38%, rgba(148, 163, 184, 0.48), rgba(10, 14, 22, 0.94) 68%)',
    desc: 'Launch three built-in retro arcade favorites directly from the menu: Galactic Invaders, Neon Breakout, and Cyber Snake.'
  }
];

export const TROPHY_DEFINITIONS = [
  // System
  { id: 'sys_welcome', game: 'System Highlights', title: 'Welcome to XMB', desc: 'Boot into the Cross-Media Bar homescreen.', grade: 'bronze' },
  { id: 'sys_snap', game: 'System Highlights', title: 'Shutterbug', desc: 'Capture an in-game screenshot to the Photo Gallery.', grade: 'bronze' },
  { id: 'sys_theme', game: 'System Highlights', title: 'Fresh Coat of Silk', desc: 'Customize your ribbon wave color in Theme Settings.', grade: 'bronze' },
  { id: 'sys_store', game: 'System Highlights', title: 'Window Shopper', desc: 'Download a bonus theme from the Digital Store.', grade: 'silver' },

  // Anti-Gravity Zone Racer
  { id: 'wo_zone', game: 'Anti-Gravity Zone Racer', title: 'Subsonic Pilot', desc: 'Reach Zone 3 (Rapier Class) in a single run.', grade: 'bronze' },
  { id: 'wo_pads', game: 'Anti-Gravity Zone Racer', title: 'Boost Pad Streak', desc: 'Hit 10 green boost pads in a row.', grade: 'silver' },
  { id: 'wo_score', game: 'Anti-Gravity Zone Racer', title: 'Zone Master', desc: 'Score 2,500+ points in a single run.', grade: 'gold' },

  // Orbital Asteroid Blaster
  { id: 'sd_wave2', game: 'Orbital Asteroid Blaster', title: 'Orbital Defender', desc: 'Clear Wave 1 and advance to Wave 2.', grade: 'bronze' },
  { id: 'sd_bomb', game: 'Orbital Asteroid Blaster', title: 'Shockwave Specialist', desc: 'Detonate a Smart Bomb to clear asteroids.', grade: 'bronze' },
  { id: 'sd_score', game: 'Orbital Asteroid Blaster', title: 'Multiplier Hero', desc: 'Reach 5,000 points in Orbital Asteroid Blaster.', grade: 'gold' },

  // Abyssal Drift
  { id: 'fl_evolve', game: 'Abyssal Drift', title: 'Bioluminescent Growth', desc: 'Grow your organism to 10+ segments.', grade: 'bronze' },
  { id: 'fl_deep', game: 'Abyssal Drift', title: 'Abyssal Diver', desc: 'Descend to Depth Layer 3 or deeper.', grade: 'silver' },
  { id: 'fl_zen', game: 'Abyssal Drift', title: 'Peaceful Apex', desc: 'Consume 25 microorganisms in one session.', grade: 'gold' },

  // Neon Blocks
  { id: 'nb_line', game: 'Neon Blocks', title: 'First Clear', desc: 'Clear your first horizontal line.', grade: 'bronze' },
  { id: 'nb_quad', game: 'Neon Blocks', title: 'Chain Builder', desc: 'Clear 3+ lines at once or reach Level 3.', grade: 'silver' },
  { id: 'nb_score', game: 'Neon Blocks', title: 'Block Architect', desc: 'Score 2,000+ points in Neon Blocks.', grade: 'gold' },

  // Apex Circuit Time Trial
  { id: 'gt_lap', game: 'Apex Circuit Time Trial', title: 'Bronze License', desc: 'Complete a timed lap around the circuit.', grade: 'bronze' },
  { id: 'gt_silver', game: 'Apex Circuit Time Trial', title: 'Silver License', desc: 'Finish a lap under 22.0 seconds.', grade: 'silver' },
  { id: 'gt_gold', game: 'Apex Circuit Time Trial', title: 'Gold License', desc: 'Finish a lap under 16.5 seconds.', grade: 'gold' },

  // Classic Arcade Pack
  { id: 'ra_play', game: 'Classic Arcade Pack', title: 'Retro Enthusiast', desc: 'Launch and play a game in Classic Arcade Pack.', grade: 'bronze' },
  { id: 'ra_score', game: 'Classic Arcade Pack', title: 'Arcade Legend', desc: 'Score 500+ points in any Classic Arcade Pack game.', grade: 'platinum' }
];

const DEFAULT_STATE = {
  users: [
    { id: 'u1', name: 'Player 1', avatar: 'P1', color: '#2b7fff', comment: 'Ready to play' },
    { id: 'u2', name: 'Guest', avatar: 'G', color: '#45b884', comment: 'Local Profile' }
  ],
  activeUserId: 'u1',
  systemName: 'XMB-Web-Console',
  onlineSignedIn: true,

  // Visual / Audio Settings
  waveTheme: 'classicBlue',
  waveStyle: 'slim',
  waveSparkles: true,
  waveSpeed: 1.0,
  waveBrightness: 1.0,
  keyTones: true,
  scanlines: false,
  resolutionLabel: '1080p • HD',

  // Unlocked bonus themes (can unlock more in Store)
  unlockedThemes: ['classicBlue', 'dynamic', 'midnight', 'crimson', 'emerald', 'violet', 'sunset', 'teal'],

  // Unlocked Trophies
  unlockedTrophies: {},

  // Persisted Game Saves & High Scores
  saves: {
    zone_racer: { title: 'Anti-Gravity Zone Racer', highScore: 0, bestZone: 1, updated: '2026-12-01' },
    orbital_blaster: { title: 'Orbital Asteroid Blaster', highScore: 0, bestWave: 1, updated: '2026-12-01' },
    abyssal_drift: { title: 'Abyssal Drift', bestSegments: 5, maxDepth: 1, updated: '2026-12-01' },
    neon_blocks: { title: 'Neon Blocks', highScore: 0, bestLines: 0, updated: '2026-12-01' },
    apex_trial: { title: 'Apex Circuit Time Trial', bestLapMs: null, updated: '2026-12-01' },
    arcade_pack: { title: 'Classic Arcade Pack', highScore: 0, updated: '2026-12-01' }
  },

  screenshots: [],

  friends: [
    { id: 'f1', name: 'NovaPilot', status: 'online', game: 'Playing Anti-Gravity Zone Racer', level: 14, plat: 1, gold: 8, silver: 24, bronze: 62 },
    { id: 'f2', name: 'PixelCraft', status: 'online', game: 'Playing Neon Blocks', level: 11, plat: 0, gold: 5, silver: 19, bronze: 48 },
    { id: 'f3', name: 'ApexDrifter', status: 'away', game: 'Apex Circuit Time Trial', level: 18, plat: 2, gold: 12, silver: 31, bronze: 79 },
    { id: 'f4', name: 'DeepCurrent', status: 'online', game: 'Playing Abyssal Drift', level: 9, plat: 0, gold: 3, silver: 14, bronze: 35 },
    { id: 'f5', name: 'RetroWave88', status: 'offline', game: 'Last online 3 hours ago', level: 12, plat: 0, gold: 6, silver: 21, bronze: 54 }
  ],
  messages: [
    { id: 'm1', from: 'NovaPilot', to: 'Player 1', subject: 'High score challenge!', body: 'Try reaching Zone 3 in Anti-Gravity Zone Racer! Press H anytime during a game to open the In-Game Menu or grab a screenshot.', date: 'Today', unread: true },
    { id: 'm2', from: 'PixelCraft', to: 'Player 1', subject: 'Check out the Music Visualizer', body: 'Open the Music category to try the interactive Earth Globe and FFT Spectrum visualizers while browsing.', date: 'Yesterday', unread: false }
  ],

  downloads: []
};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

class XmbStateManager {
  constructor() {
    this.data = this.load();
    this.listeners = new Set();
    this.trophyCallbacks = new Set();
    this.inGame = false;
    this.activeGameName = null;
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return deepClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...deepClone(DEFAULT_STATE),
        ...parsed,
        saves: { ...deepClone(DEFAULT_STATE.saves), ...(parsed.saves || {}) },
        unlockedTrophies: { ...(parsed.unlockedTrophies || {}) }
      };
    } catch {
      return deepClone(DEFAULT_STATE);
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota issues
    }
    this.emit();
  }

  resetAll() {
    this.data = deepClone(DEFAULT_STATE);
    localStorage.removeItem(STORAGE_KEY);
    this.save();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onTrophyUnlock(fn) {
    this.trophyCallbacks.add(fn);
    return () => this.trophyCallbacks.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) {
      try { fn(this.data); } catch {}
    }
  }

  getActiveUser() {
    return this.data.users.find(u => u.id === this.data.activeUserId) || this.data.users[0];
  }

  setInGame(active, name = null) {
    this.inGame = active;
    this.activeGameName = name;
    this.emit();
  }

  unlockTrophy(trophyId) {
    if (this.data.unlockedTrophies[trophyId]) return false;
    const def = TROPHY_DEFINITIONS.find(t => t.id === trophyId);
    if (!def) return false;
    this.data.unlockedTrophies[trophyId] = new Date().toISOString();
    this.save();
    for (const cb of this.trophyCallbacks) {
      try { cb(def); } catch {}
    }
    return true;
  }

  getTrophyStats() {
    const counts = { platinum: 0, gold: 0, silver: 0, bronze: 0, total: 0, points: 0 };
    const weights = { platinum: 180, gold: 90, silver: 30, bronze: 15 };
    for (const def of TROPHY_DEFINITIONS) {
      if (this.data.unlockedTrophies[def.id]) {
        counts[def.grade]++;
        counts.total++;
        counts.points += weights[def.grade];
      }
    }
    const level = 1 + Math.floor(counts.points / 120);
    const pct = Math.min(99, Math.round(((counts.points % 120) / 120) * 100));
    return { ...counts, level, pct };
  }

  addScreenshot(title, dataUrl) {
    const shot = {
      id: `shot_${Date.now()}`,
      title,
      date: new Date().toLocaleString(),
      dataUrl
    };
    this.data.screenshots.unshift(shot);
    if (this.data.screenshots.length > 12) this.data.screenshots.pop();
    this.save();
    this.unlockTrophy('sys_snap');
    return shot;
  }

  updateSave(gameKey, patch) {
    if (!this.data.saves[gameKey]) return;
    this.data.saves[gameKey] = {
      ...this.data.saves[gameKey],
      ...patch,
      updated: new Date().toISOString().slice(0, 10)
    };
    this.save();
  }
}

export const xmbState = new XmbStateManager();
