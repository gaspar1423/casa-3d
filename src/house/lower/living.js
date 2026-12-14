import * as T from 'three';

/** Dining table, rug, shelving, television and fireplace. */
export function buildLiving({
  box,
  oak,
  contact,
  pottery,
  porcelain,
  mat,
  sphere,
  cylinder,
  sage,
  pages,
  mesh,
  curtains,
  windowFill,
  lamp,
  dark,
  gold,
  finish,
  cabinet,
  screen,
}) {
  function table(x, z, w, d, h) {
    box(x, h - 0.035, z, w, 0.07, d, oak);
    for (const i of [-1, 1])
      for (const j of [-1, 1]) box(x + i * (w / 2 - 0.09), h / 2, z + j * (d / 2 - 0.09), 0.066, h - 0.06, 0.066, oak);
  }
  table(2.7, 5.3, 2.25, 1.04, 0.75);
  contact(2.7, 0.009, 5.3, 2.7, 1.47);
  contact(2.78, 0.009, 2.46, 2.93, 1.3);
  contact(2.23, 0.022, 8.79, 1.08, 0.76);
  pottery(
    2.72,
    0.752,
    5.32,
    [
      [0, 0],
      [0.09, 0],
      [0.16, 0.032],
      [0.21, 0.088],
      [0.204, 0.094],
      [0.15, 0.046],
      [0.08, 0.011],
      [0, 0.011],
    ],
    porcelain,
  );
  const apple = mat(0xa74732),
    pear = mat(0xa7ad64),
    orange = mat(0xd89547);
  for (const [dx, dz, r, m] of [
    [-0.063, 0, 0.053, apple],
    [0.047, -0.064, 0.048, orange],
    [0.058, 0.054, 0.052, pear],
    [-0.012, 0.075, 0.043, apple],
  ]) {
    sphere(2.72 + dx, 0.827, 5.32 + dz, r, r * 0.98, r, m);
    cylinder(2.72 + dx, 0.827 + r, 5.32 + dz, 0.002, 0.003, 0.013, oak);
  }
  pottery(
    2.27,
    0.75,
    5.24,
    [
      [0, 0],
      [0.046, 0],
      [0.072, 0.065],
      [0.063, 0.14],
      [0.028, 0.18],
      [0.026, 0.215],
      [0.02, 0.215],
      [0.019, 0.18],
    ],
    porcelain,
  );
  for (let i = 0; i < 4; i++) {
    const x = 2.27 + 0.009 * i,
      z = 5.24 + (i - 1) * 0.009;
    const stem = cylinder(x, 1.08, z, 0.002, 0.002, 0.26 + i * 0.022, sage);
    stem.rotation.z = (i - 1.5) * 0.08;
    const leaf = sphere(x + (1.5 - i) * 0.008, 1.15 + i * 0.013, z, 0.022, 0.043, 0.009, sage);
    leaf.rotation.z = (i - 1) * 0.38;
  }
  function book(x, y, z, w, d, h, cover, angle) {
    box(x, y + h / 2, z, w - 0.006, h - 0.006, d - 0.005, pages, angle);
    for (const level of [y + 0.002, y + h - 0.002]) box(x, level, z, w, 0.004, d, cover, angle);
  }
  book(2.12, 0.331, 8.81, 0.25, 0.18, 0.035, sage, 0.09);
  book(2.13, 0.366, 8.81, 0.21, 0.16, 0.024, porcelain, -0.11);
  for (let i = 0; i < 9; i++)
    box(-0.99 + 0.053 * i, 0.95, 9.62, 0.043, 0.31 + (i % 3) * 0.024, 0.19, [sage, oak, porcelain][i % 3]);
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
  table(2.23, 8.79, 0.91, 0.58, 0.33);
  cabinet(2.62, 10.05, 2.85, 0.38, 0.4, oak);
  box(2.62, 1.12, 10.24, 1.22, 0.69, 0.043, screen);
  for (const y of [0.35, 0.77, 1.19, 1.61, 2.03]) {
    box(-1.5, y, 8.1, 0.28, 0.035, 2.93, oak);
    box(-0.78, y, 9.64, 1.43, 0.035, 0.28, oak);
  }
  cylinder(0.42, 1.96, 9.86, 0.086, 0.086, 1.57, dark);
  sphere(0.42, 1.05, 9.86, 0.34, 0.28, 0.34, dark);
}
