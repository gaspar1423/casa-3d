import * as T from 'three';
import { H, rise } from './constants.js';
import { batchBoxes } from '../scene/batchBoxes.js';

/** Box whose UVs are in metres, so textures keep their real size on every face. */
function metricBox(w, h, d) {
  const geometry = new T.BoxGeometry(w, h, d),
    { uv, normal } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    const across = Math.abs(normal.getX(i)) > 0.5 ? d : w,
      up = Math.abs(normal.getY(i)) > 0.5 ? d : h;
    uv.setXY(i, uv.getX(i) * across, uv.getY(i) * up);
  }
  return geometry;
}

/**
 * Concrete entrance landing and flight down to the laundry.
 * Returns the extents the walking controls need to cross it.
 */
export function buildExterior({ root, upper, lower, top, bottom, concrete }) {
  const exterior = new T.Group();
  exterior.name = 'Concrete entrance and laundry stair';
  root.add(exterior);
  const frontX = top.frontDoor[0] + upper.position.x,
    frontZ = top.frontDoor[1] + upper.position.z;
  const [laundryX, stairZ] = bottom.laundryDoor;
  const stairWidth = 1.2,
    riserCount = 17,
    going = 0.3,
    riser = rise / riserCount;
  const runStart = frontX - 0.125,
    runEnd = runStart + (riserCount - 1) * going;
  const landingLeft = runStart - stairWidth,
    farZ = stairZ - stairWidth / 2,
    nearZ = stairZ + stairWidth / 2;
  const railingFinish = new T.MeshStandardMaterial({ color: 0x545450, roughness: 0.58, metalness: 0.25 });
  const stairCube = new T.BoxGeometry(1, 1, 1);
  function exteriorBox(x, y, z, w, h, d, m) {
    const o = new T.Mesh(stairCube, m);
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.castShadow = true;
    o.receiveShadow = true;
    exterior.add(o);
    return o;
  }
  function landing(layer, left, right, back, front, height) {
    const slab = new T.Mesh(metricBox(right - left, 0.16, front - back), concrete);
    slab.position.set((left + right) / 2, height - 0.08, (back + front) / 2);
    slab.castShadow = slab.receiveShadow = true;
    exterior.add(slab);
    layer.userData.floors.push(
      [
        [left, back],
        [right, back],
        [right, front],
        [left, front],
      ].map(([x, z]) => [x - layer.position.x, z - layer.position.z]),
    );
  }
  landing(upper, landingLeft, runStart, farZ, frontZ + 0.7, rise);
  landing(lower, runEnd, laundryX - 0.11, farZ, nearZ, 0);
  // Extend support across the two thresholds, keeping the stair slabs outside the masonry.
  for (const [layer, x, z, t, w] of [
    [upper, frontX, frontZ, 0.25, 1.05],
    [lower, laundryX, stairZ, 0.22, 0.85],
  ]) {
    layer.userData.floors.push(
      [
        [-t / 2, -w / 2],
        [t / 2, -w / 2],
        [t / 2, w / 2],
        [-t / 2, w / 2],
      ].map(([u, v]) => [x + u - layer.position.x, z + v - layer.position.z]),
    );
  }
  // One continuous sawtooth cross-section forms the solid flight.
  const profile = new T.Shape();
  profile.moveTo(0, -0.12);
  for (let i = 0; i < riserCount - 1; i++) {
    const y = rise - (i + 1) * riser;
    profile.lineTo(i * going, y);
    profile.lineTo((i + 1) * going, y);
  }
  profile.lineTo(runEnd - runStart, -0.12);
  profile.closePath();
  const stairSolid = new T.Mesh(new T.ExtrudeGeometry(profile, { depth: stairWidth, bevelEnabled: false }), concrete);
  stairSolid.position.set(runStart, 0, farZ);
  stairSolid.castShadow = stairSolid.receiveShadow = true;
  exterior.add(stairSolid);
  function exteriorRail(x, y, z, X, Y, Z) {
    const a = new T.Vector3(x, y + 0.94, z),
      b = new T.Vector3(X, Y + 0.94, Z);
    const delta = b.clone().sub(a),
      length = delta.length(),
      mid = a.clone().lerp(b, 0.5);
    const rail = exteriorBox(mid.x, mid.y, mid.z, 0.044, length, 0.044, railingFinish);
    rail.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
    const spans = Math.ceil(Math.hypot(X - x, Z - z) / 0.95);
    for (let i = 0; i <= spans; i++) {
      const t = i / spans;
      exteriorBox(x + (X - x) * t, y + (Y - y) * t + 0.44, z + (Z - z) * t, 0.03, 1.0, 0.03, railingFinish);
    }
  }
  // Keep the outer flight rail and end the landing rail before the front-door approach.
  exteriorRail(runStart, rise, farZ + 0.035, runEnd, 0, farZ + 0.035);
  exteriorRail(landingLeft + 0.035, rise, farZ + 0.035, landingLeft + 0.035, rise, frontZ - 0.64);
  exteriorRail(landingLeft + 0.035, rise, farZ + 0.035, runStart, rise, farZ + 0.035);
  exteriorRail(landingLeft + 0.035, rise, frontZ + 0.675, runStart, rise, frontZ + 0.675);
  // Perpendicular courtyard return, clear of the stair landing.
  const returnWidth = laundryX - 0.11 - runEnd;
  if (returnWidth > 0)
    exteriorBox(
      runEnd + returnWidth / 2,
      0.83,
      farZ - 0.075,
      returnWidth,
      1.66,
      0.15,
      new T.MeshStandardMaterial({ color: 0xf5ecdf }),
    );
  batchBoxes(exterior);
  return { runStart, runEnd, landingLeft, farZ, nearZ, frontZ };
}

/** Roof over the office and laundry, shown and hidden with Piso 0. */
export function buildRoof({ root, upper }) {
  const roof = new T.Group();
  roof.name = 'Office and laundry roof';
  root.add(roof);
  const roofFinish = new T.MeshStandardMaterial({ color: 0xb4b2aa, roughness: 0.95 });
  const roofEdge = new T.MeshStandardMaterial({ color: 0xe5dfd1 });
  function roofBox(x, y, z, w, h, d, finish) {
    const o = new T.Mesh(new T.BoxGeometry(w, h, d), finish);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    roof.add(o);
  }
  const roofLeft = -1.87,
    roofRight = 5.32,
    roofFront = -2.87;
  const roofBack = upper.position.z - 0.22,
    roofWidth = roofRight - roofLeft,
    roofDepth = roofBack - roofFront;
  roofBox((roofLeft + roofRight) / 2, H + 0.06, (roofFront + roofBack) / 2, roofWidth, 0.12, roofDepth, roofFinish);
  roofBox((roofLeft + roofRight) / 2, rise + 0.065, roofFront + 0.08, roofWidth, 0.13, 0.16, roofEdge);
  for (const x of [roofLeft + 0.08, roofRight - 0.08])
    roofBox(x, rise + 0.065, (roofFront + roofBack) / 2, 0.16, 0.13, roofDepth, roofEdge);
  upper.updateMatrixWorld(true);
  upper.attach(roof);
}
