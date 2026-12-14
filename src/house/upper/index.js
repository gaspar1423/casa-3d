import { FloorKit } from '../shared/FloorKit.js';
import { createFurnishings } from '../shared/Furnishings.js';
import { Overhead } from '../shared/Overhead.js';
import { buildCeiling } from './ceiling.js';
import { buildBathrooms } from './bathrooms.js';
import { buildBedrooms } from './bedrooms.js';
import { checkAisles } from './checks.js';
import { createDecor } from './decor.js';
import { buildEntrance } from './entrance.js';
import { buildGarage } from './garage.js';
import { P, S, hallLeft, hallTop, stairStart } from './layout.js';
import { createPalette } from './palette.js';
import { buildStorage } from './storage.js';
import { buildStructure } from './structure.js';
import { createWallBuilder } from './walls.js';

const ROOMS = [buildStructure, buildStorage, buildBedrooms, buildBathrooms, buildEntrance, buildGarage];

/** Builds Piso 0 into `scene` and returns the points other parts connect to. */
export function buildUpper(scene, services) {
  const { finishes, lamps, furnishingMaterials, overheadMaterials, addLabel } = services;
  const palette = createPalette({ ...services, fabric: furnishingMaterials.fabric });
  const kit = new FloorKit(scene, {
    solid: palette.plaster,
    glass: palette.glass,
    edge: palette.stone,
    slabDepth: 0.12,
    slabShadows: false,
  });
  const floor = {
    ...palette,
    ...kit,
    ...createFurnishings(scene, furnishingMaterials, lamps),
    finish: finishes.finish,
    reflectiveFinishes: finishes.reflective,
    lampLights: lamps.lights,
    label: (...args) => addLabel(scene, ...args),
  };
  Object.assign(floor, createWallBuilder(floor), createDecor(floor));
  for (const build of ROOMS) build(floor);
  const overhead = new Overhead(scene, overheadMaterials, lamps);
  buildCeiling(overhead);
  checkAisles();
  return {
    overhead,
    x: (P + S) / 2,
    z: stairStart,
    width: P - S,
    frontDoor: [hallLeft - 0.125, hallTop + 0.16 + 1.05 / 2],
    entry: [hallLeft + 1.1, hallTop + 0.83],
  };
}
