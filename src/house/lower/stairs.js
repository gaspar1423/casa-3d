import * as T from 'three';
import { rect, rise } from '../constants.js';
import { stairLeft, stairTop, stairBottom } from './layout.js';

/** Internal flight between both floors. */
export function buildStairs({ slab, planks, scene, box, oak, mesh, wallMat, dark, flight }) {
  // The sloping plaster underside leaves a clear niche under the upper treads.
  slab(rect(stairLeft, stairTop, 1.2, 5.5), planks);
  const beforeStairs = scene.children.length;
  const runStep = 5.5 / 17,
    stepHeight = rise / 17;
  const stringer = new T.Shape();
  stringer.moveTo(0, rise);
  for (let i = 0; i < 17; i++) {
    const y = rise - i * stepHeight;
    stringer.lineTo((i + 1) * runStep, y);
    stringer.lineTo((i + 1) * runStep, y - stepHeight);
    box(-3.6, y - 0.013, stairTop + (i + 0.5) * runStep, 1.2, 0.028, runStep + 0.012, oak);
    box(-3.6, y - stepHeight / 2, stairTop + (i + 1) * runStep, 1.2, stepHeight, 0.018, oak);
  }
  stringer.lineTo(5.5 - (0.14 * 5.5) / rise, 0);
  stringer.lineTo(0, rise - 0.14);
  stringer.closePath();
  const stairBody = mesh(
    new T.ExtrudeGeometry(stringer, { depth: 1.19, bevelEnabled: false }),
    wallMat,
    -3.005,
    -0.002,
    stairTop,
  );
  stairBody.rotation.y = -Math.PI / 2;
  const stairLine = (z) => (rise * (stairBottom - z)) / 5.5;
  for (let i = 0; i <= 34; i++) {
    const z = stairTop + (i * 5.5) / 34;
    box(-3.02, stairLine(z) + 0.45, z, 0.022, 0.9, 0.022, dark);
  }
  const hand = box(-3.02, rise / 2 + 0.91, (stairTop + stairBottom) / 2, 0.055, 0.055, Math.hypot(5.5, rise), oak);
  hand.rotation.x = Math.atan2(rise, 5.5);
  for (const object of scene.children.slice(beforeStairs)) flight.add(object);
}
