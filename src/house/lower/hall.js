import * as T from 'three';
import { H } from '../constants.js';
import { wardrobeZ, hallEnd, recessZ, leftRear, stairLeft, stairRear, stairRight } from './layout.js';

/** Hall storage, stoneware planting and mirror. */
export function buildHall({ frontRun, mat, pottery, cylinder, contact, scene, box, mesh }) {
  frontRun(-0.9, wardrobeZ + 0.429, 1.5, 0.858, H, 3);
  frontRun(-0.9, (hallEnd + recessZ) / 2, 1.5, recessZ - hallEnd - 0.09, H, 2, -1);
  // Two matte stoneware pots. Batch the branches and leaves for mobile.
  {
    const clay = mat(0xe4cfb3),
      earth = mat(0x483424);
    const stems = [],
      leaves = [],
      up = new T.Vector3(0, 1, 0);
    function sprig(a, b, r, leaf = false) {
      const v = b.clone().sub(a),
        p = new T.Object3D();
      p.position.lerpVectors(a, b, 0.5);
      p.scale.set(r, v.length() / 2, leaf ? r * 0.25 : r);
      p.quaternion.setFromUnitVectors(up, v.normalize());
      p.updateMatrix();
      (leaf ? leaves : stems).push(p.matrix);
    }
    for (const [x, z, r, h, tall] of [
      [-3.82, 1.76, 0.206, 0.52, true],
      [-3.4, 2.24, 0.17, 0.34, false],
    ]) {
      pottery(
        x,
        0,
        z,
        [
          [0, 0],
          [r * 0.73, 0],
          [r * 0.92, h * 0.14],
          [r * 1.04, h * 0.55],
          [r, h * 0.97],
          [r * 0.96, h],
          [r * 0.87, h],
          [r * 0.87, h * 0.87],
        ],
        clay,
      );
      cylinder(x, h * 0.92, z, r * 0.89, r * 0.89, 0.024, earth);
      contact(x, 0.009, z, r * 3.3, r * 3.3);
      const base = new T.Vector3(x, h * 0.92, z);
      if (tall) sprig(base, new T.Vector3(x, 1.48, z), 0.024);
      for (let i = 0; i < (tall ? 27 : 22); i++) {
        const a = i * 2.4,
          f = i / (tall ? 27 : 22),
          radius = (tall ? 0.36 : 0.26) * Math.sqrt(1 - f);
        const p = new T.Vector3(x, tall ? 1.06 + 0.39 * f : h * 0.92, z);
        const tip = new T.Vector3(
          x + Math.cos(a) * radius,
          tall ? 1.36 + 0.63 * f : 0.49 + 0.41 * f,
          z + Math.sin(a) * radius,
        );
        sprig(p, tip, tall ? 0.006 : 0.003);
        for (let j = 0; j < (tall ? 12 : 1); j++) {
          const origin = p.clone().lerp(tip, tall ? 0.31 + 0.058 * j : 0.25);
          const end = tall
            ? origin
                .clone()
                .add(
                  new T.Vector3(
                    0.088 * Math.sin(a + j * 2.4),
                    0.065 + 0.05 * Math.cos(j),
                    0.088 * Math.cos(a + j * 2.4),
                  ),
                )
            : tip;
          sprig(origin, end, tall ? 0.019 : 0.063, true);
        }
      }
    }
    for (const [parts, geo, finish] of [
      [stems, new T.CylinderGeometry(0.65, 1, 2, 6), mat(0x795133)],
      [leaves, new T.SphereGeometry(1, 7, 5), mat(0xffffff)],
    ]) {
      const batch = new T.InstancedMesh(geo, finish, parts.length);
      parts.forEach((m, i) => {
        batch.setMatrixAt(i, m);
        if (parts === leaves)
          batch.setColorAt(i, new T.Color([0x577239, 0x89995b, 0x45622b, 0x667e45][i % 4]).convertSRGBToLinear());
      });
      batch.frustumCulled = false;
      batch.castShadow = batch.receiveShadow = true;
      scene.add(batch);
    }
  }
  // Align the bronze frame with the angled end wall.
  const slopeHall = (leftRear + 0.1 - stairRear - 0.09) / 2.675,
    mirrorAngle = Math.PI - Math.atan(slopeHall);
  const mirrorWidth = 1.98,
    mx = (stairLeft + stairRight) / 2,
    mz = stairRear + 0.09 + (mx + 4.4) * slopeHall - 0.15;
  box(mx, 1.31, mz, mirrorWidth, 2.42, 0.034, mat(0x946d42, { metalness: 0.46 }), mirrorAngle);
  const mirrorFace = mesh(
    new T.PlaneGeometry(mirrorWidth - 0.04, 2.38),
    new T.MeshBasicMaterial({ color: 0xc9d2ce }),
    mx,
    1.31,
    mz,
  );
  mirrorFace.rotation.y = mirrorAngle;
  mirrorFace.translateZ(0.019);
  mirrorFace.castShadow = false;
  scene.userData.hallMirror = mirrorFace;
}
