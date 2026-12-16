import { bakedGeometry } from '../shared/bakedModel.js';

/**
 * Kitchen modelled in Blender by tools/make_kitchen.py, with its soft shadows
 * baked in: cabinets, worktops, sink, hob, fridge, ovens and worktop styling.
 * Edit the kitchen there and re-run it; this only styles each batch by name.
 */
export function buildKitchen({ kitchenModel, mat, mesh, granite, brushed, finish, reflectiveFinishes, barrier }) {
  const extras = {
    'Preto Angola': { map: tiled(granite.map, 2.5) },
    'Brushed steel': { roughnessMap: tiled(brushed.roughnessMap, 1) },
  };
  const finishes = { 'Cream lacquer': 'matte', 'Preto Angola': 'stone', Oak: 'joinery' };
  const glossy = ['Preto Angola', 'Splashback glass', 'Brushed steel', 'Polished steel', 'Black glass', 'Oven window'];
  const materials = new Map();
  for (const part of kitchenModel) {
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
    mesh(bakedGeometry(part, { projectUv: true }), materials.get(part.name), 0, 0, 0).name = 'Kitchen · ' + part.name;
  }
  // The fridge and the tall cupboard block walking, as full-height units.
  barrier(0.31, 1.95, 0.6, 1.06, 0);
  barrier(0.31, 0.72, 0.6, 1.24, 0);
}

/** A copy of `texture` repeating every 1/`perMetre` metres in world-space UVs. */
function tiled(texture, perMetre) {
  const copy = texture.clone();
  copy.repeat.set(perMetre, perMetre);
  copy.needsUpdate = true;
  return copy;
}
