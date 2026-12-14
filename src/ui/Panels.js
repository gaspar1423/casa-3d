import { byId } from './dom.js';

const PREFIXES = ['desktop-', 'mobile-'];

/** Opens one side panel or mobile sheet at a time. */
export class Panels {
  #narrow = matchMedia('(max-width:780px)');

  constructor(onLayoutChange) {
    this.onLayoutChange = onLayoutChange;
    for (const name of ['photos', 'more', 'explore'])
      for (const prefix of PREFIXES) {
        const button = byId(prefix + name);
        if (button) button.onclick = () => this.open(this.current === name ? 'none' : name);
      }
    byId('close-photos').onclick = () => this.open('none');
    byId('stage').addEventListener('pointerdown', () => {
      if (['more', 'explore'].includes(this.current)) this.open('none');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) this.open('none');
    });
    this.#narrow.addEventListener('change', () => this.openDefault());
  }

  get current() {
    return document.body.dataset.panel;
  }

  openDefault() {
    this.open(this.#narrow.matches ? 'none' : 'photos');
  }

  /** After choosing a view: the photo drawer stays open beside the model on wide screens. */
  closeAfterChoice() {
    if (this.current !== 'photos' || this.#narrow.matches) this.open('none');
  }

  closeOnMobile() {
    if (this.#narrow.matches) this.open('none');
  }

  open(next) {
    document.body.dataset.panel = next;
    for (const name of ['photos', 'more']) {
      byId(name).hidden = name !== next;
      for (const prefix of PREFIXES) {
        const button = byId(prefix + name);
        button.classList.toggle('active', name === next);
        button.setAttribute('aria-expanded', String(name === next));
      }
    }
    byId('mobile-explore').classList.toggle('active', next === 'explore' || next === 'none');
    byId('mobile-explore').setAttribute('aria-expanded', String(next === 'explore'));
    this.onLayoutChange();
  }
}
