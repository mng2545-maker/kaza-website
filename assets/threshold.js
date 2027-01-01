// The one zoom on the home page: the crest opens into the page. Everything after it scrolls normally.
// No touch, wheel or momentum interception.
const track = document.querySelector('.journey');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.scrollingElement;
const clamp = t => Math.max(0,Math.min(1,t));
const smooth = t => { t = clamp(t); return t*t*(3-2*t); };

const cover = document.querySelector('.entry');
const panel = cover.querySelector('.entry-panel');
const crest = cover.querySelector('.entry-crest');
const mark = crest.querySelector('g');
const apertureCover = crest.querySelector('.entry-window');
const word = cover.querySelector('.entry-word');
let start = 0, zoomEnd = 1, pivot = 390, previous = -1, raf = 0, pinned = false;

function update(){
  raf = 0;
  const y = root.scrollTop;
  const p = !pinned ? 0 : y >= start-1 ? 1 : clamp(y/start);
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
function onScroll(){
  if (!raf && pinned) raf = requestAnimationFrame(update);
}
function layout(){
  pinned = !document.documentElement.classList.contains('expanded-text') && !reduced.matches
    && (innerHeight >= 520 || innerWidth >= 540) && CSS.supports('height','100svh');
  cover.classList.toggle('pinned',pinned);
  start = track.getBoundingClientRect().top + root.scrollTop;
  previous = -1;
  const screen = panel.getBoundingClientRect();
  const icon = crest.getBoundingClientRect();
  const unit = icon.width / 644;
  // At the end the viewport fits inside the straight part of the doorway.
  zoomEnd = Math.max(screen.width,screen.height) * 1.03 / (200 * unit);
  pivot = (screen.height/2 - (icon.top - screen.top)) / unit;
  update();
}
// Keep keyboard focus clear of the cover, including Shift+Tab to the logo.
track.querySelector('header').addEventListener('focusin',()=>{
  if (pinned && root.scrollTop < start-1) {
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
// A changing browser toolbar should never restart the opening.
let oldWidth = panel.clientWidth, oldHeight = panel.clientHeight;
new ResizeObserver(() => {
  if (panel.clientWidth === oldWidth && panel.clientHeight === oldHeight) return;
  oldWidth = panel.clientWidth;
  oldHeight = panel.clientHeight;
  layout();
}).observe(panel);
