import { cosyGreyTexture, surfaceTexture } from '../../materials/textures.js';
import { standardFactory } from '../../materials/standard.js';

/** Materials of Piso 0. */
export function createPalette({ finishes, lamps, floorOak, fabric }) {
  const mat = standardFactory(0.85);
  const palette = {
    mat,
    wood: floorOak,
    plaster: mat(0xf6f4ee),
    oak: mat(0xb38a63),
    frame: mat(0x44524f),
    white: mat(0xfcf8ed),
    stone: mat(0x9b9a90),
    glass: mat(0xadd9df, { transparent: true, opacity: 0.24, depthWrite: false }),
    tile: mat(0xffffff, { map: surfaceTexture('tile') }),
    concrete: mat(0xffffff, { map: surfaceTexture('concrete') }),
    grey: mat(0xffffff, { map: cosyGreyTexture() }),
    doorWhite: mat(0xffffff),
    oatmeal: mat(0xe7dac3),
    terracotta: mat(0xb77e61),
    moss: mat(0x657953),
    sage: mat(0x90a380),
    brass: mat(0xb3935e, { metalness: 0.72, roughness: 0.33 }),
    mirror: mat(0xbacac6, { metalness: 0.42, roughness: 0.21 }),
    opal: mat(0xffefcc, { emissive: 0xffc984, emissiveIntensity: 0.27 }),
    gold: mat(0xd8aa60, { metalness: 0.76, roughness: 0.28 }),
  };
  finishes.finish('planks', palette.wood);
  finishes.finish('joinery', palette.oak);
  finishes.finish('plaster', palette.plaster);
  finishes.finish('cloth', fabric);
  finishes.finish('lacquer', palette.doorWhite);
  finishes.reflective.push(palette.brass, palette.mirror, palette.gold, palette.glass);
  lamps.glows.push(palette.opal);
  return palette;
}
