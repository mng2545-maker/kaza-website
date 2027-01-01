// "See Kaza in real life": a little blue bear jumps out of the button, waves
// "follow me", climbs up the headline and goes into the door in the Kaza logo.
// The door then opens around the visitor, the way the site itself opens, and
// they arrive on the app page. Without this script, or with reduced motion,
// the buttons are ordinary links.
const NAVY = '#141f31', PALE = '#e8f0ff', SHADE = '#6f97d6', LIMB = '#90b4ea';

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

// Three poses: waving at you, walking away, and climbing with both paws up.
function bear(id) {
  const paint = `url(#${id})`;
  const leg = (side, x, pad) => `<g class="leg-${side}"><ellipse cx="${x}" cy="231" rx="25" ry="23" fill="${paint}"/>` +
    (pad ? `<ellipse cx="${x}" cy="237" rx="13" ry="11" fill="${PALE}"/>` : '') + '</g>';
  const arm = (side, x, turn, pad) => `<g class="arm-${side}"><g transform="rotate(${turn} ${x} 180)"><ellipse cx="${x}" cy="180" rx="17" ry="33" fill="${paint}"/>` +
    (pad ? `<ellipse cx="${x}" cy="200" rx="9" ry="10" fill="${PALE}"/>` : '') + '</g></g>';
  const reach = (side, path, x) => `<g class="reach-${side}" fill="none" stroke-linecap="round"><path d="${path}" stroke="#47699f" stroke-width="38"/>
    <path d="${path}" stroke="${LIMB}" stroke-width="31"/><circle cx="${x}" cy="30" r="21" fill="#a6c6f5" stroke="#47699f" stroke-width="4"/><circle cx="${x}" cy="30" r="9" fill="${PALE}"/></g>`;
  const body = `<ellipse cx="100" cy="182" rx="55" ry="56" fill="${paint}"/>`;
  const tail = `<circle cx="100" cy="213" r="15" fill="${SHADE}"/>`;
  const behind = `${tail}${head(paint, false)}
      <path d="M55 134q45 28 90 0l-4 17q-41 22-82 0z" fill="${NAVY}"/><path d="M93 158l-13 27 17-6zm14 0l13 27-17-6z" fill="${NAVY}"/>`;
  // Both paws up, looking back at you, so it reads as a bear climbing.
  const climbing = `${reach('l', 'M68 172C34 152 14 98 16 34', 16)}${reach('r', 'M132 172C166 152 186 98 184 34', 184)}
      ${leg('l', 62, true)}${leg('r', 138, true)}${body}<ellipse cx="100" cy="191" rx="32" ry="35" fill="${PALE}"/>${head(paint, true)}
      <path d="M55 134q45 28 90 0l-4 17q-41 22-82 0z" fill="${NAVY}"/><path d="M118 156l18 30-21-3z" fill="${NAVY}"/>`;
  return `<svg viewBox="0 0 200 260" aria-hidden="true">${fur(id)}
    <g class="front">${leg('l', 70, true)}${leg('r', 130, true)}${arm('l', 49, 28)}${body}
      <ellipse cx="100" cy="191" rx="32" ry="35" fill="${PALE}"/>${head(paint, true)}
      <path d="M55 134q45 28 90 0l-4 17q-41 22-82 0z" fill="${NAVY}"/><path d="M118 156l18 30-21-3z" fill="${NAVY}"/>
      ${arm('r', 151, -28, true)}</g>
    <g class="back" style="display:none">${leg('l', 70)}${leg('r', 130)}${arm('l', 49, 28)}${arm('r', 151, -28)}${body}${behind}</g>
    <g class="climb" style="display:none">${climbing}</g>
  </svg>`;
}

