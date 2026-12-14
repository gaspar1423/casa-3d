import * as T from 'three';

/** Small reusable objects of Piso -1. */
export function createDecor({ mesh }) {
  function pottery(x, y, z, profile, finish) {
    const shell = mesh(
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(r, h)),
        36,
      ),
      finish,
      x,
      y,
      z,
    );
    return shell;
  }
  return { pottery };
}
