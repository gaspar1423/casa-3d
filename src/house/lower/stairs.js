import * as T from 'three';
import { rect, rise } from '../constants.js';
import { stairLeft, stairTop } from './layout.js';
import { addBakedModel } from '../shared/bakedModel.js';

/**
 * Internal flight between both floors. The oak treads, string, balusters and
 * rail are modelled in Blender by tools/make_hall.py with baked soft shadows;
 * the plaster flight under them is drawn here.
 */
export function buildStairs(floor) {
  const { slab, planks, scene, mesh, wallMat, flight, hallModel } = floor;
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
  addBakedModel(
    hallModel.filter((part) => part.name.startsWith('Stair ')),
    'Stairs',
    floor,
    { finishes: { 'Stair oak': 'joinery', 'Stair riser': 'joinery' } },
  );
  for (const object of scene.children.slice(beforeStairs)) flight.add(object);
}