const face = id => `<svg viewBox="26 10 148 140" aria-hidden="true">${fur(id)}${head(`url(#${id})`, true)}</svg>`;
document.querySelectorAll('[data-bear-face]').forEach((spot, i) => spot.innerHTML = face('bear-face-' + i));

// The doorway in the Kaza mark, in the mark's own 644 × 628 drawing.
const OPENING = 'M312 177Q222 194 222 290V628H422V290Q422 194 332 177Z';
const SHIELD = 'M0 0H312V177Q222 194 222 290V628C76 552 0 472 0 348ZM332 0H644V348C644 472 568 552 422 628V290Q422 194 332 177Z';
const doorPath = map => {
  const p = (x, y) => map(x, y).map(n => n.toFixed(1)).join(' ');
  return `M${p(312, 177)}Q${p(222, 194)} ${p(222, 290)}L${p(222, 628)}L${p(422, 628)}L${p(422, 290)}Q${p(422, 194)} ${p(332, 177)}Z`;
};

const calm = matchMedia('(prefers-reduced-motion: reduce)');
let stage = null;   // covers the window: catches clicks, holds the opening door
let layer = null;   // lies on the page itself: the bear walks on this
let borrowed = [];  // the button's own bear, hidden while ours is out
let going = '';

function leave() {
  const href = going;
  going = '';
  if (href) location.assign(href);
}
// The site has its own doorway between pages. The bear has already opened one.
addEventListener('pageswap', event => { if (stage) event.viewTransition?.skipTransition(); });

const hold = event => event.preventDefault();
const holdKeys = event => {
  if (event.key === 'Escape') return leave();
  // Space still presses the Skip button; every other scrolling key waits.
  if (event.key === ' ' && event.target.closest?.('.walk-skip')) return;
  if (/^(Arrow|Page|Home$|End$| $)/.test(event.key)) event.preventDefault();
};
function clear() {
  stage?.remove();
  layer?.remove();
  borrowed.forEach(el => el.style.visibility = '');
  stage = layer = null;
  borrowed = [];
  going = '';
  removeEventListener('wheel', hold);
  removeEventListener('touchmove', hold);
  removeEventListener('keydown', holdKeys);
}
// Coming back with the Back button must not show the bear still standing there.
addEventListener('pageshow', event => { if (event.persisted) clear(); });

const inOut = p => p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const mix = (a, b, p) => a + (b - a) * p;
const onPage = el => {
  const r = el.getBoundingClientRect();
  return {left: r.left + scrollX, top: r.top + scrollY, width: r.width, height: r.height};
};

// Where to grab a letter of the headline: its middle, its foot and its top.
function letter(line, character) {
  const text = line.firstChild, i = Math.max(0, text.textContent.indexOf(character));
  const range = document.createRange();
  range.setStart(text, i);
  range.setEnd(text, i + 1);
  const r = range.getBoundingClientRect();
  const size = parseFloat(getComputedStyle(line).fontSize);
  const foot = r.bottom + scrollY - r.height * .24;
  return {x: r.left + scrollX + r.width / 2, foot, top: foot - size * .7, size};
}

// The app page, loaded out of sight so that the door can open onto it.
function preview(frame, href) {
  frame.addEventListener('load', () => {
    const view = frame.contentWindow, spot = view?.document.getElementById(href.split('#')[1]);
    if (!spot) return;
    const gap = parseFloat(view.getComputedStyle(spot).scrollMarginTop) || 0;
    view.scrollTo({top: spot.getBoundingClientRect().top + view.scrollY - gap, behavior: 'instant'});
  });
  frame.src = href.split('#')[0] + '?peek';
}

async function walk(button) {
  const lobby = document.querySelector('.lobby'), hero = document.querySelector('.hello');
  const mark = lobby.querySelector('header .logo svg');
  const lines = hero.querySelectorAll('h1 > span');
  const heroTop = onPage(hero).top;

  stage = document.createElement('div');
  stage.className = 'walk';
  stage.setAttribute('role', 'dialog');
  stage.setAttribute('aria-label', 'Your Kaza guide is taking you to the app');
  stage.innerHTML = `
    <svg class="walk-zoom" viewBox="0 0 644 628" aria-hidden="true"><g>
      <path class="walk-field" fill-rule="evenodd" d="M-20000 -20000H20000V20000H-20000Z${OPENING}" fill="${getComputedStyle(lobby).backgroundColor}"/>
      <path fill="#fff" d="${SHIELD}"/></g></svg>
    <iframe class="walk-peek" title="The app page" tabindex="-1" aria-hidden="true" scrolling="no"></iframe>
    <div class="walk-window"></div>
    <button type="button" class="walk-skip">Skip</button>`;
  layer = document.createElement('div');
  layer.className = 'walk-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `<div class="walk-glow"></div><div class="walk-bear">${bear('bear-walk')}</div><p class="walk-say">Follow me!</p>`;
  document.body.append(stage, layer);
  const mine = stage;
  const here = () => stage === mine && going;
  stage.addEventListener('click', leave);
  addEventListener('wheel', hold, {passive: false});
  addEventListener('touchmove', hold, {passive: false});
  addEventListener('keydown', holdKeys);
  stage.querySelector('.walk-skip').focus({preventScroll: true});
  const peek = stage.querySelector('.walk-peek');
  preview(peek, going);

  const friend = layer.querySelector('.walk-bear');
  const front = friend.querySelector('.front'), back = friend.querySelector('.back'), climber = friend.querySelector('.climb');
  const say = layer.querySelector('.walk-say'), glow = layer.querySelector('.walk-glow');
  const pose = next => [front, back, climber].forEach(p => p.style.display = p === next ? '' : 'none');

  const targets = [letter(lines[2], 't'), letter(lines[1], 'o'), letter(lines[0], 'N')];
  // The bear is sized to the headline, so it reads as climbing the letters.
  const w = Math.max(48, Math.min(108, targets[0].size * .72)), h = w * 1.3;
  friend.style.width = w + 'px';
  let now = {x: 0, y: 0, size: 1};
  // x and y are where the bear's feet are on the page.
  function place(x, y, size = 1, tilt = 0, squash = 1, narrow = 1) {
    now = {x, y, size};
    friend.style.transform = `translate(${x - w / 2}px,${y - h}px) scale(${size * narrow},${size * squash}) rotate(${tilt}deg)`;
  }
  // The page follows the bear upward, never past the headline.
  function follow(y) {
    const want = Math.max(heroTop, Math.min(scrollY, y - innerHeight * .62));
    if (want < scrollY - .5) scrollTo({top: want, behavior: 'instant'});
  }
  const tween = (ms, step, ease = inOut) => new Promise(done => {
    let start;
    const frame = time => {
      if (!here()) return done(false);
      start ??= time;
      const p = Math.min(1, (time - start) / ms);
      step(ease(p), p);
      if (p < 1) requestAnimationFrame(frame); else done(true);
    };
    requestAnimationFrame(frame);
  });
  const leap = (x, y, size, lift, ms) => {
    const from = {...now};
    return tween(ms, (p, t) => {
      const at = mix(from.y, y, p) - Math.sin(Math.PI * t) * lift;
      place(mix(from.x, x, p), at, mix(from.size, size, p), Math.sin(Math.PI * t) * (x < from.x ? -12 : 12));
      follow(at);
    });
  };
  // Hand over hand, up the face of a letter.
  const climb = (target, size, ms) => {
    const from = {...now};
    const [left, right] = ['l', 'r'].map(s => climber.querySelector('.reach-' + s));
    const [footL, footR] = ['l', 'r'].map(s => climber.querySelector('.leg-' + s));
    return tween(ms, (p, t) => {
      const swing = Math.sin(t * Math.PI * 4);
      left.style.transform = `translateY(${swing * 17}px)`;
      right.style.transform = `translateY(${-swing * 17}px)`;
      footL.style.transform = `translateY(${-swing * 12}px)`;
      footR.style.transform = `translateY(${swing * 12}px)`;
      const y = mix(from.y, target.top, p);
      place(target.x + swing * w * .06, y, mix(from.size, size, p), swing * 7);
      follow(y);
    }, t => t);
  };

  // Out of the button, with a hop, to stand on top of it.
  const box = onPage(button);
  const own = button.querySelector('[data-bear-face]') || button.parentElement.querySelector(':scope > [data-bear-face]');
  const icon = onPage(own);
  borrowed = [own, ...button.parentElement.querySelectorAll(':scope > i')];
  borrowed.forEach(el => el.style.visibility = 'hidden');
  const start = {x: icon.left + icon.width / 2, y: icon.top + icon.height};
  const stand = {x: box.left + box.width / 2, y: box.top + 4};
  place(start.x, start.y, .3);
  await tween(520, (p, t) => place(mix(start.x, stand.x, p), mix(start.y, stand.y, p) - Math.sin(Math.PI * t) * h * .9,
    mix(.3, 1, p), Math.sin(Math.PI * t) * -10));
  if (!await tween(160, (p, t) => place(stand.x, stand.y, 1, 0, 1 - Math.sin(Math.PI * t) * .16))) return;

  // "Follow me."
  say.style.left = Math.max(12, stand.x + w * .34) + 'px';
  say.style.top = stand.y - h - 30 + 'px';
  say.animate([{opacity: 0, transform: 'scale(.6) translateY(10px)'}, {opacity: 1, transform: 'none'}], {duration: 220, fill: 'forwards'});
  front.querySelector('.arm-r').animate([[0, 0, 0], [17, -8, -142], [16, -2, -96], [17, -8, -142], [16, -2, -96], [0, 0, 0]]
    .map(([x, y, turn]) => ({transform: `translate(${x}px,${y}px) rotate(${turn}deg)`})), {duration: 800});
  if (!await tween(850, t => place(stand.x, stand.y, 1, Math.sin(t * Math.PI * 4) * 4), t => t)) return;

  // Turn around, reach up and set off.
  say.animate([{opacity: 1}, {opacity: 0}], {duration: 160, fill: 'forwards'});
  await tween(110, p => place(stand.x, stand.y, 1, 0, 1, 1 - p * .95));
  pose(climber);
  if (!await tween(110, p => place(stand.x, stand.y, 1, 0, 1, .05 + p * .95))) return;

  // Up "Join the club.", "No strangers." and "New city." From the button further
  // down the page, the first leap is a long one and the page travels with it.
  const far = stand.y - targets[0].foot;
  await leap(targets[0].x, targets[0].foot, .95, h * .7, Math.min(1000, 360 + Math.max(0, far - h) * .6));
  await climb(targets[0], .93, 430);
  await leap(targets[1].x, targets[1].foot, .9, h * .35, 320);
  await climb(targets[1], .86, 430);
  await leap(targets[2].x, targets[2].foot, .82, h * .35, 320);
  if (!await climb(targets[2], .76, 430)) return;

  // One big jump to the door in the logo, which lights up to meet it.
  const logo = onPage(mark);
  const unit = Math.min(logo.width / 644, logo.height / 628);
  const inset = {x: logo.left + (logo.width - 644 * unit) / 2, y: logo.top + (logo.height - 628 * unit) / 2};
  const door = {x: inset.x + 322 * unit, y: inset.y + 628 * unit};
  Object.assign(glow.style, {left: inset.x + 222 * unit + 'px', top: inset.y + 190 * unit + 'px',
    width: 200 * unit + 'px', height: 438 * unit + 'px'});
  glow.animate([{opacity: 0}, {opacity: 1}], {duration: 500, fill: 'forwards'});
  const small = 438 * unit * 1.5 / h;
  await leap(door.x, door.y + 12 * unit, small, h * .45, 620);
  if (heroTop < scrollY - .5) scrollTo({top: heroTop, behavior: 'instant'});
  pose(back);
  ['l', 'r'].forEach((side, i) => back.querySelector('.leg-' + side).animate(
    [{transform: 'translateY(0)'}, {transform: 'translateY(-15px)'}, {transform: 'translateY(0)'}], {duration: 200, delay: i * 100, iterations: 2}));
  const from = {...now};
  if (!await tween(420, p => {
    place(door.x, mix(from.y, door.y - 20 * unit, p), mix(from.size, small * .5, p));
    friend.style.opacity = 1 - smooth((p - .45) / .55);
  })) return;

  // The door opens around you, the same way the site does when you scroll in.
  await openDoor(mark, tween);
  if (here()) leave();
}

function openDoor(mark, tween) {
  const zoom = stage.querySelector('.walk-zoom'), group = zoom.querySelector('g'), field = zoom.querySelector('.walk-field');
  const peek = stage.querySelector('.walk-peek'), light = stage.querySelector('.walk-window');
  const r = mark.getBoundingClientRect();
  const unit = Math.min(r.width / 644, r.height / 628);
  const left = r.left + (r.width - 644 * unit) / 2, top = r.top + (r.height - 628 * unit) / 2;
  const wide = document.documentElement.clientWidth, high = innerHeight;
  Object.assign(zoom.style, {left: left + 'px', top: top + 'px', width: 644 * unit + 'px', height: 628 * unit + 'px'});
  // At the end the window fits inside the straight part of the doorway.
  const end = Math.max(wide, high) * 1.03 / (200 * unit);
  const middle = {x: (wide / 2 - left) / unit, y: (high / 2 - top) / unit};
  function draw(p) {
    const z = Math.pow(end, p * (.65 + .35 * p)), m = smooth(p / .6);
    const cx = mix(322, middle.x, m), cy = mix(390, middle.y, m);
    group.setAttribute('transform', `translate(${cx} ${cy}) scale(${z}) translate(-322 -390)`);
    const clip = p < 1 ? `path("${doorPath((x, y) => [left + unit * (cx + z * (x - 322)), top + unit * (cy + z * (y - 390))])}")` : 'none';
    peek.style.clipPath = light.style.clipPath = clip;
    field.style.opacity = smooth(p / .16);
    light.style.opacity = 1 - smooth((p - .14) / .36);
  }
  draw(0);
  stage.classList.add('opening');
  layer.style.display = 'none';
  return tween(1200, draw, p => p);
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
