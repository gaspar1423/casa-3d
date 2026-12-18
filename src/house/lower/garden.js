import * as T from 'three';
import { pool, rect } from '../constants.js';
import { stairLeft, stairTop } from './layout.js';
import { storeRightEnd } from '../rear.js';

/** Barbecue, planting, lawn and pool. */
export function buildGarden({ box, wallMat, stone, dark, steel, cylinder, mat, scene, slab, pavers }) {
  // Patio barbecue and adjoining sink at the living-room end of the terrace.
  const grillX = 6.05,
    counterZ = 9.9;
  box(6.6, 0.44, counterZ, 2, 0.88, 0.65, wallMat);
  box(6.6, 0.9, counterZ, 2, 0.04, 0.65, stone);
  box(6.6, 0.66, 10.4, 2.0, 1.32, 0.3, wallMat);
  box(7.75, 0.66, 10.075, 0.3, 1.32, 0.95, wallMat);
  box(grillX, 0.934, counterZ, 0.74, 0.026, 0.49, dark);
  for (let i = 0; i < 13; i++) box(grillX - 0.33 + i * 0.055, 0.956, counterZ, 0.015, 0.017, 0.48, steel);
  box(6.8, 0.929, counterZ, 0.5, 0.018, 0.44, steel);
  box(6.8, 0.942, counterZ, 0.43, 0.01, 0.37, dark);
  cylinder(6.8, 1.04, 10.17, 0.018, 0.018, 0.23, steel);
  box(6.8, 1.145, 10.12, 0.036, 0.036, 0.13, steel);

  // The pool polygon is 3 x 8 m, with a 20 cm coping and a 1 m wide stair.
  const { x: px, z: pz, w: pw, d: pd } = pool;
  // A narrow planting bed beyond the existing pool coping, away from doors and barbecue.
  const gardenLeft = px + pw + 0.22,
    bedDepth = 0.86;
  box(gardenLeft + bedDepth / 2, -0.073, pz + pd / 2, bedDepth, 0.14, pd + 0.48, mat(0x756b50));
  const foliage = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), mat(0xffffff), 90);
  const twig = new T.Object3D(),
    leafColours = [0x82926a, 0x71865d, 0x8c9a74, 0x91a283, 0x677d54];
  for (let i = 0; i < 90; i++) {
    const clump = Math.floor(i / 6),
      angle = i * 2.39996,
      radius = i % 6 === 0 ? 0 : 0.19;
    twig.position.set(
      gardenLeft + 0.43 + radius * Math.cos(angle),
      0.19 + 0.075 * Math.cos(i * 1.3),
      pz - 0.05 + clump * 0.57 + radius * Math.sin(angle),
    );
    twig.scale.set(0.18 + 0.05 * Math.sin(i), 0.26 + 0.09 * Math.sin(i * 1.7), 0.2 + 0.04 * Math.cos(i));
    twig.rotation.set(0.16 * Math.sin(i), angle, 0.14 * Math.cos(i));
    twig.updateMatrix();
    foliage.setMatrixAt(i, twig.matrix);
    foliage.setColorAt(i, new T.Color(leafColours[i % 5]).convertSRGBToLinear());
  }
  foliage.castShadow = true;
  foliage.receiveShadow = true;
  foliage.frustumCulled = false;
  scene.add(foliage);
  // Ground between the existing terrace and pool, with a paved crossing to the pool steps.
  const turf = mat(0x9ba985),
    lawnLeft = 8.1,
    lawnRight = px - 0.2;
  const pathStart = pz + 0.2,
    pathEnd = pathStart + 1.2;
  slab(rect(lawnLeft, 0, lawnRight - lawnLeft, pathStart), turf, -0.055);
  slab(rect(lawnLeft, pathEnd, lawnRight - lawnLeft, storeRightEnd + 0.11 - pathEnd), turf, -0.055);
  slab(rect(lawnLeft, pathStart, lawnRight - lawnLeft, pathEnd - pathStart), pavers, -0.025);
  const poolTile = mat(0x78afaf),
    coping = mat(0xe1ddcf);
  box(px + pw / 2, -1.43, pz + pd / 2, pw, 0.1, pd, poolTile);
  for (const x of [px - 0.1, px + pw + 0.1]) {
    box(x, -0.7, pz + pd / 2, 0.2, 1.4, pd + 0.4, poolTile);
    box(x, -0.01, pz + pd / 2, 0.2, 0.08, pd + 0.4, coping);
  }
  for (const z of [pz - 0.1, pz + pd + 0.1]) {
    box(px + pw / 2, -0.7, z, pw, 1.4, 0.2, poolTile);
    box(px + pw / 2, -0.01, z, pw, 0.08, 0.2, coping);
  }
  box(px + pw / 2, -0.88, pz + 0.55, pw, 1.0, 1.1, poolTile);
  for (let i = 0; i < 3; i++) {
    const h = 0.8 - i * 0.2;
    box(px + 0.5, -1.38 + h / 2, pz + 1.25 + i * 0.3, 1, h, 0.3, poolTile);
  }
  const water = mat(0x65b9c7, { transparent: true, opacity: 0.64, roughness: 0.17, depthWrite: false });
  box(px + pw / 2, -0.105, pz + pd / 2, pw, 0.012, pd, water).castShadow = false;
  return { x: (stairLeft - 3) / 2, z: stairTop, width: 1.2, laundryDoor: [-1.76, -2.76 + 0.54 + 0.85 / 2] };
}
