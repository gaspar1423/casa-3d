import { H } from '../constants.js';

/** Small reusable objects of Piso 0. */
export function createDecor({ cylinder, terracotta, stone, sphere, sage, moss, brass, frame, oatmeal, opal }) {
  function plant(x, base, z, scale) {
    const s = scale;
    cylinder(x, base + 0.1 * s, z, 0.118 * s, 0.083 * s, 0.2 * s, terracotta);
    cylinder(x, base + 0.204 * s, z, 0.106 * s, 0.106 * s, 0.012 * s, stone);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        reach = (0.064 + 0.013 * (i % 3)) * s;
      const leaf = sphere(
        x + Math.cos(a) * reach,
        base + (0.28 + 0.028 * (i % 3)) * s,
        z + Math.sin(a) * reach,
        0.043 * s,
        0.114 * s,
        0.026 * s,
        i % 2 ? sage : moss,
      );
      leaf.rotation.z = -Math.cos(a) * 0.68;
      leaf.rotation.x = Math.sin(a) * 0.68;
    }
  }
  function hangingPlant(x, z) {
    cylinder(x, (H + 2.2) / 2, z, 0.005, 0.005, H - 2.2, brass);
    plant(x, 2.14, z, 0.75);
  }
  return { plant, hangingPlant };
}
