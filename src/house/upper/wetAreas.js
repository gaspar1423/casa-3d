import * as T from 'three';
import { H } from '../constants.js';
import { Fixture } from '../shared/Fixture.js';
import { loft, roundedOutline } from '../shared/loft.js';
import { metricBox } from '../shared/metricBox.js';

const TILE = 0.8,
  THICKNESS = 0.01;
export const TUB_HEIGHT = 0.56;

/**
 * Calacatta cladding from floor to ceiling. Seen from the front, the wall starts at
 * the left; `openings` are [left, bottom, width, height]. `pattern` picks other tiles.
 */
export function createTiling({ calacatta }, width, { openings = [], pattern = 0, height = H - 0.005 } = {}) {
  const outline = (x, y, w, h, Path) =>
    new Path([new T.Vector2(x, y), new T.Vector2(x + w, y), new T.Vector2(x + w, y + h), new T.Vector2(x, y + h)]);
  const shape = outline(0, 0, width, height, T.Shape);
  for (const opening of openings) shape.holes.push(outline(...opening, T.Path));
  const geometry = new T.ExtrudeGeometry(shape, { depth: THICKNESS, bevelEnabled: false });
  const { uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + pattern * TILE);
  const tiling = new Fixture();
  tiling.add(geometry, calacatta);
  return tiling;
}

/** White slate-effect tray, centred on x = 0, with its drain near the mixer wall. */
export function createShowerTray({ slate, steel, frame }, width, length) {
  const tray = new Fixture(),
    top = 0.035,
    drainZ = 0.34;
  tray.add(metricBox(width, top, length), slate, 0, top / 2, length / 2);
  tray.box(0, top + 0.001, drainZ, 0.125, 0.003, 0.125, steel);
  for (let row = 0; row < 4; row++)
    for (const side of [-1, 1])
      tray.box(
        side * (row % 2 ? 0.03 : 0.022),
        top + 0.003,
        drainZ - 0.036 + row * 0.024,
        row % 2 ? 0.03 : 0.04,
        0.001,
        0.01,
        frame,
      );
  return tray;
}

/** Hand shower in its wall bracket, with the hose looping down to `outlet`. */
function addHandShower(fixture, { gold, steel }, x, y, outlet, drop) {
  fixture.rod([x, y, 0], [x, y, 0.012], 0.026, gold);
  fixture.rod([x, y, 0.01], [x, y, 0.05], 0.011, gold);
  fixture.rod([x, y - 0.035, 0.052], [x, y + 0.165, 0.062], 0.0125, gold);
  fixture.rod([x, y + 0.165, 0.062], [x, y + 0.205, 0.064], 0.0125, steel);
  const [ox, oy, oz] = outlet,
    low = Math.min(y, oy) - drop,
    middle = (x + ox) / 2,
    spread = Math.max(0.05, Math.abs(x - ox) / 2);
  const sign = Math.sign(x - ox) || 1;
  fixture.pipe(
    [
      [x, y - 0.035, 0.052],
      [x + sign * 0.012, y - 0.16, 0.05],
      [middle + sign * spread, low + 0.12, 0.045],
      [middle + sign * spread * 0.55, low + 0.02, 0.045],
      [middle, low, 0.045],
      [middle - sign * spread * 0.55, low + 0.02, 0.045],
      [middle - sign * spread, low + 0.12, 0.045],
      [ox, oy, oz],
    ],
    0.0065,
    gold,
  );
}

/** Brushed-gold concealed set: rain head, round mixer plate and hand shower. */
export function createShowerSet(materials) {
  const { gold } = materials,
    set = new Fixture(),
    headY = 2.12;
  set.rod([0, headY, 0], [0, headY, 0.01], 0.03, gold);
  set.pipe(
    [
      [0, headY, 0.005],
      [0, headY, 0.2],
      [0, headY, 0.32],
      [0, headY - 0.02, 0.365],
      [0, headY - 0.075, 0.38],
    ],
    0.0115,
    gold,
  );
  set.rod([0, headY - 0.095, 0.38], [0, headY - 0.07, 0.38], 0.02, gold);
  set.rod([0, headY - 0.104, 0.38], [0, headY - 0.095, 0.38], 0.125, gold);
  const mixerY = 1.1;
  set.rod([0, mixerY, 0], [0, mixerY, 0.009], 0.078, gold);
  set.rod([0, mixerY + 0.03, 0.005], [0, mixerY + 0.03, 0.036], 0.013, gold);
  set.rod([0, mixerY + 0.03, 0.028], [-0.026, mixerY + 0.03, 0.028], 0.0035, gold);
  set.rod([0, mixerY - 0.022, 0.005], [0, mixerY - 0.022, 0.056], 0.022, gold);
  set.rod([0, mixerY - 0.022, 0.044], [0, mixerY - 0.1, 0.05], 0.0042, gold);
  addHandShower(set, materials, 0.2, mixerY + 0.02, [0.2, mixerY + 0.005, 0.04], 0.5);
  return set;
}

