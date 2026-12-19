import * as T from 'three';
import { FinishRegistry } from '../materials/FinishRegistry.js';
import { createCalacatta, createConcrete, createOakVinyl, createUpholstery } from '../materials/surfaces.js';
import { LampCircuit } from '../scene/LampCircuit.js';
import { batchBoxes } from '../scene/batchBoxes.js';
import { rise } from './constants.js';
import { buildExterior, buildRoof } from './exterior.js';
import { buildLower } from './lower/index.js';
import { createFurnishingMaterials } from './shared/Furnishings.js';
import { createOverheadMaterials } from './shared/Overhead.js';
import { buildUpper } from './upper/index.js';
import { toPiso1 } from './upper/layout.js';

/** Assembles both storeys, the stairs between them and the surroundings. */
export function createHouse({
  officeModel,
  kitchenModel,
  livingModel,
  powderRoomModel,
  laundryModel,
  hallModel,
  gardenModel,
  loadTexture,
}) {
  const root = new T.Scene(),
    upper = new T.Group(),
    lower = new T.Group(),
    flight = new T.Group();
  root.add(lower, upper, flight);
  const finishes = new FinishRegistry(),
    lamps = new LampCircuit(),
    labels = [],
    stools = [];
  const services = {
    finishes,
    lamps,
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
    furnishingMaterials: createFurnishingMaterials(),
    overheadMaterials: createOverheadMaterials(),
    floorOak: createOakVinyl(loadTexture),
    upholstery: createUpholstery(loadTexture),
    concrete: createConcrete(loadTexture),
    calacatta: createCalacatta(loadTexture),
    addLabel: (group, name, area, x, z, estimate = false) => labels.push({ group, name, area, x, z, estimate }),
  };

  const bottom = buildLower(lower, services),
    top = buildUpper(upper, services);
  if (Math.abs(top.width - bottom.width) > 1e-8) throw Error('Stairwell width mismatch');
  upper.position.set(bottom.x - top.x, rise, bottom.z - top.z);
  // The rear walls of both floors are aligned through this same offset.
  if (Math.hypot(upper.position.x - toPiso1[0], upper.position.z - toPiso1[1]) > 1e-9)
    throw Error('Floor offset mismatch');
  const exteriorStair = buildExterior({ root, upper, lower, top, bottom, concrete: services.concrete });
  buildRoof({ root, upper });

  // Instanced boxes have no usable bounds in three r128, so measure before batching.
  const bounds = { upper: new T.Box3().setFromObject(upper), lower: new T.Box3().setFromObject(lower) };
  batchBoxes(lower);
  batchBoxes(upper);
  lamps.setEvening(false);
  return { root, upper, lower, flight, finishes, lamps, labels, stools, bounds, top, bottom, exteriorStair };
}
