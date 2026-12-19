/** Camera used for each reference photo: level, position, direction, vertical field of view. */
export const shots = {
  garage: ['Garage · Piso 0', 'upper', [-15.55, 1.32, 5.3], [1, -0.027, 0.012], 41],
  kitchen: ['Kitchen from the living room', 'lower', [2.65, 1.32, 8.92], [0.025, -0.103, -1], 44],
  // Just above the island top, as in the photo, whose foreground is the worktop.
  living: ['Living room from the kitchen', 'lower', [2.64, 1.22, 2.56], [0.011, -0.045, 1], 48],
  bath: ['Suite bathroom · Piso 0', 'upper', [-1.49, 1.38, 9.04], [0.015, -0.29, 1], 76],
  wc: ['Bathroom · Piso −1', 'lower', [-1.71, 1.21, 1.915], [1, -0.32, 0.045], 82],
  // From the foot of the hall, like the photo, which shows the whole flight.
  hall: ['Stair hall · Piso −1', 'lower', [-2.25, 1.4, 9.05], [-0.13, -0.07, -1], 62],
  stairs: ['Stair hall from the exterior door · Piso −1', 'lower', [-2.37, 1.42, -0.28], [-0.045, -0.115, 1], 60],
  laundry: ['Laundry · Piso −1', 'lower', [-0.54, 1.36, -0.16], [0.018, -0.13, -1], 66],
  office: ['Office from the doorway', 'lower', [4.62, 1.39, -0.18], [-0.61, -0.22, -1], 65],
  // Just past the barbecue's side wall, which the photo shows in the corner.
  pool: ['Pool from the barbecue', 'lower', [8.2, 1.6, 11.05], [0.3, -0.16, -1], 56],
  grill: ['Barbecue from the pool', 'lower', [9.92, 1.58, 1.02], [-0.08, -0.14, 1], 52],
};
