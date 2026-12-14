import { Fixture } from '../shared/Fixture.js';
import { createToilet } from '../shared/toilet.js';
import {
  L,
  t,
  bath1End,
  bath1Start,
  bath2End,
  bath2Start,
  bathRight,
  bathSlope,
  niche,
  suiteBathZ,
  tubEnd,
  tubLength,
  tubWidth,
  vanityBack,
  vanityLeft,
} from './layout.js';
import { addBasin, addDrawerFronts, CABINET, COUNTER, createVanity } from './vanity.js';
import {
  createBathMixer,
  createBathtub,
  createNiche,
  createShowerSet,
  createShowerTray,
  createTiling,
} from './wetAreas.js';

const SHOWER_WIDTH = 0.8,
  SHOWER_OPENING = 0.76,
  GLASS_TOP = 2.02;
// Turns for fixtures whose back is on the left, far or right wall of a room.
const FROM_LEFT = Math.PI / 2,
  FROM_FAR = Math.PI,
  FROM_RIGHT = -Math.PI / 2;

/** The three bathrooms of Piso 0, with the chosen sanitary ware and Calacatta wet areas. */
export function buildBathrooms(floor) {
  const { scene, box, slab, windowFill, contact, glass, gold, oak, lacquer, mirror, mirrorFace, opal, plant } = floor;

  function toilet(wallX, z) {
    createToilet(floor).placeAt(scene, wallX, z, FROM_RIGHT);
    contact(wallX - 0.3, 0.008, z, 0.79, 0.57);
  }

  /** Walk-in shower against the left wall with the mixer on the far wall. */
  function shower(start, end, windowOpening, pattern) {
    const length = end - start,
      centre = L + SHOWER_WIDTH / 2,
      edge = L + SHOWER_WIDTH - 0.012;
    createTiling(floor, SHOWER_WIDTH, { openings: windowOpening, pattern }).placeAt(scene, L, start);
    createTiling(floor, length, {
      openings: [[niche.fromMixer - niche.size, niche.sill, niche.size, niche.size]],
      pattern: pattern + 1,
    }).placeAt(scene, L, end, FROM_LEFT);
    createTiling(floor, SHOWER_WIDTH, { pattern: pattern + 2 }).placeAt(scene, L + SHOWER_WIDTH, end, FROM_FAR);
    createNiche(floor, niche).placeAt(scene, L, end - niche.fromMixer + niche.size / 2, FROM_LEFT);
    createShowerTray(floor, SHOWER_WIDTH, length).placeAt(scene, centre, end, FROM_FAR);
    createShowerSet(floor).placeAt(scene, centre, end - 0.01, FROM_FAR);

    // Fixed panel in a slim wall profile, steadied by a bar to the tiled wall.
    const panel = length - SHOWER_OPENING;
    box(edge, GLASS_TOP / 2 + 0.018, end - 0.01 - panel / 2, 0.008, GLASS_TOP - 0.035, panel, glass);
    box(edge, GLASS_TOP / 2 + 0.018, end - 0.02, 0.022, GLASS_TOP - 0.035, 0.022, gold);
    box(L + SHOWER_WIDTH / 2, GLASS_TOP + 0.006, end - panel + 0.03, SHOWER_WIDTH, 0.016, 0.016, gold);
    box(edge, GLASS_TOP - 0.012, end - panel + 0.03, 0.026, 0.05, 0.032, gold);
  }

  // Bathroom 1: shower on the left, cabinet and WC on the right, as on the plan.
  const right1 = -t,
    vanity1 = bath1Start + 0.53;
  windowFill(L + 0.375, bath1Start, 0.6, 1.2, Math.PI);
  shower(bath1Start, bath1End, [[0.075, 1.2, 0.6, 0.9]], 0);
  createVanity(floor).placeAt(scene, right1, vanity1, FROM_RIGHT);
  contact(right1 - 0.23, 0.008, vanity1, 0.6, 1.1);
  toilet(right1, 1.5);
  box(right1 - 0.022, 1.53, vanity1, 0.044, 0.69, 0.8, oak);
  mirrorFace(right1 - 0.048, 1.53, vanity1, 0.755, 0.645, mirror, FROM_RIGHT);
  box(right1 - 0.065, 1.95, vanity1, 0.09, 0.045, 0.6, opal);
  plant(right1 - 0.13, COUNTER.top, bath1Start + 0.13, 0.38);

  // Middle bathroom: the WC backs onto the wall opposite the shower.
  const right2 = L + 2.15,
    vanity2 = right2 - 0.51;
  shower(bath2Start, bath2End, [], 1);
  createVanity(floor).placeAt(scene, vanity2, bath2End, FROM_FAR);
  contact(vanity2, 0.008, bath2End - 0.23, 1.1, 0.6);
  toilet(right2, bath2Start + 0.65);
  box(vanity2, 1.52, bath2End - 0.025, 0.8, 0.72, 0.035, oak);
  mirrorFace(vanity2, 1.52, bath2End - 0.046, 0.755, 0.675, mirror, FROM_FAR);
  box(vanity2, 1.94, bath2End - 0.061, 0.6, 0.042, 0.067, opal);
  plant(vanity2 - 0.4, COUNTER.top, bath2End - 0.13, 0.38);

  // Suite: bath in its tiled recess, with the mixer towards the waste.
  const bathX = L + tubWidth / 2,
    mixerZ = suiteBathZ + 0.62;
  createTiling(floor, tubWidth, { pattern: 2 }).placeAt(scene, L, suiteBathZ);
  createTiling(floor, tubLength, { pattern: 0 }).placeAt(scene, L, tubEnd, FROM_LEFT);
  createTiling(floor, tubWidth, { pattern: 1 }).placeAt(scene, vanityLeft, tubEnd, FROM_FAR);
  createBathtub(floor, tubWidth, tubLength).placeAt(scene, bathX, suiteBathZ);
  createBathMixer(floor).placeAt(scene, L + 0.01, mixerZ, FROM_LEFT);
  toilet(bathRight, suiteBathZ + 0.82);

  // The suite cabinet is cut to the diagonal rear wall and has a straight front.
  const inset = 0.012,
    front = tubEnd + 0.02,
    recess = (margin, z) => [
      [vanityLeft + margin, z],
      [bathRight - margin, z],
      [bathRight - margin, vanityBack(bathRight - margin) - 0.003],
      [vanityLeft + margin, vanityBack(vanityLeft + margin) - 0.003],
    ];
  slab(recess(inset, front), oak, COUNTER.top, COUNTER.depth, oak);
  slab(recess(inset + 0.002, front + 0.02), lacquer, CABINET.top, CABINET.height, lacquer);
  const width = bathRight - vanityLeft,
    centre = (vanityLeft + bathRight) / 2,
    basinX = bathRight - 0.5,
    suite = new Fixture();
  addDrawerFronts(suite, floor, width - 2 * inset - 0.004, -front - 0.02);
  const tapZ = -vanityBack(basinX) + 0.085;
  addBasin(suite, floor, centre - basinX, tapZ + 0.2, tapZ);
  suite.placeAt(scene, centre, 0, FROM_FAR);
  contact(centre, 0.008, front + 0.2, width, 0.6);
  plant(vanityLeft + 0.2, COUNTER.top, front + 0.15, 0.62);

  // Full-width mirror on the diagonal wall, with its light centred above it.
  const backAngle = Math.atan(bathSlope),
    mirrorDepth = 0.04,
    mirrorWidth = (width - 0.006 - mirrorDepth * Math.sin(backAngle)) / Math.cos(backAngle);
  const mirrorZ = vanityBack(centre) - 0.049;
  box(centre, 1.54, mirrorZ, mirrorWidth, 0.76, mirrorDepth, oak, -backAngle);
  mirrorFace(centre, 1.54, mirrorZ - 0.027, mirrorWidth - 0.04, 0.72, mirror, FROM_FAR - backAngle);
  box(centre, 1.99, mirrorZ - 0.044, 0.48, 0.045, 0.065, opal, -backAngle);
}
