// ============================================================================
// Animated Silk Wave & Sparkle Background Renderer
// ============================================================================

export const WAVE_THEMES = {
  dynamic: {
    name: 'Original (Dynamic Time)',
    swatch: '#2c6bd8',
    top: [10, 32, 76],
    bottom: [3, 10, 26],
    ribbonA: [70, 158, 255],
    ribbonB: [135, 215, 255],
    sparkle: [215, 240, 255]
  },
  classicBlue: {
    name: 'Classic Silk Blue',
    swatch: '#1a56c4',
    top: [12, 46, 118],
    bottom: [4, 14, 40],
    ribbonA: [64, 152, 255],
    ribbonB: [148, 216, 255],
    sparkle: [200, 235, 255]
  },
  midnight: {
    name: 'Midnight Obsidian',
    swatch: '#1c2436',
    top: [16, 22, 36],
    bottom: [4, 6, 12],
    ribbonA: [100, 130, 180],
    ribbonB: [180, 205, 240],
    sparkle: [220, 230, 255]
  },
  crimson: {
    name: 'Crimson Silk',
    swatch: '#b8253d',
    top: [92, 14, 30],
    bottom: [24, 4, 10],
    ribbonA: [235, 72, 102],
    ribbonB: [255, 165, 180],
    sparkle: [255, 215, 220]
  },
  emerald: {
    name: 'Emerald Forest',
    swatch: '#198c5c',
    top: [10, 68, 48],
    bottom: [4, 20, 16],
    ribbonA: [56, 205, 142],
    ribbonB: [152, 248, 205],
    sparkle: [210, 255, 235]
  },
  violet: {
    name: 'Royal Violet',
    swatch: '#7038b8',
    top: [54, 22, 98],
    bottom: [14, 6, 30],
    ribbonA: [154, 96, 245],
    ribbonB: [218, 175, 255],
    sparkle: [240, 220, 255]
  },
  sunset: {
    name: 'Sunset Amber',
    swatch: '#d67424',
    top: [106, 46, 14],
    bottom: [26, 10, 4],
    ribbonA: [248, 146, 56],
    ribbonB: [255, 214, 138],
    sparkle: [255, 238, 200]
  },
  teal: {
    name: 'Ocean Teal',
    swatch: '#1494a6',
    top: [8, 66, 82],
    bottom: [3, 18, 26],
    ribbonA: [48, 198, 222],
    ribbonB: [150, 240, 252],
    sparkle: [215, 250, 255]
  },
  // Bonus themes unlockable in the Digital Store
  auroraMint: {
    name: 'Aurora Phosphor',
    swatch: '#10b981',
    top: [4, 34, 20],
    bottom: [2, 10, 6],
    ribbonA: [24, 235, 140],
    ribbonB: [145, 255, 195],
    sparkle: [185, 255, 215]
  },
  deepSapphire: {
    name: 'Deep Sapphire',
    swatch: '#1d4ed8',
    top: [6, 16, 62],
    bottom: [2, 4, 16],
    ribbonA: [46, 108, 255],
    ribbonB: [130, 190, 255],
    sparkle: [210, 230, 255]
  },
  solarGold: {
    name: 'Solar Gold',
    swatch: '#f59e0b',
    top: [72, 46, 8],
    bottom: [18, 10, 2],
    ribbonA: [255, 186, 48],
    ribbonB: [255, 236, 160],
    sparkle: [255, 245, 200]
  }
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpColor(curr, target, t) {
  return [
    lerp(curr[0], target[0], t),
    lerp(curr[1], target[1], t),
    lerp(curr[2], target[2], t)
  ];
}

function getDynamicPalette() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 11) return WAVE_THEMES.teal;
  if (hour >= 11 && hour < 17) return WAVE_THEMES.classicBlue;
  if (hour >= 17 && hour < 20) return WAVE_THEMES.violet;
  return WAVE_THEMES.midnight;
}

