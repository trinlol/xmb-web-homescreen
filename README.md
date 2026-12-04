# Cross-Media Bar (XMB) — Interactive Web Homescreen

> **Disclaimer — No Affiliation with Sony**
> This project is an independent, fan-made, open-source web interface recreation inspired by classic horizontal-and-vertical cross-media bar menus. It is **not affiliated with, endorsed by, sponsored by, or associated with Sony Group Corporation, Sony Interactive Entertainment**, or any of their subsidiaries or trademarks. All branding, logos, and trademarked names have been omitted. All visuals, audio synthesis, and playable mini-games are original HTML5/CSS/JavaScript implementations.

## Features

- **Animated Silk Wave Background**: Real-time HTML5 Canvas multi-layer silk ribbon wave with floating sparkles, Slender vs. Classic wave styles, custom wallpapers, and 11 color themes (including time-of-day dynamic colors).
- **9-Column Cross-Media Navigation**: Full horizontal/vertical XMB layout across **Users**, **Settings**, **Photo**, **Music**, **Video**, **Game**, **Network**, **Store**, and **Friends** with keyboard, mouse/scroll, and Gamepad API support.
- **Web Audio API Engine**: Procedurally synthesized startup chime, UI navigation ticks, confirm/back/options cues, trophy ping, and a 6-track background music synthesizer with real-time FFT visualizers (*Earth Globe*, *Spectrum Bars*, *Silk Pulse*).
- **6 Built-In Playable Arcade Games** (with pause **In-Game Menu**, screenshot capture to Photo Gallery, persistent high scores, and earnable Trophies):
  - **Anti-Gravity Zone Racer** — 3D perspective neon speedway racer
  - **Orbital Asteroid Blaster** — 360° arena asteroid shooter with dual weapons, boost & smart bombs
  - **Abyssal Drift** — Bioluminescent deep-sea evolution simulator across 5 depth layers
  - **Neon Blocks** — Falling tetromino puzzle with ghost piece, Hold slot, and levels
  - **Apex Circuit Time Trial** — Top-down drift circuit racer with lap timer & license targets
  - **Classic Arcade Pack** — 3-in-1 retro mini-games (*Galactic Invaders*, *Neon Breakout*, *Cyber Snake*)
- **System Apps & Persistence**: Photo Gallery + Slideshow + Set as Wallpaper, HD procedural Video Showcase, Embedded Browser, 3D Rotating Earth Globe, Digital Storefront for unlocking bonus themes, Friends Messaging & Trophy Comparison, all persisted locally via `localStorage`.

## Running Locally

Zero build step or dependencies required — serve the directory with any static HTTP server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Controls

| Action | Keys / Input |
|---|---|
| Navigate | `Arrow Keys` / `WASD` / Mouse Click & Wheel / Gamepad |
| Enter / Confirm | `Enter` / `Space` / `X` |
| Back / Close | `Esc` / `Backspace` / `C` |
| Options Drawer | `T` / `Tab` / Right-Click |
| In-Game Menu | `H` or `Esc` while playing any game |

## License

MIT License — see [LICENSE](LICENSE).
