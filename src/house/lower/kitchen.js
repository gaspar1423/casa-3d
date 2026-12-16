import { addBakedModel, tiled } from '../shared/bakedModel.js';

/**
 * Kitchen modelled in Blender by tools/make_kitchen.py, with its soft shadows
 * baked in: cabinets, worktops, sink, hob, fridge, ovens and worktop styling.
 * Edit the kitchen there and re-run it; this only styles each batch by name.
 */
export function buildKitchen(floor) {
  const { kitchenModel, granite, brushed, barrier } = floor;
  addBakedModel(kitchenModel, 'Kitchen', floor, {
    extras: {
      'Preto Angola': { map: tiled(granite.map, 2.5) },
      'Brushed steel': { roughnessMap: tiled(brushed.roughnessMap, 1) },
    },
    finishes: { 'Cream lacquer': 'matte', 'Preto Angola': 'stone', Oak: 'joinery' },
    glossy: ['Preto Angola', 'Splashback glass', 'Brushed steel', 'Polished steel', 'Black glass', 'Oven window'],
  });
  // The fridge and the tall cupboard block walking, as full-height units.
  barrier(0.31, 1.95, 0.6, 1.06, 0);
  barrier(0.31, 0.72, 0.6, 1.24, 0);
}
