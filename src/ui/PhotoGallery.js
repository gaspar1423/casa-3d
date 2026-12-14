import { shots } from '../data/shots.js';
import { byId } from './dom.js';

const TERRACE_VIEWS = ['pool', 'grill'];

/** Reference photos: filtering, enlarging and comparing them with the model. */
export class PhotoGallery {
  #active = null;

  constructor(view) {
    this.view = view;
    const cards = [...document.querySelectorAll('article[data-view]')];
    for (const card of cards) {
      const button = card.querySelector('.compare');
      button.setAttribute('aria-label', `Compare with model · ${shots[card.dataset.view][0]}`);
      button.onclick = () => this.compare(card);
      card.querySelector('.photo-open').onclick = () => this.enlarge(card);
    }
    byId('rooms').onchange = (e) =>
      cards.forEach((card) => (card.hidden = e.target.value !== 'all' && card.dataset.room !== e.target.value));
    byId('large-compare').onclick = () => this.compare(this.#active);
    byId('close-comparison').onclick = () => byId('comparison').close();
    byId('close-photo').onclick = () => byId('photo-dialog').close();
  }

  enlarge(card) {
    this.#active = card;
    const photo = card.querySelector('img');
    Object.assign(byId('large-image'), { src: photo.src, alt: photo.alt });
    byId('photo-title').textContent = photo.alt;
    byId('photo-dialog').showModal();
  }

  compare(card) {
    const { view: name } = card.dataset,
      [title, level, position, direction, fov] = shots[name];
    const photo = card.querySelector('img'),
      still = byId('model-still'),
      dialog = byId('comparison');
    this.view.captureStill(still, {
      level,
      position,
      direction,
      fov,
      aspect: photo.naturalWidth / photo.naturalHeight || 16 / 9,
      showUpper: TERRACE_VIEWS.includes(name),
      closeLaundryDoor: name === 'laundry',
    });
    Object.assign(byId('reference-image'), { src: photo.src, alt: photo.alt });
    byId('comparison-title').textContent = title;
    still.setAttribute('aria-label', `3D model · ${title}`);
    still.previousElementSibling.textContent = `3D model · ${this.view.evening ? 'Evening' : 'Daylight'}`;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
}
