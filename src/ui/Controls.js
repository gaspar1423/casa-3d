import { byId, setPressed } from './dom.js';

const FLOOR_CAPTIONS = { both: 'Piso 0 & Piso −1', upper: 'Piso 0 · Ground floor', lower: 'Piso −1 · Lower floor' };
const MODE_CAPTIONS = { walk: 'Walk · Both floors', tour: 'Tour · Both floors' };

const caption = (text) => (byId('caption').textContent = text);

/** Shows the active navigation mode and its hint. */
export function showNavigation(mode, hint) {
  for (const [id, name] of [
    ['orbit-mode', 'orbit'],
    ['walk', 'walk'],
    ['tour', 'tour'],
  ])
    setPressed(id, name === mode);
  document.body.dataset.walk = mode === 'walk' ? 'yes' : 'no';
  const footer = document.querySelector('footer');
  if (footer.textContent !== hint) footer.textContent = hint;
  if (MODE_CAPTIONS[mode]) caption(MODE_CAPTIONS[mode]);
}

/** Connects the header, view menu, switches and touch pad to the model. */
export function connectControls({ view, navigation, labels, panels }) {
  function showFloor(mode) {
    navigation.leave();
    view.select(mode);
    byId('floor').value = mode;
    caption(FLOOR_CAPTIONS[mode]);
  }
  function onClick(id, action) {
    byId(id).onclick = () => {
      action();
      byId('floor').value = view.mode;
      panels.closeAfterChoice();
    };
  }

  byId('floor').onchange = (e) => {
    showFloor(e.target.value);
    panels.closeOnMobile();
  };
  onClick('orbit-mode', () => showFloor(view.mode));
  onClick('walk', () => navigation.toggle('walk'));
  onClick('tour', () => navigation.toggle('tour'));
  onClick('top', () => {
    showFloor(view.mode);
    view.fit(true);
  });
  onClick('reset', () => showFloor('lower'));
  onClick('kitchen', () => {
    navigation.leave();
    view.showKitchen();
    caption('Piso −1 · Kitchen · Drag a stool to move it');
  });
  onClick('living', () => {
    navigation.leave();
    view.showLivingRoom();
    setPressed('orbit-mode', false);
    caption('Living room · Looking towards the kitchen');
  });

  byId('evening').onclick = () => {
    view.setEvening(!view.evening);
    setPressed('evening', view.evening);
  };
  byId('areas').onclick = () => setPressed('areas', labels.toggle());
  connectSurfaceSwitch(view);
  connectTouchPad(navigation.walk);
  showFloor('lower');
}

/** Detailed surfaces are a desktop option; phones always use the light version. */
function connectSurfaceSwitch(view) {
  const mobile = matchMedia('(max-width:780px), (hover:none) and (pointer:coarse)'),
    button = byId('realistic');
  let wanted = true;
  function sync() {
    const enabled = wanted && !mobile.matches;
    button.hidden = mobile.matches;
    setPressed('realistic', enabled);
    view.setRealistic(enabled);
  }
  button.onclick = () => {
    wanted = !wanted;
    sync();
  };
  mobile.addEventListener('change', sync);
  sync();
}

function connectTouchPad(walk) {
  for (const button of document.querySelectorAll('[data-key]')) {
    button.onpointerdown = (e) => {
      if (!walk.press(button.dataset.key)) return;
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
    };
    button.onlostpointercapture = button.onpointerup = button.onpointercancel = () => walk.release(button.dataset.key);
  }
}
