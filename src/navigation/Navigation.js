import { rise } from '../house/constants.js';
import { tourStops } from '../data/tour.js';
import { FirstPerson } from './FirstPerson.js';
import { TourMode } from './TourMode.js';
import { EYE_HEIGHT, WalkableHouse } from './WalkableHouse.js';
import { WalkMode } from './WalkMode.js';

const walkHint = () =>
  innerWidth <= 780 ? 'Use arrows to move · Drag to look' : 'Arrow keys to walk · Drag to look · Esc to leave';

/** Switches between the dollhouse, walking and the tour. `onChange(mode, hint)` reports the state. */
export class Navigation {
  mode = 'orbit';

  constructor(view, house, onChange) {
    Object.assign(this, { view, house, onChange });
    this.person = new FirstPerson(view);
    this.walkable = new WalkableHouse(house);
    this.walk = new WalkMode(this.person, this.walkable, view.canvas);
    this.tour = new TourMode(this.person, this.walkable, house, view.canvas, tourStops(house.top.entry));
    view.onFrame({
      before: (now) => {
        this.tour.update(now);
        this.walk.update(now);
      },
    });
    addEventListener('keydown', (e) => this.#onKey(e));
  }

  /** Leaves walking or the tour. The caller chooses the next view. */
  leave() {
    this.walk.stop();
    this.tour.stop();
    this.#report('orbit', '');
  }

  toggle(mode) {
    const { view, house } = this,
      leaving = this.mode === mode;
    this.leave();
    view.select('both');
    if (leaving) return;
    view.setInterior(true);
    view.look.enabled = false;
    const [x, z] = house.top.entry,
      { upper } = house;
    this.walkable.enterAt(upper);
    this.person.moveTo(x + upper.position.x, rise + EYE_HEIGHT, z + upper.position.z);
    this.person.face(Math.PI / 2, 0);
    if (mode === 'walk') this.#startWalk(walkHint());
    else {
      this.tour.start({
        onRoom: (name) => this.#report('tour', name),
        onEnd: (name) => {
          this.tour.stop();
          this.walkable.enterAt(upper);
          this.#startWalk(`${name} · Arrow keys to walk · Drag to look`);
        },
      });
    }
    view.refresh();
  }

  #startWalk(hint) {
    this.walk.start();
    this.#report('walk', hint);
  }

  #report(mode, hint) {
    this.mode = mode;
    this.onChange(mode, hint);
  }

  #onKey(e) {
    if (
      this.mode === 'orbit' ||
      document.querySelector('dialog[open]') ||
      ['SELECT', 'INPUT'].includes(e.target?.tagName)
    )
      return;
    if (e.key === 'Escape') this.toggle(this.mode);
    else if (this.walk.press(e.key)) e.preventDefault();
  }
}
