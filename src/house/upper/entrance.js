import { hallEast, hallFacadeZ, ex, benchX, benchZ, hallTop, P, sideFront, C } from './layout.js';

/** Entrance hall bench, mirror and circulation lighting. */
export function buildEntrance({ windowFill, box, oak, oatmeal, plant, mirror, pendant }) {
  windowFill(hallEast - 1.5, hallFacadeZ + ex / 2, 2.4, 1.45, Math.PI);
  // Hall bench against the solid facade, beyond the main entrance door swing.
  box(benchX, 0.435, benchZ, 1.32, 0.055, 0.37, oak);
  for (const dx of [-0.57, 0.57]) box(benchX + dx, 0.21, benchZ, 0.055, 0.42, 0.32, oak);
  box(benchX + 0.16, 0.497, benchZ, 0.88, 0.07, 0.34, oatmeal);
  box(benchX, 0.15, benchZ, 1.13, 0.032, 0.27, oak);
  plant(benchX - 0.51, 0.463, benchZ, 0.7);
  box(benchX, 1.47, hallTop + 0.026, 0.64, 0.9, 0.052, oak);
  box(benchX, 1.47, hallTop + 0.056, 0.595, 0.855, 0.012, mirror);
  pendant(benchX + 0.85, 0.93, 2.21, 0.19);
  pendant(P + 0.6, 3.0, 2.27, 0.15);
  pendant(P + 0.6, 6.0, 2.27, 0.15);
  pendant((sideFront + C) / 2, 8.65, 2.27, 0.16);
}
