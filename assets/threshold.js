// One native scroll, with two depth planes. No touch, wheel or momentum interception.
const track = document.querySelector('.journey');
const lobby = track.querySelector('.lobby');
const hero = lobby.querySelector('.hangout');
const portal = hero.querySelector('.portal');
const app = track.querySelector('.home-app');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.scrollingElement;
let animations = [], distance = 0, native = false, raf = 0, progress = -1;
const clamp = t => Math.max(0,Math.min(1,t));
const smooth = t => { t = clamp(t); return t*t*(3-2*t); };
const frame = (transform, offset) => ({transform,offset});

// The opening takes one screen. The Chicago demo starts only after that.
const cover = document.querySelector('.entry');
const panel = cover.querySelector('.entry-panel');
const crest = cover.querySelector('.entry-crest');
const mark = crest.querySelector('g');
const apertureCover = crest.querySelector('.entry-window');
const word = cover.querySelector('.entry-word');
let start = 0, zoomEnd = 1, pivot = 390, previous = -1;
function measureCover(active) {
  cover.classList.toggle('pinned',active);
  start = track.getBoundingClientRect().top + root.scrollTop;
  previous = -1;
  const screen = panel.getBoundingClientRect();
  const icon = crest.getBoundingClientRect();
  const unit = icon.width / 644;
  // At the end the viewport fits inside the straight part of the doorway.
  zoomEnd = Math.max(screen.width,screen.height) * 1.03 / (200 * unit);
  pivot = (screen.height/2 - (icon.top - screen.top)) / unit;
}
function revealCover(y) {
  const p = !distance ? 0 : y >= start-1 ? 1 : clamp(y/start);
  if (p === previous) return;
  previous = p;
  cover.classList.toggle('through', p === 1);
  const z = Math.pow(zoomEnd, p*(.65+.35*p));
  const cy = 390 + (pivot-390)*smooth(p/.6);
  mark.setAttribute('transform',`translate(322 ${cy}) scale(${z}) translate(-322 -390)`);
  word.style.opacity = 1-smooth(p/.12);
  apertureCover.style.opacity = 1-smooth((p-.21)/.32);
  panel.style.opacity = 1-smooth((p-.77)/.23);
}

function animate(element, keys) {
  const effect = element.animate(keys, {duration:1000,fill:'both',easing:'linear'});
  effect.pause();
  animations.push(effect);
}

