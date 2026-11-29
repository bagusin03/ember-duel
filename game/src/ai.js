// Ember Duel — ai.js
// One job: the CPU opponent's brain. A simple readable state machine:
// approach when far, strike when in range, sometimes block, sometimes
// jump in. Difficulty is one number: reaction frames.

export class CPU {
  constructor(difficulty = 'normal') {
    this.reaction = difficulty === 'easy' ? 26 : difficulty === 'hard' ? 10 : 16;
    this.thinkFrames = 0;
    this.plan = { left: false, right: false, jump: false, block: false, jab: false, heavy: false, special: false };
    this.foeAttackSeen = false;
  }

  // Decide this frame's intent for `me` against `foe`.
  decide(me, foe) {
    this.thinkFrames++;
    const p = { left: false, right: false, jump: false, block: false, jab: false, heavy: false, special: false };
    if (me.busy || me.state === 'down') return p;
    const dist = Math.abs(foe.x - me.x);
    const toward = foe.x > me.x ? 'right' : 'left';
    const away = foe.x > me.x ? 'left' : 'right';

    // Re-plan only every `reaction` frames: the CPU commits, like a human.
    if (this.thinkFrames % this.reaction !== 0) return this.plan;

    // The opponent is mid-swing and close: block or hop away.
    if (foe.state === 'attack' && dist < 190) {
      if (Math.random() < 0.55) { p.block = true; }
      else { p[away] = true; p.jump = Math.random() < 0.3; }
      this.plan = p;
      return p;
    }
    // Far away: walk in, or throw a projectile when the meter allows.
    if (dist > 240) {
      p[toward] = true;
      if (me.meter >= 25 && Math.random() < 0.35) p.special = true;
      else if (Math.random() < 0.12) p.jump = true;
      this.plan = p;
      return p;
    }
    // In heavy range: heavy sometimes, jab often, block sometimes.
    const roll = Math.random();
    if (dist <= 100 && roll < 0.5) p.jab = true;
    else if (dist <= 150 && roll < 0.72) p.heavy = true;
    else if (roll < 0.82) p.block = true;
    else if (roll < 0.9) { p[toward] = true; p.jab = true; }
    else p[toward] = true;
    this.plan = p;
    return p;
  }

  reset() { this.thinkFrames = 0; this.plan = { left: false, right: false, jump: false, block: false, jab: false, heavy: false, special: false }; }
}
