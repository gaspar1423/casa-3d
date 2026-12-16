import * as T from 'three';
import { OrbitControls } from '../../vendor/OrbitControls.js';
import { H, rise } from '../house/constants.js';
import { AdaptiveResolution } from './AdaptiveResolution.js';
import { createRoomReflections, createSurroundings } from './lighting.js';
import { MirrorRenderer } from './MirrorRenderer.js';

const isNarrow = () => innerWidth < 780;

/** Owns the renderer and cameras: which floors are shown, from where, and when to redraw. */
export class HouseView {
  mode = 'both';
  inside = false;
  evening = false;
  #dirty = true;
  #frameListeners = [];

  constructor(stage, house) {
    Object.assign(this, { stage, house });
    const renderer = (this.renderer = new T.WebGLRenderer({ antialias: true }));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const reflections = createRoomReflections(renderer);
    if (reflections) house.finishes.setEnvironment(reflections, house.root);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    stage.appendChild(renderer.domElement);
    this.resolution = new AdaptiveResolution(renderer);
    this.surroundings = createSurroundings(house.root);

    this.camera = new T.OrthographicCamera(-14, 14, 12, -12, 0.1, 160);
    this.orbit = new OrbitControls(this.camera, renderer.domElement);
    Object.assign(this.orbit, { enableDamping: true, minZoom: 0.45, maxZoom: 8, maxPolarAngle: Math.PI * 0.495 });
    this.eye = new T.PerspectiveCamera(67, innerWidth / innerHeight, 0.035, 65);
    this.look = new OrbitControls(this.eye, renderer.domElement);
    Object.assign(this.look, {
      enabled: false,
      enablePan: false,
      enableZoom: false,
      minPolarAngle: 0.45,
      maxPolarAngle: 2.65,
    });
    for (const control of [this.orbit, this.look]) control.addEventListener('change', () => this.invalidate());

    this.frame = new MirrorRenderer(renderer, house);
    this.refresh();
  }

  get canvas() {
    return this.renderer.domElement;
  }
  get activeCamera() {
    return this.inside ? this.eye : this.camera;
  }

  /** Redraw on the next frame. */
  invalidate() {
    this.#dirty = true;
  }

  /** Redraw and update shadows, after something in the house moved or changed. */
  refresh() {
    this.#dirty = true;
    this.renderer.shadowMap.needsUpdate = true;
  }

  /** `before` runs every frame; `after` only when a frame was drawn. */
  onFrame({ before = () => {}, after = () => {} }) {
    this.#frameListeners.push({ before, after });
  }

  /** Shows one storey or both in the dollhouse view. */
  select(mode) {
    const { upper, lower } = this.house;
    this.setInterior(false);
    this.mode = mode;
    upper.visible = mode !== 'lower';
    lower.visible = mode !== 'upper';
    this.surroundings.groundCover.visible = !lower.visible;
    this.fit();
  }

  setInterior(inside) {
    if (!inside) this.setFieldOfView(67);
    this.inside = inside;
    this.#showCeilings(inside);
    this.look.enabled = inside;
    this.orbit.enabled = !inside;
    this.refresh();
  }

  /** Ceilings belong to interior views; the dollhouse stays open from above. */
  #showCeilings(visible) {
    for (const ceiling of this.#ceilings) ceiling.visible = visible;
  }

