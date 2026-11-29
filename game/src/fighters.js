// Ember Duel — fighters.js
// One job: the fighter state machine and the physics of a hit.
// A fighter is idle, walking, jumping, blocking, attacking, stunned,
// knocked down or celebrating. Attacks carry a hitbox only during
// their active frames; a hit lands once per swing.

import {
  FLOOR_Y, GRAVITY, WALK_SPEED, JUMP_VELOCITY, MOVES,
  MAX_HEALTH, MAX_METER, BLOCK_CHIP_DAMAGE, BLOCK_STUN_FRAMES,
  HIT_STUN_LIGHT, HIT_STUN_HEAVY,
} from './config.js';

export const STATES = {
  IDLE: 'idle', WALK: 'walk', JUMP: 'jump', BLOCK: 'block',
  ATTACK: 'attack', HIT: 'hit', DOWN: 'down', WIN: 'win', LOSE: 'lose',
};

let nextId = 1;

export class Fighter {
  constructor(def, x, facingRight) {
    this.id = nextId++;
    this.def = def;
    this.name = def.name;
    this.x = x;
    this.y = FLOOR_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facingRight ? 1 : -1;
    this.state = STATES.IDLE;
    this.stateFrames = 0;
    this.health = MAX_HEALTH;
    this.meter = 30;
    this.roundsWon = 0;
    this.attack = null;      // { move, moveName, phase, frame, hasHit }
    this.attackAnim = 0;     // frames since the swing started, for drawing
    this.blocking = false;
    this.onGround = true;
    this.walkCycle = 0;
    this.flashFrames = 0;    // white flash right after taking a hit
  }

  get width() { return this.def.width; }
  get height() { return this.def.height; }
  get alive() { return this.health > 0; }
  get busy() {
    return this.state === STATES.ATTACK || this.state === STATES.HIT || this.state === STATES.DOWN;
  }
  // The front edge of the fighter, for range checks.
  get frontX() { return this.x + (this.facing * this.width) / 2; }
  get centerX() { return this.x; }

  reset(x, facingRight) {
    this.x = x;
    this.y = FLOOR_Y;
    this.vx = 0; this.vy = 0;
    this.facing = facingRight ? 1 : -1;
    this.state = STATES.IDLE;
    this.stateFrames = 0;
    this.health = MAX_HEALTH;
    this.meter = 30;
    this.attack = null;
    this.attackAnim = 0;
    this.blocking = false;
    this.onGround = true;
    this.flashFrames = 0;
  }

  startAttack(moveName) {
    const move = MOVES[moveName];
    if (moveName === 'special' && this.meter < move.meterCost) return false;
    if (moveName === 'special') this.meter -= move.meterCost;
    this.state = STATES.ATTACK;
    this.stateFrames = 0;
    this.attackAnim = 0;
    this.attack = { move, moveName, frame: 0, hasHit: false, spawnProjectile: false };
    return true;
  }

  // One frame of intent + physics. Returns events the match cares about:
  // { type: 'projectile', ... } when a special spawns its fireball/wave.
  step(intent, foe, events) {
    this.stateFrames++;
    if (this.flashFrames > 0) this.flashFrames--;
    if (this.attack) this.attackAnim++;

    if (this.state === STATES.DOWN || this.state === STATES.WIN || this.state === STATES.LOSE) {
      this.applyPhysics();
      return;
    }
    if (this.state === STATES.HIT) {
      if (this.stateFrames >= (this.hitStun || HIT_STUN_LIGHT)) {
        this.state = STATES.IDLE; this.stateFrames = 0;
      }
      this.applyPhysics();
      return;
    }
    if (this.state === STATES.ATTACK) {
      const a = this.attack;
      a.frame++;
      const total = a.move.startup + a.move.active + a.move.recovery;
      if (a.moveName === 'special' && a.frame === a.move.startup && !a.spawnProjectile) {
        a.spawnProjectile = true;
        events.push({ type: 'projectile', owner: this });
      }
      if (a.frame >= total) {
        this.attack = null;
        this.state = STATES.IDLE; this.stateFrames = 0;
      }
      this.applyPhysics();
      return;
    }

    // Free to act.
    this.blocking = !!(intent.block && this.onGround);
    this.state = this.blocking ? STATES.BLOCK : STATES.IDLE;
    if (intent.jump && this.onGround) {
      this.vy = JUMP_VELOCITY;
      this.onGround = false;
      this.state = STATES.JUMP;
      events.push({ type: 'jump', fighter: this });
    }
    if (intent.left && !intent.right) {
      this.vx = -(WALK_SPEED + this.def.speedBonus);
      this.facing = -1;
      if (this.onGround && !this.blocking) { this.state = STATES.WALK; this.walkCycle++; }
    } else if (intent.right && !intent.left) {
      this.vx = WALK_SPEED + this.def.speedBonus;
      this.facing = 1;
      if (this.onGround && !this.blocking) { this.state = STATES.WALK; this.walkCycle++; }
    } else {
      this.vx = 0;
    }
    if (this.blocking) this.vx = 0;

    if (this.onGround && !this.blocking) {
      if (intent.jab) this.startAttack('jab');
      else if (intent.heavy) this.startAttack('heavy');
      else if (intent.special) this.startAttack('special');
    }
    this.applyPhysics();
    // Always face the opponent while standing on the ground.
    if (this.onGround && this.state !== STATES.ATTACK) {
      this.facing = foe.x >= this.x ? 1 : -1;
    }
  }

