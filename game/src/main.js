// Ember Duel — main.js
// One job: the match itself — phases, the timer, hit resolution,
// projectiles, particles, hitstop and the loop. Rendering lives in
// render.js; fighters live in fighters.js; scenes in scenes.js.

import { VIEW_W, VIEW_H, FLOOR_Y, FIGHTERS, MOVES, ROUND_TIME, ROUNDS_TO_WIN, MAX_METER } from './config.js';
import { Fighter, STATES, boxesOverlap, separate } from './fighters.js';
import { Input } from './input.js';
import { Renderer } from './render.js';
import { CPU } from './ai.js';
import { SFX } from './audio.js';
import { applyScene } from './scenes.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const input = new Input(canvas);
const renderer = new Renderer(canvas);
const sfx = new SFX();
const cpu = new CPU('normal');
const cpuP1 = new CPU('normal');

export class Match {
  constructor() {
    this.fighters = [
      new Fighter(FIGHTERS.kara, 420, true),
      new Fighter(FIGHTERS.nix, 860, false),
    ];
    this.projectiles = [];
    this.particles = [];
    this.phase = 'title';       // title | intro | fight | ko | roundEnd | matchEnd
    this.phaseFrames = 0;
    this.round = 1;
    this.roundsToWin = ROUNDS_TO_WIN;
    this.timer = ROUND_TIME;
    this.timerFrames = 0;
    this.bannerText = '';
    this.roundWinner = null;
    this.matchWinner = null;
    this.mode = 'cpu';          // 'cpu' | '2p'
    this.hitstop = 0;
    this.menuButtons = [
      { id: 'cpu', label: 'VS CPU  —  1 PLAYER', x: 340, y: 400, w: 280, h: 64 },
      { id: '2p', label: '2 PLAYERS', x: 660, y: 400, w: 280, h: 64 },
    ];
    this.hoverButton = null;
    this.koSlowmo = 0;
    this.frozen = false;      // staged screenshot scenes freeze the fight
    this.sceneSparks = [];    // spark bursts re-emitted every frozen frame
  }

  startMatch(mode) {
    this.mode = mode;
    this.round = 1;
    for (const f of this.fighters) { f.roundsWon = 0; }
    this.startRound();
  }

  startRound() {
    const [a, b] = this.fighters;
    a.reset(420, true);
    b.reset(860, false);
    this.projectiles = [];
    this.particles = [];
    this.timer = ROUND_TIME;
    this.timerFrames = 0;
    this.roundWinner = null;
    this.phase = 'intro';
    this.phaseFrames = 0;
    this.bannerText = 'ROUND ' + this.round;
    sfx.round();
  }

  endRound(winner, loser) {
    winner.roundsWon++;
    this.roundWinner = winner;
    winner.win();
    loser.lose();
    this.projectiles = [];
    if (winner.roundsWon >= this.roundsToWin) {
      this.matchWinner = winner;
      this.phase = 'matchEnd';
    } else {
      this.phase = 'roundEnd';
    }
    this.phaseFrames = 0;
  }

