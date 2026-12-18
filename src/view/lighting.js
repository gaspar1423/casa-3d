import * as T from 'three';
import { pool } from '../house/constants.js';

const DAY = { background: 0xeae8e1, sky: 0xfff8ec, skyLevel: 0.42, sun: 1.25, exposure: 1.05, shadow: 0.3 };
const EVENING = { background: 0x444953, sky: 0xb9c9e3, skyLevel: 0.29, sun: 0.09, exposure: 1.12, shadow: 0 };

/** Sky, sun and ground around the house. */
export function createSurroundings(root) {
  root.background = new T.Color(DAY.background);
  const sky = new T.HemisphereLight(DAY.sky, 0xe0d6c6, DAY.skyLevel);
  const sun = new T.DirectionalLight(0xffe1b5, DAY.sun);
  sun.position.set(18, 14, -12);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.02;
  // Soft-edged, like a large low sun (VSM shadows, see HouseView).
  sun.shadow.radius = 7;
  sun.shadow.bias = -0.0004;

  const outline = new T.Shape();
  outline.moveTo(-80, -80);
  outline.lineTo(80, -80);
  outline.lineTo(80, 80);
  outline.lineTo(-80, 80);
  outline.closePath();
  const poolCut = new T.Path();
  poolCut.moveTo(pool.x, -pool.z);
  poolCut.lineTo(pool.x + pool.w, -pool.z);
  poolCut.lineTo(pool.x + pool.w, -pool.z - pool.d);
  poolCut.lineTo(pool.x, -pool.z - pool.d);
  poolCut.closePath();
  outline.holes.push(poolCut);
  // A seamless backdrop: the ground is unlit in the background's own colour, so it has no
  // horizon, and only the shadows on it show. The canvas clears to the background colour
  // as it is, while materials are encoded to sRGB, hence the conversion.
  const backdrop = new T.MeshBasicMaterial({ toneMapped: false }),
    shade = new T.ShadowMaterial({ color: 0x4a463f, opacity: DAY.shadow });
  const plane = (geometry, material, y) => {
    const mesh = new T.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    return mesh;
  };
  const outlineGeometry = new T.ShapeGeometry(outline),
    ground = plane(outlineGeometry, backdrop, -0.15),
    shadows = plane(outlineGeometry, shade, -0.148);
  shadows.receiveShadow = true;
  // Closes the pool opening while Piso -1 is hidden.
  const groundCover = new T.Group();
  groundCover.add(plane(new T.PlaneGeometry(pool.w, pool.d), backdrop, -0.15));
  groundCover.add(plane(new T.PlaneGeometry(pool.w, pool.d), shade, -0.148));
  groundCover.children[1].receiveShadow = true;
  groundCover.position.set(pool.x + pool.w / 2, 0, pool.z + pool.d / 2);
  groundCover.visible = false;
  root.add(sky, sun, ground, shadows, groundCover);
  const setBackground = (hex) => {
    root.background.setHex(hex);
    backdrop.color.setHex(hex).convertSRGBToLinear();
  };
  setBackground(DAY.background);

  return {
    groundCover,
    setEvening(evening, renderer) {
      const look = evening ? EVENING : DAY;
      setBackground(look.background);
      shade.opacity = look.shadow;
      sky.color.setHex(look.sky);
      sky.intensity = look.skyLevel;
      sun.intensity = look.sun;
      renderer.toneMappingExposure = look.exposure;
    },
  };
}

/** Bakes window, ceiling and floor light once, for reflections and soft daylight. */
export function createRoomReflections(renderer) {
  if (!renderer.capabilities.isWebGL2 && !renderer.extensions.has('EXT_shader_texture_lod')) return null;
  const studio = new T.Scene();
  studio.background = new T.Color(0.23, 0.22, 0.205);
  const geometry = new T.PlaneGeometry(1, 1);
  function panel(x, y, z, w, h, color) {
    const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ color, side: T.DoubleSide }));
    mesh.scale.set(w, h, 1);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
  }
  for (const z of [-3.1, 0, 3.1]) panel(4, 0.3, z, 2.1, 2.5, new T.Color(2.4, 2.23, 1.98));
  panel(0, 3.3, 0, 9, 10, new T.Color(0.74, 0.72, 0.69));
  panel(0, -2.5, 0, 12, 12, new T.Color(0.5, 0.45, 0.385));
  panel(-4, 0.2, 0, 6, 3, new T.Color(0.44, 0.4, 0.34));
  const generator = new T.PMREMGenerator(renderer);
  const target = generator.fromScene(studio, 0.035, 0.1, 30);
  generator.dispose();
  geometry.dispose();
  studio.children.forEach((object) => object.material.dispose());
  return target.texture;
}
