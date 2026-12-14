import { EYE_HEIGHT } from './WalkableHouse.js';

const DURATION = 30000;
const PITCH = { Garage: -0.027, WC: -0.62 };

/** Automatic visit: a slow move inside each room, with fades between rooms. */
export class TourMode {
  #start = null;
  active = false;

  constructor(person, walkable, house, canvas, stops) {
    Object.assign(this, { person, walkable, house, canvas, stops });
  }

  start({ onRoom, onEnd }) {
    Object.assign(this, { active: true, onRoom, onEnd });
    this.#start = null;
    this.#show(0);
  }

  stop() {
    this.active = false;
    this.canvas.style.opacity = '1';
  }

  update(now) {
    if (!this.active) return;
    this.#start ??= now;
    this.#show(now - this.#start);
  }

  #show(elapsed) {
    const { stops } = this,
      last = stops.length - 1;
    const phase = Math.min((elapsed / DURATION) * stops.length, stops.length - 0.000001),
      index = Math.floor(phase);
    const [level, name, x, z, dx, dz] = stops[index],
      layer = this.house[level],
      t = phase - index;
    const length = Math.hypot(dx, dz),
      eased = t * t * (3 - 2 * t),
      travel = (eased - 0.5) * 0.35;
    const px = x + layer.position.x + (dx / length) * travel,
      pz = z + layer.position.z + (dz / length) * travel;
    const feet = name === 'Stairs' ? this.walkable.stairHeight(pz) : layer.position.y;
    this.person.moveTo(px, feet + EYE_HEIGHT, pz);
    this.person.face(Math.atan2(dx, -dz) + (eased - 0.5) * 0.105, PITCH[name] ?? -0.115);
    const opacity = Math.min(1, index === 0 ? 1 : t / 0.12, index === last ? 1 : (1 - t) / 0.12);
    this.canvas.style.opacity = String(Math.max(0, opacity));
    this.onRoom(name);
    if (elapsed >= DURATION) this.onEnd(name);
  }
}
