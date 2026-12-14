import * as T from 'three';
import { H } from '../constants.js';
import { garageNear, G, rearRise, garageLeftEnd, garageLeft, normalZ, normalX, garageOutline } from './layout.js';

/** Garage fittings, charger and cars. */
export function buildGarage({
  mat,
  reflectiveFinishes,
  scene,
  box,
  doorWhite,
  white,
  grey,
  barrier,
  contact,
  cylinder,
  sphere,
  frame,
}) {
  // Garage: +X points into the garage from the gate, +Z is the driver's left when leaving.
  {
    const black = mat(0x171b21),
      silver = mat(0xd0d5da, { metalness: 0.58, roughness: 0.27 });
    const tint = mat(0x25313c, { metalness: 0.25, roughness: 0.15 }),
      red = mat(0xb12932),
      blue = mat(0x2176bf);
    const lamp = mat(0xe4efff, { emissive: 0xd9eaff, emissiveIntensity: 0.42 });
    reflectiveFinishes.push(silver, tint);
    function piece(geo, m, x, y, z) {
      const o = new T.Mesh(geo, m);
      o.position.set(x, y, z);
      o.receiveShadow = o.castShadow = true;
      scene.add(o);
      return o;
    }
    function cord(points, r, m) {
      return piece(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
          points.length * 3,
          r,
          6,
          false,
        ),
        m,
        0,
        0,
        0,
      );
    }
    // Flush cabinets leave the hall door and the full gate opening clear.
    box(-10.68, H / 2, garageNear + 0.224, 1.76, H, 0.448, doorWhite);
    for (const side of [-1, 1]) {
      box(-10.68 + side * 0.44, H / 2, garageNear + 0.46, 0.875, H - 0.065, 0.024, white);
      box(-10.68 + side * 0.043, 1.12, garageNear + 0.49, 0.017, 0.24, 0.03, black);
    }
    const depth = 0.43,
      start = 5.28,
      span = 4.32;
    box(G - depth / 2, H / 2, start + span / 2, depth, H, span, doorWhite);
    for (let i = 0; i < 8; i++) {
      const z = start + ((i + 0.5) * span) / 8;
      box(G - depth - 0.012, H / 2, z, 0.024, H - 0.066, span / 8 - 0.005, white);
      box(G - depth - 0.043, 1.12, z + (i % 2 ? -1 : 1) * 0.23, 0.035, 0.23, 0.016, black);
    }
    // EV charger aligned with the actual diagonal rather than the parking grid.
    const angle = -Math.atan2(rearRise, 6.05),
      cx = -9.24,
      cz = garageLeftEnd + ((cx - garageLeft) * rearRise) / 6.05;
    const at = (u, h, d) => [cx + u * normalZ - d * normalX, h, cz - u * normalX - d * normalZ];
    box(...at(0, 1.38, 0.083), 0.34, 0.49, 0.16, doorWhite, angle);
    box(...at(0, 1.38, 0.17), 0.285, 0.445, 0.023, black, angle);
    box(...at(0, 1.5, 0.185), 0.12, 0.012, 0.008, mat(0x4eedbe, { emissive: 0x36db98 }), angle);
    for (let j = 0; j < 3; j++) {
      const loop = piece(
        new T.TorusGeometry(0.221 + j * 0.016, 0.011, 7, 48),
        black,
        ...at(0, 0.82, 0.133 + j * 0.009),
      );
      loop.rotation.y = angle;
      loop.scale.y = 1.19;
    }
    cord([at(0, 1.29, 0.21), at(-0.04, 1.11, 0.22), at(-0.2, 0.95, 0.16), at(-0.23, 0.82, 0.15)], 0.013, black);
    box(...at(0, 1.26, 0.205), 0.06, 0.124, 0.068, white, angle);
    // Cutaway hides overhead fittings. Interior cameras see the raised gate, rails and lights.
    const overhead = new T.Group();
    scene.add(overhead);
    overhead.visible = false;
    scene.userData.garageLid = overhead;
    const first = scene.children.length;
    box(garageLeft - 1.1, -0.065, 4.89, 2.2, 0.12, 5.1, grey);
    const ceilingShape = new T.Shape(garageOutline.map(([x, z]) => new T.Vector2(x, z)));
    const lid = piece(new T.ShapeGeometry(ceilingShape), mat(0xfafafa, { side: T.DoubleSide }), 0, H, 0);
    lid.rotation.x = Math.PI / 2;
    lid.castShadow = false;
    for (const z of [2.44, 7.34]) box(-10.4, 2.4, z, 2.61, 0.045, 0.045, silver);
    for (let i = 0; i < 5; i++) box(garageLeft + 0.23 + i * 0.45, 2.43, 4.89, 0.443, 0.04, 4.86, doorWhite);
    for (const x of [-9.13, -6.84])
      for (const z of [3.91, 6.75]) {
        box(x, H - 0.04, z, 0.12, 0.046, 1.22, lamp);
      }
    for (const o of scene.children.slice(first)) overhead.add(o);
    const glow = new T.PointLight(0xebf3ff, 1.15, 5.6, 1.6);
    glow.position.set(-8.68, 2.46, 5.13);
    scene.add(glow);
    // Loft the two body profiles from rounded transverse sections.
    function vehicle(suv, X, Z, L) {
      const paint = mat(suv ? 0x47494d : 0xabb1ba, { metalness: 0.38, roughness: 0.23 });
      reflectiveFinishes.push(paint);
      const W = suv ? 0.902 : 0.925,
        roof = suv ? 1.49 : 1.425;
      function shell(rows, m) {
        const verts = [],
          indices = [],
          n = 32;
        rows.forEach(([u, base, top, width, taper], i) => {
          const signed = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.48);
          for (let k = 0; k < n; k++) {
            const a = (2 * Math.PI * k) / n,
              h = (1 + signed(Math.sin(a))) / 2;
            verts.push(X + u * L, base + h * (top - base), Z + width * signed(Math.cos(a)) * (1 - taper * h));
            const v = i * n + k,
              w = i * n + ((k + 1) % n);
            if (i) indices.push(v - n, w - n, w, v - n, w, v);
          }
        });
        const last = (rows.length - 1) * n;
        for (let j = 1; j < n - 1; j++) indices.push(0, j + 1, j, last, last + j, last + j + 1);
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
        geo.setIndex(indices.reverse());
        geo.computeVertexNormals();
        piece(geo, m, 0, 0, 0);
      }
      const belt = suv ? 1.01 : 0.925;
      shell(
        [
          [0, 0.2, 0.75, 0.765, 0.015],
          [0.035, 0.16, 0.82, 0.87, 0.02],
          [0.17, 0.155, belt - 0.08, W, 0.025],
          [0.32, 0.16, belt, W, 0.035],
          [0.62, 0.16, belt + 0.015, W, 0.03],
          [0.84, 0.17, belt + 0.04, W, 0.01],
          [0.975, 0.235, belt, 0.875, 0.025],
          [1, 0.28, belt - 0.06, 0.775, 0.015],
        ],
        paint,
      );
      shell(
        [
          [0.26, belt - 0.08, belt, 0.79, 0],
          [0.44, belt - 0.06, roof - 0.045, 0.85, 0.18],
          [0.52, belt - 0.06, roof, 0.855, 0.18],
          [0.69, belt - 0.05, roof - 0.012, 0.85, 0.18],
          [0.79, belt - 0.06, suv ? 1.435 : 1.3, 0.84, 0.17],
          [suv ? 0.945 : 0.91, belt - 0.06, belt + 0.025, 0.795, 0.04],
        ],
        tint,
      );
      shell(
        [
          [0.433, roof - 0.055, roof - 0.03, 0.655, 0],
          [0.51, roof - 0.035, roof + 0.025, 0.69, 0.01],
          [0.67, roof - 0.045, roof + 0.02, 0.69, 0.01],
          [suv ? 0.812 : 0.75, roof - 0.09, roof - 0.02, 0.65, 0.015],
        ],
        paint,
      );
      barrier(X + L / 2, Z, L, 2 * W, 0);
      contact(X + L / 2, 0.006, Z, L * 1.14, 2.39);
      for (const s of [-1, 1]) {
        const edge = (z) => Z + s * z;
        for (const u of [0.199, 0.802]) {
          const x = X + L * u;
          for (const [r, d, z, m] of [
            [0.337, 0.218, W - 0.086, black],
            [0.244, 0.018, W + 0.026, silver],
            [0.2, 0.022, W + 0.029, black],
            [0.052, 0.035, W + 0.033, silver],
          ]) {
            cylinder(x, 0.337, edge(z), r, r, d, m).rotation.x = Math.PI / 2;
          }
          for (let k = 0; k < 5; k++)
            box(x, 0.337, edge(W + 0.045), 0.039, 0.435, 0.009, silver).rotation.z = (k * Math.PI) / 5;
        }
        box(X + L * 0.51, 0.205, edge(W), L * 0.53, 0.072, 0.036, black);
        cord(
          [
            [X + 0.274 * L, belt - 0.01, edge(0.809)],
            [X + 0.37 * L, roof - 0.244, edge(0.775)],
            [X + 0.45 * L, roof - 0.04, edge(0.664)],
          ],
          0.026,
          paint,
        );
        cord(
          [
            [X + 0.6 * L, belt, edge(0.847)],
            [X + 0.6 * L, roof - 0.065, edge(0.706)],
          ],
          0.042,
          black,
        );
        cord(
          [
            [X + 0.715 * L, roof - 0.035, edge(0.67)],
            [X + 0.82 * L, suv ? 1.36 : 1.18, edge(0.762)],
            [X + 0.916 * L, belt, edge(0.837)],
          ],
          0.044,
          paint,
        );
        if (suv)
          cord(
            [
              [X + 0.45 * L, roof, edge(0.6)],
              [X + 0.54 * L, roof + 0.065, edge(0.603)],
              [X + 0.76 * L, roof + 0.048, edge(0.6)],
              [X + 0.81 * L, roof - 0.04, edge(0.6)],
            ],
            0.022,
            silver,
          );
        sphere(X + 0.315 * L, belt + 0.035, edge(0.936), 0.123, 0.067, 0.12, paint);
        for (const u of [0.52, 0.75]) box(X + u * L, belt - 0.085, edge(W - 0.011), 0.14, 0.024, 0.032, silver);
        sphere(X + L - 0.024, 0.79, edge(0.58), 0.05, 0.074, 0.224, red);
        const h = suv ? 0.66 : 0.69;
        sphere(X + 0.025, h, edge(0.615), 0.07, suv ? 0.098 : 0.067, 0.213, black);
        cord(
          [
            [X - 0.034, h + 0.017, edge(0.44)],
            [X - 0.05, h - 0.021, edge(0.59)],
            [X - 0.006, h + 0.024, edge(0.787)],
          ],
          0.016,
          lamp,
        );
        box(X - 0.005, 0.325, edge(0.615), 0.038, 0.14, 0.245, black);
      }
      if (suv) {
        sphere(X - 0.021, 0.603, Z, 0.048, 0.155, 0.458, black);
        for (const h of [0.555, 0.638]) box(X - 0.067, h, Z, 0.012, 0.024, 0.77, silver);
        piece(new T.TorusGeometry(0.099, 0.009, 7, 36), silver, X - 0.091, 0.602, Z).rotation.y = Math.PI / 2;
        for (let k = 0; k < 3; k++) {
          const a = (2 * Math.PI * k) / 3;
          box(X - 0.091, 0.602 + 0.048 * Math.cos(a), Z + 0.048 * Math.sin(a), 0.013, 0.105, 0.015, silver).rotation.x =
            a;
        }
      } else {
        for (const s of [-1, 1]) {
          const profile = new T.Shape();
          profile.moveTo(-0.18, -0.18);
          profile.quadraticCurveTo(-0.18, -0.23, -0.11, -0.23);
          profile.lineTo(0.11, -0.23);
          profile.quadraticCurveTo(0.18, -0.23, 0.18, -0.18);
          profile.lineTo(0.16, 0.15);
          profile.quadraticCurveTo(0.16, 0.23, 0.085, 0.23);
          profile.lineTo(-0.085, 0.23);
          profile.quadraticCurveTo(-0.16, 0.23, -0.16, 0.15);
          profile.closePath();
          piece(
            new T.ExtrudeGeometry(profile, { depth: 0.027, bevelSize: 0.009, bevelThickness: 0.006, bevelSegments: 2 }),
            black,
            X - 0.029,
            0.476,
            Z + s * 0.201,
          ).rotation.y = -Math.PI / 2;
          for (let j = -2; j <= 2; j++) box(X - 0.066, 0.48, Z + s * 0.201 + j * 0.052, 0.006, 0.374, 0.009, frame);
        }
        cylinder(X - 0.044, 0.75, Z, 0.037, 0.037, 0.015, blue).rotation.z = Math.PI / 2;
      }
      box(X - 0.048, 0.239, Z, 0.035, 0.092, 0.858, black);
      box(X - 0.093, 0.416, Z, 0.024, 0.111, 0.52, doorWhite);
      box(X - 0.107, 0.416, Z - 0.235, 0.008, 0.109, 0.045, blue);
    }
    vehicle(true, -10.73, 3.85, 4.42);
    vehicle(false, -11.08, 6.9, 4.78);
  }
}
