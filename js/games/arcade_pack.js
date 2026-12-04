// ============================================================================
// Classic Arcade Pack — 3-in-1 Retro Mini-Games (Invaders, Breakout, Snake)
// ============================================================================

export function renderArcadePackModal(container, { audio, showToast, onOpenTrophies, onStopMusic, onClose, mountGame }) {
  let activeCleanup = null;

  const showMenu = () => {
    if (activeCleanup) { activeCleanup(); activeCleanup = null; }

    container.innerHTML = `
      <div class="modal-header">
        <div>
          <h2>Classic Arcade Pack</h2>
          <p class="modal-sub">Select a retro mini-game to play immediately</p>
        </div>
        <button class="modal-close-btn" id="modal-close"><span class="ctrl-btn btn-back">○</span> Exit to XMB</button>
      </div>
      <div class="arcade-grid">
        <div class="arcade-card" data-core="invaders">
          <div class="arcade-art" style="background:linear-gradient(135deg,#0f172a,#1d4ed8)">👾 INVADERS</div>
          <h3>Galactic Invaders</h3>
          <p>Wave alien shooter. Move with ←/→ and fire with Space.</p>
          <button class="ui-btn primary">Play</button>
        </div>
        <div class="arcade-card" data-core="breakout">
          <div class="arcade-art" style="background:linear-gradient(135deg,#2e1065,#db2777)">🧱 BREAKOUT</div>
          <h3>Neon Breakout</h3>
          <p>High-speed brick breaker. Steer paddle with ←/→ or Mouse.</p>
          <button class="ui-btn primary">Play</button>
        </div>
        <div class="arcade-card" data-core="snake">
          <div class="arcade-art" style="background:linear-gradient(135deg,#052e16,#10b981)">🐍 SNAKE</div>
          <h3>Cyber Snake</h3>
          <p>Retro grid arcade. Steer with Arrow Keys or WASD.</p>
          <button class="ui-btn primary">Play</button>
        </div>
      </div>
    `;

    container.querySelector('#modal-close').addEventListener('click', onClose);
    container.querySelectorAll('[data-core]').forEach(card => {
      card.addEventListener('click', () => {
        audio.playConfirm();
        launchCore(card.dataset.core);
      });
    });
  };

  function launchCore(core) {
    const configs = {
      invaders: { title: 'Galactic Invaders', hint: '← / → to Move • SPACE to Fire • H for In-Game Menu', factory: createInvadersCore },
      breakout: { title: 'Neon Breakout', hint: '← / → or Mouse to Move Paddle • H for In-Game Menu', factory: createBreakoutCore },
      snake: { title: 'Cyber Snake', hint: 'Arrow Keys / WASD to Steer • H for In-Game Menu', factory: createSnakeCore }
    };
    const cfg = configs[core];
    activeCleanup = mountGame({
      container,
      title: cfg.title,
      controlsHint: cfg.hint,
      audio,
      showToast,
      onOpenTrophies,
      onStopMusic,
      onQuit: () => showMenu(),
      createGame: cfg.factory
    });
  }

  showMenu();
  return () => { if (activeCleanup) activeCleanup(); };
}

function createInvadersCore(api) {
  const { width, height, audio } = api;
  api.unlockTrophy('ra_play');
  let px = width / 2, score = 0, bullets = [], aliens = [], dir = 1, fireCd = 0;
  const keys = {};

  function spawnAliens() {
    aliens = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) aliens.push({ x: 140 + c * 56, y: 58 + r * 38, alive: true });
  }
  spawnAliens();

  return {
    onKeyDown(e) { keys[e.key.toLowerCase()] = true; },
    onKeyUp(e) { keys[e.key.toLowerCase()] = false; },
    update(dt) {
      if (keys['arrowleft'] || keys['a']) px = Math.max(30, px - 360 * dt);
      if (keys['arrowright'] || keys['d']) px = Math.min(width - 30, px + 360 * dt);
      fireCd -= dt;
      if ((keys[' '] || keys['arrowup']) && fireCd <= 0) {
        fireCd = 0.22;
        bullets.push({ x: px, y: height - 48 });
        audio.playTone(760, 0.05, 'square', 0.04, 340);
      }

      let edge = false;
      for (const a of aliens) { if (!a.alive) continue; a.x += dir * 68 * dt; if (a.x < 40 || a.x > width - 40) edge = true; }
      if (edge) { dir *= -1; for (const a of aliens) a.y += 14; }

      for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= 480 * dt;
        if (bullets[i].y < 0) { bullets.splice(i, 1); continue; }
        for (const a of aliens) {
          if (a.alive && Math.abs(bullets[i].x - a.x) < 18 && Math.abs(bullets[i].y - a.y) < 14) {
            a.alive = false; bullets.splice(i, 1); score += 50;
            audio.playTone(260, 0.07, 'sawtooth', 0.05, 90);
            if (score >= 500) api.unlockTrophy('ra_score');
            break;
          }
        }
      }
      if (aliens.every(a => !a.alive)) spawnAliens();
      api.setHud(`<span>GAME <strong>Galactic Invaders</strong></span><span>SCORE <strong>${score}</strong></span>`);
    },
    draw(ctx) {
      ctx.fillStyle = '#030712'; ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(px - 22, height - 38, 44, 14); ctx.fillRect(px - 5, height - 48, 10, 10);
      ctx.fillStyle = '#facc15'; for (const b of bullets) ctx.fillRect(b.x - 2, b.y - 10, 4, 12);
      ctx.fillStyle = '#34d399'; for (const a of aliens) { if (a.alive) ctx.fillRect(a.x - 14, a.y - 10, 28, 18); }
    }
  };
}

