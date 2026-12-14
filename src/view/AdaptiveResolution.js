/** Lowers pixel ratio during sustained slow motion and restores it once the view settles. */
export class AdaptiveResolution {
  #previous = -1000;
  #slowTime = 0;

  constructor(renderer) {
    this.renderer = renderer;
    this.max = Math.min(devicePixelRatio, 1.5);
    this.min = Math.min(this.max, 0.8);
    this.ratio = this.max;
    renderer.setPixelRatio(this.ratio);
  }

  /** Returns true when full quality was restored and a new frame is needed. */
  recover(now) {
    if (this.ratio >= this.max || now - this.#previous <= 450) return false;
    this.#apply(this.max);
    return true;
  }

  frame(now) {
    const elapsed = now - this.#previous;
    if (elapsed > 0 && elapsed < 85) {
      this.#slowTime = elapsed > 20 ? this.#slowTime + elapsed : Math.max(0, this.#slowTime - elapsed * 0.6);
      if (this.#slowTime > 550 && this.ratio > this.min) {
        this.#apply(Math.max(this.min, this.ratio - 0.15));
        this.#slowTime = 0;
      }
    } else this.#slowTime = 0;
    this.#previous = now;
  }

  #apply(ratio) {
    this.ratio = ratio;
    this.renderer.setPixelRatio(ratio);
  }
}