  get #ceilings() {
    return [this.house.top.overhead, this.house.bottom.overhead];
  }

  setFieldOfView(degrees) {
    this.eye.fov = degrees;
    this.eye.updateProjectionMatrix();
  }

  setEvening(evening) {
    this.evening = evening;
    this.house.lamps.setEvening(evening);
    this.house.finishes.setEvening(evening);
    this.surroundings.setEvening(evening, this.renderer);
    this.refresh();
  }

  setRealistic(realistic) {
    this.house.finishes.setRealistic(realistic);
    this.invalidate();
  }

  showLivingRoom() {
    this.select('lower');
    this.setInterior(true);
    this.setFieldOfView(44);
    this.eye.position.set(2.65, 1.32, 8.92);
    this.look.target.copy(this.eye.position).addScaledVector(new T.Vector3(0.025, -0.103, -1).normalize(), 0.024);
    this.look.update();
  }

  showKitchen() {
    this.select('lower');
    const { camera, orbit } = this;
    orbit.target.set(2.65, 1.15, 2.45);
    camera.position.copy(orbit.target).add(new T.Vector3(3.4, 5.7, 6.2));
    camera.zoom = Math.min(orbit.maxZoom, (camera.right - camera.left) / 7.8, (camera.top - camera.bottom) / 6.8);
    camera.updateProjectionMatrix();
    orbit.update();
  }

  /** Frames the visible storeys in the dollhouse camera. */
  fit(topDown = false) {
    const { house, camera, orbit, mode } = this,
      { exteriorStair } = house;
    this.invalidate();
    const bounds = new T.Box3(),
      center = new T.Vector3(),
      corner = new T.Vector3();
    if (house.upper.visible) bounds.union(house.bounds.upper);
    if (house.lower.visible) bounds.union(house.bounds.lower);
    bounds.expandByObject(house.flight);
    bounds.expandByPoint(new T.Vector3(exteriorStair.landingLeft, 0, exteriorStair.farZ));
    bounds.expandByPoint(new T.Vector3(exteriorStair.runStart, rise + 1, exteriorStair.frontZ + 0.7));
    bounds.getCenter(center);
    orbit.target.copy(center);
    camera.position.copy(center).add(this.#dollhouseOffset(topDown));
    camera.zoom = 1;
    orbit.update();
    camera.updateMatrixWorld(true);
    const aspect = this.width / this.height;
    let extent = 0;
    for (const x of [bounds.min.x, bounds.max.x])
      for (const y of [bounds.min.y, bounds.max.y])
        for (const z of [bounds.min.z, bounds.max.z]) {
          corner.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
          extent = Math.max(extent, Math.abs(corner.y), Math.abs(corner.x) / aspect);
        }
    extent *= mode === 'lower' ? (isNarrow() ? 1.065 : 1.035) : isNarrow() ? (mode === 'both' ? 1.08 : 1.26) : 1.08;
    Object.assign(camera, { left: -extent * aspect, right: extent * aspect, top: extent, bottom: -extent });
    camera.updateProjectionMatrix();
  }

  #dollhouseOffset(topDown) {
    if (topDown) return new T.Vector3(0, 38, 0.001);
    // Phones are tall, so the house is turned to run up the screen.
    if (isNarrow() && this.mode !== 'upper') return new T.Vector3(23, 26, 7);
    if (this.mode === 'lower') return new T.Vector3(6, 27, 19);
    return new T.Vector3(14, this.mode === 'both' ? 14 : 24, 19);
  }

  resize(keepCamera = false) {
    const { stage, renderer, eye, camera } = this;
    this.width = stage.clientWidth || innerWidth;
    this.height = stage.clientHeight || innerHeight;
    renderer.setSize(this.width, this.height);
    eye.aspect = this.width / this.height;
    eye.updateProjectionMatrix();
    if (!this.inside) {
      if (keepCamera) {
        camera.right = (camera.top * this.width) / this.height;
        camera.left = -camera.right;
        camera.updateProjectionMatrix();
      } else this.fit();
    }
    this.invalidate();
  }

  /** Draws one still of the house onto a 2D canvas, then restores the live view. */
  captureStill(canvas, { level, position, direction, fov, aspect, showUpper, closeLaundryDoor }) {
    const { house, renderer, surroundings } = this,
      { upper, lower } = house;
    const group = house[level],
      laundryDoor = lower.userData.laundryLeaf;
    const camera = new T.PerspectiveCamera(fov, aspect, 0.035, 65);
    camera.position.set(...position).add(group.position);
    camera.lookAt(camera.position.clone().add(new T.Vector3(...direction)));
    canvas.width = Math.min(1280, Math.round(1280 * aspect));
    canvas.height = Math.round(canvas.width / aspect);
    const size = renderer.getSize(new T.Vector2()),
      ratio = renderer.getPixelRatio();
    const layers = [upper, lower, surroundings.groundCover, ...this.#ceilings],
      visible = layers.map((o) => o.visible);
    const doorAngle = laundryDoor.rotation.y;
    try {
      if (closeLaundryDoor) laundryDoor.rotation.y = 0;
      upper.visible = level === 'upper' || showUpper;
      lower.visible = level === 'lower';
      surroundings.groundCover.visible = !lower.visible;
      this.#showCeilings(true);
      renderer.setPixelRatio(1);
      renderer.setSize(canvas.width, canvas.height, false);
      this.refresh();
      this.frame.render(camera);
      canvas.getContext('2d').drawImage(renderer.domElement, 0, 0);
    } finally {
      laundryDoor.rotation.y = doorAngle;
      layers.forEach((o, i) => (o.visible = visible[i]));
      renderer.setPixelRatio(ratio);
      renderer.setSize(size.x, size.y, false);
      this.refresh();
    }
  }

  start() {
    const draw = (now = 0) => {
      requestAnimationFrame(draw);
      for (const listener of this.#frameListeners) listener.before(now);
      if (!this.inside) this.orbit.update();
      if (!this.#dirty && this.resolution.recover(now)) this.#dirty = true;
      if (!this.#dirty) return;
      this.resolution.frame(now);
      this.#dirty = false;
      this.frame.render(this.activeCamera);
      for (const listener of this.#frameListeners) listener.after();
    };
    draw();
  }
}
