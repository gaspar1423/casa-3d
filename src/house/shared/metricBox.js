import * as T from 'three';

/** Box whose UVs are in metres, so textures keep their real size on every face. */
export function metricBox(w, h, d) {
  const geometry = new T.BoxGeometry(w, h, d),
    { uv, normal } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    const across = Math.abs(normal.getX(i)) > 0.5 ? d : w,
      up = Math.abs(normal.getY(i)) > 0.5 ? d : h;
    uv.setXY(i, uv.getX(i) * across, uv.getY(i) * up);
  }
  return geometry;
}
