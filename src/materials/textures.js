import * as T from 'three';

/** Warm vinyl planks; the pattern spans two metres of floor. */
export function oakFloor() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  let seed = 7153;
  const rand = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let row = 0; row < 8; row++) {
    const y = row * 64,
      seam = Math.floor(rand() * 512);
    for (const [a, b] of [
      [0, seam],
      [seam, 512],
    ]) {
      const n = Math.floor(rand() * 10);
      g.fillStyle = 'rgb(' + [211 + n, 185 + n, 151 + n].join(',') + ')';
      g.fillRect(a, y, b - a, 64);
      for (let i = 0; i < 82; i++) {
        const h = y + 2 + rand() * 58,
          phase = rand() * 6,
          amp = 0.25 + rand() * 1.45;
        g.strokeStyle = i % 3 ? 'rgba(110,73,40,.085)' : 'rgba(255,245,222,.24)';
        g.lineWidth = 0.4 + rand();
        g.beginPath();
        for (let x = a; x <= b; x += 4) {
          const v = h + amp * Math.sin((x - a) / 46 + phase);
          if (x === a) g.moveTo(x, v);
          else g.lineTo(x, v);
        }
        g.stroke();
      }
    }
    g.fillStyle = 'rgba(112,82,51,.33)';
    g.fillRect(0, y, 512, 1.4);
    g.fillRect(seam, y, 1.2, 64);
  }
  const map = new T.CanvasTexture(c);
  map.encoding = T.sRGBEncoding;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(0.5, 0.5);
  map.anisotropy = 4;
  return map;
}
/** Two-colour weave that filters down to warm linen at a distance. */
export function linenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#efe9dd';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4)
    for (let x = 0; x < 128; x += 4) {
      const over = ((x + y) / 4) % 2 === 0;
      ctx.fillStyle = over ? '#e1d8c8' : '#faf5eb';
      ctx.fillRect(x, y, over ? 2 : 4, over ? 4 : 2);
    }
  const map = new T.CanvasTexture(canvas);
  map.encoding = T.sRGBEncoding;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(3, 14);
  map.anisotropy = 4;
  return map;
}
/** Soft rounded shadow placed under furniture. */
export function contactShadowTexture() {
  const contactCanvas = document.createElement('canvas');
  contactCanvas.width = contactCanvas.height = 64;
  const contactCtx = contactCanvas.getContext('2d');
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 64; x++) {
      const u = Math.abs((x + 0.5) / 32 - 1),
        v = Math.abs((y + 0.5) / 32 - 1);
      const edge = Math.pow(Math.pow(u, 4) + Math.pow(v, 4), 0.25);
      contactCtx.fillStyle = 'rgba(57,42,30,' + 0.22 * Math.pow(Math.max(0, 1 - edge * edge), 1.6) + ')';
      contactCtx.fillRect(x, y, 1, 1);
    }
  const contactMap = new T.CanvasTexture(contactCanvas);
  contactMap.encoding = T.sRGBEncoding;
  return contactMap;
}
/** Light falling from a window sill onto the floor. */
export function windowSpillTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  for (let y = 0; y < 64; y++)
    for (let i = 0; i < 64; i++) {
      const across = Math.sin((Math.PI * (i + 0.5)) / 64),
        depth = (y + 0.5) / 64;
      ctx.fillStyle = 'rgba(255,224,166,' + 0.24 * across * across * depth * depth + ')';
      ctx.fillRect(i, y, 1, 1);
    }
  const map = new T.CanvasTexture(c);
  map.encoding = T.sRGBEncoding;
  return map;
}
/** Plain, tiled or boarded surface used on Piso 0. */
export function surfaceTexture(kind) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = kind === 'wood' ? '#d7ba96' : kind === 'tile' ? '#ccc8bc' : '#b7b5ab';
  g.fillRect(0, 0, 256, 256);
  if (kind === 'wood') {
    for (let i = 0; i < 10; i++) {
      const y = i * 25.6;
      g.fillStyle = ['#dec3a1', '#d9bc98', '#e2c7a5'][i % 3];
      g.fillRect(0, y, 256, 25.6);
      g.strokeStyle = '#bda688';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(256, y);
      const x = (i * 89) % 256;
      g.moveTo(x, y);
      g.lineTo(x, y + 25.6);
      g.stroke();
    }
  } else {
    g.strokeStyle = kind === 'tile' ? '#aca99e' : '#a6a599';
    g.lineWidth = 1.2;
    for (let i = 0; i < 256; i += 64) {
      g.strokeRect(i, 0, 64, 256);
      g.strokeRect(0, i, 256, 64);
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(0.5, 0.5);
  tex.encoding = T.sRGBEncoding;
  tex.anisotropy = 4;
  return tex;
}
/** COSY GREY garage tiles, four 600 mm tiles per repeat. */
export function cosyGreyTexture() {
  const map = surfaceTexture('concrete');
  map.repeat.set(1 / 2.4, 1 / 2.4);
  const ctxGrey = map.image.getContext('2d');
  ctxGrey.fillStyle = '#c2c1bf';
  ctxGrey.fillRect(0, 0, 256, 256);
  for (let n = 0; n < 5500; n++) {
    ctxGrey.fillStyle = n % 2 ? 'rgba(75,73,71,.038)' : 'rgba(255,255,255,.056)';
    ctxGrey.fillRect((n * 127.119) % 256, (n * n * 31.41) % 256, 2, 2);
  }
  ctxGrey.fillStyle = '#989794';
  for (let n = 0; n < 256; n += 64) {
    ctxGrey.fillRect(n, 0, 0.42, 256);
    ctxGrey.fillRect(0, n, 256, 0.42);
  }
  return map;
}
/** Beige joint pattern used in the storage room. */
export function pattern(wood) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = wood ? '#dec5a5' : '#dbd3c0';
  g.fillRect(0, 0, 256, 256);
  g.lineWidth = 1;
  g.strokeStyle = wood ? '#bda68c' : '#b6ad9d';
  for (let i = 0; i < (wood ? 8 : 4); i++) {
    const y = i * (wood ? 32 : 64);
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(256, y);
    const x = wood ? (89 * i) % 256 : y;
    g.moveTo(x, wood ? y : 0);
    g.lineTo(x, wood ? y + 32 : 256);
    g.stroke();
  }
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(0.55, 0.55);
  tex.encoding = T.sRGBEncoding;
  return tex;
}
/** Preto Angola worktop and COSY BEGE tile share one random sequence. */
export function stoneTextures() {
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = stoneCanvas.height = 256;
  const stoneCtx = stoneCanvas.getContext('2d');
  stoneCtx.fillStyle = '#302f2e';
  stoneCtx.fillRect(0, 0, 256, 256);
  let stoneSeed = 1729;
  function sampleStone() {
    stoneSeed = (1664525 * stoneSeed + 1013904223) >>> 0;
    return stoneSeed / 4294967296;
  }
  for (let n = 0; n < 15000; n++) {
    const value = 25 + Math.floor(sampleStone() * 45);
    stoneCtx.fillStyle = 'rgb(' + [value + 2, value + 1, value].join(',') + ')';
    stoneCtx.fillRect(sampleStone() * 256, sampleStone() * 256, 0.5 + sampleStone() * 2, 0.5 + sampleStone());
  }
  const granite = new T.CanvasTexture(stoneCanvas);
  granite.encoding = T.sRGBEncoding;
  granite.wrapS = granite.wrapT = T.RepeatWrapping;
  granite.repeat.set(3, 1);
  granite.anisotropy = 4;
  const cosy = document.createElement('canvas');
  cosy.width = cosy.height = 256;
  const cg = cosy.getContext('2d');
  cg.fillStyle = '#dfcbb6';
  cg.fillRect(0, 0, 256, 256);
  for (const size of [32, 8, 2, 1])
    for (let i = 0; i < 65536 / (size * size); i++) {
      cg.fillStyle = i % 2 ? 'rgba(130,92,62,.036)' : 'rgba(255,255,255,.056)';
      cg.fillRect(256 * sampleStone(), 256 * sampleStone(), size, size);
    }
  cg.fillStyle = '#baaa9a';
  cg.fillRect(0, 0, 256, 1);
  cg.fillRect(0, 0, 1, 256);
  const cosyMap = new T.CanvasTexture(cosy);
  cosyMap.encoding = T.sRGBEncoding;
  cosyMap.wrapS = cosyMap.wrapT = T.RepeatWrapping;
  cosyMap.repeat.set(1 / 0.6, 1 / 0.6);
  cosyMap.offset.set(0.2 / 0.6, 0.05 / 0.6);
  return { granite, cosyBege: cosyMap };
}
/** Terrace pavers. */
export function pavingTexture() {
  const pavingCanvas = document.createElement('canvas');
  pavingCanvas.width = pavingCanvas.height = 128;
  const pc = pavingCanvas.getContext('2d');
  pc.fillStyle = '#cec5b3';
  pc.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 4; i++) {
    pc.fillStyle = ['#d7cdbb', '#dbd2c2', '#d5ccba', '#d9cebb'][i];
    pc.fillRect((i % 2) * 64 + 1, (i >> 1) * 64 + 1, 63, 63);
  }
  const pavingMap = new T.CanvasTexture(pavingCanvas);
  pavingMap.wrapS = pavingMap.wrapT = T.RepeatWrapping;
  pavingMap.repeat.set(1 / 1.2, 1 / 1.2);
  pavingMap.encoding = T.sRGBEncoding;
  pavingMap.anisotropy = 4;
  return pavingMap;
}
/** Woven living-room rug. */
export function rugTexture() {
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
  return weave;
}