export class WaveRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.themeKey = 'classicBlue';
    this.waveStyle = 'slim';
    this.sparklesEnabled = true;
    this.speedMultiplier = 1.0;
    this.brightness = 1.0;
    this.audioEnergy = 0;

    const initial = WAVE_THEMES[this.themeKey];
    this.current = {
      top: [...initial.top],
      bottom: [...initial.bottom],
      ribbonA: [...initial.ribbonA],
      ribbonB: [...initial.ribbonB],
      sparkle: [...initial.sparkle]
    };

    this.time = 0;
    this.lastFrame = performance.now();
    this.particles = [];
    this.fps = 60;

    this.resize();
    this.initParticles();
    window.addEventListener('resize', () => this.resize());
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  initParticles() {
    this.particles = Array.from({ length: 72 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 0.7 + Math.random() * 1.9,
      vx: 0.08 + Math.random() * 0.25,
      vy: -0.05 - Math.random() * 0.18,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.8 + Math.random() * 1.8
    }));
  }

  setTheme(key) { if (WAVE_THEMES[key]) this.themeKey = key; }
  setWaveStyle(style) { this.waveStyle = style === 'classic' ? 'classic' : 'slim'; }
  setSparkles(enabled) { this.sparklesEnabled = enabled; }
  setSpeed(mult) { this.speedMultiplier = mult; }
  setBrightness(val) { this.brightness = val; }
  setAudioEnergy(val) { this.audioEnergy = val; }

  getTargetPalette() {
    if (this.themeKey === 'dynamic') return getDynamicPalette();
    return WAVE_THEMES[this.themeKey] || WAVE_THEMES.classicBlue;
  }

  drawRibbon(layerIndex, t) {
    const { ctx, width, height } = this;
    const isClassic = this.waveStyle === 'classic';
    const baseY = height * ((isClassic ? 0.52 : 0.48) + layerIndex * (isClassic ? 0.035 : 0.055));
    const ampBoost = 1 + this.audioEnergy * 0.55;
    const amp = height * ((isClassic ? 0.095 : 0.065) + layerIndex * 0.02) * ampBoost;
    const freq = (isClassic ? 0.0017 : 0.0022) + layerIndex * 0.00055;
    const phase = t * (0.42 + layerIndex * 0.12) + layerIndex * 1.4;
    const thickness = (isClassic ? 110 : 54) + layerIndex * (isClassic ? 30 : 22);
    const step = Math.max(16, Math.floor(width / 72));

    const topPoints = [];
    const botPoints = [];

    for (let x = -step; x <= width + step; x += step) {
      const n1 = Math.sin(x * freq + phase);
      const n2 = Math.cos(x * freq * 1.7 - phase * 0.72 + layerIndex);
      const n3 = Math.sin(x * freq * 0.55 + t * 0.25);
      const yCenter = baseY + (n1 * 0.58 + n2 * 0.28 + n3 * 0.14) * amp;
      const localThick = thickness * (0.52 + 0.48 * Math.sin(x * 0.003 + phase * 0.6));

      topPoints.push([x, yCenter - localThick * 0.5]);
      botPoints.push([x, yCenter + localThick * 0.5]);
    }

    const [rA, gA, bA] = this.current.ribbonA;
    const [rB, gB, bB] = this.current.ribbonB;

    const grad = ctx.createLinearGradient(0, baseY - amp - thickness, 0, baseY + amp + thickness);
    const alphaMain = ((isClassic ? 0.16 : 0.14) - layerIndex * 0.022) * this.brightness;
    grad.addColorStop(0, `rgba(${rB | 0}, ${gB | 0}, ${bB | 0}, 0)`);
    grad.addColorStop(0.28, `rgba(${rB | 0}, ${gB | 0}, ${bB | 0}, ${(alphaMain * 1.45).toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(${rA | 0}, ${gA | 0}, ${bA | 0}, ${alphaMain.toFixed(3)})`);
    grad.addColorStop(1, `rgba(${rA | 0}, ${gA | 0}, ${bA | 0}, 0)`);

    ctx.beginPath();
    ctx.moveTo(topPoints[0][0], topPoints[0][1]);
    for (let i = 1; i < topPoints.length; i++) ctx.lineTo(topPoints[i][0], topPoints[i][1]);
    for (let i = botPoints.length - 1; i >= 0; i--) ctx.lineTo(botPoints[i][0], botPoints[i][1]);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(topPoints[0][0], topPoints[0][1]);
    for (let i = 1; i < topPoints.length; i++) ctx.lineTo(topPoints[i][0], topPoints[i][1]);
    ctx.strokeStyle = `rgba(${rB | 0}, ${gB | 0}, ${bB | 0}, ${((0.24 - layerIndex * 0.045) * this.brightness).toFixed(3)})`;
    ctx.lineWidth = isClassic ? 2.2 : 1.5;
    ctx.stroke();
  }

  drawParticles(dt) {
    if (!this.sparklesEnabled) return;
    const { ctx, width, height } = this;
    const [sr, sg, sb] = this.current.sparkle;

    for (const p of this.particles) {
      p.x += p.vx * this.speedMultiplier * (dt * 60);
      p.y += p.vy * this.speedMultiplier * (dt * 60);
      p.phase += dt * p.twinkleSpeed;

      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }

      const alpha = (0.12 + 0.45 * (0.5 + 0.5 * Math.sin(p.phase))) * this.brightness;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${sr | 0}, ${sg | 0}, ${sb | 0}, ${alpha.toFixed(3)})`;
      ctx.fill();
    }
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    if (dt > 0) this.fps = Math.round(lerp(this.fps, 1 / dt, 0.08));
    this.time += dt * this.speedMultiplier;

    const target = this.getTargetPalette();
    const blend = Math.min(1, dt * 3.2);
    this.current.top = lerpColor(this.current.top, target.top, blend);
    this.current.bottom = lerpColor(this.current.bottom, target.bottom, blend);
    this.current.ribbonA = lerpColor(this.current.ribbonA, target.ribbonA, blend);
    this.current.ribbonB = lerpColor(this.current.ribbonB, target.ribbonB, blend);
    this.current.sparkle = lerpColor(this.current.sparkle, target.sparkle, blend);

    const { ctx, width, height } = this;
    const [tR, tG, tB] = this.current.top.map(c => Math.min(255, c * this.brightness));
    const [bR, bG, bB] = this.current.bottom.map(c => Math.min(255, c * this.brightness));

    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, `rgb(${tR | 0}, ${tG | 0}, ${tB | 0})`);
    bgGrad.addColorStop(0.55, `rgb(${((tR + bR) * 0.45) | 0}, ${((tG + bG) * 0.45) | 0}, ${((tB + bB) * 0.52) | 0})`);
    bgGrad.addColorStop(1, `rgb(${bR | 0}, ${bG | 0}, ${bB | 0})`);

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = 'screen';
    const layerCount = this.waveStyle === 'classic' ? 5 : 4;
    for (let i = 0; i < layerCount; i++) {
      this.drawRibbon(i, this.time);
    }

    this.drawParticles(dt);
    requestAnimationFrame(this.loop);
  }
}
