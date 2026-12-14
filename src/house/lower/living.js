import * as T from 'three';

/** Dining set, sofa, shelving, television and fireplace. */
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
  contact(2.56, 0.022, 7.66, 3.4, 1.22);
  contact(3.6, 0.022, 8.36, 1.14, 1.14);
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
  // Round the cushion edges using a fillet in model metres.
  const upholstery = mat(0xb9c0af, { roughness: 0.99 });
  function cushion(x, y, z, w, h, d, r, finish, tilt = 0) {
    const geo = new T.BoxGeometry(w, h, d, 12, 8, 10),
      pos = geo.attributes.position,
      norm = geo.attributes.normal;
    const half = [w / 2 - r, h / 2 - r, d / 2 - r],
      v = new T.Vector3(),
      core = new T.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      core.set(
        T.MathUtils.clamp(v.x, -half[0], half[0]),
        T.MathUtils.clamp(v.y, -half[1], half[1]),
        T.MathUtils.clamp(v.z, -half[2], half[2]),
      );
      v.sub(core).normalize();
      norm.setXYZ(i, v.x, v.y, v.z);
      core.addScaledVector(v, r);
      pos.setXYZ(i, core.x, core.y, core.z);
    }
    const o = mesh(geo, finish, x, y, z);
    o.rotation.x = tilt;
    return o;
  }
  for (const x of [1.57, 2.26, 2.95, 3.64]) {
    cushion(x, 0.47, 7.66, 0.68, 0.12, 0.65, 0.045, upholstery);
    cushion(x, 0.67, 7.36, 0.68, 0.42, 0.16, 0.065, upholstery, -0.12);
  }
  cushion(3.6, 0.47, 8.35, 0.86, 0.12, 0.77, 0.045, upholstery);
  for (const [x, angle, color] of [
    [1.5, -0.22, 0xc3a08a],
    [3.58, 0.22, 0xe3dac8],
  ]) {
    const pillow = cushion(x, 0.69, 7.52, 0.38, 0.38, 0.155, 0.066, mat(color), -0.19);
    pillow.rotation.z = angle;
  }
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
  lamp(2.7, 1.94, 5.3);
  cylinder(2.7, 2.41, 5.3, 0.006, 0.006, 0.66, dark);
  lamp(1.0, 1.47, 8.27);
  cylinder(1, 0.69, 8.27, 0.014, 0.014, 1.38, gold);
  cylinder(1, 0.025, 8.27, 0.15, 0.16, 0.05, dark);

  // Tapered oak legs and a curved, upholstered back at each dining place.
  const oatmealSeat = mat(0xd7c8b3, { roughness: 0.96 });
  finish('cloth', oatmealSeat, upholstery, rug);
  function chair(x, z, ang) {
    const covering = z > 0 ? oatmealSeat : sage;
    const seat = sphere(x, 0.457, z, 0.236, 0.046, 0.221, covering);
    seat.rotation.y = ang;
    const c = Math.cos(ang),
      s = Math.sin(ang);
    for (const side of [-1, 1])
      for (const end of [-1, 1]) {
        const u = side * 0.16,
          v = end * 0.15,
          rear = end === 1;
        box(x + u * c + v * s, rear ? 0.345 : 0.224, z - u * s + v * c, 0.033, rear ? 0.67 : 0.43, 0.036, oak, ang);
      }
    const back = sphere(x + 0.18 * s, 0.7, z + 0.18 * c, 0.231, 0.142, 0.043, covering);
    back.rotation.order = 'YXZ';
    back.rotation.y = ang;
    back.rotation.x = 0.12;
  }
  for (const x of [1.92, 2.7, 3.48]) {
    chair(x, 4.52, Math.PI);
    chair(x, 6.08, 0);
  }
  chair(1.3, 5.3, -Math.PI / 2);
  chair(4.1, 5.3, Math.PI / 2);
  box(2.55, 0.008, 8.52, 3.0, 0.016, 2.23, rug);
  box(2.6, 0.26, 7.63, 2.9, 0.38, 0.84, sage);
  box(2.6, 0.57, 7.27, 2.9, 0.46, 0.18, sage);
  box(3.6, 0.26, 8.38, 0.9, 0.38, 0.88, sage);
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
