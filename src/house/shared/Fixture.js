import * as T from 'three';

const UP = new T.Vector3(0, 1, 0);

/**
 * A fitting built in its own space: its back is on the wall at z = 0 and it faces +z.
 * `placeAt` moves it to a wall of the house.
 */
export class Fixture {
  group = new T.Group();

  add(geometry, material, x = 0, y = 0, z = 0) {
    const part = new T.Mesh(geometry, material);
    part.position.set(x, y, z);
    part.castShadow = part.receiveShadow = true;
    this.group.add(part);
    return part;
  }

  box(x, y, z, w, h, d, material) {
    return this.add(new T.BoxGeometry(w, h, d), material, x, y, z);
  }

  /** Round bar or disc between two points. */
  rod(from, to, radius, material, endRadius = radius) {
    const a = new T.Vector3(...from),
      axis = new T.Vector3(...to).sub(a);
    const part = this.add(new T.CylinderGeometry(endRadius, radius, axis.length(), 28), material);
    part.position.copy(a).addScaledVector(axis, 0.5);
    part.quaternion.setFromUnitVectors(UP, axis.normalize());
    return part;
  }

  /** Bent pipe or hose through the given points. */
  pipe(points, radius, material) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
      false,
      'centripetal',
    );
    return this.add(new T.TubeGeometry(curve, points.length * 8, radius, 12), material);
  }

  /** `turn` rotates the front from +z towards +x. */
  placeAt(scene, x, z, turn = 0) {
    this.group.position.set(x, 0, z);
    this.group.rotation.y = turn;
    scene.add(this.group);
    return this;
  }
}
