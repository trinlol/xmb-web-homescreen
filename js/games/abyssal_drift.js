// ============================================================================
// Abyssal Drift — Bioluminescent Deep-Sea Evolution Simulator
// ============================================================================

const DEPTH_PALETTES = [
  ['#042f40', '#0a6c82', '#7ef9ff'],
  ['#03253a', '#074e6c', '#5eead4'],
  ['#061d3b', '#173e73', '#93c5fd'],
  ['#131438', '#312e81', '#c4b5fd'],
  ['#1a092b', '#4c1d95', '#f0abfc']
];

export function createAbyssalDriftGame(api) {
  const { canvas, width, height, audio } = api;
  const save = api.getSave('abyssal_drift');

  let depth = 0;
  let eaten = 0;
  let target = { x: width / 2, y: height / 2 };
  let boosting = false;
  const keys = {};

  const segments = Array.from({ length: 5 }, (_, i) => ({
    x: width / 2 - i * 14,
    y: height / 2,
    r: i === 0 ? 11 : Math.max(5, 10 - i * 0.35)
  }));

  let organisms = [];
  let spores = [];

  function populateLayer() {
    organisms = Array.from({ length: 14 }, () => ({
      x: 60 + Math.random() * (width - 120),
      y: 60 + Math.random() * (height - 120),
      vx: (Math.random() - 0.5) * 48,
      vy: (Math.random() - 0.5) * 48,
      r: 5 + Math.random() * 5,
      phase: Math.random() * 6
    }));
    spores = [
      { kind: 'dive', x: width * 0.82, y: height * 0.72, r: 15 },
      { kind: 'rise', x: width * 0.18, y: height * 0.28, r: 15 }
    ];
  }

  populateLayer();

  const onMove = (e) => {
    const r = canvas.getBoundingClientRect();
    target.x = ((e.clientX - r.left) / r.width) * width;
    target.y = ((e.clientY - r.top) / r.height) * height;
  };
  const onDown = () => { boosting = true; };
  const onUp = () => { boosting = false; };

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mousedown', onDown);
  window.addEventListener('mouseup', onUp);

  return {
    destroy() {
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    },
    onKeyDown(e) { keys[e.key.toLowerCase()] = true; },
    onKeyUp(e) { keys[e.key.toLowerCase()] = false; },
    update(dt) {
      const kx = (keys['arrowright'] || keys['d'] ? 1 : 0) - (keys['arrowleft'] || keys['a'] ? 1 : 0);
      const ky = (keys['arrowdown'] || keys['s'] ? 1 : 0) - (keys['arrowup'] || keys['w'] ? 1 : 0);
      if (kx || ky) {
        target.x = Math.max(20, Math.min(width - 20, segments[0].x + kx * 120));
        target.y = Math.max(20, Math.min(height - 20, segments[0].y + ky * 120));
      }

      const head = segments[0];
      const dx = target.x - head.x;
      const dy = target.y - head.y;
      const dist = Math.hypot(dx, dy) || 1;
      const spd = (boosting || keys[' ']) ? 240 : 145;
      if (dist > 6) {
        head.x += (dx / dist) * Math.min(dist, spd * dt);
        head.y += (dy / dist) * Math.min(dist, spd * dt);
      }

      for (let i = 1; i < segments.length; i++) {
        const prev = segments[i - 1];
        const cur = segments[i];
        const ddx = prev.x - cur.x;
        const ddy = prev.y - cur.y;
        const d = Math.hypot(ddx, ddy) || 1;
        if (d > 14) {
          cur.x = prev.x - (ddx / d) * 14;
          cur.y = prev.y - (ddy / d) * 14;
        }
      }

      for (let i = organisms.length - 1; i >= 0; i--) {
        const o = organisms[i];
        o.phase += dt * 3;
        o.x += o.vx * dt; o.y += o.vy * dt;
        if (o.x < 20 || o.x > width - 20) o.vx *= -1;
        if (o.y < 20 || o.y > height - 20) o.vy *= -1;

        if (Math.hypot(head.x - o.x, head.y - o.y) < head.r + o.r + 4) {
          eaten++;
          organisms.splice(i, 1);
          const tail = segments[segments.length - 1];
          if (segments.length < 24) {
            segments.push({ x: tail.x, y: tail.y, r: Math.max(4, 10 - segments.length * 0.25) });
          }
          const scale = [329.63, 392, 440, 523.25, 659.25, 783.99];
          audio.playTone(scale[eaten % scale.length], 0.28, 'sine', 0.06);

          if (segments.length >= 10) api.unlockTrophy('fl_evolve');
          if (eaten >= 25) api.unlockTrophy('fl_zen');
          api.updateSave('abyssal_drift', {
            bestSegments: Math.max(save.bestSegments || 5, segments.length),
            maxDepth: Math.max(save.maxDepth || 1, depth + 1)
          });

          organisms.push({
            x: 40 + Math.random() * (width - 80),
            y: 40 + Math.random() * (height - 80),
            vx: (Math.random() - 0.5) * 52,
            vy: (Math.random() - 0.5) * 52,
            r: 5 + Math.random() * 5,
            phase: 0
          });
        }
      }

      for (const s of spores) {
        if (Math.hypot(head.x - s.x, head.y - s.y) < head.r + s.r) {
          if (s.kind === 'dive' && depth < DEPTH_PALETTES.length - 1) {
            depth++;
            audio.playTone(260, 0.35, 'sine', 0.07, 180);
            if (depth >= 2) api.unlockTrophy('fl_deep');
            populateLayer();
          } else if (s.kind === 'rise' && depth > 0) {
            depth--;
            audio.playTone(260, 0.35, 'sine', 0.07, 420);
            populateLayer();
          }
        }
      }

      api.setHud(`
        <span>DEPTH LAYER <strong>${depth + 1} / ${DEPTH_PALETTES.length}</strong></span>
        <span>SEGMENTS <strong>${segments.length}</strong></span>
        <span>EVOLVED <strong>${eaten}</strong></span>
        <span>RED SPORE: Dive • BLUE SPORE: Rise</span>
      `);
    },
    draw(ctx) {
      const [c0, c1, c2] = DEPTH_PALETTES[depth];
      const g = ctx.createRadialGradient(width / 2, height / 2, 40, width / 2, height / 2, width * 0.7);
      g.addColorStop(0, c1);
      g.addColorStop(1, c0);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);

      for (const s of spores) {
        if (s.kind === 'rise' && depth === 0) continue;
        if (s.kind === 'dive' && depth === DEPTH_PALETTES.length - 1) continue;
        const col = s.kind === 'dive' ? '#fb7185' : '#38bdf8';
        ctx.save();
        ctx.strokeStyle = col;
        ctx.fillStyle = col + '33';
        ctx.lineWidth = 2;
        ctx.shadowColor = col;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      for (const o of organisms) {
        ctx.save();
        ctx.fillStyle = c2;
        ctx.shadowColor = c2;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r + Math.sin(o.phase) * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      segments.forEach((s, i) => (i === 0 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y)));
      ctx.stroke();

      for (let i = segments.length - 1; i >= 0; i--) {
        const s = segments[i];
        ctx.save();
        ctx.fillStyle = i === 0 ? '#ffffff' : c2;
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = i === 0 ? 18 : 10;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  };
}
