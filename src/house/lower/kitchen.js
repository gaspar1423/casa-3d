import * as T from 'three';
import { H } from '../constants.js';

/** Kitchen cabinets, appliances, island and stools. */
export function buildKitchen({
  frontRun,
  box,
  granite,
  steel,
  dark,
  cylinder,
  cabinet,
  ivory,
  mat,
  reflectiveFinishes,
  mesh,
  stools,
  oak,
  scene,
}) {
  // Kitchen: separate tall cupboard, L-shaped return, sink run and hob island.
  frontRun(2.2, 0.3, 3.03, 0.6, 0.88, 5);
  box(2.2, 0.904, 0.31, 3.06, 0.048, 0.64, granite);
  box(2.05, 0.933, 0.31, 0.67, 0.018, 0.43, steel);
  box(2.06, 0.945, 0.31, 0.52, 0.018, 0.32, dark);
  cylinder(2.05, 1.04, 0.125, 0.015, 0.015, 0.24, steel);
  cabinet(0.31, 1.95, 0.6, 1.06, 2.12, steel);
  box(0.62, 1.06, 1.95, 0.025, 2.06, 0.018, dark);
  cabinet(0.31, 0.72, 0.6, 1.24, 2.18, ivory);
  box(0.315, 1.09, 0.73, 0.61, 2.15, 0.012, ivory);
  frontRun(2.78, 2.46, 2.55, 0.95, 0.88, 4);
  box(2.78, 0.915, 2.59, 2.59, 0.065, 1.2, granite);
  box(2.78, 0.954, 2.37, 0.61, 0.016, 0.52, dark);
  for (const x of [2.62, 2.94]) for (const z of [2.24, 2.49]) cylinder(x, 0.966, z, 0.091, 0.091, 0.005, steel);
  // The sink-wall run ends at the left jamb of the office pocket door.
  const hobX = 2.78,
    hobZ = 2.37,
    cabinetBase = 1.9,
    cabinetHeight = H - cabinetBase;
  const returnFace = 0.61,
    officeJamb = -0.075 + 4.22,
    runLength = officeJamb - returnFace;
  box((officeJamb + returnFace) / 2, cabinetBase + cabinetHeight / 2, 0.175, runLength, cabinetHeight, 0.35, ivory);
  // Lacquered glass splashback with a soft occlusion gradient below the upper units.
  const splash = new T.PlaneGeometry(runLength, 0.96, 1, 16),
    col = [];
  for (let i = 0; i < splash.attributes.position.count; i++) {
    const h = splash.attributes.position.getY(i) + 0.48;
    const shade = 1 - 0.18 * Math.exp(-(0.96 - h) * 9) - 0.06 * Math.exp(-h * 12);
    col.push(shade, shade * 0.985, shade * 0.95);
  }
  splash.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const enamel = mat(0xf1e8d8, { roughness: 0.23, vertexColors: true });
  reflectiveFinishes.push(enamel);
  mesh(splash, enamel, (returnFace + officeJamb) / 2, 1.414, 0.009);
  const sinkLeaf = runLength / 7;
  for (let i = 0; i < 7; i++) {
    const x = returnFace + (i + 0.5) * sinkLeaf;
    box(x, cabinetBase + cabinetHeight / 2, 0.36, sinkLeaf - 0.006, cabinetHeight - 0.016, 0.02, ivory);
    box(x, cabinetBase + 0.075, 0.379, 0.18, 0.016, 0.018, dark);
  }
  // A full-depth perpendicular return sits directly on the existing tall units.
  // Its recessed corner is blind; all exposed doors open toward the kitchen.
  function returnCabinet(start, end, base, frontStart, leaves) {
    const height = H - base;
    box(returnFace / 2, base + height / 2, (start + end) / 2, returnFace, height, end - start, ivory);
    const leaf = (end - frontStart) / leaves;
    for (let i = 0; i < leaves; i++) {
      const z = frontStart + (i + 0.5) * leaf;
      box(returnFace + 0.01, base + height / 2, z, 0.02, height - 0.016, leaf - 0.006, ivory);
      box(returnFace + 0.029, base + 0.075, z, 0.018, 0.016, 0.18, dark);
    }
  }
  returnCabinet(0, 1.42, 2.18, 0.38, 2);
  returnCabinet(1.42, 2.48, 2.12, 1.42, 2);
  box(returnFace / 2, (2.18 + cabinetBase) / 2, 0.05, returnFace, 2.18 - cabinetBase, 0.1, ivory);
  // Independent extractor and metal flue over the hob.
  box(hobX, cabinetBase + cabinetHeight / 2, hobZ, 0.25, cabinetHeight, 0.23, steel);
  box(hobX, cabinetBase - 0.022, hobZ, 0.62, 0.044, 0.54, steel);
  box(hobX, cabinetBase - 0.047, hobZ, 0.46, 0.006, 0.3, dark);
  for (const x of [1.98, 2.78, 3.58]) {
    const stool = new T.Group();
    stool.name = 'Island stool ' + (stools.length + 1);
    stool.add(
      cylinder(0, 0.025, 0, 0.18, 0.19, 0.05, dark),
      cylinder(0, 0.365, 0, 0.037, 0.045, 0.64, dark),
      cylinder(0, 0.245, 0, 0.12, 0.12, 0.021, steel),
      cylinder(0, 0.723, 0, 0.205, 0.205, 0.055, oak),
    );
    stool.position.set(x, 0, 3.32);
    scene.add(stool);
    stools.push(stool);
  }
}