/** Gold-lined shelf for the recess left in the wall. */
export function createNiche({ gold }, { size, sill, depth }) {
  const niche = new Fixture(),
    middle = sill + size / 2,
    sheet = 0.004,
    lip = 0.014;
  niche.box(0, middle, -depth + 0.006, size, size, sheet, gold);
  for (const side of [-1, 1]) {
    const edge = size / 2 - sheet / 2,
      rim = size / 2 + lip / 2 - 0.003;
    niche.box(side * edge, middle, (THICKNESS - depth) / 2, sheet, size, depth + THICKNESS, gold);
    niche.box(0, middle + side * edge, (THICKNESS - depth) / 2, size, sheet, depth + THICKNESS, gold);
    niche.box(side * rim, middle, THICKNESS + 0.001, lip, size + 2 * lip - 0.006, 0.004, gold);
    niche.box(0, middle + side * rim, THICKNESS + 0.001, size, lip, 0.004, gold);
  }
  return niche;
}

/** Drop-in "Clássica" whirlpool bath behind a tiled apron. The drain is at the z = 0 end. */
export function createBathtub({ ceramic, steel, calacatta }, width, length) {
  const tub = new Fixture(),
    middle = length / 2,
    power = 4.6;
  const well = [
    { w: 0.325, d: 0.725, y: TUB_HEIGHT, power },
    { w: 0.318, d: 0.717, y: TUB_HEIGHT - 0.008, power },
    { w: 0.308, d: 0.702, y: TUB_HEIGHT - 0.035, power },
    { w: 0.29, d: 0.652, y: 0.34, power, shift: -0.03 },
    { w: 0.268, d: 0.59, y: 0.2, power, shift: -0.065 },
    { w: 0.235, d: 0.54, y: 0.162, power, shift: -0.085 },
    { w: 0.12, d: 0.32, y: 0.152, power: 3, shift: -0.1 },
    { w: 0, d: 0, y: 0.15, shift: -0.1 },
  ];
  tub.add(loft(well, 96), ceramic, 0, 0, middle);
  const deck = new T.Shape([
    new T.Vector2(-width / 2, -middle),
    new T.Vector2(width / 2, -middle),
    new T.Vector2(width / 2, middle),
    new T.Vector2(-width / 2, middle),
  ]);
  deck.holes.push(new T.Path(roundedOutline(well[0].w, well[0].d, power, 96).map(([x, z]) => new T.Vector2(x, z))));
  const rim = tub.add(
    new T.ExtrudeGeometry(deck, { depth: 0.03, bevelEnabled: false }),
    ceramic,
    0,
    TUB_HEIGHT,
    middle,
  );
  rim.rotation.x = Math.PI / 2;
  const apron = TUB_HEIGHT - 0.03;
  tub.add(metricBox(0.02, apron, length), calacatta, width / 2 - 0.012, apron / 2, middle);

  // Waste, overflow, water jets along the sides and air jets behind the headrest.
  tub.rod([0, 0.153, middle - 0.46], [0, 0.159, middle - 0.46], 0.026, steel);
  tub.rod([0, 0.42, middle - 0.705], [0, 0.424, middle - 0.685], 0.03, steel);
  for (const side of [-1, 1])
    for (const z of [-0.4, -0.02, 0.34])
      tub.rod([side * 0.302, 0.33, middle + z], [side * 0.284, 0.333, middle + z], 0.019, steel);
  for (const [x, y] of [
    [-0.09, 0.4],
    [-0.045, 0.425],
    [0, 0.4],
    [0.045, 0.425],
    [0.09, 0.4],
  ])
    tub.rod([x, y, middle + 0.665], [x, y + 0.004, middle + 0.636], 0.009, steel);
  return tub;
}

/** Wall-mounted bath mixer with spout, and the hand shower beside it. */
export function createBathMixer(materials) {
  const { gold } = materials,
    mixer = new Fixture(),
    y = 0.84;
  for (const side of [-1, 1]) {
    mixer.rod([side * 0.075, y, 0], [side * 0.075, y, 0.012], 0.032, gold);
    mixer.rod([side * 0.075, y, 0.01], [side * 0.075, y, 0.055], 0.012, gold);
  }
  mixer.rod([-0.1, y, 0.058], [0.1, y, 0.058], 0.021, gold);
  mixer.rod([0, y, 0.058], [0, y + 0.062, 0.058], 0.02, gold);
  mixer.rod([0, y + 0.054, 0.058], [0, y + 0.07, 0.15], 0.004, gold);
  mixer.pipe(
    [
      [0, y - 0.005, 0.06],
      [0, y - 0.012, 0.13],
      [0, y - 0.03, 0.175],
      [0, y - 0.07, 0.19],
    ],
    0.012,
    gold,
  );
  addHandShower(mixer, materials, 0.27, y + 0.2, [0.05, y - 0.02, 0.058], 0.12);
  return mixer;
}
