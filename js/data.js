// ============================================================================
// Cross-Media Bar (XMB) — Categories, SVG Icons & Menu Tree
// ============================================================================

import { xmbState, GAMES_LIBRARY } from './state.js';
import { GALLERY_PHOTOS, MUSIC_TRACKS } from './apps/media.js';

export const ICONS = {
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="8" r="3.6"/><path d="M5 19.5c0-3.6 3.1-6 7-6s7 2.4 7 6"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z"/></svg>`,
  photo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M21 16l-5-5-4 4-2.5-2.5L3 19"/></svg>`,
  music: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>`,
  video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4M10.5 9.5l4 2.5-4 2.5v-5Z"/></svg>`,
  game: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6.5 8.5h11a4 4 0 0 1 3.9 4.8l-.8 3.6a2.4 2.4 0 0 1-4.1 1.1L14.5 16h-5l-2 2a2.4 2.4 0 0 1-4.1-1.1l-.8-3.6a4 4 0 0 1 3.9-4.8Z"/><path d="M8 11.5v3M6.5 13h3"/><circle cx="15.5" cy="12" r="0.8" fill="currentColor"/><circle cx="17.5" cy="13.5" r="0.8" fill="currentColor"/></svg>`,
  network: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>`,
  store: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`,
  friends: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><circle cx="16.5" cy="9.5" r="2.3"/><path d="M16.5 14c2.2 0 4 1.4 4 4"/></svg>`,

  power: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3v8"/><path d="M6.8 6.5a8 8 0 1 0 10.4 0"/></svg>`,
  plusUser: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="10" cy="8" r="3.2"/><path d="M4 19c0-3.2 2.7-5.5 6-5.5s6 2.3 6 5.5"/><path d="M19 8v6M16 11h6"/></svg>`,
  palette: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="14.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="16" cy="13.5" r="1.2" fill="currentColor"/><circle cx="9.5" cy="15" r="1.2" fill="currentColor"/></svg>`,
  display: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>`,
  sound: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M11 5L6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>`,
  chip: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>`,
  update: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/></svg>`,
  trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v5M8 20h8"/></svg>`,
  save: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 4h11l3 3v13H5V4Z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/></svg>`,
  folder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z"/></svg>`,
  browser: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>`,
  play: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polygon points="7,5 19,12 7,19" fill="currentColor"/></svg>`,
  spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2Z"/></svg>`
};

