// Ember Duel — input.js
// One job: turn raw keyboard and mouse events into per-player intents
// (move left/right, jump, block, jab, heavy, special) plus menu clicks.
// The game logic never reads `event.code` directly; it reads this.

import { KEYS_P1, KEYS_P2 } from './config.js';

// A small edge-trigger helper: `pressed` is true only on the frame the
// key went down, so a held jab button does not machine-gun attacks.
export class KeyState {
  constructor() {
    this.down = new Set();
    this.justPressed = new Set();
    this.justReleased = new Set();
  }
  press(code) {
    if (!this.down.has(code)) this.justPressed.add(code);
    this.down.add(code);
  }
  release(code) {
    this.down.delete(code);
    this.justReleased.add(code);
  }
  endFrame() {
    this.justPressed.clear();
    this.justReleased.clear();
  }
  held(code) { return this.down.has(code); }
  tapped(code) { return this.justPressed.has(code); }
}

export class Input {
  constructor(canvas) {
    this.keys = new KeyState();
    // Mouse: where the pointer is, and whether it was just clicked.
    this.mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };
    this.canvas = canvas;
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      this.keys.press(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.release(e.code));
    window.addEventListener('blur', () => { this.keys.down.clear(); });
    canvas.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    });
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.clickX = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.clickY = (e.clientY - r.top) * (canvas.height / r.height);
      this.mouse.clicked = true;
    });
  }

  // Read one player's intent for this frame from the key map.
  player(map) {
    const k = this.keys;
    return {
      left: k.held(map.left),
      right: k.held(map.right),
      jump: k.tapped(map.jump),
      block: k.held(map.block),
      jab: k.tapped(map.jab),
      heavy: k.tapped(map.heavy),
      special: k.tapped(map.special),
    };
  }

  get p1() { return this.player(KEYS_P1); }
  get p2() { return this.player(KEYS_P2); }

  // True once when Enter / Space was tapped, or the canvas was clicked.
  get confirmTapped() {
    return this.keys.tapped('Enter') || this.keys.tapped('Space') || this.mouse.clicked;
  }

  endFrame() {
    this.keys.endFrame();
    this.mouse.clicked = false;
  }

  // Was the pointer clicked inside this rectangle (canvas coords)?
  clickedIn(rect) {
    if (!this.mouse.clicked) return false;
    return this.mouse.clickX >= rect.x && this.mouse.clickX <= rect.x + rect.w
      && this.mouse.clickY >= rect.y && this.mouse.clickY <= rect.y + rect.h;
  }
  hoverIn(rect) {
    return this.mouse.x >= rect.x && this.mouse.x <= rect.x + rect.w
      && this.mouse.y >= rect.y && this.mouse.y <= rect.y + rect.h;
  }
}
