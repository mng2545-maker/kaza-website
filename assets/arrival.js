// The photos move on request, never on a timer.
const hero = document.querySelector('.hangout');
const frames = [...hero.querySelectorAll('.reel img')];
const note = hero.querySelector('.scribble');
const counter = hero.querySelector('.counter');
const controls = hero.querySelector('.gallery-nav');
let now = 0;
function changePhoto(step) {
  now = (now + step + frames.length) % frames.length;
  frames.forEach((image, i) => {
    image.classList.toggle('current', i === now);
    image.setAttribute('aria-hidden', String(i !== now));
  });
  note.setAttribute('aria-label', 'You’re invited! Open the ' + ['rooftop','tennis','dinner'][now] + ' invitation');
  counter.style.setProperty('--slide', now);
  counter.querySelector('b').textContent = String(now + 1).padStart(2, '0');
  counter.setAttribute('aria-label', frames[now].alt + ', photo ' + (now+1) + ' of ' + frames.length);
}
controls.querySelectorAll('button').forEach((button,i) => {
  button.addEventListener('click',()=>changePhoto(i ? 1 : -1));
});
controls.addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  changePhoto(e.key === 'ArrowRight' ? 1 : -1);
});
let origin;
hero.addEventListener('touchstart', e => {
  origin = e.touches.length === 1 && !e.target.closest('a,button') ? e.touches[0] : null;
}, {passive:true});
hero.addEventListener('touchend', e => {
  if (!origin) return;
  const dx = e.changedTouches[0].clientX - origin.clientX;
  const dy = e.changedTouches[0].clientY - origin.clientY;
  origin = null;
  if (Math.abs(dx) > Math.max(50,Math.abs(dy)*1.4)) changePhoto(-Math.sign(dx));
}, {passive:true});

// A short conversation, including the part that makes showing up alone easier.
const invites = {
  roof: {
    name:'Maya', photo:'p2',
    invite:'Zoe, Ben and I are bringing pizza up to the roof. Got a song for the playlist?',
    line:'I’ll bring my favorite track.',
    response:'You get the first song. I’ll wait by the stairs with the speaker.',
    solo:'Of course! Zoe’s new too. Meet me downstairs at 5:55 and we’ll head up together.'
  },
  tennis: {
    name:'Ben', photo:'p1',
    invite:'Maya and Kai are in. We need a fourth for doubles. My serve still hits the net half the time.',
    line:'I’m rusty. Can I borrow a racket?',
    response:'I’ve got a spare. You and me against Maya and Kai?',
    solo:'Yes, let’s be partners. I’ll be by the gate five minutes early, carrying two rackets.'
  },
  dinner: {
    name:'Zoe', photo:'p6',
    invite:'We have a table for six and one seat left. Ben’s already picked out three appetizers.',
    line:'Save me a seat. I’m in!',
    response:'Done. Ask for Zoe’s table when you get here. We’ll be by the window.',
    solo:'Please do! I’ll meet you out front. Ben and Kai are coming on their own too.'
  }
};
const dialog = document.querySelector('.invite-preview');
const replies = dialog.querySelector('.reply-space');
const printButtons = [...document.querySelectorAll('[data-hang]')];
note.addEventListener('click', () => printButtons[now].click());
const responses = new Map();

function option(text, fn, primary = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = primary ? 'btn' : 'quiet';
  button.textContent = text;
  button.addEventListener('click', fn);
  replies.append(button);
}
function preview(key, focus = false) {
  const plan = invites[key];
  const state = responses.get(key);
  replies.replaceChildren();
  if (state) {
    const text = document.createElement('p');
    text.className = 'bubble';
    text.textContent = state === 'solo' ? 'Can I come solo?' : plan.line;
    const host = document.createElement('p');
    host.textContent = state === 'solo' ? plan.solo : plan.response;
    replies.append(text, host);
  }
  function respond(value) {
    responses.set(key,value);
    const label = document.querySelector('[data-hang="'+key+'"] strong');
    label.dataset.joined = String(value === 'yes');
    preview(key,true);
  }
  if (state !== 'yes') option(plan.line, () => respond('yes'), true);
  if (!state) option('Can I come solo?', () => respond('solo'));
  if (state === 'yes') option('Leave this hangout', () => respond(null));
  if (focus) replies.querySelector('button').focus({preventScroll:true});
  dialog.scrollTop = focus ? dialog.scrollHeight : 0;
}
printButtons.forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.hang;
  const plan = invites[key];
  dialog.querySelector('.invite-photo').src = button.querySelector('img').src;
  dialog.querySelector('#invite-title').textContent = button.querySelector('strong').textContent;
  dialog.querySelector('.where').textContent = 'Friday · ' + button.querySelector('span').textContent;
  dialog.querySelector('.host img').src = 'assets/' + plan.photo + '.webp';
  dialog.querySelector('.host strong').textContent = plan.name + ' · Host';
  dialog.querySelector('.host p').textContent = plan.invite;
  preview(key);
  dialog.showModal();
  dialog.scrollTop = 0;
}));
dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
});

// Give the next page the actual screen geometry of the opening. The rest of
// the site keeps its regular transition, including Back and Forward.
const entrance = hero.querySelector('.portal');
const reel = hero.querySelector('.reel');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const wall = hero.querySelector('.architecture');
// A small change of perspective inside the fixed frame on fine pointers.
entrance.addEventListener('pointermove', e => {
  if (reduced.matches || e.pointerType !== 'mouse') return;
  const r = entrance.getBoundingClientRect();
  reel.style.setProperty('--px', ((.5 - (e.clientX-r.left)/r.width) * 3)+'%');
  reel.style.setProperty('--py', ((.5 - (e.clientY-r.top)/r.height) * 3)+'%');
});
entrance.addEventListener('pointerleave', () => {
  reel.style.removeProperty('--px');
  reel.style.removeProperty('--py');
});
let crossing = false;
const resetEntrance = () => {
  crossing = false;
  document.documentElement.classList.remove('enter-kaza','fallback');
  reel.style.removeProperty('view-transition-name');
  wall.getAnimations().forEach(a => a.cancel());
};
addEventListener('pageshow', resetEntrance);
document.addEventListener('click', event => {
  const link = event.target.closest('a[href="app.html"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.altKey || event.shiftKey || reduced.matches || document.querySelector('.menu[open]')) return;
  const r = reel.getBoundingClientRect();
  if (r.bottom <= 0 || r.top >= innerHeight) return;
  if ('onpageswap' in window && CSS.supports('view-transition-name', 'foyer')) {
    reel.style.viewTransitionName = ['roof-view','court-view','table-view'][now];
    document.documentElement.classList.add('enter-kaza');
    // A cancelled navigation should not affect the next link.
    setTimeout(resetEntrance, 4500);
    return;
  }
  if (!wall.animate) return;
  event.preventDefault();
  if (crossing) return;
  crossing = true;
  document.documentElement.classList.add('fallback');
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const scale = Math.max(innerWidth / r.width, 1.65 * innerHeight / r.height) * 1.05;
  const animation = wall.animate([
    {transform:'none'}, {transform:`translate(${innerWidth/2-x}px,${innerHeight/2-y}px) scale(${scale})`}
  ], {duration:760, easing:'cubic-bezier(.63,0,.19,1)', fill:'forwards'});
  wall.style.transformOrigin = x+'px '+(y - wall.getBoundingClientRect().top)+'px';
  document.documentElement.classList.add('enter-kaza');
  animation.onfinish = () => location.assign(link.href);
});