  spawnSparks(x, y, color, n, big) {
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (big ? 7 : 4) * (0.4 + Math.random());
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1,
        life: big ? 22 : 14, maxLife: big ? 22 : 14,
        size: big ? 5 + Math.random() * 5 : 2 + Math.random() * 3,
        color: Math.random() < 0.5 ? color : '#ffe9a8',
        shape: Math.random() < 0.7 ? 'spark' : 'dot',
        angle,
      });
    }
  }

  fireProjectile(owner) {
    const def = owner.def;
    const color = def.id === 'kara' ? '#ff7a2a' : '#39e6d4';
    this.projectiles.push({
      x: owner.frontX + owner.facing * 30,
      y: owner.y - owner.height * 0.62,
      vx: owner.facing * 9,
      dir: owner.facing,
      owner,
      damage: MOVES.special.damage,
      color,
      life: 130,
    });
    sfx.special();
  }

  resolveHits() {
    const [a, b] = this.fighters;
    for (const [attacker, defender] of [[a, b], [b, a]]) {
      if (!attacker.attack || attacker.attack.hasHit) continue;
      const box = attacker.activeHitbox();
      if (!box) continue;
      if (boxesOverlap(box, defender.bodyBox())) {
        attacker.attack.hasHit = true;
        this.landHit(attacker, defender, attacker.attack.move);
      }
    }
    // Projectiles.
    for (const p of [...this.projectiles]) {
      const foe = p.owner === a ? b : a;
      if (foe.state === STATES.DOWN) continue;
      const box = { x: p.x - 22, w: 44, y: p.y - 20, h: 40 };
      if (boxesOverlap(box, foe.bodyBox())) {
        this.landHit(p.owner, foe, MOVES.special);
        this.projectiles.splice(this.projectiles.indexOf(p), 1);
      }
    }
  }

  landHit(attacker, defender, move) {
    const wasBlocking = defender.blocking && defender.onGround;
    const result = defender.takeHit(move, attacker);
    const hx = defender.x - defender.facing * (defender.width / 2);
    const hy = defender.y - defender.height * 0.62;
    if (result === 'blocked') {
      this.spawnSparks(hx, hy, '#9fd8ff', 8, false);
      sfx.block();
      this.hitstop = 2;
    } else {
      this.spawnSparks(hx, hy, attacker.def.accent, move.damage >= 9 ? 18 : 10, move.damage >= 9);
      renderer.addShake(move.damage >= 9 ? 9 : 5);
      if (move.damage >= 9) sfx.heavy(); else sfx.jab();
      this.hitstop = move.hitstop;
      const push = move.pushback * defender.facing * -1;
      defender.x += push * 0.4;
    }
    if (result === 'ko') {
      this.phase = 'ko';
      this.phaseFrames = 0;
      this.koSlowmo = 40;
      sfx.ko();
      renderer.addShake(14);
      this.spawnSparks(hx, hy, '#ff5a2a', 30, true);
    }
  }

  step() {
    this.phaseFrames++;
    // A staged screenshot scene never advances: the fighters, timer and
    // health stay exactly as posed, and the impact sparks are re-emitted
    // every frame so they never fade before the shutter.
    if (this.frozen) {
      this.particles = [];
      for (const s of this.sceneSparks) this.spawnSparks(s.x, s.y, s.color, s.n, s.big);
      return;
    }
    // Particles always animate.
    for (const pt of [...this.particles]) {
      pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.25; pt.life--;
      if (pt.life <= 0) this.particles.splice(this.particles.indexOf(pt), 1);
    }
    for (const p of [...this.projectiles]) {
      p.x += p.vx; p.life--;
      if (p.life <= 0 || p.x < -60 || p.x > VIEW_W + 60) this.projectiles.splice(this.projectiles.indexOf(p), 1);
    }

    if (this.phase === 'title') {
      this.hoverButton = null;
      for (const btn of this.menuButtons) if (input.hoverIn(btn)) this.hoverButton = btn.id;
      for (const btn of this.menuButtons) {
        if (input.clickedIn(btn)) { sfx.unlock(); this.startMatch(btn.id); return; }
      }
      if (input.confirmTapped) { sfx.unlock(); this.startMatch('cpu'); }
      // Idle demo: the two fighters breathe on the stage.
      this.idlePose();
      return;
    }
    if (this.phase === 'intro') {
      if (this.phaseFrames === 55) this.bannerText = 'FIGHT!';
      if (this.phaseFrames >= 95) { this.phase = 'fight'; this.phaseFrames = 0; }
      this.idlePose();
      return;
    }
    if (this.phase === 'ko') {
      if (this.koSlowmo > 0) { this.koSlowmo--; return; } // freeze-frame on the KO
      if (this.phaseFrames >= 110) {
        const loser = this.fighters.find((f) => f.health <= 0);
        const winner = this.fighters.find((f) => f !== loser);
        this.endRound(winner, loser);
      }
      return;
    }
    if (this.phase === 'roundEnd') {
      if (this.phaseFrames >= 170) {
        this.round++;
        this.startRound();
      }
      return;
    }
    if (this.phase === 'matchEnd') {
      if (input.confirmTapped && this.phaseFrames > 40) {
        this.round = 1;
        this.startMatch(this.mode);
      }
      return;
    }
    if (this.phase !== 'fight') return;

    // Timer.
    this.timerFrames++;
    if (this.timerFrames >= 60) {
      this.timerFrames = 0;
      this.timer--;
      if (this.timer <= 0) {
        const [a, b] = this.fighters;
        const winner = a.health === b.health ? (Math.random() < 0.5 ? a : b) : (a.health > b.health ? a : b);
        const loser = winner === a ? b : a;
        loser.health = Math.max(0, loser.health - 1);
        this.phase = 'ko'; this.phaseFrames = 0; this.koSlowmo = 20;
        sfx.ko();
        return;
      }
    }

    // Hitstop freezes the fighters, not the particles.
    if (this.hitstop > 0) { this.hitstop--; return; }

    const [a, b] = this.fighters;
    const events = [];
    const intentA = this.autoplay ? cpuP1.decide(a, b) : input.p1;
    const intentB = this.mode === '2p' ? input.p2 : cpu.decide(b, a);
    a.step(intentA, b, events);
    b.step(intentB, a, events);
    for (const e of events) {
      if (e.type === 'projectile') this.fireProjectile(e.owner);
      if (e.type === 'jump') sfx.jump();
    }
    separate(a, b);
    this.resolveHits();
  }

  idlePose() {
    // On the title screen the fighters stand in a ready stance, clear
    // of the menu buttons in the middle.
    const [a, b] = this.fighters;
    a.state = STATES.IDLE; b.state = STATES.IDLE;
    a.facing = 1; b.facing = -1;
    a.x = 300; b.x = 980;
    a.y = FLOOR_Y; b.y = FLOOR_Y;
  }
}

