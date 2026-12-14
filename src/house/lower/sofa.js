import * as T from 'three';
import { drapedCloth, pillowForm, softBox } from '../shared/softForms.js';

const LEFT = 1.15,
  RIGHT = 4.05,
  BACK = 7.18,
  FRONT = 8.06,
  CHAISE_LEFT = 3.1,
  CHAISE_FRONT = 8.84;
const ARM = 0.2,
  BACKREST = 0.2,
  FOOT = 0.05,
  BASE_TOP = 0.27,
  SEAT_TOP = 0.45;

/** Beige corner sofa facing the television, with the chaise on the window side. */
export function buildSofa({ mesh, box, dark, upholstery, contact }) {
  const beige = upholstery(),
    base = upholstery(0xf1ece4);

  function block([x0, x1], [y0, y1], [z0, z1], radius, options, material = beige) {
    return mesh(
      softBox(x1 - x0, y1 - y0, z1 - z0, radius, options),
      material,
      (x0 + x1) / 2,
      (y0 + y1) / 2,
      (z0 + z1) / 2,
    );
  }

  contact((LEFT + RIGHT) / 2, 0.022, (BACK + FRONT) / 2, 3.35, 1.3);
  contact((CHAISE_LEFT + RIGHT) / 2, 0.022, 8.4, 1.3, 1.3);
  for (const [x, z] of [
    [LEFT, BACK],
    [LEFT, FRONT],
    [CHAISE_LEFT, CHAISE_FRONT],
    [RIGHT, BACK],
    [RIGHT, CHAISE_FRONT],
  ])
    box(x + (x === RIGHT ? -0.1 : 0.1), FOOT / 2, z + (z === BACK ? 0.1 : -0.1), 0.07, FOOT, 0.07, dark);

  // Frame: base, backrest and one arm at each end.
  block([LEFT + 0.02, RIGHT - 0.02], [FOOT, BASE_TOP], [BACK + 0.02, FRONT - 0.015], 0.03, {}, base);
  block([CHAISE_LEFT + 0.01, RIGHT - 0.02], [FOOT, BASE_TOP], [FRONT - 0.1, CHAISE_FRONT - 0.015], 0.03, {}, base);
  block([LEFT, RIGHT], [FOOT + 0.01, 0.67], [BACK, BACK + BACKREST], 0.06, { crown: 0.008, slack: 0.002 });
  block([LEFT, LEFT + ARM], [FOOT + 0.01, 0.57], [BACK + 0.04, FRONT], 0.06, { crown: 0.01, slack: 0.002 });
  block([RIGHT - ARM, RIGHT], [FOOT + 0.01, 0.57], [BACK + 0.04, FRONT], 0.06, { crown: 0.01, slack: 0.002, seed: 2 });

  // Loose seat and back cushions.
  const seatBack = BACK + BACKREST,
    middle = (LEFT + ARM + CHAISE_LEFT) / 2,
    chaiseRight = RIGHT - ARM;
  const seats = [
    [LEFT + ARM, middle],
    [middle, CHAISE_LEFT],
  ];
  seats.forEach(([a, b], seed) =>
    block([a + 0.004, b - 0.004], [BASE_TOP, SEAT_TOP], [seatBack, FRONT + 0.015], 0.05, {
      crown: 0.018,
      slack: 0.004,
      seed,
    }),
  );
  block([CHAISE_LEFT + 0.004, chaiseRight - 0.004], [BASE_TOP, SEAT_TOP], [seatBack, FRONT + 0.015], 0.05, {
    crown: 0.016,
    slack: 0.004,
    seed: 5,
  });
  block([CHAISE_LEFT + 0.004, RIGHT], [BASE_TOP, SEAT_TOP], [FRONT + 0.02, CHAISE_FRONT], 0.05, {
    crown: 0.016,
    slack: 0.004,
    seed: 6,
  });
  [...seats, [CHAISE_LEFT, chaiseRight]].forEach(([a, b], seed) => {
    const cushion = block([a + 0.008, b - 0.008], [SEAT_TOP - 0.01, 0.83], [seatBack + 0.01, seatBack + 0.2], 0.07, {
      crown: 0.03,
      slack: 0.006,
      seed: seed * 3,
    });
    cushion.rotation.x = -0.13;
  });

  buildPillows(mesh, upholstery);
  buildThrow(mesh, upholstery);
}

function buildPillows(mesh, upholstery) {
  const beige = upholstery(0xf7efe4),
    clay = upholstery(0xe9cfba);
  for (const [x, y, z, size, material, lean, turn, roll] of [
    [3.62, 0.67, 7.72, 0.46, beige, -0.3, -0.25, 0.05],
    [3.42, 0.65, 7.84, 0.42, clay, -0.36, -0.05, -0.09],
    [1.6, 0.66, 7.73, 0.43, clay, -0.3, 0.3, 0.07],
  ]) {
    const pillow = mesh(pillowForm(size, 0.17), material, x, y, z);
    pillow.rotation.set(lean, turn, roll, 'YXZ');
  }
}

/** Knitted throw over the backrest, with a fringe on the dining side. */
function buildThrow(mesh, upholstery) {
  const material = upholstery(0xf6e8da, { side: T.DoubleSide, bumpScale: 0.003 });
  const x = 2.3,
    width = 0.5,
    hem = 0.33;
  const path = [
    [-0.016, hem],
    [-0.016, 0.52],
    [0.0, 0.672],
    [0.09, 0.712],
    [0.15, 0.8],
    [0.2, 0.885],
    [0.29, 0.912],
    [0.375, 0.885],
    [0.43, 0.76],
    [0.47, 0.6],
    [0.5, 0.508],
    [0.62, 0.497],
    [0.8, 0.492],
  ].map(([z, y]) => [BACK + z, y]);
  mesh(drapedCloth(width, path, 0.011), material, x, 0, 0);
  const strands = 34,
    tassels = new T.InstancedMesh(new T.CylinderGeometry(0.0035, 0.0022, 0.075, 5), material, strands);
  const strand = new T.Object3D();
  for (let i = 0; i < strands; i++) {
    strand.position.set(x + ((i + 0.5) / strands - 0.5) * width, hem - 0.034, BACK - 0.02 - 0.005 * Math.sin(i * 1.9));
    strand.rotation.set(0.1 * Math.sin(i * 2.3), 0, 0.16 * Math.sin(i * 1.3));
    strand.updateMatrix();
    tassels.setMatrixAt(i, strand.matrix);
  }
  tassels.castShadow = true;
  tassels.frustumCulled = false;
  return mesh(new T.BufferGeometry(), material, 0, 0, 0).add(tassels);
}
