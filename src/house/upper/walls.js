import { H } from '../constants.js';
import { t } from './layout.js';

/** Masonry runs split around door, window and garage openings. */
export function createWallBuilder({ doorWhite, box, plaster, frame, glass }) {
  // All openings are omissions in the masonry. Frames, leaves, and panes occupy only the apertures.
  const door = (a, w = 0.9, sign = 1, height = H, finish = doorWhite) => ({ a, w, kind: 'door', sign, height, finish }),
    win = (a, w, height, sill) => ({ a, w, height, sill, kind: 'window' }),
    recess = (a, { size, sill, depth }) => ({ a, w: size, height: size, sill, depth, kind: 'recess' }),
    bay = (a, w) => ({ a, w, kind: 'garage' });
  function wall(x, z, X, Z, holes = [], th = t) {
    const dx = X - x,
      dz = Z - z,
      len = Math.hypot(dx, dz),
      u = dx / len,
      v = dz / len,
      angle = -Math.atan2(dz, dx);
    function part(start, end, bottom, top, material, depth = th, offset = 0) {
      if (end - start < 0.0001 || top - bottom < 0.0001) return;
      const k = (start + end) / 2;
      return box(
        x + u * k - v * offset,
        (bottom + top) / 2,
        z + v * k + u * offset,
        end - start,
        top - bottom,
        depth,
        material,
        angle,
      );
    }
    let at = 0;
    for (const o of holes) {
      const a = o.a,
        b = a + o.w;
      if (a < at - 0.0001 || b > len + 0.0001) throw Error('Opening exceeds wall');
      const window = o.kind === 'window',
        low = o.sill ?? 0,
        high = o.kind === 'garage' ? 2.28 : low + o.height;
      part(at, a, 0, H, plaster);
      part(a, b, 0, low, plaster);
      part(a, b, high, H, plaster);
      // A recess leaves the far side of the wall standing.
      if (o.kind === 'recess') part(a, b, low, high, plaster, th - o.depth, o.depth / 2);
      if (window) {
        part(a, b, low, low + 0.045, frame, 0.1);
        part(a, b, high - 0.045, high, frame, 0.1);
        for (const k of [a, (a + b) / 2 - 0.018, b - 0.036]) part(k, k + 0.036, low, high, frame, 0.09);
        part(a + 0.036, (a + b) / 2, low + 0.045, high - 0.045, glass, 0.012, -0.018);
        part((a + b) / 2, b - 0.036, low + 0.045, high - 0.045, glass, 0.012, 0.018);
      }
      if (o.kind === 'door') {
        const d = o.w - 0.04,
          ax = x + u * a,
          az = z + v * a;
        const tilt = o.sign * 1.37;
        const ux = u * Math.cos(tilt) - v * Math.sin(tilt),
          uz = v * Math.cos(tilt) + u * Math.sin(tilt);
        const leafHeight = high === H ? H : 2.08;
        box(ax + (ux * d) / 2, leafHeight / 2, az + (uz * d) / 2, d, leafHeight, 0.04, o.finish, -Math.atan2(uz, ux));
      }
      at = b;
    }
    part(at, len, 0, H, plaster);
  }
  return { wall, door, win, bay, recess };
}
