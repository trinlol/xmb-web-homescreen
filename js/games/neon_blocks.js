// ============================================================================
// Neon Blocks — Classic Falling Tetromino Puzzle with Ghost, Hold & Levels
// ============================================================================

const COLS = 10;
const ROWS = 20;
const SHAPES = [
  { color: '#38bdf8', m: [[1, 1, 1, 1]] },
  { color: '#facc15', m: [[1, 1], [1, 1]] },
  { color: '#c084fc', m: [[0, 1, 0], [1, 1, 1]] },
  { color: '#34d399', m: [[0, 1, 1], [1, 1, 0]] },
  { color: '#fb7185', m: [[1, 1, 0], [0, 1, 1]] },
  { color: '#60a5fa', m: [[1, 0, 0], [1, 1, 1]] },
  { color: '#fb923c', m: [[0, 0, 1], [1, 1, 1]] }
];

function rotateMatrix(m) {
  return m[0].map((_, c) => m.map(r => r[c]).reverse());
}

export function createNeonBlocksGame(api) {
  const { width, height, audio } = api;
  const save = api.getSave('neon_blocks');

  let board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  let bag = [];
  let current = null;
  let nextPiece = null;
  let holdPiece = null;
  let canHold = true;
  let score = 0;
  let lines = 0;
  let level = 1;
  let dropAcc = 0;
  let gameOver = false;

  function pullPiece() {
    if (bag.length === 0) bag = SHAPES.map((_, i) => i).sort(() => Math.random() - 0.5);
    const shape = SHAPES[bag.pop()];
    return {
      color: shape.color,
      m: shape.m.map(r => [...r]),
      x: Math.floor((COLS - shape.m[0].length) / 2),
      y: 0
    };
  }

  function collides(piece, dx = 0, dy = 0, mat = piece.m) {
    for (let r = 0; r < mat.length; r++) {
      for (let c = 0; c < mat[r].length; c++) {
        if (!mat[r][c]) continue;
        const nx = piece.x + c + dx;
        const ny = piece.y + r + dy;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && board[ny][nx]) return true;
      }
    }
    return false;
  }

  function spawn() {
    current = nextPiece || pullPiece();
    nextPiece = pullPiece();
    canHold = true;
    if (collides(current, 0, 0)) {
      gameOver = true;
      if (score > (save.highScore || 0)) {
        api.updateSave('neon_blocks', { highScore: score, bestLines: Math.max(save.bestLines || 0, lines) });
      }
    }
  }

  function lockPiece() {
    for (let r = 0; r < current.m.length; r++) {
      for (let c = 0; c < current.m[r].length; c++) {
        if (current.m[r][c]) {
          const ny = current.y + r;
          if (ny >= 0) board[ny][current.x + c] = current.color;
        }
      }
    }
    let cleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r].every(Boolean)) {
        board.splice(r, 1);
        board.unshift(Array(COLS).fill(null));
        cleared++;
        r++;
      }
    }
    if (cleared > 0) {
      score += [0, 100, 300, 500, 800][cleared] * level;
      lines += cleared;
      level = 1 + Math.floor(lines / 8);
      audio.playTone(440 + cleared * 120, 0.14, 'triangle', 0.08, 880);
      api.unlockTrophy('nb_line');
      if (cleared >= 3 || level >= 3) api.unlockTrophy('nb_quad');
      if (score >= 2000) api.unlockTrophy('nb_score');
    } else {
      audio.playTone(220, 0.04, 'sine', 0.04);
    }
    spawn();
  }

  function reset() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    bag = []; holdPiece = null; score = 0; lines = 0; level = 1; gameOver = false;
    nextPiece = pullPiece();
    spawn();
  }

  nextPiece = pullPiece();
  spawn();

  return {
    onKeyDown(e) {
      if (gameOver) { if (e.key === 'Enter' || e.key === 'r' || e.key === 'R') reset(); return; }
      if (e.key === 'ArrowLeft' || e.key === 'a') { if (!collides(current, -1, 0)) current.x--; }
      else if (e.key === 'ArrowRight' || e.key === 'd') { if (!collides(current, 1, 0)) current.x++; }
      else if (e.key === 'ArrowDown' || e.key === 's') { if (!collides(current, 0, 1)) { current.y++; score += 1; } }
      else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'x') {
        const rot = rotateMatrix(current.m);
        if (!collides(current, 0, 0, rot)) { current.m = rot; audio.playTone(620, 0.03, 'sine', 0.03); }
        else if (!collides(current, -1, 0, rot)) { current.x--; current.m = rot; }
        else if (!collides(current, 1, 0, rot)) { current.x++; current.m = rot; }
      } else if (e.key === ' ') {
        e.preventDefault();
        while (!collides(current, 0, 1)) { current.y++; score += 2; }
        lockPiece();
      } else if ((e.key === 'c' || e.key === 'C' || e.key === 'Shift') && canHold) {
        canHold = false;
        if (!holdPiece) { holdPiece = { color: current.color, m: current.m }; spawn(); }
        else { const temp = { color: current.color, m: current.m }; current = { ...holdPiece, x: 3, y: 0 }; holdPiece = temp; }
      }
    },
    update(dt) {
      if (!gameOver) {
        dropAcc += dt;
        const speed = Math.max(0.11, 0.72 - (level - 1) * 0.07);
        if (dropAcc >= speed) {
          dropAcc = 0;
          if (!collides(current, 0, 1)) current.y++;
          else lockPiece();
        }
      }
      api.setHud(`
        <span>SCORE <strong>${score.toLocaleString()}</strong></span>
        <span>LINES <strong>${lines}</strong></span>
        <span>LEVEL <strong>${level}</strong></span>
        <span>SPACE: Hard Drop • C: Hold • ↑: Rotate</span>
      `);
    },
    draw(ctx) {
      ctx.fillStyle = '#070b1a';
      ctx.fillRect(0, 0, width, height);

      const cell = 20;
      const bx = Math.floor((width - COLS * cell) / 2);
      const by = Math.floor((height - ROWS * cell) / 2);

      ctx.fillStyle = 'rgba(15, 25, 52, 0.85)';
      ctx.fillRect(bx - 2, by - 2, COLS * cell + 4, ROWS * cell + 4);
      ctx.strokeStyle = 'rgba(120, 200, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx - 2, by - 2, COLS * cell + 4, ROWS * cell + 4);

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          ctx.strokeStyle = 'rgba(255,255,255,0.04)';
          ctx.strokeRect(bx + c * cell, by + r * cell, cell, cell);
          if (board[r][c]) {
            ctx.fillStyle = board[r][c];
            ctx.fillRect(bx + c * cell + 1, by + r * cell + 1, cell - 2, cell - 2);
          }
        }
      }

      if (current && !gameOver) {
        let gy = current.y;
        while (!collides({ ...current, y: gy }, 0, 1)) gy++;
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        current.m.forEach((row, r) => row.forEach((v, c) => {
          if (v) ctx.fillRect(bx + (current.x + c) * cell + 1, by + (gy + r) * cell + 1, cell - 2, cell - 2);
        }));

        ctx.fillStyle = current.color;
        current.m.forEach((row, r) => row.forEach((v, c) => {
          if (v) ctx.fillRect(bx + (current.x + c) * cell + 1, by + (current.y + r) * cell + 1, cell - 2, cell - 2);
        }));
      }

      drawMiniBox(ctx, bx - 125, by + 10, 'HOLD (C)', holdPiece);
      drawMiniBox(ctx, bx + COLS * cell + 25, by + 10, 'NEXT', nextPiece);

      if (gameOver) {
        ctx.fillStyle = 'rgba(4, 8, 20, 0.8)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.font = '300 30px Helvetica Neue, sans-serif';
        ctx.fillText('GAME OVER', width / 2, height / 2 - 14);
        ctx.font = '400 16px Helvetica Neue, sans-serif';
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText(`Score: ${score.toLocaleString()} • Lines: ${lines} • Press ENTER to Restart`, width / 2, height / 2 + 22);
      }
    }
  };
}

function drawMiniBox(ctx, x, y, label, piece) {
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(x, y, 100, 92);
  ctx.strokeRect(x, y, 100, 92);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = '600 11px Helvetica Neue, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + 50, y + 18);
  if (!piece) return;
  ctx.fillStyle = piece.color;
  const s = 14;
  const ox = x + 50 - (piece.m[0].length * s) / 2;
  const oy = y + 54 - (piece.m.length * s) / 2;
  piece.m.forEach((row, r) => row.forEach((v, c) => {
    if (v) ctx.fillRect(ox + c * s, oy + r * s, s - 2, s - 2);
  }));
}
