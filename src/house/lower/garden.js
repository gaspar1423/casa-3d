import * as T from 'three';
import { addBakedModel } from '../shared/bakedModel.js';
import { pool, rect } from '../constants.js';
import { stairLeft, stairTop } from './layout.js';
import { storeRightEnd } from '../rear.js';

/**
 * Barbecue, planting, lawn and pool. The pool shell and coping, the planting
 * bed and the barbecue are modelled in Blender by tools/make_pool.py with
 * baked soft shadows; the lawn, paving and water are drawn here.
 */
export function buildGarden(floor) {
  const { box, mat, slab, pavers, loadTexture, gardenModel } = floor;
  function texture(name, perMetre) {
    const map = loadTexture('assets/textures/garden-' + name + '.jpg');
    map.encoding = T.sRGBEncoding;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(perMetre, perMetre);
    map.anisotropy = 4;
    return map;
  }
  addBakedModel(gardenModel, 'Garden', floor, {
    extras: {
      'Pool tile': { map: texture('caustics', 1) },
      // Leaves are flat blades, seen from both sides.
      'Olive leaf': { side: T.DoubleSide },
      'Shrub leaf': { side: T.DoubleSide },
      'Lavender leaf': { side: T.DoubleSide },
    },
    finishes: { Travertine: 'stone', Render: 'plaster' },
    glossy: ['Steel', 'Cabinet black'],
  });
  const { x: px, z: pz, w: pw, d: pd } = pool;
  // Ground between the existing terrace and pool, with a paved crossing to the pool steps.
  const turf = mat(0xffffff, { map: texture('grass', 0.5), roughness: 1 }),
    lawnLeft = 8.1,
    lawnRight = px - 0.2;
  const pathStart = pz + 0.2,
    pathEnd = pathStart + 1.2;
  slab(rect(lawnLeft, 0, lawnRight - lawnLeft, pathStart), turf, -0.055);
  slab(rect(lawnLeft, pathEnd, lawnRight - lawnLeft, storeRightEnd + 0.11 - pathEnd), turf, -0.055);
  slab(rect(lawnLeft, pathStart, lawnRight - lawnLeft, pathEnd - pathStart), pavers, -0.025);
  const water = mat(0x0b97a6, { transparent: true, opacity: 0.62, roughness: 0.06, depthWrite: false });
  box(px + pw / 2, -0.105, pz + pd / 2, pw, 0.012, pd, water).castShadow = false;
  return { x: (stairLeft - 3) / 2, z: stairTop, width: 1.2, laundryDoor: [-1.76, -2.76 + 0.54 + 0.85 / 2] };
}