function update(){
  raf = 0;
  const y = root.scrollTop;
  revealCover(y);
  const t = distance ? clamp((y - start) / distance) : 0;
  if (t === progress) return;
  progress = t;
  if (!native) animations.forEach(a => { a.currentTime = t * 1000; });
  const hidden = t >= .23;
  const pending = distance > 0 && t < .85;
  if (lobby.inert !== hidden) lobby.inert = hidden;
  if (app.inert !== pending) app.inert = pending;
}
function onScroll(){
  if (!raf && distance) raf = requestAnimationFrame(update);
}
function layout(){
  animations.forEach(a => a.cancel());
  animations = [];
  progress = -1;
  const active = !document.documentElement.classList.contains('expanded-text') && !reduced.matches && (innerHeight >= 520 || innerWidth >= 540)
    && CSS.supports('height','100svh') && typeof Element.prototype.animate === 'function';
  track.classList.toggle('travelling',active);
  measureCover(active);
  if (!active) {
    distance = 0;
    update();
    return;
  }
  distance = document.getElementById('inside').offsetTop;
  const width = hero.clientWidth, height = hero.clientHeight;
  const aperture = portal.querySelector('.reel').getBoundingClientRect();
  const box = hero.getBoundingClientRect();
  const x = aperture.left - box.left + aperture.width / 2;
  const y = aperture.top - box.top + aperture.height / 2;
  const dx = width / 2 - x, dy = height / 2 - y;
  const zoom = Math.max(1.13 * width / aperture.width,1.45 * height / aperture.height);
  const floor = hero.querySelector('.floor');
  floor.style.transformOrigin = x+'px '+(y - floor.offsetTop)+'px';
  const near = [], far = [];
  // Only pull back the photo once the top and bottom of the opening are offscreen.
  const coverHeight = height + 2 * Math.max(0, lobby.clientHeight - height);
  // A logarithmic approach keeps the first and last metres equally smooth.
  for (let i=0; i<=60; i++) {
    const t = i / 60;
    const move = smooth(t / .57);
    const z = Math.pow(zoom, smooth(t / .82));
    near.push(frame(`translate3d(${dx*move}px,${dy*move}px,0) scale(${z})`, t));
    const fill = (coverHeight + Math.abs(dy) * 2 * (1-move) + 6) / aperture.height;
    const depth = smooth((z / fill - 1) / 1.05);
    far.push(frame(`scale(${1 - .323 * depth})`, t));
  }
  animate(portal,near);
  animate(floor,near);
  animate(portal.querySelector('.outside'),far);
  // A transform on the header would trap the fixed mobile menu inside it.
  animate(lobby.querySelector('header'),[{opacity:1},{opacity:0,offset:.23},{opacity:0}]);
  for (const node of lobby.querySelectorAll('.welcome,.edges,.scribble')){
    animate(node,[{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -34px',offset:.23},{opacity:0,translate:'0 -34px'}]);
  }
  animate(lobby,[{opacity:1},{opacity:1,offset:.63,easing:'ease-in-out'},{opacity:0,offset:.845},{opacity:0}]);
  animate(app,[
    {opacity:0,transform:'scale(.92)'},
    {opacity:0,transform:'scale(.92)',offset:.72,easing:'cubic-bezier(.27,.05,.2,1)'},
    {opacity:1,transform:'scale(1)',offset:.96},
    {opacity:1,transform:'none'}
  ]);
  // Use compositor-driven progress wherever the browser implements ScrollTimeline.
  native = false;
  if (typeof ScrollTimeline === 'function' && 'rangeEnd' in Animation.prototype) {
    try {
      const timeline = new ScrollTimeline({source:root,axis:'block'});
      for (const a of animations) {
        a.effect.updateTiming({duration:'auto'});
        a.timeline = timeline;
        a.rangeStart = start+'px';
        a.rangeEnd = (start + distance)+'px';
        a.play();
      }
      native = true;
    } catch {
      for (const a of animations) {
        a.timeline = document.timeline;
        a.effect.updateTiming({duration:1000});
        a.pause();
      }
    }
  }
  update();
}
// Keep keyboard focus clear of the cover, including Shift+Tab to the logo.
lobby.querySelector('header').addEventListener('focusin',()=>{
  if (root.scrollTop < start-1) {
    window.scrollTo({top:Math.ceil(start),behavior:'instant'});
    update();
  }
});
cover.addEventListener('focus',()=>{
  if (root.scrollTop > 0) {
    window.scrollTo({top:0,behavior:'instant'});
    update();
  }
});
layout();
addEventListener('scroll',onScroll,{passive:true});
addEventListener('pageshow',onScroll);
reduced.addEventListener('change',layout);
// A changing browser toolbar should never restart the journey.
let oldWidth = hero.clientWidth, oldHeight = hero.clientHeight, oldPanel = panel.clientHeight;
const resize = new ResizeObserver(() => {
  if (hero.clientWidth === oldWidth && hero.clientHeight === oldHeight && panel.clientHeight === oldPanel) return;
  oldWidth = hero.clientWidth;
  oldHeight = hero.clientHeight;
  oldPanel = panel.clientHeight;
  layout();
});
resize.observe(hero);
resize.observe(panel);

// The two scenes alternate inertness. Cross that boundary in the same Tab step
// so keyboard users don't bypass the demo or land on a fading control.
const lastPhoto = hero.querySelector('.gallery-nav button:last-child');
const firstMode = app.querySelector('.modes button');
function crossDoor(enter) {
  window.scrollTo({top:start + (enter ? distance : 0),behavior:'instant'});
  update();
  (enter ? firstMode : lastPhoto).focus({preventScroll:true});
}
track.addEventListener('keydown',e=>{
  if (!distance || e.key!=='Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target===lastPhoto && !e.shiftKey || e.target===firstMode && e.shiftKey) {
    e.preventDefault();
    crossDoor(!e.shiftKey);
  }
});