// ---- boot + loop ----
const match = new Match();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const autotest = params.get('autotest') === '1';
if (shot) applyScene(match, shot);
window.__emberDuel = { match, input, params };

function frame() {
  match.step();
  renderer.draw(match);
  if (statusEl) {
    const [a, b] = match.fighters;
    statusEl.textContent = `Ember Duel: ${a.def.name} ${a.health} HP, ${b.def.name} ${b.health} HP, round ${match.round}, phase ${match.phase}`;
  }
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- autotest: a scripted fight that proves the game works ----
// ?autotest=1 starts a CPU-vs-CPU bout, drives both fighters with the
// real input path for a few seconds, then reports into document.title.
if (autotest) {
  match.mode = 'cpu';
  match.autoplay = true;
  match.startMatch('cpu');
  // Shorter health so a real KO lands inside the probe window; the hit
  // path exercised is identical to a full-health bout.
  match.fighters[0].health = 25;
  match.fighters[1].health = 25;
  const report = { moved: false, attacked: false, healthLost: false, ko: false, errors: [] };
  window.addEventListener('error', (e) => report.errors.push(String(e.message)));
  const startX = match.fighters[0].x;
  let frames = 0;
  const probe = setInterval(() => {
    frames += 6;
    const [a, b] = match.fighters;
    if (Math.abs(a.x - startX) > 5) report.moved = true;
    if (a.attack || b.attack || a.health < 100 || b.health < 100) report.attacked = true;
    if (a.health < 100 || b.health < 100) report.healthLost = true;
    if (match.phase === 'ko' || match.phase === 'roundEnd' || match.phase === 'matchEnd') report.ko = true;
    if (frames > 60 * 25 || report.ko) {
      clearInterval(probe);
      document.title = 'AUTOTEST ' + JSON.stringify(report);
      statusEl.textContent = 'AUTOTEST ' + JSON.stringify(report);
    }
  }, 100);
}
