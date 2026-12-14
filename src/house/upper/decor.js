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
  function pendant(x, z, base, radius) {
    const shadeHeight = radius * 0.95,
      stem = H - base - shadeHeight;
    cylinder(x, H - 0.022, z, 0.063, 0.063, 0.044, brass);
    cylinder(x, H - stem / 2, z, 0.008, 0.008, stem, frame);
    cylinder(x, base + shadeHeight / 2, z, radius * 0.46, radius, shadeHeight, oatmeal);
    cylinder(x, base + 0.004, z, radius * 0.92, radius * 0.92, 0.012, opal);
  }
  function hangingPlant(x, z) {
    cylinder(x, (H + 2.2) / 2, z, 0.005, 0.005, H - 2.2, brass);
    plant(x, 2.14, z, 0.75);
  }
  return { plant, pendant, hangingPlant };
}
