import {
  C,
  P,
  S,
  bath2Start,
  bathRight,
  bedLeftEnd,
  bedStepEnd,
  closetLeftEnd,
  closetRightEnd,
  doorJamb,
  garageDoorZ,
  hallLeft,
  hallTop,
  returnZ,
  sideFront,
  suiteBathZ,
  suiteZ,
  tubEnd,
  vanityBack,
  vanityLeft,
} from './layout.js';

const grid = (xs, zs) => zs.flatMap((z) => xs.map((x) => [x, z]));

/** Ceilings and GU10 spots of Piso 0. Positions are [x, z] in plan metres. */
export function buildCeiling(overhead) {
  // Outlines stop inside the outer walls. The garage has its own ceiling.
  overhead.ceiling([
    [C, -0.1],
    [4.1, -0.1],
    [4.1, 11.05],
    [2.9, 11.05],
    [2.9, bedStepEnd],
    [-0.075, bedLeftEnd],
    [bathRight, vanityBack(bathRight)],
    [vanityLeft, vanityBack(vanityLeft)],
    [vanityLeft, tubEnd],
    [C, tubEnd],
  ]);
  overhead.ceiling([
    [hallLeft - 0.1, hallTop - 0.1],
    [C, hallTop - 0.1],
    [C, closetRightEnd],
    [S - 0.07, closetLeftEnd],
    [S - 0.07, garageDoorZ - 0.07],
    [doorJamb, garageDoorZ - 0.07],
    [doorJamb, returnZ - 0.07],
    [hallLeft - 0.1, returnZ - 0.07],
  ]);

  const hallZ = hallTop + 0.95,
    passageX = P + 0.6,
    closetX = (sideFront + C) / 2;
  overhead.spots(
    [
      [hallLeft + 0.9, hallZ],
      [hallLeft + 2.4, hallZ],
      [hallLeft + 3.9, hallZ],
    ],
    { level: 1.3 },
  ); // Entrance
  overhead.spots(
    [
      [passageX, 0.9],
      [passageX, 2.7],
      [passageX, 4.5],
      [passageX, 6.3],
    ],
    { level: 1.2 },
  ); // Passage
  overhead.spots(
    [
      [closetX, 8.1],
      [closetX, 9.0],
    ],
    { level: 1 },
  ); // Walk-in closet
  overhead.spots(
    [
      [-2.5, 1],
      [-1.1, 1],
    ],
    { level: 1.2 },
  ); // Bathroom 1
  overhead.spots(
    [
      [-2.5, bath2Start + 0.9],
      [-1.3, bath2Start + 0.9],
    ],
    { level: 1.2 },
  ); // Bathroom 2
  overhead.spots(
    [
      [-2.5, suiteBathZ + 0.8],
      [-1.35, suiteBathZ + 0.8],
    ],
    { level: 1.2 },
  ); // Suite bathroom
  overhead.spots(grid([1.1, 2.9], [0.95, 2.95]), { level: 1 }); // Bedroom 1
  overhead.spots(grid([0.9, 2.9], [4.95, 6.45]), { level: 1 }); // Bedroom 2
  overhead.spots([...grid([1.1, 2.9], [8.45, 10.2]), [-1.5, suiteZ + 0.6]], { level: 1 }); // Primary bedroom and its entry
}
