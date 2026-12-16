import { addBakedModel } from '../shared/bakedModel.js';

/**
 * Laundry, facing the appliance wall: sink cabinet, washer and dryer under one
 * oak worktop, and a shelf above. These are modelled in Blender by
 * tools/make_laundry.py with baked soft shadows; the heat pump is drawn here.
 */
export function buildLaundry(floor) {
  const { mat, reflectiveFinishes, barrier, steel, cylinder, contact, laundryModel } = floor;
  addBakedModel(laundryModel, 'Laundry', floor, {
    extras: { 'Door glass': { transparent: true, opacity: 0.35, depthWrite: false } },
    // The drum sits deep behind the door glass, which darkens its bake too much.
    occlusion: { 'Drum steel': 0.6 },
    finishes: { Oak: 'joinery', 'Cabinet white': 'lacquer', Towel: 'cloth' },
    glossy: ['Appliance white', 'Ceramic tub', 'Chrome', 'Drum steel', 'Door glass', 'Brushed brass', 'Bottle', 'Marble'],
  });
  for (const x of [-0.5, 0.12]) {
    barrier(x, -2.34, 0.596, 0.6, 0);
    contact(x, 0.006, -2.33, 0.79, 0.78);
  }
  barrier(-1.12, -2.34, 0.6, 0.6, 0);
  // Keep the heat pump in the office-side corner.
  const enamel = mat(0xfaf9f4, { roughness: 0.27 });
  reflectiveFinishes.push(enamel);
  cylinder(0.345, 0.79, -0.445, 0.26, 0.26, 1.58, enamel);
  barrier(0.345, -0.445, 0.52, 0.52, 0);
  for (const dx of [-0.11, 0.11]) cylinder(0.345 + dx, 1.685, -0.445, 0.013, 0.013, 0.21, steel);
}
