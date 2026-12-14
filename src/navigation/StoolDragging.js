import * as T from 'three';

const AREA = { x: [1.52, 4.04], z: [3.18, 4.04] };
const MIN_GAP = 0.42;

/** Lets the island stools be dragged in the dollhouse view of Piso -1. */
export class StoolDragging {
  #ray = new T.Raycaster();
  #plane = new T.Plane();
  #offset = new T.Vector3();
  #drag = null;

  constructor(view, stools) {
    Object.assign(this, { view, stools });
    const { canvas } = view;
    canvas.addEventListener('pointerdown', (e) => this.#grab(e), true);
    canvas.addEventListener('pointermove', (e) => this.#move(e), true);
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      canvas.addEventListener(event, (e) => this.#release(e), true);
  }

  #aim(e) {
    const r = this.view.canvas.getBoundingClientRect();
    const pointer = new T.Vector2((2 * (e.clientX - r.left)) / r.width - 1, 1 - (2 * (e.clientY - r.top)) / r.height);
    this.#ray.setFromCamera(pointer, this.view.camera);
  }

  #grab(e) {
    const { view } = this;
    if (view.inside || view.mode !== 'lower' || e.button !== 0 || this.#drag) return;
    this.#aim(e);
    const hit = this.#ray.intersectObjects(this.stools, true)[0];
    if (!hit) return;
    this.#drag = { id: e.pointerId, stool: hit.object.parent };
    this.#plane.setFromNormalAndCoplanarPoint(new T.Vector3(0, 1, 0), hit.point);
    this.#offset.copy(this.#drag.stool.position).sub(hit.point);
    view.orbit.enabled = false;
    view.canvas.setPointerCapture(e.pointerId);
    view.canvas.style.cursor = 'grabbing';
    e.stopImmediatePropagation();
    e.preventDefault();
  }

  #move(e) {
    if (this.#drag?.id !== e.pointerId) return;
    this.#aim(e);
    const point = new T.Vector3();
    if (this.#ray.ray.intersectPlane(this.#plane, point)) {
      point.add(this.#offset);
      this.#place(this.#drag.stool, point.x, point.z);
    }
    e.stopImmediatePropagation();
  }

  #place(stool, x, z) {
    x = T.MathUtils.clamp(x, ...AREA.x);
    z = T.MathUtils.clamp(z, ...AREA.z);
    const clear = this.stools.every((o) => o === stool || Math.hypot(x - o.position.x, z - o.position.z) >= MIN_GAP);
    if (!clear) return;
    stool.position.set(x, 0, z);
    this.view.refresh();
  }

  #release(e) {
    if (this.#drag?.id !== e.pointerId) return;
    this.#drag = null;
    const { canvas, orbit } = this.view;
    orbit.enabled = true;
    canvas.style.cursor = '';
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    e.stopImmediatePropagation();
  }
}
