import { FloorKit } from '../shared/FloorKit.js';
import { createFurnishings } from '../shared/Furnishings.js';
import { createCabinetry } from './cabinetry.js';
import { createDecor } from './decor.js';
import { FloorLight } from './FloorLight.js';
import { buildGarden } from './garden.js';
import { buildHall } from './hall.js';
import { buildKitchen } from './kitchen.js';
import { buildLaundry } from './laundry.js';
import { stairLeft, stairTop } from './layout.js';
import { buildLiving } from './living.js';
import { buildOffice } from './office.js';
import { createPalette } from './palette.js';
import { buildPowderRoom } from './powderRoom.js';
import { buildStairs } from './stairs.js';
import { buildStructure } from './structure.js';
import { createWallBuilder } from './walls.js';

const ROOMS = [
  buildStructure,
  buildStairs,
  buildHall,
  buildKitchen,
  buildLiving,
  buildLaundry,
  buildOffice,
  buildPowderRoom,
  buildGarden,
];

/** Builds Piso -1 into `scene` and returns the points other parts connect to. */
export function buildLower(scene, services) {
  const { finishes, lamps, furnishingMaterials, addLabel, flight, stools, officeModel, loadTexture } = services;
  const floorLight = new FloorLight();
  lamps.onChange((evening) => floorLight.setEvening(evening));
  const palette = createPalette({ ...services, floorLight });
  const kit = new FloorKit(scene, {
    solid: palette.wallMat,
    glass: palette.glass,
    edge: palette.stone,
    slabDepth: 0.1,
  });
  const floor = {
    ...palette,
    ...kit,
    ...createFurnishings(scene, furnishingMaterials, lamps),
    flight,
    stools,
    officeModel,
    loadTexture,
    floorLight,
    wallFootprints: floorLight.wallFootprints,
    finish: finishes.finish,
    reflectiveFinishes: finishes.reflective,
    lampLights: lamps.lights,
    label: (...args) => addLabel(scene, ...args),
  };
  Object.assign(floor, createWallBuilder(floor), createCabinetry(floor), createDecor(floor));
  for (const build of ROOMS) build(floor);
  return { x: (stairLeft - 3) / 2, z: stairTop, width: 1.2, laundryDoor: [-1.76, -2.76 + 0.54 + 0.85 / 2] };
}
