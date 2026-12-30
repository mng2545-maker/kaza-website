// Private, fictional preview. No coordinates, storage or network requests.
const map = document.querySelector('.plan-map');
const layers = ['Friends', 'Open', 'Invites'];
const plans = [
  {layer:0, x:24, y:30, label:'Tennis', title:'Tennis with Ben', img:1, when:'Now', where:'Forest Park', detail:'Meet at Court 2. We have three players and a spare racket.'},
  {layer:0, x:74, y:42, label:'Coffee', title:'Coffee with Zoe', img:6, when:'6 pm', where:'Central West End', detail:'Grab an iced coffee and a seat on the patio at Juniper Café.'},
  {layer:1, x:70, y:69, label:'Basketball', title:'Pickup basketball', when:'Today', where:'The Grove', detail:'The host shares the time and court after approving your request.'},
  {layer:2, x:66, y:46, label:'Housewarming', title:'Maya’s housewarming', img:2, when:'8 pm', where:'Central West End', detail:'Maya invited you over for pizza and a tour of her new place.'}
];
const venues = [
  ['Boathouse', 'Forest Park', 35, 72],
  ['Juniper Café', 'Central West End', 75, 76],
  ['Market Hall', 'The Grove', 60, 79]
];
let layer = location.hash === '#invites' ? 2 : 0, mine, recipient, sharingUntil = 0, timer;
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const streetArt = `<svg class="mp-art" viewBox="0 0 304 360" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <pattern id="mp-streets" width="34" height="52" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
      <path d="M0 0H34V52H0Z M0 13H34M0 26H34M0 39H34" stroke="#536e93" stroke-width=".9" fill="none"/>
    </pattern>
    <linearGradient id="mp-shade" x2="0" y2="1"><stop stop-color="#141f31"/><stop offset=".45" stop-color="#141f31" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="304" height="360" fill="#203654"/><rect width="304" height="360" fill="url(#mp-streets)"/>
  <path fill="#365980" d="M0 155L131 132L149 253L0 278Z"/>
  <g fill="none" stroke="#799cc7">
    <path stroke-width="2.3" d="M0 155L304 103M131 132L160 360M0 278L304 228M194 0L249 360M0 309Q130 266 175 278T304 257M0 315Q130 272 175 284T304 263"/>
    <path d="M0 209Q58 224 95 169T118 220Q118 245 78 243T0 270M0 186Q75 147 75 223T143 222M149 253L307 326"/>
  </g>
  <path stroke="#97bee5" opacity=".52" stroke-width="7" stroke-linecap="round" d="M0 196Q25 170 57 180T91 173Q122 152 118 180" fill="none"/>
  <g fill="#bad2ee" font-size="10" letter-spacing="1.3" transform="rotate(-8 152 195)">
    <text x="17" y="224">FOREST PARK</text><text x="148" y="129">CENTRAL WEST END</text><text x="190" y="312">THE GROVE</text>
  </g>
  <rect width="304" height="360" fill="url(#mp-shade)"/>
</svg>`;
map.innerHTML = `<div class="mp-area">${streetArt}
  <div class="mp-tools"><button data-action="locate"></button><button data-action="create"></button></div>
  <div class="mp-layers" role="group" aria-label="Map layers">${layers.map((name,i)=>`<button data-action="layer" data-i="${i}">${name}</button>`).join('')}</div>
  <div class="mp-pins"></div>
</div>
<div class="mp-list" aria-live="polite"></div>
<div class="mp-panel" role="group" aria-labelledby="mp-title" hidden></div>`;
const find = selector => map.querySelector(selector);
const panel = find('.mp-panel');
const locationButton = find('[data-action="locate"]');
const createButton = find('[data-action="create"]');
const actions = ['Join', 'Ask to join', 'RSVP'];
const confirmations = ['Going', 'Requested', 'Going'];

function locationState() {
  const active = sharingUntil > Date.now();
  if (!active) locationButton.title = '';
  locationButton.innerHTML = `<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 8 18 2 12 18 9 11Z" fill="${active?'currentColor':'none'}" stroke="currentColor" stroke-width="1.6"/></svg>${active?('Stop sharing · '+recipient):'Location off'}`;
  locationButton.setAttribute('aria-label', active ? 'Stop simulated location sharing' : 'Location off. Try sharing with friends');
}
function render() {
  if (location.hash === '#invites' || location.hash === '#city') {
    const next = layer === 2 ? '#invites' : '#city';
    if (location.hash !== next) history.replaceState(history.state, '', next);
  }
  const visible = plans.filter(p => p.layer === layer);
  createButton.textContent = mine ? 'Edit plan' : '＋ Post plan';
  map.querySelectorAll('.mp-layers button').forEach((btn,i) => btn.setAttribute('aria-pressed', i === layer));
  find('.mp-pins').innerHTML = visible.map(p => `<button class="mp-marker" data-action="view" data-i="${plans.indexOf(p)}" style="left:${p.x}%;top:${p.y}%" aria-label="View ${escape(p.title)}">
    ${p.img ? `<img src="assets/p${p.img}.webp" alt="">` : p===mine ? '<b>You</b>' : '<i></i>'}
    <span>${escape(p.label)}</span></button>`).join('');
  find('.mp-list').innerHTML = `<h3>${['Today with friends','Open today','Your invitations'][layer]}</h3>` + visible.map(p => `
    <button class="mp-row" data-action="view" data-i="${plans.indexOf(p)}">
      <span><b>${escape(p.title)}</b><small>${p===mine && p.open ? 'Open · ' : ''}${p.when} · ${p.where}</small></span>
      <strong>${p===mine ? 'Edit' : p.yes ? confirmations[layer] : actions[layer]}</strong>
    </button>`).join('') +
    (layer===1?'<small>Only the neighborhood is visible until the host accepts.</small>':'');
}

