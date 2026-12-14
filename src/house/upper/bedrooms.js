import * as T from 'three';

/** Beds, curtains and bedside lighting. */
export function buildBedrooms({
  mat,
  finish,
  box,
  oak,
  white,
  oatmeal,
  brass,
  sphere,
  opal,
  scene,
  lampLights,
  curtains,
  windowFill,
  contact,
  hangingPlant,
}) {
  // Furniture dimensions are in metres. Accessories mounted to a bed or bench
  // belong to its footprint; keep the routes around those assemblies clear.
  function bed(x, z, flip, linen) {
    const fabric = mat(linen),
      head = z - flip * 1.02;
    finish('cloth', fabric);
    box(x, 0.19, z, 1.68, 0.36, 2.04, oak);
    box(x, 0.44, z, 1.66, 0.22, 2, white);
    box(x, 0.565, z + flip * 0.3, 1.67, 0.085, 1.41, fabric);
    box(x, 0.68, head, 1.78, 1.36, 0.085, oak);
    // Recessed battens, a folded woven throw and two reading lights.
    for (let i = 0; i < 19; i++) box(x - 0.81 + i * 0.09, 0.96, head + flip * 0.05, 0.034, 0.75, 0.02, oak);
    box(x, 0.619, z + flip * 0.69, 1.68, 0.035, 0.36, oatmeal);
    for (let i = 0; i < 5; i++) box(x, 0.638, z + flip * (0.56 + i * 0.055), 1.66, 0.003, 0.008, fabric);
    for (const side of [-1, 1]) {
      box(x + side * 0.4, 0.63, z - flip * 0.72, 0.68, 0.14, 0.39, white);
      const lampX = x + side * 0.72;
      box(lampX, 1.18, head + flip * 0.11, 0.035, 0.035, 0.14, brass);
      sphere(lampX, 1.17, head + flip * 0.185, 0.084, 0.085, 0.084, opal);
      if (lampX < x) {
        const bedside = new T.PointLight(0xffad64, 0, 4.4, 1.5);
        bedside.position.set(lampX, 1.2, head + flip * 0.185);
        scene.add(bedside);
        lampLights.push(bedside);
      }
    }
  }
  for (const z of [0.6, 4.35, 8.1]) {
    curtains(3.81, z);
    windowFill(3.99, z + 1.05, 2.1, 2.35, Math.PI / 2);
  }
  for (const [x, z] of [
    [2, 1.11],
    [1.95, 6.25],
    [2, 8.63],
  ])
    contact(x, 0.009, z, 2.18, 2.6);
  bed(2.0, 1.11, 1, 0x94aaa0);
  bed(1.95, 6.25, -1, 0xc6a189);
  bed(2, 8.63, 1, 0x9aaeb3);
  // Ceiling-hung plants keep all three bedside and window approaches free.
  hangingPlant(0.43, 0.41);
  hangingPlant(0.2, 6.76);
  hangingPlant(0.43, 7.91);
}
