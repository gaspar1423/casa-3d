import * as T from 'three';

/**
 * Office furniture modelled in Blender. The model holds one batch per material;
 * each vertex stores a 0.2 mm position, a normal and baked occlusion.
 */
export function buildOffice({ officeModel, loadTexture, mat, mesh, windowFill, barrier, scene, lampLights }) {
  function officeTexture(name) {
    const texture = loadTexture('assets/textures/office-' + name + '.jpg');
    if (name.endsWith('-color')) texture.encoding = T.sRGBEncoding;
    if (!name.startsWith('screen')) texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.anisotropy = 4;
    return texture;
  }
  function bytes(encoded) {
    return Uint8Array.from(atob(encoded), (ch) => ch.charCodeAt(0));
  }
  for (const part of officeModel) {
    const packed = bytes(part.v),
      view = new DataView(packed.buffer),
      count = packed.length / 10;
    const positions = new Float32Array(count * 3),
      normals = new Int8Array(count * 3),
      colors = new Uint8Array(count * 3);
    for (let i = 0; i < count; i++) {
      for (let axis = 0; axis < 3; axis++) {
        positions[i * 3 + axis] = view.getInt16(i * 10 + axis * 2, true) / 5000;
        normals[i * 3 + axis] = view.getInt8(i * 10 + 6 + axis);
        colors[i * 3 + axis] = packed[i * 10 + 9];
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(positions, 3));
    geo.setAttribute('normal', new T.BufferAttribute(normals, 3, true));
    geo.setAttribute('color', new T.BufferAttribute(colors, 3, true));
    geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(part.i).buffer), 1));
    const coating = mat(parseInt(part.color, 16), { roughness: part.rough, metalness: part.metal, vertexColors: true });
    const kind = part.name.startsWith('Oiled European oak')
      ? 'oak'
      : part.name === 'Woven ash upholstery'
        ? 'fabric'
        : part.name === 'Glass display'
          ? 'screen'
          : null;
    if (kind) {
      const uv = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        const [x, y, z] = positions.subarray(i * 3, i * 3 + 3);
        if (kind === 'screen') {
          uv[2 * i] = (x - 2.03) / 1.64;
          uv[2 * i + 1] = (y - 0.98) / 0.36;
        } else if (kind === 'oak') {
          uv[2 * i] = x / 1.7;
          uv[2 * i + 1] = -z / 0.64;
        } else {
          uv[2 * i] = x / 0.125;
          uv[2 * i + 1] = (y - z) / 0.125;
        }
      }
      geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
      coating.color.setHex(0xffffff);
      coating.map = officeTexture(kind + '-color');
      if (kind === 'screen') {
        coating.emissiveMap = coating.map;
        coating.emissive.setHex(0xffffff);
        coating.emissiveIntensity = 0.6;
      } else {
        coating.bumpMap = officeTexture(kind + '-bump');
        coating.bumpScale = kind === 'oak' ? 0.00045 : 0.00028;
      }
    }
    if (part.name.startsWith('Satin leaf')) coating.side = T.DoubleSide;
    const piece = mesh(geo, coating, 0, 0, 0);
    piece.name = 'Office · ' + part.name;
  }
  windowFill(5.08, -1.32, 0.83, 2.1, Math.PI / 2);
  const deskLight = new T.PointLight(0xffcb92, 0, 1.1, 2);
  deskLight.position.set(3.425, 0.962, -2.35);
  scene.add(deskLight);
  lampLights.push(deskLight);
  for (const center of [-1.85, -1.05]) barrier(0.957, center, 0.28, 0.8, 0);
}
