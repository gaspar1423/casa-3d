import * as T from 'three';
import { contactShadowTexture, linenTexture, windowSpillTexture } from '../../materials/textures.js';

const overlay = (map) =>
  new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

/** Materials shared by the soft furnishings of both storeys. */
export function createFurnishingMaterials() {
  return {
    contact: overlay(contactShadowTexture()),
    spill: overlay(windowSpillTexture()),
    fabric: new T.MeshStandardMaterial({ map: linenTexture(), roughness: 0.98, side: T.DoubleSide }),
  };
}

/** Curtains, lamps and floor light effects that can be placed on a storey. */
export function createFurnishings(scene, materials, lamps) {
  function contact(x, y, z, w, d) {
    const shadow = new T.Mesh(new T.PlaneGeometry(w, d), materials.contact);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, y, z);
    shadow.renderOrder = 1;
    scene.add(shadow);
    return shadow;
  }

  function lamp(x, y, z) {
    const glow = new T.MeshStandardMaterial({
      color: 0xffe6c5,
      emissive: 0xffaa56,
      emissiveIntensity: 0.12,
      side: T.DoubleSide,
    });
    const shade = new T.Mesh(new T.CylinderGeometry(0.145, 0.22, 0.23, 32, 1, true), glow);
    shade.position.set(x, y, z);
    const bulb = new T.PointLight(0xffb16a, 0, 6.8, 1.5);
    bulb.position.set(x, y - 0.1, z);
    scene.add(shade, bulb);
    lamps.glows.push(glow);
    lamps.lights.push(bulb);
  }

  function windowFill(x, z, width, reach, angle) {
    const panel = new T.Mesh(new T.PlaneGeometry(width, reach), materials.spill);
    const pivot = new T.Group();
    pivot.position.set(x, 0.005, z);
    pivot.rotation.y = angle;
    panel.rotation.x = -Math.PI / 2;
    panel.position.z = -reach / 2;
    pivot.add(panel);
    scene.add(pivot);
    lamps.daylightOnly.push(panel);
  }

  function curtains(x, start) {
    const width = 0.39,
      height = 2.37;
    for (const side of [-1, 1]) {
      const geometry = new T.PlaneGeometry(width, height, 48, 5),
        pos = geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i) / width + 0.5,
          v = pos.getY(i) / height + 0.5,
          fold = Math.cos(u * 10 * Math.PI);
        pos.setXYZ(
          i,
          0.058 * fold + 0.009 * Math.sin(v * 3 + u * 5),
          0.055 + height * v + 0.009 * (1 - v) * fold,
          side * ((u - 0.5) * width * (1 - 0.16 * v)),
        );
      }
      geometry.computeVertexNormals();
      const panel = new T.Mesh(geometry, materials.fabric);
      panel.position.set(x, 0, start + (side < 0 ? 0.015 : 2.085));
      panel.castShadow = panel.receiveShadow = true;
      scene.add(panel);
    }
  }

  return { contact, lamp, windowFill, curtains };
}
