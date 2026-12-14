import * as T from 'three';

const clamp = T.MathUtils.clamp;

/** Averages normals across coincident vertices so box seams disappear. */
function smoothSeams(geometry) {
  geometry.computeVertexNormals();
  const { position, normal } = geometry.attributes,
    sums = new Map();
  const key = (i) => [position.getX(i), position.getY(i), position.getZ(i)].map((v) => Math.round(v * 1e4)).join();
  for (let i = 0; i < position.count; i++) {
    const k = key(i);
    if (!sums.has(k)) sums.set(k, new T.Vector3());
    sums.get(k).add(new T.Vector3().fromBufferAttribute(normal, i));
  }
  for (const sum of sums.values()) sum.normalize();
  for (let i = 0; i < position.count; i++) normal.setXYZ(i, ...sums.get(key(i)).toArray());
  return geometry;
}

/**
 * Upholstered block with filleted edges. `crown` is how far each face bulges and
 * `slack` adds slight unevenness, both in metres. UVs are in metres.
 */
export function softBox(w, h, d, radius, { crown = 0, slack = 0, seed = 0 } = {}) {
  const segments = (size) => clamp(Math.round(size / 0.035), 6, 30);
  const geometry = new T.BoxGeometry(w, h, d, segments(w), segments(h), segments(d));
  const { position, normal, uv } = geometry.attributes;
  const half = [w / 2, h / 2, d / 2],
    point = new T.Vector3(),
    core = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    const p = [position.getX(i), position.getY(i), position.getZ(i)];
    const axis = [normal.getX(i), normal.getY(i), normal.getZ(i)].findIndex((v) => Math.abs(v) > 0.5);
    const [a, b] = [0, 1, 2].filter((k) => k !== axis);
    uv.setXY(i, p[axis === 0 ? 2 : 0], p[axis === 1 ? 2 : 1]);
    point.fromArray(p);
    core.fromArray(p.map((v, k) => clamp(v, radius - half[k], half[k] - radius)));
    const rounded = point.sub(core).normalize().multiplyScalar(radius).add(core).toArray();
    const bulge = (k) => Math.max(0, 1 - (p[k] / half[k]) ** 2);
    const fullness = bulge(a) * bulge(b);
    const wave = Math.sin(p[a] * 9 + seed) * Math.sin(p[b] * 11 + seed * 1.7);
    rounded[axis] += Math.sign(p[axis]) * (crown * Math.sqrt(fullness) + slack * wave * fullness);
    position.setXYZ(i, ...rounded);
  }
  return smoothSeams(geometry);
}

/** Scatter cushion, full in the middle and pinched along the piped edge. */
export function pillowForm(size, thickness) {
  const n = 22,
    geometry = new T.BoxGeometry(size, size, 1, n, n, 1),
    { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      u = (2 * x) / size,
      v = (2 * y) / size;
    const pull = 1 - 0.055 * ((1 - u * u) * v * v + (1 - v * v) * u * u);
    const full = Math.pow(Math.max(0, 1 - u ** 4) * Math.max(0, 1 - v ** 4), 0.55);
    const dent = 1 - 0.1 * Math.exp(-6 * (u * u + (v - 0.55) ** 2));
    position.setXYZ(i, x * pull, y * pull, Math.sign(position.getZ(i)) * (0.004 + (thickness / 2) * full * dent));
    uv.setXY(i, x, y);
  }
  return smoothSeams(geometry);
}

/**
 * Upholstered pad with a rounded-square outline, lying in the x, y plane.
 * `squareness` sets how tight the corners are, `rim` how much of the pad curves
 * towards its edge, and `shape` may bend each point afterwards.
 */
export function padForm(width, height, thickness, { squareness = 4.5, rim = 0.2, shape } = {}) {
  const n = 28,
    geometry = new T.BoxGeometry(2, 2, 2, n, n, 1),
    { position, uv } = geometry.attributes,
    point = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    // Finer spacing near the edge, where the surface turns.
    const [u, v] = [position.getX(i), position.getY(i)].map((s) => Math.sin((s * Math.PI) / 2));
    const reach = Math.max(Math.abs(u), Math.abs(v));
    const corner = reach ? reach / (Math.abs(u) ** squareness + Math.abs(v) ** squareness) ** (1 / squareness) : 1;
    const edge = Math.max(0, (reach - 1 + rim) / rim);
    const full = Math.sqrt(Math.max(0, 1 - edge * edge)) * (0.9 + 0.1 * (1 - reach * reach));
    point.set(
      (u * corner * width) / 2,
      (v * corner * height) / 2,
      (Math.sign(position.getZ(i)) * thickness * full) / 2,
    );
    // Follow the fabric around the rim so the weave does not stretch there.
    const wrap = 1 + (thickness * (1 - full)) / Math.max(width, height);
    uv.setXY(i, point.x * wrap, point.y * wrap);
    shape?.(point);
    position.setXYZ(i, point.x, point.y, point.z);
  }
  return smoothSeams(geometry);
}

/** Round bar between two points, for tapered legs and stretchers. */
export function taperedBar(from, to, startRadius, endRadius = startRadius) {
  const a = new T.Vector3(...from),
    b = new T.Vector3(...to),
    axis = b.clone().sub(a);
  const geometry = new T.CylinderGeometry(endRadius, startRadius, axis.length(), 14),
    { uv } = geometry.attributes;
  // Wood grain runs along the bar.
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 0.5, uv.getX(i) * 0.12);
  geometry.applyMatrix4(
    new T.Matrix4().makeRotationFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize()),
    ),
  );
  return geometry.translate(...a.add(b).multiplyScalar(0.5).toArray());
}

/** Cloth of a given width laid along a [z, y] path, with soft lengthwise folds. */
export function drapedCloth(width, path, fold) {
  const curve = new T.CatmullRomCurve3(
    path.map(([z, y]) => new T.Vector3(0, y, z)),
    false,
    'catmullrom',
    0.35,
  );
  const along = 70,
    across = 36,
    length = curve.getLength();
  const geometry = new T.PlaneGeometry(1, 1, across, along),
    { position, uv } = geometry.attributes;
  for (let j = 0; j <= along; j++) {
    const t = j / along,
      p = curve.getPointAt(t),
      tangent = curve.getTangentAt(t);
    for (let i = 0; i <= across; i++) {
      const s = i / across - 0.5,
        index = j * (across + 1) + i;
      const lift = fold * (0.5 + 0.5 * Math.sin(s * 25 + 1.4 * Math.sin(t * 5)));
      const x = s * width * (1 + 0.05 * Math.sin(t * 7));
      // The surface normal of the path is (tangent.y, -tangent.z) in the z, y plane.
      position.setXYZ(index, x, p.y + tangent.z * lift, p.z - tangent.y * lift);
      uv.setXY(index, x, t * length);
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}
