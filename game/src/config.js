// Ember Duel — config.js
// One job: every number and definition the fight is tuned from.
// Fighters, moves, stage and round rules live here so balance can be
// read (and changed) in one place.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FLOOR_Y = 612;
export const GRAVITY = 0.9;
export const WALK_SPEED = 4.4;
export const JUMP_VELOCITY = -15.5;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const MAX_HEALTH = 100;
export const MAX_METER = 100;

// Move table: reach and recovery are what make the match-up learnable.
// jab = fast poke, heavy = slower but longer reach and more damage,
// special = a projectile that travels the whole stage, costs meter.
export const MOVES = {
  jab:     { damage: 4,  range: 92,  startup: 4,  active: 3,  recovery: 9,  hitstop: 3, pushback: 5,  meterGain: 7 },
  heavy:   { damage: 9,  range: 128, startup: 10, active: 4,  recovery: 18, hitstop: 6, pushback: 11, meterGain: 11 },
  special: { damage: 7,  range: 9999, startup: 12, active: 1,  recovery: 22, hitstop: 5, pushback: 8,  meterGain: 0, meterCost: 25 },
};

export const BLOCK_CHIP_DAMAGE = 1;
export const BLOCK_STUN_FRAMES = 10;
export const HIT_STUN_LIGHT = 12;
export const HIT_STUN_HEAVY = 20;

// Two original fighters. Kara is a bulky ember-smith with a hammer;
// Nix is a slim tide-dancer with a long spear. Different silhouettes,
// different colours, different reach on the same move table.
export const FIGHTERS = {
  kara: {
    id: 'kara',
    name: 'KARA',
    title: 'Ember Smith',
    color: '#ff5a2a',
    dark: '#8f1d05',
    accent: '#ffb347',
    height: 168,
    width: 62,
    weapon: 'hammer',
    reachBonus: 6,
    speedBonus: 0,
    taunt: 'The forge answers!',
  },
  nix: {
    id: 'nix',
    name: 'NIX',
    title: 'Tide Dancer',
    color: '#2ad4c4',
    dark: '#04555e',
    accent: '#a5f3e8',
    height: 178,
    width: 48,
    weapon: 'spear',
    reachBonus: 16,
    speedBonus: 0.5,
    taunt: 'The tide takes all.',
  },
};

export const STAGE = {
  name: 'THE TWIN FORGE',
  skyTop: '#1b1035',
  skyMid: '#57244a',
  skyLow: '#c65a2e',
  glow: '#ff8c3a',
  floor: '#241a20',
  floorLine: '#4a2c22',
};

// Keyboard map. P1 on the left hand, P2 on arrows + punctuation keys.
export const KEYS_P1 = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', heavy: 'KeyG', special: 'KeyH',
};
export const KEYS_P2 = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'Comma', heavy: 'Period', special: 'Slash',
};
