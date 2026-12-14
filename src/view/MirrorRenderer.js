import * as T from 'three';
import { seesMirror } from './sight.js';

const PIXELS_PER_METRE = 480;
const TINT = 0xf7f9f7;

/**
 * Draws a frame of the house. Adds the garage lid for cameras inside the garage and
 * gives a real reflection to each mirror the camera can see. Other mirrors, and all of
 * them in the open dollhouse, keep the plain finish they were built with.
 */
export class MirrorRenderer {
  #mirrors = [];
  #camera = new T.PerspectiveCamera();

  constructor(renderer, house) {
    Object.assign(this, { renderer, house });
    for (const storey of [house.upper, house.lower])
      for (const face of storey.userData.mirrors) this.#mirrors.push({ face, storey, plain: face.material });
  }

  render(view) {
    const { root, upper } = this.house,
      { garageLid } = upper.userData;
    const local = view.position.clone().sub(upper.position);
    garageLid.visible = upper.visible && view.isPerspectiveCamera && local.x < -5.48 && local.y > 0;
    try {
      for (const mirror of this.#mirrors) mirror.face.material = mirror.plain;
      const seen = this.#mirrors.filter((mirror) => this.#isSeen(view, mirror));
      for (const mirror of seen) this.#reflect(view, mirror);
      for (const mirror of seen) mirror.face.material = mirror.reflection;
      this.renderer.render(root, view);
    } finally {
      garageLid.visible = false;
    }
  }

  #isSeen(view, { face, storey }) {
    const indoors = this.house.bottom.overhead.visible;
    return indoors && storey.visible && seesMirror(view, face, storey);
  }

  /** Renders the room from behind the glass, through the outline of the mirror. */
  #reflect(view, mirror) {
    const { face } = mirror,
      { width, height } = face.geometry.parameters,
      halfW = width / 2,
      halfH = height / 2,
      p = face.worldToLocal(view.position.clone()),
      camera = this.#camera;
    this.#prepare(mirror);
    camera.position.copy(face.localToWorld(new T.Vector3(p.x, p.y, -p.z)));
    camera.rotation.y = face.rotation.y + Math.PI;
    camera.projectionMatrix.makePerspective(p.x - halfW, p.x + halfW, halfH - p.y, -halfH - p.y, p.z + 0.001, 48);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const previous = this.renderer.getRenderTarget();
    face.visible = false;
    try {
      this.renderer.setRenderTarget(mirror.target);
      this.renderer.render(this.house.root, camera);
    } finally {
      this.renderer.setRenderTarget(previous);
      face.visible = true;
    }
  }

  /** Creates the picture and material of a mirror the first time it is seen. */
  #prepare(mirror) {
    if (mirror.target) return;
    const { width, height } = mirror.face.geometry.parameters,
      Target = this.renderer.capabilities.isWebGL2 ? T.WebGLMultisampleRenderTarget : T.WebGLRenderTarget;
    mirror.target = new Target(Math.round(width * PIXELS_PER_METRE), Math.round(height * PIXELS_PER_METRE), {
      encoding: T.sRGBEncoding,
    });
    const { texture } = mirror.target;
    texture.repeat.x = -1;
    texture.offset.x = 1;
    // The reflected picture is already tone mapped.
    mirror.reflection = new T.MeshBasicMaterial({ map: texture, color: TINT, toneMapped: false });
  }
}