function createBreakoutCore(api) {
  const { canvas, width, height, audio } = api;
  api.unlockTrophy('ra_play');
  let padX = width / 2, ball = { x: width / 2, y: height - 90, vx: 220, vy: -240 }, score = 0, bricks = [];
  const keys = {};

  function initBricks() {
    bricks = [];
    const colors = ['#f43f5e', '#fb923c', '#facc15', '#34d399', '#38bdf8'];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) bricks.push({ x: 52 + c * 70, y: 48 + r * 26, w: 62, h: 18, color: colors[r], alive: true });
  }
  initBricks();

  const onMove = (e) => { const r = canvas.getBoundingClientRect(); padX = ((e.clientX - r.left) / r.width) * width; };
  canvas.addEventListener('mousemove', onMove);

  return {
    destroy() { canvas.removeEventListener('mousemove', onMove); },
    onKeyDown(e) { keys[e.key.toLowerCase()] = true; },
    onKeyUp(e) { keys[e.key.toLowerCase()] = false; },
    update(dt) {
      if (keys['arrowleft'] || keys['a']) padX -= 460 * dt;
      if (keys['arrowright'] || keys['d']) padX += 460 * dt;
      padX = Math.max(60, Math.min(width - 60, padX));
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.x < 10 || ball.x > width - 10) ball.vx *= -1;
      if (ball.y < 10) ball.vy *= -1;
      if (ball.y > height - 44 && ball.y < height - 28 && Math.abs(ball.x - padX) < 62) {
        ball.vy = -Math.abs(ball.vy); ball.vx = (ball.x - padX) * 5.2;
        audio.playTone(540, 0.05, 'triangle', 0.05);
      }
      if (ball.y > height + 10) ball = { x: width / 2, y: height - 90, vx: 210, vy: -240 };

      for (const b of bricks) {
        if (b.alive && ball.x > b.x && ball.x < b.x + b.w && ball.y > b.y && ball.y < b.y + b.h) {
          b.alive = false; ball.vy *= -1; score += 50;
          audio.playTone(720, 0.06, 'sine', 0.05);
          if (score >= 500) api.unlockTrophy('ra_score');
          break;
        }
      }
      if (bricks.every(b => !b.alive)) initBricks();
      api.setHud(`<span>GAME <strong>Neon Breakout</strong></span><span>SCORE <strong>${score}</strong></span>`);
    },
    draw(ctx) {
      ctx.fillStyle = '#070917'; ctx.fillRect(0, 0, width, height);
      for (const b of bricks) { if (!b.alive) continue; ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, b.w, b.h); }
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(padX - 55, height - 36, 110, 12);
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(ball.x, ball.y, 7, 0, Math.PI * 2); ctx.fill();
    }
  };
}

function createSnakeCore(api) {
  const { width, height, audio } = api;
  api.unlockTrophy('ra_play');
  const cell = 20, cols = Math.floor(width / cell), rows = Math.floor(height / cell);
  let snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  let dir = { x: 1, y: 0 }, food = { x: 18, y: 10 }, acc = 0, score = 0;

  return {
    onKeyDown(e) {
      if ((e.key === 'ArrowUp' || e.key === 'w') && dir.y === 0) dir = { x: 0, y: -1 };
      if ((e.key === 'ArrowDown' || e.key === 's') && dir.y === 0) dir = { x: 0, y: 1 };
      if ((e.key === 'ArrowLeft' || e.key === 'a') && dir.x === 0) dir = { x: -1, y: 0 };
      if ((e.key === 'ArrowRight' || e.key === 'd') && dir.x === 0) dir = { x: 1, y: 0 };
    },
    update(dt) {
      acc += dt;
      if (acc >= 0.095) {
        acc = 0;
        const head = { x: (snake[0].x + dir.x + cols) % cols, y: (snake[0].y + dir.y + rows) % rows };
        if (snake.some(s => s.x === head.x && s.y === head.y)) { snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }]; score = 0; }
        else {
          snake.unshift(head);
          if (head.x === food.x && head.y === food.y) {
            score += 100; audio.playTone(680, 0.07, 'sine', 0.06, 980);
            if (score >= 500) api.unlockTrophy('ra_score');
            food = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
          } else snake.pop();
        }
      }
      api.setHud(`<span>GAME <strong>Cyber Snake</strong></span><span>SCORE <strong>${score}</strong></span>`);
    },
    draw(ctx) {
      ctx.fillStyle = '#04120c'; ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#fb7185'; ctx.fillRect(food.x * cell + 2, food.y * cell + 2, cell - 4, cell - 4);
      snake.forEach((s, i) => { ctx.fillStyle = i === 0 ? '#6ee7b7' : '#10b981'; ctx.fillRect(s.x * cell + 1, s.y * cell + 1, cell - 2, cell - 2); });
    }
  };
}
