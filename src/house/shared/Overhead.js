import * as T from 'three';
import { H } from '../constants.js';

const CEILING = H - 0.004;
const WARM_WHITE = 0xffdcb4;
const FRAME = 0.092,
  APERTURE = 0.031;

function frameGeometry() {
  const s = FRAME / 2,
    outline = new T.Shape(
      [
        [-s, -s],
        [s, -s],
        [s, s],
        [-s, s],
      ].map(([x, y]) => new T.Vector2(x, y)),
    );
  outline.holes.push(new T.Path().absarc(0, 0, APERTURE, 0, Math.PI * 2, true));
  return new T.ExtrudeGeometry(outline, {
    depth: 0.007,
    bevelSize: 0.0015,
    bevelThickness: 0.0015,
    bevelSegments: 2,
    curveSegments: 28,
  });
}

/** Soft disc of light below one spot. */
function poolTexture() {
  const canvas = document.createElement('canvas'),
    size = (canvas.width = canvas.height = 128),
    g = canvas.getContext('2d');
  const glow = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, level] of [
    [0, 1],
    [0.25, 0.8],
    [0.5, 0.36],
    [0.75, 0.09],
    [1, 0],
  ])
    glow.addColorStop(at, `rgba(255,255,255,${level})`);
  g.fillStyle = glow;
  g.fillRect(0, 0, size, size);
  return new T.CanvasTexture(canvas);
}

/** Geometry and materials shared by the ceilings and GU10 spots of both storeys. */
export function createOverheadMaterials() {
  return {
    ceiling: new T.MeshStandardMaterial({ color: 0xf6f4ee, roughness: 1, shadowSide: T.DoubleSide }),
    frame: new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42 }),
    reflector: new T.MeshStandardMaterial({ color: 0xb9bbbd, roughness: 0.25, metalness: 0.6, side: T.DoubleSide }),
    lamp: new T.MeshStandardMaterial({
      color: 0xfff6e8,
      emissive: WARM_WHITE,
      emissiveIntensity: 0.12,
      roughness: 0.3,
    }),
    pool: new T.MeshBasicMaterial({
      map: poolTexture(),
      color: 0x070502,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    frameGeometry: frameGeometry(),
    reflectorGeometry: new T.CylinderGeometry(0.024, APERTURE, 0.0075, 28, 1, true),
    lampGeometry: new T.CylinderGeometry(0.0245, 0.0245, 0.002, 28),
    poolGeometry: new T.PlaneGeometry(2.1, 2.1),
  };
}

/**
 * Ceiling of one storey with recessed GU10 spots. Only interior cameras see it,
 * so the dollhouse view stays open from above while still lit in the evening.
 */
export class Overhead {
  constructor(scene, materials, lamps) {
    Object.assign(this, { scene, materials, lamps, group: new T.Group() });
    this.group.visible = false;
    scene.add(this.group);
    lamps.glows.push(materials.lamp);
  }

  get visible() {
    return this.group.visible;
  }
  set visible(visible) {
    this.group.visible = visible;
  }

  /** The outline should reach slightly into the walls so no light shows along the edge. */
  ceiling(points) {
    const shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, z)));
    const part = new T.Mesh(new T.ShapeGeometry(shape), this.materials.ceiling);
    part.rotation.x = Math.PI / 2;
    part.position.y = CEILING;
    part.castShadow = part.receiveShadow = true;
    this.group.add(part);
  }

  /** One switched group of spots, given as [x, z] points. A single wide light stands in for the group. */
  spots(points, { level = 1.5, reach = 1.12 } = {}) {
    const { materials: m, scene, group, lamps } = this,
      at = new T.Object3D();
    const place = (parent, geometry, material, y, tilt) => {
      const batch = new T.InstancedMesh(geometry, material, points.length);
      points.forEach(([x, z], i) => {
        at.position.set(x, y, z);
        at.rotation.x = tilt;
        at.updateMatrix();
        batch.setMatrixAt(i, at.matrix);
      });
      batch.frustumCulled = false;
      parent.add(batch);
      return batch;
    };
    place(group, m.frameGeometry, m.frame, CEILING, Math.PI / 2);
    place(group, m.reflectorGeometry, m.reflector, CEILING - 0.005, 0);
    place(group, m.lampGeometry, m.lamp, CEILING - 0.003, 0);
    const pools = place(scene, m.poolGeometry, m.pool, 0.006, -Math.PI / 2);
    pools.renderOrder = 2;
    lamps.eveningOnly.push(pools);

    const [x, z] = [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
    const light = new T.SpotLight(WARM_WHITE, 0, 5.2, reach, 1, 1.1);
    light.position.set(x, CEILING - 0.02, z);
    light.target.position.set(x, 0, z);
    light.userData.level = level;
    scene.add(light, light.target);
    lamps.lights.push(light);
  }
}
