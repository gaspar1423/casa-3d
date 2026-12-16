import * as T from 'three';
import { addBakedModel } from '../shared/bakedModel.js';
import { createToilet } from '../shared/toilet.js';
import { wcEnd, wcStart } from './layout.js';

/**
 * Powder room of Piso -1. Basin and floor-standing WC share a centre line.
 * The vanity, basin, tap, soap dispenser and plant are modelled in Blender by
 * tools/make_powder_room.py with baked soft shadows.
 */
export function buildPowderRoom(floor) {
  const { mat, reflectiveFinishes, mirrorFace, steel, contact, box, barrier, scene, powderRoomModel } = floor;
  const x = -0.93,
    w = 1.2,
    d = 0.38,
    back = wcStart;
  const white = mat(0xfffcf6, { roughness: 0.22 }),
    reveal = mat(0xb7a990);
  reflectiveFinishes.push(white);
  createToilet({ ceramic: white, reveal, steel }).placeAt(scene, x, back);
  contact(x, 0.008, back + 0.29, 0.57, 0.79);
  addBakedModel(powderRoomModel, 'Powder room', floor, {
    finishes: { Oak: 'joinery', 'Vanity lacquer': 'lacquer' },
    glossy: ['Basin ceramic', 'Brushed brass', 'Pot ceramic'],
  });
  barrier(x, wcEnd - d / 2, w, d, 0);
  barrier(x, back + 0.31, 0.382, 0.62, 0);
  // Frameless mirror over the vanity, with a live reflection.
  box(-0.9, 1.5, wcEnd - 0.009, 1.5, 0.63, 0.018, steel);
  mirrorFace(-0.9, 1.5, wcEnd - 0.02, 1.5, 0.63, new T.MeshBasicMaterial({ color: 0xd9d8ce }), Math.PI);
}