export function buildXmbCategories(runtime) {
  const data = xmbState.data;
  const activeUser = xmbState.getActiveUser();
  const tStats = xmbState.getTrophyStats();

  const gameItems = [
    {
      id: 'game-trophies',
      title: 'Trophy Collection',
      subtitle: `Level ${tStats.level} • ${tStats.total} Trophies Earned`,
      icon: ICONS.trophy,
      action: 'app-trophies',
      preview: {
        title: 'Trophy Collection',
        badge: `LEVEL ${tStats.level}`,
        accent: 'linear-gradient(135deg, #2b2210, #9c721f 55%, #ffd970)',
        desc: 'Inspect earned and locked trophies across every built-in playable game and system milestone.',
        meta: { Platinum: String(tStats.platinum), Gold: String(tStats.gold), Silver: String(tStats.silver), Bronze: String(tStats.bronze) }
      }
    },
    ...GAMES_LIBRARY.map(g => ({
      id: g.id,
      title: g.title,
      subtitle: g.subtitle,
      gameCover: { short: g.short, accent: g.accent },
      action: 'launch-game',
      gameId: g.id,
      backdrop: g.backdrop,
      preview: {
        title: g.title,
        badge: g.badge,
        accent: g.accent,
        desc: g.desc,
        meta: { Format: 'HTML5 Canvas', Size: `${g.sizeMb} MB`, Saves: 'Auto-Save', Controls: 'Keys / Mouse' }
      }
    })),
    {
      id: 'game-savedata',
      title: 'Saved Data Utility',
      subtitle: `${Object.keys(data.saves).length} Saved High Score Profiles`,
      icon: ICONS.save,
      action: 'app-saves'
    }
  ];

  return [
    {
      id: 'users',
      label: 'Users',
      icon: ICONS.users,
      items: [
        { id: 'u-power', title: 'Turn Off System', subtitle: 'Shutdown / Replay Startup Sequence', icon: ICONS.power, action: 'power-off' },
        { id: 'u-new', title: 'Create New User', subtitle: 'Add a persistent local user profile', icon: ICONS.plusUser, action: 'create-user' },
        ...data.users.map(u => ({
          id: `usr-${u.id}`,
          title: u.name,
          subtitle: u.id === activeUser.id ? `Active Profile • ${u.comment}` : `Switch to ${u.name}`,
          icon: ICONS.users,
          action: 'switch-user',
          userId: u.id
        }))
      ]
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: ICONS.settings,
      items: [
        { id: 'set-theme', title: 'Theme Settings', subtitle: `Wave: ${data.waveTheme} • ${data.unlockedThemes.length} Themes Available`, icon: ICONS.palette, submenu: 'theme' },
        { id: 'set-display', title: 'Display Settings', subtitle: `${data.resolutionLabel} • Scanlines: ${data.scanlines ? 'On' : 'Off'}`, icon: ICONS.display, submenu: 'display' },
        { id: 'set-sound', title: 'Sound Settings', subtitle: `Key Tone: ${data.keyTones ? 'On' : 'Off'}`, icon: ICONS.sound, submenu: 'sound' },
        { id: 'set-net', title: 'Network Settings', subtitle: 'Run Connection Speed & Status Test', icon: ICONS.network, action: 'app-net-test' },
        { id: 'set-sys', title: 'System Settings', subtitle: `${data.systemName} • System Info & Preferences`, icon: ICONS.chip, submenu: 'system' },
        { id: 'set-update', title: 'System Update', subtitle: 'Check web release version', icon: ICONS.update, action: 'check-update' }
      ]
    },
    {
      id: 'photo',
      label: 'Photo',
      icon: ICONS.photo,
      items: [
        {
          id: 'photo-shots',
          title: 'Game Screenshots',
          subtitle: `${data.screenshots.length} Captured In-Game Frames`,
          icon: ICONS.folder,
          action: 'app-photo-shots'
        },
        ...GALLERY_PHOTOS.map((p, idx) => ({
          id: p.id,
          title: p.title,
          subtitle: p.subtitle,
          icon: ICONS.photo,
          action: 'app-photo',
          photoIndex: idx,
          preview: {
            title: p.title,
            badge: '1080p ART',
            accent: `linear-gradient(135deg, ${p.palette[0]}, ${p.palette[1]} 55%, ${p.palette[2]})`,
            desc: 'Open in the Photo Gallery for Slideshow playback or Set as XMB Wallpaper.',
            meta: { Resolution: '1920 × 1080', Format: 'HD Canvas' }
          }
        }))
      ]
    },
    {
      id: 'music',
      label: 'Music',
      icon: ICONS.music,
      items: [
        {
          id: 'music-viz',
          title: 'Music Visualizer',
          subtitle: 'Earth Globe, FFT Spectrum Bars & Silk Wave',
          icon: ICONS.spark,
          action: 'app-music-viz',
          trackIndex: 0
        },
        ...MUSIC_TRACKS.map((t, idx) => ({
          id: t.id,
          title: t.title,
          subtitle: runtime.playingTrackId === t.id ? `▶ Now Playing — ${t.artist} (Press ✕ for Visualizer)` : `${t.artist} • ${t.duration}`,
          icon: ICONS.music,
          action: 'app-music-viz',
          trackIndex: idx
        }))
      ]
    },
    {
      id: 'video',
      label: 'Video',
      icon: ICONS.video,
      items: [
        { id: 'vid-shader', title: 'Vector Tunnel Shader Reel', subtitle: 'HD 1080p 60fps • Interactive Video Player', icon: ICONS.play, action: 'app-video', videoMode: 'shader' },
        { id: 'vid-earth', title: 'Orbital Horizon 1080p', subtitle: 'HD 1080p 60fps • Ambient Showcase', icon: ICONS.video, action: 'app-video', videoMode: 'earth' }
      ]
    },
    {
      id: 'game',
      label: 'Game',
      icon: ICONS.game,
      items: gameItems
    },
    {
      id: 'network',
      label: 'Network',
      icon: ICONS.network,
      items: [
        { id: 'net-browser', title: 'Internet Browser', subtitle: 'Embedded Web Portal & Documentation', icon: ICONS.browser, action: 'app-browser' },
        { id: 'net-globe', title: 'World Earth Globe', subtitle: 'Interactive 3D Rotating Globe & City Weather', icon: ICONS.spark, action: 'app-globe' },
        { id: 'net-test', title: 'Internet Connection Test', subtitle: 'Check simulated network diagnostics', icon: ICONS.network, action: 'app-net-test' }
      ]
    },
    {
      id: 'store',
      label: 'Store',
      icon: ICONS.store,
      items: [
        {
          id: 'store-main',
          title: 'Digital Storefront',
          subtitle: 'Unlock Bonus Silk Wave Themes & Browse Games',
          icon: ICONS.store,
          action: 'app-store',
          preview: {
            title: 'Digital Storefront',
            badge: 'FREE',
            accent: 'linear-gradient(135deg, #0b2545, #1d4ed8 60%, #60a5fa)',
            desc: 'Browse the built-in playable games catalog and unlock extra Silk Wave color themes for Theme Settings.',
            meta: { Status: data.onlineSignedIn ? 'Online' : 'Offline', Themes: `${data.unlockedThemes.length} Unlocked` }
          }
        },
        { id: 'store-signin', title: data.onlineSignedIn ? 'Go Offline' : 'Sign In Online', subtitle: data.onlineSignedIn ? `Signed in as ${activeUser.name}` : 'Connect profile', icon: ICONS.network, action: 'toggle-online' },
        { id: 'store-profile', title: 'Account & Trophy Card', subtitle: `Level ${tStats.level} • ${tStats.total} Trophies`, icon: ICONS.trophy, action: 'app-trophies' }
      ]
    },
    {
      id: 'friends',
      label: 'Friends',
      icon: ICONS.friends,
      items: [
        { id: 'fr-inbox', title: 'Message Box', subtitle: `${data.messages.length} Messages in Inbox`, icon: ICONS.mail, action: 'app-messages' },
        { id: 'fr-add', title: 'Add a Friend', subtitle: 'Add a friend to your roster', icon: ICONS.plusUser, action: 'add-friend' },
        ...data.friends.map(f => ({
          id: f.id,
          title: f.name,
          subtitle: f.game,
          status: f.status,
          friend: f,
          icon: ICONS.users,
          action: 'app-compare-friend',
          preview: {
            title: f.name,
            badge: f.status.toUpperCase(),
            accent: f.status === 'online'
              ? 'linear-gradient(135deg, #0d3326, #1b7a58 60%, #44e67e)'
              : 'linear-gradient(135deg, #1b2434, #3d4f6e)',
            desc: `${f.game}. Press ✕ to Compare Trophies or △ Options to Send a Message.`,
            meta: { 'Trophy Level': `Lv. ${f.level}`, Platinum: String(f.plat), Gold: String(f.gold), Status: f.status }
          }
        }))
      ]
    }
  ];
}
