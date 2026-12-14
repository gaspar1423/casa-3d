import * as T from 'three';

const unitCube = new T.BoxGeometry(1, 1, 1);

/** Net area of a polygon given as [x, z] points. */
export function polygonArea(points) {
  return (
    Math.abs(
      points.reduce((sum, [x, z], i) => {
        const [u, v] = points[(i + 1) % points.length];
        return sum + x * v - u * z;
      }, 0),
    ) / 2
  );
}

/**
 * Geometry primitives for one storey. Each call adds a mesh to the storey group,
 * and registers the walking surface or obstacle that goes with it.
 */
export class FloorKit {
  constructor(scene, { solid, glass, edge, slabDepth, slabShadows = true }) {
    Object.assign(this, { scene, solid, glass, edge, slabDepth, slabShadows });
    scene.userData.floors ??= [];
    scene.userData.barriers ??= [];
    scene.userData.mirrors ??= [];
    for (const name of ['mesh', 'box', 'cylinder', 'sphere', 'slab', 'measuredSlab', 'barrier', 'mirrorFace'])
      this[name] = this[name].bind(this);
  }

  /** Obstacle footprint used by the walking controls; all but glass also hide what is behind. */
  barrier(x, z, w, d, angle, seeThrough = false) {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    this.scene.userData.barriers.push({ x, z, w: w / 2, d: d / 2, c, s, seeThrough });
  }

  /**
   * Glass of a mirror, facing +z before `rotation`. It shows `material` until the view
   * replaces it with a real reflection.
   */
  mirrorFace(x, y, z, w, h, material, rotation = 0) {
    const face = this.mesh(new T.PlaneGeometry(w, h), material, x, y, z);
    face.rotation.y = rotation;
    face.castShadow = false;
    this.scene.userData.mirrors.push(face);
    return face;
  }

  mesh(geometry, material, x, y, z) {
    const object = new T.Mesh(geometry, material);
    object.position.set(x, y, z);
    object.castShadow = material !== this.glass;
    object.receiveShadow = true;
    this.scene.add(object);
    return object;
  }

  box(x, y, z, w, h, d, material, rotation = 0) {
    const crossesBody = y - h / 2 < 1.56 && y + h / 2 > 0.32;
    if (crossesBody && (material === this.solid || material === this.glass || h >= 1.85))
      this.barrier(x, z, w, d, rotation, material === this.glass);
    const object = this.mesh(unitCube, material, x, y, z);
    object.scale.set(w, h, d);
    object.rotation.y = rotation;
    return object;
  }

  cylinder(x, y, z, top, bottom, height, material) {
    return this.mesh(new T.CylinderGeometry(top, bottom, height, 24), material, x, y, z);
  }

  sphere(x, y, z, w, h, d, material) {
    const object = this.mesh(new T.SphereGeometry(1, 24, 14), material, x, y, z);
    object.scale.set(w, h, d);
    return object;
  }

  /** Extruded plan polygon. Slabs near level zero can be walked on. */
  slab(points, material, top = 0, depth = this.slabDepth, edge = this.edge) {
    if (Math.abs(top) < 0.04) this.scene.userData.floors.push(points);
    const shape = new T.Shape();
    points.forEach(([x, z], i) => shape[i ? 'lineTo' : 'moveTo'](x, -z));
    shape.closePath();
    const geometry = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    const object = this.mesh(geometry, [material, edge], 0, top - depth, 0);
    object.rotation.x = -Math.PI / 2;
    object.castShadow = this.slabShadows;
    return object;
  }

  /** Room slab whose polygon must match the net area printed on the plan. */
  measuredSlab(points, material, expected) {
    const area = polygonArea(points);
    if (Math.abs(area - expected) > 5e-5) throw Error(`Floor area mismatch: ${area} / ${expected}`);
    this.slab(points, material);
    return area;
  }
}
