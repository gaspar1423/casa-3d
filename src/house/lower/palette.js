import { brushedSteelTexture, pattern, pavingTexture, stoneTextures } from '../../materials/textures.js';
import { standardFactory } from '../../materials/standard.js';

/** Materials of Piso -1 and the garden. */
export function createPalette({ finishes, floorOak, floorLight }) {
  const mat = standardFactory(0.78);
  const { granite, cosyBege } = stoneTextures();
  const palette = {
    mat,
    planks: floorOak.clone(),
    wallMat: mat(0xf6f4ee),
    oak: mat(0xc09b72),
    ivory: mat(0xfaf9f5, { roughness: 0.39 }),
    dark: mat(0x37413e),
    steel: mat(0xc5c8c6, { metalness: 0.78, roughness: 0.31 }),
    stone: mat(0xb1afa2),
    gold: mat(0xcba65d, { metalness: 0.74, roughness: 0.27 }),
    glass: mat(0xb7dada, { transparent: true, opacity: 0.25, depthWrite: false }),
    granite: mat(0xffffff, { roughness: 0.1, map: granite }),
    // Kitchen: warm cream matt fronts, the dark reveal seen between them, brushed steel.
    cream: mat(0xebdec7, { roughness: 0.62 }),
    reveal: mat(0x6d6457),
    brushed: mat(0xd0d1cf, { metalness: 0.82, roughness: 0.42, roughnessMap: brushedSteelTexture() }),
    sage: mat(0x889d8b),
    screen: mat(0x293936),
    porcelain: mat(0xd4c4ad, { roughness: 0.37 }),
    pages: mat(0xe7ddc8),
    tile: mat(0xffffff, { map: pattern(false) }),
    cosyBege: mat(0xffffff, { map: cosyBege, roughness: 0.84 }),
    pavers: mat(0xffffff, { map: pavingTexture() }),
    capFinish: mat(0xdacdb9),
    skirting: mat(0xe4ddcf),
  };
  floorLight.applyTo(palette.planks);
  finishes.finish('joinery', palette.oak);
  finishes.finish('plaster', palette.wallMat);
  finishes.finish('lacquer', palette.ivory);
  finishes.finish('matte', palette.cream);
  finishes.finish('stone', palette.granite);
  finishes.reflective.push(palette.planks, palette.ivory, palette.granite, palette.steel, palette.brushed, palette.gold, palette.glass);
  return palette;
}
