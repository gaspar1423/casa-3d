import * as T from 'three';
import { Fixture } from '../shared/Fixture.js';
import { loft } from '../shared/loft.js';

const DRAWER = 0.232,
  GAP = 0.004,
  HANDLE = { width: 0.3, height: 0.024 };
export const COUNTER = { top: 0.78, depth: 0.04 };
const BODY_TOP = COUNTER.top - COUNTER.depth,
  BODY_BOTTOM = BODY_TOP - 2 * DRAWER - GAP;

/** Vertical flutes with a flat back, extruded upwards. */
function flutedPanel(width, height) {
  const flutes = Math.round(width / 0.021),
    steps = 6;
  const outline = [new T.Vector2(-width / 2, 0)];
  for (let i = 0; i <= flutes * steps; i++) {
    const phase = (i / steps) % 1;
    outline.push(
      new T.Vector2(-width / 2 + (i / (flutes * steps)) * width, -0.014 - 0.004 * Math.sin(Math.PI * phase) ** 0.6),
    );
  }
  outline.push(new T.Vector2(width / 2, 0));
  const geometry = new T.ExtrudeGeometry(new T.Shape(outline), { depth: height, bevelEnabled: false });
  return geometry.rotateX(-Math.PI / 2);
}

/** Two fluted drawers with a cut-out handle, standing at `z` in front of the cabinet body. */
export function addDrawerFronts(fixture, { lacquer, reveal }, width, z, x = 0) {
  const side = (width - HANDLE.width) / 2;
  for (const bottom of [BODY_BOTTOM, BODY_BOTTOM + DRAWER + GAP]) {
    for (const end of [-1, 1])
      fixture.add(flutedPanel(side, DRAWER - 0.003), lacquer, x + (end * (HANDLE.width + side)) / 2, bottom, z);
    fixture.add(flutedPanel(HANDLE.width, DRAWER - 0.003 - HANDLE.height), lacquer, x, bottom, z);
    fixture.box(x, bottom + DRAWER - HANDLE.height / 2, z + 0.002, HANDLE.width, HANDLE.height, 0.003, reveal);
  }
}

/** Oval countertop basin with the tall brushed-gold mixer behind it. */
export function addBasin(fixture, { ceramic, gold }, x, z, tapZ) {
  const { top } = COUNTER,
    power = 2.7;
  const basin = loft([
    { w: 0.262, d: 0.162, y: 0, power },
    { w: 0.272, d: 0.172, y: 0.012, power },
    { w: 0.29, d: 0.188, y: 0.124, power },
    { w: 0.288, d: 0.186, y: 0.13, power },
    { w: 0.281, d: 0.179, y: 0.13, power },
    { w: 0.278, d: 0.176, y: 0.124, power },
    { w: 0.258, d: 0.158, y: 0.04, power },
    { w: 0.225, d: 0.126, y: 0.018, power },
    { w: 0.1, d: 0.06, y: 0.013 },
    { w: 0, d: 0, y: 0.012 },
  ]);
  fixture.add(basin, ceramic, x, top, z);
  fixture.rod([x, top + 0.012, z], [x, top + 0.018, z], 0.02, gold);
  fixture.rod([x, top, tapZ], [x, top + 0.008, tapZ], 0.026, gold);
  fixture.rod([x, top, tapZ], [x, top + 0.285, tapZ], 0.0165, gold);
  fixture.rod([x, top + 0.288, tapZ], [x, top + 0.318, tapZ], 0.0165, gold);
  fixture.pipe(
    [
      [x, top + 0.262, tapZ],
      [x, top + 0.262, tapZ + 0.07],
      [x, top + 0.259, tapZ + 0.118],
      [x, top + 0.232, tapZ + 0.138],
    ],
    0.0105,
    gold,
  );
  fixture.rod([x, top + 0.304, tapZ], [x + 0.075, top + 0.306, tapZ], 0.0035, gold);
}

/** Wall-hung cabinet with oak top, 1.00 x 0.46 m. */
export function createVanity(materials, { width = 1, depth = 0.46, basinX = 0 } = {}) {
  const vanity = new Fixture(),
    { lacquer, oak } = materials;
  vanity.box(
    0,
    (BODY_TOP + BODY_BOTTOM) / 2,
    (depth - 0.02) / 2,
    width - 0.004,
    BODY_TOP - BODY_BOTTOM,
    depth - 0.022,
    lacquer,
  );
  vanity.box(0, COUNTER.top - COUNTER.depth / 2, depth / 2, width, COUNTER.depth, depth, oak);
  addDrawerFronts(vanity, materials, width - 0.004, depth - 0.022);
  addBasin(vanity, materials, basinX, 0.255, 0.05);
  return vanity;
}

/** Heights of the cabinet body, for units cut to fit a room. */
export const CABINET = { top: BODY_TOP, height: BODY_TOP - BODY_BOTTOM };