  applyPhysics() {
    this.x += this.vx;
    this.y += this.vy;
    if (!this.onGround) {
      this.vy += GRAVITY;
      if (this.y >= FLOOR_Y) { this.y = FLOOR_Y; this.vy = 0; this.onGround = true; if (this.state === STATES.JUMP) { this.state = STATES.IDLE; this.stateFrames = 0; } }
    }
    const half = this.width / 2;
    if (this.x < half + 40) this.x = half + 40;
    if (this.x > 1280 - half - 40) this.x = 1280 - half - 40;
  }

  // Is the attack's hitbox live right now, and where is it?
  activeHitbox() {
    if (!this.attack) return null;
    const a = this.attack;
    if (a.moveName === 'special') return null; // the projectile carries its own hit
    if (a.frame < a.move.startup || a.frame >= a.move.startup + a.move.active) return null;
    const reach = a.move.range + this.def.reachBonus;
    const x0 = this.frontX;
    const x1 = x0 + this.facing * reach;
    return {
      x: Math.min(x0, x1), w: Math.abs(x1 - x0),
      y: this.y - this.height - 6, h: this.height * 0.72,
    };
  }

  bodyBox() {
    return { x: this.x - this.width / 2, w: this.width, y: this.y - this.height, h: this.height };
  }

  // Resolve a landed hit. Returns 'hit' | 'blocked' | 'ko'.
  takeHit(move, attacker) {
    if (this.state === STATES.DOWN) return 'hit';
    if (this.blocking && this.onGround) {
      this.health = Math.max(0, this.health - BLOCK_CHIP_DAMAGE);
      this.state = STATES.HIT; this.stateFrames = 0;
      this.hitStun = BLOCK_STUN_FRAMES;
      this.meter = Math.min(MAX_METER, this.meter + 4);
      attacker.meter = Math.min(MAX_METER, attacker.meter + 3);
      return this.health <= 0 ? 'ko' : 'blocked';
    }
    this.health = Math.max(0, this.health - move.damage);
    this.flashFrames = 4;
    this.meter = Math.min(MAX_METER, this.meter + move.meterGain);
    attacker.meter = Math.min(MAX_METER, attacker.meter + move.meterGain);
    this.state = STATES.HIT; this.stateFrames = 0;
    this.hitStun = move.damage >= 9 ? HIT_STUN_HEAVY : HIT_STUN_LIGHT;
    this.attack = null;
    if (this.health <= 0) {
      this.state = STATES.DOWN; this.stateFrames = 0;
    }
    return this.health <= 0 ? 'ko' : 'hit';
  }

  win() { this.state = STATES.WIN; this.stateFrames = 0; this.attack = null; }
  lose() { if (this.state !== STATES.DOWN) { this.state = STATES.LOSE; this.stateFrames = 0; } this.attack = null; }
}

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Push two overlapping fighters apart so they never stand inside each other.
export function separate(a, b) {
  const minGap = (a.width + b.width) / 2 + 4;
  const dx = b.x - a.x;
  if (Math.abs(dx) < minGap) {
    const push = (minGap - Math.abs(dx)) / 2;
    const dir = dx >= 0 ? 1 : -1;
    a.x -= dir * push;
    b.x += dir * push;
  }
}
