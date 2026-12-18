import * as T from 'three';
import { H } from '../constants.js';
import { addBakedModel } from '../shared/bakedModel.js';
import { wardrobeZ, hallEnd, recessZ, leftRear, stairLeft, stairRear, stairRight } from './layout.js';

/** Hall storage, stoneware planting and mirror. */
export function buildHall(floor) {
  const { frontRun, mat, contact, box, mirrorFace, cream, reveal, hallModel } = floor;
  // Handleless cream fronts, matching the kitchen they face.
  const doors = { front: cream, reveal };
  frontRun(-0.9, wardrobeZ + 0.429, 1.5, 0.858, H, 3, 1, doors);
  frontRun(-0.9, (hallEnd + recessZ) / 2, 1.5, recessZ - hallEnd - 0.09, H, 2, -1, doors);
  // The olive tree and peace lily are modelled in Blender by tools/make_hall.py.
  addBakedModel(
    hallModel.filter((part) => !part.name.startsWith('Stair ')),
    'Hall',
    floor,
    { glossy: ['Lily leaf'] },
  );
  contact(-3.82, 0.009, 1.76, 0.66, 0.66);
  contact(-3.4, 0.009, 2.24, 0.56, 0.56);
  // Align the bronze frame with the angled end wall.
  const slopeHall = (leftRear + 0.1 - stairRear - 0.09) / 2.675,
    mirrorAngle = Math.PI - Math.atan(slopeHall);
  const mirrorWidth = 1.98,
    mx = (stairLeft + stairRight) / 2,
    mz = stairRear + 0.09 + (mx + 4.4) * slopeHall - 0.15;
  box(mx, 1.31, mz, mirrorWidth, 2.42, 0.034, mat(0x946d42, { metalness: 0.46 }), mirrorAngle);
  const glass = new T.MeshBasicMaterial({ color: 0xc9d2ce });
  mirrorFace(mx, 1.31, mz, mirrorWidth - 0.04, 2.38, glass, mirrorAngle).translateZ(0.019);
}
