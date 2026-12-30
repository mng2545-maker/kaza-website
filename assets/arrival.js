// A doorway starts at the printed mark. The native scrollbar controls both directions.
const film = document.querySelector('.film');
const frame = film.querySelector('.frame');
const arrival = film.querySelector('.arrival');
const testPanel = film.querySelector('.test');
const mark = film.querySelector('.printed svg');
const supper = film.querySelector('.supper');
const dinner = supper.querySelector('img');
const invite = supper.querySelector('.invite');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const clamp = value => Math.max(0,Math.min(1,value));
function ease(value) {
  const t = clamp(value);
  return t*t*(3-2*t);
}
let anchorX, anchorY, travel, pin, pending, last, width, height;
function measure() {
  const enabled = motion.matches && testPanel.hidden;
  film.classList.toggle('motion',enabled);
  last = null;
  travel = 0;
  [arrival, supper, dinner, invite].forEach(el => el.removeAttribute('style'));
  if (!enabled) return;
  const bounds = frame.getBoundingClientRect();
  const logo = mark.getBoundingClientRect();
  anchorX = logo.left - bounds.left + logo.width * .50;
  anchorY = logo.top - bounds.top + logo.height * .64;
  arrival.style.setProperty('--anchor',anchorX+'px '+anchorY+'px');
  pin = Math.max(0,frame.offsetHeight - supper.offsetHeight);
  frame.style.setProperty('--pin',-pin+'px');
  width = supper.offsetWidth;
  height = supper.offsetHeight;
  travel = film.offsetHeight - frame.offsetHeight;
  last = null;
  render();
}
function render() {
  pending = false;
  if (!motion.matches || !travel) return;
  const p = clamp((scrollY - pin) / travel);
  if (p === last) return;
  last = p;
  const scale = ease(p/.8);
  const open = ease((p-.035)/.77);
  const read = ease((p-.53)/.38);
  const fade = ease((p-.12)/.20);
  arrival.style.setProperty('--navigation',1-ease(p/.17));
  arrival.style.setProperty('--copy',1-fade);
  arrival.style.setProperty('--drift',-24*fade+'px');
  const x = anchorX*(1-open);
  const y = (anchorY-pin)*(1-open);
  // Round off the turn as the arch reaches the edges of the screen.
  const crown = .5*open;
  const edge = 1-open;
  const blend = Math.max(0,.24-Math.abs(crown-edge));
  const radius = width*(Math.min(crown,edge)-blend*blend/.96);
  arrival.style.transform = p ? 'scale('+(1+scale*.22)+')' : 'none';
  // Leave one clear silhouette as the doorway crosses the picture frame.
  arrival.style.opacity = 1-ease((p-.19)/.25);
  const rim = ease((p-.08)/.14) * (1-ease((p-.56)/.18));
  frame.style.setProperty('--line',rim);
  frame.style.setProperty('--gate', 'inset('+(y-9)+'px '+(width*(1-open)-x-9)+'px '+(height*(1-open)-y-9)+'px '+(x-9)+'px round '+(radius+9)+'px '+(radius+9)+'px 0 0)');
  supper.style.clipPath = 'inset('+y+'px '+(width*(1-open)-x)+'px '+(height*(1-open)-y)+'px '+x+'px round '+radius+'px '+radius+'px 0 0)';
  // Keep the host in the opening while the frame is still small.
  const dx = x - width * (width < height ? .24 : .52) * (1-open);
  const dy = y - height * .095 * (1-open);
  dinner.style.transform = 'translate('+dx+'px,'+dy+'px) scale('+(1.10-.10*ease(p))+')';
  invite.style.opacity = read;
  invite.style.transform = 'translateY('+(1-read)*60+'px)';
  arrival.style.pointerEvents = p>.33 ? 'none' : '';
}
addEventListener('scroll',()=>{
  if (!pending && motion.matches) { pending=true; requestAnimationFrame(render); }
},{passive:true});
// A question can alter the height of the page. Keep the test in normal flow.
new MutationObserver(() => {
  window.scrollTo({top:0,behavior:'instant'});
  measure();
}).observe(testPanel,{attributes:true,attributeFilter:['hidden']});
const resize = new ResizeObserver(measure);
resize.observe(arrival);
resize.observe(supper);
mark.closest('.carton').addEventListener('animationend',measure,{once:true});
motion.addEventListener('change',measure);
addEventListener('pageshow',measure);
document.fonts.ready.then(measure);
arrival.addEventListener('focusin', e=>{
  if (motion.matches && last>.05 && e.target.matches(':focus-visible')) window.scrollTo({top:0,behavior:'instant'});
});
const jump = document.querySelector('.tour-jump');
const destinations = [
  ['roommates','Try roommate matching'],
  ['invites','Open the friends map'],
  ['crews','Explore the running crew']
];
document.querySelectorAll('.choices button').forEach((button,i) => {
  button.addEventListener('click',()=>{
    const [id,label] = destinations[i];
    jump.href = 'app.html#'+id;
    jump.querySelector('span').textContent = label;
    document.querySelectorAll('.backdrop img').forEach((image,j)=>image.classList.toggle('selected',i===j));
  });
});
measure();
