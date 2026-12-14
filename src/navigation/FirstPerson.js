/** Position and gaze of the person inside the house. */
export class FirstPerson {
  heading = 0;
  pitch = 0;

  constructor(view) {
    this.view = view;
  }

  get position() {
    return this.view.eye.position;
  }

  moveTo(x, y, z) {
    this.position.set(x, y, z);
    this.view.invalidate();
  }

  face(heading, pitch = this.pitch) {
    Object.assign(this, { heading, pitch });
    this.view.eye.rotation.set(pitch, -heading, 0, 'YXZ');
    this.view.invalidate();
  }
}
