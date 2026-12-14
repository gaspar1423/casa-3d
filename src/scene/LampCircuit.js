/** Every lamp, glowing shade and window spill that follows the evening switch. */
export class LampCircuit {
  lights = [];
  glows = [];
  daylightOnly = [];
  #listeners = [];

  onChange(listener) {
    this.#listeners.push(listener);
  }

  setEvening(evening) {
    for (const light of this.lights) light.intensity = evening ? 2.65 : 0;
    for (const glow of this.glows) glow.emissiveIntensity = evening ? 1.35 : 0.12;
    for (const object of this.daylightOnly) object.visible = !evening;
    for (const listener of this.#listeners) listener(evening);
  }
}
