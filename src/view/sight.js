import * as T from 'three';
import { rise } from '../house/constants.js';

const SAMPLES = 9,
  CLEARANCE = 0.07;
const projection = new T.Matrix4(),
  frustum = new T.Frustum(),
  inverse = new T.Matrix4();

/** Does the plan segment from a to b cross this wall or piece of furniture? */
function crosses(a, b, { x, z, w, d, c, s }) {
  const turn = (p) => [(p.x - x) * c - (p.z - z) * s, (p.x - x) * s + (p.z - z) * c];
  const from = turn(a),
    to = turn(b),
    half = [w, d];
  let enter = 0,
    leave = 1;
  for (let axis = 0; axis < 2; axis++) {
    const step = to[axis] - from[axis];
    if (Math.abs(step) < 1e-9) {
      if (Math.abs(from[axis]) > half[axis]) return false;
      continue;
    }
    const near = (-half[axis] * Math.sign(step) - from[axis]) / step,
      far = (half[axis] * Math.sign(step) - from[axis]) / step;
    enter = Math.max(enter, near);
    leave = Math.min(leave, far);
  }
  return enter < leave;
}

/**
 * Whether a mirror on `storey` can be seen by a camera: in front of the glass, inside
 * the picture, and with a free line past the walls to some part of it.
 */
export function seesMirror(view, mirror, storey) {
  const eye = view.position.clone().sub(storey.position);
  // From the stairs, a mirror below stays in view until the eye nears the upper floor.
  if (eye.y < 0 || eye.y > rise + 1.2) return false;
  mirror.updateWorldMatrix(true, false);
  if (view.position.clone().applyMatrix4(inverse.copy(mirror.matrixWorld).invert()).z <= CLEARANCE) return false;

  view.updateMatrixWorld();
  projection.multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse);
  if (!frustum.setFromProjectionMatrix(projection).intersectsObject(mirror)) return false;

  const walls = storey.userData.barriers.filter((barrier) => !barrier.seeThrough),
    { width } = mirror.geometry.parameters;
  for (let i = 0; i < SAMPLES; i++) {
    const across = ((i + 0.5) / SAMPLES - 0.5) * width,
      point = mirror.localToWorld(new T.Vector3(across, 0, CLEARANCE)).sub(storey.position);
    if (!walls.some((wall) => crosses(eye, point, wall))) return true;
  }
  return false;
}
