import * as T from 'three';

/** Instances repeated static boxes by finish to reduce draw calls. */
export function batchBoxes(group) {
  const batches = new Map();
  for (const obj of group.children.slice()) {
    if (!obj.isMesh || obj.geometry.type !== 'BoxGeometry' || Array.isArray(obj.material) || obj.material.transparent)
      continue;
    const key = obj.geometry.uuid + obj.material.uuid + obj.castShadow + obj.receiveShadow;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(obj);
  }
  for (const parts of batches.values()) {
    if (parts.length < 3) continue;
    const first = parts[0],
      batch = new T.InstancedMesh(first.geometry, first.material, parts.length);
    batch.frustumCulled = false;
    batch.castShadow = first.castShadow;
    batch.receiveShadow = first.receiveShadow;
    parts.forEach((obj, i) => {
      obj.updateMatrix();
      batch.setMatrixAt(i, obj.matrix);
      group.remove(obj);
    });
    group.add(batch);
  }
}