let restore;
function show(title, body) {
  restore = document.activeElement;
  find('.mp-area').inert = true;
  find('.mp-list').inert = true;
  panel.innerHTML = `<button data-action="back">← Map</button><h3 tabindex="-1" id="mp-title">${escape(title)}</h3>${body}`;
  panel.hidden = false;
  panel.scrollTop = 0;
  find('#mp-title').focus({preventScroll:true});
}
function closePanel() {
  panel.hidden = true;
  find('.mp-area').inert = false;
  find('.mp-list').inert = false;
  render();
  const target = restore.isConnected ? restore : find(`.mp-row[data-i="${restore.dataset.i}"]`);
  (target || createButton).focus({preventScroll:true});
}
function compose() {
  show(mine?'Edit your plan':'Post a plan', `<form autocomplete="off">
    <label>What<input required maxlength="22" name="activity" pattern=".*\\S.*" placeholder="Picnic" value="${escape(mine?.title||'')}"></label>
    <label>Today at<select name="when">${['6 pm','7 pm','8 pm','9 pm'].map(time=>`<option ${time===mine?.when?'selected':''}>${time}</option>`).join('')}</select></label>
    <label>Where<select name="venue">${venues.map(([name,area],i)=>`<option value="${i}" ${mine?.venue===i?'selected':''}>${name} · ${area}</option>`).join('')}</select></label>
    <label class="mp-check"><input type="checkbox" name="open" ${mine?.open?'checked':''}>Let others ask to join</label>
    <small data-preview></small>
    <button class="mp-main">${mine?'Save changes':'Post plan'}</button>
    ${mine?'<button type="button" data-action="delete">Remove plan</button>':''}
  </form>`);
  const form = panel.querySelector('form');
  function preview() {
    const data = new FormData(form);
    find('[data-preview]').textContent = data.has('open')
      ? 'Others see only “'+(data.get('activity').trim()||'Activity')+' · Today · '+venues[data.get('venue')][1]+'” until you approve.'
      : 'Only friends can see your plan.';
  }
  form.oninput = preview;
  preview();
  form.onsubmit = event => {
    event.preventDefault();
    const data = new FormData(event.target);
    const venue = Number(data.get('venue'));
    const [where, area, x, y] = venues[venue];
    const title = data.get('activity').trim();
    if (!mine) { mine = {}; plans.push(mine); }
    Object.assign(mine,{layer:0, venue, x, y, where, area, title, label:title, when:data.get('when'), open:data.has('open')});
    layer = 0;
    closePanel();
  };
}
function sharing() {
  show('Share with a friend', `<form>
    <p>Try a sample location. This demo never uses your device’s location.</p>
    <label>Only visible to<select name="friend"><option>Ben</option><option>Zoe</option><option>Maya</option></select></label>
    <label>For<select name="minutes"><option value="15">15 minutes</option><option value="60">1 hour</option></select></label>
    <button class="mp-main">Start demo sharing</button>
  </form>`);
  panel.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const data = new FormData(event.target);
    const duration = Number(data.get('minutes'))*60000;
    recipient = data.get('friend');
    sharingUntil = Date.now()+duration;
    timer = setTimeout(locationState,duration);
    locationState();
    locationButton.title = 'Sharing with '+data.get('friend')+' until '+new Date(sharingUntil).toLocaleTimeString();
    closePanel();
  };
}

map.addEventListener('keydown',event => {
  if (event.key==='Escape' && !panel.hidden) closePanel();
});
map.addEventListener('click',event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const i = Number(button.dataset.i);
  const p = plans[i];
  switch(button.dataset.action) {
    case 'layer': layer = i; render(); break;
    case 'view':
      if (p===mine) { compose(); break; }
      show(p.title, `<p><b>${p.when} · ${p.where}</b></p><p>${p.detail}</p>
        <button class="mp-main" data-action="reply" data-i="${i}">${p.yes?['Leave plan','Withdraw request','Cancel RSVP'][layer]:['Join plan','Ask to join','RSVP yes'][layer]}</button>`);
      break;
    case 'reply': p.yes = !p.yes; closePanel(); break;
    case 'create': compose(); break;
    case 'delete': plans.splice(plans.indexOf(mine),1); mine = null; closePanel(); break;
    case 'back': closePanel(); break;
    case 'locate':
      if (sharingUntil <= Date.now()) sharing();
      else {
        clearTimeout(timer);
        sharingUntil = 0;
        locationButton.title = '';
        locationState();
      }
      break;
  }
});
document.addEventListener('visibilitychange',locationState);
locationState();
render();
function syncLayer() {
  if (location.hash === '#invites' || location.hash === '#city') {
    layer = location.hash === '#invites' ? 2 : 0;
    if (!panel.hidden) closePanel();
    else render();
  }
}
window.addEventListener('hashchange',syncLayer);
document.addEventListener('kaza:open-map',syncLayer);
