import * as T from 'three';

function bytes(encoded) {
  return Uint8Array.from(atob(encoded), (ch) => ch.charCodeAt(0));
}

/**
 * Geometry of one batch of a model made in Blender (see tools/make_kitchen.py).
 * Each vertex stores a 0.2 mm position (relative to the batch's `origin`, if
 * any), a normal and baked occlusion, which
 * becomes a grey vertex colour. With `projectUv`, faces also get world-space
 * UVs in metres, projected along their main axis, so tiling finishes apply.
 * `occlusion` scales the baked shadow: 1 as baked, 0 none.
 */
export function bakedGeometry(part, { projectUv = false, occlusion = 1 } = {}) {
  const packed = bytes(part.v),
    view = new DataView(packed.buffer),
    count = packed.length / 10;
  const positions = new Float32Array(count * 3),
    normals = new Int8Array(count * 3),
    colors = new Uint8Array(count * 3);
  // Newer models store each batch relative to an origin, to reach the whole house.
  const origin = part.origin ?? [0, 0, 0];
  for (let i = 0; i < count; i++) {
    for (let axis = 0; axis < 3; axis++) {
      positions[i * 3 + axis] = origin[axis] + view.getInt16(i * 10 + axis * 2, true) / 5000;
      normals[i * 3 + axis] = view.getInt8(i * 10 + 6 + axis);
      colors[i * 3 + axis] = 255 - occlusion * (255 - packed[i * 10 + 9]);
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

/**
 * Adds every batch of a baked model to the storey, one material per name.
 * `extras` adds material settings by name, `finishes` registers realistic
 * finishes, `glossy` names the materials that reflect the room, and
 * `occlusion` softens the baked shadow of some materials (1 as baked).
 */
export function addBakedModel(
  model,
  label,
  { mat, mesh, finish, reflectiveFinishes },
  { extras = {}, finishes = {}, glossy = [], occlusion = {} },
) {
  const materials = new Map();
  for (const part of model) {
    if (!materials.has(part.name)) {
      const m = mat(parseInt(part.color, 16), {
        roughness: part.rough,
        metalness: part.metal,
        vertexColors: true,
        ...extras[part.name],
      });
      if (m.map) m.color.setHex(0xffffff);
      if (finishes[part.name]) finish(finishes[part.name], m);
      if (glossy.includes(part.name)) reflectiveFinishes.push(m);
      materials.set(part.name, m);
    }
    const geometry = bakedGeometry(part, { projectUv: true, occlusion: occlusion[part.name] ?? 1 });
    mesh(geometry, materials.get(part.name), 0, 0, 0).name = `${label} · ${part.name}`;
  }
  return materials;
}

/** A copy of `texture` repeating every 1/`perMetre` metres in world-space UVs. */
export function tiled(texture, perMetre) {
  const copy = texture.clone();
  copy.repeat.set(perMetre, perMetre);
  copy.needsUpdate = true;
  return copy;
}
