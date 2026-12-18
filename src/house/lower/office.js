import * as T from 'three';
import { addBakedModel } from '../shared/bakedModel.js';

// Both screens' glass, as tools/make_office.py builds it: x0, x1, y0, y1.
const GLASS = [2.251, 3.449, 1.005, 1.353];

/**
 * Office: Secretlab-style desk and chair, two monitors and the styled
 * bookcases. These are modelled in Blender by tools/make_office.py with baked
 * soft shadows.
 */
export function buildOffice(floor) {
  const { officeModel, loadTexture, windowFill, contact, barrier, scene, lampLights } = floor;
  function texture(name, perMetre = 1) {
    const map = loadTexture('assets/textures/office-' + name + '.jpg');
    if (name.endsWith('-color')) map.encoding = T.sRGBEncoding;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(perMetre, perMetre);
    map.anisotropy = 4;
    return map;
  }
  // The glass faces the room, so its world-space UVs are (x, y) in metres.
  const [x0, x1, y0, y1] = GLASS,
    wallpaper = texture('screen-color');
  wallpaper.repeat.set(1 / (x1 - x0), 1 / (y1 - y0));
  wallpaper.offset.set(-x0 / (x1 - x0), -y0 / (y1 - y0));
  addBakedModel(officeModel, 'Office', floor, {
    extras: {
      'Glass display': { map: wallpaper, emissiveMap: wallpaper, emissive: 0xffffff, emissiveIntensity: 0.55 },
      'Woven ash upholstery': {
        map: texture('fabric-color', 8),
        bumpMap: texture('fabric-bump', 8),
        bumpScale: 0.00028,
      },
      'Lamp glow': { emissive: 0xffe2b8, emissiveIntensity: 0.9 },
    },
    // The backs sit deep between the shelves, which darkens their bake too much.
    occlusion: { 'Bookcase back': 0.55 },
    finishes: { 'White melamine': 'lacquer', 'Desk mat': 'cloth' },
    glossy: ['Glass display', 'Brushed bronze', 'Ceramic white', 'Pot ceramic', 'Monitor black'],
  });
  contact(2.85, 0.009, -2.2, 1.9, 1.0); // Desk
  contact(2.85, 0.011, -1.53, 0.9, 0.9); // Chair
  contact(0.96, 0.009, -1.45, 0.62, 2.0); // Bookcases
  windowFill(5.08, -1.32, 0.83, 2.1, Math.PI / 2);
  const deskLight = new T.PointLight(0xffcb92, 0, 1.1, 2);
  deskLight.position.set(3.52, 0.93, -2.28);
  scene.add(deskLight);
  lampLights.push(deskLight);
  for (const center of [-1.85, -1.05]) barrier(0.957, center, 0.28, 0.8, 0);
}
