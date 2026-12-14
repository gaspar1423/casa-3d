import * as T from 'three';
import { H } from '../house/constants.js';

const HALL_CEILING = [
  [-0.5, -1.4, 2.3, 2.5],
  [-0.9, 0.47, 1.5, 1.24],
  [-0.9, 1.958, 1.5, 1.45],
  [-2.4, 4.59, 1.2, 10.68],
  [-3.6, 0.4, 1.2, 2.3],
  [-3.6, 8.29, 1.2, 2.48],
];

/**
 * Draws a frame of the house. Adds the ceilings an eye-level camera should see and
 * renders the hall or powder-room mirror only when the camera faces it.
 */
export class MirrorRenderer {
  #targets = new Map();
  #camera = new T.PerspectiveCamera();
  #hallCeiling = new T.Group();

  constructor(renderer, house, ceiling) {
    Object.assign(this, { renderer, house, ceiling });
    for (const [x, z, w, d] of HALL_CEILING) {
      const part = new T.Mesh(new T.PlaneGeometry(w, d), ceiling.material);
      part.rotation.x = Math.PI / 2;
      part.position.set(x, H, z);
      this.#hallCeiling.add(part);
    }
    this.#hallCeiling.visible = false;
    house.lower.add(this.#hallCeiling);
  }

  render(view) {
    const { root, upper, lower } = this.house,
      { garageLid } = upper.userData;
    const local = view.position.clone().sub(upper.position);
    garageLid.visible = upper.visible && view.isPerspectiveCamera && local.x < -5.48 && local.y > 0;
    this.#hallCeiling.visible = this.ceiling.visible && view.position.y < H;
    try {
      if (this.#hallCeiling.visible && lower.visible) this.#reflect(view);
      this.renderer.render(root, view);
    } finally {
      this.#hallCeiling.visible = false;
      garageLid.visible = false;
    }
  }

  #reflect(view) {
    const { position } = view,
      { lower } = this.house;
    const inPowderRoom = position.x >= -1.85 && position.x < -0.15 && position.z > 1.23 && position.z < 2.68;
    const facing = view.getWorldDirection(new T.Vector3()).z > (inPowderRoom ? -0.5 : 0.25);
    if (!facing || (!inPowderRoom && position.x >= -1.78)) return;
    const mirror = inPowderRoom ? lower.userData.wcMirror : lower.userData.hallMirror;
    const [halfW, halfH] = inPowderRoom ? [0.75, 0.315] : [0.475, 1.19];
    mirror.updateWorldMatrix(true, false);
    const p = mirror.worldToLocal(position.clone());
    if (p.z <= 0.07) return;

    const camera = this.#camera,
      target = this.#targetFor(mirror, inPowderRoom ? [384, 162] : [192, 480]);
    camera.position.copy(mirror.localToWorld(new T.Vector3(p.x, p.y, -p.z)));
    camera.rotation.y = mirror.rotation.y + Math.PI;
    camera.projectionMatrix.makePerspective(p.x - halfW, p.x + halfW, halfH - p.y, -halfH - p.y, p.z + 0.001, 48);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const previous = this.renderer.getRenderTarget();
    mirror.visible = false;
    try {
      this.renderer.setRenderTarget(target);
      this.renderer.render(this.house.root, camera);
    } finally {
      this.renderer.setRenderTarget(previous);
      mirror.visible = true;
    }
  }

  #targetFor(mirror, [width, height]) {
    if (!this.#targets.has(mirror)) {
      const target = new T.WebGLRenderTarget(width, height);
      target.texture.repeat.x = -1;
      target.texture.offset.x = 1;
      mirror.material.map = target.texture;
      mirror.material.color.setHex(0xfaf8f5);
      mirror.material.needsUpdate = true;
      this.#targets.set(mirror, target);
    }
    return this.#targets.get(mirror);
  }
}
