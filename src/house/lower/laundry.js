import * as T from 'three';

/** Laundry appliances, sink and shelf. */
export function buildLaundry({
  mat,
  reflectiveFinishes,
  box,
  dark,
  barrier,
  steel,
  mesh,
  cylinder,
  ivory,
  contact,
  stone,
  gold,
  oak,
  sphere,
  porcelain,
  sage,
}) {
  // Laundry, facing the appliance wall. Model units are metres.
  {
    const enamel = mat(0xfaf9f4, { roughness: 0.27 }),
      gasket = mat(0x252524),
      windowMat = mat(0x474440, { metalness: 0.32, roughness: 0.14 });
    const towel = mat(0xf5ebd8),
      basket = mat(0xb78a56),
      weave = mat(0x92663d);
    reflectiveFinishes.push(enamel, windowMat);
    for (const x of [-0.5, 0.12]) {
      box(x, 0.435, -2.337, 0.596, 0.83, 0.6, enamel);
      box(x, 0.02, -2.34, 0.565, 0.04, 0.55, dark);
      barrier(x, -2.34, 0.596, 0.6, 0);
      for (const [z, r, m] of [
        [-2.03, 0.236, steel],
        [-2.018, 0.226, gasket],
        [-2.005, 0.183, windowMat],
      ]) {
        const drum = mesh(new T.CylinderGeometry(r, r, 0.017, 64), m, x, 0.415, z);
        drum.rotation.x = Math.PI / 2;
      }
      const rim = mesh(new T.TorusGeometry(0.181, 0.008, 6, 56), steel, x, 0.415, -1.993);
      box(x + 0.155, 0.77, -2.031, 0.176, 0.065, 0.016, dark);
      cylinder(x - 0.015, 0.77, -2.02, 0.035, 0.035, 0.036, steel).rotation.x = Math.PI / 2;
      box(x - 0.183, 0.77, -2.03, 0.165, 0.052, 0.017, ivory);
      if (x > 0) for (let i = 0; i < 8; i++) box(x + 0.168, 0.053 + i * 0.011, -2.035, 0.13, 0.004, 0.006, steel);
      contact(x, 0.006, -2.33, 0.79, 0.78);
    }
    // Quoted freestanding cabinet and deep ceramic tub with ribbed draining ledge.
    const x = -1.12;
    barrier(x, -2.34, 0.6, 0.6, 0);
    box(x, 0.05, -2.35, 0.565, 0.1, 0.53, ivory);
    box(x, 0.452, -2.35, 0.576, 0.714, 0.55, enamel);
    box(x, 0.449, -2.062, 0.57, 0.694, 0.024, enamel);
    box(x, 0.805, -2.06, 0.56, 0.012, 0.018, stone);
    box(x, 0.72, -2.33, 0.52, 0.025, 0.52, enamel);
    for (const side of [-1, 1]) box(x + side * 0.276, 0.802, -2.34, 0.048, 0.186, 0.6, enamel);
    box(x, 0.802, -2.598, 0.505, 0.186, 0.084, enamel);
    box(x, 0.792, -2.061, 0.505, 0.166, 0.042, enamel);
    box(x, 0.798, -2.175, 0.505, 0.026, 0.186, enamel).rotation.x = -0.51;
    for (let i = -9; i <= 9; i++) box(x + i * 0.025, 0.815, -2.175, 0.009, 0.009, 0.165, enamel).rotation.x = -0.51;
    cylinder(x, 0.736, -2.39, 0.025, 0.025, 0.007, steel);
    cylinder(x, 1.005, -2.59, 0.015, 0.017, 0.23, gold);
    const tapArc = mesh(new T.TorusGeometry(0.09, 0.014, 8, 32, Math.PI), gold, x, 1.12, -2.5);
    tapArc.rotation.y = Math.PI / 2;
    cylinder(x, 1.09, -2.41, 0.016, 0.016, 0.065, gold);
    box(x + 0.035, 0.945, -2.59, 0.07, 0.015, 0.019, gold);
    // Continuous 30 mm oak worktop with 15 mm clearance over both machines.
    box(-0.185, 0.88, -2.318, 1.27, 0.03, 0.656, oak);
    // Shallow woven tray on the washer side of the counter.
    box(-0.5, 0.904, -2.29, 0.4, 0.018, 0.3, basket);
    for (const side of [-1, 1]) {
      box(-0.5 + side * 0.194, 0.952, -2.29, 0.012, 0.102, 0.3, basket);
      box(-0.5, 0.952, -2.29 + side * 0.144, 0.4, 0.102, 0.012, basket);
    }
    for (let j = 0; j < 7; j++) box(-0.5, 0.91 + j * 0.014, -2.139, 0.398, 0.004, 0.004, weave);
    for (let j = 0; j < 18; j++) box(-0.688 + j * 0.022, 0.954, -2.136, 0.006, 0.097, 0.004, basket);
    for (let j = 0; j < 6; j++) {
      const fold = sphere(
        -0.613 + (j % 3) * 0.112,
        0.987 + 0.012 * Math.sin(j),
        -2.344 + 0.11 * Math.floor(j / 3),
        0.075,
        0.066,
        0.079,
        towel,
      );
      fold.rotation.z = 0.35 * Math.sin(j * 2);
    }
    // Oak shelf, towels, wicker storage, bottles and trailing greenery.
    box(-0.5, 1.73, -2.505, 2.29, 0.048, 0.28, oak);
    for (let i = 0; i < 2; i++) {
      box(0.12, 0.935 + i * 0.081, -2.32, 0.37 - i * 0.025, 0.079, 0.35, towel);
      const bx = -0.69 + i * 0.39;
      box(bx, 1.844, -2.5, 0.35, 0.18, 0.23, basket);
      for (let j = 0; j < 10; j++) box(bx, 1.763 + j * 0.018, -2.382, 0.35, 0.006, 0.009, weave);
      for (let j = 0; j < 16; j++) box(bx - 0.16 + j * 0.021, 1.844, -2.379, 0.006, 0.174, 0.006, basket);
      const h = 0.235 - i * 0.04;
      cylinder(0.08 + i * 0.13, 1.754 + h / 2, -2.5, 0.048, 0.05, h, porcelain);
      cylinder(0.08 + i * 0.13, 1.776 + h, -2.5, 0.02, 0.02, 0.05, i ? dark : ivory);
    }
    cylinder(-1.19, 1.832, -2.49, 0.098, 0.077, 0.156, porcelain);
    for (let i = 0; i < 26; i++) {
      const trailing = i > 15,
        a = 2.4 * i;
      const leaf = sphere(
        -1.19 + Math.cos(a) * (trailing ? 0.047 : 0.14),
        trailing ? 1.925 - (i - 15) * 0.047 : 1.955 + 0.064 * Math.sin(i),
        trailing ? -2.324 : -2.48 + 0.134 * Math.sin(a),
        0.039,
        0.061,
        0.014,
        sage,
      );
      leaf.rotation.z = Math.sin(a) * 0.95;
    }
    // Keep the heat pump in the office-side corner.
    cylinder(0.345, 0.79, -0.445, 0.26, 0.26, 1.58, enamel);
    barrier(0.345, -0.445, 0.52, 0.52, 0);
    for (const dx of [-0.11, 0.11]) cylinder(0.345 + dx, 1.685, -0.445, 0.013, 0.013, 0.21, steel);
  }
}
