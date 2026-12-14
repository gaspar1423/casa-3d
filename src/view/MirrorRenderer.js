import * as T from 'three';

const PIXELS_PER_METRE = 256;

/**
 * Draws a frame of the house. Adds the garage lid for cameras inside the garage and
 * renders the hall or powder-room mirror only when the camera faces it.
 */
export class MirrorRenderer {
  #targets = new Map();
  #camera = new T.PerspectiveCamera();

  constructor(renderer, house) {
    Object.assign(this, { renderer, house });
  }

  render(view) {
    const { root, upper, lower, bottom } = this.house,
      { garageLid } = upper.userData;
    const local = view.position.clone().sub(upper.position);
    garageLid.visible = upper.visible && view.isPerspectiveCamera && local.x < -5.48 && local.y > 0;
    try {
      if (bottom.overhead.visible && lower.visible) this.#reflect(view);
      this.renderer.render(root, view);
    } finally {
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
    const { width, height } = mirror.geometry.parameters,
      halfW = width / 2,
      halfH = height / 2;
    mirror.updateWorldMatrix(true, false);
    const p = mirror.worldToLocal(position.clone());
    if (p.z <= 0.07) return;

    const camera = this.#camera,
      target = this.#targetFor(mirror);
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

  #targetFor(mirror) {
    if (!this.#targets.has(mirror)) {
      const { width, height } = mirror.geometry.parameters;
      const target = new T.WebGLRenderTarget(
        Math.round(width * PIXELS_PER_METRE),
        Math.round(height * PIXELS_PER_METRE),
      );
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
