import * as T from 'three';
import { H } from '../house/constants.js';
import { byId } from './dom.js';

const area = (value) => value.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Room names and net areas floating over the dollhouse. */
export class RoomLabels {
  #tags;
  visible = false;

  constructor(view, labels) {
    this.view = view;
    this.#tags = labels.map(({ group, name, area: size, x, z, estimate }) => {
      const el = document.createElement('span');
      el.className = 'room';
      el.hidden = true;
      el.textContent = `${name} · ${estimate ? '≈ ' : ''}${area(size)} m²`;
      byId('labels').appendChild(el);
      return { el, group, point: new T.Vector3(x, H + 0.1, z) };
    });
    view.onFrame({ after: () => this.#place() });
  }

  toggle() {
    this.visible = !this.visible;
    this.view.invalidate();
    return this.visible;
  }

  #place() {
    const { view } = this,
      position = new T.Vector3();
    for (const { el, group, point } of this.#tags) {
      const coveredByUpperFloor = view.mode === 'both' && group === view.house.lower;
      el.hidden = view.inside || !this.visible || !group.visible || coveredByUpperFloor;
      if (el.hidden) continue;
      position.copy(point).applyMatrix4(group.matrixWorld).project(view.camera);
      el.style.left = `${((position.x + 1) * view.width) / 2}px`;
      el.style.top = `${((1 - position.y) * view.height) / 2}px`;
    }
  }
}
