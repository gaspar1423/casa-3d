import {
  L,
  t,
  bath2Start,
  bath2End,
  tubEnd,
  vanityLeft,
  bathRight,
  vanityBack,
  suiteBathZ,
  tubWidth,
  tubLength,
  bathSlope,
} from './layout.js';

/** The three bathrooms of Piso 0. */
export function buildBathrooms({
  windowFill,
  cylinder,
  gold,
  box,
  white,
  stone,
  glass,
  oak,
  sphere,
  slab,
  mirror,
  opal,
  plant,
}) {
  windowFill(L + 0.375, 1.95 - 5.23 / 2.75, 0.6, 1.2, Math.PI);
  function tap(x, base, z, dx, dz) {
    cylinder(x, base + 0.085, z, 0.019, 0.019, 0.17, gold);
    box(
      x + dx * 0.058,
      base + 0.162,
      z + dz * 0.058,
      0.033 + Math.abs(dx) * 0.116,
      0.03,
      0.033 + Math.abs(dz) * 0.116,
      gold,
    );
    cylinder(x + dx * 0.116, base + 0.145, z + dz * 0.116, 0.016, 0.016, 0.035, gold);
  }
  function shower(x, start, width, length, screenSide, wetEnd) {
    const trayTop = 0.045,
      screenHeight = 1.98,
      open = 0.76;
    const end = start + length,
      headZ = wetEnd === 1 ? end : start;
    const direction = -wetEnd,
      edge = x + screenSide * (width / 2 - 0.014);
    const panelLength = length - open,
      panelZ = headZ + (direction * panelLength) / 2;
    box(x, trayTop / 2, start + length / 2, width, trayTop, length, white);
    box(x, trayTop + 0.002, headZ + direction * 0.15, width * 0.56, 0.004, 0.035, stone);
    box(edge, trayTop + screenHeight / 2, panelZ, 0.01, screenHeight, panelLength, glass);
    for (const y of [trayTop + 0.01, trayTop + screenHeight - 0.01])
      box(edge, y, panelZ, 0.021, 0.02, panelLength, gold);
    for (const z of [headZ + direction * 0.012, headZ + direction * (panelLength - 0.012)])
      box(edge, trayTop + screenHeight / 2, z, 0.021, screenHeight, 0.023, gold);
    const riserZ = headZ + direction * 0.046;
    cylinder(x, 1.57, riserZ, 0.014, 0.014, 1.18, gold);
    box(x, 1.0, riserZ, 0.23, 0.046, 0.06, gold);
    box(x, 2.15, riserZ + direction * 0.14, 0.028, 0.028, 0.3, gold);
    cylinder(x, 2.13, riserZ + direction * 0.28, 0.115, 0.115, 0.028, gold);
  }
  // From the doorway, the shower is on the left and the vanity and WC on the right.
  const upperRight = -t,
    upperBasinZ = 0.51,
    upperWcZ = 1.45;
  box(upperRight - 0.227, 0.44, upperBasinZ, 0.43, 0.76, 0.68, oak);
  box(upperRight - 0.242, 0.85, upperBasinZ, 0.48, 0.08, 0.71, white);
  sphere(upperRight - 0.26, 0.896, upperBasinZ, 0.143, 0.016, 0.193, stone);
  tap(upperRight - 0.083, 0.89, upperBasinZ, -1, 0);
  box(upperRight - 0.088, 0.51, upperWcZ, 0.16, 0.68, 0.38, white);
  sphere(upperRight - 0.3, 0.3, upperWcZ, 0.3, 0.21, 0.21, white);
  sphere(upperRight - 0.34, 0.489, upperWcZ, 0.19, 0.016, 0.138, stone);
  shower(L + 0.4, 0.05, 0.8, 1.9, 1, 1);
  // Middle bathroom: 1.80 m from the door wall to the opposite wall.
  shower(L + 0.4, bath2Start, 0.8, 1.8, 1, 1);
  const middleBasinX = -1.18,
    middleBasinZ = bath2End - 0.26;
  box(middleBasinX, 0.42, middleBasinZ, 0.64, 0.8, 0.43, oak);
  box(middleBasinX, 0.85, middleBasinZ, 0.69, 0.08, 0.48, white);
  sphere(middleBasinX, 0.895, middleBasinZ, 0.2, 0.018, 0.13, stone);
  tap(middleBasinX, 0.89, middleBasinZ + 0.178, 0, -1);
  // The WC backs onto the wall opposite the shower, midway between the door wall and the vanity.
  const middleRight = L + 2.15,
    middleWcZ = bath2Start + 0.65;
  box(middleRight - 0.095, 0.53, middleWcZ, 0.16, 0.68, 0.39, white);
  sphere(middleRight - 0.3, 0.3, middleWcZ, 0.31, 0.21, 0.22, white);
  sphere(middleRight - 0.33, 0.489, middleWcZ, 0.195, 0.018, 0.14, stone);
  // Built-in vanity follows the diagonal at the back and has a straight front.
  const inset = 0.025,
    counterFront = tubEnd + 0.015;
  const counter = [
    [vanityLeft + inset, counterFront],
    [bathRight - inset, counterFront],
    [bathRight - inset, vanityBack(bathRight - inset) - inset],
    [vanityLeft + inset, vanityBack(vanityLeft + inset) - inset],
  ];
  slab(counter, oak, 0.79, 0.71);
  slab(counter, white, 0.84, 0.05);
  const sinkX = bathRight - 0.48,
    sinkZ = counterFront + 0.27;
  sphere(sinkX, 0.844, sinkZ, 0.21, 0.012, 0.145, stone);
  tap(sinkX, 0.84, sinkZ + 0.18, 0, -1);
  const wcZ = suiteBathZ + 0.82;
  box(bathRight - 0.095, 0.53, wcZ, 0.16, 0.68, 0.39, white);
  sphere(bathRight - 0.3, 0.3, wcZ, 0.31, 0.21, 0.22, white);
  sphere(bathRight - 0.33, 0.489, wcZ, 0.195, 0.018, 0.14, stone);
  // Rectangular built-in bath. The apron meets all four edges of its recess.
  const bathX = L + tubWidth / 2,
    bathZ = suiteBathZ + tubLength / 2;
  const tubRim = 0.065,
    tubHeight = 0.55;
  box(bathX, 0.0825, bathZ, tubWidth, 0.165, tubLength, white);
  for (const side of [-1, 1]) {
    box(
      bathX + (side * (tubWidth - tubRim)) / 2,
      (tubHeight + 0.165) / 2,
      bathZ,
      tubRim,
      tubHeight - 0.165,
      tubLength,
      white,
    );
    box(
      bathX,
      (tubHeight + 0.165) / 2,
      bathZ + (side * (tubLength - tubRim)) / 2,
      tubWidth - 2 * tubRim,
      tubHeight - 0.165,
      tubRim,
      white,
    );
  }
  cylinder(bathX, 0.168, bathZ - 0.34, 0.025, 0.025, 0.005, gold);
  box(L + 0.047, 0.7, bathZ, 0.094, 0.063, 0.21, gold);
  box(L + 0.113, 0.7, bathZ, 0.15, 0.035, 0.035, gold);
  box(L + 0.182, 0.674, bathZ, 0.033, 0.068, 0.033, gold);
  box(L + 0.06, 1.08, bathZ + 0.18, 0.12, 0.035, 0.035, gold);
  cylinder(L + 0.114, 1.15, bathZ + 0.18, 0.041, 0.022, 0.17, gold);
  // Bath mirrors, task lighting and small pots use existing wall or counter space.
  function vanityMirror(x, z, facing, width) {
    box(x, 1.52, z, width, 0.72, 0.035, oak);
    box(x, 1.52, z + facing * 0.021, width - 0.045, 0.675, 0.012, mirror);
    box(x, 1.94, z + facing * 0.036, width * 0.73, 0.042, 0.067, opal);
  }
  // Vanity accessories follow the cabinet to the right wall.
  box(upperRight - 0.022, 1.53, upperBasinZ, 0.044, 0.69, 0.55, oak);
  box(upperRight - 0.048, 1.53, upperBasinZ, 0.012, 0.645, 0.505, mirror);
  box(upperRight - 0.065, 1.95, upperBasinZ, 0.09, 0.045, 0.43, opal);
  plant(upperRight - 0.2, 0.895, upperBasinZ - 0.265, 0.38);
  vanityMirror(-1.22, bath2End - 0.025, -1, 0.68);
  plant(-1.45, 0.895, bath2End - 0.26, 0.38);
  // The suite mirror spans the diagonal wall from side to side; its light stays over the basin.
  const backAngle = Math.atan(bathSlope),
    mirrorDepth = 0.04;
  const mirrorWidth = (bathRight - vanityLeft - 0.006 - mirrorDepth * Math.sin(backAngle)) / Math.cos(backAngle);
  for (const [x, h, w, height, d, material, off] of [
    [(vanityLeft + bathRight) / 2, 1.54, mirrorWidth, 0.76, mirrorDepth, oak, 0],
    [(vanityLeft + bathRight) / 2, 1.54, mirrorWidth - 0.04, 0.72, 0.012, mirror, -0.027],
    [sinkX, 1.99, 0.48, 0.045, 0.065, opal, -0.044],
  ])
    box(x, h, vanityBack(x) - 0.049 + off, w, height, d, material, -backAngle);
  plant(vanityLeft + 0.23, 0.84, counterFront + 0.16, 0.62);
}
