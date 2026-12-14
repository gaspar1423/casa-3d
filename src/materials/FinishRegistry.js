import * as T from 'three';
/** Procedural colour and relief maps for one kind of finish. */
function createDetailMaps(kind) {
  const wood = kind === 'planks' || kind === 'joinery',
    size = wood ? 512 : 128;
  const pixels = new Uint8Array(size * size * 4),
    relief = new Uint8Array(size * size * 4);
  const tau = Math.PI * 2;
  let seed = 217;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = 4 * (y * size + x),
        u = x / size,
        v = y / size;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 4294967296 - 0.5;
      let tone = 250,
        height = 128,
        rough = 220;
      if (wood) {
        const row = Math.floor(v * 8),
          local = v * 8 - row,
          phase = tau * (u + row * 0.137);
        const grain = Math.sin(tau * (local * 6 + 0.43 * Math.sin(phase) + 0.17 * Math.sin(2 * phase + row)));
        const pores = Math.pow(0.5 + 0.5 * grain, 7);
        const seam = kind === 'planks' && (y % 64 === 0 || x === (row * 193 + 69) % size);
        tone = 245 - 20 * pores + noise * 5;
        height = 145 - 48 * pores + noise * 14;
        rough = 210 + 22 * pores;
        if (kind === 'planks') {
          const base = 10 * Math.sin(row * 7.1) - (seam ? 27 : 0);
          pixels[i] = tone - 19 + base;
          pixels[i + 1] = tone - 42 + base;
          pixels[i + 2] = tone - 71 + base;
          if (seam) height = 55;
        }
      } else if (kind === 'cloth') {
        const warp = Math.cos((tau * x) / 8),
          weft = Math.cos((tau * y) / 8);
        const top = ((x >> 2) + (y >> 2)) % 2 === 0 ? warp : weft;
        height = 125 + 33 * top + noise * 12;
        tone = 240 + 9 * top + noise * 8;
        rough = 245;
      } else {
        height = 128 + noise * (kind === 'lacquer' ? 14 : 62);
        rough = (kind === 'stone' ? 185 : 215) + noise * (kind === 'lacquer' ? 12 : 45);
      }
      if (kind !== 'planks') pixels[i] = pixels[i + 1] = pixels[i + 2] = tone;
      pixels[i + 3] = 255;
      relief[i] = height;
      relief[i + 1] = rough;
      relief[i + 2] = height;
      relief[i + 3] = 255;
    }
  function make(data, color) {
    const t = new T.DataTexture(data, size, size, T.RGBAFormat);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.magFilter = T.LinearFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    if (color) t.encoding = T.sRGBEncoding;
    if (kind === 'planks') t.repeat.set(0.5, 0.5);
    else if (kind === 'cloth') t.repeat.set(3, 3);
    t.needsUpdate = true;
    return t;
  }
  return { detail: make(relief, false), color: wood || kind === 'cloth' ? make(pixels, true) : null };
}
/** Roughness and bump depth of each finish in realistic mode. */
const FINISHES = {
  planks: [0.73, 0.0024],
  joinery: [0.69, 0.0014],
  cloth: [0.99, 0.0014],
  plaster: [0.96, 0.0008],
  lacquer: [0.36, 0.00015],
  stone: [0.34, 0.00055],
};

/** Knows which materials share a finish and which ones reflect the room. */
export class FinishRegistry {
  #groups = new Map();
  #originals = new Map();
  #maps = new Map();
  reflective = [];
  constructor() {
    this.finish = this.finish.bind(this);
  }
  finish(kind, ...materials) {
    for (const material of materials) this.#groups.set(material, kind);
  }
  #detail(kind) {
    if (!this.#maps.has(kind)) this.#maps.set(kind, createDetailMaps(kind));
    return this.#maps.get(kind);
  }
  setRealistic(realistic) {
    for (const [m, kind] of this.#groups) {
      if (realistic) {
        if (!this.#originals.has(m))
          this.#originals.set(m, {
            map: m.map,
            bumpMap: m.bumpMap,
            roughnessMap: m.roughnessMap,
            bumpScale: m.bumpScale,
            roughness: m.roughness,
          });
        const maps = this.#detail(kind),
          [roughness, bumpScale] = FINISHES[kind];
        if (maps.color && (kind !== 'cloth' || !this.#originals.get(m).map)) m.map = maps.color;
        m.bumpMap = m.roughnessMap = maps.detail;
        m.bumpScale = bumpScale;
        m.roughness = roughness;
      } else if (this.#originals.has(m)) Object.assign(m, this.#originals.get(m));
      else continue;
      m.needsUpdate = true;
    }
  }
  setEnvironment(texture) {
    for (const material of this.reflective) {
      material.envMap = texture;
      material.envMapIntensity = 0.66;
    }
  }
  setEvening(evening) {
    for (const material of this.reflective) material.envMapIntensity = evening ? 0.16 : 0.66;
  }
}
