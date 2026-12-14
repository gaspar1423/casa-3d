import { midEnd, C, sideFront, hallDoorInner, hallReturnInner, benchZ } from './layout.js';

/** Clear widths around furniture and the main bedroom routes. */
export function checkAisles() {
  // Check the clear widths of the new furniture arrangements and the main bedroom routes.
  const minAisle = 0.9144;
  const clearWidths = [
    4 - (2 + 0.89),
    3.3 - 0.024 - (1.11 + 1.02),
    6.25 - 1.02 - 4.05,
    11 - 0.024 - (8.63 + 1.02),
    midEnd - (4.05 + 0.024),
    C - sideFront - 0.024,
    Math.min(hallDoorInner, hallReturnInner) - (benchZ + 0.185),
    6.9 - 0.925 - (3.85 + 0.902),
  ];
  if (clearWidths.some((width) => width < minAisle)) throw Error('Furniture aisle below three feet');
}
