import { rect } from '../constants.js';
import {
  wcStart,
  wardrobeZ,
  hallZ,
  hallRight,
  rear,
  leftRear,
  recessZ,
  hallEnd,
  entryZ,
  storeZ,
  rearDiagonal,
  stairLeft,
  stairTop,
  stairBottom,
  stairRear,
  part,
  ext,
  wcEnd,
} from './layout.js';
import { storeLeftEnd, storeRightEnd, storeArea, storeSideEnd, storeFarEnd, rearUnderSuite } from '../rear.js';

/** Floors and walls of Piso -1. */
export function buildStructure({
  measuredSlab,
  label,
  planks,
  cosyBege,
  slab,
  tile,
  pavers,
  wall,
  finishWallCaps,
  floorLight,
}) {
  function room(name, p, area, mat, x, z, estimate = false) {
    measuredSlab(p, mat, area);
    label(name, area, x, z, estimate);
  }
  room('Escritório', rect(0.8, -2.65, 4.3, 2.5), 10.75, planks, 2.9, -1.45);
  room(
    'Lavandaria',
    [
      [-1.65, -2.65],
      [0.65, -2.65],
      [0.65, -0.15],
      [-0.15, -0.15],
      [-0.15, wcStart - 0.15],
      [-1.65, wcStart - 0.15],
    ],
    7.6,
    cosyBege,
    -0.67,
    -1.2,
  );
  room('Cozinha', rect(0, 0, 5.25, 2.8), 14.7, planks, 2.62, 1.3);
  room('I.S.', rect(-1.65, wcStart, 1.5, 1.45), 2.175, planks, -0.9, wcStart + 0.65, true);
  slab(rect(-1.65, wardrobeZ, 1.5, 0.88), planks);
  room('Hall interior', rect(-1.65, hallZ, hallRight + 1.65, 2.1), 4.44, planks, -0.68, hallZ + 1.12);
  room(
    'Sala de estar / jantar',
    [
      [0, 2.8],
      [5.25, 2.8],
      [5.25, rear],
      [0, rear],
      [-1.65, leftRear],
      [-1.65, recessZ],
      [0, recessZ],
      [0, hallEnd],
      [hallRight, hallEnd],
      [hallRight, hallZ],
      [0, hallZ],
    ],
    44.6,
    planks,
    2.7,
    6.65,
  );
  room('Circulação', rect(-3, entryZ, 1.2, 11.85 / 1.2), 11.85, planks, -2.4, 3.4);
  room(
    'Arrumo',
    [
      [2.69, storeZ],
      [5.25, storeZ],
      [5.25, storeRightEnd],
      [2.69, storeLeftEnd],
    ],
    storeArea,
    tile,
    4.02,
    storeZ + 0.44,
  );
  // The upper model supplies the top landing.
  slab(rect(stairLeft, entryZ, 1.2, stairTop - entryZ), planks);
  slab(
    [
      [stairLeft, stairBottom],
      [-3, stairBottom],
      [-3, entryZ + 11.85 / 1.2],
      [-1.8, entryZ + 11.85 / 1.2],
      [-1.8, leftRear],
      [stairLeft, stairRear],
    ],
    planks,
  );
  slab(rect(5.25, 0, 2.85, storeRightEnd + 0.11), pavers, -0.025);
  const V = (x, z, Z, op = [], w = part) => wall([x, z], [x, Z], op, w),
    F = (z, x, X, op = [], w = part) => wall([x, z], [X, z], op, w);
  F(-2.76, -1.87, 5.32, [], ext);
  V(0.725, -2.65, -0.075);
  V(5.21, -2.76, -0.075, [[0.99, 0.9, 'outer', 1]], ext);
  V(-1.76, entryZ, -2.76, [[0.62, 0.85, 'laundryGlass', 1]], ext);
  // The office has the only sliding door; every other room door is hinged.
  F(-0.075, -0.075, 5.36, [[4.22, 0.95, 'pocket']]);
  V(
    5.36,
    -0.075,
    rear + 0.075,
    [
      [0.075, 2.1, 'patio'],
      [3.825, 2.1, 'patio'],
      [7.575, 2.1, 'patio'],
    ],
    ext,
  );
  F(entryZ - 0.11, stairLeft - 0.11, -1.69, [[1.31, 0.85, 'glass', 1]], ext);
  V(-1.725, entryZ, wcStart - 0.075, [[0.25, 0.85, 'hinged', -1]]);
  F(wcStart - 0.075, -1.725, -0.075);
  V(-0.075, -0.075, hallZ);
  V(-1.725, wcStart - 0.075, hallZ, [[0.31, 0.8, 'foldback']]);
  F(wcEnd + 0.06, -1.725, -0.075, [], 0.12);
  V(-1.725, hallZ, hallEnd, [[0.035, 2.03, 'double', -1]]);
  // A shallow cabinet opposite the new wardrobe frames the living-room approach.
  V(-1.725, hallEnd, leftRear + 0.08);
  V(-0.075, hallEnd, recessZ);
  F(recessZ - 0.075, -1.65, 0);
  V(stairLeft - 0.11, entryZ - 0.11, stairRear + 0.05, [], ext);
  wall(...rearDiagonal, [], ext);
  wall([-1.725, leftRear + 0.1], [0, rear + 0.1], [], ext);
  F(rear + 0.075, 0, 5.36);
  V(2.615, storeZ, storeSideEnd);
  // Under Piso 0's rear walls; the storage reaches back to them.
  rearUnderSuite.slice(1).forEach((b, i) => wall(rearUnderSuite[i], b, [], ext));
  V(5.36, rear + 0.075, storeFarEnd, [[0.145, 0.82, 'outer', -1]], ext);
  finishWallCaps();
  floorLight.bake();
}
