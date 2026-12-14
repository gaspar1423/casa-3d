import * as T from 'three';
import { padForm, softBox, taperedBar } from '../shared/softForms.js';

const SEAT = 0.47; // Dining seat height; the table top is at 0.75 m.
const STOOL = 0.68; // Stool seat height; the island top is at 0.95 m.
const CORNERS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
// [x, z, turn]. An unturned chair has its back towards +z.
const CHAIRS = [
  ...[1.92, 2.7, 3.48].flatMap((x) => [
    [x, 4.5, Math.PI],
    [x, 6.1, 0],
  ]),
  [1.27, 5.3, -Math.PI / 2],
  [4.13, 5.3, Math.PI / 2],
];
const STOOLS = [1.98, 2.78, 3.58];

/** Upholstered dining chairs and island stools on tapered oak legs. */
export function buildSeating({ scene, stools, oak, upholstery, contact }) {
  const fabric = upholstery(0xf7f0e8);
  const chair = chairParts(),
    at = new T.Object3D();
  for (const [geometries, material] of [
    [chair.fabric, fabric],
    [chair.oak, oak],
  ])
    for (const geometry of geometries) {
      const batch = new T.InstancedMesh(geometry, material, CHAIRS.length);
      CHAIRS.forEach(([x, z, turn], i) => {
        at.position.set(x, 0, z);
        at.rotation.y = turn;
        at.updateMatrix();
        batch.setMatrixAt(i, at.matrix);
      });
      batch.castShadow = batch.receiveShadow = true;
      batch.frustumCulled = false;
      scene.add(batch);
    }
  for (const [x, z] of CHAIRS) contact(x, 0.01, z, 0.72, 0.72);

  const stool = stoolParts();
  for (const x of STOOLS) {
    // Each stool stays a group of its own so it can be dragged.
    const group = new T.Group();
    group.name = 'Island stool ' + (stools.length + 1);
    for (const [geometries, material] of [
      [stool.fabric, fabric],
      [stool.oak, oak],
    ])
      for (const geometry of geometries) {
        const part = new T.Mesh(geometry, material);
        part.castShadow = part.receiveShadow = true;
        group.add(part);
      }
    group.add(contact(0, 0.01, 0, 0.62, 0.58));
    group.position.set(x, 0, 3.34);
    scene.add(group);
    stools.push(group);
  }
}

/** Seat pad lying flat with its top at the given height. */
const seatPad = (width, depth, thickness, top, options) =>
  padForm(width, depth, thickness, options)
    .rotateX(-Math.PI / 2)
    .translate(0, top - thickness / 2, 0);

function chairParts() {
  const seat = seatPad(0.49, 0.47, 0.1, SEAT + 0.005, { squareness: 5, rim: 0.2 });
  // The back wraps slightly around the sitter, narrows towards the seat and leans away.
  const back = padForm(0.48, 0.47, 0.062, {
    squareness: 4.2,
    rim: 0.14,
    shape(p) {
      p.x *= 1 + 0.16 * p.y;
      p.z += 0.03 - 0.85 * p.x * p.x;
    },
  });
  back.rotateX(0.17).translate(0, 0.645, 0.222);
  const legs = CORNERS.map(([x, z]) =>
    taperedBar([x * 0.222, 0, z > 0 ? 0.25 : -0.215], [x * 0.18, 0.4, z * 0.17], 0.0115, 0.0205),
  );
  const apron = softBox(0.4, 0.042, 0.38, 0.012).translate(0, SEAT - 0.105, 0);
  return { fabric: [seat, back], oak: [...legs, apron] };
}

function stoolParts() {
  const top = STOOL - 0.1,
    leg = ([x, z], y) => {
      const spread = 1 - y / top;
      return [x * (0.15 + 0.035 * spread), y, z * (0.125 + 0.035 * spread)];
    };
  const legs = CORNERS.map((c) => taperedBar(leg(c, 0), leg(c, top), 0.013, 0.02));
  // Foot rail in front and behind, with slightly higher side rails.
  const rails = CORNERS.map((c, i) => {
    const y = i % 2 ? 0.29 : 0.21;
    return taperedBar(leg(c, y), leg(CORNERS[(i + 1) % 4], y), 0.0095);
  });
  const apron = softBox(0.34, 0.045, 0.29, 0.012).translate(0, top - 0.012, 0);
  return {
    fabric: [seatPad(0.42, 0.37, 0.095, STOOL, { squareness: 5.5, rim: 0.2 })],
    oak: [...legs, ...rails, apron],
  };
}
