// A map of the United States with sample events. The list and city buttons work
// on their own, so the page stays useful if the map cannot load.
import {cities, hosts} from './events-data.js?v=40';

const root = document.querySelector('[data-events-map]');
const STYLE = 'https://tiles.openfreemap.org/styles/positron';
const US = [[-125,24.3],[-66.5,49.5]];
const edge = () => ({top:40, bottom:40, left:Math.min(90, root.clientWidth * .1), right:50});
const CITY_ZOOM = 8;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
};
const button = (cls, text) => { const b = el('button', cls, text); b.type = 'button'; return b; };
const all = cities.flatMap(city => city.events.map(event => ({...event, city})));
const count = n => n + (n === 1 ? ' sample event' : ' sample events');

let type = 'all', chosen = null, map, lib, popup, popupEvent;
const markers = [];

const tools = el('div', 'evmap-tools');
const cityRow = el('div', 'evmap-cities');
cityRow.setAttribute('role', 'group');
cityRow.setAttribute('aria-label', 'Where are you moving?');
const typeRow = el('div', 'evmap-types');
typeRow.setAttribute('role', 'group');
typeRow.setAttribute('aria-label', 'Who is hosting');
const body = el('div', 'evmap-body');
const canvas = el('div', 'evmap-canvas');
const loading = el('p', 'evmap-loading', 'Loading the map…');
const side = el('div', 'evmap-side');
const heading = el('p', 'evmap-count');
heading.setAttribute('role', 'status');
const list = el('ul', 'evmap-list');
canvas.append(loading);
side.append(heading, list);
body.append(canvas, side);
tools.append(cityRow, typeRow);
root.append(tools, body);

for (const city of [{id:'all', name:'All of the US'}, ...cities]) {
  const b = button('', city.name);
  b.dataset.city = city.id;
  b.setAttribute('aria-pressed', city.id === 'all');
  b.addEventListener('click', () => go(city.id === 'all' ? null : city));
  cityRow.append(b);
}
for (const [id, name] of [['all','All events'], ...Object.entries(hosts)]) {
  const b = button('', name);
  b.dataset.type = id;
  b.setAttribute('aria-pressed', id === 'all');
  b.addEventListener('click', () => {
    type = id;
    for (const other of typeRow.children) other.setAttribute('aria-pressed', other === b);
    if (popupEvent && !shown(popupEvent)) popup?.remove();
    draw();
  });
  typeRow.append(b);
}

const shown = event => type === 'all' || event.host === type;

function go(city) {
  const fromList = list.contains(document.activeElement);
  chosen = city;
  popup?.remove();
  for (const b of cityRow.children) b.setAttribute('aria-pressed', b.dataset.city === (city?.id ?? 'all'));
  if (map) {
    const options = {duration: reduced.matches ? 0 : 1600, essential: true};
    if (city) map.flyTo({center: city.center, zoom: city.zoom, ...options});
    else map.fitBounds(US, {padding: edge(), ...options});
  }
  list.scrollTop = 0;
  draw();
  if (fromList) list.querySelector('button')?.focus({preventScroll: true});
}

// Zoomed out, the panel lists cities. Zoomed in, it lists what is on screen.
function visibleEvents() {
  if (!map) return chosen ? chosen.events.map(e => ({...e, city: chosen})).filter(shown) : null;
  if (map.getZoom() < CITY_ZOOM) return null;
  const bounds = map.getBounds();
  return all.filter(e => shown(e) && bounds.contains(e.at));
}

function draw() {
  const events = visibleEvents();
  list.replaceChildren();
  if (!events) {
    heading.textContent = 'Choose a city';
    for (const city of cities) {
      const n = city.events.filter(shown).length;
      const item = el('li');
      const b = button('evmap-city');
      b.append(el('b', '', city.name), el('span', '', count(n)));
      b.addEventListener('click', () => go(city));
      item.append(b);
      list.append(item);
    }
  } else {
    heading.textContent = events.length ? count(events.length) + ' here' : 'No sample events in this view';
    for (const event of events) {
      const item = el('li');
      const b = button('evmap-event');
      b.dataset.host = event.host;
      b.append(el('small', '', hosts[event.host]), el('b', '', event.title), el('span', '', event.area + ' · ' + event.when));
      b.addEventListener('click', () => open(event));
      item.append(b);
      list.append(item);
    }
    if (!events.length) {
      const item = el('li');
      const b = button('evmap-city');
      b.append(el('b', '', 'See the whole US'));
      b.addEventListener('click', () => go(null));
      item.append(b);
      list.append(item);
    }
  }
  drawMarkers();
}

function details(event) {
  const box = el('div', 'evmap-card');
  box.dataset.host = event.host;
  box.append(el('small', '', hosts[event.host] + ' · Sample event'), el('h3', '', event.title),
    el('p', '', event.area + ', ' + event.city.name), el('p', '', event.when));
  const join = el('a', 'evmap-join', 'Sign up for events');
  join.href = 'join.html?want=plans&city=' + encodeURIComponent(event.city.name);
  box.append(join);
  if (event.demo) {
    const demo = el('a', 'evmap-demo', 'Try it in the demo');
    demo.href = 'app.html?event=' + event.demo + '#city';
    box.append(demo);
  }
  return box;
}

