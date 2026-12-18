import { rect, H, rise } from '../constants.js';
import {
  L,
  midEnd,
  bath2Start,
  suiteZ,
  bedStepEnd,
  bedLeftEnd,
  S,
  C,
  closetRightEnd,
  closetLeftEnd,
  bathOutline,
  bathRight,
  t,
  suiteBathZ,
  vanityBack,
  hallLeft,
  hallTop,
  P,
  hallDoorInner,
  hallStep,
  hallReturnInner,
  garageOutline,
  G,
  ex,
  m,
  bath2End,
  bath1Start,
  bath1End,
  niche,
  tubEnd,
  vanityLeft,
  bathRear,
  suiteRear,
  closetArea,
  suiteArea,
  bathSlope,
  rearOffset,
  hallWest,
  hallFacadeZ,
  hallEast,
  garageNear,
  garageLeft,
  hallReturn,
  returnZ,
  doorJamb,
  garageDoorZ,
  heelEnd,
  heelWidth,
  heelDepth,
  garageLeftEnd,
  normalX,
  normalZ,
  rearRise,
  garageRightEnd,
  stairStart,
  stairEnd,
} from './layout.js';

/** Floors, walls, balcony and stair guard of Piso 0. */
export function buildStructure({
  label,
  measuredSlab,
  wood,
  slab,
  grey,
  concrete,
  box,
  plaster,
  glass,
  frame,
  wall,
  win,
  door,
  oak,
  doorWhite,
  bay,
  recess,
}) {
  const tag = (name, area, x, z) => label(name, area, x, z);
  measuredSlab(
    [
      [0, 0],
      [4, 0],
      [4, 3.9],
      [0, 3.9],
      [0, 3.3],
      [L, 3.3],
      [L, 2.1],
      [0, 2.1],
    ],
    wood,
    19.08,
  );
  measuredSlab(rect(L, 1.95 - 5.23 / 2.75, 2.75, 5.23 / 2.75), wood, 5.23);
  measuredSlab(
    [
      [L, 3.45],
      [0, 3.45],
      [0, 4.05],
      [4, 4.05],
      [4, 7.35],
      [-0.6, 7.35],
      [-0.6, midEnd],
      [L, midEnd],
    ],
    wood,
    19.58,
  );
  measuredSlab(rect(L, bath2Start, 2.15, 1.8), wood, 3.87);
  const bedArea = measuredSlab(
    [
      [0, suiteZ],
      [4, suiteZ],
      [4, 11],
      [2.8, 11],
      [2.8, bedStepEnd],
      [0, bedLeftEnd],
    ],
    wood,
    16.7,
  );
  measuredSlab(
    [
      [S, suiteZ],
      [C, suiteZ],
      [C, closetRightEnd],
      [S, closetLeftEnd],
    ],
    wood,
    closetArea,
  );
  // Wall-coloured infill under the closet's rear wall, down to the cap of the Piso -1 wall
  // below, so no gap shows between the floors.
  const closetRun = Math.hypot(C - S + 2 * m, closetRightEnd - closetLeftEnd),
    closetOut = [(-(closetRightEnd - closetLeftEnd) / closetRun) * (ex / 2), ((C - S + 2 * m) / closetRun) * (ex / 2)];
  slab(
    [
      [S - m, closetLeftEnd],
      [C + m, closetRightEnd],
      [C + m + closetOut[0], closetRightEnd + closetOut[1]],
      [S - m + closetOut[0], closetLeftEnd + closetOut[1]],
    ],
    plaster,
    0,
    rise - H - 0.028,
    plaster,
  );
  const entryArea = measuredSlab(rect(C, suiteZ, 3.05, 3.65 / 3.05), wood, 3.65);
  // The closet's area follows its rear wall; the bedroom and entry keep the plan's.
  if (Math.abs(bedArea + entryArea + closetArea - suiteArea) > 1e-6) throw Error('Suite area mismatch');
  measuredSlab(bathOutline, wood, 4.38);
  // Shallow recess on the bedroom side of the partition, as drawn on the plan.
  slab(
    [
      [bathRight + t, suiteBathZ],
      [0, suiteBathZ],
      [0, bedLeftEnd],
      [bathRight + t, vanityBack(bathRight + t)],
    ],
    wood,
  );
  measuredSlab(
    [
      [hallLeft, hallTop],
      [P, hallTop],
      [P, hallDoorInner],
      [hallStep, hallDoorInner],
      [hallStep, hallReturnInner],
      [hallLeft, hallReturnInner],
    ],
    wood,
    10.58,
  );
  measuredSlab(rect(P, 0, 1.2, 7.35), wood, 8.82);
  measuredSlab(garageOutline, grey, 41.05);
  tag('Entrance hall', 10.58, hallLeft + 2, 1);
  tag('Garage', 41.05, G - 3.3, 6);
  tag('Passage', 8.82, -3.65, 4.5);
  tag('Bedroom 1', 19.08, 2, 2);
  tag('Bath 1', 5.23, -1.6, 1);
  tag('Bedroom 2', 19.58, 2, 5.9);
  tag('Bath 2', 3.87, -1.7, 6.3);
  tag('Suite', suiteArea, 2, 9.7);
  tag('Closet', closetArea, -4.3, 9);
  tag('Bath 3', 4.38, -1.4, 9.7);
  // Continuous balcony: the DWG marks 16.20 m² clear between the two end returns.
  const balconyX = 4 + ex,
    balconyZ = 0.1,
    balconyLength = 10.8,
    balconyWidth = 1.5;
  slab(rect(balconyX, balconyZ - 0.45, balconyWidth, balconyLength + 0.9), concrete, -0.025, 0.15);
  for (const z of [balconyZ - 0.225, balconyZ + balconyLength + 0.225])
    box(balconyX + balconyWidth / 2, 0.52, z, balconyWidth, 1.09, 0.45, plaster);
  const railX = balconyX + balconyWidth - 0.028;
  for (let i = 0; i < 9; i++) box(railX, 0.51, balconyZ + (i + 0.5) * 1.2, 0.024, 1.03, 1.19, glass);
  box(railX, 1.046, balconyZ + balconyLength / 2, 0.05, 0.042, balconyLength, frame);
  // Right facade and suite return.
  wall(4 + ex / 2, -0.1, 4 + ex / 2, 11.1, [win(0.7, 2.1, 2.1, 0), win(4.45, 2.1, 2.1, 0), win(8.2, 2.1, 2.1, 0)], ex);
  wall(-0.075, -0.11, 4.22, -0.11, [], ex);
  // Bath 1's inner face sits 48 mm further in than the bedroom's. Its front wall is
  // thickened outwards to keep the facade flush, and runs on to the hall wall.
  const facade = -0.11 - ex / 2,
    bathFront = bath1Start - facade;
  wall(C, facade + bathFront / 2, -0.075, facade + bathFront / 2, [win(0.225, 0.6, 0.9, 1.2)], bathFront);
  wall(
    L - 0.075,
    0,
    L - 0.075,
    7.35,
    [
      recess(bath1End - niche.fromMixer, niche),
      door(2.24, 0.9, -1),
      door(4.15, 0.9, -1),
      recess(bath2End - niche.fromMixer, niche),
    ],
    t,
  );
  wall(-m, 0, -m, 2.025);
  wall(L, 2.025, 0, 2.025, [door(0.85, 0.9, -1)]);
  wall(L, 3.375, -m, 3.375);
  wall(-m, 3.375, -m, 3.975);
  wall(-m, 3.975, 4.11, 3.975);
  wall(L, midEnd + m, -0.675, midEnd + m, [door(0.85, 0.8, 1)]);
  wall(-0.675, midEnd, -0.675, 7.425);
  box((L - 0.75) / 2, H / 2, (bath2End + 7.35) / 2, 2.15, H, 7.35 - bath2End, plaster);
  wall(S - 0.075, 7.425, 4.11, 7.425, [door(1.32, 0.9, 1)]);
  wall(C + m, suiteBathZ - m, bathRight + t, suiteBathZ - m, [door(1, 0.8, 1)]);
  wall(C + m, suiteBathZ - m, C + m, tubEnd + ex / 2);
  wall(bathRight + m, suiteBathZ - m, bathRight + m, vanityBack(bathRight + m) + ex / 2);
  wall(S - m, closetLeftEnd, S - m, 7.425);
  wall(S - m, closetLeftEnd, C + m, closetRightEnd, [], ex);
  wall(C + m, tubEnd + ex / 2, vanityLeft - ex / 2, tubEnd + ex / 2, [], ex);
  wall(vanityLeft - ex / 2, tubEnd, vanityLeft - ex / 2, vanityBack(vanityLeft - ex / 2) + ex / 2, [], ex);
  wall(...bathRear[0], ...bathRear[1], [], ex);
  // Solid behind the tub out to the bath's rear line, flush with the Piso -1 wall below.
  const fill = 0.3,
    fillLine = (x) => vanityBack(x) + 2 * rearOffset - (fill / 2) * Math.hypot(1, bathSlope);
  if (fillLine(C + m) - (fill / 2) * Math.hypot(1, bathSlope) < tubEnd) throw Error('Tub wall fill enters the bath');
  wall(C + m, fillLine(C + m), vanityLeft - ex, fillLine(vanityLeft - ex), [], fill);
  suiteRear.slice(1).forEach(([x, z], i) => wall(...suiteRear[i], x, z, [], ex));
  wall(2.91, bedStepEnd, 2.91, 11.11, [], ex);
  wall(2.8, 11.11, 4.22, 11.11, [], ex);
  // The hall's front wall too: kept on its inner face, thickened out to the facade.
  const hallFront = hallFacadeZ + ex / 2 - facade;
  wall(
    hallWest,
    facade + hallFront / 2,
    hallEast,
    facade + hallFront / 2,
    [win(hallEast - hallWest - 2.7, 2.4, 0.9, 1.2)],
    hallFront,
  );
  if (hallTop < 0) slab(rect(P, hallTop, 1.2, -hallTop), wood);
  wall(hallLeft - 0.125, hallTop, hallLeft - 0.125, garageNear - 0.075, [door(0.16, 1.05, -1, 2.12, oak)], 0.25);
  wall(garageLeft - 0.11, garageNear - 0.075, hallReturn + 0.125, garageNear - 0.075);
  wall(hallReturn + 0.125, garageNear - 0.075, hallReturn + 0.125, returnZ - 0.075, [], 0.25);
  wall(hallReturn + 0.125, returnZ - 0.075, doorJamb, returnZ - 0.075);
  wall(doorJamb, returnZ - 0.075, doorJamb, garageDoorZ - 0.075);
  wall(doorJamb, garageDoorZ - 0.075, G + 0.075, garageDoorZ - 0.075, [door(0.02, 0.9, -1, H, doorWhite)]);
  wall(G + 0.075, garageDoorZ - 0.075, G + 0.075, heelEnd);
  box(G - heelWidth / 2, H / 2, heelEnd - heelDepth / 2, heelWidth, H, heelDepth, plaster);
  const bayWidth = 5,
    rearPier = 0.85;
  wall(
    garageLeft - 0.11,
    garageNear - 0.075,
    garageLeft - 0.11,
    garageLeftEnd,
    [bay(6.24 + 0.075 - rearPier - bayWidth, bayWidth)],
    ex,
  );
  // Offset the rear masonry outward, keeping the dimensioned diagonal on the interior face.
  // It is thickened to meet the closet's rear face, which stands further out.
  const closetFace = [S - m + closetOut[0], closetLeftEnd + closetOut[1]],
    rearDepth = (closetFace[0] - G) * normalX + (closetFace[1] - garageRightEnd) * normalZ;
  wall(
    garageLeft + (normalX * rearDepth) / 2 - 0.11,
    garageLeftEnd + (normalZ * rearDepth) / 2 - (0.11 * rearRise) / 6.05,
    G + (normalX * rearDepth) / 2 + 0.075,
    garageRightEnd + (normalZ * rearDepth) / 2 + (0.075 * rearRise) / 6.05,
    [],
    rearDepth,
  );
  // Slender guard beside the flight, with open sightlines through to the stair.
  for (let i = 0; i <= 10; i++)
    box(P, 0.48, stairStart + (i * (stairEnd - stairStart)) / 10, 0.025, 0.96, 0.025, frame);
  box(P, 0.97, (stairStart + stairEnd) / 2, 0.055, 0.06, stairEnd - stairStart, oak);
}
