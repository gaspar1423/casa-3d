import * as T from 'three';

const PLANK_TILE = [3.66, 1.8];
const FABRIC_TILE = 0.16;
const CONCRETE_TILE = 2;
const CALACATTA_TILE = 2.4;

function tiled(texture, width, height, color = false) {
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(1 / width, 1 / height);
  texture.anisotropy = 8;
  if (color) texture.encoding = T.sRGBEncoding;
  return texture;
}

/** Warm oak vinyl planks, 1220 x 180 mm. Surface UVs are in metres. */
export function createOakVinyl(loadTexture) {
  const relief = tiled(loadTexture('assets/textures/oak-vinyl-relief.jpg'), ...PLANK_TILE);
  const material = new T.MeshStandardMaterial({
    map: tiled(loadTexture('assets/textures/oak-vinyl-color.jpg'), ...PLANK_TILE, true),
    bumpMap: relief,
    bumpScale: 0.0016,
    roughnessMap: relief,
    roughness: 0.62,
  });
  // Satin wear layer: a soft reflection of the windows, a little weaker than glass or metal.
  material.userData.reflectivity = 0.85;
  return material;
}

/** Smooth cast concrete for outdoor floors and steps. Surface UVs are in metres. */
export function createConcrete(loadTexture) {
  return new T.MeshStandardMaterial({
    map: tiled(loadTexture('assets/textures/concrete-color.jpg'), CONCRETE_TILE, CONCRETE_TILE, true),
    bumpMap: tiled(loadTexture('assets/textures/concrete-relief.jpg'), CONCRETE_TILE, CONCRETE_TILE),
    bumpScale: 0.002,
    roughness: 0.92,
  });
}

/** Polished Calacatta Gold wall tiles, 800 x 800 mm. Surface UVs are in metres. */
export function createCalacatta(loadTexture) {
  const material = new T.MeshStandardMaterial({
    map: tiled(loadTexture('assets/textures/calacatta-gold.jpg'), CALACATTA_TILE, CALACATTA_TILE, true),
    roughness: 0.2,
  });
  material.userData.reflectivity = 0.85;
  return material;
}

/** Factory for upholstery in different tints that shares one woven texture. */
export function createUpholstery(loadTexture) {
  const map = tiled(loadTexture('assets/textures/sofa-fabric-color.jpg'), FABRIC_TILE, FABRIC_TILE, true);
  const bumpMap = tiled(loadTexture('assets/textures/sofa-fabric-relief.jpg'), FABRIC_TILE, FABRIC_TILE);
  return (tint = 0xffffff, extra = {}) =>
    new T.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.0012,
      roughness: 0.96,
      color: new T.Color(tint).convertSRGBToLinear(),
      ...extra,
    });
}