function open(event) {
  if (!map) {
    // Without a map, show the same details under the list.
    side.querySelector('.evmap-card')?.remove();
    side.append(details(event));
    return;
  }
  popup?.remove();
  const show = () => {
    popupEvent = event;
    popup = new lib.Popup({offset: 26, maxWidth: '280px', focusAfterOpen: true}).setLngLat(event.at).setDOMContent(details(event)).addTo(map);
    popup.on('close', () => { popupEvent = null; });
  };
  const view = map.getBounds();
  if (map.getZoom() < CITY_ZOOM || !view.contains(event.at)) {
    map.jumpTo({center: event.at, zoom: event.city.zoom});
  }
  map.panTo(event.at, {duration: reduced.matches ? 0 : 500, offset: [0, 90]});
  show();
}

function drawMarkers() {
  if (!map) return;
  for (const marker of markers.splice(0)) marker.remove();
  const far = map.getZoom() < CITY_ZOOM;
  if (far) {
    for (const city of cities) {
      const n = city.events.filter(shown).length;
      if (!n) continue;
      const pin = button('evmap-bubble');
      pin.append(el('span', '', String(n)), el('b', '', city.name));
      pin.title = city.name + ', ' + count(n);
      pin.addEventListener('click', e => { e.stopPropagation(); go(city); });
      const marker = new lib.Marker({element: pin, anchor: 'center', offset: city.nudge || [0,0]}).setLngLat(city.center).addTo(map);
      pin.setAttribute('aria-label', city.name + ', ' + count(n));
      markers.push(marker);
    }
  } else {
    const view = map.getBounds();
    for (const event of all.filter(e => shown(e) && view.contains(e.at))) {
      const pin = button('evmap-pin');
      pin.dataset.host = event.host;
      pin.addEventListener('click', e => { e.stopPropagation(); open(event); });
      const marker = new lib.Marker({element: pin, anchor: 'bottom'}).setLngLat(event.at).addTo(map);
      pin.setAttribute('aria-label', event.title + ', ' + hosts[event.host] + ', ' + event.area);
      markers.push(marker);
    }
  }
}

// Tint the base map to match the site.
function tint(style) {
  for (const layer of style.layers) {
    if (layer.type === 'background') layer.paint = {...layer.paint, 'background-color': '#f5f8fc'};
    if (layer.type === 'fill' && /water/.test(layer.id)) layer.paint = {...layer.paint, 'fill-color': '#c4d6ed'};
  }
  return style;
}

async function baseStyle() {
  try {
    const control = new AbortController();
    const timer = setTimeout(() => control.abort(), 8000);
    const response = await fetch(STYLE, {signal: control.signal});
    clearTimeout(timer);
    if (!response.ok) throw Error(response.status);
    return tint(await response.json());
  } catch {
    // The tile service is unreachable: draw the states ourselves.
    const {default: states} = await import('./us-states.js?v=40');
    return {
      version: 8,
      sources: {states: {type: 'geojson', data: states, attribution: 'US Census Bureau'}},
      layers: [
        {id: 'water', type: 'background', paint: {'background-color': '#c4d6ed'}},
        {id: 'land', type: 'fill', source: 'states', paint: {'fill-color': '#f5f8fc'}},
        {id: 'borders', type: 'line', source: 'states', paint: {'line-color': '#9eb9df', 'line-width': 1}}
      ]
    };
  }
}

function failed() {
  loading.textContent = 'The map can’t load on this device. The city list still works.';
  canvas.classList.add('evmap-off');
  canvas.replaceChildren(loading);
  map = null;
  draw();
}

async function start() {
  try {
    lib = await import('./maplibre-gl.js?v=40');
    lib.setWorkerUrl(new URL('./maplibre-gl-worker.js?v=40', import.meta.url).href);
    const style = await baseStyle();
    const holder = el('div', 'evmap-gl');
    canvas.append(holder);
    map = new lib.Map({
      container: holder,
      style,
      bounds: US,
      fitBoundsOptions: {padding: edge()},
      minZoom: 1.6,
      maxZoom: 17,
      renderWorldCopies: false,
      cooperativeGestures: true,
      dragRotate: false,
      pitchWithRotate: false,
      attributionControl: {compact: true}
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new lib.NavigationControl({showCompass: false}), 'top-right');
    map.getCanvas().setAttribute('aria-label', 'Map of sample Kaza events in the United States');
    loading.remove();
    if (chosen) map.jumpTo({center: chosen.center, zoom: chosen.zoom});
    map.on('moveend', draw);
    draw();
    root.dataset.ready = '';
  } catch (error) {
    console.warn('Events map unavailable', error);
    failed();
  }
}

draw();
// The map library is large, so fetch it only when the visitor gets close.
if ('IntersectionObserver' in window) {
  const near = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      near.disconnect();
      start();
    }
  }, {rootMargin: '700px 0px'});
  near.observe(root);
} else start();
