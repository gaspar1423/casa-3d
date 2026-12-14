import * as T from 'three';

/** Factory for standard materials that accepts sRGB hex colours. */
export const standardFactory =
  (defaultRoughness) =>
  (color, extra = {}) =>
    new T.MeshStandardMaterial({
      color: new T.Color(color).convertSRGBToLinear(),
      roughness: defaultRoughness,
      ...extra,
    });
