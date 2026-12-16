/** Cabinet runs shared by the kitchen and the hall. */
export function createCabinetry({ ivory, box, dark }) {
  // Cabinetry and fittings use solid primitives, drawn at furniture scale.
  function cabinet(x, z, w, d, h, m = ivory) {
    box(x, h / 2, z, w, h, d, m);
  }
  /**
   * A run of `count` doors. Handleless runs (`reveal` given) show the dark
   * carcass in the gaps between fronts instead of bar handles.
   */
  function frontRun(x, z, w, d, h, count, facing = 1, { front = ivory, reveal = null } = {}) {
    const toe = h < 1 ? 0.095 : 0;
    if (toe) {
      box(x, toe / 2, z, w - 0.1, toe, d - 0.13, dark);
      box(x, (h + toe) / 2, z, w, h - toe, d, front);
    } else cabinet(x, z, w, d, h, front);
    if (reveal) box(x, (h + toe) / 2, z + facing * (d / 2 + 0.001), w, h - toe - 0.025, 0.002, reveal);
    for (let i = 0; i < count; i++) {
      const cx = x - w / 2 + ((i + 0.5) * w) / count;
      box(cx, (h + toe) / 2, z + facing * (d / 2 + 0.011), w / count - 0.008, h - toe - 0.025, 0.018, front);
      if (!reveal)
        box(cx + (w / count) * 0.31, Math.min(1.05, h * 0.78), z + facing * (d / 2 + 0.025), 0.015, 0.13, 0.022, dark);
    }
  }
  return { cabinet, frontRun };
}
