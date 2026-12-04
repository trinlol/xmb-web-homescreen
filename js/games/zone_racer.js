// ============================================================================
// Anti-Gravity Zone Racer — 3D Perspective Neon Speed Racer
// ============================================================================

const ZONE_CLASSES = [
  { name: 'CLASS I', color: '#38bdf8', speed: 5.5 },
  { name: 'CLASS II', color: '#34d399', speed: 7.0 },
  { name: 'RAPIER', color: '#facc15', speed: 8.6 },
  { name: 'PHANTOM', color: '#f97316', speed: 10.2 },
  { name: 'HYPER', color: '#f43f5e', speed: 12.0 }
];

export function createZoneRacerGame(api) {
  const { width, height, audio } = api;
  const save = api.getSave('zone_racer');

  let shipX = 0;
  let shipVel = 0;
  let score = 0;
  let shield = 100;
  let distance = 0;
  let boostStreak = 0;
  let zoneIdx = 0;
  let gameOver = false;
  let time = 0;
  let curve = 0;
  let objects = [];
  let spawnTimer = 0;
  const keys = { left: false, right: false, boost: false };

  function reset() {
    shipX = 0; shipVel = 0; score = 0; shield = 100;
    distance = 0; boostStreak = 0; zoneIdx = 0; gameOver = false; objects = [];
  }

  return {
    onKeyDown(e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') keys.boost = true;
      if (gameOver && (e.key === 'Enter' || e.key === 'r' || e.key === 'R')) reset();
    },
    onKeyUp(e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') keys.boost = false;
    },
    update(dt) {
      time += dt;
      if (gameOver) return;

      zoneIdx = Math.min(ZONE_CLASSES.length - 1, Math.floor(distance / 900));
      const zone = ZONE_CLASSES[zoneIdx];
      const speed = zone.speed * (keys.boost ? 1.25 : 1.0);

      curve = Math.sin(time * 0.45) * 0.65 + Math.cos(time * 0.21) * 0.35;
      const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      shipVel += (steer * 4.8 - curve * 0.35) * dt;
      shipVel *= Math.pow(0.06, dt);
      shipX += shipVel * dt;

      if (Math.abs(shipX) > 1.05) {
        shipX = Math.sign(shipX) * 1.05;
        shield = Math.max(0, shield - 28 * dt);
      }

      distance += speed * dt * 45;
      score += Math.round(speed * dt * 35);

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = Math.max(0.24, 0.56 - zoneIdx * 0.06);
        const roll = Math.random();
        objects.push({
          lane: (Math.random() - 0.5) * 1.7,
          z: 1.0,
          kind: roll < 0.48 ? 'mine' : roll < 0.85 ? 'boost' : 'shield'
        });
      }

      for (let i = objects.length - 1; i >= 0; i--) {
        const o = objects[i];
        o.z -= (speed * 0.115) * dt;
        if (o.z <= 0.14 && o.z >= 0.02 && Math.abs(o.lane - shipX) < 0.24) {
          if (o.kind === 'boost') {
            score += 220;
            boostStreak++;
            audio.playTone(680, 0.09, 'triangle', 0.06, 1280);
            if (boostStreak >= 10) api.unlockTrophy('wo_pads');
          } else if (o.kind === 'shield') {
            shield = Math.min(100, shield + 25);
            score += 100;
            audio.playTone(520, 0.12, 'sine', 0.06, 880);
          } else {
            boostStreak = 0;
            shield = Math.max(0, shield - 26);
            audio.playTone(180, 0.18, 'sawtooth', 0.08, 65);
          }
          objects.splice(i, 1);
          continue;
        }
        if (o.z < 0) objects.splice(i, 1);
      }

      if (zoneIdx >= 2) api.unlockTrophy('wo_zone');
      if (score >= 2500) api.unlockTrophy('wo_score');

      if (shield <= 0) {
        gameOver = true;
        if (score > (save.highScore || 0)) {
          api.updateSave('zone_racer', { highScore: score, bestZone: Math.max(save.bestZone || 1, zoneIdx + 1) });
        }
      }

      api.setHud(`
        <span>ZONE <strong>${zoneIdx + 1} (${zone.name})</strong></span>
        <span>SPEED <strong>${Math.round(speed * 118)} km/h</strong></span>
        <span>SHIELD <strong style="color:${shield < 30 ? '#ff5e78' : '#56e39f'}">${Math.round(shield)}%</strong></span>
        <span>SCORE <strong>${score.toLocaleString()}</strong></span>
      `);
    },
    draw(ctx) {
      const zone = ZONE_CLASSES[zoneIdx];
      const horizonY = height * 0.28;

      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#020512');
      sky.addColorStop(0.28, '#0b1636');
      sky.addColorStop(1, '#040814');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      const hg = ctx.createRadialGradient(width * 0.5 + curve * 90, horizonY, 10, width * 0.5, horizonY, 320);
      hg.addColorStop(0, zone.color + '88');
      hg.addColorStop(1, 'transparent');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, width, horizonY + 120);

      const slices = 34;
      for (let i = slices; i >= 1; i--) {
        const z1 = i / slices;
        const z2 = (i - 1) / slices;
        const p1 = 1 - z1;
        const p2 = 1 - z2;
        const y1 = horizonY + Math.pow(p1, 1.65) * (height - horizonY);
        const y2 = horizonY + Math.pow(p2, 1.65) * (height - horizonY);
        const w1 = 44 + Math.pow(p1, 1.5) * 340;
        const w2 = 44 + Math.pow(p2, 1.5) * 340;
        const cx1 = width / 2 + curve * Math.pow(z1, 1.8) * 140;
        const cx2 = width / 2 + curve * Math.pow(z2, 1.8) * 140;

        const stripe = Math.floor(z1 * 14 + distance * 0.03) % 2 === 0;
        ctx.fillStyle = stripe ? 'rgba(14, 24, 52, 0.92)' : 'rgba(10, 17, 38, 0.92)';
        ctx.beginPath();
        ctx.moveTo(cx1 - w1, y1);
        ctx.lineTo(cx1 + w1, y1);
        ctx.lineTo(cx2 + w2, y2);
        ctx.lineTo(cx2 - w2, y2);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = stripe ? zone.color : zone.color + '55';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx1 - w1, y1); ctx.lineTo(cx2 - w2, y2);
        ctx.moveTo(cx1 + w1, y1); ctx.lineTo(cx2 + w2, y2);
        ctx.stroke();
      }

      for (const o of objects) {
        const p = Math.max(0, 1 - o.z);
        const y = horizonY + Math.pow(p, 1.65) * (height - horizonY);
        const trackHalfW = 44 + Math.pow(p, 1.5) * 340;
        const cx = width / 2 + curve * Math.pow(o.z, 1.8) * 140;
        const x = cx + o.lane * trackHalfW * 0.82;
        const sz = 8 + Math.pow(p, 1.3) * 34;

        ctx.save();
        if (o.kind === 'boost') {
          ctx.fillStyle = '#34d399';
          ctx.shadowColor = '#34d399';
          ctx.shadowBlur = 12;
          ctx.fillRect(x - sz * 0.7, y - sz * 0.22, sz * 1.4, sz * 0.44);
        } else if (o.kind === 'shield') {
          ctx.fillStyle = '#38bdf8';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(x, y, sz * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#fb7185';
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.moveTo(x, y - sz * 0.55);
          ctx.lineTo(x + sz * 0.5, y + sz * 0.35);
          ctx.lineTo(x - sz * 0.5, y + sz * 0.35);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      const sx = width / 2 + shipX * 265;
      const sy = height - 64;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(shipVel * 0.08);
      ctx.fillStyle = '#f8fafc';
      ctx.shadowColor = zone.color;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(28, 18);
      ctx.lineTo(0, 9);
      ctx.lineTo(-28, 18);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = zone.color;
      ctx.beginPath();
      ctx.moveTo(-8, 13);
      ctx.lineTo(8, 13);
      ctx.lineTo(0, 28 + Math.random() * 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (gameOver) {
        ctx.fillStyle = 'rgba(2, 6, 18, 0.78)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.font = '300 32px Helvetica Neue, sans-serif';
        ctx.fillText('SHIELD DEPLETED — ZONE COMPLETE', width / 2, height / 2 - 20);
        ctx.font = '400 18px Helvetica Neue, sans-serif';
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText(`Final Score: ${score.toLocaleString()}  •  Zone ${zoneIdx + 1} (${zone.name})`, width / 2, height / 2 + 18);
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillText('Press ENTER or R to Race Again • Press H for In-Game Menu', width / 2, height / 2 + 54);
      }
    }
  };
}
