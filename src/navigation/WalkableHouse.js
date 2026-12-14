import * as T from 'three';
import { rise } from '../house/constants.js';

export const EYE_HEIGHT = 1.6;
const BODY_RADIUS = 0.16;
const STAIR_LENGTH = 5.5;

function segmentDistance(x, z, a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = dx * dx + dz * dz;
  const t = length ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / length)) : 0;
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}

/** True inside the polygon, or close enough to its edge to bridge a threshold. */
function supported(x, z, polygon) {
  let contained = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[j],
      b = polygon[i];
    if (segmentDistance(x, z, a, b) < 0.135) return true;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) contained = !contained;
  }
  return contained;
}

function blocked(layer, x, z) {
  const px = x - layer.position.x,
    pz = z - layer.position.z;
  return layer.userData.barriers.some((b) => {
    const dx = px - b.x,
      dz = pz - b.z;
    const across = Math.max(0, Math.abs(dx * b.c - dz * b.s) - b.w);
    const along = Math.max(0, Math.abs(dx * b.s + dz * b.c) - b.d);
    return across * across + along * along < BODY_RADIUS * BODY_RADIUS;
  });
}

/** Where a person can stand: floors, both flights of stairs, walls and furniture. */
export class WalkableHouse {
  constructor(house) {
    Object.assign(this, { house, level: house.upper });
    const { x, z, width } = house.bottom;
    this.stair = { left: x - width / 2, right: x + width / 2, start: z, end: z + STAIR_LENGTH };
  }

  stairHeight(z) {
    return rise * T.MathUtils.clamp((this.stair.end - z) / STAIR_LENGTH, 0, 1);
  }

  enterAt(layer) {
    this.level = layer;
  }

  /** Eye height after stepping to a world position, or null when the way is blocked. */
  step(x, z) {
    const { upper, lower, exteriorStair } = this.house,
      { stair } = this;
    const { runStart, runEnd, farZ, nearZ } = exteriorStair;
    // The exterior flight is entered only from a landing; its rails bound the strip.
    if (x > runStart && x < runEnd && z >= farZ + 0.15 && z <= nearZ - 0.15) {
      const fromTop = this.level === upper && x - runStart < 0.1,
        fromBottom = this.level === lower && runEnd - x < 0.1;
      if (this.level !== 'outsideStairs' && !fromTop && !fromBottom) return null;
      this.level = 'outsideStairs';
      return EYE_HEIGHT + (rise * (runEnd - x)) / (runEnd - runStart);
    }
    if (this.level === 'outsideStairs') {
      if (x > runStart && x < runEnd) return null;
      this.level = x <= runStart ? upper : lower;
    }
    if (x >= stair.left + 0.12 && x <= stair.right - 0.12 && z >= stair.start && z <= stair.end) {
      const pastTop = this.level === upper && z > stair.start + 0.1,
        pastBottom = this.level === lower && z < stair.end - 0.1;
      if (this.level !== 'stairs' && (pastTop || pastBottom)) return null;
      this.level = 'stairs';
      return this.stairHeight(z) + EYE_HEIGHT;
    }
    let layer = this.level;
    if (layer === 'stairs') {
      if (z > stair.start && z < stair.end) return null;
      layer = z <= stair.start ? upper : lower;
    }
    if (blocked(layer, x, z)) return null;
    const localX = x - layer.position.x,
      localZ = z - layer.position.z;
    if (!layer.userData.floors.some((polygon) => supported(localX, localZ, polygon))) return null;
    this.level = layer;
    return layer.position.y + EYE_HEIGHT;
  }
}
