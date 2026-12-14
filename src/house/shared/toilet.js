import * as T from 'three';
import { Fixture } from './Fixture.js';

/** Plan of the bowl and seat: straight at the back, round at the nose. */
function dShape(r, start, nose) {
  const section = new T.Shape();
  section.moveTo(-r, start);
  section.lineTo(r, start);
  section.lineTo(r, nose - r);
  section.absarc(0, nose - r, r, 0, Math.PI, false);
  section.closePath();
  return section;
}

function cisternShape(r) {
  const a = 0.18 - r,
    b = 0.009 + r,
    c = 0.149 - r;
  return new T.Shape([new T.Vector2(-a, b), new T.Vector2(a, b), new T.Vector2(a, c), new T.Vector2(-a, c)]);
}

/** Chosen close-coupled, floor-standing WC. Dimensions estimated in metres from its photo. */
export function createToilet({ ceramic, reveal, steel }) {
  const toilet = new Fixture();
  function part(shape, top, height, bevel, finish) {
    const geometry = new T.ExtrudeGeometry(shape, {
      depth: height - 2 * bevel,
      bevelEnabled: true,
      bevelSegments: 5,
      bevelSize: bevel,
      bevelThickness: bevel,
    });
    const piece = toilet.add(geometry, finish, 0, top - bevel);
    piece.rotation.x = Math.PI / 2;
    return piece;
  }
  const skirt = part(dShape(0.169, 0.022, 0.598), 0.41, 0.41, 0.022, ceramic);
  const verts = skirt.geometry.attributes.position;
  for (let i = 0; i < verts.count; i++) {
    const t = Math.max(0, verts.getZ(i) / 0.388);
    verts.setX(i, verts.getX(i) * (1 - 0.105 * t * t));
    verts.setY(i, verts.getY(i) * (1 - 0.19 * t * t));
  }
  skirt.geometry.computeVertexNormals();
  part(dShape(0.17, 0.17, 0.6), 0.419, 0.009, 0.002, reveal);
  part(dShape(0.18, 0.161, 0.616), 0.444, 0.025, 0.004, ceramic);
  part(cisternShape(0.012), 0.794, 0.387, 0.012, ceramic);
  part(cisternShape(0.001), 0.797, 0.003, 0.001, reveal);
  part(cisternShape(0.008), 0.827, 0.03, 0.008, ceramic);
  toilet.rod([0, 0.827, 0.079], [0, 0.835, 0.079], 0.03, steel, 0.029);
  toilet.rod([0, 0.8345, 0.079], [0, 0.8375, 0.079], 0.023, steel);
  return toilet;
}
