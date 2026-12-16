import * as T from 'three';
import { H } from '../constants.js';

/** Kitchen cabinets, appliances and island. */
export function buildKitchen({
  frontRun,
  box,
  granite,
  steel,
  brushed,
  dark,
  cylinder,
  sphere,
  cabinet,
  cream,
  reveal,
  oak,
  sage,
  porcelain,
  pottery,
  mat,
  reflectiveFinishes,
  mesh,
}) {
  // Doors are handleless (finger pulls hidden above or below each door), so
  // the only lines on the fronts are the dark reveals between them.
  const doors = { front: cream, reveal },
    top = 0.928; // Sink-run worktop surface.
  // Kitchen: separate tall cupboard, L-shaped return, sink run and hob island.
  frontRun(2.2, 0.3, 3.03, 0.6, 0.88, 5, 1, doors);
  box(2.2, 0.904, 0.31, 3.06, 0.048, 0.64, granite);
  box(2.05, 0.933, 0.31, 0.67, 0.018, 0.43, steel);
  box(2.06, 0.945, 0.31, 0.52, 0.018, 0.32, dark);
  swanNeckTap(2.05, 0.11);
  // Side-by-side fridge: brushed doors, long bar handles, dispenser on the freezer.
  cabinet(0.31, 1.95, 0.6, 1.06, 2.12, brushed);
  box(0.62, 1.06, 1.95, 0.025, 2.06, 0.018, dark);
  for (const [z0, z1] of [
    [1.425, 1.941],
    [1.959, 2.475],
  ])
    box(0.621, 1.065, (z0 + z1) / 2, 0.022, 2.09, z1 - z0, brushed);
  for (const z of [1.905, 1.995]) {
    cylinder(0.672, 1.2, z, 0.011, 0.011, 0.95, steel);
    for (const y of [0.76, 1.64]) box(0.651, y, z, 0.042, 0.022, 0.016, steel);
  }
  box(0.633, 1.27, 2.22, 0.006, 0.36, 0.25, dark);
  box(0.636, 1.135, 2.22, 0.012, 0.012, 0.2, steel);
  // Tall cupboard beside the fridge, housing two stacked built-in ovens as in
  // the reference photo. Where the ovens go is not decided yet.
  cabinet(0.31, 0.72, 0.6, 1.24, 2.18, cream);
  box(0.6115, 1.09, 0.73, 0.002, 2.15, 0.61, reveal);
  const ovenZ = 0.73,
    ovenW = 0.596;
  for (const [y0, y1] of [
    [0.015, 0.87],
    [1.936, 2.165],
  ])
    box(0.62, (y0 + y1) / 2, ovenZ, 0.016, y1 - y0, 0.6, cream);
  const ovenGlass = mat(0x1a1b1c, { roughness: 0.08 });
  reflectiveFinishes.push(ovenGlass);
  oven(0.876, 0.594);
  oven(1.476, 0.454);
  frontRun(2.78, 2.46, 2.55, 0.95, 0.88, 4, 1, doors);
  box(2.78, 0.915, 2.59, 2.59, 0.065, 1.2, granite);
  box(2.78, 0.954, 2.37, 0.61, 0.016, 0.52, dark);
  for (const x of [2.62, 2.94]) for (const z of [2.24, 2.49]) cylinder(x, 0.966, z, 0.091, 0.091, 0.005, steel);
  // The sink-wall run ends at the left jamb of the office pocket door.
  const cabinetBase = 1.9,
    cabinetHeight = H - cabinetBase;
  const returnFace = 0.61,
    officeJamb = -0.075 + 4.22,
    runLength = officeJamb - returnFace;
  box((officeJamb + returnFace) / 2, cabinetBase + cabinetHeight / 2, 0.175, runLength, cabinetHeight, 0.35, cream);
  box((officeJamb + returnFace) / 2, cabinetBase + cabinetHeight / 2, 0.351, runLength, cabinetHeight - 0.016, 0.002, reveal);
  // Back-painted cream glass splashback with a soft occlusion gradient below the upper units.
  const splash = new T.PlaneGeometry(runLength, 0.96, 1, 16),
    col = [];
  for (let i = 0; i < splash.attributes.position.count; i++) {
    const h = splash.attributes.position.getY(i) + 0.48;
    const shade = 1 - 0.18 * Math.exp(-(0.96 - h) * 9) - 0.06 * Math.exp(-h * 12);
    col.push(shade, shade * 0.985, shade * 0.95);
  }
  splash.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const enamel = mat(0xeee0c8, { roughness: 0.1, vertexColors: true });
  reflectiveFinishes.push(enamel);
  mesh(splash, enamel, (returnFace + officeJamb) / 2, 1.414, 0.009);
  const sinkLeaf = runLength / 7;
  for (let i = 0; i < 7; i++) {
    const x = returnFace + (i + 0.5) * sinkLeaf;
    box(x, cabinetBase + cabinetHeight / 2, 0.362, sinkLeaf - 0.006, cabinetHeight - 0.016, 0.02, cream);
  }
  // A full-depth perpendicular return sits directly on the existing tall units.
  // Its recessed corner is blind; all exposed doors open toward the kitchen.
  function returnCabinet(start, end, base, frontStart, leaves) {
    const height = H - base;
    box(returnFace / 2, base + height / 2, (start + end) / 2, returnFace, height, end - start, cream);
    box(returnFace + 0.0015, base + height / 2, (frontStart + end) / 2, 0.002, height - 0.016, end - frontStart, reveal);
    const leaf = (end - frontStart) / leaves;
    for (let i = 0; i < leaves; i++) {
      const z = frontStart + (i + 0.5) * leaf;
      box(returnFace + 0.012, base + height / 2, z, 0.02, height - 0.016, leaf - 0.006, cream);
    }
  }
  returnCabinet(0, 1.42, 2.18, 0.38, 2);
  returnCabinet(1.42, 2.48, 2.12, 1.42, 2);
  box(returnFace / 2, (2.18 + cabinetBase) / 2, 0.05, returnFace, 2.18 - cabinetBase, 0.1, cream);

  // Styling on the sink run, as in the reference photo.
  for (const [x, w, h, tilt] of [
    [0.98, 0.26, 0.42, -0.1],
    [1.13, 0.22, 0.34, -0.13],
  ]) {
    const board = box(x, top + (h / 2) * Math.cos(tilt), 0.035 + 0.02, w, h, 0.02, oak);
    board.rotation.x = tilt;
  }
  pottery(1.38, top, 0.2, vase(0.075, 0.12), porcelain);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    sphere(1.38 + 0.05 * Math.cos(a), top + 0.15 + 0.03 * (i % 3), 0.2 + 0.05 * Math.sin(a), 0.045, 0.035, 0.045, sage);
  }
  const amber = mat(0x7a5524, { roughness: 0.15 }),
    clear = mat(0xd9d2bc, { roughness: 0.15 });
  for (const [x, m, h] of [
    [2.98, amber, 0.24],
    [3.06, clear, 0.2],
  ]) {
    cylinder(x, top + h / 2, 0.12, 0.03, 0.03, h, m);
    cylinder(x, top + h + 0.02, 0.12, 0.012, 0.012, 0.04, dark);
  }
  pottery(3.38, top, 0.25, bowl(0.12, 0.06), porcelain);
  const lemon = mat(0xe5c440, { roughness: 0.55 });
  for (const [dx, dz] of [
    [-0.04, -0.02],
    [0.04, -0.03],
    [0, 0.04],
  ])
    sphere(3.38 + dx, top + 0.055, 0.25 + dz, 0.038, 0.034, 0.034, lemon);

  /** A built-in oven facing the kitchen: black glass, steel control band and bar handle. */
  function oven(y0, h) {
    box(0.621, y0 + h / 2, ovenZ, 0.018, h, ovenW, ovenGlass);
    box(0.631, y0 + h - 0.045, ovenZ, 0.003, 0.08, ovenW - 0.006, brushed);
    box(0.633, y0 + h - 0.045, ovenZ, 0.002, 0.03, 0.1, dark);
    box(0.6305, y0 + (h - 0.12) / 2 + 0.02, ovenZ, 0.002, h - 0.24, ovenW - 0.14, dark);
    const handle = cylinder(0.66, y0 + h - 0.12, ovenZ, 0.009, 0.009, ovenW - 0.1, steel);
    handle.rotation.x = Math.PI / 2;
    for (const dz of [-1, 1]) box(0.645, y0 + h - 0.12, ovenZ + dz * (ovenW / 2 - 0.07), 0.03, 0.014, 0.014, steel);
  }

  /** Swan-neck mixer standing behind the sink, spout over its centre. */
  function swanNeckTap(x, z) {
    cylinder(x, top + 0.012, z, 0.026, 0.028, 0.024, steel);
    cylinder(x, top + 0.17, z, 0.014, 0.015, 0.3, steel);
    const neck = mesh(new T.TorusGeometry(0.09, 0.012, 10, 28, Math.PI), steel, x, top + 0.32, z + 0.09);
    neck.rotation.y = Math.PI / 2;
    cylinder(x, top + 0.29, z + 0.18, 0.013, 0.012, 0.06, steel);
    box(x + 0.035, top + 0.12, z, 0.05, 0.01, 0.012, steel);
  }
}

/** Lathe profile of a rounded pot `r` wide and `h` tall. */
function vase(r, h) {
  return [
    [0, 0],
    [r * 0.7, 0],
    [r, h * 0.45],
    [r * 0.85, h],
    [r * 0.8, h],
    [0, h * 0.9],
  ];
}

/** Lathe profile of a shallow open bowl. */
function bowl(r, h) {
  return [
    [0, 0],
    [r * 0.45, 0],
    [r * 0.85, h * 0.5],
    [r, h],
    [r * 0.94, h],
    [r * 0.4, h * 0.12],
    [0, h * 0.12],
  ];
}
