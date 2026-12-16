import * as T from 'three';
import { addBakedModel } from '../shared/bakedModel.js';

/**
 * Living and dining room. The fireplace, media unit and television, corner
 * shelves, tables and their styling are modelled in Blender by
 * tools/make_living.py with baked soft shadows; the rug, curtains and floor
 * lamp are drawn here.
 */
export function buildLiving(floor) {
  const { box, oak, contact, mat, curtains, windowFill, lamp, dark, gold, finish, cylinder, livingModel } = floor;
  addBakedModel(livingModel, 'Living', floor, {
    extras: {
      Flame: { emissive: 0xff7a1a, emissiveIntensity: 0.75 },
      Ember: { emissive: 0xff4a0a, emissiveIntensity: 0.7 },
    },
    finishes: { Oak: 'joinery' },
    glossy: ['Screen', 'TV frame', 'Fireplace steel', 'Ceramic', 'Porcelain'],
  });
  contact(2.7, 0.009, 5.3, 2.7, 1.47);
  contact(2.78, 0.009, 2.46, 2.93, 1.3);
  contact(2.23, 0.022, 8.79, 1.08, 0.76);
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#d9cdb8';
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 4) {
    g.fillStyle = 'rgba(116,93,69,.28)';
    g.fillRect(i, 0, 1, 128);
    g.fillStyle = 'rgba(255,251,229,.68)';
    g.fillRect(0, i, 128, 2);
  }
  const weave = new T.CanvasTexture(c);
  weave.wrapS = weave.wrapT = T.RepeatWrapping;
  weave.repeat.set(14, 10);
  weave.encoding = T.sRGBEncoding;
  const rug = mat(0xffffff, { map: weave, roughness: 1 });
  for (const edge of [-1, 1])
    for (const inset of [0.052, 0.075]) box(2.55, 0.017, 8.52 + edge * (1.115 - inset), 2.93, 0.003, 0.009, oak);
  for (const z of [0, 3.75, 7.5]) {
    curtains(5.06, z);
    windowFill(5.24, z + 1.05, 2.1, 2.75, Math.PI / 2);
  }
  lamp(1.0, 1.47, 8.27);
  cylinder(1, 0.69, 8.27, 0.014, 0.014, 1.38, gold);
  cylinder(1, 0.025, 8.27, 0.15, 0.16, 0.05, dark);

  finish('cloth', rug);
  box(2.55, 0.008, 8.52, 3.0, 0.016, 2.23, rug);
}
