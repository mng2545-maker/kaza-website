// "See Kaza in real life": a little blue bear pops out, waves "follow me",
// walks through the door in the Kaza mark, and the app page opens with its video.
// Without this script, or with reduced motion, the buttons are ordinary links.
const NAVY = '#141f31', PALE = '#e8f0ff', SHADE = '#6f97d6';

const fur = id => `<defs><radialGradient id="${id}" cx="38%" cy="28%" r="85%">
  <stop offset="0" stop-color="#a6c6f5"/><stop offset="1" stop-color="#7aa3e0"/></radialGradient></defs>`;

function head(paint, face) {
  const ears = [48, 152].map(x => `<circle cx="${x}" cy="42" r="26" fill="${paint}"/>` +
    (face ? `<circle cx="${x}" cy="43" r="13" fill="${PALE}"/>` : '')).join('');
  return ears + `<ellipse cx="100" cy="88" rx="68" ry="60" fill="${paint}"/>` + (face ? `
    <ellipse cx="100" cy="110" rx="31" ry="23" fill="${PALE}"/>
    <g fill="${NAVY}"><circle cx="73" cy="82" r="7.5"/><circle cx="127" cy="82" r="7.5"/><ellipse cx="100" cy="100" rx="11" ry="8"/></g>
    <g fill="#fff"><circle cx="75.5" cy="79" r="2.6"/><circle cx="129.5" cy="79" r="2.6"/></g>
    <path d="M100 107v8m-12 1q12 11 24 0" fill="none" stroke="${NAVY}" stroke-width="3.4" stroke-linecap="round"/>` : '');
}

function bear(id) {
  const paint = `url(#${id})`;
  const leg = (side, x, pad) => `<g class="leg-${side}"><ellipse cx="${x}" cy="231" rx="25" ry="23" fill="${paint}"/>` +
    (pad ? `<ellipse cx="${x}" cy="237" rx="13" ry="11" fill="${PALE}"/>` : '') + '</g>';
  const arm = (side, x, turn, pad) => `<g class="arm-${side}"><g transform="rotate(${turn} ${x} 180)"><ellipse cx="${x}" cy="180" rx="17" ry="33" fill="${paint}"/>` +
    (pad ? `<ellipse cx="${x}" cy="200" rx="9" ry="10" fill="${PALE}"/>` : '') + '</g></g>';
  const body = `<ellipse cx="100" cy="182" rx="55" ry="56" fill="${paint}"/>`;
  return `<svg viewBox="0 0 200 260" aria-hidden="true">${fur(id)}
    <g class="front">${leg('l', 70, true)}${leg('r', 130, true)}${arm('l', 49, 28)}${body}
      <ellipse cx="100" cy="191" rx="32" ry="35" fill="${PALE}"/>${head(paint, true)}
      <path d="M55 134q45 28 90 0l-4 17q-41 22-82 0z" fill="${NAVY}"/><path d="M118 156l18 30-21-3z" fill="${NAVY}"/>
      ${arm('r', 151, -28, true)}</g>
    <g class="back" style="display:none">${leg('l', 70)}${leg('r', 130)}${arm('l', 49, 28)}${arm('r', 151, -28)}${body}
      <circle cx="100" cy="213" r="15" fill="${SHADE}"/>${head(paint, false)}
      <path d="M55 134q45 28 90 0l-4 17q-41 22-82 0z" fill="${NAVY}"/><path d="M93 158l-13 27 17-6zm14 0l13 27-17-6z" fill="${NAVY}"/></g>
  </svg>`;
}

