import * as T from 'three';
import { createHouse } from './house/createHouse.js';
import { Navigation } from './navigation/Navigation.js';
import { StoolDragging } from './navigation/StoolDragging.js';
import { connectControls, showNavigation } from './ui/Controls.js';
import { byId } from './ui/dom.js';
import { Panels } from './ui/Panels.js';
import { PhotoGallery } from './ui/PhotoGallery.js';
import { RoomLabels } from './ui/RoomLabels.js';
import { HouseView } from './view/HouseView.js';

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw Error(`${url}: ${response.status}`);
  return response.json();
}

async function start() {
  const textures = new T.TextureLoader();
  let view;
  const house = createHouse({
    officeModel: await fetchJson('assets/models/office.json'),
    kitchenModel: await fetchJson('assets/models/kitchen.json'),
    livingModel: await fetchJson('assets/models/living.json'),
    powderRoomModel: await fetchJson('assets/models/powder-room.json'),
    laundryModel: await fetchJson('assets/models/laundry.json'),
    hallModel: await fetchJson('assets/models/hall.json'),
    gardenModel: await fetchJson('assets/models/garden.json'),
    loadTexture: (url) => textures.load(url, () => view?.refresh()),
  });
  view = new HouseView(byId('stage'), house);
  const navigation = new Navigation(view, house, showNavigation);
  const labels = new RoomLabels(view, house.labels);
  const panels = new Panels(() => view.resize(true));
  new StoolDragging(view, house.stools);
  new PhotoGallery(view);

  addEventListener('resize', () => view.resize());
  view.resize();
  connectControls({ view, navigation, labels, panels });
  panels.openDefault();
  view.fit();
  view.start();
  byId('status').hidden = true;
}

start().catch((error) => {
  byId('status').textContent = `Could not display the house: ${error.message}`;
  console.error(error);
});
