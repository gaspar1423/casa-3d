import { H } from '../constants.js';
import {
  bathRight,
  t,
  ex,
  m,
  bedLeftEnd,
  vanityBack,
  rearOffset,
  bedStepEnd,
  L,
  S,
  closetDepth,
  doorDepth,
  sideStart,
  rearFront,
  sideFront,
  cabinetRight,
  innerRear,
  C,
} from './layout.js';

/** Fitted wardrobes of the bedrooms and the walk-in closet. */
export function buildStorage({ slab, oak, box, doorWhite, frame, mirror, mirrorFace }) {
  // Built-in across the entire angled recess facing the foot of the suite bed.
  // Intersect the finished inside faces of both rear wall runs at their joint.
  const wardrobeLeft = bathRight + t,
    wardrobeRight = 2.91 - ex / 2,
    frontZ = 11;
  const rearJoint = -m;
  const firstSlope = (bedLeftEnd - vanityBack(wardrobeLeft) - rearOffset) / (rearJoint - wardrobeLeft);
  const secondSlope = (bedStepEnd - bedLeftEnd) / (2.91 - rearJoint);
  const firstInset = (ex / 2) * Math.hypot(1, firstSlope),
    secondInset = (ex / 2) * Math.hypot(1, secondSlope);
  const jointX = rearJoint + (firstInset - secondInset) / (firstSlope - secondSlope);
  const rearFace = (x, slope, inset) => bedLeftEnd + slope * (x - rearJoint) - inset;
  const wardrobeOutline = [
    [wardrobeLeft, frontZ + 0.024],
    [wardrobeRight, frontZ + 0.024],
    [wardrobeRight, rearFace(wardrobeRight, secondSlope, secondInset)],
    [jointX, rearFace(jointX, secondSlope, secondInset)],
    [wardrobeLeft, rearFace(wardrobeLeft, firstSlope, firstInset)],
  ];
  slab(wardrobeOutline, oak, H, H, oak);
  const leafCount = 6,
    leafWidth = (wardrobeRight - wardrobeLeft) / leafCount;
  for (let i = 0; i < leafCount; i++) {
    const x = wardrobeLeft + (i + 0.5) * leafWidth;
    box(x, H / 2, frontZ + 0.012, leafWidth - 0.006, H - 0.06, 0.024, doorWhite);
    box(x + (i % 2 ? -1 : 1) * (leafWidth / 2 - 0.045), 1.05, frontZ - 0.012, 0.015, 0.21, 0.024, frame);
  }
  // Full-height fitted runs. Facing is +1 for doors toward increasing z.
  function bedroomWardrobe(left, right, back, facing, leaves) {
    const depth = 0.6,
      panel = 0.024,
      width = right - left,
      leaf = width / leaves;
    const front = back + facing * depth;
    box((left + right) / 2, H / 2, back + (facing * (depth - panel)) / 2, width, H, depth - panel, oak);
    for (let i = 0; i < leaves; i++) {
      const x = left + (i + 0.5) * leaf;
      box(x, H / 2, front - (facing * panel) / 2, leaf - 0.006, H - 0.06, panel, doorWhite);
      box(x + (i % 2 ? -1 : 1) * (leaf / 2 - 0.045), 1.05, front + facing * 0.012, 0.015, 0.21, 0.024, frame);
    }
  }
  bedroomWardrobe(L, -t, 3.45, 1, 5); // Middle bedroom entrance alcove.
  bedroomWardrobe(0, 4, 3.9, -1, 8); // Full wall opposite the upper bedroom bed.
  // Closet: four leaves along the garage wall and three across the rear.
  box(
    S + (closetDepth - doorDepth) / 2,
    H / 2,
    (sideStart + rearFront) / 2,
    closetDepth - doorDepth,
    H,
    rearFront - sideStart,
    oak,
  );
  slab(
    [
      [S, rearFront],
      [sideFront, rearFront],
      [sideFront, rearFront + doorDepth],
      [cabinetRight, rearFront + doorDepth],
      [cabinetRight, innerRear(cabinetRight)],
      [S, innerRear(S)],
    ],
    oak,
    H,
    H,
    oak,
  );
  const sideLeaf = (rearFront - sideStart) / 4;
  for (let i = 0; i < 4; i++) {
    const z = sideStart + (i + 0.5) * sideLeaf;
    box(sideFront - doorDepth / 2, H / 2, z, doorDepth, H - 0.06, sideLeaf - 0.006, doorWhite);
    box(sideFront + 0.012, 1.05, z + (i % 2 ? -1 : 1) * (sideLeaf / 2 - 0.045), 0.024, 0.21, 0.015, frame);
  }
  const backLeaf = (cabinetRight - sideFront) / 3;
  for (let i = 0; i < 3; i++) {
    const x = sideFront + (i + 0.5) * backLeaf;
    box(x, H / 2, rearFront + doorDepth / 2, backLeaf - 0.006, H - 0.06, doorDepth, doorWhite);
    box(x + (i % 2 ? -1 : 1) * (backLeaf / 2 - 0.045), 1.05, rearFront - 0.012, 0.015, 0.21, 0.024, frame);
  }
  box(C - 0.019, 1.12, 9.02, 0.038, 1.7, 0.49, oak);
  mirrorFace(C - 0.042, 1.12, 9.02, 0.44, 1.65, mirror, -Math.PI / 2);
}
