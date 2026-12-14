import * as T from 'three';
/** Plan-space floor atlas: red is wall proximity, green is light from the patio doors. */
export class FloorLight {
  #daylight = { value: 1 };
  #atlas = { value: null };
  wallFootprints = [];
  setEvening(evening) {
    this.#daylight.value = evening ? 0 : 1;
  }
  bake() {
    const wallFootprints = this.wallFootprints;
    const size = 128,
      data = new Uint8Array(size * size * 4);
    for (let row = 0; row < size; row++)
      for (let col = 0; col < size; col++) {
        const x = -5 + ((col + 0.5) * 11) / size,
          z = -3 + ((row + 0.5) * 15) / size;
        let nearest = 2;
        for (const [ax, az, bx, bz] of wallFootprints) {
          const dx = bx - ax,
            dz = bz - az,
            t = T.MathUtils.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
          nearest = Math.min(nearest, Math.hypot(x - ax - t * dx, z - az - t * dz));
        }
        let light = 0;
        if (x >= 0 && z >= 0 && z <= 10.3)
          for (const centre of [1.05, 4.8, 8.55]) {
            const depth = Math.max(0, 5.25 - x),
              lateral = Math.max(0, Math.abs(z - centre) - 1.05);
            light += Math.exp(-depth * 0.53 - (lateral * lateral) / (0.24 + depth * 0.55));
          }
        const i = 4 * (row * size + col);
        data[i] = Math.round(255 * Math.exp(-4.5 * nearest));
        data[i + 1] = Math.round(255 * Math.min(1, light));
        data[i + 3] = 255;
      }
    const tex = new T.DataTexture(data, size, size, T.RGBAFormat);
    tex.minFilter = tex.magFilter = T.LinearFilter;
    tex.needsUpdate = true;
    this.#atlas.value = tex;
  }
  applyTo(planks) {
    const floorDaylight = this.#daylight,
      floorAtlas = this.#atlas;
    planks.onBeforeCompile = (shader) => {
      shader.uniforms.floorDaylight = floorDaylight;
      shader.uniforms.floorAtlas = floorAtlas;
      shader.vertexShader =
        'varying vec2 planUV;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nplanUV=((modelMatrix*vec4(transformed,1.0)).xz+vec2(5.,3.))/vec2(11.,15.);',
        );
      shader.fragmentShader =
        'uniform sampler2D floorAtlas; uniform float floorDaylight; varying vec2 planUV;\n' +
        shader.fragmentShader.replace(
          '#include <lights_fragment_end>',
          '#include <lights_fragment_end>\nvec2 baked=texture2D(floorAtlas,planUV).rg; reflectedLight.indirectDiffuse*=1.-.33*baked.r; reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.32,.23,.14)*baked.g*floorDaylight;',
        );
    };
  }
}
