// Plan coordinates of Piso 0, in metres at the finished faces.
// Coordinates in metres at the finished faces. Room areas are checked independently of labels.
import { stairLeft, stairTop, rearDiagonal } from '../lower/layout.js';

export const t = 0.15,
  L = -2.9,
  C = -3.05,
  P = -4.25,
  S = -5.45,
  G = -5.6;
export const midEnd = 4.05 + (19.58 - 15.18 - 2.9 * 0.6) / 2.3;
export const bath2Start = midEnd + t,
  bath2End = bath2Start + 1.8;
// Garage dimensions read perpendicular to the stair wall. The rear 6.25 m
// dimension follows the diagonal; the transverse dimension is 6.05 m.
export const garageLeft = G - 6.05,
  hallReturn = garageLeft + 2.35,
  doorJamb = G - 1.5;
export const heelEnd = 7.425,
  garageDoorZ = heelEnd - 5.06,
  garageRightEnd = heelEnd + 2.38;
export const rearRise = Math.sqrt(6.25 ** 2 - 6.05 ** 2);
export const garageLeftEnd = garageRightEnd - rearRise,
  garageNear = garageLeftEnd - 6.24;
export const heelWidth = 0.12,
  heelDepth = 0.26;
// Fit the undimensioned small hall return to the labelled net floor area.
export const rearIntegral = (6.05 * (garageRightEnd + garageLeftEnd)) / 2;
export const returnZ = (rearIntegral - 2.35 * garageNear - 1.5 * garageDoorZ - heelWidth * heelDepth - 41.05) / 2.2;
export const garageOutline = [
  [garageLeft, garageNear],
  [hallReturn, garageNear],
  [hallReturn, returnZ],
  [doorJamb, returnZ],
  [doorJamb, garageDoorZ],
  [G, garageDoorZ],
  [G, heelEnd - heelDepth],
  [G - heelWidth, heelEnd - heelDepth],
  [G - heelWidth, heelEnd],
  [G, heelEnd],
  [G, garageRightEnd],
  [garageLeft, garageLeftEnd],
];
export const hallLeft = hallReturn + 0.25,
  hallStep = doorJamb - 0.075;
export const hallReturnInner = returnZ - 0.15,
  hallDoorInner = garageDoorZ - 0.15;
export const hallTop =
  ((hallStep - hallLeft) * hallReturnInner + (P - hallStep) * hallDoorInner - 10.58) / (P - hallLeft);
export const suiteZ = 7.5,
  suiteBathZ = suiteZ + 3.65 / 3.05 + 0.15;
// The 0.80 m bath ends at a square wall return. The 1.45 m vanity bay
// continues beyond it to the diagonal party wall. Dimensions use inner faces.
export const tubWidth = 0.8,
  tubLength = 1.6,
  vanitySpan = 1.45;
export const vanityLeft = L + tubWidth,
  bathRight = vanityLeft + vanitySpan;
// Recessed shelf in the long wall of both showers, measured from the wall with the mixer.
export const niche = { size: 0.3, sill: 1.15, depth: 0.1, fromMixer: 0.75 };
export const bath1Start = 1.95 - 5.23 / 2.75,
  bath1End = 1.95;
export const tubEnd = suiteBathZ + tubLength,
  bathSlope = rearRise / 6.05;
export const meanBayDepth = (4.38 - tubWidth * tubLength) / vanitySpan;
export const vanityBack = (x) => suiteBathZ + meanBayDepth + (x - (vanityLeft + bathRight) / 2) * bathSlope;
export const bathOutline = [
  [L, suiteBathZ],
  [bathRight, suiteBathZ],
  [bathRight, vanityBack(bathRight)],
  [vanityLeft, vanityBack(vanityLeft)],
  [vanityLeft, tubEnd],
  [L, tubEnd],
];
export const bedLeftEnd = 11.58,
  bedStepEnd = 22 + (2 * (16.7 - 14)) / 2.8 - bedLeftEnd;
export const m = 0.075,
  ex = 0.22;
export const rearOffset = (ex / 2) * Math.sqrt(1 + bathSlope ** 2);
// Piso 0 in Piso -1 coordinates: its stair landing sits over the flight below (see createHouse).
export const toPiso1 = [(stairLeft - 3) / 2 - (P + S) / 2, stairTop - hallDoorInner];
// The closet's rear wall stands on the Piso -1 rear wall below, so the facade is flush.
// That makes the closet larger than the 6.55 m² drawn, and the suite with it.
const [[ax, az], [bx, bz]] = rearDiagonal,
  belowRear = (x) => az + ((x + toPiso1[0] - ax) * (bz - az)) / (bx - ax) - toPiso1[1];
export const closetLeftEnd = belowRear(S - m),
  closetRightEnd = belowRear(C + m),
  closetArea = (C - S) * ((closetLeftEnd + closetRightEnd) / 2 - suiteZ),
  suiteArea = 26.9 - 6.55 + closetArea;
// Centre lines of the bath and suite bedroom rear walls, which Piso -1 continues below.
export const bathRear = [
  [vanityLeft - ex, vanityBack(vanityLeft - ex) + rearOffset],
  [bathRight + t, vanityBack(bathRight + t) + rearOffset],
];
export const suiteRear = [bathRear[1], [-m, bedLeftEnd], [2.91, bedStepEnd]];
// Common 2.10 m window head. Keep the hall window in its original horizontal position.
export const hallWest = hallLeft - 0.1,
  hallEast = C,
  hallFacadeZ = hallTop - 0.11;
export const normalX = -(garageRightEnd - garageLeftEnd) / 6.25,
  normalZ = 6.05 / 6.25;
export const stairStart = hallDoorInner,
  stairEnd = 7.35;
export const closetDepth = 0.6,
  sideFront = S + closetDepth,
  rearSlope = (closetRightEnd - closetLeftEnd) / (C - S + 2 * m);
export const innerRear = (x) => closetLeftEnd + rearSlope * (x - S + m) - (ex / 2) * Math.hypot(1, rearSlope);
export const rearFront = innerRear(S) - closetDepth,
  sideStart = suiteZ + 0.015;
export const cabinetRight = C - 0.015,
  doorDepth = 0.024;
export const benchX = hallLeft + 2.15,
  benchZ = hallTop + 0.195;
