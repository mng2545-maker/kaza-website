const guide = document.querySelector('.saturday');
const stops = [...guide.querySelectorAll('.stops button')];
const panorama = guide.querySelector('.panorama');
const copy = guide.querySelector('.copy button');
const message = guide.querySelector('[role=status]');
const keys = document.querySelector('.keys');
const keyArt = keys.querySelector('img');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let selected = 0;
let feedback;

function swing() {
  if (!motion.matches) return;
  keyArt.getAnimations().forEach(animation => animation.cancel());
  keyArt.animate([0,-13,10,-6,3,-1,0].map(angle => ({
    rotate: angle+'deg', easing: 'ease-in-out'
  })), {duration:1100});
}
keys.addEventListener('pointerenter', swing);
keys.addEventListener('focus', swing);
keys.addEventListener('click', () => {
  guide.querySelector('h2').focus({preventScroll:true});
});

function select(index) {
  if (index === selected || index < 0 || index >= stops.length) return;
  selected = index;
  guide.style.setProperty('--stop',selected);
  message.textContent = '';
  stops.forEach((button,i) => {
    button.setAttribute('aria-pressed',i === selected);
    document.getElementById(button.getAttribute('aria-controls')).hidden = i !== selected;
  });
}
stops.forEach((button,i) => {
  button.addEventListener('click', () => select(i));
  button.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const step = e.key === 'ArrowLeft' ? -1 : 1;
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? stops.length-1 : (i+step+stops.length)%stops.length;
    select(to);
    stops[to].focus({preventScroll:true});
  });
});

// Keep the native vertical scroll. Dragging tracks the street, with a slower sky.
let drag;
panorama.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0) return;
  drag = {id:e.pointerId, x:e.clientX};
  panorama.setPointerCapture(e.pointerId);
});
panorama.addEventListener('pointermove', e => {
  if (e.pointerId !== drag?.id || !motion.matches) return;
  const dx = e.clientX - drag.x;
  const end = selected === 0 && dx>0 || selected === stops.length-1 && dx<0;
  panorama.classList.add('dragging');
  panorama.style.setProperty('--offset',dx*(end ? .12 : .78)+'px');
});
function release(e) {
  if (e.pointerId !== drag?.id) return;
  const dx = e.clientX-drag.x;
  drag = null;
  panorama.classList.remove('dragging');
  panorama.style.removeProperty('--offset');
  if (e.type === 'pointerup' && Math.abs(dx)>42) select(selected-Math.sign(dx));
}
['pointerup','pointercancel','lostpointercapture'].forEach(event => panorama.addEventListener(event,release));

copy.addEventListener('click', async () => {
  const invitation = guide.querySelector('article:not([hidden]) p');
  clearTimeout(feedback);
  try {
    await navigator.clipboard.writeText(invitation.textContent);
    if (invitation.closest('article').hidden) return;
    message.textContent = 'Invite copied';
    feedback = setTimeout(() => {message.textContent=''},2500);
  } catch {
    const range = document.createRange();
    range.selectNodeContents(invitation);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    message.textContent = 'Select Copy to finish';
  }
});
