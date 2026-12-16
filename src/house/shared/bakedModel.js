import * as T from 'three';

function bytes(encoded) {
  return Uint8Array.from(atob(encoded), (ch) => ch.charCodeAt(0));
}

/**
 * Geometry of one batch of a model made in Blender (see tools/make_kitchen.py).
 * Each vertex stores a 0.2 mm position, a normal and baked occlusion, which
 * becomes a grey vertex colour. With `projectUv`, faces also get world-space
 * UVs in metres, projected along their main axis, so tiling finishes apply.
 */
export function bakedGeometry(part, { projectUv = false } = {}) {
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
  if (projectUv) {
    const uv = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const [x, y, z] = positions.subarray(i * 3, i * 3 + 3);
      const [nx, ny, nz] = normals.subarray(i * 3, i * 3 + 3).map(Math.abs);
      const [u, v] = ny >= nx && ny >= nz ? [x, z] : nx >= nz ? [z, y] : [x, y];
      uv[2 * i] = u;
      uv[2 * i + 1] = v;
    }
    geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  }
  return geo;
}
