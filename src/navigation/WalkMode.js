import * as T from 'three';

const ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
const PACE = 1.75;
const STEP = 0.04;

/** Keyboard, touch-pad and pointer controls for walking through the house. */
export class WalkMode {
  #keys = new Set();
  #drag = null;
  #lastFrame = null;
  active = false;

  constructor(person, walkable, canvas) {
    Object.assign(this, { person, walkable, canvas });
    addEventListener('keyup', (e) => this.release(e.key));
    addEventListener('blur', () => {
      this.#keys.clear();
      this.#drag = null;
    });
    canvas.addEventListener('pointerdown', (e) => this.#beginDrag(e));
    canvas.addEventListener('pointerup', (e) => this.#endDrag(e));
    canvas.addEventListener('pointercancel', () => (this.#drag = null));
    addEventListener('pointermove', (e) => this.#lookAround(e));
  }

  start() {
    this.active = true;
  }

  stop() {
    this.active = false;
    this.#keys.clear();
    this.#drag = this.#lastFrame = null;
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
  }

  /** Returns true when the key is one that moves the person. */
  press(key) {
    if (!this.active || !ARROWS.includes(key)) return false;
    this.#keys.add(key);
    return true;
  }

  release(key) {
    this.#keys.delete(key);
  }

  update(now) {
    if (this.active && this.#lastFrame !== null) this.#walk(Math.min(0.08, (now - this.#lastFrame) / 1000));
    this.#lastFrame = this.active ? now : null;
  }

  #walk(seconds) {
    const held = (key) => Number(this.#keys.has(key));
    const forward = held('ArrowUp') - held('ArrowDown'),
      side = held('ArrowRight') - held('ArrowLeft');
    if (!forward && !side) return;
    const { person } = this,
      pace = (PACE * seconds) / Math.hypot(forward, side);
    const s = Math.sin(person.heading),
      c = Math.cos(person.heading);
    const dx = (s * forward + c * side) * pace,
      dz = (-c * forward + s * side) * pace;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / STEP));
    // Axes are tried separately so the person slides along walls.
    for (let i = 0; i < steps; i++) {
      this.#tryStep(person.position.x + dx / steps, person.position.z);
      this.#tryStep(person.position.x, person.position.z + dz / steps);
    }
  }

  #tryStep(x, z) {
    const y = this.walkable.step(x, z);
    if (y !== null) this.person.moveTo(x, y, z);
  }

  #beginDrag(e) {
    if (!this.active || e.button !== 0) return;
    this.#drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    this.canvas.setPointerCapture(e.pointerId);
  }

  #endDrag(e) {
    if (this.#drag?.id !== e.pointerId) return;
    if (!this.#drag.moved && e.pointerType === 'mouse' && document.pointerLockElement !== this.canvas) {
      try {
        this.canvas.requestPointerLock()?.catch?.(() => {});
      } catch {
        /* Dragging still works without pointer lock. */
      }
    }
    this.#drag = null;
  }

  #lookAround(e) {
    if (!this.active) return;
    const locked = document.pointerLockElement === this.canvas,
      drag = this.#drag;
    if (!locked && drag?.id !== e.pointerId) return;
    const dx = locked ? e.movementX : e.clientX - drag.x,
      dy = locked ? e.movementY : e.clientY - drag.y;
    if (drag) Object.assign(drag, { x: e.clientX, y: e.clientY, moved: drag.moved || Boolean(dx || dy) });
    const { person } = this;
    person.face(person.heading + dx * 0.003, T.MathUtils.clamp(person.pitch - dy * 0.003, -1.4, 1.4));
  }
}
