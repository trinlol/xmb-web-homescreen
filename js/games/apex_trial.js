// ============================================================================
// Apex Circuit Time Trial — Top-Down Drift Circuit Racer
// ============================================================================

export function createApexTrialGame(api) {
  const { width, height, audio } = api;
  const save = api.getSave('apex_trial');

  const cx = width / 2;
  const cy = height / 2;
  const rx = 285;
  const ry = 145;
  const trackHalf = 46;

  let car = { x: cx, y: cy + ry, angle: 0, speed: 0, nitro: 100 };
  let lapStart = performance.now();
  let lapCount = 0;
  let bestLapMs = save.bestLapMs || null;
  let checkpointPassed = false;
  let skidMarks = [];
  const keys = {};

  function distFromTrackCenter(x, y) {
    const nx = (x - cx) / rx;
    const ny = (y - cy) / ry;
    const norm = Math.hypot(nx, ny) || 1;
    return Math.hypot(x - (cx + (nx / norm) * rx), y - (cy + (ny / norm) * ry));
  }

  return {
    onKeyDown(e) { keys[e.key.toLowerCase()] = true; },
    onKeyUp(e) { keys[e.key.toLowerCase()] = false; },
    update(dt) {
      const accel = keys['arrowup'] || keys['w'];
      const brake = keys['arrowdown'] || keys['s'];
      const left = keys['arrowleft'] || keys['a'];
      const right = keys['arrowright'] || keys['d'];
      const nitroOn = (keys[' '] || keys['shift']) && car.nitro > 0;

      const offTrack = distFromTrackCenter(car.x, car.y) > trackHalf;
      const maxSpd = (nitroOn ? 380 : 285) * (offTrack ? 0.55 : 1);

      if (accel) car.speed += (nitroOn ? 460 : 290) * dt;
      else if (brake) car.speed -= 340 * dt;
      else car.speed *= Math.pow(0.25, dt);

      car.speed = Math.max(-90, Math.min(maxSpd, car.speed));
      if (nitroOn) car.nitro = Math.max(0, car.nitro - 42 * dt);
      else car.nitro = Math.min(100, car.nitro + 14 * dt);

      const turnRate = 3.1 * Math.min(1, Math.abs(car.speed) / 90);
      if (left) car.angle -= turnRate * dt * Math.sign(car.speed || 1);
      if (right) car.angle += turnRate * dt * Math.sign(car.speed || 1);

      const prevX = car.x;
      car.x = Math.max(24, Math.min(width - 24, car.x + Math.cos(car.angle) * car.speed * dt));
      car.y = Math.max(24, Math.min(height - 24, car.y + Math.sin(car.angle) * car.speed * dt));

      if ((left || right) && Math.abs(car.speed) > 190) {
        skidMarks.push({ x: car.x, y: car.y });
        if (skidMarks.length > 90) skidMarks.shift();
      }

      if (car.y < cy - ry + 65 && Math.abs(car.x - cx) < 60) checkpointPassed = true;

      if (checkpointPassed && prevX < cx && car.x >= cx && car.y > cy + 40) {
        const now = performance.now();
        const lapMs = now - lapStart;
        lapStart = now;
        checkpointPassed = false;
        lapCount++;
        audio.playTone(880, 0.18, 'triangle', 0.08, 1320);
        api.unlockTrophy('gt_lap');
        if (lapMs < 22000) api.unlockTrophy('gt_silver');
        if (lapMs < 16500) api.unlockTrophy('gt_gold');
        if (!bestLapMs || lapMs < bestLapMs) {
          bestLapMs = lapMs;
          api.updateSave('apex_trial', { bestLapMs: Math.round(bestLapMs) });
        }
      }

      const curLap = ((performance.now() - lapStart) / 1000).toFixed(2);
      api.setHud(`
        <span>LAP <strong>${lapCount + 1}</strong> • TIME <strong>${curLap}s</strong></span>
        <span>BEST <strong>${bestLapMs ? (bestLapMs / 1000).toFixed(2) + 's' : '--'}</strong></span>
        <span>SPEED <strong>${Math.round(Math.abs(car.speed) * 0.92)} km/h</strong></span>
        <span>NITRO (SPACE) <strong>${Math.round(car.nitro)}%</strong></span>
      `);
    },
    draw(ctx) {
      ctx.fillStyle = '#0c2418';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = trackHalf * 2 + 12;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = trackHalf * 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 12]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#fff' : '#111';
        ctx.fillRect(cx - 5, cy + ry - trackHalf + i * (trackHalf * 2 / 8), 10, trackHalf * 2 / 8);
      }

      for (const s of skidMarks) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
      }

      ctx.save();
      ctx.translate(car.x, car.y);
      ctx.rotate(car.angle);
      ctx.fillStyle = '#f43f5e';
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 10;
      ctx.fillRect(-14, -8, 28, 16);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-2, -6, 9, 12);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-14, -1.5, 28, 3);
      ctx.restore();

      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.font = '500 12px Helvetica Neue, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LICENSE TARGETS:  GOLD < 16.50s  •  SILVER < 22.00s', cx, cy - 8);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = '400 11px Helvetica Neue, sans-serif';
      ctx.fillText('Drive Counter-Clockwise • SPACE for Nitro Boost', cx, cy + 12);
    }
  };
}
