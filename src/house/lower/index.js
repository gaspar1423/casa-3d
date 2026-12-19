import { FloorKit } from '../shared/FloorKit.js';
import { createFurnishings } from '../shared/Furnishings.js';
import { Overhead } from '../shared/Overhead.js';
import { buildCeiling } from './ceiling.js';
import { createCabinetry } from './cabinetry.js';
import { FloorLight } from './FloorLight.js';
import { buildGarden } from './garden.js';
import { buildHall } from './hall.js';
import { buildKitchen } from './kitchen.js';
import { buildLaundry } from './laundry.js';
import { stairLeft, stairTop } from './layout.js';
import { buildLiving } from './living.js';
import { buildOffice } from './office.js';
import { buildSeating } from './seating.js';
import { buildSofa } from './sofa.js';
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
  buildSofa,
  buildSeating,
  buildLaundry,
  buildOffice,
  buildPowderRoom,
  buildGarden,
];

/** Builds Piso -1 into `scene` and returns the points other parts connect to. */
export function buildLower(scene, services) {
  const {
    finishes,
    lamps,
    furnishingMaterials,
    overheadMaterials,
    addLabel,
    flight,
    stools,
    officeModel,
    kitchenModel,
    livingModel,
    powderRoomModel,
    laundryModel,
    hallModel,
    gardenModel,
    loadTexture,
    upholstery,
  } = services;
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
    kitchenModel,
    livingModel,
    powderRoomModel,
    laundryModel,
    hallModel,
    gardenModel,
    loadTexture,
    upholstery,
    floorLight,
    wallFootprints: floorLight.wallFootprints,
    finish: finishes.finish,
    reflectiveFinishes: finishes.reflective,
    lampLights: lamps.lights,
    label: (...args) => addLabel(scene, ...args),
  };
  Object.assign(floor, createWallBuilder(floor), createCabinetry(floor));
  for (const build of ROOMS) build(floor);
  const overhead = new Overhead(scene, overheadMaterials, lamps);
  buildCeiling(overhead);
  return {
    overhead,
    x: (stairLeft - 3) / 2,
    z: stairTop,
    width: 1.2,
    laundryDoor: [-1.76, -2.76 + 0.54 + 0.85 / 2],
  };
}
