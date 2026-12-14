/** Finished ceiling height and floor-to-floor rise, in metres. */
export const H = 2.7432;
export const rise = H + 0.12;

/** Pool basin in Piso -1 coordinates. */
export const pool = { x: 10.6, z: 2.3, w: 3, d: 8 };

/** Corner points of an axis-aligned rectangle. */
export const rect = (x, z, w, d) => [
  [x, z],
  [x + w, z],
  [x + w, z + d],
  [x, z + d],
];
