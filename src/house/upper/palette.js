import { cosyGreyTexture, surfaceTexture } from '../../materials/textures.js';
import { standardFactory } from '../../materials/standard.js';

/** Materials of Piso 0. */
export function createPalette({ finishes, lamps, floorOak, fabric, calacatta, concrete }) {
  const mat = standardFactory(0.85);
  const palette = {
    mat,
    wood: floorOak,
    calacatta,
    plaster: mat(0xf6f4ee),
    oak: mat(0xb38a63),
    frame: mat(0x44524f),
    ceramic: mat(0xfffcf6, { roughness: 0.2 }),
    lacquer: mat(0xfaf9f5, { roughness: 0.42 }),
    reveal: mat(0xb7a990),
    slate: mat(0xf4f3ef, { roughness: 0.75, bumpMap: concrete.bumpMap, bumpScale: 0.004 }),
    steel: mat(0xc5c8c6, { metalness: 0.78, roughness: 0.31 }),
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
  finishes.finish('joinery', palette.oak);
  finishes.finish('plaster', palette.plaster);
  finishes.finish('cloth', fabric);
  finishes.finish('lacquer', palette.doorWhite);
  finishes.reflective.push(
    palette.calacatta,
    palette.ceramic,
    palette.lacquer,
    palette.steel,
    palette.wood,
    palette.brass,
    palette.mirror,
    palette.gold,
    palette.glass,
  );
  lamps.glows.push(palette.opal);
  return palette;
}
