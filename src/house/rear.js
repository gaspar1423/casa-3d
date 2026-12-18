import { bathRear, suiteRear, toPiso1 } from './upper/layout.js';
import { ext, storeZ, rearDiagonal } from './lower/layout.js';

// Piso -1 continues Piso 0's bath and suite bedroom rear walls straight down, so the
// back facade is flush. Behind the gap this closes is an empty, sealed void, and the
// storage reaches back to the suite wall: larger than the 2.33 m² drawn.

const below = ([x, z]) => [x + toPiso1[0], z + toPiso1[1]];
const [bathStart, bathEnd] = bathRear.map(below),
  [, kink, suiteEnd] = suiteRear.map(below);
const along = ([ax, az], [bx, bz], x) => az + ((x - ax) * (bz - az)) / (bx - ax);
/** Centre line of the suite bedroom's rear wall, extended to the storage's far end. */
const suiteLine = (x) => along(kink, suiteEnd, x);
const halfWall = (ext / 2) * Math.hypot(1, (suiteEnd[1] - kink[1]) / (suiteEnd[0] - kink[0]));

/** Centre lines of the Piso -1 rear walls under Piso 0, from the hall's diagonal wall on. */
export const rearUnderSuite = [
  [rearDiagonal[1][0], along(bathStart, bathEnd, rearDiagonal[1][0])],
  bathEnd,
  kink,
  [5.36, suiteLine(5.36)],
];
export const storeLeftEnd = suiteLine(2.69) - halfWall,
  storeRightEnd = suiteLine(5.25) - halfWall,
  storeArea = 2.56 * ((storeLeftEnd + storeRightEnd) / 2 - storeZ),
  storeSideEnd = suiteLine(2.615),
  storeFarEnd = suiteLine(5.36);
