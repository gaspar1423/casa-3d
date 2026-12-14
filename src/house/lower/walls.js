import * as T from 'three';
import { H } from '../constants.js';
import { part } from './layout.js';

/** Masonry runs of Piso -1 with chamfered caps, skirting and glazed leaves. */
export function createWallBuilder({
  capFinish,
  scene,
  box,
  wallMat,
  wallFootprints,
  skirting,
  ivory,
  glass,
  dark,
  barrier,
}) {
  // Longitudinal chamfers catch a fine highlight on the exposed wall section.
  const caps = new Map();
  function cap(a, b, width) {
    if (!caps.has(width)) caps.set(width, []);
    const transform = new T.Object3D();
    transform.position.set(a[0], H, a[1]);
    transform.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
    transform.scale.z = Math.hypot(b[0] - a[0], b[1] - a[1]);
    transform.updateMatrix();
    caps.get(width).push(transform.matrix);
  }
  function finishWallCaps() {
    for (const [width, matrices] of caps) {
      const d = width / 2,
        profile = new T.Shape();
      profile.moveTo(-d, 0);
      profile.lineTo(d, 0);
      profile.lineTo(d, 0.019);
      profile.lineTo(d - 0.009, 0.028);
      profile.lineTo(-d + 0.009, 0.028);
      profile.lineTo(-d, 0.019);
      profile.closePath();
      const o = new T.InstancedMesh(
        new T.ExtrudeGeometry(profile, { depth: 1, bevelEnabled: false }),
        capFinish,
        matrices.length,
      );
      matrices.forEach((m, i) => o.setMatrixAt(i, m));
      o.castShadow = o.receiveShadow = true;
      o.frustumCulled = false;
      scene.add(o);
    }
  }
  // A wall is split at each opening; glass doors are framed moving leaves.
  function rail(a, b, y, h, d, m) {
    const [x, z] = a,
      [u, v] = b;
    return box((x + u) / 2, y, (z + v) / 2, Math.hypot(u - x, v - z), h, d, m, -Math.atan2(v - z, u - x));
  }
  function wall(a, b, openings = [], th = part) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
      ux = (b[0] - a[0]) / len,
      uz = (b[1] - a[1]) / len;
    const point = (k, n = 0) => [a[0] + ux * k - uz * n, a[1] + uz * k + ux * n];
    function span(i, j, low, high) {
      if (j <= i + 0.00001 || high <= low + 0.00001) return;
      const a = point(i),
        b = point(j);
      rail(a, b, (low + high) / 2, high - low, th, wallMat);
      if (high === H) cap(a, b, th);
      if (low === 0) {
        wallFootprints.push([...a, ...b]);
        rail(a, b, 0.039, 0.078, th + 0.018, skirting);
      }
    }
    function leaf(hinge, end, height, glazed) {
      const dx = end[0] - hinge[0],
        dz = end[1] - hinge[1],
        len = Math.hypot(dx, dz);
      const at = (f) => [hinge[0] + dx * f, hinge[1] + dz * f];
      if (!glazed) {
        rail(hinge, end, height / 2, height, 0.038, ivory);
        return;
      }
      rail(hinge, end, height / 2, height - 0.09, 0.012, glass);
      for (const y of [0.025, height - 0.025]) rail(hinge, end, y, 0.05, 0.052, dark);
      for (const f of [0, 1 - 0.045 / len]) rail(at(f), at(f + 0.045 / len), height / 2, height, 0.052, dark);
    }
    let cursor = 0;
    for (const [start, width, kind, swing = 1] of openings) {
      const end = start + width,
        height = kind === 'laundryGlass' || kind === 'patio' || kind === 'glass' || kind === 'outer' ? 2.1 : H;
      if (start < cursor - 1e-6 || end > len + 1e-6) throw Error('Misplaced opening ' + kind);
      span(cursor, start, 0, H);
      span(start, end, height, H);
      if (kind === 'laundryGlass') {
        const pivot = new T.Group();
        pivot.position.set(-1.76, 0, -1.37);
        scene.add(pivot);
        const first = scene.children.length,
          n = scene.userData.barriers.length;
        leaf(point(start), point(end), height, true);
        for (const part of scene.children.slice(first)) pivot.attach(part);
        scene.userData.barriers.length = n;
        pivot.rotation.y = -Math.PI / 2;
        scene.userData.laundryLeaf = pivot;
        barrier(-1.335, -1.37, 0.85, 0.05, 0, true);
      } else if (kind === 'patio') {
        const mid = (start + end) / 2;
        rail(point(start), point(end), 0.014, 0.028, 0.12, dark);
        leaf(point(start, -0.028), point(mid + 0.025, -0.028), height, true);
        leaf(point(mid - 0.025, 0.028), point(end, 0.028), height, true);
      } else if (kind === 'pocket') {
        rail(point(start), point(end), H - 0.026, 0.052, 0.085, dark);
        rail(point(start), point(start + 0.07), H / 2, H, 0.04, ivory);
      } else if (kind === 'foldback') {
        // Hinged at the far jamb and opened flat against the wall beside it.
        const clear = swing * (th / 2 + 0.05);
        leaf(point(end + 0.01, clear), point(end + width - 0.015, clear), height, false);
      } else {
        const double = kind === 'double',
          d = (double ? width / 2 : width) - 0.025;
        for (let i = 0; i < (double ? 2 : 1); i++) {
          const hinge = i ? end : start,
            dir = i ? -1 : 1;
          leaf(
            point(hinge),
            point(hinge + dir * 0.21 * d, swing * 0.978 * d),
            height,
            kind === 'glass' || kind === 'outer',
          );
        }
      }
      cursor = end;
    }
    span(cursor, len, 0, H);
  }
  return { wall, finishWallCaps };
}
