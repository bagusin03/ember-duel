// Ember Duel — scenes.js
// One job: staged states for the screenshots (?shot=...).
// Every scene is built from the real match objects — real fighters,
// real health bars, real particles — posed at a dramatic moment, so
// each screenshot is a genuine render of the game's own code.

import { FLOOR_Y, MOVES } from './config.js';
import { STATES } from './fighters.js';

// A tiny deterministic RNG so a scene renders the same every time.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function applyScene(match, shot) {
  const [a, b] = match.fighters;
  const rand = rng(20261129);
  match.mode = 'cpu';
  match.frozen = true;
  match.sceneSparks = [];
  const sparks = (x, y, color, n, big) => match.sceneSparks.push({ x, y, color, n, big });
  if (shot === 'start') {
    // Title screen: both fighters posed, full health, menu visible.
    match.phase = 'title';
    match.phaseFrames = 0;
    a.reset(420, true);
    b.reset(860, false);
    return;
  }
  if (shot === 'clash') {
    // Mid-fight: Kara mid-heavy-swing, Nix blocking, sparks flying,
    // health already worn down, meters half full, round 1.
    match.phase = 'fight';
    match.phaseFrames = 200;
    match.round = 1;
    match.timer = 47;
    a.reset(520, true);
    b.reset(730, false);
    a.health = 62; a.meter = 55;
    b.health = 45; b.meter = 70;
    a.roundsWon = 0; b.roundsWon = 0;
    a.startAttack('heavy');
    a.attack.frame = MOVES.heavy.startup + 1; // hitbox live this frame
    b.state = STATES.BLOCK;
    b.blocking = true;
    sparks(655, FLOOR_Y - 110, '#9fd8ff', 22, true);
    sparks(625, FLOOR_Y - 90, '#ffb347', 12, false);
    return;
  }
  if (shot === 'special') {
    // Kara's ember projectile crossing the stage toward Nix, who jumps
    // to dodge it; health 78 vs 54, round 2, Kara leads one round.
    match.phase = 'fight';
    match.phaseFrames = 400;
    match.round = 2;
    match.timer = 33;
    a.reset(430, true);
    b.reset(880, false);
    a.health = 78; a.meter = 12;
    b.health = 54; b.meter = 88;
    a.roundsWon = 1; b.roundsWon = 0;
    b.state = STATES.JUMP;
    b.onGround = false;
    b.y = FLOOR_Y - 150;
    b.vy = 2;
    match.projectiles.push({
      x: 640, y: FLOOR_Y - 105, vx: 9, dir: 1, owner: a,
      damage: MOVES.special.damage, color: '#ff7a2a', life: 130,
    });
    sparks(560, FLOOR_Y - 105, '#ff7a2a', 10, false);
    void rand;
    return;
  }
  if (shot === 'ko') {
    // The round is over: Nix is down, Kara stands victorious, K.O. banner.
    match.phase = 'ko';
    match.phaseFrames = 30;
    match.koSlowmo = 0;
    match.round = 2;
    match.timer = 12;
    a.reset(600, true);
    b.reset(760, false);
    a.health = 41; a.meter = 64;
    b.health = 0; b.meter = 20;
    a.roundsWon = 1; b.roundsWon = 1;
    a.state = STATES.WIN;
    b.state = STATES.DOWN;
    sparks(760, FLOOR_Y - 60, '#ff5a2a', 24, true);
    sparks(700, FLOOR_Y - 120, '#ffe9a8', 10, false);
    return;
  }
  // Unknown ?shot=: fall back to the title screen.
  match.phase = 'title';
}
