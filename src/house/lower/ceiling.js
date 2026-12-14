import { rect } from '../constants.js';
import { hallZ, rear } from './layout.js';

const intoWalls = ([[x0, z0], , [x1, z1]]) => rect(x0 - 0.06, z0 - 0.06, x1 - x0 + 0.12, z1 - z0 + 0.12);

/** Ceilings and GU10 spots of Piso -1. Positions are [x, z] in plan metres. */
export function buildCeiling(overhead) {
  for (const area of [
    rect(0, 0, 5.25, rear), // Kitchen, dining and living room
    rect(-1.65, hallZ, 1.65, rear - hallZ), // Interior hall and shelving nook
    rect(0.65, -2.65, 4.6, 2.65), // Office
    rect(-1.65, -2.65, 2.3, 2.5), // Laundry
    rect(-1.65, -0.15, 1.5, 1.24),
    rect(-1.65, 1.233, 1.5, 1.45), // Powder room
    rect(-3, -0.75, 1.35, 10.68), // Circulation
    rect(-4.2, -0.75, 1.2, 2.3),
    rect(-4.2, 7.05, 1.2, 2.48),
  ])
    overhead.ceiling(intoWalls(area));

  overhead.spots(
    [
      [1.35, 1.25],
      [2.7, 1.25],
      [4.05, 1.25],
      [1.6, 3.35],
      [3.95, 3.35],
    ],
    { level: 2.3, reach: 1.25 },
  ); // Kitchen
  overhead.spots(
    [
      [1.35, 5.3],
      [2.7, 5.3],
      [4.05, 5.3],
    ],
    { level: 1.35 },
  ); // Dining table
  overhead.spots([
    [1.35, 7.35],
    [2.7, 7.35],
    [4.05, 7.35],
    [1.35, 9.3],
    [2.7, 9.3],
    [4.05, 9.3],
  ]); // Living room
  overhead.spots(
    [
      [-0.8, 7.5],
      [-0.8, 8.8],
    ],
    { level: 0.6 },
  ); // Shelving nook
  overhead.spots([[-0.7, 4.9]], { level: 0.9 }); // Interior hall
  overhead.spots(
    [
      [-2.4, 0.3],
      [-2.4, 2.4],
    ],
    { level: 1.1 },
  ); // Circulation
  overhead.spots(
    [
      [-2.4, 4.6],
      [-2.4, 6.8],
      [-2.4, 8.7],
    ],
    { level: 1.1 },
  );
  overhead.spots([[-0.9, 1.95]], { level: 1.1 }); // Powder room
  overhead.spots(
    [
      [-0.95, -1.5],
      [0.1, -1.5],
    ],
    { level: 1.2 },
  ); // Laundry
  overhead.spots(
    [
      [1.75, -1.4],
      [2.95, -1.4],
      [4.15, -1.4],
    ],
    { level: 1.3 },
  ); // Office
}
