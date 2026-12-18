// Plan coordinates of Piso -1, in metres at the finished faces.
// Finished faces in metres. The kitchen origin is at its back-left corner.
export const wcStart = -0.15 + (7.6 - 2.3 * 2.5) / 1.5 + 0.15,
  wcEnd = wcStart + 1.45;
export const wardrobeZ = wcEnd + 0.12,
  hallZ = wardrobeZ + 0.88,
  hallEnd = hallZ + 2.1,
  hallRight = -1.65 + 4.44 / 2.1;
export const rear = 10.3,
  leftRear = 9.9,
  recessZ = (rear + leftRear) / 2 - (44.6 - 5.25 * 7.5 + hallRight * 2.1) / 1.65;
export const stairLeft = -4.2,
  stairRight = -1.8,
  entryZ = -0.75,
  stairRear = 9.28;
// The storage's rear wall continues Piso 0's suite wall (see ../rear.js).
export const storeZ = rear + 0.15;
export const stairTop = 1.55,
  stairBottom = stairTop + 5.5;
export const part = 0.15,
  ext = 0.22;
// Centre line of the diagonal rear wall behind the stair and hall.
export const rearDiagonal = [
  [stairLeft - 0.2, stairRear + 0.09],
  [-1.725, leftRear + 0.1],
];