const face = id => `<svg viewBox="26 10 148 140" aria-hidden="true">${fur(id)}${head(`url(#${id})`, true)}</svg>`;
document.querySelectorAll('[data-bear-face]').forEach((spot, i) => spot.innerHTML = face('bear-face-' + i));

const calm = matchMedia('(prefers-reduced-motion: reduce)');
let stage = null;
let going = '';

function leave() {
  const href = going;
  going = '';
  if (href) location.assign(href);
}
// The site has its own doorway between pages. The bear has already walked through one.
addEventListener('pageswap', event => { if (stage) event.viewTransition?.skipTransition(); });
function clear() {
  stage?.remove();
  stage = null;
  going = '';
  document.documentElement.style.overflow = '';
}
// Coming back with the Back button must not show the bear still standing there.
addEventListener('pageshow', event => { if (event.persisted) clear(); });

async function walk(button) {
  // One unit sizes the door and the bear. Tall phones get a little more of their width.
  const wide = innerWidth, high = innerHeight, u = Math.min(wide * 1.35, high) / 100;
  stage = document.createElement('div');
  stage.className = 'walk';
  stage.style.setProperty('--u', u + 'px');
  stage.setAttribute('role', 'dialog');
  stage.setAttribute('aria-label', 'Your Kaza guide is walking you to the app');
  stage.innerHTML = `
    <svg class="walk-door" viewBox="0 0 644 628" aria-hidden="true">
      <defs><radialGradient id="door-light" cx="50%" cy="78%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b7d0f8"/></radialGradient></defs>
      <path d="M312 177Q222 194 222 290V628H422V290Q422 194 332 177Z" fill="url(#door-light)"/>
      <path fill="#fff" d="M0 0H312V177Q222 194 222 290V628C76 552 0 472 0 348ZM332 0H644V348C644 472 568 552 422 628V290Q422 194 332 177Z"/>
    </svg>
    <div class="walk-bear">${bear('bear-walk')}</div>
    <p class="walk-say">Follow me!</p>
    <div class="walk-light"></div>
    <button type="button" class="walk-skip">Skip</button>`;
  document.body.append(stage);
  document.documentElement.style.overflow = 'hidden';
  const mine = stage;
  stage.addEventListener('click', leave);
  stage.querySelector('.walk-skip').focus({preventScroll: true});

  const friend = stage.querySelector('.walk-bear');
  const front = friend.querySelector('.front'), back = friend.querySelector('.back');
  const say = stage.querySelector('.walk-say'), light = stage.querySelector('.walk-light');
  const w = 26 * u, h = w * 1.3;
  // Where the bear's feet are, and how big it is.
  const at = (x, y, size = 1, sx = 1, tilt = 0) =>
    `translate(${x - w / 2}px,${y - h}px) scale(${size * sx},${size}) rotate(${tilt}deg)`;
  const play = (el, frames, options) => el.animate(frames, {fill: 'forwards', easing: 'ease-in-out', ...options}).finished;

  const from = button.getBoundingClientRect();
  const begin = {x: from.left + from.width / 2, y: from.top + from.height / 2};
  const spot = {x: wide / 2 - Math.min(23 * u, wide / 2 - w / 2 - 8), y: high / 2 + 33 * u};
  const door = {x: wide / 2, y: high / 2 + 24.4 * u};

  play(stage, [{opacity: 0}, {opacity: 1}], {duration: 260});
  // Out of the button, with a hop.
  await play(friend, [
    {transform: at(begin.x, begin.y, .12)},
    {transform: at((begin.x + spot.x) / 2, Math.min(begin.y, spot.y) - 9 * u, .8, 1, -8), offset: .55},
    {transform: at(spot.x, spot.y, 1.08, 1, 3), offset: .85},
    {transform: at(spot.x, spot.y)}
  ], {duration: 750});
  if (stage !== mine || !going) return;

  // "Follow me."
  say.style.left = Math.max(12, spot.x - w * .15) + 'px';
  say.style.top = spot.y - h - 7 * u + 'px';
  play(say, [{opacity: 0, transform: 'scale(.6) translateY(10px)'}, {opacity: 1, transform: 'none'}], {duration: 240});
  const arm = front.querySelector('.arm-r');
  play(friend, [{transform: at(spot.x, spot.y)}, {transform: at(spot.x, spot.y, 1, 1, 6)}, {transform: at(spot.x, spot.y, 1, 1, -2)},
    {transform: at(spot.x, spot.y, 1, 1, 6)}, {transform: at(spot.x, spot.y)}], {duration: 1200});
  // Paw up, then two beckons toward the door.
  await play(arm, [[0, 0, 0], [17, -8, -142], [16, -2, -96], [17, -8, -142], [16, -2, -96], [17, -8, -142], [0, 0, 0]]
    .map(([x, y, turn]) => ({transform: `translate(${x}px,${y}px) rotate(${turn}deg)`})), {duration: 1300, easing: 'linear'});
  if (stage !== mine || !going) return;

  // Turn around.
  play(say, [{opacity: 1}, {opacity: 0}], {duration: 180});
  await play(friend, [{transform: at(spot.x, spot.y)}, {transform: at(spot.x, spot.y - 2 * u, 1, .05)}], {duration: 130});
  front.style.display = 'none';
  back.style.display = '';
  await play(friend, [{transform: at(spot.x, spot.y - 2 * u, 1, .05)}, {transform: at(spot.x, spot.y)}], {duration: 130});

  // Walk to the door.
  const steps = 5;
  const path = Array.from({length: steps * 2 + 1}, (_, i) => {
    const p = i / (steps * 2), up = i % 2;
    return {transform: at(spot.x + (door.x - spot.x) * p, spot.y + (door.y - spot.y) * p - up * 1.6 * u,
      1 - .48 * p, 1, up ? (i % 4 === 1 ? -4 : 4) : 0)};
  });
  ['l', 'r'].forEach((side, i) => back.querySelector('.leg-' + side).animate(
    [{transform: 'translateY(0)'}, {transform: 'translateY(-13px)'}, {transform: 'translateY(0)'}],
    {duration: 520, delay: i * 260, iterations: 3}));
  await play(friend, path, {duration: 1300, easing: 'linear'});
  if (stage !== mine || !going) return;

  // In through the door, and the light opens into the app page.
  await play(friend, [{transform: at(door.x, door.y, .52), opacity: 1},
    {transform: at(door.x, door.y - 3 * u, .36), opacity: 0}], {duration: 380});
  const doorway = {left: door.x - 7.8 * u + 'px', top: door.y - 35 * u + 'px', width: 15.6 * u + 'px', height: 35 * u + 'px',
    borderRadius: 7.8 * u + 'px ' + 7.8 * u + 'px 0px 0px'};
  await play(light, [{...doorway, opacity: 0}, {...doorway, opacity: 1, offset: .25},
    {left: '0px', top: '0px', width: wide + 'px', height: high + 'px', borderRadius: '0px 0px 0px 0px', opacity: 1}], {duration: 600});
  if (stage === mine) leave();
}

document.addEventListener('click', event => {
  const button = event.target.closest('a.see-life');
  if (!button || calm.matches || stage || !document.body.animate ||
    event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  going = button.getAttribute('href');
  // If anything goes wrong, still take the visitor to the app page.
  walk(button).catch(leave);
});
addEventListener('keydown', event => { if (event.key === 'Escape' && stage) leave(); });
