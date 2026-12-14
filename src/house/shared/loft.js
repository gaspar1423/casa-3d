import * as T from 'three';

/** Closed outline between an ellipse (power 2) and a rectangle (high power). */
export function roundedOutline(halfWidth, halfDepth, power, segments = 72) {
  return Array.from({ length: segments }, (_, i) => {
    const a = (i / segments) * 2 * Math.PI,
      bend = (v) => Math.sign(v) * Math.abs(v) ** (2 / power);
    return [halfWidth * bend(Math.cos(a)), halfDepth * bend(Math.sin(a))];
  });
}

/**
 * Smooth surface through horizontal rings, for basins and baths. Each ring is
 * { w, d, y, power, shift }: half sizes, height, corner shape and offset along z.
 */
export function loft(rings, segments = 72) {
  const vertices = [],
    index = [];
  rings.forEach(({ w, d, y, power = 2, shift = 0 }, r) => {
    for (const [x, z] of roundedOutline(w, d, power, segments)) vertices.push(x, y, z + shift);
    if (!r) return;
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments,
        low = (r - 1) * segments,
        high = r * segments;
      index.push(low + i, high + i, low + j, low + j, high + i, high + j);
    }
  });
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
