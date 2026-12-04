// ============================================================================
// Orbital Asteroid Blaster — 360° Planetary Arena Shooter
// ============================================================================

export function createOrbitalBlasterGame(api) {
  const { canvas, width, height, audio } = api;
  const save = api.getSave('orbital_blaster');

  let ship = { x: width / 2, y: height / 2, vx: 0, vy: 0, angle: -Math.PI / 2, invuln: 1.5, boostCd: 0, boostTimer: 0 };
  let weapon = 'rock';
  let lives = 3;
  let bombs = 3;
  let score = 0;
  let multiplier = 1;
  let wave = 1;
  let gameOver = false;
  let fireCd = 0;
  let mouse = { x: width / 2, y: height / 2 - 80, down: false };
  const keys = {};
  let bullets = [];
  let asteroids = [];
  let particles = [];

  function spawnWave(num) {
    const count = 4 + num * 2;
    for (let i = 0; i < count; i++) {
      const edge = Math.random() * Math.PI * 2;
      const dist = Math.max(width, height) * 0.45;
      const x = width / 2 + Math.cos(edge) * dist;
      const y = height / 2 + Math.sin(edge) * dist;
      const ang = Math.atan2(height / 2 - y, width / 2 - x) + (Math.random() - 0.5) * 0.9;
      const spd = 45 + Math.random() * (35 + num * 8);
      asteroids.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 26 + Math.random() * 12,
        kind: Math.random() > 0.48 ? 'rock' : 'ice',
        hp: 2 + Math.floor(num / 2),
        rot: Math.random() * 6,
        rotV: (Math.random() - 0.5) * 2
      });
    }
  }

  function spawnBurst(x, y, color, n = 12) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * 140;
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.45 + Math.random() * 0.35, color });
    }
  }

  function triggerBomb() {
    if (bombs <= 0 || gameOver) return;
    bombs--;
    audio.playTone(140, 0.35, 'sawtooth', 0.1, 40);
    api.unlockTrophy('sd_bomb');
    for (const a of asteroids) {
      score += 120 * multiplier;
      spawnBurst(a.x, a.y, '#38bdf8', 10);
    }
    asteroids = [];
  }

  function reset() {
    ship = { x: width / 2, y: height / 2, vx: 0, vy: 0, angle: -Math.PI / 2, invuln: 1.5, boostCd: 0, boostTimer: 0 };
    lives = 3; bombs = 3; score = 0; multiplier = 1; wave = 1; gameOver = false;
    bullets = []; asteroids = []; particles = [];
    spawnWave(1);
  }

  spawnWave(1);

  const onMouseMove = (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * width;
    mouse.y = ((e.clientY - r.top) / r.height) * height;
  };
  const onMouseDown = (e) => { if (e.button === 2) { triggerBomb(); return; } mouse.down = true; };
  const onMouseUp = () => { mouse.down = false; };
  const onCtx = (e) => e.preventDefault();

  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('contextmenu', onCtx);

  return {
    destroy() {
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('contextmenu', onCtx);
    },
    onKeyDown(e) {
      keys[e.key.toLowerCase()] = true;
      if (e.key === 'q' || e.key === 'Q' || e.key === 'e' || e.key === 'E') {
        weapon = weapon === 'rock' ? 'ice' : 'rock';
        audio.playTone(weapon === 'rock' ? 420 : 880, 0.07, 'triangle', 0.05);
      }
      if (e.key === 'b' || e.key === 'B') triggerBomb();
      if (e.key === ' ' && ship.boostCd <= 0 && !gameOver) {
        ship.boostTimer = 0.25; ship.boostCd = 1.6; ship.invuln = Math.max(ship.invuln, 0.35);
        audio.playTone(320, 0.14, 'triangle', 0.07, 940);
      }
      if (gameOver && (e.key === 'Enter' || e.key === 'r' || e.key === 'R')) reset();
    },
    onKeyUp(e) { keys[e.key.toLowerCase()] = false; },
    update(dt) {
      if (gameOver) return;

      const ax = (keys['d'] || keys['arrowright'] ? 1 : 0) - (keys['a'] || keys['arrowleft'] ? 1 : 0);
      const ay = (keys['s'] || keys['arrowdown'] ? 1 : 0) - (keys['w'] || keys['arrowup'] ? 1 : 0);
      const accel = ship.boostTimer > 0 ? 1100 : 540;
      ship.vx += ax * accel * dt;
      ship.vy += ay * accel * dt;
      ship.vx *= Math.pow(0.12, dt);
      ship.vy *= Math.pow(0.12, dt);
      ship.x = Math.max(20, Math.min(width - 20, ship.x + ship.vx * dt));
      ship.y = Math.max(20, Math.min(height - 20, ship.y + ship.vy * dt));
      ship.angle = Math.atan2(mouse.y - ship.y, mouse.x - ship.x);

      if (ship.invuln > 0) ship.invuln -= dt;
      if (ship.boostCd > 0) ship.boostCd -= dt;
      if (ship.boostTimer > 0) ship.boostTimer -= dt;

      fireCd -= dt;
      if ((mouse.down || keys['j'] || keys['f']) && fireCd <= 0) {
        fireCd = weapon === 'rock' ? 0.11 : 0.085;
        const spread = weapon === 'rock' ? [-0.08, 0, 0.08] : [-0.03, 0.03];
        for (const s of spread) {
          const a = ship.angle + s;
          bullets.push({
            x: ship.x + Math.cos(a) * 16, y: ship.y + Math.sin(a) * 16,
            vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, kind: weapon, life: 1.0
          });
        }
        audio.playTone(weapon === 'rock' ? 520 : 940, 0.04, 'square', 0.03, 240);
      }

      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        if (b.life <= 0 || b.x < 0 || b.x > width || b.y < 0 || b.y > height) bullets.splice(i, 1);
      }

      for (let i = asteroids.length - 1; i >= 0; i--) {
        const a = asteroids[i];
        a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.rotV * dt;
        if (a.x < -30) a.x = width + 30;
        if (a.x > width + 30) a.x = -30;
        if (a.y < -30) a.y = height + 30;
        if (a.y > height + 30) a.y = -30;

        for (let j = bullets.length - 1; j >= 0; j--) {
          const b = bullets[j];
          if (Math.hypot(b.x - a.x, b.y - a.y) < a.r) {
            a.hp -= (b.kind === a.kind ? 2 : 1);
            bullets.splice(j, 1);
            if (a.hp <= 0) {
              score += 150 * multiplier;
              multiplier = Math.min(10, multiplier + 1);
              spawnBurst(a.x, a.y, a.kind === 'rock' ? '#fb923c' : '#38bdf8', 10);
              audio.playTone(220, 0.09, 'sawtooth', 0.05, 80);
              if (a.r > 18) {
                for (let k = 0; k < 2; k++) {
                  const ang = Math.random() * Math.PI * 2;
                  asteroids.push({ x: a.x, y: a.y, vx: Math.cos(ang) * 95, vy: Math.sin(ang) * 95, r: a.r * 0.55, kind: a.kind, hp: 1, rot: 0, rotV: 2 });
                }
              }
              asteroids.splice(i, 1);
              break;
            }
          }
        }

        if (asteroids[i] && ship.invuln <= 0 && Math.hypot(ship.x - a.x, ship.y - a.y) < a.r + 12) {
          lives--; multiplier = 1; ship.invuln = 2.0;
          spawnBurst(ship.x, ship.y, '#f43f5e', 18);
          audio.playTone(140, 0.25, 'sawtooth', 0.09, 45);
          if (lives <= 0) {
            gameOver = true;
            if (score > (save.highScore || 0)) {
              api.updateSave('orbital_blaster', { highScore: score, bestWave: Math.max(save.bestWave || 1, wave) });
            }
          }
        }
      }

      if (asteroids.length === 0) {
        wave++;
        if (wave >= 2) api.unlockTrophy('sd_wave2');
        spawnWave(wave);
      }
      if (score >= 5000) api.unlockTrophy('sd_score');

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }

      api.setHud(`
        <span>WAVE <strong>${wave}</strong></span>
        <span>WEAPON <strong style="color:${weapon === 'rock' ? '#fb923c' : '#38bdf8'}">${weapon === 'rock' ? 'ROCK CRUSHER (Q)' : 'ICE SPLITTER (Q)'}</strong></span>
        <span>LIVES <strong>${'♥'.repeat(Math.max(0, lives))}</strong> • BOMBS <strong>${bombs} (B)</strong></span>
        <span>SCORE <strong>${score.toLocaleString()}</strong> (×${multiplier})</span>
      `);
    },
    draw(ctx) {
      ctx.fillStyle = '#040814';
      ctx.fillRect(0, 0, width, height);

      const pg = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, 210);
      pg.addColorStop(0, 'rgba(30, 80, 175, 0.32)');
      pg.addColorStop(0.8, 'rgba(15, 35, 80, 0.14)');
      pg.addColorStop(1, 'transparent');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, 210, 0, Math.PI * 2);
      ctx.fill();

      for (const a of asteroids) {
        ctx.save();
        ctx.translate(a.x, a.y);
        ctx.rotate(a.rot);
        ctx.strokeStyle = a.kind === 'rock' ? '#fb923c' : '#38bdf8';
        ctx.fillStyle = a.kind === 'rock' ? 'rgba(180, 83, 9, 0.4)' : 'rgba(14, 116, 144, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 7; k++) {
          const ang = (k / 7) * Math.PI * 2;
          const rad = a.r * (k % 2 === 0 ? 1 : 0.78);
          if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      for (const b of bullets) {
        ctx.fillStyle = b.kind === 'rock' ? '#fdba74' : '#7dd3fc';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of particles) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillRect(p.x, p.y, 3, 3);
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(ship.x, ship.y);
      ctx.rotate(ship.angle);
      if (ship.invuln > 0 && Math.floor(ship.invuln * 12) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#e0f2fe';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(-12, -11);
      ctx.lineTo(-7, 0);
      ctx.lineTo(-12, 11);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (gameOver) {
        ctx.fillStyle = 'rgba(2, 6, 18, 0.78)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.font = '300 32px Helvetica Neue, sans-serif';
        ctx.fillText('ORBIT OVERRUN — GAME OVER', width / 2, height / 2 - 18);
        ctx.font = '400 18px Helvetica Neue, sans-serif';
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText(`Score: ${score.toLocaleString()} • Wave ${wave}`, width / 2, height / 2 + 18);
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillText('Press ENTER or R to Play Again • Press H for In-Game Menu', width / 2, height / 2 + 52);
      }
    }
  };
}
