import * as T from 'three';
import { wcEnd, wcStart } from './layout.js';

/** Powder room of Piso -1. */
export function buildPowderRoom({
  mat,
  reflectiveFinishes,
  mesh,
  cylinder,
  steel,
  contact,
  box,
  ivory,
  oak,
  barrier,
  pottery,
  scene,
  porcelain,
  sphere,
  sage,
}) {
  // Piso −1 powder room. Basin and floor-standing WC share a centre line.
  {
    const x = -0.93,
      w = 1.2,
      d = 0.38,
      front = wcEnd - d,
      back = wcStart;
    const white = mat(0xfffcf6, { roughness: 0.22 }),
      reveal = mat(0xb7a990);
    const brass = mat(0xd7a451, { metalness: 0.63, roughness: 0.23 });
    reflectiveFinishes.push(brass, white);
    // Close-coupled floor-standing WC from sanita.HEIC. Dimensions estimated in metres.
    function ceramicPart(shape, top, height, bevel, finish) {
      const piece = mesh(
        new T.ExtrudeGeometry(shape, {
          depth: height - 2 * bevel,
          bevelEnabled: true,
          bevelSegments: 5,
          bevelSize: bevel,
          bevelThickness: bevel,
        }),
        finish,
        x,
        top - bevel,
        back,
      );
      piece.rotation.x = Math.PI / 2;
      return piece;
    }
    function dShape(r, start, nose) {
      const section = new T.Shape();
      section.moveTo(-r, start);
      section.lineTo(r, start);
      section.lineTo(r, nose - r);
      section.absarc(0, nose - r, r, 0, Math.PI, false);
      section.closePath();
      return section;
    }
    const skirt = ceramicPart(dShape(0.169, 0.022, 0.598), 0.41, 0.41, 0.022, white);
    const verts = skirt.geometry.attributes.position;
    for (let i = 0; i < verts.count; i++) {
      const t = Math.max(0, verts.getZ(i) / 0.388);
      verts.setX(i, verts.getX(i) * (1 - 0.105 * t * t));
      verts.setY(i, verts.getY(i) * (1 - 0.19 * t * t));
    }
    skirt.geometry.computeVertexNormals();
    ceramicPart(dShape(0.17, 0.17, 0.6), 0.419, 0.009, 0.002, reveal);
    ceramicPart(dShape(0.18, 0.161, 0.616), 0.444, 0.025, 0.004, white);
    function cistern(top, height, r, finish) {
      const shape = new T.Shape(),
        a = 0.18 - r,
        b = 0.009 + r,
        c = 0.149 - r;
      shape.moveTo(-a, b);
      shape.lineTo(a, b);
      shape.lineTo(a, c);
      shape.lineTo(-a, c);
      shape.closePath();
      ceramicPart(shape, top, height, r, finish);
    }
    cistern(0.794, 0.387, 0.012, white);
    cistern(0.797, 0.003, 0.001, reveal);
    cistern(0.827, 0.03, 0.008, white);
    cylinder(x, 0.831, back + 0.079, 0.029, 0.03, 0.008, steel);
    cylinder(x, 0.836, back + 0.079, 0.023, 0.023, 0.003, steel);
    contact(x, 0.008, back + 0.29, 0.57, 0.79);
    // Floating two-drawer unit and a real recessed bowl above the oak top.
    box(x, 0.502, wcEnd - 0.175, w, 0.465, 0.35, ivory);
    box(x, 0.75, wcEnd - d / 2, w, 0.03, d, oak);
    for (const y of [0.387, 0.617]) {
      box(x, y, front + 0.022, w - 0.003, 0.226, 0.018, ivory);
      box(x, y + 0.101, front + 0.01, 0.29, 0.016, 0.009, reveal);
      for (let i = 0; i < 88; i++) box(x + (i - 43.5) * 0.0135, y, front + 0.012, 0.006, 0.216, 0.004, ivory);
    }
    barrier(x, wcEnd - d / 2, w, d, 0);
    barrier(x, back + 0.31, 0.382, 0.62, 0);
    const bowlZ = wcEnd - 0.22;
    const bowl = pottery(
      x,
      0.765,
      bowlZ,
      [
        [0, 0],
        [0.212, 0],
        [0.229, 0.008],
        [0.244, 0.031],
        [0.26, 0.126],
        [0.258, 0.134],
        [0.245, 0.134],
        [0.23, 0.042],
        [0.207, 0.024],
        [0.05, 0.014],
        [0, 0.014],
      ],
      white,
    );
    bowl.scale.z = 0.55;
    cylinder(x, 0.782, bowlZ, 0.017, 0.017, 0.005, brass);
    cylinder(x, 0.898, wcEnd - 0.046, 0.017, 0.019, 0.266, brass);
    const spout = cylinder(x, 0.989, wcEnd - 0.12, 0.009, 0.009, 0.15, brass);
    spout.rotation.x = Math.PI / 2;
    cylinder(x, 0.978, wcEnd - 0.195, 0.01, 0.01, 0.026, brass);
    box(x, 1.032, wcEnd - 0.08, 0.013, 0.008, 0.085, brass);
    box(-0.9, 1.5, wcEnd - 0.009, 1.5, 0.63, 0.018, steel);
    const face = mesh(
      new T.PlaneGeometry(1.5, 0.63),
      new T.MeshBasicMaterial({ color: 0xd9d8ce }),
      -0.9,
      1.5,
      wcEnd - 0.02,
    );
    face.rotation.y = Math.PI;
    face.castShadow = false;
    scene.userData.wcMirror = face;
    cylinder(-1.39, 0.833, bowlZ, 0.038, 0.038, 0.136, porcelain);
    cylinder(-1.39, 0.918, bowlZ, 0.012, 0.012, 0.04, brass);
    box(-1.376, 0.94, bowlZ, 0.05, 0.009, 0.01, brass);
    cylinder(-0.47, 0.838, bowlZ, 0.081, 0.063, 0.146, porcelain);
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4;
      sphere(
        -0.47 + 0.083 * Math.cos(a),
        0.943 + 0.045 * Math.sin(i),
        bowlZ + 0.083 * Math.sin(a),
        0.035,
        0.069,
        0.023,
        sage,
      ).rotation.z = Math.sin(a) * 1.3;
    }
  }
}
