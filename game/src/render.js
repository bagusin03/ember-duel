// Ember Duel — render.js
// One job: everything the eye sees — the Twin Forge stage, the two
// fighters (drawn as code, no image files), hit sparks, projectiles,
// the HUD and the big banners. Nothing here changes game state.

import { VIEW_W, VIEW_H, FLOOR_Y, STAGE } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.shake = 0;       // screen-shake magnitude, decays each frame
    this.time = 0;        // global animation clock (frames)
  }

  addShake(m) { this.shake = Math.max(this.shake, m); }

  draw(match) {
    const ctx = this.ctx;
    this.time++;
    ctx.save();
    if (this.shake > 0.3) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
      this.shake *= 0.86;
    }
    this.drawStage(ctx, match);
    for (const p of match.projectiles) this.drawProjectile(ctx, p);
    // Draw the farther fighter first so the nearer one overlaps correctly.
    const [a, b] = match.fighters;
    this.drawFighter(ctx, a, match);
    this.drawFighter(ctx, b, match);
    this.drawParticles(ctx, match.particles);
    ctx.restore();
    this.drawHUD(ctx, match);
    this.drawBanner(ctx, match);
  }

  // ---- stage: dusk sky, low sun, forge glow, anvil, chains, floor ----
  drawStage(ctx, match) {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, STAGE.skyTop);
    g.addColorStop(0.45, STAGE.skyMid);
    g.addColorStop(0.75, STAGE.skyLow);
    g.addColorStop(1, '#2a1210');
    ctx.fillStyle = g;
    ctx.fillRect(-20, -20, VIEW_W + 40, VIEW_H + 40);
    // Sun: a low ember disc behind the fighters.
    const sg = ctx.createRadialGradient(640, 450, 10, 640, 450, 260);
    sg.addColorStop(0, 'rgba(255, 190, 90, 0.95)');
    sg.addColorStop(0.35, 'rgba(255, 120, 50, 0.55)');
    sg.addColorStop(1, 'rgba(255, 120, 50, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(340, 170, 600, 600);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(640, 450, 58, 0, Math.PI * 2); ctx.fill();
    // Distant forge rooftops.
    ctx.fillStyle = '#241028';
    this.roofline(ctx, 0, 520, 300, 60);
    this.roofline(ctx, 980, 520, 300, 84);
    // The great anvil, off to the left on the floor, clear of the fight.
    // A warm rim on its top edge so it reads as forged metal, not a bar.
    ctx.fillStyle = '#160d18';
    ctx.beginPath();
    ctx.moveTo(170, 540); ctx.lineTo(320, 540); ctx.lineTo(305, 566); ctx.lineTo(268, 566);
    ctx.lineTo(268, 590); ctx.lineTo(306, 590); ctx.lineTo(306, 610); ctx.lineTo(184, 610);
    ctx.lineTo(184, 590); ctx.lineTo(222, 590); ctx.lineTo(222, 566); ctx.lineTo(185, 566);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 150, 70, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(170, 540); ctx.lineTo(320, 540); ctx.stroke();
    const fg = ctx.createRadialGradient(245, 575, 4, 245, 575, 130);
    fg.addColorStop(0, 'rgba(255, 140, 58, 0.35)');
    fg.addColorStop(1, 'rgba(255, 140, 58, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(115, 445, 260, 260);
    // Hanging chains left and right.
    ctx.strokeStyle = '#120a14';
    ctx.lineWidth = 7;
    for (const x of [120, 1160]) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 300); ctx.stroke();
      ctx.fillStyle = '#120a14';
      ctx.beginPath(); ctx.arc(x, 316, 16, 0, Math.PI * 2); ctx.fill();
    }
    // Floor: dark stone with a warm centre glow and a front edge.
    ctx.fillStyle = STAGE.floor;
    ctx.fillRect(-20, FLOOR_Y, VIEW_W + 40, VIEW_H - FLOOR_Y + 20);
    const fl = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW_H);
    fl.addColorStop(0, 'rgba(255, 140, 58, 0.22)');
    fl.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = fl;
    ctx.fillRect(-20, FLOOR_Y, VIEW_W + 40, VIEW_H - FLOOR_Y + 20);
    ctx.strokeStyle = STAGE.floorLine;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-20, FLOOR_Y); ctx.lineTo(VIEW_W + 20, FLOOR_Y); ctx.stroke();
    // Floor seams + drifting embers.
    ctx.strokeStyle = 'rgba(255, 160, 80, 0.12)';
    ctx.lineWidth = 2;
    for (const x of [200, 480, 800, 1080]) {
      ctx.beginPath(); ctx.moveTo(x, FLOOR_Y + 8); ctx.lineTo(x - 30, VIEW_H); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 170, 80, 0.7)';
    for (let i = 0; i < 14; i++) {
      const ex = (i * 173 + this.time * (0.4 + (i % 3) * 0.25)) % VIEW_W;
      const ey = 560 - ((this.time * (0.6 + (i % 4) * 0.3) + i * 61) % 260);
      ctx.fillRect(ex, ey, 3, 3);
    }
    void match;
  }

  roofline(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + h * 0.4);
    ctx.lineTo(x + w * 0.25, y);
    ctx.lineTo(x + w * 0.5, y + h * 0.4);
    ctx.lineTo(x + w * 0.75, y + h * 0.15);
    ctx.lineTo(x + w, y + h * 0.5);
    ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
  }

  // ---- fighters: procedural figures, distinct silhouettes ----
  drawFighter(ctx, f, match) {
    const def = f.def;
    const bob = f.state === 'idle' ? Math.sin(this.time / 22 + f.id) * 2 : 0;
    const walkBob = f.state === 'walk' ? Math.abs(Math.sin(f.walkCycle / 6)) * -4 : 0;
    ctx.save();
    ctx.translate(f.x, f.y + bob + walkBob);
    ctx.scale(f.facing, 1);
    if (f.flashFrames > 0) ctx.globalAlpha = 0.55;
    const H = def.height;
    const W = def.width;
    const lean = f.state === 'hit' ? -0.22 : f.state === 'block' ? 0.08 : f.state === 'attack' ? 0.18 : 0;
    ctx.rotate(lean * (f.state === 'down' ? 0 : 1));
    if (f.state === 'down') {
      // Lying flat, knocked out.
      ctx.translate(0, -14);
      ctx.rotate(-Math.PI / 2 * 0.96);
      ctx.translate(0, 14);
    }
    const c = def.color, d = def.dark, a = def.accent;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 2, W * 0.75, 7, 0, 0, Math.PI * 2); ctx.fill();
    // Legs.
    ctx.fillStyle = d;
    const step = f.state === 'walk' ? Math.sin(f.walkCycle / 6) * 10 : 0;
    ctx.fillRect(-W * 0.32 - 6 + step, -H * 0.34, 13, H * 0.34);
    ctx.fillRect(W * 0.1 - 6 - step, -H * 0.34, 13, H * 0.34);
    // Torso: Kara broad, Nix slim with a sash.
    ctx.fillStyle = c;
    if (def.id === 'kara') {
      ctx.beginPath();
      ctx.moveTo(-W * 0.52, -H * 0.62); ctx.lineTo(W * 0.52, -H * 0.62);
      ctx.lineTo(W * 0.44, -H * 0.3); ctx.lineTo(-W * 0.44, -H * 0.3);
      ctx.closePath(); ctx.fill();
      // Forge apron + belt.
      ctx.fillStyle = '#3a1c10';
      ctx.fillRect(-W * 0.4, -H * 0.52, W * 0.8, H * 0.1);
      ctx.fillStyle = a;
      ctx.fillRect(-W * 0.44, -H * 0.34, W * 0.88, 7);
    } else {
      ctx.beginPath();
      ctx.moveTo(-W * 0.42, -H * 0.62); ctx.lineTo(W * 0.42, -H * 0.62);
      ctx.lineTo(W * 0.3, -H * 0.3); ctx.lineTo(-W * 0.3, -H * 0.3);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = a;
      ctx.fillRect(-W * 0.34, -H * 0.5, W * 0.68, 6);
      ctx.fillRect(-W * 0.2, -H * 0.44, W * 0.4, 5);
    }
    // Head + hair / hood.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath(); ctx.arc(W * 0.05, -H * 0.74, 17, 0, Math.PI * 2); ctx.fill();
    if (def.id === 'kara') {
      ctx.fillStyle = '#2b2b2b'; // short dark hair + headband
      ctx.beginPath(); ctx.arc(W * 0.05, -H * 0.76, 17, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = a; ctx.fillRect(W * 0.05 - 17, -H * 0.76, 34, 5);
      // Beard.
      ctx.fillStyle = '#4a2c14';
      ctx.fillRect(W * 0.05 - 8, -H * 0.68, 20, 12);
    } else {
      ctx.fillStyle = d; // long teal hair flowing back
      ctx.beginPath();
      ctx.moveTo(W * 0.05 - 14, -H * 0.82);
      ctx.quadraticCurveTo(-W * 0.9, -H * 0.7, -W * 0.7, -H * 0.34);
      ctx.quadraticCurveTo(-W * 0.3, -H * 0.5, W * 0.05 - 8, -H * 0.62);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = a;
      ctx.beginPath(); ctx.arc(W * 0.05, -H * 0.78, 6, 0, Math.PI * 2); ctx.fill();
    }
    // Eyes (facing forward).
    ctx.fillStyle = '#14100c';
    ctx.fillRect(W * 0.12, -H * 0.76, 4, 5);
    // Arms + weapon. Attack swings the weapon forward; block raises a guard.
    this.drawArmsAndWeapon(ctx, f, def, H, W, c, d, a);
    ctx.restore();
    // Block shield shimmer + name tag handled by HUD; show a small guard arc.
    if (f.state === 'block') {
      ctx.save();
      ctx.translate(f.x + f.facing * (W * 0.75), f.y - H * 0.55);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 34, -Math.PI / 2.4, Math.PI / 2.4); ctx.stroke();
      ctx.strokeStyle = 'rgba(160, 220, 255, 0.5)';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(0, 0, 40, -Math.PI / 2.4, Math.PI / 2.4); ctx.stroke();
      ctx.restore();
    }
    void match;
  }

  drawArmsAndWeapon(ctx, f, def, H, W, c, d, a) {
    const attacking = f.state === 'attack' && f.attack;
    let swing = 0;
    if (attacking) {
      const mv = f.attack.move;
      const total = mv.startup + mv.active + mv.recovery;
      const t = Math.min(1, f.attack.frame / total);
      swing = Math.sin(t * Math.PI) * 1.5;
    }
    const guard = f.state === 'block' ? 0.5 : 0;
    const winRaise = f.state === 'win' ? -1.2 : 0;
    // Rear arm.
    ctx.fillStyle = d;
    ctx.save();
    ctx.translate(-W * 0.2, -H * 0.58);
    ctx.rotate(0.5 + guard);
    ctx.fillRect(-5, 0, 10, H * 0.22);
    ctx.restore();
    // Front arm + weapon, pivoting at the shoulder.
    ctx.save();
    ctx.translate(W * 0.28, -H * 0.58);
    ctx.rotate(-0.4 + swing + guard + winRaise);
    ctx.fillStyle = c;
    ctx.fillRect(-6, 0, 12, H * 0.24);
    if (def.weapon === 'hammer') {
      // Big forge hammer: long haft, heavy head.
      ctx.fillStyle = '#5a3a22';
      ctx.fillRect(-4, H * 0.2, 9, H * 0.34);
      ctx.fillStyle = '#8a8f98';
      ctx.fillRect(-22, H * 0.5, 48, 22);
      ctx.fillStyle = a;
      ctx.fillRect(-22, H * 0.5, 48, 5);
    } else {
      // Long spear with a bright head.
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(-3, H * 0.2, 7, H * 0.52);
      ctx.fillStyle = a;
      ctx.beginPath();
      ctx.moveTo(-10, H * 0.72); ctx.lineTo(0, H * 0.52); ctx.lineTo(11, H * 0.72);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  drawProjectile(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    g.addColorStop(0, p.color);
    g.addColorStop(0.5, p.color + 'cc');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    // Trail.
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(-p.dir * 46, -5, 40, 10);
    ctx.restore();
  }

  drawParticles(ctx, particles) {
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      if (pt.shape === 'spark') {
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.angle);
        ctx.fillRect(-pt.size, -1.5, pt.size * 2, 3);
      } else {
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  // ---- HUD: names, health, meter, timer, round pips ----
  drawHUD(ctx, match) {
    const [a, b] = match.fighters;
    ctx.save();
    // Top bar backing.
    ctx.fillStyle = 'rgba(10, 6, 14, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, 96);
    this.healthBar(ctx, 40, 34, 520, 26, a, false);
    this.healthBar(ctx, 720, 34, 520, 26, b, true);
    // Timer in the middle.
    ctx.fillStyle = '#f5e6c8';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.max(0, Math.ceil(match.timer))), 640, 52);
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillStyle = '#ffb347';
    ctx.fillText('ROUND ' + match.round, 640, 84);
    // Names + round pips.
    ctx.textAlign = 'left';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillStyle = a.def.color;
    ctx.fillText(a.def.name + '  ·  ' + a.def.title.toUpperCase(), 40, 20);
    ctx.textAlign = 'right';
    ctx.fillStyle = b.def.color;
    ctx.fillText(b.def.name + '  ·  ' + b.def.title.toUpperCase(), 1240, 20);
    this.pips(ctx, 40, 66, a.roundsWon);
    this.pips(ctx, 1240, 66, b.roundsWon, true);
    // Meter bars under the health bars.
    this.meterBar(ctx, 40, 66 + 14, 220, 8, a, false);
    this.meterBar(ctx, 1020, 66 + 14, 220, 8, b, true);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = 'rgba(245, 230, 200, 0.8)';
    ctx.textAlign = 'left';
    ctx.fillText('METER', 40, 66 + 26);
    ctx.textAlign = 'right';
    ctx.fillText('METER', 1240, 66 + 26);
    // Mode + controls footer during a fight.
    if (match.phase === 'fight' || match.phase === 'roundEnd') {
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = 'rgba(245, 230, 200, 0.55)';
      ctx.textAlign = 'center';
      ctx.fillText('P1  A/D move · W jump · S block · F jab · G heavy · H special      |      P2  ←/→ move · ↑ jump · ↓ block · , jab · . heavy · / special', 640, 706);
    }
    ctx.restore();
  }

  healthBar(ctx, x, y, w, h, f, flip) {
    ctx.fillStyle = '#1a0d12';
    ctx.fillRect(x, y, w, h);
    const frac = Math.max(0, f.health / 100);
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    if (!flip) { grad.addColorStop(0, '#ffdf6b'); grad.addColorStop(1, '#ff5a2a'); }
    else { grad.addColorStop(0, '#2ad4c4'); grad.addColorStop(1, '#7df3e6'); }
    const bw = w * frac;
    ctx.fillStyle = grad;
    if (flip) ctx.fillRect(x + w - bw, y, bw, h);
    else ctx.fillRect(x, y, bw, h);
    // Low-health pulse.
    if (frac > 0 && frac < 0.25 && Math.floor(this.time / 12) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 60, 40, 0.35)';
      if (flip) ctx.fillRect(x + w - bw, y, bw, h);
      else ctx.fillRect(x, y, bw, h);
    }
    ctx.strokeStyle = '#f5e6c8';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    // Segment ticks.
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y); ctx.lineTo(x + (w / 4) * i, y + h); ctx.stroke();
    }
  }

  meterBar(ctx, x, y, w, h, f, flip) {
    ctx.fillStyle = '#1a0d12';
    ctx.fillRect(x, y, w, h);
    const frac = f.meter / 100;
    ctx.fillStyle = f.def.accent;
    const bw = w * frac;
    if (flip) ctx.fillRect(x + w - bw, y, bw, h);
    else ctx.fillRect(x, y, bw, h);
    ctx.strokeStyle = 'rgba(245, 230, 200, 0.6)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
  }

  pips(ctx, x, y, won, rightAlign) {
    for (let i = 0; i < 2; i++) {
      const px = rightAlign ? x - i * 26 : x + i * 26;
      ctx.beginPath();
      ctx.arc(px - (rightAlign ? 10 : 0) + (rightAlign ? 0 : 10), y, 8, 0, Math.PI * 2);
      ctx.fillStyle = i < won ? '#ffd24a' : 'rgba(245,230,200,0.25)';
      ctx.fill();
      ctx.strokeStyle = '#f5e6c8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // ---- banners: title, ROUND/FIGHT, K.O., winner ----
  drawBanner(ctx, match) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (match.phase === 'title') {
      ctx.fillStyle = 'rgba(10, 6, 14, 0.45)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = '#ffd24a';
      ctx.font = 'bold 92px Georgia, serif';
      ctx.shadowColor = '#ff5a2a';
      ctx.shadowBlur = 34;
      ctx.fillText('EMBER DUEL', 640, 190);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#f5e6c8';
      ctx.font = 'italic 26px Georgia, serif';
      ctx.fillText('Ashes of the Twin Forge', 640, 250);
      // The two fighters face off on the title.
      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillStyle = '#ff5a2a';
      ctx.fillText('KARA', 430, 340);
      ctx.fillStyle = '#f5e6c8';
      ctx.fillText('VS', 640, 340);
      ctx.fillStyle = '#2ad4c4';
      ctx.fillText('NIX', 850, 340);
      // Menu buttons.
      for (const btn of match.menuButtons) {
        const hover = match.hoverButton === btn.id;
        ctx.fillStyle = hover ? '#ff5a2a' : 'rgba(245, 230, 200, 0.12)';
        ctx.strokeStyle = '#f5e6c8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 10);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = hover ? '#fff' : '#f5e6c8';
        ctx.font = 'bold 24px Georgia, serif';
        ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
      }
      ctx.font = '15px Georgia, serif';
      ctx.fillStyle = 'rgba(245, 230, 200, 0.75)';
      ctx.fillText('Click a mode, or press Enter for VS CPU · Mouse + keyboard · Best of 3 rounds', 640, 652);
      ctx.fillText('P1: A/D move · W jump · S block · F jab · G heavy · H special', 640, 678);
      ctx.fillText('P2: Arrow keys move/jump/block · , jab · . heavy · / special', 640, 704);
    } else if (match.phase === 'intro') {
      ctx.fillStyle = '#ffd24a';
      ctx.font = 'bold 84px Georgia, serif';
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 18;
      ctx.fillText(match.bannerText, 640, 300);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#f5e6c8';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.fillText('ROUND ' + match.round + '  —  FIRST TO ' + match.roundsToWin, 640, 380);
    } else if (match.phase === 'ko') {
      ctx.fillStyle = '#ff3b2a';
      ctx.font = 'bold 120px Georgia, serif';
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 24;
      ctx.fillText('K.O.!', 640, 300);
      ctx.shadowBlur = 0;
    } else if (match.phase === 'roundEnd') {
      const winner = match.roundWinner;
      if (winner) {
        ctx.fillStyle = winner.def.color;
        ctx.font = 'bold 64px Georgia, serif';
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 18;
        ctx.fillText(winner.def.name + ' TAKES ROUND ' + match.round, 640, 300);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#f5e6c8';
        ctx.font = 'italic 24px Georgia, serif';
        ctx.fillText('“' + winner.def.taunt + '”', 640, 360);
      }
    } else if (match.phase === 'matchEnd') {
      const winner = match.matchWinner;
      ctx.fillStyle = 'rgba(10, 6, 14, 0.55)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.fillStyle = '#ffd24a';
      ctx.font = 'bold 72px Georgia, serif';
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 20;
      ctx.fillText('WINNER', 640, 250);
      ctx.shadowBlur = 0;
      if (winner) {
        ctx.fillStyle = winner.def.color;
        ctx.font = 'bold 96px Georgia, serif';
        ctx.fillText(winner.def.name, 640, 350);
        ctx.fillStyle = '#f5e6c8';
        ctx.font = 'italic 26px Georgia, serif';
        ctx.fillText('“' + winner.def.taunt + '”', 640, 420);
        ctx.font = '20px Georgia, serif';
        ctx.fillText(winner.roundsWon + ' – ' + (match.fighters[0] === winner ? match.fighters[1].roundsWon : match.fighters[0].roundsWon), 640, 470);
      }
      ctx.fillStyle = 'rgba(245, 230, 200, 0.85)';
      ctx.font = '20px Georgia, serif';
      ctx.fillText('Press Enter or click to play again', 640, 540);
    }
    ctx.restore();
  }
}
